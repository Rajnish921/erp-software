const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const emailService = require('../../services/emailService');
const ErpUser = require('../models/User');
const School = require('../models/School');
const RefreshToken = require('../models/RefreshToken');
const { ERP_ROLES, ROLE_PERMISSIONS } = require('../constants/roles');
const { recordErpAudit } = require('../middleware/erpAudit');
const {
  signErpAccessToken,
  generateOpaqueToken,
  generateFamilyId,
  hashToken,
  getRefreshTokenExpiryDate,
} = require('../utils/tokens');

function sanitizeUser(user, school = null) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    permissions: ROLE_PERMISSIONS[user.role] || [],
    schoolId: user.schoolId || null,
    school: school
      ? {
          id: school._id,
          name: school.name,
          code: school.code,
          slug: school.slug,
          status: school.status,
          currency: school.currency,
          timezone: school.timezone,
          logoUrl: school.logoUrl || '',
        }
      : null,
    status: user.status,
    mustChangePassword: Boolean(user.mustChangePassword),
    avatarUrl: user.avatarUrl || '',
    profileRefModel: user.profileRefModel || null,
    profileRefId: user.profileRefId || null,
    lastLoginAt: user.lastLoginAt || null,
  };
}

async function issueSessionTokens(user, req, familyId = null) {
  const accessToken = signErpAccessToken(user);
  const rawRefreshToken = generateOpaqueToken(48);
  const refreshTokenHash = hashToken(rawRefreshToken);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: refreshTokenHash,
    familyId: familyId || generateFamilyId(),
    expiresAt: getRefreshTokenExpiryDate(),
    userAgent: req?.headers?.['user-agent'] ? String(req.headers['user-agent']).slice(0, 300) : '',
    ipAddress: req?.ip || '',
  });

  return { accessToken, rawRefreshToken, refreshTokenHash };
}

async function revokeAllUserSessions(userId, reason = 'security_event') {
  await Promise.all([
    RefreshToken.updateMany(
      { userId, revokedAt: null },
      { $set: { revokedAt: new Date(), revokedReason: reason } }
    ),
    ErpUser.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } }),
  ]);
}

async function login({ email, password }, req) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await ErpUser.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    await recordErpAudit({
      req,
      schoolId: null,
      action: 'LOGIN_FAILED',
      resourceType: 'ErpUser',
      summary: `Failed ERP login attempt for unknown email ${normalizedEmail}`,
    });
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.isLocked()) {
    const minutesLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
    throw new ApiError(423, `Account is temporarily locked. Try again in ${minutesLeft} minute(s).`);
  }

  const passwordValid = await user.comparePassword(password);
  if (!passwordValid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= env.erp.maxLoginAttempts) {
      user.lockUntil = new Date(Date.now() + env.erp.lockoutMinutes * 60 * 1000);
    }
    await user.save();

    await recordErpAudit({
      req,
      actor: user,
      schoolId: user.schoolId || null,
      action: 'LOGIN_FAILED',
      resourceType: 'ErpUser',
      resourceId: user._id,
      summary: `Failed ERP login attempt for ${user.email} (attempt ${user.failedLoginAttempts})`,
    });

    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, `Your account is ${user.status}. Please contact your administrator.`);
  }

  let school = null;
  if (user.role !== ERP_ROLES.SUPER_ADMIN) {
    if (!user.hasActiveMembership(user.schoolId)) {
      throw new ApiError(403, 'No active school membership found for this account');
    }
    school = await School.findById(user.schoolId).lean();
    if (!school || school.status !== 'active') {
      throw new ApiError(403, school ? `School account is currently ${school.status}` : 'Assigned school not found');
    }
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const { accessToken, rawRefreshToken } = await issueSessionTokens(user, req);

  await recordErpAudit({
    req,
    actor: user,
    schoolId: user.schoolId || null,
    action: 'LOGIN',
    resourceType: 'ErpUser',
    resourceId: user._id,
    summary: `ERP login by ${user.email} (${user.role})`,
  });

  return {
    accessToken,
    rawRefreshToken,
    expiresIn: env.erp.accessTokenExpiresIn,
    user: sanitizeUser(user, school),
  };
}

async function refreshSession(rawRefreshToken, req) {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token is required');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const existingToken = await RefreshToken.findOne({ tokenHash });

  if (!existingToken) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  // Reuse detection: revoked token presented again -> revoke entire family
  if (existingToken.revokedAt) {
    await RefreshToken.updateMany(
      { familyId: existingToken.familyId, revokedAt: null },
      { $set: { revokedAt: new Date(), revokedReason: 'reuse_detected' } }
    );
    await recordErpAudit({
      req,
      schoolId: null,
      action: 'TOKEN_REUSE_DETECTED',
      resourceType: 'RefreshToken',
      resourceId: existingToken._id,
      summary: `Refresh token reuse detected for user ${existingToken.userId}; token family revoked`,
      metadata: { familyId: existingToken.familyId },
    });
    throw new ApiError(401, 'Refresh token has been revoked. Please sign in again.');
  }

  if (existingToken.expiresAt.getTime() <= Date.now()) {
    existingToken.revokedAt = new Date();
    existingToken.revokedReason = 'expired';
    await existingToken.save();
    throw new ApiError(401, 'Refresh token has expired. Please sign in again.');
  }

  const user = await ErpUser.findById(existingToken.userId);
  if (!user || user.status !== 'active') {
    existingToken.revokedAt = new Date();
    existingToken.revokedReason = 'user_inactive';
    await existingToken.save();
    throw new ApiError(401, 'Account is unavailable or deactivated');
  }

  let school = null;
  if (user.role !== ERP_ROLES.SUPER_ADMIN) {
    school = await School.findById(user.schoolId).lean();
    if (!school || school.status !== 'active' || !user.hasActiveMembership(user.schoolId)) {
      throw new ApiError(403, 'School account or membership is inactive');
    }
  }

  const { accessToken, rawRefreshToken: nextRawRefreshToken, refreshTokenHash: nextHash } =
    await issueSessionTokens(user, req, existingToken.familyId);

  existingToken.revokedAt = new Date();
  existingToken.revokedReason = 'rotated';
  existingToken.replacedByTokenHash = nextHash;
  await existingToken.save();

  await recordErpAudit({
    req,
    actor: user,
    schoolId: user.schoolId || null,
    action: 'TOKEN_REFRESH',
    resourceType: 'ErpUser',
    resourceId: user._id,
    summary: `Refreshed ERP session for ${user.email}`,
  });

  return {
    accessToken,
    rawRefreshToken: nextRawRefreshToken,
    expiresIn: env.erp.accessTokenExpiresIn,
    user: sanitizeUser(user, school),
  };
}

