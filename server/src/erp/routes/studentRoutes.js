const express = require('express');
const studentController = require('../controllers/studentController');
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
const { studentSelfUpdateSchema } = require('../validators/peopleValidators');
const {
  initiateRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
} = require('../validators/financeValidators');
const {
  createLeaveRequestSchema,
  createErpSupportTicketSchema,
} = require('../validators/communicationValidators');

const router = express.Router();

router.use(
  authenticateErp,
  authorizeRoles(ERP_ROLES.STUDENT),
  resolveTenant({ requireSchool: true })
);

router.get('/profile', studentController.getMyProfile);
router.get('/dashboard', dashboardController.studentDashboard);
router.put('/profile', validate(studentSelfUpdateSchema), studentController.updateMyProfile);
router.get('/timetable', academicController.getStudentTimetable);
router.get('/attendance', attendanceController.studentGetOwnAttendance);
router.get('/marksheets', examController.studentListMarksheets);
router.get('/marksheets/:marksheetId', examController.studentGetMarksheet);

// Fee Dashboard, Online Payment (Razorpay) & Receipt Download
router.get('/fees', financeController.studentFeeDashboard);
router.post('/fees/razorpay/order', validate(initiateRazorpayOrderSchema), financeController.studentInitiateRazorpay);
router.post('/fees/razorpay/verify', validate(verifyRazorpayPaymentSchema), financeController.studentVerifyRazorpay);
router.get('/receipts/:paymentId', financeController.studentGetReceipt);

// Leave Requests, Announcements & Support
router.get('/leaves', communicationController.studentListOwnLeaves);
router.post('/leaves', validate(createLeaveRequestSchema), communicationController.studentCreateLeave);
router.patch('/leaves/:leaveId/cancel', communicationController.cancelOwnLeave);
router.get('/announcements', communicationController.studentListAnnouncements);
router.get('/support/tickets', communicationController.listSupportTickets);
router.post('/support/tickets', validate(createErpSupportTicketSchema), communicationController.createSupportTicket);

module.exports = router;
