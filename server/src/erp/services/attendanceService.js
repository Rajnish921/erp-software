const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const ErpClass = require('../models/Class');
const Section = require('../models/Section');
const AcademicSession = require('../models/AcademicSession');
const ApiError = require('../../utils/ApiError');
const { ensureValidObjectId } = require('../utils/objectId');
const { parsePagination, formatPaginatedResponse } = require('../utils/queryBuilder');
const { recordErpAudit } = require('../middleware/erpAudit');

function normalizeUtcDate(input) {
  const d = input ? new Date(input) : new Date();
  if (Number.isNaN(d.getTime())) {
    throw new ApiError(400, 'Invalid date value');
  }
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function buildDateRangeFilter(query = {}) {
  const dateFilter = {};
  if (query.date) {
    return normalizeUtcDate(query.date);
  }
  if (query.from) {
    dateFilter.$gte = normalizeUtcDate(query.from);
  }
  if (query.to) {
    dateFilter.$lte = normalizeUtcDate(query.to);
  }
  if (query.month && /^\d{4}-\d{2}$/.test(String(query.month))) {
    const [y, m] = String(query.month).split('-').map(Number);
    dateFilter.$gte = new Date(Date.UTC(y, m - 1, 1));
    dateFilter.$lte = new Date(Date.UTC(y, m, 0));
  }
  return Object.keys(dateFilter).length ? dateFilter : null;
}

function computeSummary(records) {
  const summary = { total: records.length, present: 0, absent: 0, late: 0, half_day: 0, excused: 0 };
  for (const r of records) {
    if (summary[r.status] !== undefined) summary[r.status] += 1;
  }
  const effectivePresent = summary.present + summary.late + summary.half_day * 0.5;
  summary.attendancePercentage =
    summary.total > 0 ? Number(((effectivePresent / summary.total) * 100).toFixed(2)) : 0;
  return summary;
}

async function markStudentAttendance(schoolId, payload, req) {
  const date = normalizeUtcDate(payload.date);
  const classDoc = await ErpClass.findOne({ _id: payload.classId, schoolId }).lean();
  if (!classDoc) throw new ApiError(404, 'Class not found in this school');

  const sectionDoc = await Section.findOne({ _id: payload.sectionId, schoolId, classId: payload.classId }).lean();
  if (!sectionDoc) throw new ApiError(404, 'Section not found for this class');

  let sessionId = payload.academicSessionId || null;
  if (!sessionId) {
    const current = await AcademicSession.findOne({ schoolId, isCurrent: true }).lean();
    if (current) sessionId = current._id;
  }

  const studentIds = payload.records.map((r) => r.studentId);
  const validStudents = await Student.find({
    _id: { $in: studentIds },
    schoolId,
  })
    .select('_id')
    .lean();

  if (validStudents.length !== new Set(studentIds).size) {
    throw new ApiError(400, 'One or more student IDs do not belong to this school');
  }

  const ops = payload.records.map((rec) => ({
    updateOne: {
      filter: {
        schoolId,
        attendeeType: 'STUDENT',
        studentId: rec.studentId,
        date,
      },
      update: {
        $set: {
          academicSessionId: sessionId,
          classId: payload.classId,
          sectionId: payload.sectionId,
          status: rec.status,
          remarks: rec.remarks || '',
          markedBy: req.erpUser._id,
        },
      },
      upsert: true,
    },
  }));

  await Attendance.bulkWrite(ops);

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Attendance',
    resourceId: `${classDoc.code}-${sectionDoc.name}-${date.toISOString().slice(0, 10)}`,
    summary: `Marked student attendance for ${classDoc.name}-${sectionDoc.name} (${payload.records.length} records)`,
  });

  const saved = await Attendance.find({
    schoolId,
    attendeeType: 'STUDENT',
    classId: payload.classId,
    sectionId: payload.sectionId,
    date,
  })
    .populate('studentId', 'fullName admissionNumber rollNumber')
    .lean();

  return { date, count: saved.length, records: saved, summary: computeSummary(saved) };
}