async function logout(rawRefreshToken, req) {
  if (rawRefreshToken) {
    const tokenHash = hashToken(rawRefreshToken);
    const stored = await RefreshToken.findOneAndUpdate(
      { tokenHash, revokedAt: null },
      { $set: { revokedAt: new Date(), revokedReason: 'logout' } },
      { new: true }
    );

    if (stored) {
      await recordErpAudit({
        req,
        schoolId: req?.erpUser?.schoolId || null,
        action: 'LOGOUT',
        resourceType: 'ErpUser',
        resourceId: stored.userId,
        summary: 'ERP user logged out and refresh token revoked',
      });
    }
  }
}

async function logoutAll(user, req) {
  await revokeAllUserSessions(user._id, 'logout_all');
  await recordErpAudit({
    req,
    actor: user,
    schoolId: user.schoolId || null,
    action: 'LOGOUT',
    resourceType: 'ErpUser',
    resourceId: user._id,
    summary: `All ERP sessions revoked by ${user.email}`,
  });
}

async function getCurrentUser(user) {
  let school = null;
  if (user.schoolId) {
    school = await School.findById(user.schoolId).lean();
  }
  return sanitizeUser(user, school);
}

async function forgotPassword(email, req) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await ErpUser.findOne({ email: normalizedEmail, status: 'active' });

  if (user) {
    const rawToken = generateOpaqueToken(32);
    user.passwordResetTokenHash = hashToken(rawToken);
    user.passwordResetExpiresAt = new Date(Date.now() + env.erp.passwordResetTtlMinutes * 60 * 1000);
    await user.save();

    const resetUrl = `${env.clientUrl}/erp/reset-password?token=${encodeURIComponent(rawToken)}`;
    emailService
      .sendEmail({
        to: user.email,
        subject: 'iDigiCampus ERP Password Reset Request',
        text: `Use the following link to reset your password (expires in ${env.erp.passwordResetTtlMinutes} minutes): ${resetUrl}`,
        html: `<p>Hello ${user.name},</p><p>We received a request to reset your iDigiCampus ERP password. This link expires in ${env.erp.passwordResetTtlMinutes} minutes.</p><p><a href="${resetUrl}">Reset Password</a></p>`,
      })
      .catch((err) => {
        console.error('[ErpPasswordResetEmail]', err.message);
      });

    await recordErpAudit({
      req,
      actor: user,
      schoolId: user.schoolId || null,
      action: 'PASSWORD_RESET_REQUEST',
      resourceType: 'ErpUser',
      resourceId: user._id,
      summary: `Password reset requested for ${user.email}`,
    });
  }

  return {
    message: 'If an active account exists with that email, a password reset link has been sent.',
  };
}

async function resetPassword({ token, newPassword }, req) {
  const tokenHash = hashToken(token);
  const user = await ErpUser.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpiresAt +passwordHash');

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or has expired');
  }

  user.passwordHash = await ErpUser.hashPassword(newPassword);
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  user.passwordChangedAt = new Date();
  user.mustChangePassword = false;
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  await RefreshToken.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: 'password_reset' } }
  );

  await recordErpAudit({
    req,
    actor: user,
    schoolId: user.schoolId || null,
    action: 'PASSWORD_RESET',
    resourceType: 'ErpUser',
    resourceId: user._id,
    summary: `Password reset completed for ${user.email}`,
  });

  return { message: 'Password has been reset successfully. Please sign in with your new password.' };
}

async function changePassword(userId, { currentPassword, newPassword }, req) {
  const user = await ErpUser.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const validCurrent = await user.comparePassword(currentPassword);
  if (!validCurrent) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from your current password');
  }

  user.passwordHash = await ErpUser.hashPassword(newPassword);
  user.passwordChangedAt = new Date();
  user.mustChangePassword = false;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  await RefreshToken.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: 'password_change' } }
  );

  await recordErpAudit({
    req,
    actor: user,
    schoolId: user.schoolId || null,
    action: 'PASSWORD_CHANGE',
    resourceType: 'ErpUser',
    resourceId: user._id,
    summary: `Password changed by ${user.email}`,
  });

  return { message: 'Password changed successfully. Please sign in again.' };
}

module.exports = {
  sanitizeUser,
  revokeAllUserSessions,
  login,
  refreshSession,
  logout,
  logoutAll,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  changePassword,
};
