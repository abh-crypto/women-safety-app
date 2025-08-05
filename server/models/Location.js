const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coordinates: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formatted: String
  },
  accuracy: {
    type: Number,
    default: 0
  },
  speed: {
    type: Number,
    default: 0
  },
  heading: {
    type: Number,
    default: 0
  },
  altitude: {
    type: Number,
    default: 0
  },
  isEmergency: {
    type: Boolean,
    default: false
  },
  metadata: {
    batteryLevel: Number,
    networkType: String,
    deviceInfo: String,
    appVersion: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
locationSchema.index({ userId: 1, createdAt: -1 });
locationSchema.index({ coordinates: '2dsphere' });
locationSchema.index({ isEmergency: 1, createdAt: -1 });

module.exports = mongoose.model('Location', locationSchema); 