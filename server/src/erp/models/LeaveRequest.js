const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    applicantType: {
      type: String,
      enum: ['STUDENT', 'TEACHER'],
      required: true,
    },
    applicantUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpUser',
      required: true,
    },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', default: null },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpClass', default: null },
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpSection', default: null },
    leaveType: {
      type: String,
      enum: ['sick', 'casual', 'medical', 'personal', 'family', 'other'],
      default: 'personal',
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalDays: { type: Number, required: true, min: 1 },
    reason: { type: String, required: true, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
    reviewedAt: { type: Date, default: null },
    reviewRemarks: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true, collection: 'ErpLeaveRequests' }
);

leaveRequestSchema.index({ schoolId: 1, applicantType: 1, status: 1, createdAt: -1 });
leaveRequestSchema.index({ schoolId: 1, studentId: 1, startDate: -1 });
leaveRequestSchema.index({ schoolId: 1, teacherId: 1, startDate: -1 });

module.exports = mongoose.model('ErpLeaveRequest', leaveRequestSchema);
