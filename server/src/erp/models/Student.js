const mongoose = require('mongoose');
const { GENDERS, STUDENT_STATUSES } = require('../constants/roles');

const fileMetaSchema = new mongoose.Schema(
  {
    storedFileName: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: 'India' },
  },
  { _id: false }
);

const guardianContactSchema = new mongoose.Schema(
  {
    fatherName: { type: String, trim: true, default: '' },
    motherName: { type: String, trim: true, default: '' },
    guardianName: { type: String, trim: true, default: '' },
    relation: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    email: { type: String, lowercase: true, trim: true, default: '' },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpUser',
      default: null,
    },
    admissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admission',
      default: null,
    },
    admissionNumber: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
    rollNumber: { type: String, trim: true, maxlength: 40, default: '' },
    firstName: { type: String, required: true, trim: true, maxlength: 80 },
    lastName: { type: String, trim: true, maxlength: 80, default: '' },
    fullName: { type: String, trim: true, default: '' },
    email: { type: String, lowercase: true, trim: true, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    gender: { type: String, enum: GENDERS, required: true },
    dateOfBirth: { type: Date, required: true },
    bloodGroup: { type: String, trim: true, uppercase: true, maxlength: 10, default: '' },
    admissionDate: { type: Date, default: Date.now },
    academicSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpAcademicSession', default: null },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpClass', default: null },
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpSection', default: null },
    className: { type: String, trim: true, default: '' },
    sectionName: { type: String, trim: true, default: '' },
    guardian: { type: guardianContactSchema, default: () => ({}) },
    address: { type: addressSchema, default: () => ({}) },
    previousSchool: { type: String, trim: true, maxlength: 180, default: '' },
    photo: { type: fileMetaSchema, default: null },
    status: { type: String, enum: STUDENT_STATUSES, default: 'active', index: true },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpStudents' }
);

studentSchema.pre('validate', function buildFullName(next) {
  this.fullName = [this.firstName, this.lastName].filter(Boolean).join(' ').trim();
  next();
});

studentSchema.index({ schoolId: 1, admissionNumber: 1 }, { unique: true });
studentSchema.index(
  { schoolId: 1, userId: 1 },
  { unique: true, partialFilterExpression: { userId: { $type: 'objectId' } } }
);
studentSchema.index({ schoolId: 1, classId: 1, sectionId: 1, rollNumber: 1 });
studentSchema.index({ schoolId: 1, academicSessionId: 1, status: 1 });
studentSchema.index({ schoolId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Student', studentSchema);
