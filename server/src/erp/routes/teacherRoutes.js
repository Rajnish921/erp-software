const express = require('express');
const teacherController = require('../controllers/teacherController');
const academicController = require('../controllers/academicController');
const attendanceController = require('../controllers/attendanceController');
const examController = require('../controllers/examController');
const financeController = require('../controllers/financeController');
const communicationController = require('../controllers/communicationController');
const dashboardController = require('../controllers/dashboardController');
const { authenticateErp, authorizeRoles } = require('../middleware/erpAuth');
const { resolveTenant } = require('../middleware/tenantScope');
const { ERP_ROLES } = require('../constants/roles');
const validate = require('../../middleware/validate');
const { teacherSelfUpdateSchema } = require('../validators/peopleValidators');
const {
  markStudentAttendanceSchema,
  teacherSelfAttendanceSchema,
  upsertMarksheetSchema,
} = require('../validators/attendanceExamValidators');
const {
  createLeaveRequestSchema,
  reviewLeaveRequestSchema,
  createErpSupportTicketSchema,
} = require('../validators/communicationValidators');

const router = express.Router();

router.use(
  authenticateErp,
  authorizeRoles(ERP_ROLES.TEACHER),
  resolveTenant({ requireSchool: true })
);

router.get('/profile', teacherController.getMyProfile);
router.get('/dashboard', dashboardController.teacherDashboard);
router.put('/profile', validate(teacherSelfUpdateSchema), teacherController.updateMyProfile);
router.get('/students', teacherController.listSchoolStudents);
router.get('/timetable', academicController.getTeacherTimetable);

// Student Attendance & Teacher Self-Attendance
router.get('/attendance/students', attendanceController.listAttendance);
router.post('/attendance/students', validate(markStudentAttendanceSchema), attendanceController.markStudentAttendance);
router.get('/attendance/self', attendanceController.teacherGetOwnAttendance);
router.post('/attendance/self', validate(teacherSelfAttendanceSchema), attendanceController.teacherMarkSelfAttendance);

// Examinations & Marksheet Entry
router.get('/examinations', examController.listExaminations);
router.get('/marksheets', examController.listMarksheets);
router.post('/marksheets', validate(upsertMarksheetSchema), examController.upsertMarksheet);

// Fee Panel (read-only view of school student fee status)
router.get('/fees', financeController.listStudentFees);

// Leave Approval (students) & Own Leave Requests
router.get('/leaves/students', communicationController.teacherListStudentLeaves);
router.patch('/leaves/:leaveId/review', validate(reviewLeaveRequestSchema), communicationController.teacherReviewStudentLeave);
router.get('/leaves/self', communicationController.teacherListOwnLeaves);
router.post('/leaves/self', validate(createLeaveRequestSchema), communicationController.teacherCreateOwnLeave);
router.patch('/leaves/self/:leaveId/cancel', communicationController.cancelOwnLeave);

// Announcements & Support
router.get('/announcements', communicationController.teacherListAnnouncements);
router.get('/support/tickets', communicationController.listSupportTickets);
router.post('/support/tickets', validate(createErpSupportTicketSchema), communicationController.createSupportTicket);

module.exports = router;
