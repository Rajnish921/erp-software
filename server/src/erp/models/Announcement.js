const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    content: { type: String, required: true, trim: true, maxlength: 5000 },
    audience: {
      type: String,
      enum: ['all', 'teachers', 'students', 'class'],
      default: 'all',
    },
    targetClassIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ErpClass' }],
    targetSectionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ErpSection' }],
    priority: {
      type: String,
      enum: ['normal', 'important', 'urgent'],
      default: 'normal',
    },
    publishAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    isPublished: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', required: true },
  },
  { timestamps: true, collection: 'ErpAnnouncements' }
);

announcementSchema.index({ schoolId: 1, isPublished: 1, publishAt: -1 });
announcementSchema.index({ schoolId: 1, audience: 1, isPublished: 1 });

module.exports = mongoose.model('ErpAnnouncement', announcementSchema);
