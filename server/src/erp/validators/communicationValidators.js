const { z } = require('zod');

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');
const dateInput = z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));

const createLeaveRequestSchema = z.object({
  leaveType: z.enum(['sick', 'casual', 'medical', 'personal', 'family', 'other']).optional().default('personal'),
  startDate: dateInput,
  endDate: dateInput,
  reason: z.string().trim().min(5, 'Please provide a brief reason').max(1000),
});

const reviewLeaveRequestSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewRemarks: z.string().trim().max(500).optional().default(''),
});

const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3).max(180),
  content: z.string().trim().min(5).max(5000),
  audience: z.enum(['all', 'teachers', 'students', 'class']).optional().default('all'),
  targetClassIds: z.array(objectIdString).optional().default([]),
  targetSectionIds: z.array(objectIdString).optional().default([]),
  priority: z.enum(['normal', 'important', 'urgent']).optional().default('normal'),
  publishAt: dateInput.optional(),
  expiresAt: dateInput.nullable().optional(),
  isPublished: z.boolean().optional().default(true),
});

const updateAnnouncementSchema = z.object({
  title: z.string().trim().min(3).max(180).optional(),
  content: z.string().trim().min(5).max(5000).optional(),
  audience: z.enum(['all', 'teachers', 'students', 'class']).optional(),
  targetClassIds: z.array(objectIdString).optional(),
  targetSectionIds: z.array(objectIdString).optional(),
  priority: z.enum(['normal', 'important', 'urgent']).optional(),
  publishAt: dateInput.optional(),
  expiresAt: dateInput.nullable().optional(),
  isPublished: z.boolean().optional(),
});

const createErpSupportTicketSchema = z.object({
  category: z.enum(['installation', 'bug_report', 'account_access', 'billing', 'integration', 'general']).optional().default('general'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional().default('medium'),
  subject: z.string().trim().min(4).max(200),
  description: z.string().trim().min(10).max(5000),
});

module.exports = {
  createLeaveRequestSchema,
  reviewLeaveRequestSchema,
  createAnnouncementSchema,
  updateAnnouncementSchema,
  createErpSupportTicketSchema,
};
