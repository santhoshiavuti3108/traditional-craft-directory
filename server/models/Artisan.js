const mongoose = require('mongoose');

const artworkImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true }
  },
  { _id: false }
);

const artisanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    craft: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Craft',
      default: null
    },
    craftName: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    craftCategory: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    specialization: {
      type: String,
      required: true,
      trim: true
    },
    yearsOfExperience: {
      type: Number,
      required: true,
      min: 0,
      max: 120
    },
    region: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    culturalOrigin: {
      type: String,
      required: true,
      trim: true
    },
    workshopAddress: {
      type: String,
      required: true,
      trim: true
    },
    background: {
      type: String,
      required: true,
      trim: true
    },
    techniquesUsed: {
      type: String,
      required: true,
      trim: true
    },
    contactInfo: {
      phone: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      websiteOrSocial: { type: String, default: '', trim: true },
      preferredContactMethod: {
        type: String,
        enum: ['Phone / WhatsApp', 'Email', 'In-Person Workshop Visit', 'Cooperative Office'],
        default: 'Phone / WhatsApp'
      }
    },
    artworkImages: {
      type: [artworkImageSchema],
      default: []
    },
    giTagNumber: {
      type: String,
      default: '',
      trim: true
    },
    verified: {
      type: Boolean,
      default: false,
      index: true
    },
    verificationNotes: {
      type: String,
      default: '',
      trim: true
    },
    accuracyStatus: {
      type: String,
      enum: ['accurate', 'needs_review', 'updated'],
      default: 'accurate'
    },
    accuracyNotes: {
      type: String,
      default: '',
      trim: true
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    inquiryCount: {
      type: Number,
      default: 0,
      min: 0
    },
    featured: {
      type: Boolean,
      default: false
    },
    submittedBy: {
      type: String,
      enum: ['artisan', 'cooperative', 'admin'],
      default: 'artisan'
    }
  },
  { timestamps: true }
);

artisanSchema.index({
  name: 'text',
  craftName: 'text',
  craftCategory: 'text',
  specialization: 'text',
  region: 'text',
  culturalOrigin: 'text',
  techniquesUsed: 'text'
});

module.exports = mongoose.model('Artisan', artisanSchema);
