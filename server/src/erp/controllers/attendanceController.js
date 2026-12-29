const asyncHandler = require('../../utils/asyncHandler');
const attendanceService = require('../services/attendanceService');

const markStudentAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceService.markStudentAttendance(req.tenantId, req.body, req);
  res.json({ success: true, data });
});

const markTeacherAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceService.markTeacherAttendance(req.tenantId, req.body, req);
  res.json({ success: true, data });
});

const listAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceService.listAttendance(req.tenantId, req.query);
  res.json({ success: true, data });
});

const teacherMarkSelfAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceService.markOwnTeacherAttendance(req.tenantId, req.erpUser, req.body, req);
  res.json({ success: true, data });
});

const teacherGetOwnAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceService.getOwnTeacherAttendance(req.tenantId, req.erpUser, req.query);
  res.json({ success: true, data });
});

const studentGetOwnAttendance = asyncHandler(async (req, res) => {
  const data = await attendanceService.getOwnStudentAttendance(req.tenantId, req.erpUser, req.query);
  res.json({ success: true, data });
});

module.exports = {
  markStudentAttendance,
  markTeacherAttendance,
  listAttendance,
  teacherMarkSelfAttendance,
  teacherGetOwnAttendance,
  studentGetOwnAttendance,
};
