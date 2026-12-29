const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_automated_suite_123456';

const { connectDB, disconnectDB } = require('../src/config/db');
const { ensureSeeded } = require('../src/utils/seed');
const env = require('../src/config/env');
const app = require('../src/app');

describe('iDigiCampus Backend API Integration Suite', () => {
  let mongod;
  let adminToken;
  let createdReleaseId;
  let createdTicketNumber;
  const ticketEmail = 'principal@samplecollege.edu';

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDB(mongod.getUri());
    await ensureSeeded();
  });

  after(async () => {
    await disconnectDB();
    if (mongod) await mongod.stop();
  });

  it('GET /api/v1/health returns ok', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
  });

  it('GET /api/v1/website/config returns seeded settings and navigation', async () => {
    const res = await request(app).get('/api/v1/website/config');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.settings.brandName, 'iDigiCampus');
    assert.equal(res.body.data.settings.founder.name, 'Avneesh Kumar');
    assert.equal(res.body.data.settings.founder.developer, 'NovaNectar');
    assert.ok(res.body.data.navigation.length > 10);
  });

  it('GET /api/v1/features returns all 8 core School ERP features', async () => {
    const res = await request(app).get('/api/v1/features');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.length, 8);
  });

  it('GET /api/v1/pricing returns 4 sample pricing plans', async () => {
    const res = await request(app).get('/api/v1/pricing');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.length, 4);
    assert.ok(res.body.data.every((p) => p.isSamplePricing === true));
  });

  it('GET /api/v1/downloads/releases returns empty verified list initially (no fake URLs)', async () => {
    const res = await request(app).get('/api/v1/downloads/releases');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.latestByPlatform.windows, null);
    assert.equal(res.body.data.history.length, 0);
  });

  it('POST /api/v1/demo validates and creates demo request, blocks honeypot spam', async () => {
    const spamRes = await request(app).post('/api/v1/demo').send({
      fullName: 'Bot',
      collegeName: 'Bot College',
      officialEmail: 'bot@example.com',
      phoneNumber: '9999999999',
      institutionType: 'University',
      studentCount: '1000',
      teacherCount: '50',
      location: 'Delhi',
      websiteUrl: 'http://spam.example',
    });
    assert.equal(spamRes.statusCode, 400);

    const okRes = await request(app).post('/api/v1/demo').send({
      fullName: 'Dr. Anita Rao',
      collegeName: 'Deccan Institute of Technology',
      officialEmail: 'anita.rao@deccantech.edu',
      phoneNumber: '+91-9876543210',
      institutionType: 'Engineering / Polytechnic',
      studentCount: '2,000 - 5,000',
      teacherCount: '150 - 300',
      location: 'Pune, Maharashtra',
      interestedModules: ['Admission Management', 'Fee Management'],
      additionalRequirements: 'Need multi-campus support.',
    });
    assert.equal(okRes.statusCode, 201);
    assert.equal(okRes.body.data.collegeName, 'Deccan Institute of Technology');
  });

  it('POST /api/v1/contact creates contact enquiry', async () => {
    const res = await request(app).post('/api/v1/contact').send({
      name: 'Rajesh Nair',
      email: 'rajesh@college.edu',
      organization: 'National Science College',
      enquiryType: 'partnership',
      subject: 'Campus Partnership Enquiry',
      message: 'We would like to discuss campus implementation across 4 colleges.',
    });
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.data.enquiryType, 'partnership');
  });

  it('POST & GET /api/v1/support/tickets creates and tracks a support ticket', async () => {
    const createRes = await request(app).post('/api/v1/support/tickets').send({
      name: 'Campus IT Admin',
      email: ticketEmail,
      institutionName: 'Sample College',
      category: 'installation',
      priority: 'high',
      subject: 'Firewall port guidance',
      description: 'Please confirm outbound ports required for email notifications.',
    });
    assert.equal(createRes.statusCode, 201);
    createdTicketNumber = createRes.body.data.ticketNumber;
    assert.ok(createdTicketNumber.startsWith('IDC-'));

    const trackRes = await request(app)
      .get('/api/v1/support/tickets/track')
      .query({ ticketNumber: createdTicketNumber, email: ticketEmail });
    assert.equal(trackRes.statusCode, 200);
    assert.equal(trackRes.body.data.ticketNumber, createdTicketNumber);
    assert.equal(trackRes.body.data.status, 'open');
  });

  it('GET /sitemap.xml and /robots.txt return valid SEO documents', async () => {
    const [sitemapRes, robotsRes] = await Promise.all([
      request(app).get('/sitemap.xml'),
      request(app).get('/robots.txt'),
    ]);
    assert.equal(sitemapRes.statusCode, 200);
    assert.match(sitemapRes.text, /<urlset/);
    assert.match(sitemapRes.text, /unified-college-erp-eliminates-campus-silos/);

    assert.equal(robotsRes.statusCode, 200);
    assert.match(robotsRes.text, /Disallow: \/admin/);
    assert.match(robotsRes.text, /Sitemap:/);
  });

  it('Admin authentication & RBAC enforcement', async () => {
    const unauth = await request(app).get('/api/v1/admin/dashboard');
    assert.equal(unauth.statusCode, 401);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: env.seedAdminEmail,
      password: env.seedAdminPassword,
    });
    assert.equal(loginRes.statusCode, 200);
    assert.ok(loginRes.body.token);
    adminToken = loginRes.body.token;

    const dashRes = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(dashRes.statusCode, 200);
    assert.equal(dashRes.body.data.metrics.demoEnquiries, 1);
    assert.equal(dashRes.body.data.metrics.contactEnquiries, 1);
  });

  it('Admin can upload, verify, publish, and serve a real software release with SHA-256 checksum & analytics', async () => {
    const tmpInstaller = path.join(os.tmpdir(), `idigicampus-test-${Date.now()}.exe`);
    fs.writeFileSync(tmpInstaller, 'MZ-TEST-INSTALLER-PAYLOAD');

    // Attempt publishing unverified release should fail
    const unverifiedRes = await request(app)
      .post('/api/v1/admin/releases')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('platform', 'windows')
      .field('version', '1.0.0-test')
      .field('releaseName', 'Test Build')
      .field('isVerified', 'false')
      .field('isPublished', 'true')
      .attach('installerFile', tmpInstaller);
    assert.equal(unverifiedRes.statusCode, 400);

    // Verified + published release succeeds
    const createRes = await request(app)
      .post('/api/v1/admin/releases')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('platform', 'windows')
      .field('version', '1.0.0-test')
      .field('releaseName', 'iDigiCampus Windows Test Build')
      .field('releaseNotes', 'Automated test build verification.')
      .field('supportedOsVersions', 'Windows 10 / 11 (64-bit)')
      .field('minimumRequirements', '4 GB RAM, 500 MB Disk')
      .field('isVerified', 'true')
      .field('isPublished', 'true')
      .field('isLatest', 'true')
      .attach('installerFile', tmpInstaller);

    fs.unlinkSync(tmpInstaller);

    assert.equal(createRes.statusCode, 201);
    assert.ok(createRes.body.data.checksum);
    createdReleaseId = createRes.body.data._id;

    // Public list now shows windows release
    const pubList = await request(app).get('/api/v1/downloads/releases');
    assert.equal(pubList.statusCode, 200);
    assert.equal(pubList.body.data.latestByPlatform.windows.version, '1.0.0-test');

    // Download endpoint streams file and increments downloadCount
    const dlRes = await request(app).get(`/api/v1/downloads/releases/${createdReleaseId}/file`);
    assert.equal(dlRes.statusCode, 200);

    const afterList = await request(app).get('/api/v1/downloads/releases');
    assert.equal(afterList.body.data.latestByPlatform.windows.downloadCount, 1);

    // Cleanup created release
    const delRes = await request(app)
      .delete(`/api/v1/admin/releases/${createdReleaseId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delRes.statusCode, 200);
  });

  it('Admin can create a blog article with automatic Table of Contents extraction and public slug lookup', async () => {
    const createBlog = await request(app)
      .post('/api/v1/admin/blog')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Digital Campus Security Standards',
        slug: 'digital-campus-security-standards',
        seoTitle: 'Digital Campus Security Standards | iDigiCampus',
        metaDescription: 'How colleges protect student and financial records with RBAC and SHA-256 verification.',
        excerpt: 'Security standards for modern higher education ERP platforms.',
        content: '<h2>Role-Based Access Control</h2><p>Scoped permissions across 15 panels.</p><h3>Audit Trails</h3><p>Immutable event logs.</p>',
        isPublished: true,
      });

    assert.equal(createBlog.statusCode, 201);
    assert.equal(createBlog.body.data.tableOfContents.length, 2);
    assert.equal(createBlog.body.data.tableOfContents[0].title, 'Role-Based Access Control');

    const getBlog = await request(app).get('/api/v1/blog/digital-campus-security-standards');
    assert.equal(getBlog.statusCode, 200);
    assert.equal(getBlog.body.data.post.views, 1);

    const delBlog = await request(app)
      .delete(`/api/v1/admin/blog/${createBlog.body.data._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delBlog.statusCode, 200);
  });
});
