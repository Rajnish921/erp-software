const { z } = require('zod');
const {
  ALL_ERP_ROLES,
  ERP_ROLES,
  SCHOOL_STATUSES,
  SUBSCRIPTION_STATUSES,
  BILLING_CYCLES,
  USER_STATUSES,
} = require('../constants/roles');
const { passwordPolicy } = require('./authValidators');

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');

const addressSchema = z
  .object({
    street: z.string().trim().max(200).optional().default(''),
    city: z.string().trim().max(100).optional().default(''),
    state: z.string().trim().max(100).optional().default(''),
    postalCode: z.string().trim().max(20).optional().default(''),
    country: z.string().trim().max(100).optional().default('India'),
  })
  .optional();

const limitsSchema = z
  .object({
    maxStudents: z.number().int().min(0).optional(),
    maxTeachers: z.number().int().min(0).optional(),
    maxAdmins: z.number().int().min(1).optional(),
    maxStorageMb: z.number().int().min(0).optional(),
  })
  .optional();

const createSchoolSchema = z.object({
  name: z.string().trim().min(2, 'School name is required').max(180),
  code: z
    .string()
    .trim()
    .min(2, 'School code is required')
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, 'School code may only contain letters, numbers, underscores, and hyphens'),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional(),
  board: z.string().trim().max(80).optional().default(''),
  affiliationNumber: z.string().trim().max(80).optional().default(''),
  email: z.string().trim().email('Valid school email is required'),
  phone: z.string().trim().max(30).optional().default(''),
  website: z.string().trim().max(250).optional().default(''),
  principalName: z.string().trim().max(140).optional().default(''),
  establishedYear: z.number().int().min(1800).max(2100).optional(),
  address: addressSchema,
  timezone: z.string().trim().max(60).optional().default('Asia/Kolkata'),
  currency: z.string().trim().length(3).optional().default('INR'),
  status: z.enum(SCHOOL_STATUSES).optional().default('active'),
  limits: limitsSchema,
  adminAccount: z
    .object({
      name: z.string().trim().min(2).max(140),
      email: z.string().trim().email(),
      phone: z.string().trim().max(30).optional().default(''),
      password: passwordPolicy,
    })
    .optional(),
});

const updateSchoolSchema = z.object({
  name: z.string().trim().min(2).max(180).optional(),
  board: z.string().trim().max(80).optional(),
  affiliationNumber: z.string().trim().max(80).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(30).optional(),
  website: z.string().trim().max(250).optional(),
  logoUrl: z.string().trim().max(500).optional(),
  principalName: z.string().trim().max(140).optional(),
  establishedYear: z.number().int().min(1800).max(2100).optional(),
  address: addressSchema,
  timezone: z.string().trim().max(60).optional(),
  currency: z.string().trim().length(3).optional(),
  limits: limitsSchema,
  settings: z
    .object({
      receiptPrefix: z.string().trim().min(1).max(15).optional(),
      admissionPrefix: z.string().trim().min(1).max(15).optional(),
      academicYearStartMonth: z.number().int().min(1).max(12).optional(),
      passingPercentage: z.number().min(0).max(100).optional(),
      gradingScale: z
        .array(
          z.object({
            grade: z.string().trim().min(1).max(10),
            minPercentage: z.number().min(0).max(100),
            maxPercentage: z.number().min(0).max(100),
            remark: z.string().trim().max(80).optional().default(''),
          })
        )
        .optional(),
    })
    .optional(),
});

const updateSchoolStatusSchema = z.object({
  status: z.enum(SCHOOL_STATUSES),
  reason: z.string().trim().max(500).optional().default(''),
});

const createSubscriptionSchema = z.object({
  schoolId: objectIdString,
  planName: z.string().trim().min(2).max(100),
  planCode: z.string().trim().min(2).max(50),
  billingCycle: z.enum(BILLING_CYCLES).optional().default('yearly'),
  amount: z.number().min(0),
  currency: z.string().trim().length(3).optional().default('INR'),
  status: z.enum(SUBSCRIPTION_STATUSES).optional().default('active'),
  startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  endDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  trialEndsAt: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullable().optional(),
  autoRenew: z.boolean().optional().default(false),
  limits: limitsSchema,
  enabledModules: z.array(z.string().trim().max(60)).optional().default([]),
  paymentReference: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(1000).optional().default(''),
});

const updateSubscriptionSchema = z.object({
  planName: z.string().trim().min(2).max(100).optional(),
  planCode: z.string().trim().min(2).max(50).optional(),
  billingCycle: z.enum(BILLING_CYCLES).optional(),
  amount: z.number().min(0).optional(),
  currency: z.string().trim().length(3).optional(),
  status: z.enum(SUBSCRIPTION_STATUSES).optional(),
  startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  endDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  trialEndsAt: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullable().optional(),
  autoRenew: z.boolean().optional(),
  limits: limitsSchema,
  enabledModules: z.array(z.string().trim().max(60)).optional(),
  paymentReference: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
  cancelReason: z.string().trim().max(500).optional(),
});

const createErpUserSchema = z
  .object({
    name: z.string().trim().min(2).max(140),
    email: z.string().trim().email(),
    phone: z.string().trim().max(30).optional().default(''),
    password: passwordPolicy,
    role: z.enum(ALL_ERP_ROLES),
    schoolId: objectIdString.nullable().optional(),
    status: z.enum(USER_STATUSES).optional().default('active'),
    mustChangePassword: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.role !== ERP_ROLES.SUPER_ADMIN && !data.schoolId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['schoolId'],
        message: `schoolId is required when creating a ${data.role} user`,
      });
    }
  });

const updateErpUserSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  phone: z.string().trim().max(30).optional(),
  status: z.enum(USER_STATUSES).optional(),
  password: passwordPolicy.optional(),
  mustChangePassword: z.boolean().optional(),
});

const updateSystemSettingsSchema = z.object({
  platformName: z.string().trim().min(2).max(120).optional(),
  supportEmail: z.string().trim().email().optional(),
  maintenanceMode: z.boolean().optional(),
  maintenanceMessage: z.string().trim().max(500).optional(),
  allowSchoolOnboarding: z.boolean().optional(),
  defaultTrialDays: z.number().int().min(0).max(365).optional(),
  defaultLimits: limitsSchema,
  securityPolicy: z
    .object({
      passwordMinLength: z.number().int().min(8).max(64).optional(),
      maxLoginAttempts: z.number().int().min(3).max(20).optional(),
      lockoutMinutes: z.number().int().min(1).max(1440).optional(),
    })
    .optional(),
  featureFlags: z
    .object({
      onlineFeePaymentEnabled: z.boolean().optional(),
      emailNotificationsEnabled: z.boolean().optional(),
    })
    .optional(),
  paymentConfig: z
    .object({
      provider: z.string().trim().max(40).optional(),
      defaultCurrency: z.string().trim().length(3).optional(),
    })
    .optional(),
});

const updateSupportTicketSchema = z.object({
  status: z.enum(['open', 'in_progress', 'awaiting_response', 'resolved', 'closed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  resolutionNotes: z.string().trim().max(4000).optional(),
});

module.exports = {
  objectIdString,
  createSchoolSchema,
  updateSchoolSchema,
  updateSchoolStatusSchema,
  createSubscriptionSchema,
  updateSubscriptionSchema,
  createErpUserSchema,
  updateErpUserSchema,
  updateSystemSettingsSchema,
  updateSupportTicketSchema,
};
