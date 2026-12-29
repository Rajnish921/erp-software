const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const { cleanupUploadedFile } = require('../middleware/erpUpload');
const admissionService = require('../services/admissionService');
const { admissionDocMetaSchema } = require('../validators/peopleValidators');

const list = asyncHandler(async (req, res) => {
  const data = await admissionService.listAdmissions(req.tenantId, req.query);
  res.json({ success: true, data });
});

const getById = asyncHandler(async (req, res) => {
  const data = await admissionService.getAdmissionById(req.tenantId, req.params.admissionId);
  res.json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const data = await admissionService.createAdmission(req.tenantSchool, req.body, req);
  res.status(201).json({ success: true, data });
});

const createPublic = asyncHandler(async (req, res) => {
  const data = await admissionService.createPublicAdmission(req.params.schoolCode, req.body, req);
  res.status(201).json({
    success: true,
    message: 'Admission enquiry submitted successfully.',
    data,
  });
});

const update = asyncHandler(async (req, res) => {
  const data = await admissionService.updateAdmission(req.tenantId, req.params.admissionId, req.body, req);
  res.json({ success: true, data });
});

const review = asyncHandler(async (req, res) => {
  const data = await admissionService.reviewAdmission(req.tenantId, req.params.admissionId, req.body, req);
  res.json({ success: true, data });
});

const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a valid PDF, PNG, JPG, JPEG, or WEBP document');
  }
  const parsed = admissionDocMetaSchema.safeParse(req.body || {});
  if (!parsed.success) {
    cleanupUploadedFile(req.file);
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid document metadata');
  }
  try {
    const data = await admissionService.addAdmissionDocument(
      req.tenantId,
      req.params.admissionId,
      req.file,
      parsed.data,
      req
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    cleanupUploadedFile(req.file);
    throw err;
  }
});

const verifyDocument = asyncHandler(async (req, res) => {
  const data = await admissionService.verifyAdmissionDocument(
    req.tenantId,
    req.params.admissionId,
    req.params.docId,
    req.body.verified,
    req
  );
  res.json({ success: true, data });
});

const deleteDocument = asyncHandler(async (req, res) => {
  const data = await admissionService.deleteAdmissionDocument(
    req.tenantId,
    req.params.admissionId,
    req.params.docId,
    req
  );
  res.json({ success: true, data });
});

const enroll = asyncHandler(async (req, res) => {
  const data = await admissionService.enrollAdmission(
    req.tenantSchool,
    req.params.admissionId,
    req.body,
    req
  );
  res.status(201).json({ success: true, data });
});

module.exports = {
  list,
  getById,
  create,
  createPublic,
  update,
  review,
  uploadDocument,
  verifyDocument,
  deleteDocument,
  enroll,
};
