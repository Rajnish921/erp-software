const mongoose = require('mongoose');

const studentFeeSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    academicSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpAcademicSession',
      required: true,
    },
    feeStructureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpFeeStructure',
      required: true,
    },
    title: { type: String, required: true, trim: true },
    totalAmount: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    fineAmount: { type: Number, default: 0, min: 0 },
    netAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    pendingAmount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    currency: { type: String, default: 'INR', uppercase: true },
    status: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'waived'],
      default: 'pending',
      index: true,
    },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpStudentFees' }
);

studentFeeSchema.index({ schoolId: 1, studentId: 1, feeStructureId: 1 }, { unique: true });
studentFeeSchema.index({ schoolId: 1, status: 1, dueDate: 1 });
studentFeeSchema.index({ schoolId: 1, studentId: 1, status: 1 });

module.exports = mongoose.model('ErpStudentFee', studentFeeSchema);
