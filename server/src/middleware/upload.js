const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { ensureUploadDirs } = require('../services/storageService');

ensureUploadDirs();

const INSTALLER_EXTENSIONS = new Set(['.exe', '.msi', '.apk', '.zip']);
const MEDIA_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg', '.pdf']);

function createDiskStorage(subDir) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureUploadDirs();
      cb(null, path.join(env.storage.uploadDir, subDir));
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 48);
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      cb(null, `${base}-${unique}${ext}`);
    },
  });
}

const uploadInstaller = multer({
  storage: createDiskStorage('installers'),
  limits: { fileSize: env.storage.maxInstallerSizeBytes },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!INSTALLER_EXTENSIONS.has(ext)) {
      return cb(new ApiError(400, `Unsupported installer file type (${ext}). Allowed: .exe, .msi, .apk, .zip`));
    }
    return cb(null, true);
  },
});

const uploadMedia = multer({
  storage: createDiskStorage('media'),
  limits: { fileSize: env.storage.maxMediaSizeBytes },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!MEDIA_EXTENSIONS.has(ext)) {
      return cb(new ApiError(400, `Unsupported media file type (${ext}). Allowed: png, jpg, webp, avif, svg, pdf`));
    }
    return cb(null, true);
  },
});

module.exports = { uploadInstaller, uploadMedia };
