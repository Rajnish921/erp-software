const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Admission = require('../models/Admission');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { ERP_ROLES } = require('../constants/roles');
const { ensureValidObjectId } = require('../utils/objectId');
const { resolveTenantFilePath } = require('../middleware/erpUpload');

function sendPrivateFile(res, filePath, mimeType, originalName, disposition = 'inline') {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', mimeType || 'application/octet-stream');
  const safeName = String(originalName || 'file').replace(/["\r\n]/g, '_');
  res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
  return res.sendFile(filePath);
}

const getTeacherPhoto = asyncHandler(async (req, res) => {
  const teacherOid = ensureValidObjectId(req.params.teacherId, 'teacherId');
  const teacher = await Teacher.findOne({ _id: teacherOid, schoolId: req.tenantId }).lean();
  if (!teacher || !teacher.photo?.storedFileName) {
    throw new ApiError(404, 'Teacher photo not found');
  }

  const isOwner = teacher.userId && String(teacher.userId) === String(req.erpUser._id);
  const canView =
    req.erpUser.role === ERP_ROLES.SUPER_ADMIN ||
    req.erpUser.role === ERP_ROLES.SCHOOL_ADMIN ||
    (req.erpUser.role === ERP_ROLES.TEACHER && isOwner);

  if (!canView) {
    throw new ApiError(403, 'Not authorized to access this photo');
  }

  const filePath = resolveTenantFilePath(req.tenantId, 'teacher-photos', teacher.photo.storedFileName);
  if (!filePath) throw new ApiError(404, 'Photo file missing from storage');
  return sendPrivateFile(res, filePath, teacher.photo.mimeType, teacher.photo.originalName, 'inline');
});

const getStudentPhoto = asyncHandler(async (req, res) => {
  const studentOid = ensureValidObjectId(req.params.studentId, 'studentId');
  const student = await Student.findOne({ _id: studentOid, schoolId: req.tenantId }).lean();
  if (!student || !student.photo?.storedFileName) {
    throw new ApiError(404, 'Student photo not found');
  }

  const isOwner = student.userId && String(student.userId) === String(req.erpUser._id);
  const canView =
    req.erpUser.role === ERP_ROLES.SUPER_ADMIN ||
    req.erpUser.role === ERP_ROLES.SCHOOL_ADMIN ||
    req.erpUser.role === ERP_ROLES.TEACHER ||
    (req.erpUser.role === ERP_ROLES.STUDENT && isOwner);

  if (!canView) {
    throw new ApiError(403, 'Not authorized to access this photo');
  }

  const filePath = resolveTenantFilePath(req.tenantId, 'student-photos', student.photo.storedFileName);
  if (!filePath) throw new ApiError(404, 'Photo file missing from storage');
  return sendPrivateFile(res, filePath, student.photo.mimeType, student.photo.originalName, 'inline');
});

const getAdmissionDocument = asyncHandler(async (req, res) => {
  if (![ERP_ROLES.SUPER_ADMIN, ERP_ROLES.SCHOOL_ADMIN].includes(req.erpUser.role)) {
    throw new ApiError(403, 'Only administrators may access admission documents');
  }

  const admissionOid = ensureValidObjectId(req.params.admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: admissionOid, schoolId: req.tenantId }).lean();
  if (!admission) {
    throw new ApiError(404, 'Admission application not found');
  }

  const doc = (admission.documents || []).find((d) => String(d._id) === String(req.params.docId));
  if (!doc) {
    throw new ApiError(404, 'Admission document not found');
  }

  const filePath = resolveTenantFilePath(req.tenantId, 'admission-docs', doc.storedFileName);
  if (!filePath) throw new ApiError(404, 'Document file missing from storage');
  return sendPrivateFile(res, filePath, doc.mimeType, doc.originalName, 'attachment');
});

module.exports = {
  getTeacherPhoto,
  getStudentPhoto,
  getAdmissionDocument,
};
