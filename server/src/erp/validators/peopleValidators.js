const { z } = require('zod');
const {
  GENDERS,
  TEACHER_STATUSES,
  STUDENT_STATUSES,
  ADMISSION_DOCUMENT_TYPES,
  ADMISSION_SOURCES,
} = require('../constants/roles');
const { passwordPolicy } = require('./authValidators');

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');
const dateInput = z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));

const addressSchema = z
  .object({
    street: z.string().trim().max(200).optional().default(''),
    city: z.string().trim().max(100).optional().default(''),
    state: z.string().trim().max(100).optional().default(''),
    postalCode: z.string().trim().max(20).optional().default(''),
    country: z.string().trim().max(100).optional().default('India'),
  })
  .optional();

const guardianSchema = z.object({
  fatherName: z.string().trim().max(120).optional().default(''),
  motherName: z.string().trim().max(120).optional().default(''),
  guardianName: z.string().trim().max(120).optional().default(''),
  relation: z.string().trim().max(60).optional().default(''),
  phone: z.string().trim().min(7, 'Valid contact phone is required').max(30),
  email: z.string().trim().email().or(z.literal('')).optional().default(''),
});

const classAssignmentSchema = z.object({
  academicSessionId: objectIdString.nullable().optional(),
  classId: objectIdString.nullable().optional(),
  sectionId: objectIdString.nullable().optional(),
  subjectId: objectIdString.nullable().optional(),
  className: z.string().trim().max(80).optional().default(''),
  sectionName: z.string().trim().max(40).optional().default(''),
  subjectName: z.string().trim().max(100).optional().default(''),
  isClassTeacher: z.boolean().optional().default(false),
});

// ---------- Teacher Schemas ----------

const createTeacherSchema = z.object({
  employeeCode: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, 'Employee code may only contain letters, numbers, hyphens, and underscores'),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().max(80).optional().default(''),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(30),
  gender: z.enum(GENDERS),
  dateOfBirth: dateInput.nullable().optional(),
  joiningDate: dateInput.optional(),
  qualification: z.string().trim().max(160).optional().default(''),
  specialization: z.string().trim().max(160).optional().default(''),
  designation: z.string().trim().max(100).optional().default('Teacher'),
  experienceYears: z.number().min(0).max(60).optional().default(0),
  departmentId: objectIdString.nullable().optional(),
  assignedClasses: z.array(classAssignmentSchema).optional().default([]),
  address: addressSchema,
  emergencyContact: z
    .object({
      name: z.string().trim().max(120).optional().default(''),
      phone: z.string().trim().max(30).optional().default(''),
      relation: z.string().trim().max(60).optional().default(''),
    })
    .optional(),
  status: z.enum(TEACHER_STATUSES).optional().default('active'),
  notes: z.string().trim().max(1000).optional().default(''),
  loginAccount: z
    .object({
      password: passwordPolicy,
      mustChangePassword: z.boolean().optional().default(true),
    })
    .optional(),
});

