const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');

const ERP_UPLOAD_ROOT = path.join(env.storage.uploadDir, 'erp');

// Strictly NO .svg or executable files for private ERP uploads
const PHOTO_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const PHOTO_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const DOC_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.pdf']);
const DOC_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_DOC_BYTES = 10 * 1024 * 1024;

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function getTenantCategoryDir(schoolId, category) {
  const safeSchool = String(schoolId).replace(/[^a-fA-F0-9]/g, '');
  const safeCategory = String(category).replace(/[^a-z_-]/g, '');
  if (!safeSchool || !safeCategory) {
    throw new ApiError(400, 'Invalid storage tenant or category');
  }
  const full = path.join(ERP_UPLOAD_ROOT, safeSchool, safeCategory);
  ensureDir(full);
  return full;
}

function createTenantStorage(category) {
  return multer.diskStorage({
    destination: (req, _file, cb) => {
      try {
        if (!req.tenantId) {
          return cb(new ApiError(400, 'Tenant context is required for file upload'));
        }
        return cb(null, getTenantCategoryDir(req.tenantId, category));
      } catch (err) {
        return cb(err);
      }
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const unique = `${Date.now()}-${crypto.randomBytes(10).toString('hex')}`;
      cb(null, `${category}-${unique}${ext}`);
    },
  });
}

function createPhotoUploader(category) {
  return multer({
    storage: createTenantStorage(category),
    limits: { fileSize: MAX_PHOTO_BYTES },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!PHOTO_EXTENSIONS.has(ext) || !PHOTO_MIME_TYPES.has(file.mimetype)) {
        return cb(new ApiError(400, 'Only PNG, JPG, JPEG, and WEBP image files are allowed'));
      }
      return cb(null, true);
    },
  });
}

function createDocumentUploader(category) {
  return multer({
    storage: createTenantStorage(category),
    limits: { fileSize: MAX_DOC_BYTES },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!DOC_EXTENSIONS.has(ext) || !DOC_MIME_TYPES.has(file.mimetype)) {
        return cb(new ApiError(400, 'Only PDF, PNG, JPG, JPEG, and WEBP files are allowed'));
      }
      return cb(null, true);
    },
  });
}

function resolveTenantFilePath(schoolId, category, storedFileName) {
  if (!schoolId || !category || !storedFileName) return null;
  const safeBase = path.basename(String(storedFileName));
  const dir = path.resolve(getTenantCategoryDir(schoolId, category));
  const resolved = path.resolve(dir, safeBase);
  if (!resolved.startsWith(dir + path.sep)) return null;
  return fs.existsSync(resolved) ? resolved : null;
}

function deleteTenantFile(schoolId, category, storedFileName) {
  const fullPath = resolveTenantFilePath(schoolId, category, storedFileName);
  if (fullPath && fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

function cleanupUploadedFile(file) {
  if (file?.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch (_err) {
      // Ignore cleanup errors
    }
  }
}

module.exports = {
  uploadTeacherPhoto: createPhotoUploader('teacher-photos'),
  uploadStudentPhoto: createPhotoUploader('student-photos'),
  uploadAdmissionDocument: createDocumentUploader('admission-docs'),
  resolveTenantFilePath,
  deleteTenantFile,
  cleanupUploadedFile,
};
