const ErpAuditLog = require('../models/ErpAuditLog');

async function recordErpAudit({
  req,
  schoolId = undefined,
  actor = null,
  action,
  resourceType,
  resourceId = '',
  summary,
  metadata = {},
}) {
  try {
    const effectiveActor = actor || req?.erpUser || null;
    const resolvedSchoolId =
      schoolId !== undefined
        ? schoolId
        : req?.tenantId || effectiveActor?.schoolId || null;

    await ErpAuditLog.create({
      schoolId: resolvedSchoolId || null,
      actorId: effectiveActor?._id || null,
      actorEmail: effectiveActor?.email || 'system',
      actorRole: effectiveActor?.role || 'SYSTEM',
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : '',
      summary,
      metadata,
      ipAddress: req?.ip || '',
      userAgent: req?.headers?.['user-agent'] ? String(req.headers['user-agent']).slice(0, 300) : '',
    });
  } catch (err) {
    console.error('[ErpAudit] Failed to record audit log:', err.message);
  }
}

module.exports = { recordErpAudit };
