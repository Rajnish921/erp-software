const express = require('express');
const publicController = require('../controllers/publicController');
const { formLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const {
  demoRequestSchema,
  contactEnquirySchema,
  supportTicketSchema,
  pageViewSchema,
} = require('../validators/schemas');

const router = express.Router();

const cachePublic = (seconds = 60) => (_req, res, next) => {
  res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 5}`);
  next();
};

router.get('/website/config', cachePublic(60), publicController.getWebsiteConfig);
router.get('/features', cachePublic(120), publicController.getFeatures);
router.get('/pricing', cachePublic(120), publicController.getPricingPlans);
router.get('/faqs', cachePublic(120), publicController.getFaqs);
router.get('/testimonials', cachePublic(120), publicController.getTestimonials);
router.get('/resources', cachePublic(120), publicController.getResources);
router.get('/blog', cachePublic(60), publicController.getBlogs);
router.get('/blog/:slug', cachePublic(60), publicController.getBlogBySlug);

router.post('/demo', formLimiter, validate(demoRequestSchema), publicController.submitDemoRequest);
router.post('/contact', formLimiter, validate(contactEnquirySchema), publicController.submitContactEnquiry);
router.post('/support/tickets', formLimiter, validate(supportTicketSchema), publicController.createSupportTicket);
router.get('/support/tickets/track', publicController.trackSupportTicket);
router.post('/analytics/pageview', validate(pageViewSchema), publicController.recordPageView);

module.exports = router;
