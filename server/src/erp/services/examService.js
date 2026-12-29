const Examination = require('../models/Examination');
const Marksheet = require('../models/Marksheet');
const AcademicSession = require('../models/AcademicSession');
const ErpClass = require('../models/Class');
const Section = require('../models/Section');
const Subject = require('../models/Subject');
const Student = require('../models/Student');
const ApiError = require('../../utils/ApiError');
const { ensureValidObjectId } = require('../utils/objectId');
const { parsePagination, buildSearchFilter, formatPaginatedResponse } = require('../utils/queryBuilder');
const { recordErpAudit } = require('../middleware/erpAudit');

function resolveGrade(percentage, gradingScale = []) {
  const sorted = [...gradingScale].sort((a, b) => b.minPercentage - a.minPercentage);
  for (const band of sorted) {
    if (percentage >= band.minPercentage && percentage <= band.maxPercentage) {
      return { grade: band.grade, remark: band.remark || '' };
    }
  }
  return { grade: percentage >= 35 ? 'D' : 'F', remark: percentage >= 35 ? 'Pass' : 'Fail' };
}

async function validateExamSubjects(schoolId, subjects) {
  const subjectIds = subjects.map((s) => s.subjectId);
  const found = await Subject.find({ _id: { $in: subjectIds }, schoolId }).select('_id').lean();
  if (found.length !== new Set(subjectIds).size) {
    throw new ApiError(404, 'One or more exam subjects were not found in this school');
  }
  for (const s of subjects) {
    if (s.passingMarks > s.maxMarks) {
      throw new ApiError(400, 'Subject passingMarks cannot exceed maxMarks');
    }
  }
}

async function listExaminations(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.academicSessionId) {
    filter.academicSessionId = ensureValidObjectId(query.academicSessionId, 'academicSessionId');
  }
  if (query.classId) filter.classId = ensureValidObjectId(query.classId, 'classId');
  if (query.status) filter.status = String(query.status);
  if (query.examType) filter.examType = String(query.examType);
  const search = buildSearchFilter(query.q, ['name', 'code']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Examination.find(filter)
      .populate('academicSessionId', 'name code')
      .populate('classId', 'name code')
      .populate('subjects.subjectId', 'name code')
      .sort({ startDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Examination.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createExamination(schoolId, payload, req) {
  const [session, cls] = await Promise.all([
    AcademicSession.findOne({ _id: payload.academicSessionId, schoolId }).lean(),
    ErpClass.findOne({ _id: payload.classId, schoolId }).lean(),
  ]);
  if (!session) throw new ApiError(404, 'Academic session not found in this school');
  if (!cls) throw new ApiError(404, 'Class not found in this school');

  if (payload.sectionIds?.length) {
    const sections = await Section.find({
      _id: { $in: payload.sectionIds },
      schoolId,
      classId: payload.classId,
    })
      .select('_id')
      .lean();
    if (sections.length !== new Set(payload.sectionIds).size) {
      throw new ApiError(400, 'One or more sections do not belong to the specified class');
    }
  }

  await validateExamSubjects(schoolId, payload.subjects);

  const startDate = new Date(payload.startDate);
  const endDate = new Date(payload.endDate);
  if (endDate < startDate) {
    throw new ApiError(400, 'Examination endDate cannot be earlier than startDate');
  }

  const exam = await Examination.create({
    ...payload,
    schoolId,
    code: payload.code.toUpperCase(),
    startDate,
    endDate,
    subjects: payload.subjects.map((s) => ({ ...s, examDate: new Date(s.examDate) })),
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Examination',
    resourceId: exam._id,
    summary: `Scheduled examination ${exam.name} (${exam.code})`,
  });
  return exam;
}

async function updateExamination(schoolId, examinationId, payload, req) {
  const oid = ensureValidObjectId(examinationId, 'examinationId');
  const exam = await Examination.findOne({ _id: oid, schoolId });
  if (!exam) throw new ApiError(404, 'Examination not found in this school');

  if (payload.subjects) {
    await validateExamSubjects(schoolId, payload.subjects);
    exam.subjects = payload.subjects.map((s) => ({ ...s, examDate: new Date(s.examDate) }));
  }
  if (payload.startDate) exam.startDate = new Date(payload.startDate);
  if (payload.endDate) exam.endDate = new Date(payload.endDate);
  if (exam.endDate < exam.startDate) {
    throw new ApiError(400, 'Examination endDate cannot be earlier than startDate');
  }

  for (const field of ['name', 'sectionIds', 'examType', 'status', 'description']) {
    if (payload[field] !== undefined) exam[field] = payload[field];
  }
  await exam.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Examination',
    resourceId: exam._id,
    summary: `Updated examination ${exam.name} (${exam.status})`,
  });
  return exam;
}

// ---------- Marksheets ----------

async function upsertMarksheet(school, payload, req) {
  const schoolId = school._id;
  const exam = await Examination.findOne({ _id: payload.examinationId, schoolId }).lean();
  if (!exam) throw new ApiError(404, 'Examination not found in this school');

  const student = await Student.findOne({ _id: payload.studentId, schoolId }).lean();
  if (!student) throw new ApiError(404, 'Student not found in this school');

  const examSubjectMap = new Map(exam.subjects.map((s) => [String(s.subjectId), s]));
  const gradingScale = school.settings?.gradingScale || [];

  const computedSubjects = [];
  let totalMaxMarks = 0;
  let totalObtainedMarks = 0;
  let allPassed = true;

  for (const entry of payload.subjects) {
    const config = examSubjectMap.get(String(entry.subjectId));
    if (!config) {
      throw new ApiError(400, `Subject ${entry.subjectId} is not part of this examination`);
    }
    if (!entry.isAbsent && entry.marksObtained > config.maxMarks) {
      throw new ApiError(400, `marksObtained (${entry.marksObtained}) exceeds maxMarks (${config.maxMarks})`);
    }

    const obtained = entry.isAbsent ? 0 : entry.marksObtained;
    const pct = Number(((obtained / config.maxMarks) * 100).toFixed(2));
    const passed = !entry.isAbsent && obtained >= config.passingMarks;
    const gradeInfo = resolveGrade(pct, gradingScale);

    if (!passed) allPassed = false;
    totalMaxMarks += config.maxMarks;
    totalObtainedMarks += obtained;

    computedSubjects.push({
      subjectId: entry.subjectId,
      maxMarks: config.maxMarks,
      passingMarks: config.passingMarks,
      marksObtained: obtained,
      isAbsent: Boolean(entry.isAbsent),
      percentage: pct,
      grade: entry.isAbsent ? 'AB' : gradeInfo.grade,
      passed,
      remarks: entry.remarks || '',
    });
  }

  const overallPercentage =
    totalMaxMarks > 0 ? Number(((totalObtainedMarks / totalMaxMarks) * 100).toFixed(2)) : 0;
  const overallGradeInfo = resolveGrade(overallPercentage, gradingScale);
  const status = payload.publish ? 'published' : 'draft';

  const marksheet = await Marksheet.findOneAndUpdate(
    { schoolId, examinationId: exam._id, studentId: student._id },
    {
      $set: {
        academicSessionId: exam.academicSessionId,
        classId: exam.classId,
        sectionId: student.sectionId || null,
        subjects: computedSubjects,
        totalMaxMarks,
        totalObtainedMarks,
        overallPercentage,
        overallGrade: allPassed ? overallGradeInfo.grade : 'F',
        overallResult: allPassed ? 'PASS' : 'FAIL',
        overallRemark: allPassed ? overallGradeInfo.remark : 'Needs Improvement',
        status,
        publishedAt: payload.publish ? new Date() : null,
        publishedBy: payload.publish ? req.erpUser._id : null,
        enteredBy: req.erpUser._id,
      },
    },
    { new: true, upsert: true, runValidators: true }
  );

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Marksheet',
    resourceId: marksheet._id,
    summary: `Saved marksheet for student ${student.admissionNumber} (${exam.code}, ${status})`,
  });

  return marksheet;
}

