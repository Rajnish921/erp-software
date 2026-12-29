const express = require('express');
const teacherController = require('../controllers/teacherController');
const studentController = require('../controllers/studentController');
const admissionController = require('../controllers/admissionController');
const academicController = require('../controllers/academicController');
const attendanceController = require('../controllers/attendanceController');
const examController = require('../controllers/examController');
const financeController = require('../controllers/financeController');
const communicationController = require('../controllers/communicationController');
const dashboardController = require('../controllers/dashboardController');
const { authenticateErp, authorizeRoles } = require('../middleware/erpAuth');
const { resolveTenant } = require('../middleware/tenantScope');
const {
  uploadTeacherPhoto,
  uploadStudentPhoto,
  uploadAdmissionDocument,
} = require('../middleware/erpUpload');
const { ERP_ROLES } = require('../constants/roles');
const validate = require('../../middleware/validate');
const {
  createTeacherSchema,
  updateTeacherSchema,
  assignTeacherClassesSchema,
  createStudentSchema,
  updateStudentSchema,
  createAdmissionSchema,
  updateAdmissionSchema,
  reviewAdmissionSchema,
  enrollAdmissionSchema,
  verifyAdmissionDocSchema,
} = require('../validators/peopleValidators');
const {
  createSessionSchema,
  updateSessionSchema,
  createDepartmentSchema,
  updateDepartmentSchema,
  createClassSchema,
  updateClassSchema,
  createSectionSchema,
  updateSectionSchema,
  createSubjectSchema,
  updateSubjectSchema,
  createTimetableSlotSchema,
  updateTimetableSlotSchema,
} = require('../validators/academicValidators');
const {
  markStudentAttendanceSchema,
  markTeacherAttendanceSchema,
  createExaminationSchema,
  updateExaminationSchema,
  upsertMarksheetSchema,
  publishMarksheetSchema,
} = require('../validators/attendanceExamValidators');
const {
  createFeeStructureSchema,
  updateFeeStructureSchema,
  assignStudentFeeSchema,
  recordManualPaymentSchema,
  createExpenseSchema,
  updateExpenseSchema,
} = require('../validators/financeValidators');
const {
  reviewLeaveRequestSchema,
  createAnnouncementSchema,
  updateAnnouncementSchema,
  createErpSupportTicketSchema,
} = require('../validators/communicationValidators');

const router = express.Router();

router.use(
  authenticateErp,
  authorizeRoles(ERP_ROLES.SUPER_ADMIN, ERP_ROLES.SCHOOL_ADMIN),
  resolveTenant({ requireSchool: true })
);

// ---------- School Admin Dashboard ----------
router.get('/dashboard', dashboardController.schoolAdminDashboard);

// ---------- Teacher Management ----------
router.get('/teachers', teacherController.list);
router.post('/teachers', validate(createTeacherSchema), teacherController.create);
router.get('/teachers/:teacherId', teacherController.getById);
router.put('/teachers/:teacherId', validate(updateTeacherSchema), teacherController.update);
router.put('/teachers/:teacherId/assignments', validate(assignTeacherClassesSchema), teacherController.assignClasses);
router.post('/teachers/:teacherId/photo', uploadTeacherPhoto.single('photo'), teacherController.uploadPhoto);
router.delete('/teachers/:teacherId', teacherController.deactivate);

// ---------- Student Management ----------
router.get('/students', studentController.list);
router.post('/students', validate(createStudentSchema), studentController.create);
router.get('/students/:studentId', studentController.getById);
router.put('/students/:studentId', validate(updateStudentSchema), studentController.update);
router.post('/students/:studentId/photo', uploadStudentPhoto.single('photo'), studentController.uploadPhoto);
router.delete('/students/:studentId', studentController.deactivate);

// ---------- Admission Management ----------
router.get('/admissions', admissionController.list);
router.post('/admissions', validate(createAdmissionSchema), admissionController.create);
router.get('/admissions/:admissionId', admissionController.getById);
router.put('/admissions/:admissionId', validate(updateAdmissionSchema), admissionController.update);
router.patch('/admissions/:admissionId/review', validate(reviewAdmissionSchema), admissionController.review);
router.post(
  '/admissions/:admissionId/documents',
  uploadAdmissionDocument.single('document'),
  admissionController.uploadDocument
);
router.patch(
  '/admissions/:admissionId/documents/:docId/verify',
  validate(verifyAdmissionDocSchema),
  admissionController.verifyDocument
);
router.delete('/admissions/:admissionId/documents/:docId', admissionController.deleteDocument);
router.post('/admissions/:admissionId/enroll', validate(enrollAdmissionSchema), admissionController.enroll);

