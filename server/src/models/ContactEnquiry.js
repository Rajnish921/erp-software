const mongoose = require('mongoose');

const contactEnquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    organization: { type: String, default: '', trim: true },
    enquiryType: {
      type: String,
      required: true,
      enum: ['business', 'sales', 'support', 'partnership', 'software_access', 'general'],
      default: 'general',
    },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['new', 'in_progress', 'resolved', 'archived'], default: 'new' },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true, collection: 'ContactEnquiries' }
);

contactEnquirySchema.index({ createdAt: -1, enquiryType: 1, status: 1 });

module.exports = mongoose.model('ContactEnquiry', contactEnquirySchema);
