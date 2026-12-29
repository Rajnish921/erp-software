const crypto = require('crypto');
const LeaveRequest = require('../models/LeaveRequest');
const Announcement = require('../models/Announcement');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const ErpClass = require('../models/Class');
const SupportTicket = require('../../models/SupportTicket');
const ApiError = require('../../utils/ApiError');
const { ERP_ROLES } = require('../constants/roles');
const { ensureValidObjectId } = require('../utils/objectId');
const { parsePagination, buildSearchFilter, formatPaginatedResponse } = require('../utils/queryBuilder');
const { recordErpAudit } = require('../middleware/erpAudit');

function calculateInclusiveDays(startDate, endDate) {
  const start = Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate());
  const end = Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate());
  return Math.floor((end - start) / (24 * 60 * 60 * 1000)) + 1;
}

// ---------- Leave Management ----------

async function createStudentLeaveRequest(schoolId, user, payload, req) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  if (!student) throw new ApiError(404, 'Student profile is not linked to this account yet');

  const startDate = new Date(payload.startDate);
  const endDate = new Date(payload.endDate);
  if (endDate < startDate) throw new ApiError(400, 'endDate cannot be earlier than startDate');

  const leave = await LeaveRequest.create({
    schoolId,
    applicantType: 'STUDENT',
    applicantUserId: user._id,
    studentId: student._id,
    classId: student.classId || null,
    sectionId: student.sectionId || null,
    leaveType: payload.leaveType,
    startDate,
    endDate,
    totalDays: calculateInclusiveDays(startDate, endDate),
    reason: payload.reason,
    status: 'pending',
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'LeaveRequest',
    resourceId: leave._id,
    summary: `Student ${student.admissionNumber} submitted leave request (${leave.totalDays} day(s))`,
  });
  return leave;
}

async function createTeacherLeaveRequest(schoolId, user, payload, req) {
  const teacher = await Teacher.findOne({ schoolId, userId: user._id }).lean();
  if (!teacher) throw new ApiError(404, 'Teacher profile is not linked to this account yet');

  const startDate = new Date(payload.startDate);
  const endDate = new Date(payload.endDate);
  if (endDate < startDate) throw new ApiError(400, 'endDate cannot be earlier than startDate');

  const leave = await LeaveRequest.create({
    schoolId,
    applicantType: 'TEACHER',
    applicantUserId: user._id,
    teacherId: teacher._id,
    leaveType: payload.leaveType,
    startDate,
    endDate,
    totalDays: calculateInclusiveDays(startDate, endDate),
    reason: payload.reason,
    status: 'pending',
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'LeaveRequest',
    resourceId: leave._id,
    summary: `Teacher ${teacher.employeeCode} submitted leave request (${leave.totalDays} day(s))`,
  });
  return leave;
}

async function listLeaveRequests(schoolId, query = {}, forcedFilter = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId, ...forcedFilter };
  if (query.status) filter.status = String(query.status);
  if (query.applicantType && !forcedFilter.applicantType) {
    filter.applicantType = String(query.applicantType).toUpperCase();
  }
  if (query.leaveType) filter.leaveType = String(query.leaveType);

  const [items, total] = await Promise.all([
    LeaveRequest.find(filter)
      .populate('studentId', 'fullName admissionNumber className sectionName')
      .populate('teacherId', 'fullName employeeCode designation')
      .populate('reviewedBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    LeaveRequest.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function reviewLeaveRequest(schoolId, leaveId, reviewerUser, payload, req) {
  const oid = ensureValidObjectId(leaveId, 'leaveId');
  const leave = await LeaveRequest.findOne({ _id: oid, schoolId });
  if (!leave) throw new ApiError(404, 'Leave request not found in this school');

  if (leave.status !== 'pending') {
    throw new ApiError(400, `Cannot review a leave request that is already ${leave.status}`);
  }

  // Teachers can ONLY approve/reject STUDENT leave requests (never TEACHER leave requests)
  if (reviewerUser.role === ERP_ROLES.TEACHER && leave.applicantType !== 'STUDENT') {
    throw new ApiError(403, 'Teachers can only approve or reject student leave requests');
  }

  leave.status = payload.status;
  leave.reviewedBy = reviewerUser._id;
  leave.reviewedAt = new Date();
  leave.reviewRemarks = payload.reviewRemarks || '';
  await leave.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'STATUS_CHANGE',
    resourceType: 'LeaveRequest',
    resourceId: leave._id,
    summary: `Leave request ${leave.status} by ${reviewerUser.email} (${reviewerUser.role})`,
  });
  return leave;
}

async function cancelOwnLeaveRequest(schoolId, leaveId, user, req) {
  const oid = ensureValidObjectId(leaveId, 'leaveId');
  const leave = await LeaveRequest.findOne({ _id: oid, schoolId, applicantUserId: user._id });
  if (!leave) throw new ApiError(404, 'Leave request not found');
  if (leave.status !== 'pending') {
    throw new ApiError(400, 'Only pending leave requests can be cancelled');
  }

  leave.status = 'cancelled';
  await leave.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'STATUS_CHANGE',
    resourceType: 'LeaveRequest',
    resourceId: leave._id,
    summary: `Cancelled own leave request`,
  });
  return leave;
}

// ---------- Announcements ----------

