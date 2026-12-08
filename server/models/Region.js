const mongoose = require('mongoose');

const regionSchema = new mongoose.Schema(
  {
    state: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    culturalZone: {
      type: String,
      default: 'India',
      trim: true
    },
    keyClusters: {
      type: [String],
      default: []
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Region', regionSchema);
