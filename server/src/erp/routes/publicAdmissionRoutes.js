const express = require('express');
const admissionController = require('../controllers/admissionController');
const { formLimiter } = require('../../middleware/rateLimiter');
const validate = require('../../middleware/validate');
const { publicAdmissionSchema } = require('../validators/peopleValidators');

const router = express.Router();

router.post(
  '/admissions/:schoolCode',
  formLimiter,
  validate(publicAdmissionSchema),
  admissionController.createPublic
);

module.exports = router;
