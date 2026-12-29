const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

const jwtSecret = process.env.JWT_SECRET || (isProduction ? '' : 'dev_only_fallback_secret_change_in_production');
const erpAccessSecret =
  process.env.ERP_JWT_ACCESS_SECRET ||
  (isProduction ? '' : `${jwtSecret}_erp_access_dev`);
const erpRefreshSecret =
  process.env.ERP_JWT_REFRESH_SECRET ||
  (isProduction ? '' : `${jwtSecret}_erp_refresh_dev`);

if (isProduction) {
  if (!jwtSecret || jwtSecret.length < 32 || jwtSecret === 'dev_only_fallback_secret_change_in_production') {
    throw new Error('[Config] JWT_SECRET must be set to a strong random string (min 32 chars) in production.');
  }
  if (!erpAccessSecret || erpAccessSecret.length < 32) {
    throw new Error('[Config] ERP_JWT_ACCESS_SECRET must be set (min 32 chars) in production.');
  }
  if (!erpRefreshSecret || erpRefreshSecret.length < 32) {
    throw new Error('[Config] ERP_JWT_REFRESH_SECRET must be set (min 32 chars) in production.');
  }
}

const env = {
  nodeEnv,
  port: parseInt(process.env.PORT || '5000', 10),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  siteUrl: process.env.SITE_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/idigicampus',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  erp: {
    jwtAccessSecret: erpAccessSecret,
    jwtRefreshSecret: erpRefreshSecret,
    accessTokenExpiresIn: process.env.ERP_ACCESS_TOKEN_EXPIRES_IN || '15m',
    refreshTokenTtlDays: parseInt(process.env.ERP_REFRESH_TOKEN_TTL_DAYS || '7', 10),
    passwordResetTtlMinutes: parseInt(process.env.ERP_PASSWORD_RESET_TTL_MINUTES || '30', 10),
    maxLoginAttempts: parseInt(process.env.ERP_MAX_LOGIN_ATTEMPTS || '5', 10),
    lockoutMinutes: parseInt(process.env.ERP_LOCKOUT_MINUTES || '15', 10),
    cookieSecure: process.env.ERP_COOKIE_SECURE
      ? process.env.ERP_COOKIE_SECURE === 'true'
      : isProduction,
    cookieSameSite: process.env.ERP_COOKIE_SAME_SITE || (isProduction ? 'strict' : 'lax'),
    refreshCookieName: process.env.ERP_REFRESH_COOKIE_NAME || 'idc_erp_refresh',
    seedSuperAdminEmail: process.env.ERP_SEED_SUPER_ADMIN_EMAIL || 'superadmin@idigicampus.example',
    seedSuperAdminPassword: process.env.ERP_SEED_SUPER_ADMIN_PASSWORD || 'SuperAdmin@12345!',
    seedSuperAdminName: process.env.ERP_SEED_SUPER_ADMIN_NAME || 'ERP Super Admin',
  },
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@idigicampus.example',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@12345!',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'iDigiCampus <no-reply@idigicampus.example>',
    adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
  },
  storage: {
    provider: process.env.STORAGE_PROVIDER || 'local',
    uploadDir: path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads'),
    maxInstallerSizeBytes: parseInt(process.env.MAX_INSTALLER_SIZE_MB || '250', 10) * 1024 * 1024,
    maxMediaSizeBytes: parseInt(process.env.MAX_MEDIA_SIZE_MB || '10', 10) * 1024 * 1024,
    s3: {
      endpoint: process.env.S3_ENDPOINT || '',
      bucket: process.env.S3_BUCKET || '',
      region: process.env.S3_REGION || '',
      accessKey: process.env.S3_ACCESS_KEY || '',
      secretKey: process.env.S3_SECRET_KEY || '',
    },
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
      apiKey: process.env.CLOUDINARY_API_KEY || '',
      apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },
  analytics: {
    gaMeasurementId: process.env.GA_MEASUREMENT_ID || '',
    gscVerificationCode: process.env.GSC_VERIFICATION_CODE || '',
  },
};

module.exports = env;
