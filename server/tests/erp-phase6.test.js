const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_cms_jwt_secret_key_for_phase6_suite_123456';
process.env.ERP_JWT_ACCESS_SECRET = 'test_erp_access_secret_key_for_phase6_suite_123456';
process.env.ERP_JWT_REFRESH_SECRET = 'test_erp_refresh_secret_key_for_phase6_suite_123456';
process.env.RAZORPAY_KEY_SECRET = 'test_razorpay_secret_key_123456';

const { connectDB, disconnectDB } = require('../src/config/db');
const env = require('../src/config/env');
const { ensureSeeded } = require('../src/utils/seed');
const { ensureErpSeeded } = require('../src/erp/seed/seedErp');
const FeePayment = require('../src/erp/models/FeePayment');
const app = require('../src/app');

describe('iDigiCampus ERP Phase 6: Fees, Payments, Receipts, Expenses & Razorpay Verification', () => {
  const testDbUri =
    process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/idigicampus_erp_phase6_test_${process.pid}`;

  let superAdminToken;
  let schoolA;
  let adminAToken;
  let adminBToken;
  let teacherAToken;
  let studentAToken;
  let sessionA;
  let classA;
  let studentA;
  let feeStructureA;
  let studentFeeA;
  let manualPaymentId;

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

    schoolA = (
      await request(app)
        .post('/api/v1/erp/super-admin/schools')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          name: 'Alpha School',
          code: 'ALPHA-P6',
          email: 'alpha6@school.edu',
          adminAccount: { name: 'Alpha Admin', email: 'admin@alpha-p6.edu', password: 'Password123' },
        })
    ).body.data.school;

    await request(app)
      .post('/api/v1/erp/super-admin/schools')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Beta School',
        code: 'BETA-P6',
        email: 'beta6@school.edu',
        adminAccount: { name: 'Beta Admin', email: 'admin@beta-p6.edu', password: 'Password123' },
      });

    adminAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@alpha-p6.edu', password: 'Password123' })).body.accessToken;
    adminBToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'admin@beta-p6.edu', password: 'Password123' })).body.accessToken;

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
        name: 'Class 8',
        code: 'C8',
      })
    ).body.data;

    await request(app).post('/api/v1/erp/school-admin/teachers').set('Authorization', `Bearer ${adminAToken}`).send({
      employeeCode: 'TCH-P6-1',
      firstName: 'Pooja',
      email: 'pooja@alpha-p6.edu',
      phone: '9876543210',
      gender: 'female',
      loginAccount: { password: 'Password123' },
    });

    studentA = (
      await request(app).post('/api/v1/erp/school-admin/students').set('Authorization', `Bearer ${adminAToken}`).send({
        admissionNumber: 'STU-P6-1',
        firstName: 'Ananya',
        gender: 'female',
        dateOfBirth: '2013-07-08',
        academicSessionId: sessionA._id,
        classId: classA._id,
        loginAccount: { email: 'ananya@alpha-p6.edu', password: 'Password123' },
      })
    ).body.data;

    teacherAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'pooja@alpha-p6.edu', password: 'Password123' })).body.accessToken;
    studentAToken = (await request(app).post('/api/v1/erp/auth/login').send({ email: 'ananya@alpha-p6.edu', password: 'Password123' })).body.accessToken;
  });

  after(async () => {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name.includes('test')) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('Creates fee structure, bulk-assigns to class, records partial payment, blocks overpayment & serves receipt', async () => {
    const fsRes = await request(app)
      .post('/api/v1/erp/school-admin/finance/fee-structures')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        name: 'Term 1 Fee',
        code: 'T1-C8',
        academicSessionId: sessionA._id,
        classId: classA._id,
        dueDate: '2026-12-31',
        items: [
          { title: 'Tuition Fee', amount: 12000, frequency: 'quarterly' },
          { title: 'Exam Fee', amount: 3000, frequency: 'one_time' },
        ],
      });
    assert.equal(fsRes.statusCode, 201);
    assert.equal(fsRes.body.data.totalAmount, 15000);
    feeStructureA = fsRes.body.data;

    // Bulk assign to class
    const assignRes = await request(app)
      .post('/api/v1/erp/school-admin/finance/student-fees/assign')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ feeStructureId: feeStructureA._id, classId: classA._id, discountAmount: 1000 });
    assert.equal(assignRes.statusCode, 201);
    assert.equal(assignRes.body.data.createdCount, 1);

    // Re-assign skips already assigned student
    const assignAgain = await request(app)
      .post('/api/v1/erp/school-admin/finance/student-fees/assign')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ feeStructureId: feeStructureA._id, classId: classA._id });
    assert.equal(assignAgain.statusCode, 201);
    assert.equal(assignAgain.body.data.skippedCount, 1);

    // List fees (net = 14000)
    const feeList = await request(app)
      .get('/api/v1/erp/school-admin/finance/student-fees')
      .set('Authorization', `Bearer ${adminAToken}`);
    assert.equal(feeList.statusCode, 200);
    studentFeeA = feeList.body.data.items[0];
    assert.equal(studentFeeA.netAmount, 14000);
    assert.equal(studentFeeA.status, 'pending');

    // Overpayment rejected
    const overPay = await request(app)
      .post('/api/v1/erp/school-admin/finance/payments')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ studentFeeId: studentFeeA._id, amount: 20000, paymentMode: 'cash' });
    assert.equal(overPay.statusCode, 400);

    // Partial payment of 6000
    const payRes = await request(app)
      .post('/api/v1/erp/school-admin/finance/payments')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({ studentFeeId: studentFeeA._id, amount: 6000, paymentMode: 'upi', referenceNumber: 'UPI123' });
    assert.equal(payRes.statusCode, 201);
    assert.equal(payRes.body.data.studentFee.status, 'partial');
    assert.equal(payRes.body.data.studentFee.pendingAmount, 8000);
    manualPaymentId = payRes.body.data.payment._id;

    // Student downloads own receipt (JSON & HTML)
    const rcptJson = await request(app)
      .get(`/api/v1/erp/student/receipts/${manualPaymentId}`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(rcptJson.statusCode, 200);
    assert.equal(rcptJson.body.data.amount, 6000);

    const rcptHtml = await request(app)
      .get(`/api/v1/erp/student/receipts/${manualPaymentId}?format=html`)
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(rcptHtml.statusCode, 200);
    assert.match(rcptHtml.text, /Alpha School/);
    assert.equal(rcptHtml.headers['x-content-type-options'], 'nosniff');

    // Cross-tenant admin B blocked from receipt
    const crossRcpt = await request(app)
      .get(`/api/v1/erp/school-admin/finance/receipts/${manualPaymentId}`)
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(crossRcpt.statusCode, 404);

    // Teacher Fee Panel (read-only)
    const teacherFees = await request(app)
      .get('/api/v1/erp/teacher/fees')
      .set('Authorization', `Bearer ${teacherAToken}`);
    assert.equal(teacherFees.statusCode, 200);
    assert.equal(teacherFees.body.data.items.length, 1);

    // Student Fee Dashboard
    const stuDash = await request(app)
      .get('/api/v1/erp/student/fees')
      .set('Authorization', `Bearer ${studentAToken}`);
    assert.equal(stuDash.statusCode, 200);
    assert.equal(stuDash.body.data.summary.totalPaid, 6000);
    assert.equal(stuDash.body.data.summary.totalPending, 8000);
  });

  it('Verifies Razorpay signature strictly on backend (rejects forged, accepts valid HMAC-SHA256)', async () => {
    const orderId = 'order_test_phase6_001';
    const paymentId = 'pay_test_phase6_001';

    // Simulate an initiated Razorpay payment record in DB
    await FeePayment.create({
      schoolId: schoolA._id,
      studentFeeId: studentFeeA._id,
      studentId: studentA._id,
      receiptNumber: 'RCP-RZP-TEST1',
      amount: 8000,
      currency: 'INR',
      paymentMode: 'razorpay',
      status: 'initiated',
      razorpayOrderId: orderId,
      razorpaySignatureVerified: false,
    });

    // Forged signature MUST be rejected and NOT update fee ledger
    const badVerify = await request(app)
      .post('/api/v1/erp/student/fees/razorpay/verify')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        studentFeeId: studentFeeA._id,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: 'deadbeefdeadbeefdeadbeefdeadbeef',
      });
    assert.equal(badVerify.statusCode, 400);

    // Valid HMAC-SHA256 signature succeeds and marks fee fully PAID
    const validSig = crypto
      .createHmac('sha256', env.razorpay.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const okVerify = await request(app)
      .post('/api/v1/erp/student/fees/razorpay/verify')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        studentFeeId: studentFeeA._id,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
      });
    assert.equal(okVerify.statusCode, 200);
    assert.equal(okVerify.body.data.payment.razorpaySignatureVerified, true);
    assert.equal(okVerify.body.data.studentFee.status, 'paid');
    assert.equal(okVerify.body.data.studentFee.pendingAmount, 0);
  });

  it('Records extra expenses and computes accurate financial summary', async () => {
    const exp1 = await request(app)
      .post('/api/v1/erp/school-admin/finance/expenses')
      .set('Authorization', `Bearer ${adminAToken}`)
      .send({
        academicSessionId: sessionA._id,
        title: 'Electricity Bill',
        category: 'utilities',
        amount: 3500,
        expenseDate: '2026-12-15',
        paymentMode: 'bank_transfer',
        vendorName: 'State Power Corp',
      });
    assert.equal(exp1.statusCode, 201);

    const summary = await request(app)
      .get('/api/v1/erp/school-admin/finance/summary')
      .set('Authorization', `Bearer ${adminAToken}`);
    assert.equal(summary.statusCode, 200);
    assert.equal(summary.body.data.totalBilled, 14000);
    assert.equal(summary.body.data.totalCollected, 14000);
    assert.equal(summary.body.data.totalPending, 0);
    assert.equal(summary.body.data.totalExpenses, 3500);
    assert.equal(summary.body.data.netBalance, 10500);

    // Cross-tenant admin B summary is isolated (all zeros)
    const bSummary = await request(app)
      .get('/api/v1/erp/school-admin/finance/summary')
      .set('Authorization', `Bearer ${adminBToken}`);
    assert.equal(bSummary.statusCode, 200);
    assert.equal(bSummary.body.data.totalCollected, 0);
    assert.equal(bSummary.body.data.totalExpenses, 0);
  });
});
