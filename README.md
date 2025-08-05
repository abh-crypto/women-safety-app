# 🛡️ Women Safety App

An AI-powered web application designed to enhance women's safety through real-time location tracking, emergency alerts, voice recognition, and intelligent threat detection.

## 🌟 Features

### 🔴 One-Click SOS Alert
- Instant emergency button for immediate help
- Automatic location sharing with emergency contacts
- SMS, email, and phone call alerts
- Configurable countdown timer

### 📍 Live Location Tracking
- Real-time GPS tracking with Google Maps integration
- Location history and route visualization
- Automatic location sharing during emergencies
- Privacy controls and location permissions

### 🗣️ Voice-Activated Emergency
- Hands-free emergency activation
- Customizable wake words ("Help me", "Save me", etc.)
- Voice command recognition using Web Speech API
- Silent mode for discreet activation

### 🤖 AI Chat Monitoring
- Real-time message analysis for harassment detection
- Threat level assessment using NLP
- Automatic alerts for high-risk situations
- Evidence collection and export

### 📷 Automatic Recording
- Audio/video recording during emergencies
- Cloud storage for evidence preservation
- Automatic upload to secure storage
- Privacy-protected recording controls

### 🏥 Nearby Safe Zones
- Integration with Google Maps API
- Police stations, hospitals, and help centers
- Emergency contact information
- Route planning to safe locations

### 📘 Knowledge Center
- Safety tips and best practices
- Legal rights and resources
- Emergency contact directories
- Self-defense information

## 🛠️ Tech Stack

### Frontend
- **React.js** - Modern UI framework
- **React Router** - Navigation and routing
- **React Icons** - Icon library
- **React Hot Toast** - Notifications
- **Styled Components** - CSS-in-JS styling

### Backend & Services
- **Firebase** - Authentication and database
- **Google Maps API** - Location services
- **Twilio** - SMS and voice calls
- **TensorFlow.js** - AI/ML capabilities

### Key Libraries
- **@tensorflow/tfjs** - Machine learning
- **react-speech-recognition** - Voice commands
- **react-webcam** - Video recording
- **react-audio-voice-recorder** - Audio recording

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Firebase project setup
- Google Maps API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/women-safety-app.git
   cd women-safety-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 📱 Usage

### For Users

1. **Sign Up/Login**
   - Create an account or sign in
   - Complete your profile setup

2. **Add Emergency Contacts**
   - Navigate to SOS page
   - Add trusted contacts with phone/email
   - Configure alert preferences

3. **Configure Settings**
   - Enable/disable features
   - Set voice activation preferences
   - Configure location sharing

4. **Use Safety Features**
   - Press SOS button for emergencies
   - Use voice commands for hands-free activation
   - Monitor chat messages for threats
   - Track your location in real-time

### For Developers

1. **Project Structure**
   ```
   src/
   ├── components/          # Reusable UI components
   ├── contexts/           # React context providers
   ├── pages/             # Page components
   ├── firebase/          # Firebase configuration
   └── utils/             # Utility functions
   ```

2. **Key Components**
   - `SOSPage` - Emergency alert system
   - `LocationPage` - GPS tracking
   - `VoicePage` - Voice recognition
   - `AIChatPage` - Message monitoring

3. **Context Providers**
   - `AuthContext` - User authentication
   - `EmergencyContext` - SOS functionality
   - `LocationContext` - GPS services
   - `VoiceContext` - Speech recognition
   - `AIContext` - AI monitoring

## 🔧 Configuration

### Firebase Setup
1. Create a Firebase project
2. Enable Authentication (Email/Password)
3. Set up Firestore database
4. Configure storage rules

### Google Maps API
1. Create a Google Cloud project
2. Enable Maps JavaScript API
3. Enable Geocoding API
4. Generate API key with restrictions

### Twilio Setup (Optional)
1. Create Twilio account
2. Get Account SID and Auth Token
3. Configure phone numbers
4. Set up webhook endpoints

## 🎨 Customization

### Styling
- Modify CSS variables in `src/index.css`
- Update color scheme and typography
- Customize component styles

### Features
- Enable/disable features in context providers
- Modify AI detection sensitivity
- Customize voice commands
- Adjust emergency alert settings

## 🔒 Security Features

- **Authentication** - Firebase Auth with email/password
- **Data Encryption** - All sensitive data encrypted
- **Privacy Controls** - User-controlled data sharing
- **Secure Storage** - Firebase Firestore with security rules
- **HTTPS Only** - Secure connections required

## 📊 Performance

- **Lazy Loading** - Components loaded on demand
- **Optimized Images** - WebP format with fallbacks
- **Code Splitting** - Bundle size optimization
- **Caching** - Service worker for offline support
- **Compression** - Gzip compression enabled

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run e2e tests
npm run test:e2e
```

## 📦 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Upload dist folder to Netlify
```

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React.js community for the amazing framework
- Firebase team for backend services
- Google Maps API for location services
- TensorFlow.js for AI capabilities
- All contributors and supporters

## 📞 Support

- **Email**: support@womensafety.com
- **Documentation**: [Wiki](https://github.com/your-username/women-safety-app/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/women-safety-app/issues)

## 🚨 Emergency

If you're in immediate danger, please contact your local emergency services:
- **Police**: 100 (India)
- **Women Helpline**: 1091 (India)
- **Ambulance**: 102 (India)

---

**Made with ❤️ for women's safety and empowerment** 