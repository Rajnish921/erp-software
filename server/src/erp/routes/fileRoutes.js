const express = require('express');
const fileController = require('../controllers/fileController');
const { authenticateErp } = require('../middleware/erpAuth');
const { resolveTenant } = require('../middleware/tenantScope');

const router = express.Router();

router.use(authenticateErp, resolveTenant({ requireSchool: true }));

router.get('/teachers/:teacherId/photo', fileController.getTeacherPhoto);
router.get('/students/:studentId/photo', fileController.getStudentPhoto);
router.get('/admissions/:admissionId/documents/:docId', fileController.getAdmissionDocument);

module.exports = router;
