const asyncHandler = require('../../utils/asyncHandler');
const dashboardService = require('../services/dashboardService');

const schoolAdminDashboard = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await dashboardService.getSchoolAdminDashboard(req.tenantId) });
});

const teacherDashboard = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await dashboardService.getTeacherDashboard(req.tenantId, req.erpUser) });
});

const studentDashboard = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await dashboardService.getStudentDashboard(req.tenantId, req.erpUser) });
});

module.exports = {
  schoolAdminDashboard,
  teacherDashboard,
  studentDashboard,
};
