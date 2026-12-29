const AcademicSession = require('../models/AcademicSession');
const Department = require('../models/Department');
const ErpClass = require('../models/Class');
const Section = require('../models/Section');
const Subject = require('../models/Subject');
const Timetable = require('../models/Timetable');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const ApiError = require('../../utils/ApiError');
const { ensureValidObjectId } = require('../utils/objectId');
const { parsePagination, parseSort, buildSearchFilter, formatPaginatedResponse } = require('../utils/queryBuilder');
const { recordErpAudit } = require('../middleware/erpAudit');

function timeToMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

async function assertBelongsToSchool(Model, id, schoolId, label) {
  if (!id) return null;
  const oid = ensureValidObjectId(id, label);
  const doc = await Model.findOne({ _id: oid, schoolId }).lean();
  if (!doc) throw new ApiError(404, `${label} not found in this school`);
  return doc;
}

// ---------- Academic Sessions ----------

async function listSessions(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(query, ['name', 'code', 'startDate', 'status', 'createdAt'], { startDate: -1 });
  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  const search = buildSearchFilter(query.q, ['name', 'code']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    AcademicSession.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    AcademicSession.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createSession(schoolId, payload, req) {
  const startDate = new Date(payload.startDate);
  const endDate = new Date(payload.endDate);
  if (endDate <= startDate) {
    throw new ApiError(400, 'Academic session endDate must be after startDate');
  }

  if (payload.isCurrent) {
    await AcademicSession.updateMany({ schoolId }, { $set: { isCurrent: false } });
  }

  const session = await AcademicSession.create({
    ...payload,
    schoolId,
    code: payload.code.toUpperCase(),
    startDate,
    endDate,
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'AcademicSession',
    resourceId: session._id,
    summary: `Created academic session ${session.name} (${session.code})`,
  });
  return session;
}

async function updateSession(schoolId, sessionId, payload, req) {
  const oid = ensureValidObjectId(sessionId, 'sessionId');
  const session = await AcademicSession.findOne({ _id: oid, schoolId });
  if (!session) throw new ApiError(404, 'Academic session not found in this school');

  const updates = { ...payload };
  if (updates.startDate) updates.startDate = new Date(updates.startDate);
  if (updates.endDate) updates.endDate = new Date(updates.endDate);

  Object.assign(session, updates);
  if (session.endDate <= session.startDate) {
    throw new ApiError(400, 'Academic session endDate must be after startDate');
  }

  if (updates.isCurrent === true) {
    await AcademicSession.updateMany({ schoolId, _id: { $ne: session._id } }, { $set: { isCurrent: false } });
  }
  await session.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'AcademicSession',
    resourceId: session._id,
    summary: `Updated academic session ${session.name}`,
  });
  return session;
}

// ---------- Departments ----------

