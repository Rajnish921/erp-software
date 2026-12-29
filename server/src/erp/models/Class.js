const mongoose = require('mongoose');

const classSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 30 },
    numericOrder: { type: Number, default: 0 },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpDepartment',
      default: null,
    },
    capacity: { type: Number, min: 0, default: 40 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpClasses' }
);

classSchema.index({ schoolId: 1, code: 1 }, { unique: true });
classSchema.index({ schoolId: 1, numericOrder: 1, name: 1 });

module.exports = mongoose.model('ErpClass', classSchema);
