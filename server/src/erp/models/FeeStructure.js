const mongoose = require('mongoose');

const feeItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, required: true, min: 0 },
    frequency: {
      type: String,
      enum: ['one_time', 'monthly', 'quarterly', 'half_yearly', 'yearly'],
      default: 'one_time',
    },
  },
  { _id: false }
);

const feeStructureSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
    academicSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpAcademicSession',
      required: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpClass',
      default: null,
    },
    items: { type: [feeItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    currency: { type: String, default: 'INR', uppercase: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpFeeStructures' }
);

feeStructureSchema.index({ schoolId: 1, academicSessionId: 1, code: 1 }, { unique: true });
feeStructureSchema.index({ schoolId: 1, classId: 1, status: 1 });

module.exports = mongoose.model('ErpFeeStructure', feeStructureSchema);
