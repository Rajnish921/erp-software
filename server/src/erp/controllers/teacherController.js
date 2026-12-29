const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const { cleanupUploadedFile } = require('../middleware/erpUpload');
const teacherService = require('../services/teacherService');
const studentService = require('../services/studentService');

const list = asyncHandler(async (req, res) => {
  const data = await teacherService.listTeachers(req.tenantId, req.query);
  res.json({ success: true, data });
});

const getById = asyncHandler(async (req, res) => {
  const data = await teacherService.getTeacherById(req.tenantId, req.params.teacherId);
  res.json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const data = await teacherService.createTeacher(req.tenantSchool, req.body, req);
  res.status(201).json({ success: true, data });
});

const update = asyncHandler(async (req, res) => {
  const data = await teacherService.updateTeacher(req.tenantId, req.params.teacherId, req.body, req);
  res.json({ success: true, data });
});

const assignClasses = asyncHandler(async (req, res) => {
  const data = await teacherService.assignTeacherClasses(
    req.tenantId,
    req.params.teacherId,
    req.body.assignedClasses,
    req
  );
  res.json({ success: true, data });
});

const uploadPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a valid PNG, JPG, JPEG, or WEBP photo');
  }
  try {
    const data = await teacherService.updateTeacherPhoto(req.tenantId, req.params.teacherId, req.file, req);
    res.json({ success: true, data });
  } catch (err) {
    cleanupUploadedFile(req.file);
    throw err;
  }
});

const deactivate = asyncHandler(async (req, res) => {
  const data = await teacherService.deactivateTeacher(req.tenantId, req.params.teacherId, req);
  res.json({ success: true, data });
});

const getMyProfile = asyncHandler(async (req, res) => {
  const data = await teacherService.getOwnTeacherProfile(req.tenantId, req.erpUser);
  res.json({ success: true, data });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const data = await teacherService.updateOwnTeacherProfile(req.tenantId, req.erpUser, req.body, req);
  res.json({ success: true, data });
});

const listSchoolStudents = asyncHandler(async (req, res) => {
  const data = await studentService.listStudents(req.tenantId, req.query);
  res.json({ success: true, data });
});

module.exports = {
  list,
  getById,
  create,
  update,
  assignClasses,
  uploadPhoto,
  deactivate,
  getMyProfile,
  updateMyProfile,
  listSchoolStudents,
};
