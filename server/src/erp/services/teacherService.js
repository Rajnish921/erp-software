const Teacher = require('../models/Teacher');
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

async function listTeachers(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(query, ['fullName', 'employeeCode', 'joiningDate', 'status', 'createdAt'], { createdAt: -1 });

  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  if (query.departmentId) filter.departmentId = ensureValidObjectId(query.departmentId, 'departmentId');
  const search = buildSearchFilter(query.q, ['fullName', 'employeeCode', 'email', 'phone', 'designation']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Teacher.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Teacher.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

async function getTeacherById(schoolId, teacherId) {
  const oid = ensureValidObjectId(teacherId, 'teacherId');
  const teacher = await Teacher.findOne({ _id: oid, schoolId })
    .populate('userId', 'email role status lastLoginAt')
    .lean();
  if (!teacher) throw new ApiError(404, 'Teacher not found in this school');
  return teacher;
}

async function createTeacher(school, payload, req) {
  const schoolId = school._id;
  const maxTeachers = school.limits?.maxTeachers;
  if (typeof maxTeachers === 'number' && maxTeachers > 0) {
    const activeCount = await Teacher.countDocuments({ schoolId, status: { $ne: 'resigned' } });
    if (activeCount >= maxTeachers) {
      throw new ApiError(403, `Teacher limit reached (${maxTeachers}) for your current plan`);
    }
  }

  const { loginAccount, ...teacherInput } = payload;
  const employeeCode = teacherInput.employeeCode.toUpperCase();
  const email = teacherInput.email.toLowerCase();

  const existing = await Teacher.findOne({
    schoolId,
    $or: [{ employeeCode }, { email }],
  }).lean();
  if (existing) {
    throw new ApiError(409, 'A teacher with that employee code or email already exists in this school');
  }

  if (loginAccount) {
    const existingUser = await ErpUser.findOne({ email }).lean();
    if (existingUser) {
      throw new ApiError(409, 'An ERP login account already exists with this email');
    }
  }

  let linkedUser = null;
  if (loginAccount) {
    const passwordHash = await ErpUser.hashPassword(loginAccount.password);
    linkedUser = await ErpUser.create({
      name: [teacherInput.firstName, teacherInput.lastName].filter(Boolean).join(' ').trim(),
      email,
      phone: teacherInput.phone,
      passwordHash,
      role: ERP_ROLES.TEACHER,
      schoolId,
      status: teacherInput.status === 'active' ? 'active' : 'inactive',
      mustChangePassword: Boolean(loginAccount.mustChangePassword),
      createdBy: req.erpUser._id,
    });
  }

  let teacher;
  try {
    teacher = await Teacher.create({
      ...teacherInput,
      schoolId,
      employeeCode,
      email,
      userId: linkedUser ? linkedUser._id : null,
      dateOfBirth: teacherInput.dateOfBirth ? new Date(teacherInput.dateOfBirth) : null,
      joiningDate: teacherInput.joiningDate ? new Date(teacherInput.joiningDate) : new Date(),
      createdBy: req.erpUser._id,
    });

    if (linkedUser) {
      linkedUser.profileRefModel = 'Teacher';
      linkedUser.profileRefId = teacher._id;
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
    resourceType: 'Teacher',
    resourceId: teacher._id,
    summary: `Created teacher ${teacher.fullName} (${teacher.employeeCode})`,
  });

  return teacher;
}

async function updateTeacher(schoolId, teacherId, payload, req) {
  const oid = ensureValidObjectId(teacherId, 'teacherId');
  const teacher = await Teacher.findOne({ _id: oid, schoolId });
  if (!teacher) throw new ApiError(404, 'Teacher not found in this school');

  const { address, emergencyContact, dateOfBirth, joiningDate, ...rest } = payload;
  Object.assign(teacher, rest);
  if (address) Object.assign(teacher.address, address);
  if (emergencyContact) Object.assign(teacher.emergencyContact, emergencyContact);
  if (dateOfBirth !== undefined) teacher.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
  if (joiningDate !== undefined) teacher.joiningDate = joiningDate ? new Date(joiningDate) : teacher.joiningDate;

  await teacher.save();

  if (teacher.userId && rest.status !== undefined) {
    const nextUserStatus = rest.status === 'active' || rest.status === 'on_leave' ? 'active' : 'inactive';
    await ErpUser.updateOne({ _id: teacher.userId, schoolId }, { $set: { status: nextUserStatus } });
    if (nextUserStatus !== 'active') {
      await revokeAllUserSessions(teacher.userId, 'teacher_status_change');
    }
  }

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Teacher',
    resourceId: teacher._id,
    summary: `Updated teacher ${teacher.fullName} (${teacher.employeeCode})`,
  });

  return teacher;
}

