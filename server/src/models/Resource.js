const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ['erp_guide', 'tutorial', 'documentation', 'user_manual', 'video_tutorial', 'product_update', 'downloadable_guide'],
    },
    summary: { type: String, required: true },
    content: { type: String, default: '' },
    externalOrFileUrl: { type: String, default: '' },
    readTime: { type: String, default: '6 min read' },
    category: { type: String, default: 'General' },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'Resources' }
);

resourceSchema.index({ type: 1, isPublished: 1, order: 1 });

module.exports = mongoose.model('Resource', resourceSchema);
