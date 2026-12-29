const express = require('express');
const authController = require('../controllers/authController');
const { authenticateErp } = require('../middleware/erpAuth');
const { authLimiter } = require('../../middleware/rateLimiter');
const validate = require('../../middleware/validate');
const {
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require('../validators/authValidators');

const router = express.Router();

router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authLimiter, validate(refreshSchema), authController.refresh);
router.post('/logout', authController.logout);
router.post('/logout-all', authenticateErp, authController.logoutAll);
router.get('/me', authenticateErp, authController.getMe);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), authController.resetPassword);
router.post('/change-password', authenticateErp, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
