const WebsiteSetting = require('../models/WebsiteSetting');
const Navigation = require('../models/Navigation');
const Feature = require('../models/Feature');
const PricingPlan = require('../models/PricingPlan');
const SoftwareRelease = require('../models/SoftwareRelease');
const DownloadEvent = require('../models/DownloadEvent');
const DemoRequest = require('../models/DemoRequest');
const ContactEnquiry = require('../models/ContactEnquiry');
const Blog = require('../models/Blog');
const BlogCategory = require('../models/BlogCategory');
const Resource = require('../models/Resource');
const FAQ = require('../models/FAQ');
const Testimonial = require('../models/Testimonial');
const Media = require('../models/Media');
const SupportTicket = require('../models/SupportTicket');
const SEOSetting = require('../models/SEOSetting');
const AdminUser = require('../models/AdminUser');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const AuditLog = require('../models/AuditLog');
const PageView = require('../models/PageView');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { recordAudit } = require('../services/auditService');
const { deleteLocalFile, getStorageStatus } = require('../services/storageService');
const paymentService = require('../services/paymentService');

function extractTocFromHtml(html = '') {
  const toc = [];
  const regex = /<h([23])(?:\s+id=["']([^"']+)["'])?[^>]*>(.*?)<\/h\1>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const cleanTitle = match[3].replace(/<[^>]+>/g, '').trim();
    if (!cleanTitle) continue;
    const id =
      match[2] ||
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    toc.push({ id, title: cleanTitle, level: Number(match[1]) });
  }
  return toc;
}

async function prepareBlogPayload(body) {
  const payload = { ...body };
  if (!payload.category) {
    const defaultCat = await BlogCategory.findOne().sort({ order: 1 }).select('_id').lean();
    if (defaultCat) payload.category = defaultCat._id;
  }
  if ((!payload.tableOfContents || payload.tableOfContents.length === 0) && payload.content) {
    payload.tableOfContents = extractTocFromHtml(payload.content);
  }
  return payload;
}

function buildCrudHandlers(Model, resourceType, sortObj = { createdAt: -1 }, populateField = null, transformPayload = null) {
  return {
    list: asyncHandler(async (_req, res) => {
      let query = Model.find().sort(sortObj);
      if (populateField) query = query.populate(populateField);
      const items = await query.lean();
      res.json({ success: true, data: items });
    }),
    create: asyncHandler(async (req, res) => {
      const payload = transformPayload ? await transformPayload(req.body) : req.body;
      const doc = await Model.create(payload);
      await recordAudit({
        req,
        action: 'CREATE',
        resourceType,
        resourceId: doc._id,
        summary: `Created ${resourceType} (${doc.title || doc.name || doc.label || doc.question || doc.routePath || doc._id})`,
      });
      res.status(201).json({ success: true, data: doc });
    }),
    update: asyncHandler(async (req, res) => {
      const payload = transformPayload ? await transformPayload(req.body) : req.body;
      const doc = await Model.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
      if (!doc) throw new ApiError(404, `${resourceType} not found`);
      await recordAudit({
        req,
        action: 'UPDATE',
        resourceType,
        resourceId: doc._id,
        summary: `Updated ${resourceType} (${doc.title || doc.name || doc.label || doc.question || doc.routePath || doc._id})`,
      });
      res.json({ success: true, data: doc });
    }),
    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) throw new ApiError(404, `${resourceType} not found`);
      await recordAudit({
        req,
        action: 'DELETE',
        resourceType,
        resourceId: req.params.id,
        summary: `Deleted ${resourceType} (${doc.title || doc.name || doc.label || doc.question || doc.routePath || req.params.id})`,
      });
      res.json({ success: true, message: `${resourceType} deleted` });
    }),
  };
}

