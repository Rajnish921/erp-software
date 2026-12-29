const { z } = require('zod');

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');
const dateInput = z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));

const feeItemSchema = z.object({
  title: z.string().trim().min(1).max(100),
  amount: z.number().min(0).max(10000000),
  frequency: z.enum(['one_time', 'monthly', 'quarterly', 'half_yearly', 'yearly']).optional().default('one_time'),
});

const createFeeStructureSchema = z.object({
  name: z.string().trim().min(2).max(140),
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/),
  academicSessionId: objectIdString,
  classId: objectIdString.nullable().optional(),
  items: z.array(feeItemSchema).min(1, 'At least one fee head is required'),
  dueDate: dateInput,
  status: z.enum(['active', 'inactive']).optional().default('active'),
  description: z.string().trim().max(500).optional().default(''),
});

const updateFeeStructureSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  items: z.array(feeItemSchema).min(1).optional(),
  dueDate: dateInput.optional(),
  status: z.enum(['active', 'inactive']).optional(),
  description: z.string().trim().max(500).optional(),
});

const assignStudentFeeSchema = z
  .object({
    feeStructureId: objectIdString,
    studentId: objectIdString.optional(),
    classId: objectIdString.optional(),
    sectionId: objectIdString.optional(),
    discountAmount: z.number().min(0).max(10000000).optional().default(0),
    fineAmount: z.number().min(0).max(10000000).optional().default(0),
    dueDate: dateInput.optional(),
    notes: z.string().trim().max(500).optional().default(''),
  })
  .refine((data) => Boolean(data.studentId || data.classId), {
    message: 'Provide either studentId or classId to assign fees',
  });

const recordManualPaymentSchema = z.object({
  studentFeeId: objectIdString,
  amount: z.number().positive('Payment amount must be greater than zero').max(10000000),
  paymentMode: z.enum(['cash', 'bank_transfer', 'upi', 'cheque', 'card']),
  referenceNumber: z.string().trim().max(120).optional().default(''),
  paidAt: dateInput.optional(),
  remarks: z.string().trim().max(500).optional().default(''),
});

const initiateRazorpayOrderSchema = z.object({
  studentFeeId: objectIdString,
  amount: z.number().positive().max(10000000),
});

const verifyRazorpayPaymentSchema = z.object({
  studentFeeId: objectIdString,
  razorpayOrderId: z.string().trim().min(4).max(120),
  razorpayPaymentId: z.string().trim().min(4).max(120),
  razorpaySignature: z.string().trim().min(10).max(200),
});

const createExpenseSchema = z.object({
  academicSessionId: objectIdString.nullable().optional(),
  title: z.string().trim().min(2).max(160),
  category: z.enum(['utilities', 'maintenance', 'supplies', 'events', 'infrastructure', 'other']).optional().default('other'),
  amount: z.number().positive('Expense amount must be greater than zero').max(100000000),
  expenseDate: dateInput,
  paymentMode: z.enum(['cash', 'bank_transfer', 'upi', 'cheque', 'card']).optional().default('cash'),
  vendorName: z.string().trim().max(140).optional().default(''),
  referenceNumber: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(1000).optional().default(''),
});

const updateExpenseSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  category: z.enum(['utilities', 'maintenance', 'supplies', 'events', 'infrastructure', 'other']).optional(),
  amount: z.number().positive().max(100000000).optional(),
  expenseDate: dateInput.optional(),
  paymentMode: z.enum(['cash', 'bank_transfer', 'upi', 'cheque', 'card']).optional(),
  vendorName: z.string().trim().max(140).optional(),
  referenceNumber: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
});

module.exports = {
  createFeeStructureSchema,
  updateFeeStructureSchema,
  assignStudentFeeSchema,
  recordManualPaymentSchema,
  initiateRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
  createExpenseSchema,
  updateExpenseSchema,
};
