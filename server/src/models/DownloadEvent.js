const mongoose = require('mongoose');

const downloadEventSchema = new mongoose.Schema(
  {
    releaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'SoftwareRelease' },
    platform: { type: String, required: true, enum: ['windows', 'android', 'ios', 'web'] },
    version: { type: String, required: true },
    status: { type: String, enum: ['initiated', 'completed', 'failed', 'blocked'], default: 'initiated' },
    userAgentFamily: { type: String, default: 'unknown' },
    referrer: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'DownloadEvents' }
);

downloadEventSchema.index({ platform: 1, timestamp: -1 });

module.exports = mongoose.model('DownloadEvent', downloadEventSchema);
