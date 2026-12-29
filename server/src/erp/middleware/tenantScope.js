const School = require('../models/School');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { ERP_ROLES } = require('../constants/roles');
const { ensureValidObjectId } = require('../utils/objectId');
const { recordErpAudit } = require('./erpAudit');

/**
 * Resolves and enforces the tenant (schoolId) for the current request.
 *
 * - For SCHOOL_ADMIN, TEACHER, STUDENT:
 *   Always derives tenantId from the authenticated user's verified DB membership.
 *   Rejects with 403 if the request attempts to target a different schoolId via
 *   header, query, param, or body.
 *
 * - For SUPER_ADMIN:
 *   Allows cross-school access. Reads optional/required schoolId from
 *   params, X-School-Id header, query, or (when explicitly enabled) body.
 */
function resolveTenant({ requireSchool = true, allowBodySchoolIdForSuperAdmin = false } = {}) {
  return asyncHandler(async (req, _res, next) => {
    const user = req.erpUser;
    if (!user) {
      throw new ApiError(401, 'Authentication required');
    }

    if (user.role === ERP_ROLES.SUPER_ADMIN) {
      const candidate =
        req.params?.schoolId ||
        req.headers?.['x-school-id'] ||
        req.query?.schoolId ||
        (allowBodySchoolIdForSuperAdmin ? req.body?.schoolId : undefined);

      if (!candidate) {
        if (requireSchool) {
          throw new ApiError(400, 'SUPER_ADMIN must specify a target schoolId (via route param, X-School-Id header, or query)');
        }
        req.tenantId = null;
        req.tenantSchool = null;
        return next();
      }

      const schoolObjectId = ensureValidObjectId(String(candidate), 'schoolId');
      const school = await School.findById(schoolObjectId).lean();
      if (!school) {
        throw new ApiError(404, 'Target school not found');
      }

      req.tenantId = school._id;
      req.tenantSchool = school;
      return next();
    }

    // Non-SUPER_ADMIN users MUST derive tenant from verified DB membership
    const userSchoolId = user.schoolId ? String(user.schoolId) : '';
    if (!userSchoolId || !user.hasActiveMembership(userSchoolId)) {
      throw new ApiError(403, 'Active school membership is required');
    }

    // Reject explicit cross-tenant tampering attempts
    const suppliedCandidates = [
      { source: 'header', value: req.headers?.['x-school-id'] },
      { source: 'params', value: req.params?.schoolId },
      { source: 'query', value: req.query?.schoolId },
      { source: 'body', value: req.body?.schoolId },
    ].filter((c) => c.value !== undefined && c.value !== null && String(c.value).trim() !== '');

    for (const candidate of suppliedCandidates) {
      if (String(candidate.value).trim() !== userSchoolId) {
        await recordErpAudit({
          req,
          schoolId: user.schoolId,
          action: 'TENANT_VIOLATION',
          resourceType: 'School',
          resourceId: String(candidate.value).trim(),
          summary: `Blocked cross-tenant access attempt via ${candidate.source} by ${user.email}`,
          metadata: { route: req.originalUrl, method: req.method, source: candidate.source },
        });
        throw new ApiError(403, 'Cross-school access is forbidden');
      }
    }

    const school = await School.findById(user.schoolId).lean();
    if (!school) {
      throw new ApiError(404, 'Assigned school no longer exists');
    }
    if (school.status !== 'active') {
      throw new ApiError(403, `School account is currently ${school.status}`);
    }

    req.tenantId = school._id;
    req.tenantSchool = school;

    // Strip schoolId from request body so downstream handlers cannot accidentally overwrite it
    if (req.body && typeof req.body === 'object' && 'schoolId' in req.body) {
      delete req.body.schoolId;
    }

    return next();
  });
}

module.exports = { resolveTenant };
