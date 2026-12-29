const crypto = require('crypto');
const School = require('../models/School');
const Admission = require('../models/Admission');
const Student = require('../models/Student');
const ErpUser = require('../models/User');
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
const { deleteTenantFile } = require('../middleware/erpUpload');
const { assertStudentLimit } = require('./studentService');

function generateRefNumber(prefix = 'ADM') {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${String(prefix).toUpperCase()}-${year}-${suffix}`;
}

async function listAdmissions(schoolId, query) {
  const { page, limit, skip } = parsePagination(query);
  const sort = parseSort(query, ['studentFullName', 'applicationNumber', 'status', 'createdAt'], { createdAt: -1 });

  const filter = { schoolId };
  if (query.status) filter.status = String(query.status);
  if (query.source) filter.source = String(query.source);
  if (query.appliedClassId) filter.appliedClassId = ensureValidObjectId(query.appliedClassId, 'appliedClassId');
  const search = buildSearchFilter(query.q, [
    'applicationNumber',
    'studentFullName',
    'studentEmail',
    'studentPhone',
    'appliedClassName',
    'guardian.phone',
  ]);
  if (search) Object.assign(filter, search);

  const [items, total] = await Promise.all([
    Admission.find(filter)
      .populate('enrolledStudentId', 'admissionNumber fullName status')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Admission.countDocuments(filter),
  ]);

  return formatPaginatedResponse(items, total, page, limit);
}

async function getAdmissionById(schoolId, admissionId) {
  const oid = ensureValidObjectId(admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: oid, schoolId })
    .populate('enrolledStudentId', 'admissionNumber fullName className sectionName status')
    .lean();
  if (!admission) throw new ApiError(404, 'Admission application not found in this school');
  return admission;
}

async function createAdmission(school, payload, req, forcedSource = null) {
  const prefix = school.settings?.admissionPrefix || 'ADM';
  const applicationNumber = generateRefNumber(prefix);

  const admission = await Admission.create({
    ...payload,
    schoolId: school._id,
    applicationNumber,
    source: forcedSource || payload.source || 'admin',
    status: 'submitted',
    dateOfBirth: new Date(payload.dateOfBirth),
    createdBy: req?.erpUser?._id || null,
  });

  await recordErpAudit({
    req,
    schoolId: school._id,
    action: 'CREATE',
    resourceType: 'Admission',
    resourceId: admission._id,
    summary: `Created admission application ${admission.applicationNumber} for ${admission.studentFullName}`,
  });

  return admission;
}

async function createPublicAdmission(schoolCode, payload, req) {
  const normalizedCode = String(schoolCode || '').trim().toUpperCase();
  const school = await School.findOne({ code: normalizedCode, status: 'active' }).lean();
  if (!school) {
    throw new ApiError(404, 'School not found or not currently accepting online admissions');
  }

  const cleanPayload = { ...payload };
  delete cleanPayload.websiteUrl;

  const admission = await createAdmission(school, cleanPayload, req, 'online');
  return {
    applicationNumber: admission.applicationNumber,
    schoolCode: school.code,
    schoolName: school.name,
    studentFullName: admission.studentFullName,
    appliedClassName: admission.appliedClassName,
    status: admission.status,
    submittedAt: admission.createdAt,
  };
}

async function updateAdmission(schoolId, admissionId, payload, req) {
  const oid = ensureValidObjectId(admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: oid, schoolId });
  if (!admission) throw new ApiError(404, 'Admission application not found in this school');

  if (admission.status === 'enrolled') {
    throw new ApiError(400, 'Enrolled admission records cannot be edited');
  }

  const { guardian, address, dateOfBirth, ...rest } = payload;
  Object.assign(admission, rest);
  if (guardian) Object.assign(admission.guardian, guardian);
  if (address) Object.assign(admission.address, address);
  if (dateOfBirth !== undefined) admission.dateOfBirth = new Date(dateOfBirth);

  await admission.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Admission',
    resourceId: admission._id,
    summary: `Updated admission application ${admission.applicationNumber}`,
  });

  return admission;
}

async function reviewAdmission(schoolId, admissionId, { status, reviewNotes }, req) {
  const oid = ensureValidObjectId(admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: oid, schoolId });
  if (!admission) throw new ApiError(404, 'Admission application not found in this school');

  if (admission.status === 'enrolled') {
    throw new ApiError(400, 'Cannot review an admission that is already enrolled');
  }

  const previousStatus = admission.status;
  admission.status = status;
  if (reviewNotes !== undefined) admission.reviewNotes = reviewNotes;
  admission.reviewedBy = req.erpUser._id;
  admission.reviewedAt = new Date();
  await admission.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'STATUS_CHANGE',
    resourceType: 'Admission',
    resourceId: admission._id,
    summary: `Reviewed admission ${admission.applicationNumber}: ${previousStatus} -> ${status}`,
    metadata: { previousStatus, status },
  });

  return admission;
}

async function addAdmissionDocument(schoolId, admissionId, file, meta, req) {
  const oid = ensureValidObjectId(admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: oid, schoolId });
  if (!admission) throw new ApiError(404, 'Admission application not found in this school');

  admission.documents.push({
    docType: meta.docType || 'other',
    label: meta.label || file.originalname,
    storedFileName: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    uploadedAt: new Date(),
  });
  await admission.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Admission',
    resourceId: admission._id,
    summary: `Uploaded document (${meta.docType || 'other'}) for admission ${admission.applicationNumber}`,
  });

  return admission;
}

async function verifyAdmissionDocument(schoolId, admissionId, docId, verified, req) {
  const oid = ensureValidObjectId(admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: oid, schoolId });
  if (!admission) throw new ApiError(404, 'Admission application not found in this school');

  const doc = admission.documents.id(docId);
  if (!doc) throw new ApiError(404, 'Document not found on this admission application');

  doc.verified = verified;
  doc.verifiedBy = verified ? req.erpUser._id : null;
  doc.verifiedAt = verified ? new Date() : null;
  await admission.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'UPDATE',
    resourceType: 'Admission',
    resourceId: admission._id,
    summary: `${verified ? 'Verified' : 'Unverified'} document ${doc.originalName} on ${admission.applicationNumber}`,
  });

  return admission;
}

async function deleteAdmissionDocument(schoolId, admissionId, docId, req) {
  const oid = ensureValidObjectId(admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: oid, schoolId });
  if (!admission) throw new ApiError(404, 'Admission application not found in this school');

  const doc = admission.documents.id(docId);
  if (!doc) throw new ApiError(404, 'Document not found on this admission application');

  deleteTenantFile(schoolId, 'admission-docs', doc.storedFileName);
  doc.deleteOne();
  await admission.save();

  await recordErpAudit({
    req,
    schoolId,
    action: 'DELETE',
    resourceType: 'AdmissionDocument',
    resourceId: docId,
    summary: `Deleted document ${doc.originalName} from ${admission.applicationNumber}`,
  });

  return admission;
}

async function enrollAdmission(school, admissionId, payload, req) {
  const schoolId = school._id;
  const oid = ensureValidObjectId(admissionId, 'admissionId');
  const admission = await Admission.findOne({ _id: oid, schoolId });
  if (!admission) throw new ApiError(404, 'Admission application not found in this school');

  if (admission.status === 'enrolled') {
    throw new ApiError(409, 'This admission application has already been enrolled');
  }
  if (admission.status !== 'approved') {
    throw new ApiError(400, 'Admission application must be approved before enrolling as a student');
  }

  await assertStudentLimit(school);

  const admissionNumber = (
    payload.admissionNumber ||
    generateRefNumber('STU')
  ).toUpperCase();

  const existingStudent = await Student.findOne({ schoolId, admissionNumber }).lean();
  if (existingStudent) {
    throw new ApiError(409, 'A student with that admission number already exists in this school');
  }

  let linkedUser = null;
  if (payload.loginAccount) {
    const loginEmail = payload.loginAccount.email.toLowerCase();
    const existingUser = await ErpUser.findOne({ email: loginEmail }).lean();
    if (existingUser) {
      throw new ApiError(409, 'An ERP login account already exists with this email');
    }

    const passwordHash = await ErpUser.hashPassword(payload.loginAccount.password);
    linkedUser = await ErpUser.create({
      name: admission.studentFullName,
      email: loginEmail,
      phone: admission.studentPhone || '',
      passwordHash,
      role: ERP_ROLES.STUDENT,
      schoolId,
      status: 'active',
      mustChangePassword: Boolean(payload.loginAccount.mustChangePassword),
      createdBy: req.erpUser._id,
    });
  }

  let student;
  try {
    student = await Student.create({
      schoolId,
      userId: linkedUser ? linkedUser._id : null,
      admissionId: admission._id,
      admissionNumber,
      rollNumber: payload.rollNumber || '',
      firstName: admission.studentFirstName,
      lastName: admission.studentLastName,
      email: admission.studentEmail,
      phone: admission.studentPhone,
      gender: admission.gender,
      dateOfBirth: admission.dateOfBirth,
      bloodGroup: admission.bloodGroup,
      admissionDate: new Date(),
      academicSessionId: payload.academicSessionId ?? admission.academicSessionId,
      classId: payload.classId ?? admission.appliedClassId,
      sectionId: payload.sectionId ?? null,
      className: payload.className || admission.appliedClassName,
      sectionName: payload.sectionName || '',
      guardian: admission.guardian,
      address: admission.address,
      previousSchool: admission.previousSchool,
      status: 'active',
      createdBy: req.erpUser._id,
    });

    if (linkedUser) {
      linkedUser.profileRefModel = 'Student';
      linkedUser.profileRefId = student._id;
      await linkedUser.save();
    }

    admission.status = 'enrolled';
    admission.enrolledStudentId = student._id;
    admission.enrolledAt = new Date();
    await admission.save();
  } catch (err) {
    if (linkedUser) {
      await ErpUser.deleteOne({ _id: linkedUser._id });
    }
    if (student?._id) {
      await Student.deleteOne({ _id: student._id });
    }
    throw err;
  }

  await recordErpAudit({
    req,
    schoolId,
    action: 'STATUS_CHANGE',
    resourceType: 'Admission',
    resourceId: admission._id,
    summary: `Enrolled admission ${admission.applicationNumber} as student ${student.admissionNumber}`,
    metadata: { studentId: String(student._id) },
  });

  return { admission, student };
}

module.exports = {
  listAdmissions,
  getAdmissionById,
  createAdmission,
  createPublicAdmission,
  updateAdmission,
  reviewAdmission,
  addAdmissionDocument,
  verifyAdmissionDocument,
  deleteAdmissionDocument,
  enrollAdmission,
};