async function markTeacherAttendance(schoolId, payload, req) {
  const date = normalizeUtcDate(payload.date);

  let sessionId = payload.academicSessionId || null;
  if (!sessionId) {
    const current = await AcademicSession.findOne({ schoolId, isCurrent: true }).lean();
    if (current) sessionId = current._id;
  }

  const teacherIds = payload.records.map((r) => r.teacherId);
  const validTeachers = await Teacher.find({ _id: { $in: teacherIds }, schoolId }).select('_id').lean();
  if (validTeachers.length !== new Set(teacherIds).size) {
    throw new ApiError(400, 'One or more teacher IDs do not belong to this school');
  }

  const ops = payload.records.map((rec) => ({
    updateOne: {
      filter: {
        schoolId,
        attendeeType: 'TEACHER',
        teacherId: rec.teacherId,
        date,
      },
      update: {
        $set: {
          academicSessionId: sessionId,
          status: rec.status,
          remarks: rec.remarks || '',
          markedBy: req.erpUser._id,
        },
      },
      upsert: true,
    },
  }));

  await Attendance.bulkWrite(ops);

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'TeacherAttendance',
    resourceId: date.toISOString().slice(0, 10),
    summary: `Marked teacher attendance for ${payload.records.length} teacher(s)`,
  });

  const saved = await Attendance.find({
    schoolId,
    attendeeType: 'TEACHER',
    date,
    teacherId: { $in: teacherIds },
  })
    .populate('teacherId', 'fullName employeeCode designation')
    .lean();

  return { date, count: saved.length, records: saved, summary: computeSummary(saved) };
}

async function markOwnTeacherAttendance(schoolId, user, payload, req) {
  const teacher = await Teacher.findOne({ schoolId, userId: user._id }).lean();
  if (!teacher) throw new ApiError(404, 'Teacher profile is not linked to this account yet');

  const date = normalizeUtcDate(payload.date);
  const current = await AcademicSession.findOne({ schoolId, isCurrent: true }).lean();

  const record = await Attendance.findOneAndUpdate(
    { schoolId, attendeeType: 'TEACHER', teacherId: teacher._id, date },
    {
      $set: {
        academicSessionId: current ? current._id : null,
        status: payload.status || 'present',
        remarks: payload.remarks || '',
        markedBy: user._id,
      },
    },
    { new: true, upsert: true }
  ).lean();

  return record;
}

async function listAttendance(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.attendeeType) filter.attendeeType = String(query.attendeeType).toUpperCase();
  if (query.classId) filter.classId = ensureValidObjectId(query.classId, 'classId');
  if (query.sectionId) filter.sectionId = ensureValidObjectId(query.sectionId, 'sectionId');
  if (query.studentId) filter.studentId = ensureValidObjectId(query.studentId, 'studentId');
  if (query.teacherId) filter.teacherId = ensureValidObjectId(query.teacherId, 'teacherId');
  if (query.status) filter.status = String(query.status);

  const dateFilter = buildDateRangeFilter(query);
  if (dateFilter) filter.date = dateFilter;

  const [items, total, allForSummary] = await Promise.all([
    Attendance.find(filter)
      .populate('studentId', 'fullName admissionNumber rollNumber')
      .populate('teacherId', 'fullName employeeCode')
      .populate('classId', 'name code')
      .populate('sectionId', 'name')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Attendance.countDocuments(filter),
    Attendance.find(filter).select('status').lean(),
  ]);

  return {
    ...formatPaginatedResponse(items, total, page, limit),
    summary: computeSummary(allForSummary),
  };
}

async function getOwnTeacherAttendance(schoolId, user, query) {
  const teacher = await Teacher.findOne({ schoolId, userId: user._id }).lean();
  if (!teacher) throw new ApiError(404, 'Teacher profile is not linked to this account yet');
  return listAttendance(schoolId, { ...query, attendeeType: 'TEACHER', teacherId: String(teacher._id) });
}

async function getOwnStudentAttendance(schoolId, user, query) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  if (!student) throw new ApiError(404, 'Student profile is not linked to this account yet');
  return listAttendance(schoolId, { ...query, attendeeType: 'STUDENT', studentId: String(student._id) });
}

module.exports = {
  markStudentAttendance,
  markTeacherAttendance,
  markOwnTeacherAttendance,
  listAttendance,
  getOwnTeacherAttendance,
  getOwnStudentAttendance,
};
