const Student = require('../models/Student');
const ErpUser = require('../models/User');
const ApiError = require('../../utils/ApiError');
const { ERP_ROLES } = require('../constants/roles');
const { ensureValidObjectId } = require('../utils/objectId');
const {
  parsePagination,
  parseSort,
  buildSearchFilter,
  formatPaginatedResponse,
} = require('../utils/queryBuilder');
const { recordErpAudit } = require('../middleware/erpAudit');
const { deleteTenantFile } = require('../middleware/erpUpload');
const { revokeAllUserSessions } = require('./authService');

async function listStudents(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(
    query,
    ['fullName', 'admissionNumber', 'rollNumber', 'className', 'admissionDate', 'status', 'createdAt'],
    { createdAt: -1 }
  );

  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  if (query.classId) filter.classId = ensureValidObjectId(query.classId, 'classId');
  if (query.sectionId) filter.sectionId = ensureValidObjectId(query.sectionId, 'sectionId');
  if (query.academicSessionId) {
    filter.academicSessionId = ensureValidObjectId(query.academicSessionId, 'academicSessionId');
  }
  if (query.className) filter.className = String(query.className).trim();
  const search = buildSearchFilter(query.q, ['fullName', 'admissionNumber', 'rollNumber', 'email', 'phone']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Student.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Student.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

async function getStudentById(schoolId, studentId) {
  const oid = ensureValidObjectId(studentId, 'studentId');
  const student = await Student.findOne({ _id: oid, schoolId })
    .populate('userId', 'email role status lastLoginAt')
    .lean();
  if (!student) throw new ApiError(404, 'Student not found in this school');
  return student;
}

async function assertStudentLimit(school) {
  const maxStudents = school.limits?.maxStudents;
  if (typeof maxStudents === 'number' && maxStudents > 0) {
    const activeCount = await Student.countDocuments({
      schoolId: school._id,
      status: { $in: ['active', 'suspended'] },
    });
    if (activeCount >= maxStudents) {
      throw new ApiError(403, `Student limit reached (${maxStudents}) for your current plan`);
    }
  }
}

async function createStudent(school, payload, req) {
  const schoolId = school._id;
  await assertStudentLimit(school);

  const { loginAccount, ...studentInput } = payload;
  const admissionNumber = studentInput.admissionNumber.toUpperCase();

  const existing = await Student.findOne({ schoolId, admissionNumber }).lean();
  if (existing) {
    throw new ApiError(409, 'A student with that admission number already exists in this school');
  }

  let linkedUser = null;
  if (loginAccount) {
    const loginEmail = loginAccount.email.toLowerCase();
    const existingUser = await ErpUser.findOne({ email: loginEmail }).lean();
    if (existingUser) {
      throw new ApiError(409, 'An ERP login account already exists with this email');
    }

    const passwordHash = await ErpUser.hashPassword(loginAccount.password);
    linkedUser = await ErpUser.create({
      name: [studentInput.firstName, studentInput.lastName].filter(Boolean).join(' ').trim(),
      email: loginEmail,
      phone: studentInput.phone || '',
      passwordHash,
      role: ERP_ROLES.STUDENT,
      schoolId,
      status: studentInput.status === 'active' ? 'active' : 'inactive',
      mustChangePassword: Boolean(loginAccount.mustChangePassword),
      createdBy: req.erpUser._id,
    });
  }

  let student;
  try {
    student = await Student.create({
      ...studentInput,
      schoolId,
      admissionNumber,
      userId: linkedUser ? linkedUser._id : null,
      dateOfBirth: new Date(studentInput.dateOfBirth),
      admissionDate: studentInput.admissionDate ? new Date(studentInput.admissionDate) : new Date(),
      createdBy: req.erpUser._id,
    });

    if (linkedUser) {
      linkedUser.profileRefModel = 'Student';
      linkedUser.profileRefId = student._id;
      await linkedUser.save();
    }
  } catch (err) {
    if (linkedUser) {
      await ErpUser.deleteOne({ _id: linkedUser._id });
    }
    throw err;
  }

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Student',
    resourceId: student._id,
    summary: `Created student ${student.fullName} (${student.admissionNumber})`,
  });

  return student;
}

async function updateStudent(schoolId, studentId, payload, req) {
  const oid = ensureValidObjectId(studentId, 'studentId');
  const student = await Student.findOne({ _id: oid, schoolId });
  if (!student) throw new ApiError(404, 'Student not found in this school');

  const { guardian, address, dateOfBirth, ...rest } = payload;
  Object.assign(student, rest);
  if (guardian) Object.assign(student.guardian, guardian);
  if (address) Object.assign(student.address, address);
  if (dateOfBirth !== undefined) student.dateOfBirth = new Date(dateOfBirth);

  await student.save();

  if (student.userId && rest.status !== undefined) {
    const nextUserStatus = rest.status === 'active' ? 'active' : 'inactive';
    await ErpUser.updateOne({ _id: student.userId, schoolId }, { $set: { status: nextUserStatus } });
    if (nextUserStatus !== 'active') {
      await revokeAllUserSessions(student.userId, 'student_status_change');
    }
  }

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Student',
    resourceId: student._id,
    summary: `Updated student ${student.fullName} (${student.admissionNumber})`,
  });

  return student;
}

async function updateStudentPhoto(schoolId, studentId, file, req) {
  const oid = ensureValidObjectId(studentId, 'studentId');
  const student = await Student.findOne({ _id: oid, schoolId });
  if (!student) throw new ApiError(404, 'Student not found in this school');

  if (student.photo?.storedFileName) {
    deleteTenantFile(schoolId, 'student-photos', student.photo.storedFileName);
  }

  student.photo = {
    storedFileName: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    uploadedAt: new Date(),
  };
  await student.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Student',
    resourceId: student._id,
    summary: `Updated photo for student ${student.admissionNumber}`,
  });

  return student;
}

async function deactivateStudent(schoolId, studentId, req) {
  const oid = ensureValidObjectId(studentId, 'studentId');
  const student = await Student.findOne({ _id: oid, schoolId });
  if (!student) throw new ApiError(404, 'Student not found in this school');

  student.status = 'inactive';
  await student.save();

  if (student.userId) {
    await ErpUser.updateOne({ _id: student.userId, schoolId }, { $set: { status: 'inactive' } });
    await revokeAllUserSessions(student.userId, 'student_deactivated');
  }

  await recordErpAudit({
    req,
    schoolId,
    action: 'STATUS_CHANGE',
    resourceType: 'Student',
    resourceId: student._id,
    summary: `Deactivated student ${student.admissionNumber}`,
  });

  return student;
}

async function getOwnStudentProfile(schoolId, user) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  if (!student) {
    throw new ApiError(404, 'Student profile is not linked to this account yet');
  }
  return student;
}

async function updateOwnStudentProfile(schoolId, user, payload, req) {
  const student = await Student.findOne({ schoolId, userId: user._id });
  if (!student) {
    throw new ApiError(404, 'Student profile is not linked to this account yet');
  }

  if (payload.phone !== undefined) student.phone = payload.phone;
  if (payload.address) Object.assign(student.address, payload.address);
  await student.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Student',
    resourceId: student._id,
    summary: `Student ${student.admissionNumber} updated own contact profile`,
  });

  return student;
}

module.exports = {
  assertStudentLimit,
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  updateStudentPhoto,
  deactivateStudent,
  getOwnStudentProfile,
  updateOwnStudentProfile,
};
