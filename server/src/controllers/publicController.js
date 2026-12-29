const crypto = require('crypto');
const WebsiteSetting = require('../models/WebsiteSetting');
const Navigation = require('../models/Navigation');
const Feature = require('../models/Feature');
const PricingPlan = require('../models/PricingPlan');
const DemoRequest = require('../models/DemoRequest');
const ContactEnquiry = require('../models/ContactEnquiry');
const Blog = require('../models/Blog');
const BlogCategory = require('../models/BlogCategory');
const Resource = require('../models/Resource');
const FAQ = require('../models/FAQ');
const Testimonial = require('../models/Testimonial');
const SupportTicket = require('../models/SupportTicket');
const SEOSetting = require('../models/SEOSetting');
const PageView = require('../models/PageView');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const emailService = require('../services/emailService');
const paymentService = require('../services/paymentService');

const getWebsiteConfig = asyncHandler(async (_req, res) => {
  const [settings, navItems, seoSettings] = await Promise.all([
    WebsiteSetting.findOne({ key: 'default' }).lean(),
    Navigation.find({ isVisible: true }).sort({ order: 1 }).lean(),
    SEOSetting.find().lean(),
  ]);

  res.json({
    success: true,
    data: {
      settings,
      navigation: navItems,
      seo: seoSettings,
      paymentGateway: paymentService.getPaymentGatewayInfo(),
    },
  });
});

const getFeatures = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.isFeatured = true;

  const features = await Feature.find(filter).sort({ order: 1, number: 1 }).lean();
  res.json({ success: true, data: features });
});

const getPricingPlans = asyncHandler(async (_req, res) => {
  const plans = await PricingPlan.find({ isActive: true }).sort({ order: 1 }).lean();
  res.json({ success: true, data: plans });
});

const getFaqs = asyncHandler(async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.scope) filter.pageScope = req.query.scope;

  const faqs = await FAQ.find(filter).sort({ order: 1 }).lean();
  res.json({ success: true, data: faqs });
});

const getTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await Testimonial.find({ isPublished: true }).sort({ order: 1 }).lean();
  res.json({ success: true, data: testimonials });
});

const getResources = asyncHandler(async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.type) filter.type = req.query.type;
  const resources = await Resource.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: resources });
});

const getBlogs = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit || '9', 10), 1), 50);
  const filter = { isPublished: true };

  if (req.query.category) {
    const cat = await BlogCategory.findOne({ slug: req.query.category }).lean();
    if (cat) filter.category = cat._id;
  }

  if (req.query.q) {
    const regex = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }

  const [items, total, categories] = await Promise.all([
    Blog.find(filter)
      .populate('category', 'name slug')
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Blog.countDocuments(filter),
    BlogCategory.find().sort({ order: 1 }).lean(),
  ]);

  res.json({
    success: true,
    data: {
      items,
      categories,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  });
});

const getBlogBySlug = asyncHandler(async (req, res) => {
  const post = await Blog.findOne({ slug: req.params.slug, isPublished: true }).populate('category', 'name slug');
  if (!post) {
    throw new ApiError(404, 'Blog article not found');
  }

  post.views += 1;
  await post.save();

  const related = await Blog.find({
    _id: { $ne: post._id },
    isPublished: true,
    category: post.category?._id,
  })
    .populate('category', 'name slug')
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();

  res.json({ success: true, data: { post, related } });
});

const submitDemoRequest = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  delete payload.websiteUrl;
  if (payload.preferredDemoDate) {
    payload.preferredDemoDate = new Date(payload.preferredDemoDate);
  } else {
    delete payload.preferredDemoDate;
  }

  const demo = await DemoRequest.create(payload);
  emailService.sendDemoNotification(demo).catch((err) => {
    console.error('[DemoNotificationError]', err.message);
  });

  res.status(201).json({
    success: true,
    message: 'Your demo request has been received. Our institutional solutions team will connect with you shortly.',
    data: { id: demo._id, collegeName: demo.collegeName, status: demo.status },
  });
});

const submitContactEnquiry = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  delete payload.websiteUrl;

  const enquiry = await ContactEnquiry.create(payload);
  emailService.sendContactNotification(enquiry).catch((err) => {
    console.error('[ContactNotificationError]', err.message);
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Your enquiry has been logged and assigned to our team.',
    data: { id: enquiry._id, enquiryType: enquiry.enquiryType, status: enquiry.status },
  });
});

const createSupportTicket = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  delete payload.websiteUrl;

  const ticketNumber = `IDC-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const ticket = await SupportTicket.create({ ...payload, ticketNumber });

  emailService.sendTicketConfirmation(ticket).catch((err) => {
    console.error('[TicketNotificationError]', err.message);
  });

  res.status(201).json({
    success: true,
    message: `Support ticket ${ticketNumber} created successfully.`,
    data: {
      ticketNumber: ticket.ticketNumber,
      status: ticket.status,
      createdAt: ticket.createdAt,
    },
  });
});

const trackSupportTicket = asyncHandler(async (req, res) => {
  const { ticketNumber, email } = req.query;
  if (!ticketNumber || !email) {
    throw new ApiError(400, 'Both ticketNumber and email are required to look up a support ticket');
  }

  const ticket = await SupportTicket.findOne({
    ticketNumber: String(ticketNumber).trim().toUpperCase(),
    email: String(email).trim().toLowerCase(),
  }).lean();

  if (!ticket) {
    throw new ApiError(404, 'No support ticket found matching that ticket number and email');
  }

  res.json({
    success: true,
    data: {
      ticketNumber: ticket.ticketNumber,
      subject: ticket.subject,
      category: ticket.category,
      priority: ticket.priority,
      status: ticket.status,
      resolutionNotes: ticket.resolutionNotes,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
    },
  });
});

const recordPageView = asyncHandler(async (req, res) => {
  const sessionHash = crypto
    .createHash('sha256')
    .update(`${req.ip || 'anon'}-${req.headers['user-agent'] || ''}`)
    .digest('hex')
    .slice(0, 16);

  await PageView.create({
    path: req.body.path,
    referrer: req.body.referrer || '',
    deviceType: req.body.deviceType || 'unknown',
    sessionHash,
  });

  res.status(201).json({ success: true });
});

module.exports = {
  getWebsiteConfig,
  getFeatures,
  getPricingPlans,
  getFaqs,
  getTestimonials,
  getResources,
  getBlogs,
  getBlogBySlug,
  submitDemoRequest,
  submitContactEnquiry,
  createSupportTicket,
  trackSupportTicket,
  recordPageView,
};
