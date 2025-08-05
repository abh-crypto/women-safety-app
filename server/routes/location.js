const express = require('express');
const { body, validationResult } = require('express-validator');
const Location = require('../models/Location');
const auth = require('../middleware/auth');

const router = express.Router();

// Track user location
router.post('/track', auth, [
  body('coordinates.latitude').isFloat(),
  body('coordinates.longitude').isFloat(),
  body('address').optional().isObject(),
  body('accuracy').optional().isFloat(),
  body('speed').optional().isFloat(),
  body('heading').optional().isFloat(),
  body('altitude').optional().isFloat(),
  body('isEmergency').optional().isBoolean(),
  body('metadata').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      coordinates,
      address,
      accuracy,
      speed,
      heading,
      altitude,
      isEmergency,
      metadata
    } = req.body;

    const location = new Location({
      userId: req.user.userId,
      coordinates,
      address,
      accuracy: accuracy || 0,
      speed: speed || 0,
      heading: heading || 0,
      altitude: altitude || 0,
      isEmergency: isEmergency || false,
      metadata
    });

    await location.save();

    res.status(201).json({
      message: 'Location tracked successfully',
      location
    });
  } catch (error) {
    console.error('Track location error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's location history
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50, startDate, endDate, isEmergency } = req.query;
    
    const query = { userId: req.user.userId };
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (isEmergency !== undefined) {
      query.isEmergency = isEmergency === 'true';
    }

    const locations = await Location.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Location.countDocuments(query);

    res.json({
      locations,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get location history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's current location (latest)
router.get('/current', auth, async (req, res) => {
  try {
    const location = await Location.findOne({ userId: req.user.userId })
      .sort({ createdAt: -1 });

    if (!location) {
      return res.status(404).json({ error: 'No location data found' });
    }

    res.json({ location });
  } catch (error) {
    console.error('Get current location error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get locations within radius (for finding nearby help)
router.get('/nearby', auth, [
  body('latitude').isFloat(),
  body('longitude').isFloat(),
  body('radius').isFloat().default(5000) // 5km default
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { latitude, longitude, radius = 5000 } = req.query;

    const locations = await Location.find({
      coordinates: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: radius
        }
      },
      userId: { $ne: req.user.userId } // Exclude current user
    })
    .populate('userId', 'displayName')
    .sort({ createdAt: -1 })
    .limit(20);

    res.json({ locations });
  } catch (error) {
    console.error('Get nearby locations error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete location history
router.delete('/history', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { userId: req.user.userId };
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const result = await Location.deleteMany(query);

    res.json({
      message: 'Location history deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Delete location history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get location statistics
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

    const totalLocations = await Location.countDocuments(query);
    const emergencyLocations = await Location.countDocuments({ ...query, isEmergency: true });
    
    const averageSpeed = await Location.aggregate([
      { $match: query },
      { $group: { _id: null, avgSpeed: { $avg: '$speed' } } }
    ]);

    const locationByHour = await Location.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalLocations,
      emergencyLocations,
      averageSpeed: averageSpeed[0]?.avgSpeed || 0,
      locationByHour
    });
  } catch (error) {
    console.error('Get location statistics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 