const getDashboardOverview = asyncHandler(async (_req, res) => {
  const [
    totalPageViews,
    uniqueSessionsAgg,
    downloadCountAgg,
    demoCount,
    newDemoCount,
    contactCount,
    newContactCount,
    openTicketsCount,
    publishedReleases,
    totalBlogs,
    publishedBlogs,
    blogViewsAgg,
    recentActivities,
    recentDemos,
    recentContacts,
  ] = await Promise.all([
    PageView.countDocuments(),
    PageView.distinct('sessionHash'),
    DownloadEvent.countDocuments({ status: { $in: ['completed', 'initiated'] } }),
    DemoRequest.countDocuments(),
    DemoRequest.countDocuments({ status: 'new' }),
    ContactEnquiry.countDocuments(),
    ContactEnquiry.countDocuments({ status: 'new' }),
    SupportTicket.countDocuments({ status: { $in: ['open', 'in_progress'] } }),
    SoftwareRelease.find({ isPublished: true, isVerified: true }).select('platform version releaseName downloadCount isLatest').lean(),
    Blog.countDocuments(),
    Blog.countDocuments({ isPublished: true }),
    Blog.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
    AuditLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    DemoRequest.find().sort({ createdAt: -1 }).limit(5).lean(),
    ContactEnquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  res.json({
    success: true,
    data: {
      metrics: {
        totalVisitors: uniqueSessionsAgg.length,
        totalPageViews,
        totalDownloads: downloadCountAgg,
        demoEnquiries: demoCount,
        newDemoEnquiries: newDemoCount,
        contactEnquiries: contactCount,
        newContactEnquiries: newContactCount,
        openSupportTickets: openTicketsCount,
        activeSoftwareVersions: publishedReleases.length,
        blogStats: {
          total: totalBlogs,
          published: publishedBlogs,
          totalViews: blogViewsAgg[0]?.totalViews || 0,
        },
      },
      publishedReleases,
      recentActivities,
      recentDemos,
      recentContacts,
      integrations: {
        storage: getStorageStatus(),
        payment: paymentService.getPaymentGatewayInfo(),
      },
    },
  });
});

const getWebsiteSettings = asyncHandler(async (_req, res) => {
  const settings = await WebsiteSetting.findOne({ key: 'default' }).lean();
  res.json({ success: true, data: settings });
});

const updateWebsiteSettings = asyncHandler(async (req, res) => {
  const settings = await WebsiteSetting.findOneAndUpdate(
    { key: 'default' },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true }
  );

  await recordAudit({
    req,
    action: 'UPDATE',
    resourceType: 'WebsiteSetting',
    resourceId: settings._id,
    summary: 'Updated global website settings / CMS content',
  });

  res.json({ success: true, data: settings });
});

const listMedia = asyncHandler(async (_req, res) => {
  const items = await Media.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

const uploadMediaAsset = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a valid media file');
  }

  const asset = await Media.create({
    title: req.body.title || req.file.originalname,
    altText: req.body.altText || req.file.originalname,
    url: `/uploads/media/${req.file.filename}`,
    storedFileName: req.file.filename,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    storageProvider: 'local',
    uploadedBy: req.user._id,
  });

  await recordAudit({
    req,
    action: 'CREATE',
    resourceType: 'Media',
    resourceId: asset._id,
    summary: `Uploaded media asset ${asset.title}`,
  });

  res.status(201).json({ success: true, data: asset });
});

const deleteMediaAsset = asyncHandler(async (req, res) => {
  const asset = await Media.findByIdAndDelete(req.params.id);
  if (!asset) throw new ApiError(404, 'Media asset not found');
  deleteLocalFile('media', asset.storedFileName);
  await recordAudit({
    req,
    action: 'DELETE',
    resourceType: 'Media',
    resourceId: req.params.id,
    summary: `Deleted media asset ${asset.title}`,
  });
  res.json({ success: true, message: 'Media asset deleted' });
});

const listUsersAndRoles = asyncHandler(async (_req, res) => {
  const [users, roles, permissions] = await Promise.all([
    AdminUser.find().populate('role', 'name slug permissions').sort({ createdAt: -1 }).lean(),
    Role.find().sort({ name: 1 }).lean(),
    Permission.find().sort({ module: 1, key: 1 }).lean(),
  ]);
  res.json({ success: true, data: { users, roles, permissions } });
});

