const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    academicSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpAcademicSession',
      default: null,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: {
      type: String,
      enum: ['utilities', 'maintenance', 'supplies', 'events', 'infrastructure', 'other'],
      default: 'other',
    },
    amount: { type: Number, required: true, min: 0.01 },
    currency: { type: String, default: 'INR', uppercase: true },
    expenseDate: { type: Date, required: true },
    paymentMode: {
      type: String,
      enum: ['cash', 'bank_transfer', 'upi', 'cheque', 'card'],
      default: 'cash',
    },
    vendorName: { type: String, trim: true, maxlength: 140, default: '' },
    referenceNumber: { type: String, trim: true, maxlength: 120, default: '' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', required: true },
  },
  { timestamps: true, collection: 'ErpExpenses' }
);

expenseSchema.index({ schoolId: 1, expenseDate: -1 });
expenseSchema.index({ schoolId: 1, category: 1, expenseDate: -1 });

module.exports = mongoose.model('ErpExpense', expenseSchema);
