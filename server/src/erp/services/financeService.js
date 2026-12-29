const crypto = require('crypto');
const FeeStructure = require('../models/FeeStructure');
const StudentFee = require('../models/StudentFee');
const FeePayment = require('../models/FeePayment');
const Expense = require('../models/Expense');
const AcademicSession = require('../models/AcademicSession');
const ErpClass = require('../models/Class');
const Student = require('../models/Student');
const ApiError = require('../../utils/ApiError');
const env = require('../../config/env');
const paymentService = require('../../services/paymentService');
const { ensureValidObjectId } = require('../utils/objectId');
const { parsePagination, buildSearchFilter, formatPaginatedResponse } = require('../utils/queryBuilder');
const { recordErpAudit } = require('../middleware/erpAudit');

function roundMoney(value) {
  return Number(Number(value || 0).toFixed(2));
}

function generateReceiptNumber(prefix = 'RCP') {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${String(prefix).toUpperCase()}-${year}-${suffix}`;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeFeeStatus(netAmount, paidAmount) {
  if (netAmount <= 0) return 'waived';
  if (paidAmount >= netAmount) return 'paid';
  if (paidAmount > 0) return 'partial';
  return 'pending';
}

// ---------- Fee Structures ----------

async function listFeeStructures(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.academicSessionId) filter.academicSessionId = ensureValidObjectId(query.academicSessionId, 'academicSessionId');
  if (query.classId) filter.classId = ensureValidObjectId(query.classId, 'classId');
  if (query.status) filter.status = String(query.status);
  const search = buildSearchFilter(query.q, ['name', 'code']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    FeeStructure.find(filter)
      .populate('academicSessionId', 'name code')
      .populate('classId', 'name code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FeeStructure.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createFeeStructure(school, payload, req) {
  const schoolId = school._id;
  const session = await AcademicSession.findOne({ _id: payload.academicSessionId, schoolId }).lean();
  if (!session) throw new ApiError(404, 'Academic session not found in this school');

  if (payload.classId) {
    const cls = await ErpClass.findOne({ _id: payload.classId, schoolId }).lean();
    if (!cls) throw new ApiError(404, 'Class not found in this school');
  }

  const totalAmount = roundMoney(payload.items.reduce((sum, item) => sum + item.amount, 0));
  const feeStructure = await FeeStructure.create({
    ...payload,
    schoolId,
    code: payload.code.toUpperCase(),
    totalAmount,
    dueDate: new Date(payload.dueDate),
    currency: school.currency || 'INR',
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'FeeStructure',
    resourceId: feeStructure._id,
    summary: `Created fee structure ${feeStructure.name} (${feeStructure.totalAmount} ${feeStructure.currency})`,
  });
  return feeStructure;
}

async function updateFeeStructure(schoolId, feeStructureId, payload, req) {
  const oid = ensureValidObjectId(feeStructureId, 'feeStructureId');
  const fs = await FeeStructure.findOne({ _id: oid, schoolId });
  if (!fs) throw new ApiError(404, 'Fee structure not found in this school');

  if (payload.items) {
    fs.items = payload.items;
    fs.totalAmount = roundMoney(payload.items.reduce((sum, item) => sum + item.amount, 0));
  }
  if (payload.dueDate) fs.dueDate = new Date(payload.dueDate);
  for (const field of ['name', 'status', 'description']) {
    if (payload[field] !== undefined) fs[field] = payload[field];
  }
  await fs.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'FeeStructure',
    resourceId: fs._id,
    summary: `Updated fee structure ${fs.name}`,
  });
  return fs;
}

// ---------- Student Fee Ledger Assignment ----------

async function assignStudentFees(school, payload, req) {
  const schoolId = school._id;
  const fs = await FeeStructure.findOne({ _id: payload.feeStructureId, schoolId }).lean();
  if (!fs) throw new ApiError(404, 'Fee structure not found in this school');

  let students = [];
  if (payload.studentId) {
    const stu = await Student.findOne({ _id: payload.studentId, schoolId }).lean();
    if (!stu) throw new ApiError(404, 'Student not found in this school');
    students = [stu];
  } else {
    const stuFilter = { schoolId, classId: payload.classId, status: 'active' };
    if (payload.sectionId) stuFilter.sectionId = payload.sectionId;
    students = await Student.find(stuFilter).lean();
    if (students.length === 0) {
      throw new ApiError(404, 'No active students found matching the class/section filter');
    }
  }

  const totalAmount = roundMoney(fs.totalAmount);
  const discountAmount = roundMoney(payload.discountAmount || 0);
  const fineAmount = roundMoney(payload.fineAmount || 0);
  const netAmount = roundMoney(Math.max(0, totalAmount - discountAmount + fineAmount));
  const dueDate = payload.dueDate ? new Date(payload.dueDate) : fs.dueDate;

  let createdCount = 0;
  let skippedCount = 0;

  for (const student of students) {
    const exists = await StudentFee.findOne({
      schoolId,
      studentId: student._id,
      feeStructureId: fs._id,
    }).lean();
    if (exists) {
      skippedCount += 1;
      continue;
    }

    await StudentFee.create({
      schoolId,
      studentId: student._id,
      academicSessionId: fs.academicSessionId,
      feeStructureId: fs._id,
      title: fs.name,
      totalAmount,
      discountAmount,
      fineAmount,
      netAmount,
      paidAmount: 0,
      pendingAmount: netAmount,
      dueDate,
      currency: fs.currency || school.currency || 'INR',
      status: computeFeeStatus(netAmount, 0),
      notes: payload.notes || '',
      createdBy: req.erpUser._id,
    });
    createdCount += 1;
  }

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'StudentFee',
    resourceId: fs._id,
    summary: `Assigned fee "${fs.name}" to ${createdCount} student(s) (skipped ${skippedCount})`,
  });

  return { createdCount, skippedCount };
}

async function listStudentFees(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  if (query.studentId) filter.studentId = ensureValidObjectId(query.studentId, 'studentId');
  if (query.academicSessionId) filter.academicSessionId = ensureValidObjectId(query.academicSessionId, 'academicSessionId');
  if (query.feeStructureId) filter.feeStructureId = ensureValidObjectId(query.feeStructureId, 'feeStructureId');
  if (query.overdue === 'true') {
    filter.status = { $in: ['pending', 'partial'] };
    filter.dueDate = { $lt: new Date() };
  }

  const [items, total] = await Promise.all([
    StudentFee.find(filter)
      .populate('studentId', 'fullName admissionNumber rollNumber className sectionName')
      .populate('feeStructureId', 'name code')
      .sort({ dueDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentFee.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

// ---------- Payments & Receipts ----------

async function recordManualPayment(school, payload, req) {
  const schoolId = school._id;
  const studentFee = await StudentFee.findOne({ _id: payload.studentFeeId, schoolId });
  if (!studentFee) throw new ApiError(404, 'Student fee record not found in this school');

  const amount = roundMoney(payload.amount);
  if (studentFee.pendingAmount <= 0) {
    throw new ApiError(400, 'This fee record is already fully paid');
  }
  if (amount > studentFee.pendingAmount) {
    throw new ApiError(400, `Payment amount (${amount}) exceeds pending balance (${studentFee.pendingAmount})`);
  }

  const receiptNumber = generateReceiptNumber(school.settings?.receiptPrefix || 'RCP');
  const payment = await FeePayment.create({
    schoolId,
    studentFeeId: studentFee._id,
    studentId: studentFee.studentId,
    receiptNumber,
    amount,
    currency: studentFee.currency,
    paymentMode: payload.paymentMode,
    status: 'completed',
    referenceNumber: payload.referenceNumber || '',
    paidAt: payload.paidAt ? new Date(payload.paidAt) : new Date(),
    collectedBy: req.erpUser._id,
    remarks: payload.remarks || '',
  });

  studentFee.paidAmount = roundMoney(studentFee.paidAmount + amount);
  studentFee.pendingAmount = roundMoney(Math.max(0, studentFee.netAmount - studentFee.paidAmount));
  studentFee.status = computeFeeStatus(studentFee.netAmount, studentFee.paidAmount);
  await studentFee.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'FeePayment',
    resourceId: payment._id,
    summary: `Recorded payment ${receiptNumber} (${amount} ${payment.currency}) via ${payment.paymentMode}`,
  });

  return { payment, studentFee };
}

async function listPayments(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.studentId) filter.studentId = ensureValidObjectId(query.studentId, 'studentId');
  if (query.studentFeeId) filter.studentFeeId = ensureValidObjectId(query.studentFeeId, 'studentFeeId');
  if (query.status) filter.status = String(query.status);
  if (query.paymentMode) filter.paymentMode = String(query.paymentMode);
  const search = buildSearchFilter(query.q, ['receiptNumber', 'referenceNumber', 'razorpayPaymentId']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    FeePayment.find(filter)
      .populate('studentId', 'fullName admissionNumber className sectionName')
      .populate('studentFeeId', 'title netAmount pendingAmount status')
      .sort({ paidAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FeePayment.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function initiateRazorpayOrder(school, user, payload, { isStudent = false } = {}) {
  if (!paymentService.isRazorpayConfigured()) {
    throw new ApiError(503, 'Online Razorpay payments are not configured for this environment');
  }

  const schoolId = school._id;
  const studentFee = await StudentFee.findOne({ _id: payload.studentFeeId, schoolId });
  if (!studentFee) throw new ApiError(404, 'Student fee record not found');

  if (isStudent) {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    if (!student || String(student._id) !== String(studentFee.studentId)) {
      throw new ApiError(403, 'You can only pay your own fee records');
    }
  }

  const amount = roundMoney(payload.amount);
  if (amount > studentFee.pendingAmount) {
    throw new ApiError(400, `Amount exceeds pending balance (${studentFee.pendingAmount})`);
  }

  // Create Razorpay order using official REST API with basic auth
  const authHeader = Buffer.from(`${env.razorpay.keyId}:${env.razorpay.keySecret}`).toString('base64');
  const orderResp = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(amount * 100), // paise
      currency: studentFee.currency || 'INR',
      receipt: generateReceiptNumber(school.settings?.receiptPrefix || 'RCP'),
      notes: {
        schoolId: String(schoolId),
        studentFeeId: String(studentFee._id),
      },
    }),
  });

  if (!orderResp.ok) {
    throw new ApiError(502, 'Unable to initiate Razorpay payment order');
  }

  const orderData = await orderResp.json();
  const payment = await FeePayment.create({
    schoolId,
    studentFeeId: studentFee._id,
    studentId: studentFee.studentId,
    receiptNumber: orderData.receipt || generateReceiptNumber(school.settings?.receiptPrefix || 'RCP'),
    amount,
    currency: studentFee.currency || 'INR',
    paymentMode: 'razorpay',
    status: 'initiated',
    razorpayOrderId: orderData.id,
    razorpaySignatureVerified: false,
    collectedBy: user._id,
  });

  return {
    paymentId: payment._id,
    orderId: orderData.id,
    amount: payment.amount,
    amountPaise: orderData.amount,
    currency: payment.currency,
    keyId: env.razorpay.keyId,
  };
}

async function verifyAndCompleteRazorpayPayment(school, user, payload, req, { isStudent = false } = {}) {
  const schoolId = school._id;
  const studentFee = await StudentFee.findOne({ _id: payload.studentFeeId, schoolId });
  if (!studentFee) throw new ApiError(404, 'Student fee record not found');

  if (isStudent) {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    if (!student || String(student._id) !== String(studentFee.studentId)) {
      throw new ApiError(403, 'Not authorized to verify this fee payment');
    }
  }

  // Strictly verify HMAC-SHA256 signature on backend before changing any ledger state
  const isValid = paymentService.verifyRazorpaySignature({
    orderId: payload.razorpayOrderId,
    paymentId: payload.razorpayPaymentId,
    signature: payload.razorpaySignature,
  });

  const payment = await FeePayment.findOne({
    schoolId,
    studentFeeId: studentFee._id,
    razorpayOrderId: payload.razorpayOrderId,
  });
  if (!payment) {
    throw new ApiError(404, 'Initiated payment order not found');
  }

  if (!isValid) {
    payment.status = 'failed';
    payment.remarks = 'Razorpay signature verification failed';
    await payment.save();
    throw new ApiError(400, 'Payment signature verification failed');
  }

  if (payment.status === 'completed') {
    return { payment, studentFee };
  }

  if (payment.amount > studentFee.pendingAmount) {
    throw new ApiError(409, 'Pending balance is lower than order amount');
  }

  payment.status = 'completed';
  payment.razorpayPaymentId = payload.razorpayPaymentId;
  payment.razorpaySignatureVerified = true;
  payment.paidAt = new Date();
  await payment.save();

  studentFee.paidAmount = roundMoney(studentFee.paidAmount + payment.amount);
  studentFee.pendingAmount = roundMoney(Math.max(0, studentFee.netAmount - studentFee.paidAmount));
  studentFee.status = computeFeeStatus(studentFee.netAmount, studentFee.paidAmount);
  await studentFee.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'FeePayment',
    resourceId: payment._id,
    summary: `Verified Razorpay payment ${payment.receiptNumber} (${payment.amount} ${payment.currency})`,
  });

  return { payment, studentFee };
}

async function getReceiptData(school, paymentId, { studentUserId = null } = {}) {
  const oid = ensureValidObjectId(paymentId, 'paymentId');
  const payment = await FeePayment.findOne({ _id: oid, schoolId: school._id, status: 'completed' })
    .populate('studentId', 'fullName admissionNumber rollNumber className sectionName guardian')
    .populate('studentFeeId', 'title totalAmount discountAmount fineAmount netAmount paidAmount pendingAmount dueDate')
    .lean();

  if (!payment) throw new ApiError(404, 'Completed payment receipt not found');

  if (studentUserId) {
    const student = await Student.findOne({ schoolId: school._id, userId: studentUserId }).lean();
    if (!student || String(student._id) !== String(payment.studentId?._id)) {
      throw new ApiError(403, 'Not authorized to download this receipt');
    }
  }

  return {
    receiptNumber: payment.receiptNumber,
    paidAt: payment.paidAt,
    amount: payment.amount,
    currency: payment.currency,
    paymentMode: payment.paymentMode,
    referenceNumber: payment.referenceNumber || payment.razorpayPaymentId || '',
    school: {
      name: school.name,
      code: school.code,
      email: school.email,
      phone: school.phone || '',
      address: school.address || {},
    },
    student: {
      fullName: payment.studentId?.fullName || '',
      admissionNumber: payment.studentId?.admissionNumber || '',
      rollNumber: payment.studentId?.rollNumber || '',
      className: payment.studentId?.className || '',
      sectionName: payment.studentId?.sectionName || '',
    },
    fee: {
      title: payment.studentFeeId?.title || '',
      netAmount: payment.studentFeeId?.netAmount || 0,
      paidAmount: payment.studentFeeId?.paidAmount || 0,
      pendingAmount: payment.studentFeeId?.pendingAmount || 0,
    },
  };
}

function renderReceiptHtml(receipt) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Receipt ${escapeHtml(receipt.receiptNumber)}</title>
<style>body{font-family:Arial,sans-serif;max-width:720px;margin:24px auto;padding:24px;border:1px solid #cbd5e1;color:#0f172a}h1{margin:0;font-size:22px}.meta{display:flex;justify-content:space-between;margin:16px 0;font-size:14px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:14px}.total{font-weight:bold;background:#f8fafc}</style>
</head>
<body>
  <h1>${escapeHtml(receipt.school.name)}</h1>
  <p>${escapeHtml(receipt.school.email)} | ${escapeHtml(receipt.school.phone)}</p>
  <hr />
  <div class="meta">
    <div><strong>Receipt #:</strong> ${escapeHtml(receipt.receiptNumber)}<br/><strong>Date:</strong> ${escapeHtml(receipt.paidAt ? new Date(receipt.paidAt).toISOString().slice(0, 10) : '')}</div>
    <div><strong>Student:</strong> ${escapeHtml(receipt.student.fullName)}<br/><strong>Admission #:</strong> ${escapeHtml(receipt.student.admissionNumber)}</div>
  </div>
  <table>
    <thead><tr><th>Fee Description</th><th>Payment Mode</th><th>Reference</th><th>Amount (${escapeHtml(receipt.currency)})</th></tr></thead>
    <tbody>
      <tr>
        <td>${escapeHtml(receipt.fee.title)}</td>
        <td>${escapeHtml(receipt.paymentMode)}</td>
        <td>${escapeHtml(receipt.referenceNumber || '-')}</td>
        <td>${escapeHtml(receipt.amount.toFixed(2))}</td>
      </tr>
      <tr class="total"><td colspan="3">Remaining Pending Balance</td><td>${escapeHtml(receipt.fee.pendingAmount.toFixed(2))}</td></tr>
    </tbody>
  </table>
</body>
</html>`;
}

