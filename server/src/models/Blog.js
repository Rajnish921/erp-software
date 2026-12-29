const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    seoTitle: { type: String, required: true, trim: true },
    metaDescription: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'BlogCategory', required: true },
    author: { type: String, default: 'iDigiCampus Editorial Team' },
    featuredImage: { type: String, default: '' },
    featuredImageAlt: { type: String, default: '' },
    tableOfContents: [
      {
        id: { type: String },
        title: { type: String },
        level: { type: Number, default: 2 },
      },
    ],
    tags: [{ type: String, trim: true }],
    readTimeMinutes: { type: Number, default: 5 },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date, default: Date.now },
    views: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'Blogs' }
);

blogSchema.index({ isPublished: 1, publishedAt: -1 });

module.exports = mongoose.model('Blog', blogSchema);
