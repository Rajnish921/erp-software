const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    altText: { type: String, default: '' },
    url: { type: String, required: true },
    storedFileName: { type: String, default: '' },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
    storageProvider: { type: String, enum: ['local', 's3', 'cloudinary'], default: 'local' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
  },
  { timestamps: true, collection: 'Media' }
);

mediaSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Media', mediaSchema);
