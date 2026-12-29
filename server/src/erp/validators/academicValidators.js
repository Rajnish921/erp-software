const { z } = require('zod');

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');
const dateInput = z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const createSessionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/),
  startDate: dateInput,
  endDate: dateInput,
  isCurrent: z.boolean().optional().default(false),
  status: z.enum(['upcoming', 'active', 'closed']).optional().default('active'),
  description: z.string().trim().max(500).optional().default(''),
});

const updateSessionSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  startDate: dateInput.optional(),
  endDate: dateInput.optional(),
  isCurrent: z.boolean().optional(),
  status: z.enum(['upcoming', 'active', 'closed']).optional(),
  description: z.string().trim().max(500).optional(),
});

const createDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/),
  headTeacherId: objectIdString.nullable().optional(),
  description: z.string().trim().max(500).optional().default(''),
  status: z.enum(['active', 'inactive']).optional().default('active'),
});

const updateDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  headTeacherId: objectIdString.nullable().optional(),
  description: z.string().trim().max(500).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

const createClassSchema = z.object({
  name: z.string().trim().min(1).max(80),
  code: z
    .string()
    .trim()
    .min(1)
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/),
  numericOrder: z.number().int().min(0).max(100).optional().default(0),
  departmentId: objectIdString.nullable().optional(),
  capacity: z.number().int().min(0).max(500).optional().default(40),
  status: z.enum(['active', 'inactive']).optional().default('active'),
});

const updateClassSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  numericOrder: z.number().int().min(0).max(100).optional(),
  departmentId: objectIdString.nullable().optional(),
  capacity: z.number().int().min(0).max(500).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

const createSectionSchema = z.object({
  classId: objectIdString,
  name: z.string().trim().min(1).max(40),
  classTeacherId: objectIdString.nullable().optional(),
  roomNumber: z.string().trim().max(40).optional().default(''),
  capacity: z.number().int().min(0).max(500).optional().default(40),
  status: z.enum(['active', 'inactive']).optional().default('active'),
});

const updateSectionSchema = z.object({
  name: z.string().trim().min(1).max(40).optional(),
  classTeacherId: objectIdString.nullable().optional(),
  roomNumber: z.string().trim().max(40).optional(),
  capacity: z.number().int().min(0).max(500).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

const createSubjectSchema = z.object({
  name: z.string().trim().min(1).max(120),
  code: z
    .string()
    .trim()
    .min(1)
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/),
  departmentId: objectIdString.nullable().optional(),
  classIds: z.array(objectIdString).optional().default([]),
  type: z.enum(['theory', 'practical', 'both']).optional().default('theory'),
  maxMarks: z.number().min(1).max(1000).optional().default(100),
  passingMarks: z.number().min(0).max(1000).optional().default(35),
  status: z.enum(['active', 'inactive']).optional().default('active'),
});

const updateSubjectSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  departmentId: objectIdString.nullable().optional(),
  classIds: z.array(objectIdString).optional(),
  type: z.enum(['theory', 'practical', 'both']).optional(),
  maxMarks: z.number().min(1).max(1000).optional(),
  passingMarks: z.number().min(0).max(1000).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

const createTimetableSlotSchema = z.object({
  academicSessionId: objectIdString,
  classId: objectIdString,
  sectionId: objectIdString,
  dayOfWeek: z.enum(daysOfWeek),
  periodNumber: z.number().int().min(1).max(20),
  startTime: z.string().regex(timeRegex, 'startTime must be in HH:mm format'),
  endTime: z.string().regex(timeRegex, 'endTime must be in HH:mm format'),
  subjectId: objectIdString,
  teacherId: objectIdString,
  roomNumber: z.string().trim().max(40).optional().default(''),
  status: z.enum(['active', 'cancelled']).optional().default('active'),
});

const updateTimetableSlotSchema = z.object({
  dayOfWeek: z.enum(daysOfWeek).optional(),
  periodNumber: z.number().int().min(1).max(20).optional(),
  startTime: z.string().regex(timeRegex, 'startTime must be in HH:mm format').optional(),
  endTime: z.string().regex(timeRegex, 'endTime must be in HH:mm format').optional(),
  subjectId: objectIdString.optional(),
  teacherId: objectIdString.optional(),
  roomNumber: z.string().trim().max(40).optional(),
  status: z.enum(['active', 'cancelled']).optional(),
});

module.exports = {
  createSessionSchema,
  updateSessionSchema,
  createDepartmentSchema,
  updateDepartmentSchema,
  createClassSchema,
  updateClassSchema,
  createSectionSchema,
  updateSectionSchema,
  createSubjectSchema,
  updateSubjectSchema,
  createTimetableSlotSchema,
  updateTimetableSlotSchema,
};
