const School = require('../models/School');
const Subscription = require('../models/Subscription');
const ErpUser = require('../models/User');
const SystemSetting = require('../models/SystemSetting');
const ErpAuditLog = require('../models/ErpAuditLog');
const SupportTicket = require('../../models/SupportTicket');
const ApiError = require('../../utils/ApiError');
const { ERP_ROLES } = require('../constants/roles');
const { ensureValidObjectId } = require('../utils/objectId');
const {
  parsePagination,
  parseSort,
  buildSearchFilter,
  formatPaginatedResponse,
} = require('../utils/queryBuilder');
const { recordErpAudit } = require('../middleware/erpAudit');
const { revokeAllUserSessions } = require('./authService');

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function getDashboard() {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [
    totalSchools,
    schoolsByStatusAgg,
    usersByRoleAgg,
    subscriptionsByStatusAgg,
    expiringSubscriptions,
    activeRevenueAgg,
    openSupportTickets,
    recentAuditLogs,
    recentSchools,
  ] = await Promise.all([
    School.countDocuments(),
    School.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ErpUser.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Subscription.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Subscription.find({ status: { $in: ['active', 'trial'] }, endDate: { $gte: now, $lte: in30Days } })
      .populate('schoolId', 'name code')
      .sort({ endDate: 1 })
      .limit(10)
      .lean(),
    Subscription.aggregate([
      { $match: { status: { $in: ['active', 'past_due'] } } },
      { $group: { _id: '$currency', totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    SupportTicket.countDocuments({ status: { $in: ['open', 'in_progress'] } }),
    ErpAuditLog.find().sort({ createdAt: -1 }).limit(15).lean(),
    School.find().sort({ createdAt: -1 }).limit(5).select('name code status email createdAt').lean(),
  ]);

  const toMap = (agg) => agg.reduce((acc, row) => ({ ...acc, [row._id]: row.count }), {});

  return {
    schools: {
      total: totalSchools,
      byStatus: toMap(schoolsByStatusAgg),
    },
    users: {
      byRole: toMap(usersByRoleAgg),
    },
    subscriptions: {
      byStatus: toMap(subscriptionsByStatusAgg),
      expiringWithin30Days: expiringSubscriptions,
      revenueByCurrency: activeRevenueAgg,
    },
    support: {
      openTickets: openSupportTickets,
    },
    recentSchools,
    recentAuditLogs,
  };
}

// ---------- School Management ----------

async function listSchools(query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(query, ['name', 'code', 'status', 'createdAt'], { createdAt: -1 });

  const filter = {};
  if (query.status) filter.status = String(query.status);
  const search = buildSearchFilter(query.q, ['name', 'code', 'email', 'address.city']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    School.find(filter)
      .populate('activeSubscriptionId', 'planName planCode status endDate billingCycle')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    School.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

async function getSchoolById(schoolId) {
  const oid = ensureValidObjectId(schoolId, 'schoolId');
  const school = await School.findById(oid)
    .populate('activeSubscriptionId')
    .lean();
  if (!school) throw new ApiError(404, 'School not found');

  const [userCountsAgg, subscriptionHistory] = await Promise.all([
    ErpUser.aggregate([
      { $match: { schoolId: oid } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    Subscription.find({ schoolId: oid }).sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  const userCounts = userCountsAgg.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {});

  return { school, userCounts, subscriptionHistory };
}

async function createSchool(payload, req) {
  const { adminAccount, ...schoolInput } = payload;

  const code = schoolInput.code.toUpperCase();
  const slug = (schoolInput.slug || slugify(schoolInput.name) || slugify(code)).toLowerCase();

  const existingSchool = await School.findOne({ $or: [{ code }, { slug }] }).lean();
  if (existingSchool) {
    throw new ApiError(409, 'A school with that code or slug already exists');
  }

  if (adminAccount) {
    const existingUser = await ErpUser.findOne({ email: adminAccount.email.toLowerCase() }).lean();
    if (existingUser) {
      throw new ApiError(409, 'School admin email is already registered');
    }
  }

  const school = await School.create({
    ...schoolInput,
    code,
    slug,
    createdBy: req.erpUser._id,
  });

  let createdAdmin = null;
  if (adminAccount) {
    const passwordHash = await ErpUser.hashPassword(adminAccount.password);
    createdAdmin = await ErpUser.create({
      name: adminAccount.name,
      email: adminAccount.email.toLowerCase(),
      phone: adminAccount.phone || '',
      passwordHash,
      role: ERP_ROLES.SCHOOL_ADMIN,
      schoolId: school._id,
      status: 'active',
      mustChangePassword: true,
      createdBy: req.erpUser._id,
    });
  }

  await recordErpAudit({
    req,
    schoolId: school._id,
    action: 'CREATE',
    resourceType: 'School',
    resourceId: school._id,
    summary: `Created school ${school.name} (${school.code})${createdAdmin ? ` with admin ${createdAdmin.email}` : ''}`,
  });

  return {
    school,
    adminUser: createdAdmin
      ? {
          id: createdAdmin._id,
          name: createdAdmin.name,
          email: createdAdmin.email,
          role: createdAdmin.role,
          schoolId: createdAdmin.schoolId,
        }
      : null,
  };
}

async function updateSchool(schoolId, payload, req) {
  const oid = ensureValidObjectId(schoolId, 'schoolId');
  const school = await School.findById(oid);
  if (!school) throw new ApiError(404, 'School not found');

  const { address, limits, settings, ...topLevel } = payload;
  Object.assign(school, topLevel);
  if (address) Object.assign(school.address, address);
  if (limits) Object.assign(school.limits, limits);
  if (settings) Object.assign(school.settings, settings);

  await school.save();

  await recordErpAudit({
    req,
    schoolId: school._id,
    action: 'UPDATE',
    resourceType: 'School',
    resourceId: school._id,
    summary: `Updated school ${school.name} (${school.code})`,
  });

  return school;
}

async function updateSchoolStatus(schoolId, { status, reason }, req) {
  const oid = ensureValidObjectId(schoolId, 'schoolId');
  const school = await School.findById(oid);
  if (!school) throw new ApiError(404, 'School not found');

  const previousStatus = school.status;
  school.status = status;
  await school.save();

  await recordErpAudit({
    req,
    schoolId: school._id,
    action: 'STATUS_CHANGE',
    resourceType: 'School',
    resourceId: school._id,
    summary: `Changed school ${school.code} status from ${previousStatus} to ${status}`,
    metadata: { previousStatus, status, reason },
  });

  return school;
}

// ---------- Subscription Management ----------

async function listSubscriptions(query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(query, ['startDate', 'endDate', 'amount', 'status', 'createdAt'], { createdAt: -1 });

  const filter = {};
  if (query.status) filter.status = String(query.status);
  if (query.schoolId) filter.schoolId = ensureValidObjectId(query.schoolId, 'schoolId');
  if (query.expiringInDays) {
    const days = Math.max(parseInt(query.expiringInDays, 10) || 30, 1);
    filter.endDate = { $gte: new Date(), $lte: new Date(Date.now() + days * 24 * 60 * 60 * 1000) };
  }

  const [items, total] = await Promise.all([
    Subscription.find(filter)
      .populate('schoolId', 'name code status email')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Subscription.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

async function createSubscription(payload, req) {
  const schoolOid = ensureValidObjectId(payload.schoolId, 'schoolId');
  const school = await School.findById(schoolOid);
  if (!school) throw new ApiError(404, 'School not found');

  const startDate = new Date(payload.startDate);
  const endDate = new Date(payload.endDate);
  if (endDate <= startDate) {
    throw new ApiError(400, 'Subscription endDate must be after startDate');
  }

  const subscription = await Subscription.create({
    ...payload,
    schoolId: school._id,
    planCode: payload.planCode.toUpperCase(),
    startDate,
    endDate,
    trialEndsAt: payload.trialEndsAt ? new Date(payload.trialEndsAt) : null,
    createdBy: req.erpUser._id,
  });

  if (['active', 'trial'].includes(subscription.status)) {
    school.activeSubscriptionId = subscription._id;
    if (payload.limits) {
      Object.assign(school.limits, payload.limits);
    }
    await school.save();
  }

  await recordErpAudit({
    req,
    schoolId: school._id,
    action: 'SUBSCRIPTION_CHANGE',
    resourceType: 'ErpSubscription',
    resourceId: subscription._id,
    summary: `Assigned subscription ${subscription.planName} (${subscription.status}) to ${school.code}`,
  });

  return subscription;
}

async function updateSubscription(subscriptionId, payload, req) {
  const oid = ensureValidObjectId(subscriptionId, 'subscriptionId');
  const subscription = await Subscription.findById(oid);
  if (!subscription) throw new ApiError(404, 'Subscription not found');

  const { limits, ...rest } = payload;
  if (rest.startDate) rest.startDate = new Date(rest.startDate);
  if (rest.endDate) rest.endDate = new Date(rest.endDate);
  if (rest.trialEndsAt !== undefined) rest.trialEndsAt = rest.trialEndsAt ? new Date(rest.trialEndsAt) : null;
  if (rest.planCode) rest.planCode = rest.planCode.toUpperCase();

  Object.assign(subscription, rest);
  if (limits) Object.assign(subscription.limits, limits);

  if (subscription.endDate <= subscription.startDate) {
    throw new ApiError(400, 'Subscription endDate must be after startDate');
  }

  if (rest.status === 'cancelled' && !subscription.cancelledAt) {
    subscription.cancelledAt = new Date();
  }

  await subscription.save();

  if (['active', 'trial'].includes(subscription.status)) {
    const updateDoc = { activeSubscriptionId: subscription._id };
    if (limits) {
      updateDoc.limits = subscription.limits;
    }
    await School.findByIdAndUpdate(subscription.schoolId, { $set: updateDoc });
  }

  await recordErpAudit({
    req,
    schoolId: subscription.schoolId,
    action: 'SUBSCRIPTION_CHANGE',
    resourceType: 'ErpSubscription',
    resourceId: subscription._id,
    summary: `Updated subscription ${subscription.planCode} (${subscription.status})`,
  });

  return subscription;
}

// ---------- User Management ----------

async function listUsers(query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(query, ['name', 'email', 'role', 'status', 'createdAt', 'lastLoginAt'], { createdAt: -1 });

  const filter = {};
  if (query.role) filter.role = String(query.role);
  if (query.status) filter.status = String(query.status);
  if (query.schoolId) filter.schoolId = ensureValidObjectId(query.schoolId, 'schoolId');
  const search = buildSearchFilter(query.q, ['name', 'email', 'phone']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    ErpUser.find(filter)
      .populate('schoolId', 'name code status')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    ErpUser.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

async function createUser(payload, req) {
  const email = payload.email.toLowerCase();
  const exists = await ErpUser.findOne({ email }).lean();
  if (exists) throw new ApiError(409, 'A user with that email already exists');

  let schoolId = null;
  if (payload.role !== ERP_ROLES.SUPER_ADMIN) {
    schoolId = ensureValidObjectId(payload.schoolId, 'schoolId');
    const school = await School.findById(schoolId).lean();
    if (!school) throw new ApiError(404, 'Target school not found');
  }

  const passwordHash = await ErpUser.hashPassword(payload.password);
  const user = await ErpUser.create({
    name: payload.name,
    email,
    phone: payload.phone || '',
    passwordHash,
    role: payload.role,
    schoolId,
    status: payload.status || 'active',
    mustChangePassword: Boolean(payload.mustChangePassword),
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'ErpUser',
    resourceId: user._id,
    summary: `Created ERP user ${user.email} (${user.role})`,
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    schoolId: user.schoolId,
    status: user.status,
    mustChangePassword: user.mustChangePassword,
    createdAt: user.createdAt,
  };
}

async function updateUser(userId, payload, req) {
  const oid = ensureValidObjectId(userId, 'userId');
  const user = await ErpUser.findById(oid).select('+passwordHash');
  if (!user) throw new ApiError(404, 'User not found');

  if (payload.name !== undefined) user.name = payload.name;
  if (payload.phone !== undefined) user.phone = payload.phone;
  if (payload.mustChangePassword !== undefined) user.mustChangePassword = payload.mustChangePassword;

  let shouldRevokeSessions = false;
  if (payload.status !== undefined && payload.status !== user.status) {
    if (String(user._id) === String(req.erpUser._id) && payload.status !== 'active') {
      throw new ApiError(400, 'You cannot deactivate your own SUPER_ADMIN account');
    }
    user.status = payload.status;
    if (payload.status !== 'active') {
      shouldRevokeSessions = true;
    }
  }

  if (payload.password) {
    user.passwordHash = await ErpUser.hashPassword(payload.password);
    user.passwordChangedAt = new Date();
    shouldRevokeSessions = true;
  }

  await user.save();

  if (shouldRevokeSessions) {
    await revokeAllUserSessions(user._id, 'admin_update');
  }

  await recordErpAudit({
    req,
    schoolId: user.schoolId || null,
    action: 'UPDATE',
    resourceType: 'ErpUser',
    resourceId: user._id,
    summary: `Updated ERP user ${user.email}`,
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    schoolId: user.schoolId,
    status: user.status,
    mustChangePassword: user.mustChangePassword,
  };
}

// ---------- Platform & Audit Logs ----------

async function listAuditLogs(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.schoolId) filter.schoolId = ensureValidObjectId(query.schoolId, 'schoolId');
  if (query.action) filter.action = String(query.action);
  if (query.actorRole) filter.actorRole = String(query.actorRole);
  if (query.resourceType) filter.resourceType = String(query.resourceType);
  const search = buildSearchFilter(query.q, ['actorEmail', 'summary', 'resourceType']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    ErpAuditLog.find(filter)
      .populate('schoolId', 'name code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ErpAuditLog.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

// ---------- Support Management (reads existing SupportTicket collection) ----------

async function listSupportTickets(query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(query, ['createdAt', 'priority', 'status'], { createdAt: -1 });
  const filter = {};
  if (query.status) filter.status = String(query.status);
  if (query.priority) filter.priority = String(query.priority);
  if (query.category) filter.category = String(query.category);
  const search = buildSearchFilter(query.q, ['ticketNumber', 'subject', 'email', 'institutionName']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    SupportTicket.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    SupportTicket.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

async function updateSupportTicket(ticketId, payload, req) {
  const oid = ensureValidObjectId(ticketId, 'ticketId');
  const ticket = await SupportTicket.findByIdAndUpdate(
    oid,
    { $set: payload },
    { new: true, runValidators: true }
  );
  if (!ticket) throw new ApiError(404, 'Support ticket not found');

  await recordErpAudit({
    req,
    schoolId: null,
    action: 'UPDATE',
    resourceType: 'SupportTicket',
    resourceId: ticket._id,
    summary: `Updated support ticket ${ticket.ticketNumber} (${ticket.status})`,
  });

  return ticket;
}

// ---------- System Settings ----------

async function getSystemSettings() {
  const settings = await SystemSetting.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { new: true, upsert: true }
  ).lean();
  return settings;
}

async function updateSystemSettings(payload, req) {
  const settings = await SystemSetting.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { new: true, upsert: true }
  );

  const { defaultLimits, securityPolicy, featureFlags, paymentConfig, ...rest } = payload;
  Object.assign(settings, rest);
  if (defaultLimits) Object.assign(settings.defaultLimits, defaultLimits);
  if (securityPolicy) Object.assign(settings.securityPolicy, securityPolicy);
  if (featureFlags) Object.assign(settings.featureFlags, featureFlags);
  if (paymentConfig) Object.assign(settings.paymentConfig, paymentConfig);
  settings.updatedBy = req.erpUser._id;

  await settings.save();

  await recordErpAudit({
    req,
    schoolId: null,
    action: 'SETTINGS_UPDATE',
    resourceType: 'ErpSystemSetting',
    resourceId: settings._id,
    summary: `Updated platform system settings by ${req.erpUser.email}`,
  });

  return settings;
}

async function getPlatformOverview() {
  const [schoolCount, activeSchoolCount, userCount, activeSubCount, settings] = await Promise.all([
    School.countDocuments(),
    School.countDocuments({ status: 'active' }),
    ErpUser.countDocuments(),
    Subscription.countDocuments({ status: { $in: ['active', 'trial'] } }),
    getSystemSettings(),
  ]);

  return {
    platformName: settings.platformName,
    maintenanceMode: settings.maintenanceMode,
    uptimeSeconds: Math.floor(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    counts: {
      schools: schoolCount,
      activeSchools: activeSchoolCount,
      users: userCount,
      activeSubscriptions: activeSubCount,
    },
    featureFlags: settings.featureFlags,
  };
}

module.exports = {
  getDashboard,
  listSchools,
  getSchoolById,
  createSchool,
  updateSchool,
  updateSchoolStatus,
  listSubscriptions,
  createSubscription,
  updateSubscription,
  listUsers,
  createUser,
  updateUser,
  listAuditLogs,
  listSupportTickets,
  updateSupportTicket,
  getSystemSettings,
  updateSystemSettings,
  getPlatformOverview,
};
