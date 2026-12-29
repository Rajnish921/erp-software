const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AdminUser = require('../models/AdminUser');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { recordAudit } = require('../services/auditService');

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role?.slug || 'admin',
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await AdminUser.findOne({ email: email.toLowerCase() })
    .select('+passwordHash')
    .populate('role');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your admin account has been deactivated');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);

  await recordAudit({
    req: { ...req, user },
    action: 'LOGIN',
    resourceType: 'AdminUser',
    resourceId: user._id,
    summary: `Admin login by ${user.email}`,
  });

  res.json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
        ? { id: user.role._id, name: user.role.name, slug: user.role.slug, permissions: user.role.permissions }
        : null,
      lastLoginAt: user.lastLoginAt,
    },
  });
});

const getProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
        ? { id: user.role._id, name: user.role.name, slug: user.role.slug, permissions: user.role.permissions }
        : null,
      lastLoginAt: user.lastLoginAt,
    },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters');
  }

  const user = await AdminUser.findById(req.user._id).select('+passwordHash');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.passwordHash = await AdminUser.hashPassword(newPassword);
  await user.save();

  await recordAudit({
    req,
    action: 'UPDATE',
    resourceType: 'AdminUser',
    resourceId: user._id,
    summary: `Password changed by ${user.email}`,
  });

  res.json({ success: true, message: 'Password updated successfully' });
});

module.exports = { login, getProfile, changePassword };
