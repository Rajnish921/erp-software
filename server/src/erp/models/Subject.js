const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 30 },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpDepartment',
      default: null,
    },
    classIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ErpClass',
      },
    ],
    type: {
      type: String,
      enum: ['theory', 'practical', 'both'],
      default: 'theory',
    },
    maxMarks: { type: Number, min: 1, default: 100 },
    passingMarks: { type: Number, min: 0, default: 35 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpSubjects' }
);

subjectSchema.index({ schoolId: 1, code: 1 }, { unique: true });
subjectSchema.index({ schoolId: 1, departmentId: 1, status: 1 });

module.exports = mongoose.model('ErpSubject', subjectSchema);
