const mongoose = require('mongoose');

const softwareReleaseSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      enum: ['windows', 'android', 'ios', 'web'],
    },
    version: { type: String, required: true, trim: true },
    releaseName: { type: String, required: true, trim: true },
    releaseNotes: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    storedFileName: { type: String, default: '' },
    originalFileName: { type: String, default: '' },
    fileSize: { type: String, default: '' },
    fileSizeBytes: { type: Number, default: 0 },
    checksum: { type: String, default: '' },
    minimumRequirements: { type: String, default: '' },
    supportedOsVersions: { type: String, default: '' },
    distributionType: {
      type: String,
      enum: ['installer', 'store_link', 'apk', 'web_portal'],
      default: 'installer',
    },
    releaseDate: { type: Date, default: Date.now },
    isVerified: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    isLatest: { type: Boolean, default: false },
    downloadCount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'SoftwareReleases' }
);

softwareReleaseSchema.index({ platform: 1, isPublished: 1, isLatest: 1, releaseDate: -1 });

module.exports = mongoose.model('SoftwareRelease', softwareReleaseSchema);
