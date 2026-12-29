const express = require('express');
const superAdminController = require('../controllers/superAdminController');
const { authenticateErp, authorizeRoles } = require('../middleware/erpAuth');
const { ERP_ROLES } = require('../constants/roles');
const validate = require('../../middleware/validate');
const {
  createSchoolSchema,
  updateSchoolSchema,
  updateSchoolStatusSchema,
  createSubscriptionSchema,
  updateSubscriptionSchema,
  createErpUserSchema,
  updateErpUserSchema,
  updateSystemSettingsSchema,
  updateSupportTicketSchema,
} = require('../validators/superAdminValidators');

const router = express.Router();

router.use(authenticateErp, authorizeRoles(ERP_ROLES.SUPER_ADMIN));

// Dashboard & Platform Management
router.get('/dashboard', superAdminController.getDashboard);
router.get('/platform', superAdminController.getPlatformOverview);
router.get('/audit-logs', superAdminController.listAuditLogs);

// School Management
router.get('/schools', superAdminController.listSchools);
router.post('/schools', validate(createSchoolSchema), superAdminController.createSchool);
router.get('/schools/:schoolId', superAdminController.getSchoolById);
router.put('/schools/:schoolId', validate(updateSchoolSchema), superAdminController.updateSchool);
router.patch('/schools/:schoolId/status', validate(updateSchoolStatusSchema), superAdminController.updateSchoolStatus);

// Subscription Management
router.get('/subscriptions', superAdminController.listSubscriptions);
router.post('/subscriptions', validate(createSubscriptionSchema), superAdminController.createSubscription);
router.put('/subscriptions/:subscriptionId', validate(updateSubscriptionSchema), superAdminController.updateSubscription);

// User Management
router.get('/users', superAdminController.listUsers);
router.post('/users', validate(createErpUserSchema), superAdminController.createUser);
router.put('/users/:userId', validate(updateErpUserSchema), superAdminController.updateUser);

// Support Management
router.get('/support/tickets', superAdminController.listSupportTickets);
router.put('/support/tickets/:ticketId', validate(updateSupportTicketSchema), superAdminController.updateSupportTicket);

// System Settings
router.get('/settings', superAdminController.getSystemSettings);
router.put('/settings', validate(updateSystemSettingsSchema), superAdminController.updateSystemSettings);

module.exports = router;
