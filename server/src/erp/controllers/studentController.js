const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const { cleanupUploadedFile } = require('../middleware/erpUpload');
const studentService = require('../services/studentService');

const list = asyncHandler(async (req, res) => {
  const data = await studentService.listStudents(req.tenantId, req.query);
  res.json({ success: true, data });
});

const getById = asyncHandler(async (req, res) => {
  const data = await studentService.getStudentById(req.tenantId, req.params.studentId);
  res.json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const data = await studentService.createStudent(req.tenantSchool, req.body, req);
  res.status(201).json({ success: true, data });
});

const update = asyncHandler(async (req, res) => {
  const data = await studentService.updateStudent(req.tenantId, req.params.studentId, req.body, req);
  res.json({ success: true, data });
});

const uploadPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a valid PNG, JPG, JPEG, or WEBP photo');
  }
  try {
    const data = await studentService.updateStudentPhoto(req.tenantId, req.params.studentId, req.file, req);
    res.json({ success: true, data });
  } catch (err) {
    cleanupUploadedFile(req.file);
    throw err;
  }
});

const deactivate = asyncHandler(async (req, res) => {
  const data = await studentService.deactivateStudent(req.tenantId, req.params.studentId, req);
  res.json({ success: true, data });
});

const getMyProfile = asyncHandler(async (req, res) => {
  const data = await studentService.getOwnStudentProfile(req.tenantId, req.erpUser);
  res.json({ success: true, data });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const data = await studentService.updateOwnStudentProfile(req.tenantId, req.erpUser, req.body, req);
  res.json({ success: true, data });
});

module.exports = {
  list,
  getById,
  create,
  update,
  uploadPhoto,
  deactivate,
  getMyProfile,
  updateMyProfile,
};
