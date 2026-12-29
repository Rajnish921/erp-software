const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpClass',
      required: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    classTeacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      default: null,
    },
    roomNumber: { type: String, trim: true, maxlength: 40, default: '' },
    capacity: { type: Number, min: 0, default: 40 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpSections' }
);

sectionSchema.index({ schoolId: 1, classId: 1, name: 1 }, { unique: true });
sectionSchema.index({ schoolId: 1, classTeacherId: 1 });

module.exports = mongoose.model('ErpSection', sectionSchema);
