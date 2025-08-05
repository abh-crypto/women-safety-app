const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add emergency contact
router.post('/emergency-contacts', auth, [
  body('name').trim().isLength({ min: 2 }),
  body('phone').trim().notEmpty(),
  body('relationship').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, phone, relationship } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const newContact = {
      name,
      phone,
      relationship: relationship || 'Family'
    };

    user.emergencyContacts.push(newContact);
    await user.save();

    res.status(201).json({
      message: 'Emergency contact added successfully',
      contact: newContact,
      emergencyContacts: user.emergencyContacts
    });
  } catch (error) {
    console.error('Add emergency contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update emergency contact
router.put('/emergency-contacts/:contactId', auth, [
  body('name').optional().trim().isLength({ min: 2 }),
  body('phone').optional().trim().notEmpty(),
  body('relationship').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contactId } = req.params;
    const { name, phone, relationship } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const contact = user.emergencyContacts.id(contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Emergency contact not found' });
    }

    if (name) contact.name = name;
    if (phone) contact.phone = phone;
    if (relationship) contact.relationship = relationship;

    await user.save();

    res.json({
      message: 'Emergency contact updated successfully',
      contact,
      emergencyContacts: user.emergencyContacts
    });
  } catch (error) {
    console.error('Update emergency contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove emergency contact
router.delete('/emergency-contacts/:contactId', auth, async (req, res) => {
  try {
    const { contactId } = req.params;
    
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const contact = user.emergencyContacts.id(contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Emergency contact not found' });
    }

    contact.remove();
    await user.save();

    res.json({
      message: 'Emergency contact removed successfully',
      emergencyContacts: user.emergencyContacts
    });
  } catch (error) {
    console.error('Remove emergency contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user preferences
router.put('/preferences', auth, [
  body('locationSharing').optional().isBoolean(),
  body('voiceActivation').optional().isBoolean(),
  body('autoRecording').optional().isBoolean(),
  body('notifications').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.preferences = { ...user.preferences, ...req.body };
    await user.save();

    res.json({
      message: 'Preferences updated successfully',
      preferences: user.preferences
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Generate new emergency code
router.post('/emergency-code', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const emergencyCode = user.generateEmergencyCode();
    await user.save();

    res.json({
      message: 'Emergency code generated successfully',
      emergencyCode
    });
  } catch (error) {
    console.error('Generate emergency code error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete account
router.delete('/account', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await User.findByIdAndDelete(req.user.userId);

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 