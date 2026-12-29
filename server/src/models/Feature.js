const mongoose = require('mongoose');

const featureSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true },
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    icon: { type: String, default: 'Layers' },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    benefits: [{ type: String }],
    highlights: [{ type: String }],
    previewMetrics: [{ label: { type: String }, value: { type: String } }],
    ctaLabel: { type: String, default: 'Explore Module in Demo' },
    ctaLink: { type: String, default: '/demo' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'Features' }
);

featureSchema.index({ order: 1, number: 1 });

module.exports = mongoose.model('Feature', featureSchema);
