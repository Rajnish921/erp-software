const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_cms_jwt_secret_key_for_phase2_suite_123456';
process.env.ERP_JWT_ACCESS_SECRET = 'test_erp_access_secret_key_for_phase2_suite_123456';
process.env.ERP_JWT_REFRESH_SECRET = 'test_erp_refresh_secret_key_for_phase2_suite_123456';
process.env.ERP_MAX_LOGIN_ATTEMPTS = '3';
process.env.ERP_LOCKOUT_MINUTES = '5';

const { connectDB, disconnectDB } = require('../src/config/db');
const { ensureSeeded } = require('../src/utils/seed');
const { ensureErpSeeded } = require('../src/erp/seed/seedErp');
const env = require('../src/config/env');
const app = require('../src/app');
const ErpUser = require('../src/erp/models/User');
const ErpAuditLog = require('../src/erp/models/ErpAuditLog');
const { authenticateErp, authorizeRoles } = require('../src/erp/middleware/erpAuth');
const { resolveTenant } = require('../src/erp/middleware/tenantScope');
const { ERP_ROLES } = require('../src/erp/constants/roles');
const { errorHandler } = require('../src/middleware/errorHandler');

function extractCookieValue(setCookieHeaders, cookieName) {
  if (!Array.isArray(setCookieHeaders)) return '';
  for (const header of setCookieHeaders) {
    if (header.startsWith(`${cookieName}=`)) {
      return header.slice(cookieName.length + 1).split(';')[0];
    }
  }
  return '';
}

