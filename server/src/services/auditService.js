const AuditLog = require('../models/AuditLog');

async function recordAudit({ req, action, resourceType, resourceId = '', summary, metadata = {} }) {
  try {
    await AuditLog.create({
      actorId: req?.user?._id || null,
      actorEmail: req?.user?.email || 'system',
      action,
      resourceType,
      resourceId: String(resourceId || ''),
      summary,
      metadata,
      ipAddress: req?.ip || '',
    });
  } catch (err) {
    console.error('[AuditService] Failed to record audit log:', err.message);
  }
}

module.exports = { recordAudit };
