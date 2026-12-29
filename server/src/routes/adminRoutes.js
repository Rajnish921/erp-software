const express = require('express');
const adminController = require('../controllers/adminController');
const downloadController = require('../controllers/downloadController');
const { authenticateAdmin, requirePermission } = require('../middleware/auth');
const { uploadInstaller, uploadMedia } = require('../middleware/upload');
const validate = require('../middleware/validate');
const { releaseCreateSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticateAdmin);

router.get('/dashboard', requirePermission('dashboard.view'), adminController.getDashboardOverview);

router.get('/website', requirePermission('website.manage'), adminController.getWebsiteSettings);
router.put('/website', requirePermission('website.manage'), adminController.updateWebsiteSettings);

function registerCrud(basePath, permission, handlers) {
  router.get(basePath, requirePermission(permission), handlers.list);
  router.post(basePath, requirePermission(permission), handlers.create);
  router.put(`${basePath}/:id`, requirePermission(permission), handlers.update);
  router.delete(`${basePath}/:id`, requirePermission(permission), handlers.remove);
}

registerCrud('/navigation', 'navigation.manage', adminController.navigationCrud);
registerCrud('/features', 'features.manage', adminController.featureCrud);
registerCrud('/pricing', 'pricing.manage', adminController.pricingCrud);
registerCrud('/enquiries/demo', 'enquiries.manage', adminController.demoCrud);
registerCrud('/enquiries/contact', 'enquiries.manage', adminController.contactCrud);
registerCrud('/blog/categories', 'blog.manage', adminController.blogCategoryCrud);
registerCrud('/blog', 'blog.manage', adminController.blogCrud);
registerCrud('/resources', 'resources.manage', adminController.resourceCrud);
registerCrud('/faqs', 'faq.manage', adminController.faqCrud);
registerCrud('/testimonials', 'testimonials.manage', adminController.testimonialCrud);
registerCrud('/support/tickets', 'support.manage', adminController.supportCrud);
registerCrud('/seo', 'seo.manage', adminController.seoCrud);
registerCrud('/roles', 'users.manage', adminController.roleCrud);

// Releases & Download Management
router.get('/releases', requirePermission('releases.manage'), downloadController.adminListReleases);
router.post(
  '/releases',
  requirePermission('releases.manage'),
  uploadInstaller.single('installerFile'),
  validate(releaseCreateSchema),
  downloadController.adminCreateRelease
);
router.put(
  '/releases/:id',
  requirePermission('releases.manage'),
  uploadInstaller.single('installerFile'),
  downloadController.adminUpdateRelease
);
router.delete('/releases/:id', requirePermission('releases.manage'), downloadController.adminDeleteRelease);

// Media Library
router.get('/media', requirePermission('media.manage'), adminController.listMedia);
router.post('/media', requirePermission('media.manage'), uploadMedia.single('file'), adminController.uploadMediaAsset);
router.delete('/media/:id', requirePermission('media.manage'), adminController.deleteMediaAsset);

// Users & RBAC
router.get('/users', requirePermission('users.manage'), adminController.listUsersAndRoles);
router.post('/users', requirePermission('users.manage'), adminController.createAdminUser);
router.put('/users/:id', requirePermission('users.manage'), adminController.updateAdminUser);

// Analytics & Audit Logs
router.get('/analytics', requirePermission('analytics.view'), adminController.getAnalyticsDetails);

module.exports = router;
