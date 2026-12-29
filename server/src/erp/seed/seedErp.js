const env = require('../../config/env');
const { connectDB, disconnectDB } = require('../../config/db');
const ErpUser = require('../models/User');
const SystemSetting = require('../models/SystemSetting');
const { ERP_ROLES } = require('../constants/roles');

async function ensureErpSeeded() {
  await SystemSetting.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { upsert: true, new: true }
  );

  const email = env.erp.seedSuperAdminEmail.toLowerCase();
  const existing = await ErpUser.findOne({ email });
  if (!existing) {
    const passwordHash = await ErpUser.hashPassword(env.erp.seedSuperAdminPassword);
    await ErpUser.create({
      name: env.erp.seedSuperAdminName,
      email,
      passwordHash,
      role: ERP_ROLES.SUPER_ADMIN,
      schoolId: null,
      status: 'active',
    });
    console.log(`[ERP Seed] Created default SUPER_ADMIN (${email})`);
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await ensureErpSeeded();
      console.log('[ERP Seed] Seeding complete.');
    } catch (err) {
      console.error('[ERP Seed] Error:', err);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}

module.exports = { ensureErpSeeded };
