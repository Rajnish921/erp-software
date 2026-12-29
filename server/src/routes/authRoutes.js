const express = require('express');
const authController = require('../controllers/authController');
const { authenticateAdmin } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { loginSchema } = require('../validators/schemas');

const router = express.Router();

router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.get('/me', authenticateAdmin, authController.getProfile);
router.post('/change-password', authenticateAdmin, authController.changePassword);

module.exports = router;
