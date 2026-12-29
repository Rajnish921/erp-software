const PageView = require('../models/PageView');

async function pruneOldPageViews(daysToKeep = 180) {
  const cutoff = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);
  const res = await PageView.deleteMany({ createdAt: { $lt: cutoff } });
  return res.deletedCount || 0;
}

module.exports = { pruneOldPageViews };
