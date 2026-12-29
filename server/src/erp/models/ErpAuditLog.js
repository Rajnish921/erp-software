const mongoose = require('mongoose');

const erpAuditLogSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      default: null,
      index: true,
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpUser',
      default: null,
    },
    actorEmail: { type: String, default: 'system', lowercase: true },
    actorRole: { type: String, default: 'SYSTEM' },
    action: {
      type: String,
      required: true,
      enum: [
        'LOGIN',
        'LOGIN_FAILED',
        'LOGOUT',
        'TOKEN_REFRESH',
        'TOKEN_REUSE_DETECTED',
        'PASSWORD_CHANGE',
        'PASSWORD_RESET_REQUEST',
        'PASSWORD_RESET',
        'CREATE',
        'UPDATE',
        'DELETE',
        'STATUS_CHANGE',
        'SUBSCRIPTION_CHANGE',
        'SETTINGS_UPDATE',
        'PERMISSION_DENIED',
        'TENANT_VIOLATION',
      ],
    },
    resourceType: { type: String, required: true, trim: true },
    resourceId: { type: String, default: '' },
    summary: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: true, collection: 'ErpAuditLogs' }
);

erpAuditLogSchema.index({ schoolId: 1, createdAt: -1 });
erpAuditLogSchema.index({ actorId: 1, createdAt: -1 });
erpAuditLogSchema.index({ action: 1, createdAt: -1 });
erpAuditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ErpAuditLog', erpAuditLogSchema);
