const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const Permission = require('../models/Permission');
const Role = require('../models/Role');
const AdminUser = require('../models/AdminUser');
const WebsiteSetting = require('../models/WebsiteSetting');
const Navigation = require('../models/Navigation');
const Feature = require('../models/Feature');
const PricingPlan = require('../models/PricingPlan');
const BlogCategory = require('../models/BlogCategory');
const Blog = require('../models/Blog');
const Resource = require('../models/Resource');
const FAQ = require('../models/FAQ');
const Testimonial = require('../models/Testimonial');
const SEOSetting = require('../models/SEOSetting');
const seedData = require('./seedData');

async function ensureSeeded({ force = false } = {}) {
  for (const perm of seedData.PERMISSIONS) {
    await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
  }

  for (const roleData of seedData.ROLES) {
    await Role.updateOne({ slug: roleData.slug }, { $setOnInsert: roleData }, { upsert: true });
  }

  const superAdminRole = await Role.findOne({ slug: 'super-admin' });
  const existingAdmin = await AdminUser.findOne({ email: env.seedAdminEmail.toLowerCase() });
  if (!existingAdmin && superAdminRole) {
    const passwordHash = await AdminUser.hashPassword(env.seedAdminPassword);
    await AdminUser.create({
      name: 'Platform Super Admin',
      email: env.seedAdminEmail.toLowerCase(),
      passwordHash,
      role: superAdminRole._id,
      isActive: true,
    });
    console.log(`[Seed] Created default Super Admin (${env.seedAdminEmail})`);
  }

  const existingSettings = await WebsiteSetting.findOne({ key: 'default' });
  if (!existingSettings || force) {
    await WebsiteSetting.findOneAndUpdate(
      { key: 'default' },
      { $setOnInsert: seedData.WEBSITE_SETTINGS_DEFAULT },
      { upsert: true, new: true }
    );
  }

  if ((await Navigation.countDocuments()) === 0 || force) {
    if (force) await Navigation.deleteMany({});
    await Navigation.insertMany(seedData.NAVIGATION_ITEMS);
  }

  if ((await Feature.countDocuments()) === 0 || force) {
    if (force) await Feature.deleteMany({});
    await Feature.insertMany(seedData.FEATURES);
  }

  if ((await PricingPlan.countDocuments()) === 0 || force) {
    if (force) await PricingPlan.deleteMany({});
    await PricingPlan.insertMany(seedData.PRICING_PLANS);
  }

  if ((await BlogCategory.countDocuments()) === 0 || force) {
    if (force) await BlogCategory.deleteMany({});
    await BlogCategory.insertMany(seedData.BLOG_CATEGORIES);
  }

  if ((await Blog.countDocuments()) === 0 || force) {
    if (force) await Blog.deleteMany({});
    const categories = await BlogCategory.find().lean();
    const catMap = new Map(categories.map((c) => [c.slug, c._id]));
    const defaultCatId = categories[0]?._id;
    const docs = seedData.BLOG_ARTICLES.map((article) => ({
      title: article.title,
      slug: article.slug,
      seoTitle: article.seoTitle,
      metaDescription: article.metaDescription,
      excerpt: article.excerpt,
      content: article.content,
      category: catMap.get(article.categorySlug) || defaultCatId,
      author: article.author,
      tableOfContents: article.tableOfContents,
      tags: article.tags,
      readTimeMinutes: article.readTimeMinutes,
      isPublished: true,
      publishedAt: new Date(),
    }));
    await Blog.insertMany(docs);
  }

  if ((await Resource.countDocuments()) === 0 || force) {
    if (force) await Resource.deleteMany({});
    await Resource.insertMany(seedData.RESOURCES);
  }

  if ((await FAQ.countDocuments()) === 0 || force) {
    if (force) await FAQ.deleteMany({});
    await FAQ.insertMany(seedData.FAQS);
  }

  if ((await Testimonial.countDocuments()) === 0 || force) {
    if (force) await Testimonial.deleteMany({});
    await Testimonial.insertMany(seedData.TESTIMONIALS);
  }

  if ((await SEOSetting.countDocuments()) === 0 || force) {
    for (const seo of seedData.SEO_SETTINGS) {
      await SEOSetting.updateOne({ routePath: seo.routePath }, { $setOnInsert: seo }, { upsert: true });
    }
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await ensureSeeded({ force: process.argv.includes('--force') });
      console.log('[Seed] Database seeding complete.');
    } catch (err) {
      console.error('[Seed] Error:', err);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}

module.exports = { ensureSeeded };
