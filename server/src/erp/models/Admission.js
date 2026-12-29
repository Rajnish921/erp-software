const mongoose = require('mongoose');
const {
  GENDERS,
  ADMISSION_STATUSES,
  ADMISSION_SOURCES,
  ADMISSION_DOCUMENT_TYPES,
} = require('../constants/roles');

const admissionDocumentSchema = new mongoose.Schema(
  {
    docType: { type: String, enum: ADMISSION_DOCUMENT_TYPES, default: 'other' },
    label: { type: String, trim: true, maxlength: 120, default: '' },
    storedFileName: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
    uploadedAt: { type: Date, default: Date.now },
    verified: { type: Boolean, default: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
    verifiedAt: { type: Date, default: null },
  },
  { _id: true }
);

const admissionSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    applicationNumber: { type: String, required: true, uppercase: true, trim: true, maxlength: 50 },
    academicSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpAcademicSession', default: null },
    appliedClassId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpClass', default: null },
    appliedClassName: { type: String, trim: true, maxlength: 80, default: '' },
    studentFirstName: { type: String, required: true, trim: true, maxlength: 80 },
    studentLastName: { type: String, trim: true, maxlength: 80, default: '' },
    studentFullName: { type: String, trim: true, default: '' },
    studentEmail: { type: String, lowercase: true, trim: true, default: '' },
    studentPhone: { type: String, trim: true, maxlength: 30, default: '' },
    gender: { type: String, enum: GENDERS, required: true },
    dateOfBirth: { type: Date, required: true },
    bloodGroup: { type: String, trim: true, uppercase: true, maxlength: 10, default: '' },
    previousSchool: { type: String, trim: true, maxlength: 180, default: '' },
    previousGrade: { type: String, trim: true, maxlength: 60, default: '' },
    guardian: {
      fatherName: { type: String, trim: true, default: '' },
      motherName: { type: String, trim: true, default: '' },
      guardianName: { type: String, trim: true, default: '' },
      relation: { type: String, trim: true, default: '' },
      phone: { type: String, required: true, trim: true, maxlength: 30 },
      email: { type: String, lowercase: true, trim: true, default: '' },
    },
    address: {
      street: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      postalCode: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: 'India' },
    },
    documents: { type: [admissionDocumentSchema], default: [] },
    source: { type: String, enum: ADMISSION_SOURCES, default: 'admin' },
    status: { type: String, enum: ADMISSION_STATUSES, default: 'submitted', index: true },
    reviewNotes: { type: String, trim: true, maxlength: 1500, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
    reviewedAt: { type: Date, default: null },
    enrolledStudentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
    enrolledAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpAdmissions' }
);

admissionSchema.pre('validate', function buildFullName(next) {
  this.studentFullName = [this.studentFirstName, this.studentLastName].filter(Boolean).join(' ').trim();
  next();
});

admissionSchema.index({ schoolId: 1, applicationNumber: 1 }, { unique: true });
admissionSchema.index({ schoolId: 1, status: 1, createdAt: -1 });
admissionSchema.index({ schoolId: 1, studentEmail: 1 });

module.exports = mongoose.model('Admission', admissionSchema);