// ---------- Extra Expenses ----------

async function listExpenses(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.category) filter.category = String(query.category);
  if (query.academicSessionId) filter.academicSessionId = ensureValidObjectId(query.academicSessionId, 'academicSessionId');
  const search = buildSearchFilter(query.q, ['title', 'vendorName', 'referenceNumber']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Expense.find(filter).sort({ expenseDate: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Expense.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createExpense(school, payload, req) {
  const expense = await Expense.create({
    ...payload,
    schoolId: school._id,
    amount: roundMoney(payload.amount),
    currency: school.currency || 'INR',
    expenseDate: new Date(payload.expenseDate),
    recordedBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId: school._id,
    action: 'CREATE',
    resourceType: 'Expense',
    resourceId: expense._id,
    summary: `Recorded expense "${expense.title}" (${expense.amount} ${expense.currency})`,
  });
  return expense;
}

async function updateExpense(schoolId, expenseId, payload, req) {
  const oid = ensureValidObjectId(expenseId, 'expenseId');
  const updates = { ...payload };
  if (updates.expenseDate) updates.expenseDate = new Date(updates.expenseDate);
  if (updates.amount !== undefined) updates.amount = roundMoney(updates.amount);

  const expense = await Expense.findOneAndUpdate(
    { _id: oid, schoolId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!expense) throw new ApiError(404, 'Expense record not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Expense',
    resourceId: expense._id,
    summary: `Updated expense "${expense.title}"`,
  });
  return expense;
}

async function deleteExpense(schoolId, expenseId, req) {
  const oid = ensureValidObjectId(expenseId, 'expenseId');
  const expense = await Expense.findOneAndDelete({ _id: oid, schoolId });
  if (!expense) throw new ApiError(404, 'Expense record not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'DELETE',
    resourceType: 'Expense',
    resourceId: oid,
    summary: `Deleted expense "${expense.title}"`,
  });
  return expense;
}

// ---------- Financial Summary ----------

async function getFinancialSummary(schoolId, query = {}) {
  const match = { schoolId };
  if (query.academicSessionId) {
    match.academicSessionId = ensureValidObjectId(query.academicSessionId, 'academicSessionId');
  }

  const now = new Date();
  const [feeAgg, overdueAgg, expenseAgg, expenseByCatAgg] = await Promise.all([
    StudentFee.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalBilled: { $sum: '$netAmount' },
          totalCollected: { $sum: '$paidAmount' },
          totalPending: { $sum: '$pendingAmount' },
          recordCount: { $sum: 1 },
        },
      },
    ]),
    StudentFee.aggregate([
      { $match: { ...match, status: { $in: ['pending', 'partial'] }, dueDate: { $lt: now } } },
      { $group: { _id: null, totalOverdue: { $sum: '$pendingAmount' }, count: { $sum: 1 } } },
    ]),
    Expense.aggregate([
      { $match: match },
      { $group: { _id: null, totalExpenses: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Expense.aggregate([
      { $match: match },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
  ]);

  const totalBilled = roundMoney(feeAgg[0]?.totalBilled || 0);
  const totalCollected = roundMoney(feeAgg[0]?.totalCollected || 0);
  const totalPending = roundMoney(feeAgg[0]?.totalPending || 0);
  const totalOverdue = roundMoney(overdueAgg[0]?.totalOverdue || 0);
  const totalExpenses = roundMoney(expenseAgg[0]?.totalExpenses || 0);

  return {
    totalBilled,
    totalCollected,
    totalPending,
    totalOverdue,
    overdueCount: overdueAgg[0]?.count || 0,
    totalExpenses,
    netBalance: roundMoney(totalCollected - totalExpenses),
    expensesByCategory: expenseByCatAgg,
    paymentGateway: paymentService.getPaymentGatewayInfo(),
  };
}

// ---------- Student Fee Dashboard ----------

async function getStudentFeeDashboard(schoolId, user) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  if (!student) throw new ApiError(404, 'Student profile is not linked to this account yet');

  const [fees, payments] = await Promise.all([
    StudentFee.find({ schoolId, studentId: student._id }).sort({ dueDate: 1 }).lean(),
    FeePayment.find({ schoolId, studentId: student._id, status: 'completed' }).sort({ paidAt: -1 }).lean(),
  ]);

  const totalBilled = roundMoney(fees.reduce((sum, f) => sum + f.netAmount, 0));
  const totalPaid = roundMoney(fees.reduce((sum, f) => sum + f.paidAmount, 0));
  const totalPending = roundMoney(fees.reduce((sum, f) => sum + f.pendingAmount, 0));

  return {
    summary: { totalBilled, totalPaid, totalPending },
    fees,
    payments,
    paymentGateway: paymentService.getPaymentGatewayInfo(),
  };
}

module.exports = {
  listFeeStructures,
  createFeeStructure,
  updateFeeStructure,
  assignStudentFees,
  listStudentFees,
  recordManualPayment,
  listPayments,
  initiateRazorpayOrder,
  verifyAndCompleteRazorpayPayment,
  getReceiptData,
  renderReceiptHtml,
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getFinancialSummary,
  getStudentFeeDashboard,
};
