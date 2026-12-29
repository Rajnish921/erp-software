const mongoose = require('mongoose');

const DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const timetableSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
      index: true,
    },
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
    sectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpSection',
      required: true,
    },
    dayOfWeek: {
      type: String,
      enum: DAYS_OF_WEEK,
      required: true,
    },
    periodNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    startTime: { type: String, required: true, trim: true }, // HH:mm
    endTime: { type: String, required: true, trim: true },   // HH:mm
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpSubject',
      required: true,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    roomNumber: { type: String, trim: true, maxlength: 40, default: '' },
    status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ErpUser', default: null },
  },
  { timestamps: true, collection: 'ErpTimetables' }
);

timetableSchema.index(
  { schoolId: 1, academicSessionId: 1, classId: 1, sectionId: 1, dayOfWeek: 1, periodNumber: 1 },
  { unique: true }
);
timetableSchema.index({ schoolId: 1, academicSessionId: 1, teacherId: 1, dayOfWeek: 1 });
timetableSchema.index({ schoolId: 1, academicSessionId: 1, roomNumber: 1, dayOfWeek: 1 });

module.exports = mongoose.model('ErpTimetable', timetableSchema);
