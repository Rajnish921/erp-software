const asyncHandler = require('../../utils/asyncHandler');
const communicationService = require('../services/communicationService');

// Leave
const adminListLeaves = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await communicationService.listLeaveRequests(req.tenantId, req.query) });
});
const adminReviewLeave = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.reviewLeaveRequest(req.tenantId, req.params.leaveId, req.erpUser, req.body, req),
  });
});

const teacherListStudentLeaves = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.listLeaveRequests(req.tenantId, req.query, { applicantType: 'STUDENT' }),
  });
});
const teacherReviewStudentLeave = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.reviewLeaveRequest(req.tenantId, req.params.leaveId, req.erpUser, req.body, req),
  });
});
const teacherCreateOwnLeave = asyncHandler(async (req, res) => {
  res.status(201).json({
    success: true,
    data: await communicationService.createTeacherLeaveRequest(req.tenantId, req.erpUser, req.body, req),
  });
});
const teacherListOwnLeaves = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.listLeaveRequests(req.tenantId, req.query, { applicantUserId: req.erpUser._id }),
  });
});

const studentCreateLeave = asyncHandler(async (req, res) => {
  res.status(201).json({
    success: true,
    data: await communicationService.createStudentLeaveRequest(req.tenantId, req.erpUser, req.body, req),
  });
});
const studentListOwnLeaves = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.listLeaveRequests(req.tenantId, req.query, { applicantUserId: req.erpUser._id }),
  });
});
const cancelOwnLeave = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.cancelOwnLeaveRequest(req.tenantId, req.params.leaveId, req.erpUser, req),
  });
});

// Announcements
const adminListAnnouncements = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await communicationService.listAnnouncements(req.tenantId, req.query) });
});
const adminCreateAnnouncement = asyncHandler(async (req, res) => {
  res.status(201).json({
    success: true,
    data: await communicationService.createAnnouncement(req.tenantId, req.body, req),
  });
});
const adminUpdateAnnouncement = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.updateAnnouncement(req.tenantId, req.params.announcementId, req.body, req),
  });
});
const adminDeleteAnnouncement = asyncHandler(async (req, res) => {
  await communicationService.deleteAnnouncement(req.tenantId, req.params.announcementId, req);
  res.json({ success: true, message: 'Announcement deleted' });
});
const teacherListAnnouncements = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await communicationService.listAnnouncementsForTeacher(req.tenantId, req.query) });
});
const studentListAnnouncements = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.listAnnouncementsForStudent(req.tenantId, req.erpUser, req.query),
  });
});

// ERP Support Tickets
const createSupportTicket = asyncHandler(async (req, res) => {
  res.status(201).json({
    success: true,
    data: await communicationService.createErpSupportTicket(req.tenantSchool, req.erpUser, req.body, req),
  });
});
const listSupportTickets = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await communicationService.listMySupportTickets(req.tenantId, req.erpUser, req.query),
  });
});

module.exports = {
  adminListLeaves,
  adminReviewLeave,
  teacherListStudentLeaves,
  teacherReviewStudentLeave,
  teacherCreateOwnLeave,
  teacherListOwnLeaves,
  studentCreateLeave,
  studentListOwnLeaves,
  cancelOwnLeave,
  adminListAnnouncements,
  adminCreateAnnouncement,
  adminUpdateAnnouncement,
  adminDeleteAnnouncement,
  teacherListAnnouncements,
  studentListAnnouncements,
  createSupportTicket,
  listSupportTickets,
};
