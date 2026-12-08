const mongoose = require('mongoose');

const craftSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    region: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    clusterLocation: {
      type: String,
      required: true,
      trim: true
    },
    giTagStatus: {
      type: String,
      default: 'Traditional Heritage Craft',
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    techniques: {
      type: String,
      required: true,
      trim: true
    },
    materials: {
      type: [String],
      default: []
    },
    historicalOrigin: {
      type: String,
      default: '',
      trim: true
    },
    imageUrl: {
      type: String,
      default: ''
    },
    featured: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

craftSchema.index({ name: 'text', category: 'text', region: 'text', description: 'text', techniques: 'text' });

module.exports = mongoose.model('Craft', craftSchema);
