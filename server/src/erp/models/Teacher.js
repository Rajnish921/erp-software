const mongoose = require('mongoose');
const { GENDERS, TEACHER_STATUSES } = require('../constants/roles');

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

const classAssignmentSchema = new mongoose.Schema(
  {
    academicSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpAcademicSession', default: null },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpClass', default: null },
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpSection', default: null },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpSubject', default: null },
    className: { type: String, trim: true, default: '' },
    sectionName: { type: String, trim: true, default: '' },
    subjectName: { type: String, trim: true, default: '' },
    isClassTeacher: { type: Boolean, default: false },
  },
  { _id: true }
);

const teacherSchema = new mongoose.Schema(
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
    employeeCode: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
    firstName: { type: String, required: true, trim: true, maxlength: 80 },
    lastName: { type: String, trim: true, maxlength: 80, default: '' },
    fullName: { type: String, trim: true, default: '' },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    gender: { type: String, enum: GENDERS, required: true },
    dateOfBirth: { type: Date, default: null },
    joiningDate: { type: Date, default: Date.now },
    qualification: { type: String, trim: true, maxlength: 160, default: '' },
    specialization: { type: String, trim: true, maxlength: 160, default: '' },
    designation: { type: String, trim: true, maxlength: 100, default: 'Teacher' },
    experienceYears: { type: Number, min: 0, max: 60, default: 0 },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpDepartment', default: null },
    assignedClasses: { type: [classAssignmentSchema], default: [] },
    address: { type: addressSchema, default: () => ({}) },
    emergencyContact: {
      name: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      relation: { type: String, trim: true, default: '' },
    },
    photo: { type: fileMetaSchema, default: null },
    status: { type: String, enum: TEACHER_STATUSES, default: 'active', index: true },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpTeachers' }
);

teacherSchema.pre('validate', function buildFullName(next) {
  this.fullName = [this.firstName, this.lastName].filter(Boolean).join(' ').trim();
  next();
});

teacherSchema.index({ schoolId: 1, employeeCode: 1 }, { unique: true });
teacherSchema.index({ schoolId: 1, email: 1 }, { unique: true });
teacherSchema.index(
  { schoolId: 1, userId: 1 },
  { unique: true, partialFilterExpression: { userId: { $type: 'objectId' } } }
);
teacherSchema.index({ schoolId: 1, status: 1, createdAt: -1 });
teacherSchema.index({ schoolId: 1, departmentId: 1 });

module.exports = mongoose.model('Teacher', teacherSchema);