async function assignTeacherClasses(schoolId, teacherId, assignedClasses, req) {
  const oid = ensureValidObjectId(teacherId, 'teacherId');
  const teacher = await Teacher.findOne({ _id: oid, schoolId });
  if (!teacher) throw new ApiError(404, 'Teacher not found in this school');

  teacher.assignedClasses = assignedClasses;
  await teacher.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Teacher',
    resourceId: teacher._id,
    summary: `Updated class/subject assignments for ${teacher.employeeCode}`,
  });

  return teacher;
}

async function updateTeacherPhoto(schoolId, teacherId, file, req) {
  const oid = ensureValidObjectId(teacherId, 'teacherId');
  const teacher = await Teacher.findOne({ _id: oid, schoolId });
  if (!teacher) throw new ApiError(404, 'Teacher not found in this school');

  if (teacher.photo?.storedFileName) {
    deleteTenantFile(schoolId, 'teacher-photos', teacher.photo.storedFileName);
  }

  teacher.photo = {
    storedFileName: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    uploadedAt: new Date(),
  };
  await teacher.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Teacher',
    resourceId: teacher._id,
    summary: `Updated photo for teacher ${teacher.employeeCode}`,
  });

  return teacher;
}

async function deactivateTeacher(schoolId, teacherId, req) {
  const oid = ensureValidObjectId(teacherId, 'teacherId');
  const teacher = await Teacher.findOne({ _id: oid, schoolId });
  if (!teacher) throw new ApiError(404, 'Teacher not found in this school');

  teacher.status = 'inactive';
  await teacher.save();

  if (teacher.userId) {
    await ErpUser.updateOne({ _id: teacher.userId, schoolId }, { $set: { status: 'inactive' } });
    await revokeAllUserSessions(teacher.userId, 'teacher_deactivated');
  }

  await recordErpAudit({
    req,
    schoolId,
    action: 'STATUS_CHANGE',
    resourceType: 'Teacher',
    resourceId: teacher._id,
    summary: `Deactivated teacher ${teacher.employeeCode}`,
  });

  return teacher;
}

async function getOwnTeacherProfile(schoolId, user) {
  const teacher = await Teacher.findOne({ schoolId, userId: user._id }).lean();
  if (!teacher) {
    throw new ApiError(404, 'Teacher profile is not linked to this account yet');
  }
  return teacher;
}

async function updateOwnTeacherProfile(schoolId, user, payload, req) {
  const teacher = await Teacher.findOne({ schoolId, userId: user._id });
  if (!teacher) {
    throw new ApiError(404, 'Teacher profile is not linked to this account yet');
  }

  if (payload.phone !== undefined) teacher.phone = payload.phone;
  if (payload.qualification !== undefined) teacher.qualification = payload.qualification;
  if (payload.address) Object.assign(teacher.address, payload.address);
  if (payload.emergencyContact) Object.assign(teacher.emergencyContact, payload.emergencyContact);
  await teacher.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Teacher',
    resourceId: teacher._id,
    summary: `Teacher ${teacher.employeeCode} updated own contact profile`,
  });

  return teacher;
}

module.exports = {
  listTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  assignTeacherClasses,
  updateTeacherPhoto,
  deactivateTeacher,
  getOwnTeacherProfile,
  updateOwnTeacherProfile,
};
