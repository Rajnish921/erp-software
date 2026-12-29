const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_cms_jwt_secret_key_for_phase4_suite_123456';
process.env.ERP_JWT_ACCESS_SECRET = 'test_erp_access_secret_key_for_phase4_suite_123456';
process.env.ERP_JWT_REFRESH_SECRET = 'test_erp_refresh_secret_key_for_phase4_suite_123456';

const { connectDB, disconnectDB } = require('../src/config/db');
const env = require('../src/config/env');
const { ensureSeeded } = require('../src/utils/seed');
const { ensureErpSeeded } = require('../src/erp/seed/seedErp');
const app = require('../src/app');

describe('iDigiCampus ERP Phase 4: Academics, Departments & Timetable Clash Detection', () => {
  const testDbUri =
    process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/idigicampus_erp_phase4_test_${process.pid}`;

  let superAdminToken;
  let adminAToken;
  let adminBToken;
  let teacherAToken;
  let studentAToken;
  let sessionA1;
  let deptA;
  let classA10;
  let sectionA10A;
  let sectionA10B;
  let subjectMath;
  let subjectSci;
  let teacherA;
  let slot1;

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
        code: 'ALPHA-P4',
        email: 'alpha4@school.edu',
        adminAccount: { name: 'Alpha Admin', email: 'admin@alpha-p4.edu', password: 'Password123' },
      });

    await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Beta School',
        code: 'BETA-P4',
        email: 'beta4@school.edu',
        adminAccount: { name: 'Beta Admin', email: 'admin@beta-p4.edu', password: 'Password123' },
      });

    adminAToken = (
      await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@alpha-p4.edu', password: 'Password123' })
    ).body.accessToken;
    adminBToken = (
      await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@beta-p4.edu', password: 'Password123' })
    ).body.accessToken;

    teacherA = (
      await request(app)
        .post('/api/v1/erp/school-admin/teachers')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          employeeCode: 'TCH-P4-01',
          firstName: 'Sunita',
          lastName: 'Rao',
          email: 'sunita@alpha-p4.edu',
          phone: '9876543210',
          gender: 'female',
          loginAccount: { password: 'Password123' },
        })
    ).body.data;

    teacherAToken = (
      await request(app).post('/api/v1/erp/auth/login').send({ email: 'sunita@alpha-p4.edu', password: 'Password123' })
    ).body.accessToken;
  });

  after(async () => {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name.includes('test')) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('Creates academic session (isCurrent toggling), department, class, sections, and subjects', async () => {
    const s1 = await request(app)
      .post('/api/v1/erp/school-admin/academic-sessions')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        name: '2026-2027',
        code: 'AY2627',
        startDate: '2026-04-01',
        endDate: '2027-03-31',
        isCurrent: true,
      });
    assert.equal(s1.statusCode, 201);
    sessionA1 = s1.body.data;

    const deptRes = await request(app)
      .post('/api/v1/erp/school-admin/departments')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ name: 'Science & Mathematics', code: 'SCI', headTeacherId: teacherA._id });
    assert.equal(deptRes.statusCode, 201);
    deptA = deptRes.body.data;

    // Cross-tenant reference leak check: Beta admin CANNOT link Alpha's teacher as department head
    const crossDept = await request(app)
      .post('/api/v1/erp/school-admin/departments')
      .set('Authorization', `Bearer ${adminBToken}`)
      .send({ name: 'Beta Sci', code: 'BSCI', headTeacherId: teacherA._id });
    assert.equal(crossDept.statusCode, 404);

    const clsRes = await request(app)
      .post('/api/v1/erp/school-admin/classes')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ name: 'Class 10', code: 'C10', numericOrder: 10, departmentId: deptA._id });
    assert.equal(clsRes.statusCode, 201);
    classA10 = clsRes.body.data;

    sectionA10A = (
      await request(app)
        .post('/api/v1/erp/school-admin/sections')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({ classId: classA10._id, name: 'A', classTeacherId: teacherA._id, roomNumber: 'R-101' })
    ).body.data;

    sectionA10B = (
      await request(app)
        .post('/api/v1/erp/school-admin/sections')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({ classId: classA10._id, name: 'B', roomNumber: 'R-102' })
    ).body.data;

    const mathRes = await request(app)
      .post('/api/v1/erp/school-admin/subjects')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        name: 'Mathematics',
        code: 'MATH10',
        departmentId: deptA._id,
        classIds: [classA10._id],
        maxMarks: 100,
        passingMarks: 35,
      });
    assert.equal(mathRes.statusCode, 201);
    subjectMath = mathRes.body.data;

    const sciRes = await request(app)
      .post('/api/v1/erp/school-admin/subjects')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ name: 'Physics', code: 'PHY10', departmentId: deptA._id, classIds: [classA10._id] });
    assert.equal(sciRes.statusCode, 201);
    subjectSci = sciRes.body.data;

    // Invalid passingMarks > maxMarks rejected
    const badSubj = await request(app)
      .post('/api/v1/erp/school-admin/subjects')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ name: 'Invalid', code: 'INV', maxMarks: 50, passingMarks: 60 });
    assert.equal(badSubj.statusCode, 400);
  });

  it('Enforces timetable clash detection (section, teacher, room) and serves role-scoped views', async () => {
    const create1 = await request(app)
      .post('/api/v1/erp/school-admin/timetables')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        academicSessionId: sessionA1._id,
        classId: classA10._id,
        sectionId: sectionA10A._id,
        dayOfWeek: 'monday',
        periodNumber: 1,
        startTime: '09:00',
        endTime: '09:45',
        subjectId: subjectMath._id,
        teacherId: teacherA._id,
        roomNumber: 'R-101',
      });
    assert.equal(create1.statusCode, 201);
    slot1 = create1.body.data;

    // Section clash (overlapping time for same section)
    const sectionClash = await request(app)
      .post('/api/v1/erp/school-admin/timetables')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        academicSessionId: sessionA1._id,
        classId: classA10._id,
        sectionId: sectionA10A._id,
        dayOfWeek: 'monday',
        periodNumber: 2,
        startTime: '09:30',
        endTime: '10:15',
        subjectId: subjectSci._id,
        teacherId: teacherA._id,
        roomNumber: 'R-102',
      });
    assert.equal(sectionClash.statusCode, 409);

    // Teacher double-booking clash (different section, overlapping time, same teacher)
    const teacherClash = await request(app)
      .post('/api/v1/erp/school-admin/timetables')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        academicSessionId: sessionA1._id,
        classId: classA10._id,
        sectionId: sectionA10B._id,
        dayOfWeek: 'monday',
        periodNumber: 1,
        startTime: '09:15',
        endTime: '10:00',
        subjectId: subjectSci._id,
        teacherId: teacherA._id,
        roomNumber: 'R-102',
      });
    assert.equal(teacherClash.statusCode, 409);

    // Room clash (different teacher & section, same room R-101)
    const teacher2 = (
      await request(app)
        .post('/api/v1/erp/school-admin/teachers')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          employeeCode: 'TCH-P4-02',
          firstName: 'Ajay',
          email: 'ajay@alpha-p4.edu',
          phone: '9876543299',
          gender: 'male',
        })
    ).body.data;

    const roomClash = await request(app)
      .post('/api/v1/erp/school-admin/timetables')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        academicSessionId: sessionA1._id,
        classId: classA10._id,
        sectionId: sectionA10B._id,
        dayOfWeek: 'monday',
        periodNumber: 1,
        startTime: '09:00',
        endTime: '09:45',
        subjectId: subjectSci._id,
        teacherId: teacher2._id,
        roomNumber: 'R-101',
      });
    assert.equal(roomClash.statusCode, 409);

    // Non-overlapping slot succeeds
    const okSlot2 = await request(app)
      .post('/api/v1/erp/school-admin/timetables')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        academicSessionId: sessionA1._id,
        classId: classA10._id,
        sectionId: sectionA10A._id,
        dayOfWeek: 'monday',
        periodNumber: 2,
        startTime: '09:45',
        endTime: '10:30',
        subjectId: subjectSci._id,
        teacherId: teacher2._id,
        roomNumber: 'R-101',
      });
    assert.equal(okSlot2.statusCode, 201);

    // Teacher sees only their own scheduled slots
    const tTT = await request(app)
      .get('/api/v1/erp/teacher/timetable')
      .set('Authorization', `Bearer ${teacherAToken}`);
    assert.equal(tTT.statusCode, 200);
    assert.equal(tTT.body.data.items.length, 1);
    assert.equal(tTT.body.data.byDay.monday.length, 1);

    // Student enrolled in Class 10 A sees both periods
    await request(app)
      .post('/api/v1/erp/school-admin/students')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        admissionNumber: 'STU-P4-01',
        firstName: 'Karan',
        gender: 'male',
        dateOfBirth: '2011-01-15',
        academicSessionId: sessionA1._id,
        classId: classA10._id,
        sectionId: sectionA10A._id,
        loginAccount: { email: 'karan@alpha-p4.edu', password: 'Password123' },
      });

    studentAToken = (
      await request(app).post('/api/v1/erp/auth/login').send({ email: 'karan@alpha-p4.edu', password: 'Password123' })
    ).body.accessToken;

    const sTT = await request(app)
      .get('/api/v1/erp/student/timetable')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(sTT.statusCode, 200);
    assert.equal(sTT.body.data.items.length, 2);

    // Beta school sees zero slots from Alpha
    const bTT = await request(app)
      .get('/api/v1/erp/school-admin/timetables')
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(bTT.statusCode, 200);
    assert.equal(bTT.body.data.items.length, 0);

    // Delete slot1
    const delSlot = await request(app)
      .delete(`/api/v1/erp/school-admin/timetables/${slot1._id}`)
      .set('Authorization', `Bearer ${adminAToken}`);
    assert.equal(delSlot.statusCode, 200);
  });

  it('Existing website CMS /features endpoint remains compatible', async () => {
    const res = await request(app).get('/api/v1/features');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.length, 8);
  });
});
