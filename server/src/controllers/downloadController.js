const SoftwareRelease = require('../models/SoftwareRelease');
const DownloadEvent = require('../models/DownloadEvent');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { computeFileSha256, formatBytes } = require('../utils/checksum');
const { resolveInstallerPath, deleteLocalFile } = require('../services/storageService');
const { recordAudit } = require('../services/auditService');

function detectUserAgentFamily(ua = '') {
  const lower = ua.toLowerCase();
  if (lower.includes('windows')) return 'Windows';
  if (lower.includes('android')) return 'Android';
  if (lower.includes('iphone') || lower.includes('ipad') || lower.includes('ios')) return 'iOS';
  if (lower.includes('mac os')) return 'macOS';
  if (lower.includes('linux')) return 'Linux';
  return 'Other';
}

const getPublicReleases = asyncHandler(async (_req, res) => {
  const published = await SoftwareRelease.find({ isPublished: true, isVerified: true })
    .sort({ isLatest: -1, releaseDate: -1 })
    .lean();

  const latestByPlatform = {
    windows: null,
    android: null,
    ios: null,
    web: null,
  };

  for (const rel of published) {
    if (!latestByPlatform[rel.platform]) {
      latestByPlatform[rel.platform] = rel;
    }
  }

  res.json({
    success: true,
    data: {
      latestByPlatform,
      history: published.map((r) => ({
        _id: r._id,
        platform: r.platform,
        version: r.version,
        releaseName: r.releaseName,
        releaseNotes: r.releaseNotes,
        fileSize: r.fileSize,
        checksum: r.checksum,
        minimumRequirements: r.minimumRequirements,
        supportedOsVersions: r.supportedOsVersions,
        distributionType: r.distributionType,
        releaseDate: r.releaseDate,
        isLatest: r.isLatest,
        downloadCount: r.downloadCount,
        hasDirectFile: Boolean(r.storedFileName),
        hasExternalUrl: Boolean(r.fileUrl),
      })),
    },
  });
});

const downloadReleaseFile = asyncHandler(async (req, res) => {
  const release = await SoftwareRelease.findById(req.params.id);
  if (!release || !release.isPublished || !release.isVerified) {
    await DownloadEvent.create({
      releaseId: release?._id || null,
      platform: release?.platform || 'windows',
      version: release?.version || 'unknown',
      status: 'blocked',
      userAgentFamily: detectUserAgentFamily(req.headers['user-agent']),
      referrer: req.headers.referer || '',
    });
    throw new ApiError(404, 'Verified software release is not available for download');
  }

  const userAgentFamily = detectUserAgentFamily(req.headers['user-agent']);

  if (release.storedFileName) {
    const filePath = resolveInstallerPath(release.storedFileName);
    if (!filePath) {
      throw new ApiError(404, 'Installer package file could not be located on storage');
    }

    release.downloadCount += 1;
    await release.save();

    await DownloadEvent.create({
      releaseId: release._id,
      platform: release.platform,
      version: release.version,
      status: 'completed',
      userAgentFamily,
      referrer: req.headers.referer || '',
    });

    const downloadName = release.originalFileName || `iDigiCampus-${release.platform}-${release.version}`;
    return res.download(filePath, downloadName);
  }

  if (release.fileUrl) {
    release.downloadCount += 1;
    await release.save();

    await DownloadEvent.create({
      releaseId: release._id,
      platform: release.platform,
      version: release.version,
      status: 'initiated',
      userAgentFamily,
      referrer: req.headers.referer || '',
    });

    return res.json({
      success: true,
      redirectUrl: release.fileUrl,
      checksum: release.checksum,
      version: release.version,
    });
  }

  throw new ApiError(404, 'No verified package or store link attached to this release');
});

const adminListReleases = asyncHandler(async (_req, res) => {
  const [releases, recentEvents] = await Promise.all([
    SoftwareRelease.find().sort({ platform: 1, releaseDate: -1 }).lean(),
    DownloadEvent.find().sort({ timestamp: -1 }).limit(50).lean(),
  ]);
  res.json({ success: true, data: { releases, recentEvents } });
});

const adminCreateRelease = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (req.file) {
    payload.storedFileName = req.file.filename;
    payload.originalFileName = req.file.originalname;
    payload.fileSizeBytes = req.file.size;
    payload.fileSize = payload.fileSize || formatBytes(req.file.size);
    payload.checksum = await computeFileSha256(req.file.path);
  }

  if (!payload.storedFileName && !payload.fileUrl) {
    throw new ApiError(400, 'Either upload an installer file or provide an official verified store/download URL');
  }

  if (payload.isPublished && !payload.isVerified) {
    throw new ApiError(400, 'A release must be marked as verified before publishing');
  }

  if (payload.isLatest) {
    await SoftwareRelease.updateMany({ platform: payload.platform }, { $set: { isLatest: false } });
  }

  const release = await SoftwareRelease.create(payload);

  await recordAudit({
    req,
    action: 'CREATE',
    resourceType: 'SoftwareRelease',
    resourceId: release._id,
    summary: `Created ${release.platform} release v${release.version} (${release.releaseName})`,
  });

  res.status(201).json({ success: true, data: release });
});

const adminUpdateRelease = asyncHandler(async (req, res) => {
  const release = await SoftwareRelease.findById(req.params.id);
  if (!release) {
    throw new ApiError(404, 'Software release not found');
  }

  const updates = { ...req.body };
  if (req.file) {
    if (release.storedFileName) {
      deleteLocalFile('installers', release.storedFileName);
    }
    updates.storedFileName = req.file.filename;
    updates.originalFileName = req.file.originalname;
    updates.fileSizeBytes = req.file.size;
    updates.fileSize = updates.fileSize || formatBytes(req.file.size);
    updates.checksum = await computeFileSha256(req.file.path);
  }

  const nextVerified = updates.isVerified !== undefined ? updates.isVerified : release.isVerified;
  const nextPublished = updates.isPublished !== undefined ? updates.isPublished : release.isPublished;
  if (nextPublished && !nextVerified) {
    throw new ApiError(400, 'Release must be verified before it can be published');
  }

  const targetPlatform = updates.platform || release.platform;
  if (updates.isLatest) {
    await SoftwareRelease.updateMany({ platform: targetPlatform, _id: { $ne: release._id } }, { $set: { isLatest: false } });
  }

  Object.assign(release, updates);
  await release.save();

  await recordAudit({
    req,
    action: 'UPDATE',
    resourceType: 'SoftwareRelease',
    resourceId: release._id,
    summary: `Updated ${release.platform} release v${release.version}`,
  });

  res.json({ success: true, data: release });
});

const adminDeleteRelease = asyncHandler(async (req, res) => {
  const release = await SoftwareRelease.findById(req.params.id);
  if (!release) {
    throw new ApiError(404, 'Software release not found');
  }

  if (release.storedFileName) {
    deleteLocalFile('installers', release.storedFileName);
  }

  await release.deleteOne();

  await recordAudit({
    req,
    action: 'DELETE',
    resourceType: 'SoftwareRelease',
    resourceId: req.params.id,
    summary: `Deleted ${release.platform} release v${release.version}`,
  });

  res.json({ success: true, message: 'Software release deleted' });
});

module.exports = {
  getPublicReleases,
  downloadReleaseFile,
  adminListReleases,
  adminCreateRelease,
  adminUpdateRelease,
  adminDeleteRelease,
};
