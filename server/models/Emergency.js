const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['SOS', 'VOICE_ALERT', 'LOCATION_ALERT', 'MANUAL'],
    default: 'SOS'
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'RESOLVED', 'CANCELLED'],
    default: 'ACTIVE'
  },
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    address: String,
    accuracy: Number
  },
  audioRecording: {
    url: String,
    duration: Number,
    transcription: String
  },
  description: String,
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'HIGH'
  },
  contactsNotified: [{
    contactId: String,
    name: String,
    phone: String,
    notifiedAt: {
      type: Date,
      default: Date.now
    },
    response: {
      type: String,
      enum: ['PENDING', 'ACKNOWLEDGED', 'RESPONDING', 'IGNORED'],
      default: 'PENDING'
    }
  }],
  resolvedBy: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date,
    resolutionNotes: String
  },
  metadata: {
    deviceInfo: String,
    appVersion: String,
    batteryLevel: Number,
    networkType: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
emergencySchema.index({ userId: 1, createdAt: -1 });
emergencySchema.index({ status: 1, createdAt: -1 });
emergencySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Emergency', emergencySchema); 