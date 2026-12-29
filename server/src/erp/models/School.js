const mongoose = require('mongoose');
const { SCHOOL_STATUSES } = require('../constants/roles');

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: 'India' },
  },
  { _id: false }
);

const gradingScaleItemSchema = new mongoose.Schema(
  {
    grade: { type: String, required: true, trim: true },
    minPercentage: { type: Number, required: true, min: 0, max: 100 },
    maxPercentage: { type: Number, required: true, min: 0, max: 100 },
    remark: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const schoolSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 40 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 100 },
    board: { type: String, trim: true, default: '' },
    affiliationNumber: { type: String, trim: true, default: '' },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    logoUrl: { type: String, trim: true, default: '' },
    principalName: { type: String, trim: true, default: '' },
    establishedYear: { type: Number, min: 1800, max: 2100 },
    address: { type: addressSchema, default: () => ({}) },
    timezone: { type: String, default: 'Asia/Kolkata', trim: true },
    currency: { type: String, default: 'INR', uppercase: true, trim: true },
    status: { type: String, enum: SCHOOL_STATUSES, default: 'active', index: true },
    settings: {
      receiptPrefix: { type: String, default: 'RCP', uppercase: true, trim: true },
      admissionPrefix: { type: String, default: 'ADM', uppercase: true, trim: true },
      academicYearStartMonth: { type: Number, min: 1, max: 12, default: 4 },
      passingPercentage: { type: Number, min: 0, max: 100, default: 35 },
      gradingScale: {
        type: [gradingScaleItemSchema],
        default: [
          { grade: 'A+', minPercentage: 90, maxPercentage: 100, remark: 'Outstanding' },
          { grade: 'A', minPercentage: 80, maxPercentage: 89.99, remark: 'Excellent' },
          { grade: 'B+', minPercentage: 70, maxPercentage: 79.99, remark: 'Very Good' },
          { grade: 'B', minPercentage: 60, maxPercentage: 69.99, remark: 'Good' },
          { grade: 'C', minPercentage: 50, maxPercentage: 59.99, remark: 'Average' },
          { grade: 'D', minPercentage: 35, maxPercentage: 49.99, remark: 'Pass' },
          { grade: 'F', minPercentage: 0, maxPercentage: 34.99, remark: 'Fail' },
        ],
      },
    },
    limits: {
      maxStudents: { type: Number, default: 500, min: 0 },
      maxTeachers: { type: Number, default: 50, min: 0 },
      maxAdmins: { type: Number, default: 5, min: 1 },
      maxStorageMb: { type: Number, default: 2048, min: 0 },
    },
    activeSubscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpSubscription',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpUser',
      default: null,
    },
  },
  { timestamps: true, collection: 'ErpSchools' }
);

schoolSchema.index({ status: 1, createdAt: -1 });
schoolSchema.index({ name: 'text', code: 'text', email: 'text' });

module.exports = mongoose.model('School', schoolSchema);
