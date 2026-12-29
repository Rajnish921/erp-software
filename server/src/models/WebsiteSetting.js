const mongoose = require('mongoose');

const websiteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    brandName: { type: String, default: 'iDigiCampus' },
    tagline: { type: String, default: 'Transforming Campuses. Connecting Futures.' },
    announcementBar: {
      enabled: { type: Boolean, default: true },
      text: { type: String, default: 'iDigiCampus Unified Campus ERP — Book a live institution walkthrough or configure your campus deployment.' },
      ctaLabel: { type: String, default: 'Book Free Demo' },
      ctaLink: { type: String, default: '/demo' },
    },
    hero: {
      badge: { type: String, default: 'Enterprise College ERP & Digital Campus Platform' },
      headline: { type: String, default: 'One Campus. One Platform. Complete Digital Transformation.' },
      subheadline: {
        type: String,
        default: 'Manage your entire college ecosystem with one intelligent platform. From admissions and attendance to examinations, fees, faculty and student engagement.',
      },
    },
    statistics: [
      {
        label: { type: String, required: true },
        value: { type: Number, required: true },
        suffix: { type: String, default: '' },
        isPlaceholder: { type: Boolean, default: true },
        note: { type: String, default: 'Configurable baseline metric' },
      },
    ],
    founder: {
      name: { type: String, default: 'Avneesh Kumar' },
      designation: { type: String, default: 'Founder of iDigiCampus' },
      developer: { type: String, default: 'NovaNectar' },
      bio: {
        type: String,
        default: 'Founder profile biography placeholder. Update this verified biography, background, and leadership vision directly from the iDigiCampus Website Admin Panel.',
      },
      photoUrl: { type: String, default: '' },
      linkedinUrl: { type: String, default: '' },
    },
    contact: {
      salesEmail: { type: String, default: 'sales@idigicampus.example (Configurable in Admin)' },
      supportEmail: { type: String, default: 'support@idigicampus.example (Configurable in Admin)' },
      partnershipEmail: { type: String, default: 'partners@idigicampus.example (Configurable in Admin)' },
      phone: { type: String, default: '+91-000-000-0000 (Configurable in Admin)' },
      officeAddress: { type: String, default: 'Office Address Placeholder — Configure verified address in Admin Settings' },
      mapEmbedUrl: { type: String, default: '' },
      socialLinks: {
        linkedin: { type: String, default: '' },
        twitter: { type: String, default: '' },
        youtube: { type: String, default: '' },
        github: { type: String, default: '' },
      },
    },
    legalPages: {
      privacyPolicy: { type: String, default: '' },
      termsAndConditions: { type: String, default: '' },
      cookiePolicy: { type: String, default: '' },
      refundPolicy: { type: String, default: '' },
      dataProtection: { type: String, default: '' },
      softwareLicense: { type: String, default: '' },
    },
    homeSections: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    analytics: {
      gaMeasurementId: { type: String, default: '' },
      gscVerificationCode: { type: String, default: '' },
    },
    footerCopyrightYear: { type: String, default: '2026' },
  },
  { timestamps: true, collection: 'WebsiteSettings' }
);

module.exports = mongoose.model('WebsiteSetting', websiteSettingSchema);
