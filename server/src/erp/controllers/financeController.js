const asyncHandler = require('../../utils/asyncHandler');
const financeService = require('../services/financeService');

const listFeeStructures = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await financeService.listFeeStructures(req.tenantId, req.query) });
});
const createFeeStructure = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await financeService.createFeeStructure(req.tenantSchool, req.body, req) });
});
const updateFeeStructure = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await financeService.updateFeeStructure(req.tenantId, req.params.feeStructureId, req.body, req),
  });
});

const assignStudentFees = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await financeService.assignStudentFees(req.tenantSchool, req.body, req) });
});
const listStudentFees = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await financeService.listStudentFees(req.tenantId, req.query) });
});

const recordManualPayment = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await financeService.recordManualPayment(req.tenantSchool, req.body, req) });
});
const listPayments = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await financeService.listPayments(req.tenantId, req.query) });
});

const adminGetReceipt = asyncHandler(async (req, res) => {
  const receipt = await financeService.getReceiptData(req.tenantSchool, req.params.paymentId);
  if (req.query.format === 'html') {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(financeService.renderReceiptHtml(receipt));
  }
  return res.json({ success: true, data: receipt });
});

const studentGetReceipt = asyncHandler(async (req, res) => {
  const receipt = await financeService.getReceiptData(req.tenantSchool, req.params.paymentId, {
    studentUserId: req.erpUser._id,
  });
  if (req.query.format === 'html') {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(financeService.renderReceiptHtml(receipt));
  }
  return res.json({ success: true, data: receipt });
});

const studentFeeDashboard = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await financeService.getStudentFeeDashboard(req.tenantId, req.erpUser) });
});

const studentInitiateRazorpay = asyncHandler(async (req, res) => {
  res.status(201).json({
    success: true,
    data: await financeService.initiateRazorpayOrder(req.tenantSchool, req.erpUser, req.body, { isStudent: true }),
  });
});

const studentVerifyRazorpay = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await financeService.verifyAndCompleteRazorpayPayment(req.tenantSchool, req.erpUser, req.body, req, {
      isStudent: true,
    }),
  });
});

const listExpenses = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await financeService.listExpenses(req.tenantId, req.query) });
});
const createExpense = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await financeService.createExpense(req.tenantSchool, req.body, req) });
});
const updateExpense = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await financeService.updateExpense(req.tenantId, req.params.expenseId, req.body, req) });
});
const deleteExpense = asyncHandler(async (req, res) => {
  await financeService.deleteExpense(req.tenantId, req.params.expenseId, req);
  res.json({ success: true, message: 'Expense deleted' });
});

const getFinancialSummary = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await financeService.getFinancialSummary(req.tenantId, req.query) });
});

module.exports = {
  listFeeStructures,
  createFeeStructure,
  updateFeeStructure,
  assignStudentFees,
  listStudentFees,
  recordManualPayment,
  listPayments,
  adminGetReceipt,
  studentGetReceipt,
  studentFeeDashboard,
  studentInitiateRazorpay,
  studentVerifyRazorpay,
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getFinancialSummary,
};
