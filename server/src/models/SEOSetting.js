const mongoose = require('mongoose');

const seoSettingSchema = new mongoose.Schema(
  {
    routePath: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    metaDescription: { type: String, required: true, trim: true },
    canonicalPath: { type: String, default: '' },
    keywords: [{ type: String, trim: true }],
    ogTitle: { type: String, default: '' },
    ogDescription: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    noIndex: { type: Boolean, default: false },
    structuredDataType: { type: String, default: 'WebPage' },
  },
  { timestamps: true, collection: 'SEOSettings' }
);

module.exports = mongoose.model('SEOSetting', seoSettingSchema);
