const mongoose = require('mongoose');

const feePaymentSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    studentFeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpStudentFee',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    receiptNumber: { type: String, required: true, uppercase: true, trim: true },
    amount: { type: Number, required: true, min: 0.01 },
    currency: { type: String, default: 'INR', uppercase: true },
    paymentMode: {
      type: String,
      enum: ['cash', 'bank_transfer', 'upi', 'cheque', 'card', 'razorpay'],
      required: true,
    },
    status: {
      type: String,
      enum: ['initiated', 'completed', 'failed', 'refunded'],
      default: 'completed',
      index: true,
    },
    referenceNumber: { type: String, trim: true, maxlength: 120, default: '' },
    razorpayOrderId: { type: String, trim: true, default: '' },
    razorpayPaymentId: { type: String, trim: true, default: '' },
    razorpaySignatureVerified: { type: Boolean, default: false },
    paidAt: { type: Date, default: null },
    collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
    remarks: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true, collection: 'ErpFeePayments' }
);

feePaymentSchema.index({ schoolId: 1, receiptNumber: 1 }, { unique: true });
feePaymentSchema.index({ schoolId: 1, studentId: 1, paidAt: -1 });
feePaymentSchema.index({ schoolId: 1, status: 1, paidAt: -1 });
feePaymentSchema.index(
  { schoolId: 1, razorpayOrderId: 1 },
  { partialFilterExpression: { razorpayOrderId: { $gt: '' } } }
);

module.exports = mongoose.model('ErpFeePayment', feePaymentSchema);
