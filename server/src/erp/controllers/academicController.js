const asyncHandler = require('../../utils/asyncHandler');
const academicService = require('../services/academicService');

const listSessions = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.listSessions(req.tenantId, req.query) });
});
const createSession = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await academicService.createSession(req.tenantId, req.body, req) });
});
const updateSession = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.updateSession(req.tenantId, req.params.sessionId, req.body, req) });
});

const listDepartments = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.listDepartments(req.tenantId, req.query) });
});
const createDepartment = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await academicService.createDepartment(req.tenantId, req.body, req) });
});
const updateDepartment = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.updateDepartment(req.tenantId, req.params.departmentId, req.body, req) });
});
const deleteDepartment = asyncHandler(async (req, res) => {
  await academicService.deleteDepartment(req.tenantId, req.params.departmentId, req);
  res.json({ success: true, message: 'Department deleted' });
});

const listClasses = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.listClasses(req.tenantId, req.query) });
});
const createClass = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await academicService.createClass(req.tenantId, req.body, req) });
});
const updateClass = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.updateClass(req.tenantId, req.params.classId, req.body, req) });
});

const listSections = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.listSections(req.tenantId, req.query) });
});
const createSection = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await academicService.createSection(req.tenantId, req.body, req) });
});
const updateSection = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.updateSection(req.tenantId, req.params.sectionId, req.body, req) });
});

const listSubjects = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.listSubjects(req.tenantId, req.query) });
});
const createSubject = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await academicService.createSubject(req.tenantId, req.body, req) });
});
const updateSubject = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.updateSubject(req.tenantId, req.params.subjectId, req.body, req) });
});

const listTimetable = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.listTimetable(req.tenantId, req.query) });
});
const createTimetableSlot = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await academicService.createTimetableSlot(req.tenantId, req.body, req) });
});
const updateTimetableSlot = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.updateTimetableSlot(req.tenantId, req.params.slotId, req.body, req) });
});
const deleteTimetableSlot = asyncHandler(async (req, res) => {
  await academicService.deleteTimetableSlot(req.tenantId, req.params.slotId, req);
  res.json({ success: true, message: 'Timetable slot deleted' });
});

const getTeacherTimetable = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.getTeacherTimetable(req.tenantId, req.erpUser, req.query) });
});
const getStudentTimetable = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await academicService.getStudentTimetable(req.tenantId, req.erpUser, req.query) });
});

module.exports = {
  listSessions,
  createSession,
  updateSession,
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  listClasses,
  createClass,
  updateClass,
  listSections,
  createSection,
  updateSection,
  listSubjects,
  createSubject,
  updateSubject,
  listTimetable,
  createTimetableSlot,
  updateTimetableSlot,
  deleteTimetableSlot,
  getTeacherTimetable,
  getStudentTimetable,
};
