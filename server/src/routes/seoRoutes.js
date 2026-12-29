const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { generateSitemapXml, generateRobotsTxt } = require('../services/seoService');

const router = express.Router();

router.get(
  '/sitemap.xml',
  asyncHandler(async (req, res) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const xml = await generateSitemapXml(process.env.SITE_URL || baseUrl);
    res.header('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  })
);

router.get('/robots.txt', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const txt = generateRobotsTxt(process.env.SITE_URL || baseUrl);
  res.header('Content-Type', 'text/plain; charset=utf-8');
  res.send(txt);
});

module.exports = router;
