const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'platform' },
    platformName: { type: String, default: 'iDigiCampus ERP', trim: true },
    supportEmail: { type: String, default: 'support@idigicampus.example', trim: true, lowercase: true },
    maintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: { type: String, default: '', trim: true },
    allowSchoolOnboarding: { type: Boolean, default: true },
    defaultTrialDays: { type: Number, default: 14, min: 0, max: 365 },
    defaultLimits: {
      maxStudents: { type: Number, default: 500, min: 0 },
      maxTeachers: { type: Number, default: 50, min: 0 },
      maxAdmins: { type: Number, default: 5, min: 1 },
      maxStorageMb: { type: Number, default: 2048, min: 0 },
    },
    securityPolicy: {
      passwordMinLength: { type: Number, default: 8, min: 8, max: 64 },
      maxLoginAttempts: { type: Number, default: 5, min: 3, max: 20 },
      lockoutMinutes: { type: Number, default: 15, min: 1, max: 1440 },
    },
    featureFlags: {
      onlineFeePaymentEnabled: { type: Boolean, default: false },
      emailNotificationsEnabled: { type: Boolean, default: true },
    },
    paymentConfig: {
      provider: { type: String, default: 'razorpay' },
      defaultCurrency: { type: String, default: 'INR', uppercase: true },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpSystemSettings' }
);

module.exports = mongoose.model('ErpSystemSetting', systemSettingSchema);
