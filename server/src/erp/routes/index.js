const express = require('express');
const parseCookies = require('../middleware/parseCookies');
const authRoutes = require('./authRoutes');
const superAdminRoutes = require('./superAdminRoutes');
const schoolAdminRoutes = require('./schoolAdminRoutes');
const teacherRoutes = require('./teacherRoutes');
const studentRoutes = require('./studentRoutes');
const fileRoutes = require('./fileRoutes');
const publicAdmissionRoutes = require('./publicAdmissionRoutes');

const router = express.Router();

router.use(parseCookies);

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'iDigiCampus ERP API',
    version: 'v1',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/public', publicAdmissionRoutes);
router.use('/super-admin', superAdminRoutes);
router.use('/school-admin', schoolAdminRoutes);
router.use('/teacher', teacherRoutes);
router.use('/student', studentRoutes);
router.use('/files', fileRoutes);

module.exports = router;
