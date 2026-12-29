const mongoose = require('mongoose');

const demoRequestSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    collegeName: { type: String, required: true, trim: true },
    officialEmail: { type: String, required: true, lowercase: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    institutionType: {
      type: String,
      required: true,
      enum: ['University', 'Autonomous College', 'Affiliated College', 'Engineering / Polytechnic', 'Medical / Pharmacy', 'Degree / Arts & Science', 'Group of Institutions', 'Other'],
    },
    studentCount: { type: String, required: true, trim: true },
    teacherCount: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    interestedModules: [{ type: String, trim: true }],
    preferredDemoDate: { type: Date },
    additionalRequirements: { type: String, default: '' },
    status: { type: String, enum: ['new', 'contacted', 'scheduled', 'completed', 'archived'], default: 'new' },
    adminNotes: { type: String, default: '' },
    sourcePage: { type: String, default: '/demo' },
  },
  { timestamps: true, collection: 'DemoRequests' }
);

demoRequestSchema.index({ createdAt: -1, status: 1 });

module.exports = mongoose.model('DemoRequest', demoRequestSchema);
