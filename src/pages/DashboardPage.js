import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaExclamationTriangle, 
  FaMapMarkerAlt, 
  FaMicrophone, 
  FaComments, 
  FaVideo, 
  FaShieldAlt, 
  FaUser, 
  FaCog,
  FaBell,
  FaHistory,
  FaPhone,
  FaEnvelope,
  FaMap,
  FaBook,
  FaChartLine
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useLocation } from '../contexts/LocationContext';
import { useEmergency } from '../contexts/EmergencyContext';
import { useVoice } from '../contexts/VoiceContext';
import { useAI } from '../contexts/AIContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './DashboardPage.css';

const DashboardPage = () => {
  const { currentUser, userProfile } = useAuth();
  const { currentLocation, isTracking, startLocationTracking, stopLocationTracking } = useLocation();
  const { isEmergencyActive, countdown, triggerSOS, emergencyContacts } = useEmergency();
  const { isListening, startListening, stopListening, transcript } = useVoice();
  const { isMonitoring, startMonitoring, stopMonitoring, riskLevel } = useAI();
  
  const [quickStats, setQuickStats] = useState({
    alertsSent: 0,
    locationShares: 0,
    voiceCommands: 0,
    threatsDetected: 0
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Load dashboard data
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Mock data loading
      setQuickStats({
        alertsSent: 3,
        locationShares: 12,
        voiceCommands: 8,
        threatsDetected: 2
      });

      setRecentActivity([
        {
          id: 1,
          type: 'sos',
          message: 'SOS alert sent to emergency contacts',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          status: 'resolved'
        },
        {
          id: 2,
          type: 'location',
          message: 'Location shared with emergency contacts',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
          status: 'active'
        },
        {
          id: 3,
          type: 'voice',
          message: 'Voice command detected: "Help me"',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
          status: 'resolved'
        },
        {
          id: 4,
          type: 'ai',
          message: 'High risk message detected',
          timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
          status: 'resolved'
        }
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSOSTrigger = async () => {
    try {
      await triggerSOS();
    } catch (error) {
      console.error('Error triggering SOS:', error);
    }
  };

  const handleLocationToggle = () => {
    if (isTracking) {
      stopLocationTracking();
    } else {
      startLocationTracking();
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleAIToggle = () => {
    if (isMonitoring) {
      stopMonitoring();
    } else {
      startMonitoring();
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'sos':
        return <FaExclamationTriangle className="activity-icon sos" />;
      case 'location':
        return <FaMapMarkerAlt className="activity-icon location" />;
      case 'voice':
        return <FaMicrophone className="activity-icon voice" />;
      case 'ai':
        return <FaComments className="activity-icon ai" />;
      default:
        return <FaBell className="activity-icon" />;
    }
  };

  const getActivityStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'status-active';
      case 'resolved':
        return 'status-resolved';
      case 'pending':
        return 'status-pending';
      default:
        return '';
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes} minutes ago`;
    } else if (hours < 24) {
      return `${hours} hours ago`;
    } else {
      return `${days} days ago`;
    }
  };

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <LoadingSpinner size="large" color="primary" />
        <p>Loading your safety dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Emergency Status Banner */}
      {isEmergencyActive && (
        <div className="emergency-banner">
          <FaExclamationTriangle />
          <div className="emergency-info">
            <h3>Emergency Active</h3>
            <p>Countdown: {countdown}s remaining</p>
          </div>
          <button className="btn btn-danger">Cancel Emergency</button>
        </div>
      )}

      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>Welcome back, {userProfile?.firstName || 'User'}!</h1>
          <p>Your safety is our priority. Here's your current status:</p>
        </div>
        <div className="user-profile">
          <div className="profile-avatar">
            <FaUser />
          </div>
          <div className="profile-info">
            <h3>{userProfile?.firstName} {userProfile?.lastName}</h3>
            <p>{currentUser?.email}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-grid">
          <button 
            className={`action-card emergency ${isEmergencyActive ? 'active' : ''}`}
            onClick={handleSOSTrigger}
            disabled={isEmergencyActive}
          >
            <FaExclamationTriangle />
            <h3>SOS Alert</h3>
            <p>Send emergency alert</p>
          </button>

          <button 
            className={`action-card location ${isTracking ? 'active' : ''}`}
            onClick={handleLocationToggle}
          >
            <FaMapMarkerAlt />
            <h3>Location Tracking</h3>
            <p>{isTracking ? 'Stop tracking' : 'Start tracking'}</p>
          </button>

          <button 
            className={`action-card voice ${isListening ? 'active' : ''}`}
            onClick={handleVoiceToggle}
          >
            <FaMicrophone />
            <h3>Voice Commands</h3>
            <p>{isListening ? 'Listening...' : 'Start listening'}</p>
          </button>

          <button 
            className={`action-card ai ${isMonitoring ? 'active' : ''}`}
            onClick={handleAIToggle}
          >
            <FaComments />
            <h3>AI Monitoring</h3>
            <p>{isMonitoring ? 'Monitoring active' : 'Start monitoring'}</p>
          </button>
        </div>
      </div>

      {/* Current Status */}
      <div className="status-section">
        <h2>Current Status</h2>
        <div className="status-grid">
          <div className="status-card">
            <div className="status-header">
              <FaMapMarkerAlt />
              <h3>Location</h3>
            </div>
            <div className="status-content">
              {currentLocation ? (
                <>
                  <p className="location-text">
                    {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                  </p>
                  <span className={`status-badge ${isTracking ? 'active' : 'inactive'}`}>
                    {isTracking ? 'Tracking' : 'Not tracking'}
                  </span>
                </>
              ) : (
                <p>Location not available</p>
              )}
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaMicrophone />
              <h3>Voice Recognition</h3>
            </div>
            <div className="status-content">
              {isListening && transcript && (
                <p className="transcript-text">"{transcript}"</p>
              )}
              <span className={`status-badge ${isListening ? 'active' : 'inactive'}`}>
                {isListening ? 'Listening' : 'Not listening'}
              </span>
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaComments />
              <h3>AI Monitoring</h3>
            </div>
            <div className="status-content">
              <p>Risk Level: <span className={`risk-level ${riskLevel}`}>{riskLevel}</span></p>
              <span className={`status-badge ${isMonitoring ? 'active' : 'inactive'}`}>
                {isMonitoring ? 'Monitoring' : 'Not monitoring'}
              </span>
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaUser />
              <h3>Emergency Contacts</h3>
            </div>
            <div className="status-content">
              <p>{emergencyContacts.length} contacts saved</p>
              <span className="status-badge active">Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stats-section">
        <h2>Quick Stats</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <FaExclamationTriangle className="stat-icon sos" />
            <div className="stat-content">
              <h3>{quickStats.alertsSent}</h3>
              <p>SOS Alerts Sent</p>
            </div>
          </div>

          <div className="stat-card">
            <FaMapMarkerAlt className="stat-icon location" />
            <div className="stat-content">
              <h3>{quickStats.locationShares}</h3>
              <p>Location Shares</p>
            </div>
          </div>

          <div className="stat-card">
            <FaMicrophone className="stat-icon voice" />
            <div className="stat-content">
              <h3>{quickStats.voiceCommands}</h3>
              <p>Voice Commands</p>
            </div>
          </div>

          <div className="stat-card">
            <FaComments className="stat-icon ai" />
            <div className="stat-content">
              <h3>{quickStats.threatsDetected}</h3>
              <p>Threats Detected</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="activity-section">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {recentActivity.map(activity => (
            <div key={activity.id} className="activity-item">
              <div className="activity-icon-wrapper">
                {getActivityIcon(activity.type)}
              </div>
              <div className="activity-content">
                <p className="activity-message">{activity.message}</p>
                <span className={`activity-status ${getActivityStatusColor(activity.status)}`}>
                  {activity.status}
                </span>
              </div>
              <div className="activity-time">
                {formatTimestamp(activity.timestamp)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="navigation-section">
        <h2>Quick Navigation</h2>
        <div className="nav-grid">
          <Link to="/sos" className="nav-card">
            <FaExclamationTriangle />
            <h3>SOS Center</h3>
            <p>Emergency alerts & contacts</p>
          </Link>

          <Link to="/location" className="nav-card">
            <FaMapMarkerAlt />
            <h3>Location Tracking</h3>
            <p>Real-time location sharing</p>
          </Link>

          <Link to="/voice" className="nav-card">
            <FaMicrophone />
            <h3>Voice Commands</h3>
            <p>Voice-activated features</p>
          </Link>

          <Link to="/ai-chat" className="nav-card">
            <FaComments />
            <h3>AI Chat Monitor</h3>
            <p>Message threat detection</p>
          </Link>

          <Link to="/recording" className="nav-card">
            <FaVideo />
            <h3>Recording</h3>
            <p>Audio/video evidence</p>
          </Link>

          <Link to="/nearby-help" className="nav-card">
            <FaMap />
            <h3>Nearby Help</h3>
            <p>Find safe zones & help</p>
          </Link>

          <Link to="/safety-tips" className="nav-card">
            <FaBook />
            <h3>Safety Tips</h3>
            <p>Knowledge & resources</p>
          </Link>

          <Link to="/profile" className="nav-card">
            <FaCog />
            <h3>Settings</h3>
            <p>Account & preferences</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage; 