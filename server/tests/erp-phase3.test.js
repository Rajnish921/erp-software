const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_cms_jwt_secret_key_for_phase3_suite_123456';
process.env.ERP_JWT_ACCESS_SECRET = 'test_erp_access_secret_key_for_phase3_suite_123456';
process.env.ERP_JWT_REFRESH_SECRET = 'test_erp_refresh_secret_key_for_phase3_suite_123456';

const { connectDB, disconnectDB } = require('../src/config/db');
const env = require('../src/config/env');
const { ensureSeeded } = require('../src/utils/seed');
const { ensureErpSeeded } = require('../src/erp/seed/seedErp');
const app = require('../src/app');

describe('iDigiCampus ERP Phase 3: Teachers, Students, Admissions & Private Files', () => {
  const testDbUri =
    process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/idigicampus_erp_phase3_test_${process.pid}`;

  let superAdminToken;
  let schoolA;
  let schoolB;
  let adminAToken;
  let adminBToken;
  let teacherAToken;
  let studentAToken;
  let teacherA;
  let studentA;
  let admissionA;
  let uploadedDocId;
  let tmpPng;
  let tmpPdf;
  let tmpSvg;

  before(async () => {
    await connectDB(testDbUri);
    await ensureSeeded();
    await ensureErpSeeded();

    // Create minimal valid test files (1x1 PNG, tiny PDF, SVG to verify rejection)
    const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    tmpPng = path.join(os.tmpdir(), `idc-p3-${Date.now()}.png`);
    tmpPdf = path.join(os.tmpdir(), `idc-p3-${Date.now()}.pdf`);
    tmpSvg = path.join(os.tmpdir(), `idc-p3-${Date.now()}.svg`);
    fs.writeFileSync(tmpPng, Buffer.from(pngBase64, 'base64'));
    fs.writeFileSync(tmpPdf, '%PDF-1.4\n%test-doc\n');
    fs.writeFileSync(tmpSvg, '<svg><script>alert(1)</script></svg>');

    const saLogin = await request(app).post('/api/v1/erp/auth/login').send({
      email: env.erp.seedSuperAdminEmail,
      password: env.erp.seedSuperAdminPassword,
    });
    assert.equal(saLogin.statusCode, 200);
    superAdminToken = saLogin.body.accessToken;

    const resA = await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Alpha School',
        code: 'ALPHA-P3',
        email: 'alpha@school.edu',
        limits: { maxTeachers: 2, maxStudents: 2, maxAdmins: 5, maxStorageMb: 500 },
        adminAccount: { name: 'Alpha Admin', email: 'admin@alpha-p3.edu', password: 'Password123' },
      });
    assert.equal(resA.statusCode, 201);
    schoolA = resA.body.data.school;

    const resB = await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Beta School',
        code: 'BETA-P3',
        email: 'beta@school.edu',
        adminAccount: { name: 'Beta Admin', email: 'admin@beta-p3.edu', password: 'Password123' },
      });
    assert.equal(resB.statusCode, 201);
    schoolB = resB.body.data.school;

    adminAToken = (
      await request(app).post('/api/v1/erp/auth/login').send({
        email: 'admin@alpha-p3.edu',
        password: 'Password123',
      })
    ).body.accessToken;

    adminBToken = (
      await request(app).post('/api/v1/erp/auth/login').send({
        email: 'admin@beta-p3.edu',
        password: 'Password123',
      })
    ).body.accessToken;
  });

  after(async () => {
    for (const f of [tmpPng, tmpPdf, tmpSvg]) {
      if (f && fs.existsSync(f)) fs.unlinkSync(f);
    }
    // Remove test tenant upload directories
    for (const school of [schoolA, schoolB]) {
      if (school?._id) {
        const tenantDir = path.join(env.storage.uploadDir, 'erp', String(school._id));
        if (fs.existsSync(tenantDir)) {
          fs.rmSync(tenantDir, { recursive: true, force: true });
        }
      }
    }
    if (mongoose.connection.readyState === 1 && mongoose.connection.name.includes('test')) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('Existing website CMS routes still work cleanly', async () => {
    const res = await request(app).get('/api/v1/features');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.length, 8);
  });

  it('School Admin manages teachers, assigns classes, enforces maxTeachers limit & uploads safe photo', async () => {
    const createT1 = await request(app)
      .post('/api/v1/erp/school-admin/teachers')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        employeeCode: 'TCH-001',
        firstName: 'Meera',
        lastName: 'Kapoor',
        email: 'meera@alpha-p3.edu',
        phone: '9876543210',
        gender: 'female',
        qualification: 'M.Sc., B.Ed.',
        designation: 'Senior Teacher',
        loginAccount: { password: 'Password123' },
      });
    assert.equal(createT1.statusCode, 201);
    teacherA = createT1.body.data;
    assert.equal(teacherA.fullName, 'Meera Kapoor');
    assert.ok(teacherA.userId);

    // Assign classes
    const assignRes = await request(app)
      .put(`/api/v1/erp/school-admin/teachers/${teacherA._id}/assignments`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        assignedClasses: [{ className: 'Class 10', sectionName: 'A', subjectName: 'Mathematics', isClassTeacher: true }],
      });
    assert.equal(assignRes.statusCode, 200);
    assert.equal(assignRes.body.data.assignedClasses.length, 1);

    // Reject .svg photo upload (stored XSS guard)
    const badPhoto = await request(app)
      .post(`/api/v1/erp/school-admin/teachers/${teacherA._id}/photo`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .attach('photo', tmpSvg);
    assert.equal(badPhoto.statusCode, 400);

    // Valid PNG photo upload & private authenticated download
    const okPhoto = await request(app)
      .post(`/api/v1/erp/school-admin/teachers/${teacherA._id}/photo`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .attach('photo', tmpPng);
    assert.equal(okPhoto.statusCode, 200);
    assert.ok(okPhoto.body.data.photo.storedFileName);

    const getPhoto = await request(app)
      .get(`/api/v1/erp/files/teachers/${teacherA._id}/photo`)
      .set('Authorization', `Bearer ${adminAToken}`);
    assert.equal(getPhoto.statusCode, 200);
    assert.equal(getPhoto.headers['x-content-type-options'], 'nosniff');

    // Cross-tenant admin B CANNOT view teacher A or teacher A's photo
    const crossGet = await request(app)
      .get(`/api/v1/erp/school-admin/teachers/${teacherA._id}`)
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(crossGet.statusCode, 404);

    const crossPhoto = await request(app)
      .get(`/api/v1/erp/files/teachers/${teacherA._id}/photo`)
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(crossPhoto.statusCode, 404);

    // Second teacher allowed, third blocked by maxTeachers=2
    const t2 = await request(app)
      .post('/api/v1/erp/school-admin/teachers')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        employeeCode: 'TCH-002',
        firstName: 'Ravi',
        email: 'ravi@alpha-p3.edu',
        phone: '9876543211',
        gender: 'male',
      });
    assert.equal(t2.statusCode, 201);

    const t3 = await request(app)
      .post('/api/v1/erp/school-admin/teachers')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        employeeCode: 'TCH-003',
        firstName: 'Blocked',
        email: 'blocked@alpha-p3.edu',
        phone: '9876543212',
        gender: 'male',
      });
    assert.equal(t3.statusCode, 403);
  });

  it('Public admission submission, document upload/verify, review workflow & enrollment into Student', async () => {
    // Honeypot rejected
    const spamRes = await request(app)
      .post('/api/v1/erp/public/admissions/ALPHA-P3')
      .send({
        appliedClassName: 'Class 6',
        studentFirstName: 'Spam',
        gender: 'male',
        dateOfBirth: '2014-05-10',
        guardian: { phone: '9999999999' },
        websiteUrl: 'http://spam.bad',
      });
    assert.equal(spamRes.statusCode, 400);

    // Valid online submission
    const pubRes = await request(app)
      .post('/api/v1/erp/public/admissions/ALPHA-P3')
      .send({
        appliedClassName: 'Class 6',
        studentFirstName: 'Aarav',
        studentLastName: 'Verma',
        studentEmail: 'aarav@alpha-p3.edu',
        gender: 'male',
        dateOfBirth: '2014-05-10',
        guardian: { fatherName: 'Raj Verma', phone: '9811112222', email: 'raj@example.com' },
        address: { city: 'Dehradun', state: 'Uttarakhand' },
      });
    assert.equal(pubRes.statusCode, 201);
    assert.equal(pubRes.body.data.status, 'submitted');

    const listRes = await request(app)
      .get('/api/v1/erp/school-admin/admissions')
      .set('Authorization', `Bearer ${adminAToken}`);
    assert.equal(listRes.statusCode, 200);
    assert.equal(listRes.body.data.items.length, 1);
    admissionA = listRes.body.data.items[0];

    // Premature enrollment must fail (not approved yet)
    const prematureEnroll = await request(app)
      .post(`/api/v1/erp/school-admin/admissions/${admissionA._id}/enroll`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({});
    assert.equal(prematureEnroll.statusCode, 400);

    // Upload PDF document & verify it
    const uploadDoc = await request(app)
      .post(`/api/v1/erp/school-admin/admissions/${admissionA._id}/documents`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .field('docType', 'birth_certificate')
      .field('label', 'Birth Certificate')
      .attach('document', tmpPdf);
    assert.equal(uploadDoc.statusCode, 201);
    assert.equal(uploadDoc.body.data.documents.length, 1);
    uploadedDocId = uploadDoc.body.data.documents[0]._id;

    const verifyDoc = await request(app)
      .patch(`/api/v1/erp/school-admin/admissions/${admissionA._id}/documents/${uploadedDocId}/verify`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ verified: true });
    assert.equal(verifyDoc.statusCode, 200);
    assert.equal(verifyDoc.body.data.documents[0].verified, true);

    // Download private admission doc
    const docGet = await request(app)
      .get(`/api/v1/erp/files/admissions/${admissionA._id}/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${adminAToken}`);
    assert.equal(docGet.statusCode, 200);

    // Cross-tenant admin B blocked from admission doc
    const crossDoc = await request(app)
      .get(`/api/v1/erp/files/admissions/${admissionA._id}/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(crossDoc.statusCode, 404);

    // Review -> approve
    const approveRes = await request(app)
      .patch(`/api/v1/erp/school-admin/admissions/${admissionA._id}/review`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ status: 'approved', reviewNotes: 'Documents verified' });
    assert.equal(approveRes.statusCode, 200);

    // Enroll -> creates Student + linked STUDENT login
    const enrollRes = await request(app)
      .post(`/api/v1/erp/school-admin/admissions/${admissionA._id}/enroll`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        admissionNumber: 'STU-2026-001',
        rollNumber: '12',
        sectionName: 'A',
        loginAccount: { email: 'aarav.student@alpha-p3.edu', password: 'Password123' },
      });
    assert.equal(enrollRes.statusCode, 201);
    assert.equal(enrollRes.body.data.admission.status, 'enrolled');
    studentA = enrollRes.body.data.student;
    assert.equal(studentA.admissionNumber, 'STU-2026-001');

    // Double enrollment rejected with 409
    const dupEnroll = await request(app)
      .post(`/api/v1/erp/school-admin/admissions/${admissionA._id}/enroll`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({});
    assert.equal(dupEnroll.statusCode, 409);

    // Cross-tenant SUPER_ADMIN can read School A students via X-School-Id
    const saList = await request(app)
      .get('/api/v1/erp/school-admin/students')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .set('X-School-Id', String(schoolA._id));
    assert.equal(saList.statusCode, 200);
    assert.equal(saList.body.data.items.length, 1);
  });

  it('Teacher and Student self-profile APIs enforce RBAC and tenant isolation', async () => {
    teacherAToken = (
      await request(app).post('/api/v1/erp/auth/login').send({
        email: 'meera@alpha-p3.edu',
        password: 'Password123',
      })
    ).body.accessToken;

    studentAToken = (
      await request(app).post('/api/v1/erp/auth/login').send({
        email: 'aarav.student@alpha-p3.edu',
        password: 'Password123',
      })
    ).body.accessToken;

    // Teacher profile read + update personal phone
    const tProf = await request(app)
      .get('/api/v1/erp/teacher/profile')
      .set('Authorization', `Bearer ${teacherAToken}`);
    assert.equal(tProf.statusCode, 200);
    assert.equal(tProf.body.data.employeeCode, 'TCH-001');

    const tUpd = await request(app)
      .put('/api/v1/erp/teacher/profile')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({ phone: '9876500000' });
    assert.equal(tUpd.statusCode, 200);
    assert.equal(tUpd.body.data.phone, '9876500000');

    // Teacher can list own school's students, blocked from School Admin routes
    const tStudents = await request(app)
      .get('/api/v1/erp/teacher/students')
      .set('Authorization', `Bearer ${teacherAToken}`);
    assert.equal(tStudents.statusCode, 200);
    assert.equal(tStudents.body.data.items.length, 1);

    const tBlocked = await request(app)
      .post('/api/v1/erp/school-admin/students')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({});
    assert.equal(tBlocked.statusCode, 403);

    // Student profile read + blocked from admission documents & teacher routes
    const sProf = await request(app)
      .get('/api/v1/erp/student/profile')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(sProf.statusCode, 200);
    assert.equal(sProf.body.data.admissionNumber, 'STU-2026-001');

    const sBlockedDoc = await request(app)
      .get(`/api/v1/erp/files/admissions/${admissionA._id}/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(sBlockedDoc.statusCode, 403);

    const sBlockedTeachers = await request(app)
      .get('/api/v1/erp/teacher/students')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(sBlockedTeachers.statusCode, 403);
  });
});
