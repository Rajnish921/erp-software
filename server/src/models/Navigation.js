const mongoose = require('mongoose');

const navigationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    path: { type: String, required: true, trim: true },
    location: { type: String, enum: ['header', 'footer_product', 'footer_resources', 'footer_company', 'footer_legal'], default: 'header' },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    isExternal: { type: Boolean, default: false },
    badge: { type: String, default: '' },
  },
  { timestamps: true, collection: 'Navigation' }
);

navigationSchema.index({ location: 1, order: 1 });

module.exports = mongoose.model('Navigation', navigationSchema);
