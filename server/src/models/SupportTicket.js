const mongoose = require('mongoose');

const supportTicketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    institutionName: { type: String, default: '', trim: true },
    category: {
      type: String,
      enum: ['installation', 'bug_report', 'account_access', 'billing', 'integration', 'general'],
      default: 'general',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'awaiting_response', 'resolved', 'closed'],
      default: 'open',
    },
    resolutionNotes: { type: String, default: '' },
    source: {
      type: String,
      enum: ['website', 'erp'],
      default: 'website',
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      default: null,
    },
    createdByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErpUser',
      default: null,
    },
  },
  { timestamps: true, collection: 'SupportTickets' }
);

supportTicketSchema.index({ ticketNumber: 1, email: 1 });
supportTicketSchema.index({ createdAt: -1, status: 1 });
supportTicketSchema.index({ schoolId: 1, createdAt: -1 });

module.exports = mongoose.model('SupportTicket', supportTicketSchema);
