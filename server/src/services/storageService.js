const fs = require('fs');
const path = require('path');
const env = require('../config/env');

function ensureUploadDirs() {
  const dirs = [
    env.storage.uploadDir,
    path.join(env.storage.uploadDir, 'installers'),
    path.join(env.storage.uploadDir, 'media'),
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

function getStorageStatus() {
  return {
    provider: env.storage.provider,
    s3Configured: Boolean(env.storage.s3.bucket && env.storage.s3.accessKey && env.storage.s3.secretKey),
    cloudinaryConfigured: Boolean(env.storage.cloudinary.cloudName && env.storage.cloudinary.apiKey),
  };
}

function resolveInstallerPath(storedFileName) {
  if (!storedFileName) return null;
  const safeBase = path.basename(storedFileName);
  const fullPath = path.join(env.storage.uploadDir, 'installers', safeBase);
  return fs.existsSync(fullPath) ? fullPath : null;
}

function deleteLocalFile(folder, storedFileName) {
  if (!storedFileName) return;
  const safeBase = path.basename(storedFileName);
  const target = path.join(env.storage.uploadDir, folder, safeBase);
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

module.exports = {
  ensureUploadDirs,
  getStorageStatus,
  resolveInstallerPath,
  deleteLocalFile,
};
