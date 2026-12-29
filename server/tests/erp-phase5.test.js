const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_cms_jwt_secret_key_for_phase5_suite_123456';
process.env.ERP_JWT_ACCESS_SECRET = 'test_erp_access_secret_key_for_phase5_suite_123456';
process.env.ERP_JWT_REFRESH_SECRET = 'test_erp_refresh_secret_key_for_phase5_suite_123456';

const { connectDB, disconnectDB } = require('../src/config/db');
const env = require('../src/config/env');
const { ensureSeeded } = require('../src/utils/seed');
const { ensureErpSeeded } = require('../src/erp/seed/seedErp');
const app = require('../src/app');

describe('iDigiCampus ERP Phase 5: Attendance, Examinations & Marksheets', () => {
  const testDbUri =
    process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/idigicampus_erp_phase5_test_${process.pid}`;

  let superAdminToken;
  let adminAToken;
  let adminBToken;
  let teacherAToken;
  let studentAToken;
  let sessionA;
  let classA;
  let sectionA;
  let subjectMath;
  let subjectEng;
  let teacherA;
  let studentA;
  let examA;
  let marksheetA;

  before(async () => {
    await connectDB(testDbUri);
    await ensureSeeded();
    await ensureErpSeeded();

    superAdminToken = (
      await request(app).post('/api/v1/erp/auth/login').send({
        email: env.erp.seedSuperAdminEmail,
        password: env.erp.seedSuperAdminPassword,
      })
    ).body.accessToken;

    await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Alpha School',
        code: 'ALPHA-P5',
        email: 'alpha5@school.edu',
        adminAccount: { name: 'Alpha Admin', email: 'admin@alpha-p5.edu', password: 'Password123' },
      });
    await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Beta School',
        code: 'BETA-P5',
        email: 'beta5@school.edu',
        adminAccount: { name: 'Beta Admin', email: 'admin@beta-p5.edu', password: 'Password123' },
      });

    adminAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@alpha-p5.edu', password: 'Password123' })).body.accessToken;
    adminBToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@beta-p5.edu', password: 'Password123' })).body.accessToken;

    sessionA = (
      await request(app).post('/api/v1/erp/school-admin/academic-sessions').set('Authorization', `Bearer ${adminAToken}`).send({
        name: '2026-2027',
        code: 'AY2627',
        startDate: '2026-04-01',
        endDate: '2027-03-31',
        isCurrent: true,
      })
    ).body.data;

    classA = (
      await request(app).post('/api/v1/erp/school-admin/classes').set('Authorization', `Bearer ${adminAToken}`).send({
        name: 'Class 9',
        code: 'C9',
      })
    ).body.data;

    sectionA = (
      await request(app).post('/api/v1/erp/school-admin/sections').set('Authorization', `Bearer ${adminAToken}`).send({
        classId: classA._id,
        name: 'A',
      })
    ).body.data;

    subjectMath = (
      await request(app).post('/api/v1/erp/school-admin/subjects').set('Authorization', `Bearer ${adminAToken}`).send({
        name: 'Mathematics',
        code: 'MATH9',
        classIds: [classA._id],
      })
    ).body.data;

    subjectEng = (
      await request(app).post('/api/v1/erp/school-admin/subjects').set('Authorization', `Bearer ${adminAToken}`).send({
        name: 'English',
        code: 'ENG9',
        classIds: [classA._id],
      })
    ).body.data;

    teacherA = (
      await request(app).post('/api/v1/erp/school-admin/teachers').set('Authorization', `Bearer ${adminAToken}`).send({
        employeeCode: 'TCH-P5-1',
        firstName: 'Neha',
        email: 'neha@alpha-p5.edu',
        phone: '9876543210',
        gender: 'female',
        loginAccount: { password: 'Password123' },
      })
    ).body.data;

    studentA = (
      await request(app).post('/api/v1/erp/school-admin/students').set('Authorization', `Bearer ${adminAToken}`).send({
        admissionNumber: 'STU-P5-1',
        firstName: 'Rohan',
        gender: 'male',
        dateOfBirth: '2012-03-20',
        academicSessionId: sessionA._id,
        classId: classA._id,
        sectionId: sectionA._id,
        loginAccount: { email: 'rohan@alpha-p5.edu', password: 'Password123' },
      })
    ).body.data;

    teacherAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'neha@alpha-p5.edu', password: 'Password123' })).body.accessToken;
    studentAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'rohan@alpha-p5.edu', password: 'Password123' })).body.accessToken;
  });

  after(async () => {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name.includes('test')) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('Teacher marks student attendance (upsert idempotent) and self-attendance; Student views summary', async () => {
    const day1 = await request(app)
      .post('/api/v1/erp/teacher/attendance/students')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({
        classId: classA._id,
        sectionId: sectionA._id,
        date: '2026-12-01',
        records: [{ studentId: studentA._id, status: 'present' }],
      });
    assert.equal(day1.statusCode, 200);
    assert.equal(day1.body.data.summary.present, 1);

    // Updating same day upserts cleanly (no duplicate)
    const day1Upd = await request(app)
      .post('/api/v1/erp/teacher/attendance/students')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({
        classId: classA._id,
        sectionId: sectionA._id,
        date: '2026-12-01',
        records: [{ studentId: studentA._id, status: 'late', remarks: 'Bus delay' }],
      });
    assert.equal(day1Upd.statusCode, 200);
    assert.equal(day1Upd.body.data.count, 1);

    await request(app)
      .post('/api/v1/erp/teacher/attendance/students')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({
        classId: classA._id,
        sectionId: sectionA._id,
        date: '2026-12-02',
        records: [{ studentId: studentA._id, status: 'absent' }],
      });

    // Student views monthly summary (1 late + 1 absent = 50%)
    const sAtt = await request(app)
      .get('/api/v1/erp/student/attendance')
      .query({ month: '2026-12' })
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(sAtt.statusCode, 200);
    assert.equal(sAtt.body.data.summary.total, 2);
    assert.equal(sAtt.body.data.summary.attendancePercentage, 50);

    // Teacher marks self-attendance
    const selfAtt = await request(app)
      .post('/api/v1/erp/teacher/attendance/self')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({ date: '2026-12-01', status: 'present' });
    assert.equal(selfAtt.statusCode, 200);

    // Cross-tenant admin B sees zero Alpha attendance records
    const bAtt = await request(app)
      .get('/api/v1/erp/school-admin/attendance')
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(bAtt.statusCode, 200);
    assert.equal(bAtt.body.data.items.length, 0);
  });

  it('Schedules examination, computes marksheet grades/pass-fail, gates draft from student, then publishes', async () => {
    const examRes = await request(app)
      .post('/api/v1/erp/school-admin/examinations')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        name: 'Mid Term 2026',
        code: 'MID26',
        academicSessionId: sessionA._id,
        classId: classA._id,
        sectionIds: [sectionA._id],
        examType: 'mid_term',
        startDate: '2026-12-10',
        endDate: '2026-12-15',
        subjects: [
          { subjectId: subjectMath._id, examDate: '2026-12-10', maxMarks: 100, passingMarks: 35 },
          { subjectId: subjectEng._id, examDate: '2026-12-12', maxMarks: 100, passingMarks: 35 },
        ],
      });
    assert.equal(examRes.statusCode, 201);
    examA = examRes.body.data;

    // Exceeding maxMarks rejected
    const badMarks = await request(app)
      .post('/api/v1/erp/teacher/marksheets')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({
        examinationId: examA._id,
        studentId: studentA._id,
        subjects: [{ subjectId: subjectMath._id, marksObtained: 120 }],
      });
    assert.equal(badMarks.statusCode, 400);

    // Enter draft marksheet (85 + 91 = 176/200 = 88% -> PASS, A)
    const draftRes = await request(app)
      .post('/api/v1/erp/teacher/marksheets')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({
        examinationId: examA._id,
        studentId: studentA._id,
        subjects: [
          { subjectId: subjectMath._id, marksObtained: 85 },
          { subjectId: subjectEng._id, marksObtained: 91 },
        ],
        publish: false,
      });
    assert.equal(draftRes.statusCode, 200);
    marksheetA = draftRes.body.data;
    assert.equal(marksheetA.overallPercentage, 88);
    assert.equal(marksheetA.overallGrade, 'A');
    assert.equal(marksheetA.overallResult, 'PASS');
    assert.equal(marksheetA.status, 'draft');

    // Draft marksheet is HIDDEN from student
    const hiddenList = await request(app)
      .get('/api/v1/erp/student/marksheets')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(hiddenList.statusCode, 200);
    assert.equal(hiddenList.body.data.length, 0);

    // School Admin publishes marksheet
    const pubRes = await request(app)
      .patch(`/api/v1/erp/school-admin/marksheets/${marksheetA._id}/status`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ status: 'published' });
    assert.equal(pubRes.statusCode, 200);
    assert.equal(pubRes.body.data.status, 'published');

    // Now student sees the published marksheet
    const visibleList = await request(app)
      .get('/api/v1/erp/student/marksheets')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(visibleList.statusCode, 200);
    assert.equal(visibleList.body.data.length, 1);

    const detail = await request(app)
      .get(`/api/v1/erp/student/marksheets/${marksheetA._id}`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(detail.statusCode, 200);
    assert.equal(detail.body.data.overallResult, 'PASS');

    // Cross-tenant isolation check
    const crossList = await request(app)
      .get('/api/v1/erp/school-admin/marksheets')
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(crossList.statusCode, 200);
    assert.equal(crossList.body.data.items.length, 0);
  });
});
