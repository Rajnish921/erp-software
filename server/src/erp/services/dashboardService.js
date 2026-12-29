const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admission = require('../models/Admission');
const Attendance = require('../models/Attendance');
const Timetable = require('../models/Timetable');
const LeaveRequest = require('../models/LeaveRequest');
const Announcement = require('../models/Announcement');
const Marksheet = require('../models/Marksheet');
const ErpAuditLog = require('../models/ErpAuditLog');
const { getFinancialSummary, getStudentFeeDashboard } = require('./financeService');
const { getOwnTeacherAttendance, getOwnStudentAttendance } = require('./attendanceService');
const { listAnnouncementsForTeacher, listAnnouncementsForStudent } = require('./communicationService');

const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function getTodayUtcMidnight() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

async function getSchoolAdminDashboard(schoolId) {
  const today = getTodayUtcMidnight();

  const [
    totalStudents,
    activeStudents,
    totalTeachers,
    activeTeachers,
    pendingAdmissions,
    todayStudentAttAgg,
    todayTeacherAttAgg,
    pendingLeaves,
    recentAnnouncements,
    recentAuditLogs,
    finance,
  ] = await Promise.all([
    Student.countDocuments({ schoolId }),
    Student.countDocuments({ schoolId, status: 'active' }),
    Teacher.countDocuments({ schoolId }),
    Teacher.countDocuments({ schoolId, status: 'active' }),
    Admission.countDocuments({ schoolId, status: { $in: ['submitted', 'under_review'] } }),
    Attendance.aggregate([
      { $match: { schoolId, attendeeType: 'STUDENT', date: today } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Attendance.aggregate([
      { $match: { schoolId, attendeeType: 'TEACHER', date: today } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    LeaveRequest.countDocuments({ schoolId, status: 'pending' }),
    Announcement.find({ schoolId, isPublished: true }).sort({ publishAt: -1 }).limit(5).lean(),
    ErpAuditLog.find({ schoolId }).sort({ createdAt: -1 }).limit(10).lean(),
    getFinancialSummary(schoolId),
  ]);

  const toMap = (agg) => agg.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {});

  return {
    students: { total: totalStudents, active: activeStudents },
    teachers: { total: totalTeachers, active: activeTeachers },
    admissions: { pending: pendingAdmissions },
    attendanceToday: {
      students: toMap(todayStudentAttAgg),
      teachers: toMap(todayTeacherAttAgg),
    },
    finance,
    pendingLeaves,
    recentAnnouncements,
    recentAuditLogs,
  };
}

async function getTeacherDashboard(schoolId, user) {
  const teacher = await Teacher.findOne({ schoolId, userId: user._id }).lean();
  const todayDay = DAY_NAMES[new Date().getDay()];
  const monthKey = new Date().toISOString().slice(0, 7);

  const [todayClasses, pendingStudentLeaves, ownAttendance, announcements] = await Promise.all([
    teacher
      ? Timetable.find({ schoolId, teacherId: teacher._id, dayOfWeek: todayDay, status: 'active' })
          .populate('classId', 'name')
          .populate('sectionId', 'name')
          .populate('subjectId', 'name code')
          .sort({ periodNumber: 1 })
          .lean()
      : [],
    LeaveRequest.countDocuments({ schoolId, applicantType: 'STUDENT', status: 'pending' }),
    teacher ? getOwnTeacherAttendance(schoolId, user, { month: monthKey, limit: 5 }) : { summary: null },
    listAnnouncementsForTeacher(schoolId, { limit: 5 }),
  ]);

  return {
    profileLinked: Boolean(teacher),
    assignedClassesCount: teacher?.assignedClasses?.length || 0,
    todayClasses,
    pendingStudentLeaves,
    monthlyAttendanceSummary: ownAttendance.summary,
    recentAnnouncements: announcements.items,
  };
}

async function getStudentDashboard(schoolId, user) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  const todayDay = DAY_NAMES[new Date().getDay()];
  const monthKey = new Date().toISOString().slice(0, 7);

  const [attendance, fees, publishedMarksheetsCount, pendingLeaves, todayClasses, announcements] = await Promise.all([
    student ? getOwnStudentAttendance(schoolId, user, { month: monthKey, limit: 5 }) : { summary: null },
    student ? getStudentFeeDashboard(schoolId, user) : { summary: { totalBilled: 0, totalPaid: 0, totalPending: 0 } },
    student ? Marksheet.countDocuments({ schoolId, studentId: student._id, status: 'published' }) : 0,
    student ? LeaveRequest.countDocuments({ schoolId, studentId: student._id, status: 'pending' }) : 0,
    student?.classId && student?.sectionId
      ? Timetable.find({
          schoolId,
          classId: student.classId,
          sectionId: student.sectionId,
          dayOfWeek: todayDay,
          status: 'active',
        })
          .populate('subjectId', 'name code')
          .populate('teacherId', 'fullName')
          .sort({ periodNumber: 1 })
          .lean()
      : [],
    listAnnouncementsForStudent(schoolId, user, { limit: 5 }),
  ]);

  return {
    profileLinked: Boolean(student),
    monthlyAttendanceSummary: attendance.summary,
    feeSummary: fees.summary,
    publishedMarksheetsCount,
    pendingLeaves,
    todayClasses,
    recentAnnouncements: announcements.items,
  };
}

module.exports = {
  getSchoolAdminDashboard,
  getTeacherDashboard,
  getStudentDashboard,
};
