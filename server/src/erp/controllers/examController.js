const asyncHandler = require('../../utils/asyncHandler');
const examService = require('../services/examService');

const listExaminations = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await examService.listExaminations(req.tenantId, req.query) });
});

const createExamination = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await examService.createExamination(req.tenantId, req.body, req) });
});

const updateExamination = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await examService.updateExamination(req.tenantId, req.params.examinationId, req.body, req),
  });
});

const upsertMarksheet = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await examService.upsertMarksheet(req.tenantSchool, req.body, req) });
});

const listMarksheets = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await examService.listMarksheets(req.tenantId, req.query) });
});

const publishMarksheet = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await examService.setMarksheetPublishStatus(req.tenantId, req.params.marksheetId, req.body.status, req),
  });
});

const studentListMarksheets = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await examService.getStudentPublishedMarksheets(req.tenantId, req.erpUser) });
});

const studentGetMarksheet = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await examService.getStudentPublishedMarksheetById(req.tenantId, req.erpUser, req.params.marksheetId),
  });
});

module.exports = {
  listExaminations,
  createExamination,
  updateExamination,
  upsertMarksheet,
  listMarksheets,
  publishMarksheet,
  studentListMarksheets,
  studentGetMarksheet,
};
