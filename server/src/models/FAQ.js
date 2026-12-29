const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true },
    category: {
      type: String,
      enum: ['general', 'pricing', 'download', 'security', 'implementation', 'support'],
      default: 'general',
    },
    pageScope: {
      type: [String],
      default: ['home'],
    },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'FAQs' }
);

faqSchema.index({ category: 1, order: 1, isPublished: 1 });

module.exports = mongoose.model('FAQ', faqSchema);
