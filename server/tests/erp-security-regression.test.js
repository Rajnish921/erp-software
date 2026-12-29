const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_cms_jwt_secret_key_for_phase8_suite_123456';
process.env.ERP_JWT_ACCESS_SECRET = 'test_erp_access_secret_key_for_phase8_suite_123456';
process.env.ERP_JWT_REFRESH_SECRET = 'test_erp_refresh_secret_key_for_phase8_suite_123456';

const { connectDB, disconnectDB } = require('../src/config/db');
const env = require('../src/config/env');
const { ensureSeeded } = require('../src/utils/seed');
const { ensureErpSeeded } = require('../src/erp/seed/seedErp');
const app = require('../src/app');

describe('iDigiCampus Phase 8: Security Checks & Full CMS Regression Suite', () => {
  const testDbUri =
    process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/idigicampus_erp_phase8_test_${process.pid}`;

  let cmsToken;
  let erpSuperToken;

  before(async () => {
    await connectDB(testDbUri);
    await ensureSeeded();
    await ensureErpSeeded();

    cmsToken = (
      await request(app).post('/api/v1/auth/login').send({
        email: env.seedAdminEmail,
        password: env.seedAdminPassword,
      })
    ).body.token;

    erpSuperToken = (
      await request(app).post('/api/v1/erp/auth/login').send({
        email: env.erp.seedSuperAdminEmail,
        password: env.erp.seedSuperAdminPassword,
      })
    ).body.accessToken;
  });

  after(async () => {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name.includes('test')) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('All existing promotional website CMS endpoints remain operational', async () => {
    const [health, config, features, pricing, faqs, testimonials, resources, blog, releases, sitemap, robots] =
      await Promise.all([
        request(app).get('/api/v1/health'),
        request(app).get('/api/v1/website/config'),
        request(app).get('/api/v1/features'),
        request(app).get('/api/v1/pricing'),
        request(app).get('/api/v1/faqs'),
        request(app).get('/api/v1/testimonials'),
        request(app).get('/api/v1/resources'),
        request(app).get('/api/v1/blog'),
        request(app).get('/api/v1/downloads/releases'),
        request(app).get('/sitemap.xml'),
        request(app).get('/robots.txt'),
      ]);

    assert.equal(health.statusCode, 200);
    assert.equal(config.statusCode, 200);
    assert.equal(features.statusCode, 200);
    assert.equal(features.body.data.length, 8);
    assert.equal(pricing.statusCode, 200);
    assert.equal(faqs.statusCode, 200);
    assert.equal(testimonials.statusCode, 200);
    assert.equal(resources.statusCode, 200);
    assert.equal(blog.statusCode, 200);
    assert.equal(releases.statusCode, 200);
    assert.equal(sitemap.statusCode, 200);
    assert.equal(robots.statusCode, 200);

    // CMS admin dashboard still works with CMS token
    const cmsDash = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${cmsToken}`);
    assert.equal(cmsDash.statusCode, 200);
  });

  it('Bidirectional token isolation between CMS Admin and ERP APIs', async () => {
    const cmsOnErp = await request(app)
      .get('/api/v1/erp/super-admin/dashboard')
      .set('Authorization', `Bearer ${cmsToken}`);
    assert.equal(cmsOnErp.statusCode, 401);

    const erpOnCms = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${erpSuperToken}`);
    assert.equal(erpOnCms.statusCode, 401);
  });

  it('Protected ERP routes fail closed (401) without auth and reject malformed IDs (400)', async () => {
    const protectedEndpoints = [
      '/api/v1/erp/auth/me',
      '/api/v1/erp/super-admin/dashboard',
      '/api/v1/erp/super-admin/schools',
      '/api/v1/erp/school-admin/dashboard',
      '/api/v1/erp/school-admin/students',
      '/api/v1/erp/school-admin/teachers',
      '/api/v1/erp/school-admin/admissions',
      '/api/v1/erp/school-admin/finance/summary',
      '/api/v1/erp/teacher/dashboard',
      '/api/v1/erp/teacher/profile',
      '/api/v1/erp/student/dashboard',
      '/api/v1/erp/student/profile',
      '/api/v1/erp/files/teachers/000000000000000000000000/photo',
    ];

    for (const url of protectedEndpoints) {
      const res = await request(app).get(url);
      assert.equal(res.statusCode, 401, `Expected 401 for unauthenticated GET ${url}, got ${res.statusCode}`);
    }

    const badId = await request(app)
      .get('/api/v1/erp/super-admin/schools/not-a-valid-objectid')
      .set('Authorization', `Bearer ${erpSuperToken}`);
    assert.equal(badId.statusCode, 400);

    // NoSQL operator injection attempt in query string is sanitized/cast safely
    const nosqlProbe = await request(app)
      .get('/api/v1/erp/super-admin/schools')
      .query({ status: { $ne: null } })
      .set('Authorization', `Bearer ${erpSuperToken}`);
    assert.ok([200, 400].includes(nosqlProbe.statusCode));
    if (nosqlProbe.statusCode === 200) {
      assert.equal(nosqlProbe.body.data.items.length, 0);
    }

    // Security check: uploaded ERP directory is NOT publicly served via /uploads/erp
    const staticProbe = await request(app).get('/uploads/erp/anything/file.png');
    assert.equal(staticProbe.statusCode, 404);
  });

  it('Helmet headers are applied and production error stack traces are suppressed in non-dev mode', async () => {
    const res = await request(app).get('/api/v1/erp/nonexistent-route-check');
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.stack, undefined);
    assert.ok(res.headers['x-content-type-options']);
  });
});
