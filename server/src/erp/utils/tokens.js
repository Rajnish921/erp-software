const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');

const REFRESH_COOKIE_NAME = env.erp.refreshCookieName;

function signErpAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      schoolId: user.schoolId ? String(user.schoolId) : null,
      tokenVersion: user.tokenVersion || 0,
      typ: 'erp_access',
    },
    env.erp.jwtAccessSecret,
    { expiresIn: env.erp.accessTokenExpiresIn }
  );
}

function verifyErpAccessToken(token) {
  const decoded = jwt.verify(token, env.erp.jwtAccessSecret);
  if (decoded.typ !== 'erp_access') {
    const err = new Error('Invalid token type');
    err.name = 'JsonWebTokenError';
    throw err;
  }
  return decoded;
}

function generateOpaqueToken(bytes = 48) {
  return crypto.randomBytes(bytes).toString('base64url');
}

function generateFamilyId() {
  return crypto.randomUUID();
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

function getRefreshTokenExpiryDate() {
  return new Date(Date.now() + env.erp.refreshTokenTtlDays * 24 * 60 * 60 * 1000);
}

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.erp.cookieSecure,
    sameSite: env.erp.cookieSameSite,
    path: '/api/v1/erp/auth',
    maxAge: env.erp.refreshTokenTtlDays * 24 * 60 * 60 * 1000,
  };
}

function setRefreshCookie(res, rawRefreshToken) {
  res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, getRefreshCookieOptions());
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.erp.cookieSecure,
    sameSite: env.erp.cookieSameSite,
    path: '/api/v1/erp/auth',
  });
}

module.exports = {
  REFRESH_COOKIE_NAME,
  signErpAccessToken,
  verifyErpAccessToken,
  generateOpaqueToken,
  generateFamilyId,
  hashToken,
  getRefreshTokenExpiryDate,
  setRefreshCookie,
  clearRefreshCookie,
};
