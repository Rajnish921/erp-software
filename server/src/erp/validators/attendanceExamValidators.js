const { z } = require('zod');

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');
const dateInput = z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));
const attendanceStatus = z.enum(['present', 'absent', 'late', 'half_day', 'excused']);

// ---------- Attendance ----------

const markStudentAttendanceSchema = z.object({
  academicSessionId: objectIdString.nullable().optional(),
  classId: objectIdString,
  sectionId: objectIdString,
  date: dateInput,
  records: z
    .array(
      z.object({
        studentId: objectIdString,
        status: attendanceStatus,
        remarks: z.string().trim().max(300).optional().default(''),
      })
    )
    .min(1, 'At least one student attendance record is required')
    .max(200),
});

const markTeacherAttendanceSchema = z.object({
  academicSessionId: objectIdString.nullable().optional(),
  date: dateInput,
  records: z
    .array(
      z.object({
        teacherId: objectIdString,
        status: attendanceStatus,
        remarks: z.string().trim().max(300).optional().default(''),
      })
    )
    .min(1)
    .max(200),
});

const teacherSelfAttendanceSchema = z.object({
  date: dateInput.optional(),
  status: z.enum(['present', 'late', 'half_day']).optional().default('present'),
  remarks: z.string().trim().max(300).optional().default(''),
});

// ---------- Examinations ----------

const examSubjectSchema = z.object({
  subjectId: objectIdString,
  examDate: dateInput,
  startTime: z.string().trim().max(10).optional().default(''),
  endTime: z.string().trim().max(10).optional().default(''),
  maxMarks: z.number().min(1).max(1000),
  passingMarks: z.number().min(0).max(1000),
  roomNumber: z.string().trim().max(40).optional().default(''),
});

const createExaminationSchema = z.object({
  name: z.string().trim().min(2).max(140),
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/),
  academicSessionId: objectIdString,
  classId: objectIdString,
  sectionIds: z.array(objectIdString).optional().default([]),
  examType: z.enum(['unit_test', 'mid_term', 'final', 'practical', 'other']).optional().default('mid_term'),
  startDate: dateInput,
  endDate: dateInput,
  subjects: z.array(examSubjectSchema).min(1, 'At least one exam subject is required'),
  status: z.enum(['draft', 'scheduled', 'ongoing', 'completed', 'published']).optional().default('scheduled'),
  description: z.string().trim().max(1000).optional().default(''),
});

const updateExaminationSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  sectionIds: z.array(objectIdString).optional(),
  examType: z.enum(['unit_test', 'mid_term', 'final', 'practical', 'other']).optional(),
  startDate: dateInput.optional(),
  endDate: dateInput.optional(),
  subjects: z.array(examSubjectSchema).min(1).optional(),
  status: z.enum(['draft', 'scheduled', 'ongoing', 'completed', 'published']).optional(),
  description: z.string().trim().max(1000).optional(),
});

// ---------- Marksheets ----------

const upsertMarksheetSchema = z.object({
  examinationId: objectIdString,
  studentId: objectIdString,
  subjects: z
    .array(
      z.object({
        subjectId: objectIdString,
        marksObtained: z.number().min(0).max(1000),
        isAbsent: z.boolean().optional().default(false),
        remarks: z.string().trim().max(200).optional().default(''),
      })
    )
    .min(1, 'At least one subject mark is required'),
  publish: z.boolean().optional().default(false),
});

const publishMarksheetSchema = z.object({
  status: z.enum(['draft', 'published']),
});

module.exports = {
  markStudentAttendanceSchema,
  markTeacherAttendanceSchema,
  teacherSelfAttendanceSchema,
  createExaminationSchema,
  updateExaminationSchema,
  upsertMarksheetSchema,
  publishMarksheetSchema,
};
