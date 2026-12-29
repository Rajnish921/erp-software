const mongoose = require('mongoose');
const { SUBSCRIPTION_STATUSES, BILLING_CYCLES } = require('../constants/roles');

const subscriptionSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    planName: { type: String, required: true, trim: true, maxlength: 100 },
    planCode: { type: String, required: true, uppercase: true, trim: true, maxlength: 50 },
    billingCycle: { type: String, enum: BILLING_CYCLES, default: 'yearly' },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', uppercase: true, trim: true },
    status: { type: String, enum: SUBSCRIPTION_STATUSES, default: 'trial', index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    trialEndsAt: { type: Date, default: null },
    autoRenew: { type: Boolean, default: false },
    limits: {
      maxStudents: { type: Number, default: 500, min: 0 },
      maxTeachers: { type: Number, default: 50, min: 0 },
      maxAdmins: { type: Number, default: 5, min: 1 },
      maxStorageMb: { type: Number, default: 2048, min: 0 },
    },
    enabledModules: [{ type: String, trim: true }],
    paymentReference: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    cancelledAt: { type: Date, default: null },
    cancelReason: { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpSubscriptions' }
);

subscriptionSchema.index({ schoolId: 1, status: 1, endDate: -1 });
subscriptionSchema.index({ status: 1, endDate: 1 });

module.exports = mongoose.model('ErpSubscription', subscriptionSchema);
