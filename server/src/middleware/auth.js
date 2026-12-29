const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AdminUser = require('../models/AdminUser');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const authenticateAdmin = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    throw new ApiError(401, 'Authentication required');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired authentication token');
  }

  const user = await AdminUser.findById(decoded.sub).populate('role');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Account is disabled or no longer exists');
  }

  req.user = user;
  req.permissions = new Set(user.role?.permissions || []);
  next();
});

function requirePermission(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (req.permissions.has('*') || req.user.role?.slug === 'super-admin') {
      return next();
    }

    const hasAll = requiredPermissions.every((perm) => req.permissions.has(perm));
    if (!hasAll) {
      return next(new ApiError(403, 'Insufficient permissions for this action'));
    }
    return next();
  };
}

module.exports = { authenticateAdmin, requirePermission };
