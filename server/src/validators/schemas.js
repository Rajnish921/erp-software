const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const demoRequestSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  collegeName: z.string().trim().min(2, 'College / Institution name is required').max(180),
  officialEmail: z.string().trim().email('Valid official email is required'),
  phoneNumber: z.string().trim().min(7, 'Valid phone number is required').max(25),
  institutionType: z.enum([
    'University',
    'Autonomous College',
    'Affiliated College',
    'Engineering / Polytechnic',
    'Medical / Pharmacy',
    'Degree / Arts & Science',
    'Group of Institutions',
    'Other',
  ]),
  studentCount: z.string().trim().min(1, 'Student count range is required').max(60),
  teacherCount: z.string().trim().min(1, 'Teacher count range is required').max(60),
  location: z.string().trim().min(2, 'Location is required').max(150),
  interestedModules: z.array(z.string().trim()).optional().default([]),
  preferredDemoDate: z.string().optional().or(z.literal('')),
  additionalRequirements: z.string().max(2000).optional().default(''),
  websiteUrl: z.string().max(0, 'Spam detected').optional().default(''), // honeypot
});

const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().max(25).optional().default(''),
  organization: z.string().trim().max(160).optional().default(''),
  enquiryType: z.enum(['business', 'sales', 'support', 'partnership', 'software_access', 'general']).default('general'),
  subject: z.string().trim().min(3, 'Subject is required').max(200),
  message: z.string().trim().min(10, 'Please enter at least 10 characters').max(4000),
  websiteUrl: z.string().max(0, 'Spam detected').optional().default(''), // honeypot
});

const supportTicketSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  institutionName: z.string().trim().max(160).optional().default(''),
  category: z.enum(['installation', 'bug_report', 'account_access', 'billing', 'integration', 'general']).default('general'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  subject: z.string().trim().min(4, 'Subject is required').max(200),
  description: z.string().trim().min(15, 'Please describe the issue in detail').max(5000),
  websiteUrl: z.string().max(0, 'Spam detected').optional().default(''), // honeypot
});

const pageViewSchema = z.object({
  path: z.string().trim().min(1).max(250),
  referrer: z.string().max(500).optional().default(''),
  deviceType: z.enum(['desktop', 'tablet', 'mobile', 'unknown']).optional().default('unknown'),
});

const releaseCreateSchema = z.object({
  platform: z.enum(['windows', 'android', 'ios', 'web']),
  version: z.string().trim().min(1, 'Version is required').max(40),
  releaseName: z.string().trim().min(2, 'Release name is required').max(120),
  releaseNotes: z.string().max(10000).optional().default(''),
  fileUrl: z.string().trim().max(500).optional().default(''),
  fileSize: z.string().trim().max(40).optional().default(''),
  checksum: z.string().trim().max(128).optional().default(''),
  minimumRequirements: z.string().max(1000).optional().default(''),
  supportedOsVersions: z.string().max(300).optional().default(''),
  distributionType: z.enum(['installer', 'store_link', 'apk', 'web_portal']).optional().default('installer'),
  releaseDate: z.string().optional(),
  isVerified: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === 'true'),
  isPublished: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === 'true'),
  isLatest: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === 'true'),
});

module.exports = {
  loginSchema,
  demoRequestSchema,
  contactEnquirySchema,
  supportTicketSchema,
  pageViewSchema,
  releaseCreateSchema,
};
