const mongoose = require('mongoose');

const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'half_day', 'excused'];

const attendanceSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
    attendeeType: {
      type: String,
      enum: ['STUDENT', 'TEACHER'],
      required: true,
    },
    academicSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpAcademicSession',
      default: null,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      default: null,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpClass',
      default: null,
    },
    sectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpSection',
      default: null,
    },
    date: { type: Date, required: true }, // Normalized UTC midnight
    status: {
      type: String,
      enum: ATTENDANCE_STATUSES,
      required: true,
    },
    remarks: { type: String, trim: true, maxlength: 300, default: '' },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', required: true },
  },
  { timestamps: true, collection: 'ErpAttendance' }
);

attendanceSchema.pre('validate', function enforceAttendeeRef(next) {
  if (this.attendeeType === 'STUDENT' && !this.studentId) {
    return next(new Error('studentId is required for STUDENT attendance'));
  }
  if (this.attendeeType === 'TEACHER' && !this.teacherId) {
    return next(new Error('teacherId is required for TEACHER attendance'));
  }
  return next();
});

attendanceSchema.index(
  { schoolId: 1, attendeeType: 1, studentId: 1, date: 1 },
  { unique: true, partialFilterExpression: { attendeeType: 'STUDENT', studentId: { $type: 'objectId' } } }
);
attendanceSchema.index(
  { schoolId: 1, attendeeType: 1, teacherId: 1, date: 1 },
  { unique: true, partialFilterExpression: { attendeeType: 'TEACHER', teacherId: { $type: 'objectId' } } }
);
attendanceSchema.index({ schoolId: 1, classId: 1, sectionId: 1, date: -1 });
attendanceSchema.index({ schoolId: 1, attendeeType: 1, date: -1 });

module.exports = mongoose.model('ErpAttendance', attendanceSchema);
