const asyncHandler = require('../../utils/asyncHandler');
const authService = require('../services/authService');
const {
  REFRESH_COOKIE_NAME,
  setRefreshCookie,
  clearRefreshCookie,
} = require('../utils/tokens');

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, req);
  setRefreshCookie(res, result.rawRefreshToken);

  res.json({
    success: true,
    accessToken: result.accessToken,
    expiresIn: result.expiresIn,
    user: result.user,
  });
});

const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken || '';
  const result = await authService.refreshSession(rawToken, req);
  setRefreshCookie(res, result.rawRefreshToken);

  res.json({
    success: true,
    accessToken: result.accessToken,
    expiresIn: result.expiresIn,
    user: result.user,
  });
});

const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken || '';
  await authService.logout(rawToken, req);
  clearRefreshCookie(res);

  res.json({ success: true, message: 'Logged out successfully' });
});

const logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutAll(req.erpUser, req);
  clearRefreshCookie(res);

  res.json({ success: true, message: 'All sessions have been revoked' });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.erpUser);
  res.json({ success: true, user });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email, req);
  res.json({ success: true, message: result.message });
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body, req);
  clearRefreshCookie(res);
  res.json({ success: true, message: result.message });
});

const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(req.erpUser._id, req.body, req);
  clearRefreshCookie(res);
  res.json({ success: true, message: result.message });
});

module.exports = {
  login,
  refresh,
  logout,
  logoutAll,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};
