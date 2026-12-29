const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ALL_ERP_ROLES, ERP_ROLES, USER_STATUSES } = require('../constants/roles');

const membershipSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
    },
    role: {
      type: String,
      enum: ALL_ERP_ROLES.filter((r) => r !== ERP_ROLES.SUPER_ADMIN),
      required: true,
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: 'active',
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ALL_ERP_ROLES, required: true, index: true },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      default: null,
      index: true,
    },
    memberships: { type: [membershipSchema], default: [] },
    profileRefModel: {
      type: String,
      enum: ['Teacher', 'Student', null],
      default: null,
    },
    profileRefId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    status: { type: String, enum: USER_STATUSES, default: 'active', index: true },
    mustChangePassword: { type: Boolean, default: false },
    avatarUrl: { type: String, trim: true, default: '' },
    tokenVersion: { type: Number, default: 0 },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null },
    passwordResetTokenHash: { type: String, default: null, select: false },
    passwordResetExpiresAt: { type: Date, default: null, select: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpUsers' }
);

userSchema.pre('validate', function enforceTenantMembership(next) {
  if (this.role === ERP_ROLES.SUPER_ADMIN) {
    this.schoolId = null;
    this.memberships = [];
    return next();
  }

  if (!this.schoolId) {
    return next(new Error(`schoolId is required for role ${this.role}`));
  }

  const schoolIdStr = String(this.schoolId);
  const existing = this.memberships.find((m) => String(m.schoolId) === schoolIdStr);
  if (!existing) {
    this.memberships.push({
      schoolId: this.schoolId,
      role: this.role,
      status: this.status || 'active',
      joinedAt: new Date(),
    });
  } else {
    existing.role = this.role;
    existing.status = this.status || 'active';
  }

  return next();
});

userSchema.methods.comparePassword = async function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.methods.isLocked = function isLocked() {
  return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

userSchema.methods.hasActiveMembership = function hasActiveMembership(schoolId) {
  if (this.role === ERP_ROLES.SUPER_ADMIN) return true;
  if (!schoolId) return false;
  const target = String(schoolId);
  if (String(this.schoolId) !== target) return false;
  return this.memberships.some(
    (m) => String(m.schoolId) === target && m.status === 'active'
  );
};

userSchema.statics.hashPassword = async function hashPassword(plainPassword) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainPassword, salt);
};

userSchema.index({ schoolId: 1, role: 1, status: 1 });
userSchema.index({ 'memberships.schoolId': 1, role: 1 });

module.exports = mongoose.model('ErpUser', userSchema);