const updateTeacherSchema = z.object({
  firstName: z.string().trim().min(1).max(80).optional(),
  lastName: z.string().trim().max(80).optional(),
  phone: z.string().trim().min(7).max(30).optional(),
  gender: z.enum(GENDERS).optional(),
  dateOfBirth: dateInput.nullable().optional(),
  joiningDate: dateInput.optional(),
  qualification: z.string().trim().max(160).optional(),
  specialization: z.string().trim().max(160).optional(),
  designation: z.string().trim().max(100).optional(),
  experienceYears: z.number().min(0).max(60).optional(),
  departmentId: objectIdString.nullable().optional(),
  address: addressSchema,
  emergencyContact: z
    .object({
      name: z.string().trim().max(120).optional(),
      phone: z.string().trim().max(30).optional(),
      relation: z.string().trim().max(60).optional(),
    })
    .optional(),
  status: z.enum(TEACHER_STATUSES).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const assignTeacherClassesSchema = z.object({
  assignedClasses: z.array(classAssignmentSchema).max(50),
});

const teacherSelfUpdateSchema = z.object({
  phone: z.string().trim().min(7).max(30).optional(),
  qualification: z.string().trim().max(160).optional(),
  address: addressSchema,
  emergencyContact: z
    .object({
      name: z.string().trim().max(120).optional(),
      phone: z.string().trim().max(30).optional(),
      relation: z.string().trim().max(60).optional(),
    })
    .optional(),
});

// ---------- Student Schemas ----------

const createStudentSchema = z.object({
  admissionNumber: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[A-Za-z0-9/_-]+$/, 'Admission number contains invalid characters'),
  rollNumber: z.string().trim().max(40).optional().default(''),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().max(80).optional().default(''),
  email: z.string().trim().email().or(z.literal('')).optional().default(''),
  phone: z.string().trim().max(30).optional().default(''),
  gender: z.enum(GENDERS),
  dateOfBirth: dateInput,
  bloodGroup: z.string().trim().max(10).optional().default(''),
  admissionDate: dateInput.optional(),
  academicSessionId: objectIdString.nullable().optional(),
  classId: objectIdString.nullable().optional(),
  sectionId: objectIdString.nullable().optional(),
  className: z.string().trim().max(80).optional().default(''),
  sectionName: z.string().trim().max(40).optional().default(''),
  guardian: guardianSchema.optional(),
  address: addressSchema,
  previousSchool: z.string().trim().max(180).optional().default(''),
  status: z.enum(STUDENT_STATUSES).optional().default('active'),
  notes: z.string().trim().max(1000).optional().default(''),
  loginAccount: z
    .object({
      email: z.string().trim().email(),
      password: passwordPolicy,
      mustChangePassword: z.boolean().optional().default(true),
    })
    .optional(),
});

const updateStudentSchema = z.object({
  rollNumber: z.string().trim().max(40).optional(),
  firstName: z.string().trim().min(1).max(80).optional(),
  lastName: z.string().trim().max(80).optional(),
  email: z.string().trim().email().or(z.literal('')).optional(),
  phone: z.string().trim().max(30).optional(),
  gender: z.enum(GENDERS).optional(),
  dateOfBirth: dateInput.optional(),
  bloodGroup: z.string().trim().max(10).optional(),
  academicSessionId: objectIdString.nullable().optional(),
  classId: objectIdString.nullable().optional(),
  sectionId: objectIdString.nullable().optional(),
  className: z.string().trim().max(80).optional(),
  sectionName: z.string().trim().max(40).optional(),
  guardian: guardianSchema.partial().optional(),
  address: addressSchema,
  previousSchool: z.string().trim().max(180).optional(),
  status: z.enum(STUDENT_STATUSES).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const studentSelfUpdateSchema = z.object({
  phone: z.string().trim().min(7).max(30).optional(),
  address: addressSchema,
});

// ---------- Admission Schemas ----------

const baseAdmissionFields = {
  academicSessionId: objectIdString.nullable().optional(),
  appliedClassId: objectIdString.nullable().optional(),
  appliedClassName: z.string().trim().min(1, 'Class applied for is required').max(80),
  studentFirstName: z.string().trim().min(1, 'Student first name is required').max(80),
  studentLastName: z.string().trim().max(80).optional().default(''),
  studentEmail: z.string().trim().email().or(z.literal('')).optional().default(''),
  studentPhone: z.string().trim().max(30).optional().default(''),
  gender: z.enum(GENDERS),
  dateOfBirth: dateInput,
  bloodGroup: z.string().trim().max(10).optional().default(''),
  previousSchool: z.string().trim().max(180).optional().default(''),
  previousGrade: z.string().trim().max(60).optional().default(''),
  guardian: guardianSchema,
  address: addressSchema,
};

const createAdmissionSchema = z.object({
  ...baseAdmissionFields,
  source: z.enum(ADMISSION_SOURCES).optional().default('admin'),
  reviewNotes: z.string().trim().max(1500).optional().default(''),
});

const publicAdmissionSchema = z.object({
  ...baseAdmissionFields,
  websiteUrl: z.string().max(0, 'Spam detected').optional().default(''), // honeypot
});

const updateAdmissionSchema = z.object({
  academicSessionId: objectIdString.nullable().optional(),
  appliedClassId: objectIdString.nullable().optional(),
  appliedClassName: z.string().trim().min(1).max(80).optional(),
  studentFirstName: z.string().trim().min(1).max(80).optional(),
  studentLastName: z.string().trim().max(80).optional(),
  studentEmail: z.string().trim().email().or(z.literal('')).optional(),
  studentPhone: z.string().trim().max(30).optional(),
  gender: z.enum(GENDERS).optional(),
  dateOfBirth: dateInput.optional(),
  bloodGroup: z.string().trim().max(10).optional(),
  previousSchool: z.string().trim().max(180).optional(),
  previousGrade: z.string().trim().max(60).optional(),
  guardian: guardianSchema.partial().optional(),
  address: addressSchema,
  reviewNotes: z.string().trim().max(1500).optional(),
});

const reviewAdmissionSchema = z.object({
  status: z.enum(['under_review', 'approved', 'rejected']),
  reviewNotes: z.string().trim().max(1500).optional().default(''),
});

const enrollAdmissionSchema = z.object({
  admissionNumber: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[A-Za-z0-9/_-]+$/)
    .optional(),
  rollNumber: z.string().trim().max(40).optional().default(''),
  academicSessionId: objectIdString.nullable().optional(),
  classId: objectIdString.nullable().optional(),
  sectionId: objectIdString.nullable().optional(),
  className: z.string().trim().max(80).optional(),
  sectionName: z.string().trim().max(40).optional().default(''),
  loginAccount: z
    .object({
      email: z.string().trim().email(),
      password: passwordPolicy,
      mustChangePassword: z.boolean().optional().default(true),
    })
    .optional(),
});

const admissionDocMetaSchema = z.object({
  docType: z.enum(ADMISSION_DOCUMENT_TYPES).optional().default('other'),
  label: z.string().trim().max(120).optional().default(''),
});

const verifyAdmissionDocSchema = z.object({
  verified: z.boolean(),
});

module.exports = {
  createTeacherSchema,
  updateTeacherSchema,
  assignTeacherClassesSchema,
  teacherSelfUpdateSchema,
  createStudentSchema,
  updateStudentSchema,
  studentSelfUpdateSchema,
  createAdmissionSchema,
  publicAdmissionSchema,
  updateAdmissionSchema,
  reviewAdmissionSchema,
  enrollAdmissionSchema,
  admissionDocMetaSchema,
  verifyAdmissionDocSchema,
};
