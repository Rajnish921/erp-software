const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_cms_jwt_secret_key_for_phase7_suite_123456';
process.env.ERP_JWT_ACCESS_SECRET = 'test_erp_access_secret_key_for_phase7_suite_123456';
process.env.ERP_JWT_REFRESH_SECRET = 'test_erp_refresh_secret_key_for_phase7_suite_123456';

const { connectDB, disconnectDB } = require('../src/config/db');
const env = require('../src/config/env');
const { ensureSeeded } = require('../src/utils/seed');
const { ensureErpSeeded } = require('../src/erp/seed/seedErp');
const app = require('../src/app');

describe('iDigiCampus ERP Phase 7: Leave, Announcements, Support & Role Dashboards', () => {
  const testDbUri =
    process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/idigicampus_erp_phase7_test_${process.pid}`;

  let superAdminToken;
  let adminAToken;
  let adminBToken;
  let teacherAToken;
  let studentAToken;
  let classA;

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
        code: 'ALPHA-P7',
        email: 'alpha7@school.edu',
        adminAccount: { name: 'Alpha Admin', email: 'admin@alpha-p7.edu', password: 'Password123' },
      });
    await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Beta School',
        code: 'BETA-P7',
        email: 'beta7@school.edu',
        adminAccount: { name: 'Beta Admin', email: 'admin@beta-p7.edu', password: 'Password123' },
      });

    adminAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@alpha-p7.edu', password: 'Password123' })).body.accessToken;
    adminBToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@beta-p7.edu', password: 'Password123' })).body.accessToken;

    classA = (
      await request(app).post('/api/v1/erp/school-admin/classes').set('Authorization', `Bearer ${adminAToken}`).send({
        name: 'Class 7',
        code: 'C7',
      })
    ).body.data;

    await request(app).post('/api/v1/erp/school-admin/teachers').set('Authorization', `Bearer ${adminAToken}`).send({
      employeeCode: 'TCH-P7-1',
      firstName: 'Kavita',
      email: 'kavita@alpha-p7.edu',
      phone: '9876543210',
      gender: 'female',
      loginAccount: { password: 'Password123' },
    });

    await request(app).post('/api/v1/erp/school-admin/students').set('Authorization', `Bearer ${adminAToken}`).send({
      admissionNumber: 'STU-P7-1',
      firstName: 'Diya',
      gender: 'female',
      dateOfBirth: '2014-02-11',
      classId: classA._id,
      loginAccount: { email: 'diya@alpha-p7.edu', password: 'Password123' },
    });

    teacherAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'kavita@alpha-p7.edu', password: 'Password123' })).body.accessToken;
    studentAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'diya@alpha-p7.edu', password: 'Password123' })).body.accessToken;
  });

  after(async () => {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name.includes('test')) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('Student leave approved by Teacher; Teacher leave blocked from self-approval and approved by School Admin', async () => {
    const stuLeave = await request(app)
      .post('/api/v1/erp/student/leaves')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        leaveType: 'sick',
        startDate: '2026-12-20',
        endDate: '2026-12-22',
        reason: 'Fever and rest advised',
      });
    assert.equal(stuLeave.statusCode, 201);
    assert.equal(stuLeave.body.data.totalDays, 3);
    const stuLeaveId = stuLeave.body.data._id;

    const teacherApproveStu = await request(app)
      .patch(`/api/v1/erp/teacher/leaves/${stuLeaveId}/review`)
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({ status: 'approved', reviewRemarks: 'Get well soon' });
    assert.equal(teacherApproveStu.statusCode, 200);
    assert.equal(teacherApproveStu.body.data.status, 'approved');

    // Teacher submits own leave
    const tchLeave = await request(app)
      .post('/api/v1/erp/teacher/leaves/self')
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({
        leaveType: 'casual',
        startDate: '2026-12-28',
        endDate: '2026-12-29',
        reason: 'Personal family work',
      });
    assert.equal(tchLeave.statusCode, 201);
    const tchLeaveId = tchLeave.body.data._id;

    // Teacher CANNOT approve teacher leave
    const selfApprove = await request(app)
      .patch(`/api/v1/erp/teacher/leaves/${tchLeaveId}/review`)
      .set('Authorization', `Bearer ${teacherAToken}`)
      .send({ status: 'approved' });
    assert.equal(selfApprove.statusCode, 403);

    // School Admin approves teacher leave
    const adminApprove = await request(app)
      .patch(`/api/v1/erp/school-admin/leaves/${tchLeaveId}/review`)
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ status: 'approved', reviewRemarks: 'Approved' });
    assert.equal(adminApprove.statusCode, 200);

    // Cross-tenant admin B sees zero Alpha leave requests
    const bLeaves = await request(app)
      .get('/api/v1/erp/school-admin/leaves')
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(bLeaves.statusCode, 200);
    assert.equal(bLeaves.body.data.items.length, 0);
  });

  it('Enforces announcement audience targeting, unified ERP support queue & all 3 role dashboards', async () => {
    // School-wide, teachers-only, and class-specific announcements
    await request(app).post('/api/v1/erp/school-admin/announcements').set('Authorization', `Bearer ${adminAToken}`).send({
      title: 'Winter Break Notice',
      content: 'School will remain closed for winter holidays.',
      audience: 'all',
    });
    await request(app).post('/api/v1/erp/school-admin/announcements').set('Authorization', `Bearer ${adminAToken}`).send({
      title: 'Staff Meeting',
      content: 'Faculty meeting at 3 PM in conference hall.',
      audience: 'teachers',
    });
    await request(app).post('/api/v1/erp/school-admin/announcements').set('Authorization', `Bearer ${adminAToken}`).send({
      title: 'Class 7 Exam Reminder',
      content: 'Bring geometry box tomorrow.',
      audience: 'class',
      targetClassIds: [classA._id],
    });

    const studentAnn = await request(app)
      .get('/api/v1/erp/student/announcements')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(studentAnn.statusCode, 200);
    assert.equal(studentAnn.body.data.items.length, 2); // all + class 7 (NOT teachers-only)

    const teacherAnn = await request(app)
      .get('/api/v1/erp/teacher/announcements')
      .set('Authorization', `Bearer ${teacherAToken}`);
    assert.equal(teacherAnn.statusCode, 200);
    assert.equal(teacherAnn.body.data.items.length, 2); // all + teachers

    // ERP Support Ticket flows into unified Super Admin queue alongside website tickets
    const erpTicket = await request(app)
      .post('/api/v1/erp/school-admin/support/tickets')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        category: 'account_access',
        priority: 'high',
        subject: 'Password reset SMTP help',
        description: 'Please confirm SMTP port settings for our domain.',
      });
    assert.equal(erpTicket.statusCode, 201);
    assert.equal(erpTicket.body.data.source, 'erp');

    const saTickets = await request(app)
      .get('/api/v1/erp/super-admin/support/tickets')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(saTickets.statusCode, 200);
    assert.ok(saTickets.body.data.items.some((t) => t.source === 'erp'));

    // All 3 role dashboards respond cleanly with real-time metrics
    const [adminDash, teacherDash, studentDash] = await Promise.all([
      request(app).get('/api/v1/erp/school-admin/dashboard').set('Authorization', `Bearer ${adminAToken}`),
      request(app).get('/api/v1/erp/teacher/dashboard').set('Authorization', `Bearer ${teacherAToken}`),
      request(app).get('/api/v1/erp/student/dashboard').set('Authorization', `Bearer ${studentAToken}`),
    ]);

    assert.equal(adminDash.statusCode, 200);
    assert.equal(adminDash.body.data.students.total, 1);
    assert.equal(adminDash.body.data.teachers.total, 1);

    assert.equal(teacherDash.statusCode, 200);
    assert.equal(teacherDash.body.data.profileLinked, true);

    assert.equal(studentDash.statusCode, 200);
    assert.equal(studentDash.body.data.profileLinked, true);
  });
});
