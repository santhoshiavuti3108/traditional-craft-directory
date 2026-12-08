const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Artisan',
      required: true,
      index: true
    },
    artisanName: {
      type: String,
      required: true,
      trim: true
    },
    craftName: {
      type: String,
      default: '',
      trim: true
    },
    senderName: {
      type: String,
      required: true,
      trim: true
    },
    senderEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    senderPhone: {
      type: String,
      default: '',
      trim: true
    },
    senderOrganization: {
      type: String,
      default: '',
      trim: true
    },
    inquiryType: {
      type: String,
      enum: [
        'Direct Sourcing / Bulk Order',
        'Research / Academic Study',
        'Workshop Visit',
        'Institutional Collaboration',
        'Custom Commission'
      ],
      default: 'Direct Sourcing / Bulk Order'
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'forwarded', 'resolved', 'flagged'],
      default: 'new',
      index: true
    },
    adminNotes: {
      type: String,
      default: '',
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inquiry', inquirySchema);