async function listAnnouncements(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId };
  if (query.audience) filter.audience = String(query.audience);
  if (query.priority) filter.priority = String(query.priority);
  if (query.isPublished !== undefined) filter.isPublished = query.isPublished === 'true';
  const search = buildSearchFilter(query.q, ['title', 'content']);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Announcement.find(filter)
      .populate('createdBy', 'name role')
      .populate('targetClassIds', 'name code')
      .sort({ publishAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Announcement.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function listAnnouncementsForTeacher(schoolId, query) {
  const now = new Date();
  const { page, limit, skip } = parsePagination(query);
  const filter = {
    schoolId,
    isPublished: true,
    audience: { $in: ['all', 'teachers'] },
    publishAt: { $lte: now },
    $or: [{ expiresAt: null }, { expiresAt: { $gte: now } }],
  };
  const [items, total] = await Promise.all([
    Announcement.find(filter).sort({ publishAt: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Announcement.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function listAnnouncementsForStudent(schoolId, user, query) {
  const student = await Student.findOne({ schoolId, userId: user._id }).lean();
  const now = new Date();
  const { page, limit, skip } = parsePagination(query);

  const audienceOr = [{ audience: 'all' }, { audience: 'students' }];
  if (student?.classId) {
    audienceOr.push({
      audience: 'class',
      targetClassIds: student.classId,
    });
  }

  const filter = {
    schoolId,
    isPublished: true,
    publishAt: { $lte: now },
    $and: [
      { $or: audienceOr },
      { $or: [{ expiresAt: null }, { expiresAt: { $gte: now } }] },
    ],
  };

  const [items, total] = await Promise.all([
    Announcement.find(filter).sort({ publishAt: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Announcement.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

async function createAnnouncement(schoolId, payload, req) {
  if (payload.targetClassIds?.length) {
    const found = await ErpClass.find({ _id: { $in: payload.targetClassIds }, schoolId }).select('_id').lean();
    if (found.length !== new Set(payload.targetClassIds).size) {
      throw new ApiError(400, 'One or more targetClassIds do not belong to this school');
    }
  }

  const announcement = await Announcement.create({
    ...payload,
    schoolId,
    publishAt: payload.publishAt ? new Date(payload.publishAt) : new Date(),
    expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
    createdBy: req.erpUser._id,
  });

  await recordErpAudit({
    req,
    schoolId,
    action: 'CREATE',
    resourceType: 'Announcement',
    resourceId: announcement._id,
    summary: `Published announcement "${announcement.title}" (${announcement.audience})`,
  });
  return announcement;
}

async function updateAnnouncement(schoolId, announcementId, payload, req) {
  const oid = ensureValidObjectId(announcementId, 'announcementId');
  const updates = { ...payload };
  if (updates.publishAt) updates.publishAt = new Date(updates.publishAt);
  if (updates.expiresAt !== undefined) updates.expiresAt = updates.expiresAt ? new Date(updates.expiresAt) : null;

  const announcement = await Announcement.findOneAndUpdate(
    { _id: oid, schoolId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!announcement) throw new ApiError(404, 'Announcement not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Announcement',
    resourceId: announcement._id,
    summary: `Updated announcement "${announcement.title}"`,
  });
  return announcement;
}

async function deleteAnnouncement(schoolId, announcementId, req) {
  const oid = ensureValidObjectId(announcementId, 'announcementId');
  const announcement = await Announcement.findOneAndDelete({ _id: oid, schoolId });
  if (!announcement) throw new ApiError(404, 'Announcement not found in this school');

  await recordErpAudit({
    req,
    schoolId,
    action: 'DELETE',
    resourceType: 'Announcement',
    resourceId: oid,
    summary: `Deleted announcement "${announcement.title}"`,
  });
  return announcement;
}

// ---------- ERP Support Tickets (unified SupportTicket collection) ----------

async function createErpSupportTicket(school, user, payload, req) {
  const ticketNumber = `IDC-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const ticket = await SupportTicket.create({
    ticketNumber,
    name: user.name,
    email: user.email,
    institutionName: school.name,
    category: payload.category,
    priority: payload.priority,
    subject: payload.subject,
    description: payload.description,
    source: 'erp',
    schoolId: school._id,
    createdByUserId: user._id,
  });

  await recordErpAudit({
    req,
    schoolId: school._id,
    action: 'CREATE',
    resourceType: 'SupportTicket',
    resourceId: ticket._id,
    summary: `Created ERP support ticket ${ticket.ticketNumber}`,
  });
  return ticket;
}

async function listMySupportTickets(schoolId, user, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { schoolId, source: 'erp' };
  if (user.role !== ERP_ROLES.SCHOOL_ADMIN && user.role !== ERP_ROLES.SUPER_ADMIN) {
    filter.createdByUserId = user._id;
  }
  if (query.status) filter.status = String(query.status);

  const [items, total] = await Promise.all([
    SupportTicket.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    SupportTicket.countDocuments(filter),
  ]);
  return formatPaginatedResponse(items, total, page, limit);
}

module.exports = {
  createStudentLeaveRequest,
  createTeacherLeaveRequest,
  listLeaveRequests,
  reviewLeaveRequest,
  cancelOwnLeaveRequest,
  listAnnouncements,
  listAnnouncementsForTeacher,
  listAnnouncementsForStudent,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  createErpSupportTicket,
  listMySupportTickets,
};
