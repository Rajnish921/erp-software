const mongoose = require('mongoose');

const pricingPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    tagline: { type: String, default: '' },
    isSamplePricing: { type: Boolean, default: true },
    monthlyPrice: { type: Number, default: 0 },
    yearlyPrice: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    priceDisplayMonthly: { type: String, default: '' },
    priceDisplayYearly: { type: String, default: '' },
    isCustom: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    limits: {
      students: { type: String, default: '' },
      teachers: { type: String, default: '' },
      adminAccounts: { type: String, default: '' },
      storage: { type: String, default: '' },
      academicModules: { type: String, default: '' },
      financeModules: { type: String, default: '' },
      mobileAccess: { type: String, default: '' },
      desktopAccess: { type: String, default: '' },
      reports: { type: String, default: '' },
      integrations: { type: String, default: '' },
      support: { type: String, default: '' },
      customBranding: { type: String, default: '' },
    },
    features: [{ type: String }],
    ctaLabel: { type: String, default: 'Request Quotation' },
    ctaLink: { type: String, default: '/demo' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'PricingPlans' }
);

pricingPlanSchema.index({ order: 1 });

module.exports = mongoose.model('PricingPlan', pricingPlanSchema);
