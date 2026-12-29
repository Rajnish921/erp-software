const express = require('express');
const authRoutes = require('./authRoutes');
const publicRoutes = require('./publicRoutes');
const downloadRoutes = require('./downloadRoutes');
const adminRoutes = require('./adminRoutes');
const erpRoutes = require('../erp/routes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, service: 'iDigiCampus API', status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/downloads', downloadRoutes);
router.use('/admin', adminRoutes);
router.use('/erp', erpRoutes);
router.use('/', publicRoutes);

module.exports = router;
