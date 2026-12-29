const mongoose = require('mongoose');

const academicSessionSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 30 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isCurrent: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['upcoming', 'active', 'closed'],
      default: 'active',
    },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpAcademicSessions' }
);

academicSessionSchema.index({ schoolId: 1, code: 1 }, { unique: true });
academicSessionSchema.index({ schoolId: 1, isCurrent: 1 });
academicSessionSchema.index({ schoolId: 1, startDate: -1 });

module.exports = mongoose.model('ErpAcademicSession', academicSessionSchema);
