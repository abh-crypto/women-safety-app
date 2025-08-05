# MongoDB Setup Guide

**Note: This project has been migrated from Firebase to MongoDB. The original Firebase setup has been replaced with a MongoDB backend.**

## Current Architecture

The Women Safety App now uses:
- **Backend**: Node.js/Express with MongoDB
- **Authentication**: JWT-based authentication
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: React with custom API client

## Quick Start

### 1. Install MongoDB
```bash
# Windows: Download from https://www.mongodb.com/try/download/community
# macOS: brew install mongodb-community
# Linux: Follow MongoDB installation guide
```

### 2. Start MongoDB
```bash
mongod
```

### 3. Setup Backend
```bash
cd server
npm install
cp env.example .env
# Edit .env with your configuration
npm start
```

### 4. Setup Frontend
```bash
npm install
npm start
```

## Migration Details

The app has been successfully migrated from Firebase to MongoDB with the following benefits:

### Advantages of MongoDB Migration
- ✅ **Full Control**: Complete control over data and queries
- ✅ **Cost Effective**: No Firebase usage limits or costs
- ✅ **Scalability**: MongoDB handles large datasets efficiently
- ✅ **Privacy**: Data stays on your servers
- ✅ **Flexibility**: Easy to modify schemas and add features

### Key Changes
- **Authentication**: Firebase Auth → JWT Authentication
- **Database**: Firestore → MongoDB with Mongoose
- **Storage**: Firebase Storage → Local file system (configurable)
- **API**: Firebase SDK → Custom RESTful API

## Documentation

For detailed setup instructions, see:
- [MONGODB_MIGRATION.md](./MONGODB_MIGRATION.md) - Complete migration guide
- [README.md](./README.md) - Main project documentation

## Support

If you need help with the MongoDB setup:
1. Check the migration guide
2. Review server logs for errors
3. Verify MongoDB is running
4. Check environment variables

---

*This file was previously Firebase_SETUP.md but has been updated to reflect the MongoDB migration.* 