// ---------- Academic Management ----------
router.get('/academic-sessions', academicController.listSessions);
router.post('/academic-sessions', validate(createSessionSchema), academicController.createSession);
router.put('/academic-sessions/:sessionId', validate(updateSessionSchema), academicController.updateSession);

router.get('/departments', academicController.listDepartments);
router.post('/departments', validate(createDepartmentSchema), academicController.createDepartment);
router.put('/departments/:departmentId', validate(updateDepartmentSchema), academicController.updateDepartment);
router.delete('/departments/:departmentId', academicController.deleteDepartment);

router.get('/classes', academicController.listClasses);
router.post('/classes', validate(createClassSchema), academicController.createClass);
router.put('/classes/:classId', validate(updateClassSchema), academicController.updateClass);

router.get('/sections', academicController.listSections);
router.post('/sections', validate(createSectionSchema), academicController.createSection);
router.put('/sections/:sectionId', validate(updateSectionSchema), academicController.updateSection);

router.get('/subjects', academicController.listSubjects);
router.post('/subjects', validate(createSubjectSchema), academicController.createSubject);
router.put('/subjects/:subjectId', validate(updateSubjectSchema), academicController.updateSubject);

// ---------- Timetable Management ----------
router.get('/timetables', academicController.listTimetable);
router.post('/timetables', validate(createTimetableSlotSchema), academicController.createTimetableSlot);
router.put('/timetables/:slotId', validate(updateTimetableSlotSchema), academicController.updateTimetableSlot);
router.delete('/timetables/:slotId', academicController.deleteTimetableSlot);

// ---------- Attendance Management ----------
router.get('/attendance', attendanceController.listAttendance);
router.post('/attendance/students', validate(markStudentAttendanceSchema), attendanceController.markStudentAttendance);
router.post('/attendance/teachers', validate(markTeacherAttendanceSchema), attendanceController.markTeacherAttendance);

// ---------- Examination & Marksheet Management ----------
router.get('/examinations', examController.listExaminations);
router.post('/examinations', validate(createExaminationSchema), examController.createExamination);
router.put('/examinations/:examinationId', validate(updateExaminationSchema), examController.updateExamination);

router.get('/marksheets', examController.listMarksheets);
router.post('/marksheets', validate(upsertMarksheetSchema), examController.upsertMarksheet);
router.patch('/marksheets/:marksheetId/status', validate(publishMarksheetSchema), examController.publishMarksheet);

// ---------- Financial Management ----------
router.get('/finance/summary', financeController.getFinancialSummary);

router.get('/finance/fee-structures', financeController.listFeeStructures);
router.post('/finance/fee-structures', validate(createFeeStructureSchema), financeController.createFeeStructure);
router.put('/finance/fee-structures/:feeStructureId', validate(updateFeeStructureSchema), financeController.updateFeeStructure);

router.get('/finance/student-fees', financeController.listStudentFees);
router.post('/finance/student-fees/assign', validate(assignStudentFeeSchema), financeController.assignStudentFees);

router.get('/finance/payments', financeController.listPayments);
router.post('/finance/payments', validate(recordManualPaymentSchema), financeController.recordManualPayment);
router.get('/finance/receipts/:paymentId', financeController.adminGetReceipt);

router.get('/finance/expenses', financeController.listExpenses);
router.post('/finance/expenses', validate(createExpenseSchema), financeController.createExpense);
router.put('/finance/expenses/:expenseId', validate(updateExpenseSchema), financeController.updateExpense);
router.delete('/finance/expenses/:expenseId', financeController.deleteExpense);

// ---------- Leave Management ----------
router.get('/leaves', communicationController.adminListLeaves);
router.patch('/leaves/:leaveId/review', validate(reviewLeaveRequestSchema), communicationController.adminReviewLeave);

// ---------- Announcements ----------
router.get('/announcements', communicationController.adminListAnnouncements);
router.post('/announcements', validate(createAnnouncementSchema), communicationController.adminCreateAnnouncement);
router.put('/announcements/:announcementId', validate(updateAnnouncementSchema), communicationController.adminUpdateAnnouncement);
router.delete('/announcements/:announcementId', communicationController.adminDeleteAnnouncement);

// ---------- ERP Support Tickets ----------
router.get('/support/tickets', communicationController.listSupportTickets);
router.post('/support/tickets', validate(createErpSupportTicketSchema), communicationController.createSupportTicket);

module.exports = router;
