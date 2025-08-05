import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LocationProvider } from './contexts/LocationContext';
import { EmergencyProvider } from './contexts/EmergencyContext';
import { VoiceProvider } from './contexts/VoiceContext';
import { AIProvider } from './contexts/AIContext';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';

// Pages
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import SOSPage from './pages/SOSPage';
import LocationPage from './pages/LocationPage';
import VoicePage from './pages/VoicePage';
import AIChatPage from './pages/AIChatPage';
import RecordingPage from './pages/RecordingPage';
import SafetyTipsPage from './pages/SafetyTipsPage';
import NearbyHelpPage from './pages/NearbyHelpPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

// Protected Route Component
import ProtectedRoute from './components/auth/ProtectedRoute';

// Styles
import './App.css';

function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <EmergencyProvider>
          <VoiceProvider>
            <AIProvider>
              <div className="App">
                <Navbar />
                <main className="main-content">
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    
                    {/* Protected Routes */}
                    <Route path="/dashboard" element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/sos" element={
                      <ProtectedRoute>
                        <SOSPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/location" element={
                      <ProtectedRoute>
                        <LocationPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/voice" element={
                      <ProtectedRoute>
                        <VoicePage />
                      </ProtectedRoute>
                    } />
                    <Route path="/ai-chat" element={
                      <ProtectedRoute>
                        <AIChatPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/recording" element={
                      <ProtectedRoute>
                        <RecordingPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/safety-tips" element={<SafetyTipsPage />} />
                    <Route path="/nearby-help" element={<NearbyHelpPage />} />
                    <Route path="/profile" element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    } />
                    
                    {/* 404 Route */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </main>
                <Footer />
                <LoadingSpinner />
              </div>
            </AIProvider>
          </VoiceProvider>
        </EmergencyProvider>
      </LocationProvider>
    </AuthProvider>
  );
}

export default App; 