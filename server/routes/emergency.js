const express = require('express');
const { body, validationResult } = require('express-validator');
const Emergency = require('../models/Emergency');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Create emergency alert
router.post('/alert', auth, [
  body('type').isIn(['SOS', 'VOICE_ALERT', 'LOCATION_ALERT', 'MANUAL']),
  body('location.latitude').isFloat(),
  body('location.longitude').isFloat(),
  body('description').optional().trim(),
  body('severity').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, location, description, severity, audioRecording } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const emergency = new Emergency({
      userId: req.user.userId,
      type,
      location,
      description,
      severity: severity || 'HIGH',
      audioRecording,
      contactsNotified: user.emergencyContacts.map(contact => ({
        contactId: contact._id,
        name: contact.name,
        phone: contact.phone
      }))
    });

    await emergency.save();

    // TODO: Send notifications to emergency contacts
    // TODO: Integrate with SMS/email services

    res.status(201).json({
      message: 'Emergency alert created successfully',
      emergency
    });
  } catch (error) {
    console.error('Create emergency alert error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's emergency alerts
router.get('/alerts', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = { userId: req.user.userId };
    if (status) query.status = status;

    const emergencies = await Emergency.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'displayName email');

    const total = await Emergency.countDocuments(query);

    res.json({
      emergencies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get emergency alerts error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get specific emergency alert
router.get('/alerts/:alertId', auth, async (req, res) => {
  try {
    const { alertId } = req.params;
    
    const emergency = await Emergency.findOne({
      _id: alertId,
      userId: req.user.userId
    }).populate('userId', 'displayName email');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency alert not found' });
    }

    res.json({ emergency });
  } catch (error) {
    console.error('Get emergency alert error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update emergency alert status
router.put('/alerts/:alertId/status', auth, [
  body('status').isIn(['ACTIVE', 'RESOLVED', 'CANCELLED']),
  body('resolutionNotes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { alertId } = req.params;
    const { status, resolutionNotes } = req.body;

    const emergency = await Emergency.findOne({
      _id: alertId,
      userId: req.user.userId
    });

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency alert not found' });
    }

    emergency.status = status;
    if (status === 'RESOLVED') {
      emergency.resolvedBy = {
        userId: req.user.userId,
        resolvedAt: new Date(),
        resolutionNotes
      };
    }

    await emergency.save();

    res.json({
      message: 'Emergency alert status updated successfully',
      emergency
    });
  } catch (error) {
    console.error('Update emergency alert status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update contact response
router.put('/alerts/:alertId/contacts/:contactId/response', auth, [
  body('response').isIn(['PENDING', 'ACKNOWLEDGED', 'RESPONDING', 'IGNORED'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { alertId, contactId } = req.params;
    const { response } = req.body;

    const emergency = await Emergency.findOne({
      _id: alertId,
      userId: req.user.userId
    });

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency alert not found' });
    }

    const contact = emergency.contactsNotified.id(contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    contact.response = response;
    await emergency.save();

    res.json({
      message: 'Contact response updated successfully',
      contact
    });
  } catch (error) {
    console.error('Update contact response error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get emergency statistics
router.get('/statistics', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { userId: req.user.userId };
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const totalAlerts = await Emergency.countDocuments(query);
    const activeAlerts = await Emergency.countDocuments({ ...query, status: 'ACTIVE' });
    const resolvedAlerts = await Emergency.countDocuments({ ...query, status: 'RESOLVED' });

    const alertsByType = await Emergency.aggregate([
      { $match: query },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const alertsBySeverity = await Emergency.aggregate([
      { $match: query },
      { $group: { _id: '$severity', count: { $sum: 1 } } }
    ]);

    res.json({
      totalAlerts,
      activeAlerts,
      resolvedAlerts,
      alertsByType,
      alertsBySeverity
    });
  } catch (error) {
    console.error('Get emergency statistics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 