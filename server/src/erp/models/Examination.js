const mongoose = require('mongoose');

const examSubjectSchema = new mongoose.Schema(
  {
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpSubject', required: true },
    examDate: { type: Date, required: true },
    startTime: { type: String, trim: true, default: '' },
    endTime: { type: String, trim: true, default: '' },
    maxMarks: { type: Number, required: true, min: 1 },
    passingMarks: { type: Number, required: true, min: 0 },
    roomNumber: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const examinationSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
    academicSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpAcademicSession',
      required: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpClass',
      required: true,
    },
    sectionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ErpSection' }],
    examType: {
      type: String,
      enum: ['unit_test', 'mid_term', 'final', 'practical', 'other'],
      default: 'mid_term',
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    subjects: { type: [examSubjectSchema], default: [] },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'ongoing', 'completed', 'published'],
      default: 'scheduled',
    },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpExaminations' }
);

examinationSchema.index({ schoolId: 1, academicSessionId: 1, code: 1 }, { unique: true });
examinationSchema.index({ schoolId: 1, classId: 1, status: 1 });

module.exports = mongoose.model('ErpExamination', examinationSchema);
