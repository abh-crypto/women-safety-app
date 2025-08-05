# MongoDB Migration Guide

This guide explains how to migrate from Firebase to MongoDB for the Women Safety App.

## Overview

The app has been successfully migrated from Firebase to MongoDB with the following changes:

### Backend Changes
- **Express.js Server**: New Node.js/Express backend with MongoDB integration
- **MongoDB Models**: User, Emergency, and Location models with proper schemas
- **JWT Authentication**: Replaced Firebase Auth with JWT-based authentication
- **RESTful API**: Complete API endpoints for all app functionality

### Frontend Changes
- **API Client**: New API client to replace Firebase SDK
- **AuthContext**: Updated to use MongoDB backend instead of Firebase
- **Error Handling**: Improved error handling for MongoDB responses

## Setup Instructions

### 1. Install MongoDB
Make sure MongoDB is installed and running on your system:
- **Windows**: Download from [MongoDB website](https://www.mongodb.com/try/download/community)
- **macOS**: `brew install mongodb-community`
- **Linux**: Follow [MongoDB installation guide](https://docs.mongodb.com/manual/installation/)

### 2. Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env file with your configuration
# - Set MONGODB_URI to your MongoDB connection string
# - Set JWT_SECRET to a secure random string
# - Configure other optional services (email, SMS)

# Start the server
npm start
```

### 3. Frontend Setup
```bash
# Install dependencies (Firebase removed)
npm install

# Start the React app
npm start
```

## Environment Variables

### Backend (.env)
```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/women-safety-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Configuration
PORT=5000
NODE_ENV=development

# Client URL (for CORS)
CLIENT_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout

### Users
- `GET /api/users/profile` - Get user profile
- `POST /api/users/emergency-contacts` - Add emergency contact
- `PUT /api/users/emergency-contacts/:id` - Update emergency contact
- `DELETE /api/users/emergency-contacts/:id` - Remove emergency contact
- `PUT /api/users/preferences` - Update user preferences
- `POST /api/users/emergency-code` - Generate emergency code

### Emergency
- `POST /api/emergency/alert` - Create emergency alert
- `GET /api/emergency/alerts` - Get user's emergency alerts
- `GET /api/emergency/alerts/:id` - Get specific emergency alert
- `PUT /api/emergency/alerts/:id/status` - Update emergency status
- `GET /api/emergency/statistics` - Get emergency statistics

### Location
- `POST /api/location/track` - Track user location
- `GET /api/location/history` - Get location history
- `GET /api/location/current` - Get current location
- `GET /api/location/nearby` - Find nearby users
- `GET /api/location/statistics` - Get location statistics

## Database Schema

### User Model
```javascript
{
  email: String,
  password: String (hashed),
  displayName: String,
  phone: String,
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String,
    isActive: Boolean
  }],
  preferences: {
    locationSharing: Boolean,
    voiceActivation: Boolean,
    autoRecording: Boolean,
    notifications: Boolean
  },
  profile: {
    avatar: String,
    dateOfBirth: Date,
    address: String,
    emergencyCode: String
  }
}
```

### Emergency Model
```javascript
{
  userId: ObjectId,
  type: String (SOS, VOICE_ALERT, LOCATION_ALERT, MANUAL),
  status: String (ACTIVE, RESOLVED, CANCELLED),
  location: {
    latitude: Number,
    longitude: Number,
    address: String,
    accuracy: Number
  },
  audioRecording: {
    url: String,
    duration: Number,
    transcription: String
  },
  description: String,
  severity: String (LOW, MEDIUM, HIGH, CRITICAL),
  contactsNotified: [{
    contactId: String,
    name: String,
    phone: String,
    notifiedAt: Date,
    response: String
  }]
}
```

### Location Model
```javascript
{
  userId: ObjectId,
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formatted: String
  },
  accuracy: Number,
  speed: Number,
  heading: Number,
  altitude: Number,
  isEmergency: Boolean,
  metadata: Object
}
```

## Key Benefits of MongoDB Migration

1. **Full Control**: Complete control over data structure and queries
2. **Cost Effective**: No Firebase usage limits or costs
3. **Scalability**: MongoDB can handle large datasets efficiently
4. **Flexibility**: Easy to modify schemas and add new features
5. **Offline Support**: Can implement offline-first functionality
6. **Privacy**: Data stays on your servers, not third-party services

## Migration Checklist

- [x] Remove Firebase dependencies
- [x] Create MongoDB models
- [x] Implement JWT authentication
- [x] Create RESTful API endpoints
- [x] Update frontend AuthContext
- [x] Create API client
- [x] Update error handling
- [x] Test authentication flow
- [x] Test emergency alerts
- [x] Test location tracking

## Next Steps

1. **Email Integration**: Implement password reset with email service
2. **SMS Integration**: Add Twilio for emergency notifications
3. **Real-time Updates**: Implement WebSocket connections
4. **File Upload**: Add image/audio upload functionality
5. **Analytics**: Add user analytics and reporting
6. **Security**: Implement rate limiting and additional security measures

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running: `mongod`
   - Check connection string in .env file
   - Verify MongoDB installation

2. **JWT Token Issues**
   - Check JWT_SECRET in .env file
   - Ensure token is being sent in Authorization header
   - Verify token expiration

3. **CORS Errors**
   - Check CLIENT_URL in backend .env
   - Ensure frontend is running on correct port
   - Verify CORS configuration in server

4. **API Errors**
   - Check server logs for detailed error messages
   - Verify API endpoints are correct
   - Ensure all required fields are provided

## Support

For issues or questions about the MongoDB migration, please check:
1. Server logs for error details
2. MongoDB documentation
3. Express.js documentation
4. JWT documentation 