async function listMarksheets(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.examinationId) filter.examinationId = ensureValidObjectId(query.examinationId, 'examinationId');
  if (query.studentId) filter.studentId = ensureValidObjectId(query.studentId, 'studentId');
  if (query.classId) filter.classId = ensureValidObjectId(query.classId, 'classId');
  if (query.sectionId) filter.sectionId = ensureValidObjectId(query.sectionId, 'sectionId');
  if (query.status) filter.status = String(query.status);

  const [items, total] = await Promise.all([
    Marksheet.find(filter)
      .populate('examinationId', 'name code examType startDate endDate')
      .populate('studentId', 'fullName admissionNumber rollNumber')
      .populate('classId', 'name code')
      .populate('sectionId', 'name')
      .populate('subjects.subjectId', 'name code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Marksheet.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function setMarksheetPublishStatus(schoolId, marksheetId, status, req) {
  const oid = ensureValidObjectId(marksheetId, 'marksheetId');
  const marksheet = await Marksheet.findOne({ _id: oid, schoolId });
  if (!marksheet) throw new ApiError(404, 'Marksheet not found in this school');

  marksheet.status = status;
  marksheet.publishedAt = status === 'published' ? new Date() : null;
  marksheet.publishedBy = status === 'published' ? req.erpUser._id : null;
  await marksheet.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'STATUS_CHANGE',
    resourceType: 'Marksheet',
    resourceId: marksheet._id,
    summary: `Marksheet status changed to ${status}`,
  });
  return marksheet;
}

async function getStudentPublishedMarksheets(schoolId, user) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  if (!student) throw new ApiError(404, 'Student profile is not linked to this account yet');

  return Marksheet.find({ schoolId, studentId: student._id, status: 'published' })
    .populate('examinationId', 'name code examType startDate endDate')
    .populate('classId', 'name code')
    .populate('sectionId', 'name')
    .populate('subjects.subjectId', 'name code')
    .sort({ publishedAt: -1 })
    .lean();
}

async function getStudentPublishedMarksheetById(schoolId, user, marksheetId) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  if (!student) throw new ApiError(404, 'Student profile is not linked to this account yet');

  const oid = ensureValidObjectId(marksheetId, 'marksheetId');
  const marksheet = await Marksheet.findOne({
    _id: oid,
    schoolId,
    studentId: student._id,
    status: 'published',
  })
    .populate('examinationId', 'name code examType startDate endDate')
    .populate('studentId', 'fullName admissionNumber rollNumber')
    .populate('classId', 'name code')
    .populate('sectionId', 'name')
    .populate('subjects.subjectId', 'name code')
    .lean();

  if (!marksheet) throw new ApiError(404, 'Published marksheet not found');
  return marksheet;
}

module.exports = {
  listExaminations,
  createExamination,
  updateExamination,
  upsertMarksheet,
  listMarksheets,
  setMarksheetPublishStatus,
  getStudentPublishedMarksheets,
  getStudentPublishedMarksheetById,
};
