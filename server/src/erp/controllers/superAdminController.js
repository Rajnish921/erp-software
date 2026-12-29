const asyncHandler = require('../../utils/asyncHandler');
const superAdminService = require('../services/superAdminService');

const getDashboard = asyncHandler(async (_req, res) => {
  const data = await superAdminService.getDashboard();
  res.json({ success: true, data });
});

const getPlatformOverview = asyncHandler(async (_req, res) => {
  const data = await superAdminService.getPlatformOverview();
  res.json({ success: true, data });
});

const listSchools = asyncHandler(async (req, res) => {
  const data = await superAdminService.listSchools(req.query);
  res.json({ success: true, data });
});

const getSchoolById = asyncHandler(async (req, res) => {
  const data = await superAdminService.getSchoolById(req.params.schoolId);
  res.json({ success: true, data });
});

const createSchool = asyncHandler(async (req, res) => {
  const data = await superAdminService.createSchool(req.body, req);
  res.status(201).json({ success: true, data });
});

const updateSchool = asyncHandler(async (req, res) => {
  const data = await superAdminService.updateSchool(req.params.schoolId, req.body, req);
  res.json({ success: true, data });
});

const updateSchoolStatus = asyncHandler(async (req, res) => {
  const data = await superAdminService.updateSchoolStatus(req.params.schoolId, req.body, req);
  res.json({ success: true, data });
});

const listSubscriptions = asyncHandler(async (req, res) => {
  const data = await superAdminService.listSubscriptions(req.query);
  res.json({ success: true, data });
});

const createSubscription = asyncHandler(async (req, res) => {
  const data = await superAdminService.createSubscription(req.body, req);
  res.status(201).json({ success: true, data });
});

const updateSubscription = asyncHandler(async (req, res) => {
  const data = await superAdminService.updateSubscription(req.params.subscriptionId, req.body, req);
  res.json({ success: true, data });
});

const listUsers = asyncHandler(async (req, res) => {
  const data = await superAdminService.listUsers(req.query);
  res.json({ success: true, data });
});

const createUser = asyncHandler(async (req, res) => {
  const data = await superAdminService.createUser(req.body, req);
  res.status(201).json({ success: true, data });
});

const updateUser = asyncHandler(async (req, res) => {
  const data = await superAdminService.updateUser(req.params.userId, req.body, req);
  res.json({ success: true, data });
});

const listAuditLogs = asyncHandler(async (req, res) => {
  const data = await superAdminService.listAuditLogs(req.query);
  res.json({ success: true, data });
});

const listSupportTickets = asyncHandler(async (req, res) => {
  const data = await superAdminService.listSupportTickets(req.query);
  res.json({ success: true, data });
});

const updateSupportTicket = asyncHandler(async (req, res) => {
  const data = await superAdminService.updateSupportTicket(req.params.ticketId, req.body, req);
  res.json({ success: true, data });
});

const getSystemSettings = asyncHandler(async (_req, res) => {
  const data = await superAdminService.getSystemSettings();
  res.json({ success: true, data });
});

const updateSystemSettings = asyncHandler(async (req, res) => {
  const data = await superAdminService.updateSystemSettings(req.body, req);
  res.json({ success: true, data });
});

module.exports = {
  getDashboard,
  getPlatformOverview,
  listSchools,
  getSchoolById,
  createSchool,
  updateSchool,
  updateSchoolStatus,
  listSubscriptions,
  createSubscription,
  updateSubscription,
  listUsers,
  createUser,
  updateUser,
  listAuditLogs,
  listSupportTickets,
  updateSupportTicket,
  getSystemSettings,
  updateSystemSettings,
};
