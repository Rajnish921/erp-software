const ErpUser = require('../models/User');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { verifyErpAccessToken } = require('../utils/tokens');
const { ERP_ROLES, ROLE_PERMISSIONS } = require('../constants/roles');
const { recordErpAudit } = require('./erpAudit');

const authenticateErp = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    throw new ApiError(401, 'ERP authentication token is required');
  }

  let decoded;
  try {
    decoded = verifyErpAccessToken(token);
  } catch (_err) {
    throw new ApiError(401, 'Invalid or expired ERP access token');
  }

  const user = await ErpUser.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'Account no longer exists');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, `Account is ${user.status}`);
  }

  if ((user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
    throw new ApiError(401, 'Session has been invalidated. Please sign in again');
  }

  if (user.role !== ERP_ROLES.SUPER_ADMIN && !user.hasActiveMembership(user.schoolId)) {
    throw new ApiError(403, 'No active school membership found for this account');
  }

  req.erpUser = user;
  req.erpPermissions = new Set(ROLE_PERMISSIONS[user.role] || []);
  next();
});

function authorizeRoles(...allowedRoles) {
  return async (req, _res, next) => {
    if (!req.erpUser) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (!allowedRoles.includes(req.erpUser.role)) {
      await recordErpAudit({
        req,
        action: 'PERMISSION_DENIED',
        resourceType: 'Route',
        resourceId: req.originalUrl,
        summary: `Role ${req.erpUser.role} denied access to ${req.method} ${req.originalUrl}`,
      });
      return next(new ApiError(403, 'You do not have permission to perform this action'));
    }

    return next();
  };
}

function requireErpPermission(...requiredPermissions) {
  return async (req, _res, next) => {
    if (!req.erpUser) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (req.erpPermissions.has('*') || req.erpUser.role === ERP_ROLES.SUPER_ADMIN) {
      return next();
    }

    const hasAll = requiredPermissions.every((perm) => req.erpPermissions.has(perm));
    if (!hasAll) {
      await recordErpAudit({
        req,
        action: 'PERMISSION_DENIED',
        resourceType: 'Permission',
        resourceId: requiredPermissions.join(','),
        summary: `Missing permissions [${requiredPermissions.join(', ')}] on ${req.method} ${req.originalUrl}`,
      });
      return next(new ApiError(403, 'Insufficient permissions for this action'));
    }

    return next();
  };
}

module.exports = { authenticateErp, authorizeRoles, requireErpPermission };