describe('iDigiCampus ERP Phase 2: Auth, RBAC, Multi-Tenancy & Super Admin', () => {
  const testDbUri =
    process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/idigicampus_erp_phase2_test_${process.pid}`;

  let cmsAdminToken;
  let superAdminToken;
  let superAdminRefreshCookie;
  let schoolA;
  let schoolB;
  let schoolAAdminToken;
  let schoolBAdminToken;
  let createdSubId;

  before(async () => {
    await connectDB(testDbUri);
    await ensureSeeded();
    await ensureErpSeeded();
  });

  after(async () => {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name.includes('test')) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('Existing promotional website CMS APIs remain 100% compatible', async () => {
    const health = await request(app).get('/api/v1/health');
    assert.equal(health.statusCode, 200);
    assert.equal(health.body.status, 'ok');

    const config = await request(app).get('/api/v1/website/config');
    assert.equal(config.statusCode, 200);
    assert.equal(config.body.data.settings.brandName, 'iDigiCampus');

    const features = await request(app).get('/api/v1/features');
    assert.equal(features.statusCode, 200);
    assert.equal(features.body.data.length, 8);

    const cmsLogin = await request(app).post('/api/v1/auth/login').send({
      email: env.seedAdminEmail,
      password: env.seedAdminPassword,
    });
    assert.equal(cmsLogin.statusCode, 200);
    assert.ok(cmsLogin.body.token);
    cmsAdminToken = cmsLogin.body.token;

    const erpHealth = await request(app).get('/api/v1/erp/health');
    assert.equal(erpHealth.statusCode, 200);
    assert.equal(erpHealth.body.service, 'iDigiCampus ERP API');
  });

  it('CMS Admin JWT is rejected on ERP routes (token type isolation)', async () => {
    const res = await request(app)
      .get('/api/v1/erp/super-admin/dashboard')
      .set('Authorization', `Bearer ${cmsAdminToken}`);
    assert.equal(res.statusCode, 401);
  });

  it('SUPER_ADMIN login, HttpOnly refresh cookie, /me, refresh rotation & reuse detection', async () => {
    const loginRes = await request(app).post('/api/v1/erp/auth/login').send({
      email: env.erp.seedSuperAdminEmail,
      password: env.erp.seedSuperAdminPassword,
    });
    assert.equal(loginRes.statusCode, 200);
    assert.ok(loginRes.body.accessToken);
    assert.equal(loginRes.body.user.role, ERP_ROLES.SUPER_ADMIN);
    assert.equal(loginRes.body.user.schoolId, null);

    superAdminToken = loginRes.body.accessToken;
    const setCookies = loginRes.headers['set-cookie'];
    assert.ok(setCookies && setCookies.some((c) => c.includes('HttpOnly')));
    superAdminRefreshCookie = extractCookieValue(setCookies, env.erp.refreshCookieName);
    assert.ok(superAdminRefreshCookie);

    // GET /me
    const meRes = await request(app)
      .get('/api/v1/erp/auth/me')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(meRes.statusCode, 200);
    assert.equal(meRes.body.user.email, env.erp.seedSuperAdminEmail.toLowerCase());

    // Refresh rotates cookie and issues new access token
    const refreshRes = await request(app)
      .post('/api/v1/erp/auth/refresh')
      .set('Cookie', `${env.erp.refreshCookieName}=${superAdminRefreshCookie}`);
    assert.equal(refreshRes.statusCode, 200);
    assert.ok(refreshRes.body.accessToken);
    const rotatedCookie = extractCookieValue(refreshRes.headers['set-cookie'], env.erp.refreshCookieName);
    assert.ok(rotatedCookie);
    assert.notEqual(rotatedCookie, superAdminRefreshCookie);

    // Replaying the old rotated refresh token must fail and revoke the family
    const replayRes = await request(app)
      .post('/api/v1/erp/auth/refresh')
      .set('Cookie', `${env.erp.refreshCookieName}=${superAdminRefreshCookie}`);
    assert.equal(replayRes.statusCode, 401);

    // The rotated token in that compromised family must now also be rejected
    const afterReplayRes = await request(app)
      .post('/api/v1/erp/auth/refresh')
      .set('Cookie', `${env.erp.refreshCookieName}=${rotatedCookie}`);
    assert.equal(afterReplayRes.statusCode, 401);

    // Re-login for remaining tests
    const reLogin = await request(app).post('/api/v1/erp/auth/login').send({
      email: env.erp.seedSuperAdminEmail,
      password: env.erp.seedSuperAdminPassword,
    });
    assert.equal(reLogin.statusCode, 200);
    superAdminToken = reLogin.body.accessToken;
    superAdminRefreshCookie = extractCookieValue(reLogin.headers['set-cookie'], env.erp.refreshCookieName);
  });

  it('SUPER_ADMIN can create two independent schools with School Admin accounts', async () => {
    const resA = await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Sunrise Public School',
        code: 'SUNRISE-01',
        board: 'CBSE',
        email: 'office@sunrise.edu',
        phone: '+91-9800000001',
        address: { city: 'Dehradun', state: 'Uttarakhand', country: 'India' },
        adminAccount: {
          name: 'Principal Sunrise',
          email: 'admin@sunrise.edu',
          password: 'Password123',
        },
      });
    assert.equal(resA.statusCode, 201);
    assert.equal(resA.body.data.school.code, 'SUNRISE-01');
    assert.equal(resA.body.data.adminUser.role, ERP_ROLES.SCHOOL_ADMIN);
    schoolA = resA.body.data.school;

    const resB = await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Green Valley Academy',
        code: 'GVA-02',
        board: 'ICSE',
        email: 'office@greenvalley.edu',
        phone: '+91-9800000002',
        address: { city: 'Pune', state: 'Maharashtra', country: 'India' },
        adminAccount: {
          name: 'Principal Green Valley',
          email: 'admin@greenvalley.edu',
          password: 'Password123',
        },
      });
    assert.equal(resB.statusCode, 201);
    schoolB = resB.body.data.school;

    // Duplicate code returns 409
    const dupRes = await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Duplicate Sunrise',
        code: 'SUNRISE-01',
        email: 'dup@sunrise.edu',
      });
    assert.equal(dupRes.statusCode, 409);

    // List with search & pagination
    const listRes = await request(app)
      .get('/api/v1/erp/super-admin/schools')
      .query({ q: 'Green', page: 1, limit: 10 })
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(listRes.statusCode, 200);
    assert.equal(listRes.body.data.items.length, 1);
    assert.equal(listRes.body.data.items[0].code, 'GVA-02');
    assert.equal(listRes.body.data.pagination.total, 1);
  });

  it('SUPER_ADMIN manages subscriptions, settings, users, platform overview, support & audit logs', async () => {
    const start = new Date();
    const end = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000);

    const subRes = await request(app)
      .post('/api/v1/erp/super-admin/subscriptions')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        schoolId: schoolA._id,
        planName: 'Growth Annual',
        planCode: 'GROWTH-YR',
        billingCycle: 'yearly',
        amount: 49999,
        currency: 'INR',
        status: 'active',
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        limits: { maxStudents: 1500, maxTeachers: 120 },
        enabledModules: ['attendance', 'fees', 'exams'],
      });
    assert.equal(subRes.statusCode, 201);
    createdSubId = subRes.body.data._id;

    const subUpdate = await request(app)
      .put(`/api/v1/erp/super-admin/subscriptions/${createdSubId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ notes: 'Verified annual invoice' });
    assert.equal(subUpdate.statusCode, 200);
    assert.equal(subUpdate.body.data.notes, 'Verified annual invoice');

    // Create a TEACHER user in School A via user management
    const teacherRes = await request(app)
      .post('/api/v1/erp/super-admin/users')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Anita Sharma',
        email: 'anita.teacher@sunrise.edu',
        password: 'Password123',
        role: ERP_ROLES.TEACHER,
        schoolId: schoolA._id,
      });
    assert.equal(teacherRes.statusCode, 201);
    assert.equal(teacherRes.body.data.role, ERP_ROLES.TEACHER);

    // Non-SUPER_ADMIN without schoolId fails validation
    const badUserRes = await request(app)
      .post('/api/v1/erp/super-admin/users')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Orphan Teacher',
        email: 'orphan@sunrise.edu',
        password: 'Password123',
        role: ERP_ROLES.TEACHER,
      });
    assert.equal(badUserRes.statusCode, 400);

    // System settings
    const settingsGet = await request(app)
      .get('/api/v1/erp/super-admin/settings')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(settingsGet.statusCode, 200);

    const settingsPut = await request(app)
      .put('/api/v1/erp/super-admin/settings')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ defaultTrialDays: 21, featureFlags: { onlineFeePaymentEnabled: false } });
    assert.equal(settingsPut.statusCode, 200);
    assert.equal(settingsPut.body.data.defaultTrialDays, 21);

    // Dashboard & platform
    const dashRes = await request(app)
      .get('/api/v1/erp/super-admin/dashboard')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(dashRes.statusCode, 200);
    assert.equal(dashRes.body.data.schools.total, 2);
    assert.equal(dashRes.body.data.subscriptions.expiringWithin30Days.length, 1);

    const platformRes = await request(app)
      .get('/api/v1/erp/super-admin/platform')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(platformRes.statusCode, 200);
    assert.equal(platformRes.body.data.counts.activeSchools, 2);

    // Support tickets (unified view including existing website tickets)
    const ticketCreate = await request(app).post('/api/v1/support/tickets').send({
      name: 'School Admin',
      email: 'admin@sunrise.edu',
      institutionName: 'Sunrise Public School',
      category: 'account_access',
      priority: 'high',
      subject: 'Need SSO help',
      description: 'Please guide us on domain configuration for ERP.',
    });
    assert.equal(ticketCreate.statusCode, 201);

    const ticketsList = await request(app)
      .get('/api/v1/erp/super-admin/support/tickets')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(ticketsList.statusCode, 200);
    assert.equal(ticketsList.body.data.items.length, 1);

    // Audit logs recorded
    const auditRes = await request(app)
      .get('/api/v1/erp/super-admin/audit-logs')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(auditRes.statusCode, 200);
    assert.ok(auditRes.body.data.items.length > 0);
  });

  it('RBAC blocks SCHOOL_ADMIN from SUPER_ADMIN routes and enforces strict tenant isolation', async () => {
    const loginA = await request(app).post('/api/v1/erp/auth/login').send({
      email: 'admin@sunrise.edu',
      password: 'Password123',
    });
    assert.equal(loginA.statusCode, 200);
    schoolAAdminToken = loginA.body.accessToken;

    const loginB = await request(app).post('/api/v1/erp/auth/login').send({
      email: 'admin@greenvalley.edu',
      password: 'Password123',
    });
    assert.equal(loginB.statusCode, 200);
    schoolBAdminToken = loginB.body.accessToken;

    // SCHOOL_ADMIN denied on SUPER_ADMIN route
    const forbidden = await request(app)
      .get('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${schoolAAdminToken}`);
    assert.equal(forbidden.statusCode, 403);

    // Mount a minimal probe app to directly verify resolveTenant middleware
    const probeApp = express();
    probeApp.use(express.json());
    probeApp.get(
      '/probe',
      authenticateErp,
      authorizeRoles(ERP_ROLES.SUPER_ADMIN, ERP_ROLES.SCHOOL_ADMIN),
      resolveTenant({ requireSchool: true }),
      (req, res) => res.json({ tenantId: String(req.tenantId) })
    );
    probeApp.post(
      '/probe',
      authenticateErp,
      authorizeRoles(ERP_ROLES.SUPER_ADMIN, ERP_ROLES.SCHOOL_ADMIN),
      resolveTenant({ requireSchool: true, allowBodySchoolIdForSuperAdmin: true }),
      (req, res) => res.json({ tenantId: String(req.tenantId), bodySchoolId: req.body.schoolId || null })
    );
    probeApp.use(errorHandler);

    // Normal SCHOOL_ADMIN always gets own tenantId
    const okA = await request(probeApp)
      .get('/probe')
      .set('Authorization', `Bearer ${schoolAAdminToken}`);
    assert.equal(okA.statusCode, 200);
    assert.equal(okA.body.tenantId, String(schoolA._id));

    // Tampering via header to access School B -> 403 TENANT_VIOLATION
    const tamperHeader = await request(probeApp)
      .get('/probe')
      .set('Authorization', `Bearer ${schoolAAdminToken}`)
      .set('X-School-Id', String(schoolB._id));
    assert.equal(tamperHeader.statusCode, 403);

    // Tampering via query -> 403
    const tamperQuery = await request(probeApp)
      .get('/probe')
      .query({ schoolId: String(schoolB._id) })
      .set('Authorization', `Bearer ${schoolAAdminToken}`);
    assert.equal(tamperQuery.statusCode, 403);

    // Tampering via body -> 403
    const tamperBody = await request(probeApp)
      .post('/probe')
      .set('Authorization', `Bearer ${schoolAAdminToken}`)
      .send({ schoolId: String(schoolB._id) });
    assert.equal(tamperBody.statusCode, 403);

    // Sending matching schoolId in body strips it safely
    const matchingBody = await request(probeApp)
      .post('/probe')
      .set('Authorization', `Bearer ${schoolAAdminToken}`)
      .send({ schoolId: String(schoolA._id) });
    assert.equal(matchingBody.statusCode, 200);
    assert.equal(matchingBody.body.tenantId, String(schoolA._id));
    assert.equal(matchingBody.body.bodySchoolId, null);

    // SUPER_ADMIN must pass target schoolId when requireSchool is true
    const saMissing = await request(probeApp)
      .get('/probe')
      .set('Authorization', `Bearer ${superAdminToken}`);
    assert.equal(saMissing.statusCode, 400);

    // SUPER_ADMIN can target either School A or School B cleanly
    const saTargetB = await request(probeApp)
      .get('/probe')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .set('X-School-Id', String(schoolB._id));
    assert.equal(saTargetB.statusCode, 200);
    assert.equal(saTargetB.body.tenantId, String(schoolB._id));

    // Confirm TENANT_VIOLATION was logged
    const violations = await ErpAuditLog.countDocuments({ action: 'TENANT_VIOLATION' });
    assert.ok(violations >= 3);

    // Suspending School B immediately blocks School B admin access
    const suspend = await request(app)
      .patch(`/api/v1/erp/super-admin/schools/${schoolB._id}/status`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ status: 'suspended', reason: 'Payment overdue' });
    assert.equal(suspend.statusCode, 200);

    const blockedB = await request(probeApp)
      .get('/probe')
      .set('Authorization', `Bearer ${schoolBAdminToken}`);
    assert.equal(blockedB.statusCode, 403);
  });

  it('Password change, logout-all, forgot/reset password, and account lockout work properly', async () => {
    // Change password invalidates existing access token
    const changeRes = await request(app)
      .post('/api/v1/erp/auth/change-password')
      .set('Authorization', `Bearer ${schoolAAdminToken}`)
      .send({
        currentPassword: 'Password123',
        newPassword: 'NewPassword456',
      });
    assert.equal(changeRes.statusCode, 200);

    const staleTokenRes = await request(app)
      .get('/api/v1/erp/auth/me')
      .set('Authorization', `Bearer ${schoolAAdminToken}`);
    assert.equal(staleTokenRes.statusCode, 401);

    // Lockout after 3 consecutive failed attempts
    for (let i = 0; i < 3; i += 1) {
      const fail = await request(app).post('/api/v1/erp/auth/login').send({
        email: 'admin@sunrise.edu',
        password: 'WrongPassword1',
      });
      assert.equal(fail.statusCode, 401);
    }
    const locked = await request(app).post('/api/v1/erp/auth/login').send({
      email: 'admin@sunrise.edu',
      password: 'NewPassword456',
    });
    assert.equal(locked.statusCode, 423);

    // Forgot password returns generic message
    const forgotRes = await request(app)
      .post('/api/v1/erp/auth/forgot-password')
      .send({ email: 'anita.teacher@sunrise.edu' });
    assert.equal(forgotRes.statusCode, 200);

    // Simulate clicking emailed reset link by verifying hashed token stored in DB
    const teacher = await ErpUser.findOne({ email: 'anita.teacher@sunrise.edu' })
      .select('+passwordResetTokenHash +passwordResetExpiresAt');
    assert.ok(teacher.passwordResetTokenHash);
    assert.ok(teacher.passwordResetExpiresAt.getTime() > Date.now());

    // Replace stored hash with a known token hash to exercise /reset-password end-to-end
    const { hashToken } = require('../src/erp/utils/tokens');
    const knownToken = 'reset_token_sample_value_1234567890';
    teacher.passwordResetTokenHash = hashToken(knownToken);
    await teacher.save();

    const resetRes = await request(app).post('/api/v1/erp/auth/reset-password').send({
      token: knownToken,
      newPassword: 'ResetPassword789',
    });
    assert.equal(resetRes.statusCode, 200);

    const teacherLogin = await request(app).post('/api/v1/erp/auth/login').send({
      email: 'anita.teacher@sunrise.edu',
      password: 'ResetPassword789',
    });
    assert.equal(teacherLogin.statusCode, 200);

    // Logout revokes refresh cookie
    const logoutRes = await request(app)
      .post('/api/v1/erp/auth/logout')
      .set('Cookie', `${env.erp.refreshCookieName}=${superAdminRefreshCookie}`);
    assert.equal(logoutRes.statusCode, 200);
  });
});
