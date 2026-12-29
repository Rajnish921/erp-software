const express = require('express');
const downloadController = require('../controllers/downloadController');

const router = express.Router();

router.get('/releases', downloadController.getPublicReleases);
router.get('/releases/:id/file', downloadController.downloadReleaseFile);

module.exports = router;
