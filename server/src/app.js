const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const env = require('./config/env');
const apiV1Routes = require('./routes');
const seoRoutes = require('./routes/seoRoutes');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { ensureUploadDirs } = require('./services/storageService');

ensureUploadDirs();

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
app.use(
  cors({
    origin: env.nodeEnv === 'production' ? env.clientUrl : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// Serve uploaded public media assets only (installers are served via verified download endpoint)
app.use('/uploads/media', express.static(path.join(env.storage.uploadDir, 'media'), { maxAge: '7d' }));

// Dynamic SEO routes (/sitemap.xml and /robots.txt)
app.use('/', seoRoutes);

// Versioned REST API
app.use('/api/v1', apiLimiter, apiV1Routes);

// Production SSR / Pre-rendered Client Serving
const clientDistDir = path.resolve(__dirname, '../../..', 'client/dist/client');
const serverBundlePath = path.resolve(__dirname, '../../..', 'client/dist/server/entry-server.js');

if (env.nodeEnv === 'production' && fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir, { index: false, maxAge: '7d' }));

  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }

    try {
      const cleanRoute = req.path === '/' ? '' : req.path.replace(/\/+$/, '');
      const prerenderedPath = path.join(clientDistDir, cleanRoute, 'index.html');
      if (fs.existsSync(prerenderedPath)) {
        return res.sendFile(prerenderedPath);
      }

      const templateHtml = fs.readFileSync(path.join(clientDistDir, 'index.html'), 'utf-8');
      if (fs.existsSync(serverBundlePath)) {
        const { render } = await import(pathToFileURL(serverBundlePath).href);
        const { html, headTags } = await render(req.originalUrl);
        const finalHtml = templateHtml
          .replace('<!--ssr-head-->', headTags || '')
          .replace('<!--ssr-outlet-->', html || '');
        return res.status(200).set({ 'Content-Type': 'text/html' }).send(finalHtml);
      }

      return res.sendFile(path.join(clientDistDir, 'index.html'));
    } catch (err) {
      return next(err);
    }
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
