const mongoose = require('mongoose');

const subjectMarkSchema = new mongoose.Schema(
  {
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpSubject', required: true },
    maxMarks: { type: Number, required: true, min: 1 },
    passingMarks: { type: Number, required: true, min: 0 },
    marksObtained: { type: Number, required: true, min: 0 },
    isAbsent: { type: Boolean, default: false },
    percentage: { type: Number, default: 0 },
    grade: { type: String, default: '' },
    passed: { type: Boolean, default: false },
    remarks: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { _id: false }
);

const marksheetSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    examinationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpExamination',
      required: true,
    },
    academicSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpAcademicSession',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpClass',
      required: true,
    },
    sectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpSection',
      default: null,
    },
    subjects: { type: [subjectMarkSchema], default: [] },
    totalMaxMarks: { type: Number, default: 0 },
    totalObtainedMarks: { type: Number, default: 0 },
    overallPercentage: { type: Number, default: 0 },
    overallGrade: { type: String, default: '' },
    overallResult: { type: String, enum: ['PASS', 'FAIL'], default: 'FAIL' },
    overallRemark: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    publishedAt: { type: Date, default: null },
    enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpMarksheets' }
);

marksheetSchema.index({ schoolId: 1, examinationId: 1, studentId: 1 }, { unique: true });
marksheetSchema.index({ schoolId: 1, studentId: 1, status: 1 });
marksheetSchema.index({ schoolId: 1, examinationId: 1, classId: 1, sectionId: 1 });

module.exports = mongoose.model('ErpMarksheet', marksheetSchema);
