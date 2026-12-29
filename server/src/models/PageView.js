const mongoose = require('mongoose');

const pageViewSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, trim: true },
    referrer: { type: String, default: '' },
    sessionHash: { type: String, default: '' },
    deviceType: { type: String, enum: ['desktop', 'tablet', 'mobile', 'unknown'], default: 'unknown' },
  },
  { timestamps: true, collection: 'PageViews' }
);

pageViewSchema.index({ createdAt: -1, path: 1 });

module.exports = mongoose.model('PageView', pageViewSchema);
