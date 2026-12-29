const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    quote: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    institutionName: { type: String, required: true, trim: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    isSample: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'Testimonials' }
);

testimonialSchema.index({ isPublished: 1, order: 1 });

module.exports = mongoose.model('Testimonial', testimonialSchema);