async function listDepartments(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  const search = buildSearchFilter(query.q, ['name', 'code']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Department.find(filter)
      .populate('headTeacherId', 'fullName employeeCode email')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Department.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createDepartment(schoolId, payload, req) {
  if (payload.headTeacherId) {
    await assertBelongsToSchool(Teacher, payload.headTeacherId, schoolId, 'headTeacherId');
  }
  const dept = await Department.create({
    ...payload,
    schoolId,
    code: payload.code.toUpperCase(),
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Department',
    resourceId: dept._id,
    summary: `Created department ${dept.name} (${dept.code})`,
  });
  return dept;
}

async function updateDepartment(schoolId, departmentId, payload, req) {
  const oid = ensureValidObjectId(departmentId, 'departmentId');
  if (payload.headTeacherId) {
    await assertBelongsToSchool(Teacher, payload.headTeacherId, schoolId, 'headTeacherId');
  }
  const dept = await Department.findOneAndUpdate(
    { _id: oid, schoolId },
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!dept) throw new ApiError(404, 'Department not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Department',
    resourceId: dept._id,
    summary: `Updated department ${dept.name}`,
  });
  return dept;
}

async function deleteDepartment(schoolId, departmentId, req) {
  const oid = ensureValidObjectId(departmentId, 'departmentId');
  const dept = await Department.findOneAndDelete({ _id: oid, schoolId });
  if (!dept) throw new ApiError(404, 'Department not found in this school');
  await recordErpAudit({
    req,
    schoolId,
    action: 'DELETE',
    resourceType: 'Department',
    resourceId: oid,
    summary: `Deleted department ${dept.name}`,
  });
  return dept;
}

// ---------- Classes ----------

async function listClasses(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  if (query.departmentId) filter.departmentId = ensureValidObjectId(query.departmentId, 'departmentId');
  const search = buildSearchFilter(query.q, ['name', 'code']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    ErpClass.find(filter)
      .populate('departmentId', 'name code')
      .sort({ numericOrder: 1, name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ErpClass.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createClass(schoolId, payload, req) {
  if (payload.departmentId) {
    await assertBelongsToSchool(Department, payload.departmentId, schoolId, 'departmentId');
  }
  const cls = await ErpClass.create({
    ...payload,
    schoolId,
    code: payload.code.toUpperCase(),
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Class',
    resourceId: cls._id,
    summary: `Created class ${cls.name} (${cls.code})`,
  });
  return cls;
}

async function updateClass(schoolId, classId, payload, req) {
  const oid = ensureValidObjectId(classId, 'classId');
  if (payload.departmentId) {
    await assertBelongsToSchool(Department, payload.departmentId, schoolId, 'departmentId');
  }
  const cls = await ErpClass.findOneAndUpdate(
    { _id: oid, schoolId },
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!cls) throw new ApiError(404, 'Class not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Class',
    resourceId: cls._id,
    summary: `Updated class ${cls.name}`,
  });
  return cls;
}

// ---------- Sections ----------

async function listSections(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  if (query.classId) filter.classId = ensureValidObjectId(query.classId, 'classId');
  const search = buildSearchFilter(query.q, ['name', 'roomNumber']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Section.find(filter)
      .populate('classId', 'name code')
      .populate('classTeacherId', 'fullName employeeCode')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Section.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createSection(schoolId, payload, req) {
  await assertBelongsToSchool(ErpClass, payload.classId, schoolId, 'classId');
  if (payload.classTeacherId) {
    await assertBelongsToSchool(Teacher, payload.classTeacherId, schoolId, 'classTeacherId');
  }

  const section = await Section.create({
    ...payload,
    schoolId,
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Section',
    resourceId: section._id,
    summary: `Created section ${section.name}`,
  });
  return section;
}

async function updateSection(schoolId, sectionId, payload, req) {
  const oid = ensureValidObjectId(sectionId, 'sectionId');
  if (payload.classTeacherId) {
    await assertBelongsToSchool(Teacher, payload.classTeacherId, schoolId, 'classTeacherId');
  }

  const section = await Section.findOneAndUpdate(
    { _id: oid, schoolId },
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!section) throw new ApiError(404, 'Section not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Section',
    resourceId: section._id,
    summary: `Updated section ${section.name}`,
  });
  return section;
}

// ---------- Subjects ----------

async function listSubjects(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  if (query.departmentId) filter.departmentId = ensureValidObjectId(query.departmentId, 'departmentId');
  if (query.classId) filter.classIds = ensureValidObjectId(query.classId, 'classId');
  const search = buildSearchFilter(query.q, ['name', 'code']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Subject.find(filter)
      .populate('departmentId', 'name code')
      .populate('classIds', 'name code')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Subject.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createSubject(schoolId, payload, req) {
  if (payload.passingMarks > payload.maxMarks) {
    throw new ApiError(400, 'passingMarks cannot exceed maxMarks');
  }
  if (payload.departmentId) {
    await assertBelongsToSchool(Department, payload.departmentId, schoolId, 'departmentId');
  }
  if (payload.classIds?.length) {
    for (const cid of payload.classIds) {
      await assertBelongsToSchool(ErpClass, cid, schoolId, 'classId');
    }
  }

  const subject = await Subject.create({
    ...payload,
    schoolId,
    code: payload.code.toUpperCase(),
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Subject',
    resourceId: subject._id,
    summary: `Created subject ${subject.name} (${subject.code})`,
  });
  return subject;
}

async function updateSubject(schoolId, subjectId, payload, req) {
  const oid = ensureValidObjectId(subjectId, 'subjectId');
  const subject = await Subject.findOne({ _id: oid, schoolId });
  if (!subject) throw new ApiError(404, 'Subject not found in this school');

  if (payload.departmentId) {
    await assertBelongsToSchool(Department, payload.departmentId, schoolId, 'departmentId');
  }
  if (payload.classIds?.length) {
    for (const cid of payload.classIds) {
      await assertBelongsToSchool(ErpClass, cid, schoolId, 'classId');
    }
  }

  Object.assign(subject, payload);
  if (subject.passingMarks > subject.maxMarks) {
    throw new ApiError(400, 'passingMarks cannot exceed maxMarks');
  }
  await subject.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Subject',
    resourceId: subject._id,
    summary: `Updated subject ${subject.name}`,
  });
  return subject;
}

// ---------- Timetable with Conflict Detection ----------

function slotsOverlap(startA, endA, startB, endB) {
  const a1 = timeToMinutes(startA);
  const a2 = timeToMinutes(endA);
  const b1 = timeToMinutes(startB);
  const b2 = timeToMinutes(endB);
  return a1 < b2 && b1 < a2;
}

async function assertNoTimetableClash({
  schoolId,
  academicSessionId,
  classId,
  sectionId,
  dayOfWeek,
  startTime,
  endTime,
  teacherId,
  roomNumber,
  excludeId = null,
}) {
  if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
    throw new ApiError(400, 'endTime must be later than startTime');
  }

  const filter = {
    schoolId,
    academicSessionId,
    dayOfWeek,
    status: 'active',
  };
  if (excludeId) filter._id = { $ne: excludeId };

  const sameDaySlots = await Timetable.find(filter).lean();

  for (const existing of sameDaySlots) {
    if (!slotsOverlap(startTime, endTime, existing.startTime, existing.endTime)) continue;

    if (String(existing.classId) === String(classId) && String(existing.sectionId) === String(sectionId)) {
      throw new ApiError(
        409,
        `Section already has a class scheduled from ${existing.startTime} to ${existing.endTime} on ${dayOfWeek}`
      );
    }

    if (String(existing.teacherId) === String(teacherId)) {
      throw new ApiError(
        409,
        `Teacher is already assigned to another class from ${existing.startTime} to ${existing.endTime} on ${dayOfWeek}`
      );
    }

    if (
      roomNumber &&
      existing.roomNumber &&
      existing.roomNumber.trim().toLowerCase() === roomNumber.trim().toLowerCase()
    ) {
      throw new ApiError(
        409,
        `Room ${roomNumber} is already booked from ${existing.startTime} to ${existing.endTime} on ${dayOfWeek}`
      );
    }
  }
}

function groupByDay(slots) {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const grouped = {};
  for (const d of days) grouped[d] = [];
  for (const slot of slots) {
    if (grouped[slot.dayOfWeek]) grouped[slot.dayOfWeek].push(slot);
  }
  return grouped;
}

async function listTimetable(schoolId, query) {
  const filter = { schoolId };
  if (query.academicSessionId) {
    filter.academicSessionId = ensureValidObjectId(query.academicSessionId, 'academicSessionId');
  }
  if (query.classId) filter.classId = ensureValidObjectId(query.classId, 'classId');
  if (query.sectionId) filter.sectionId = ensureValidObjectId(query.sectionId, 'sectionId');
  if (query.teacherId) filter.teacherId = ensureValidObjectId(query.teacherId, 'teacherId');
  if (query.dayOfWeek) filter.dayOfWeek = String(query.dayOfWeek).toLowerCase();
  if (query.status) filter.status = String(query.status);

  const items = await Timetable.find(filter)
    .populate('academicSessionId', 'name code isCurrent')
    .populate('classId', 'name code')
    .populate('sectionId', 'name roomNumber')
    .populate('subjectId', 'name code type')
    .populate('teacherId', 'fullName employeeCode')
    .sort({ dayOfWeek: 1, periodNumber: 1, startTime: 1 })
    .lean();

  return { items, byDay: groupByDay(items) };
}

async function createTimetableSlot(schoolId, payload, req) {
  await Promise.all([
    assertBelongsToSchool(AcademicSession, payload.academicSessionId, schoolId, 'academicSessionId'),
    assertBelongsToSchool(ErpClass, payload.classId, schoolId, 'classId'),
    assertBelongsToSchool(Section, payload.sectionId, schoolId, 'sectionId'),
    assertBelongsToSchool(Subject, payload.subjectId, schoolId, 'subjectId'),
    assertBelongsToSchool(Teacher, payload.teacherId, schoolId, 'teacherId'),
  ]);

  const section = await Section.findOne({ _id: payload.sectionId, schoolId }).lean();
  if (String(section.classId) !== String(payload.classId)) {
    throw new ApiError(400, 'Selected section does not belong to the specified class');
  }

  if (payload.status !== 'cancelled') {
    await assertNoTimetableClash({
      schoolId,
      academicSessionId: payload.academicSessionId,
      classId: payload.classId,
      sectionId: payload.sectionId,
      dayOfWeek: payload.dayOfWeek,
      startTime: payload.startTime,
      endTime: payload.endTime,
      teacherId: payload.teacherId,
      roomNumber: payload.roomNumber,
    });
  }

  const slot = await Timetable.create({
    ...payload,
    schoolId,
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Timetable',
    resourceId: slot._id,
    summary: `Added timetable slot (${slot.dayOfWeek} P${slot.periodNumber} ${slot.startTime}-${slot.endTime})`,
  });
  return slot;
}

async function updateTimetableSlot(schoolId, slotId, payload, req) {
  const oid = ensureValidObjectId(slotId, 'slotId');
  const slot = await Timetable.findOne({ _id: oid, schoolId });
  if (!slot) throw new ApiError(404, 'Timetable slot not found in this school');

  if (payload.subjectId) {
    await assertBelongsToSchool(Subject, payload.subjectId, schoolId, 'subjectId');
  }
  if (payload.teacherId) {
    await assertBelongsToSchool(Teacher, payload.teacherId, schoolId, 'teacherId');
  }

  const next = {
    dayOfWeek: payload.dayOfWeek ?? slot.dayOfWeek,
    periodNumber: payload.periodNumber ?? slot.periodNumber,
    startTime: payload.startTime ?? slot.startTime,
    endTime: payload.endTime ?? slot.endTime,
    subjectId: payload.subjectId ?? slot.subjectId,
    teacherId: payload.teacherId ?? slot.teacherId,
    roomNumber: payload.roomNumber ?? slot.roomNumber,
    status: payload.status ?? slot.status,
  };

  if (next.status !== 'cancelled') {
    await assertNoTimetableClash({
      schoolId,
      academicSessionId: slot.academicSessionId,
      classId: slot.classId,
      sectionId: slot.sectionId,
      dayOfWeek: next.dayOfWeek,
      startTime: next.startTime,
      endTime: next.endTime,
      teacherId: next.teacherId,
      roomNumber: next.roomNumber,
      excludeId: slot._id,
    });
  }

  Object.assign(slot, next);
  await slot.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Timetable',
    resourceId: slot._id,
    summary: `Updated timetable slot (${slot.dayOfWeek} P${slot.periodNumber})`,
  });
  return slot;
}

async function deleteTimetableSlot(schoolId, slotId, req) {
  const oid = ensureValidObjectId(slotId, 'slotId');
  const slot = await Timetable.findOneAndDelete({ _id: oid, schoolId });
  if (!slot) throw new ApiError(404, 'Timetable slot not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'DELETE',
    resourceType: 'Timetable',
    resourceId: oid,
    summary: `Deleted timetable slot (${slot.dayOfWeek} P${slot.periodNumber})`,
  });
  return slot;
}

async function getTeacherTimetable(schoolId, user, query) {
  const teacher = await Teacher.findOne({ schoolId, userId: user._id }).lean();
  if (!teacher) throw new ApiError(404, 'Teacher profile is not linked to this account yet');

  const filter = { ...query, teacherId: String(teacher._id), status: 'active' };
  if (!filter.academicSessionId) {
    const current = await AcademicSession.findOne({ schoolId, isCurrent: true }).lean();
    if (current) filter.academicSessionId = String(current._id);
  }
  return listTimetable(schoolId, filter);
}

async function getStudentTimetable(schoolId, user, query) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  if (!student) throw new ApiError(404, 'Student profile is not linked to this account yet');
  if (!student.classId || !student.sectionId) {
    return { items: [], byDay: groupByDay([]) };
  }

  const filter = {
    academicSessionId: query.academicSessionId || (student.academicSessionId ? String(student.academicSessionId) : undefined),
    classId: String(student.classId),
    sectionId: String(student.sectionId),
    status: 'active',
  };
  if (!filter.academicSessionId) {
    const current = await AcademicSession.findOne({ schoolId, isCurrent: true }).lean();
    if (current) filter.academicSessionId = String(current._id);
  }
  return listTimetable(schoolId, filter);
}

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