const createAdminUser = asyncHandler(async (req, res) => {
  const { name, email, password, roleId, isActive = true } = req.body;
  if (!name || !email || !password || password.length < 8 || !roleId) {
    throw new ApiError(400, 'Name, valid email, password (min 8 chars), and roleId are required');
  }

  const passwordHash = await AdminUser.hashPassword(password);
  const user = await AdminUser.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: roleId,
    isActive,
  });

  const populated = await AdminUser.findById(user._id).populate('role', 'name slug').lean();

  await recordAudit({
    req,
    action: 'CREATE',
    resourceType: 'AdminUser',
    resourceId: user._id,
    summary: `Created admin user ${user.email}`,
  });

  res.status(201).json({ success: true, data: populated });
});

const updateAdminUser = asyncHandler(async (req, res) => {
  const { name, roleId, isActive, password } = req.body;
  const user = await AdminUser.findById(req.params.id).select('+passwordHash');
  if (!user) throw new ApiError(404, 'Admin user not found');

  if (name) user.name = name;
  if (roleId) user.role = roleId;
  if (typeof isActive === 'boolean') user.isActive = isActive;
  if (password && password.length >= 8) {
    user.passwordHash = await AdminUser.hashPassword(password);
  }
  await user.save();

  const populated = await AdminUser.findById(user._id).populate('role', 'name slug').lean();
  await recordAudit({
    req,
    action: 'UPDATE',
    resourceType: 'AdminUser',
    resourceId: user._id,
    summary: `Updated admin user ${user.email}`,
  });
  res.json({ success: true, data: populated });
});

const getAnalyticsDetails = asyncHandler(async (_req, res) => {
  const [topPages, downloadsByPlatform, deviceBreakdown, auditLogs] = await Promise.all([
    PageView.aggregate([
      { $group: { _id: '$path', views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 15 },
    ]),
    DownloadEvent.aggregate([
      { $group: { _id: '$platform', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    PageView.aggregate([
      { $group: { _id: '$deviceType', count: { $sum: 1 } } },
    ]),
    AuditLog.find().sort({ createdAt: -1 }).limit(100).lean(),
  ]);

  res.json({
    success: true,
    data: {
      topPages,
      downloadsByPlatform,
      deviceBreakdown,
      auditLogs,
    },
  });
});

module.exports = {
  getDashboardOverview,
  getWebsiteSettings,
  updateWebsiteSettings,
  navigationCrud: buildCrudHandlers(Navigation, 'Navigation', { location: 1, order: 1 }),
  featureCrud: buildCrudHandlers(Feature, 'Feature', { order: 1, number: 1 }),
  pricingCrud: buildCrudHandlers(PricingPlan, 'PricingPlan', { order: 1 }),
  demoCrud: buildCrudHandlers(DemoRequest, 'DemoRequest', { createdAt: -1 }),
  contactCrud: buildCrudHandlers(ContactEnquiry, 'ContactEnquiry', { createdAt: -1 }),
  blogCategoryCrud: buildCrudHandlers(BlogCategory, 'BlogCategory', { order: 1 }),
  blogCrud: buildCrudHandlers(Blog, 'Blog', { publishedAt: -1 }, { path: 'category', select: 'name slug' }, prepareBlogPayload),
  resourceCrud: buildCrudHandlers(Resource, 'Resource', { order: 1, createdAt: -1 }),
  faqCrud: buildCrudHandlers(FAQ, 'FAQ', { category: 1, order: 1 }),
  testimonialCrud: buildCrudHandlers(Testimonial, 'Testimonial', { order: 1 }),
  supportCrud: buildCrudHandlers(SupportTicket, 'SupportTicket', { createdAt: -1 }),
  seoCrud: buildCrudHandlers(SEOSetting, 'SEOSetting', { routePath: 1 }),
  roleCrud: buildCrudHandlers(Role, 'Role', { name: 1 }),
  listMedia,
  uploadMediaAsset,
  deleteMediaAsset,
  listUsersAndRoles,
  createAdminUser,
  updateAdminUser,
  getAnalyticsDetails,
};
