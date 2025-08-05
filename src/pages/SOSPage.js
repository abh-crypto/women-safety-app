import React, { useState, useEffect } from 'react';
import { useEmergency } from '../contexts/EmergencyContext';
import { useLocation } from '../contexts/LocationContext';
import { useAuth } from '../contexts/AuthContext';
import { testEmergencyContactFlow } from '../utils/emergencyContactTest';
import { 
  FaExclamationTriangle, 
  FaPhone, 
  FaMapMarkerAlt, 
  FaUserFriends,
  FaCog,
  FaTimes,
  FaCheck,
  FaPlus,
  FaTrash,
  FaEdit,
  FaPlay,
  FaStop,
  FaBug
} from 'react-icons/fa';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './SOSPage.css';
import toast from 'react-hot-toast';

const SOSPage = () => {
  const { 
    isEmergencyActive, 
    countdown, 
    triggerSOS, 
    cancelEmergency, 
    resolveEmergency,
    emergencyContacts,
    addEmergencyContact,
    removeEmergencyContact,
    emergencySettings,
    updateEmergencySettings,
    testEmergencyAlert
  } = useEmergency();
  
  const { currentLocation, getCurrentLocation } = useLocation();
  const { currentUser } = useAuth();
  
  const [showAddContact, setShowAddContact] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    email: '',
    relationship: ''
  });

  const handleSOSTrigger = async () => {
    setIsLoading(true);
    try {
      await triggerSOS();
    } catch (error) {
      console.error('SOS trigger error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (newContact.name && newContact.phone) {
      try {
        await addEmergencyContact({
          ...newContact,
          id: Date.now().toString()
        });
        setNewContact({ name: '', phone: '', email: '', relationship: '' });
        setShowAddContact(false);
      } catch (error) {
        console.error('Error adding contact:', error);
        // Error is already handled in the context
      }
    } else {
      toast.error('Please provide at least a name and phone number');
    }
  };

  const handleRemoveContact = async (contactId) => {
    if (window.confirm('Are you sure you want to remove this emergency contact?')) {
      try {
        await removeEmergencyContact(contactId);
      } catch (error) {
        console.error('Error removing contact:', error);
        // Error is already handled in the context
      }
    }
  };

  const handleTestAlert = async () => {
    if (window.confirm('This will send a test alert to all emergency contacts. Continue?')) {
      await testEmergencyAlert();
    }
  };

  const handleTestFlow = async () => {
    try {
      const result = await testEmergencyContactFlow({ currentUser, userProfile }, {
        emergencyContacts,
        addEmergencyContact,
        triggerSOS,
        cancelEmergency,
        isEmergencyActive
      });
      
      if (result) {
        toast.success('Emergency contact flow test passed!');
      } else {
        toast.error('Emergency contact flow test failed. Check console for details.');
      }
    } catch (error) {
      console.error('Test flow error:', error);
      toast.error('Test flow error occurred');
    }
  };

  return (
    <div className="sos-page">
      <div className="container">
        <div className="sos-header">
          <h1>Emergency SOS</h1>
          <p>One-click emergency alert system for immediate help</p>
        </div>

        {/* Emergency Status */}
        {isEmergencyActive && (
          <div className="emergency-status">
            <div className="status-alert">
              <FaExclamationTriangle className="alert-icon" />
              <div className="alert-content">
                <h3>EMERGENCY ACTIVE</h3>
                <p>Emergency alerts are being sent to your contacts</p>
                {countdown > 0 && (
                  <div className="countdown">
                    <span>Alerts will be sent in: {countdown}s</span>
                  </div>
                )}
              </div>
              <button 
                className="btn btn-outline"
                onClick={cancelEmergency}
              >
                Cancel Emergency
              </button>
            </div>
          </div>
        )}

        {/* Main SOS Button */}
        <div className="sos-main">
          <div className="sos-button-container">
            <button
              className={`sos-button ${isEmergencyActive ? 'active' : ''}`}
              onClick={handleSOSTrigger}
              disabled={isLoading || isEmergencyActive}
            >
              {isLoading ? (
                <LoadingSpinner size="small" color="white" />
              ) : (
                <>
                  <FaExclamationTriangle className="sos-icon" />
                  <span className="sos-text">SOS EMERGENCY</span>
                </>
              )}
            </button>
            <p className="sos-description">
              Press this button to instantly alert all your emergency contacts with your current location
            </p>
          </div>
        </div>

        {/* Current Location */}
        <div className="location-section">
          <div className="section-header">
            <h2>Current Location</h2>
            <FaMapMarkerAlt className="section-icon" />
          </div>
          <div className="location-card">
            {currentLocation ? (
              <div className="location-info">
                <div className="location-coordinates">
                  <strong>Coordinates:</strong>
                  <span>{currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}</span>
                </div>
                <div className="location-accuracy">
                  <strong>Accuracy:</strong>
                  <span>{currentLocation.accuracy} meters</span>
                </div>
                <div className="location-time">
                  <strong>Last Updated:</strong>
                  <span>{new Date(currentLocation.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="location-placeholder">
                <p>Location not available</p>
                <button 
                  className="btn btn-secondary"
                  onClick={getCurrentLocation}
                >
                  Get Current Location
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="contacts-section">
          <div className="section-header">
            <h2>Emergency Contacts</h2>
            <FaUserFriends className="section-icon" />
          </div>
          
          <div className="contacts-header">
            <p>These contacts will be notified during emergencies</p>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddContact(true)}
            >
              <FaPlus /> Add Contact
            </button>
          </div>

          <div className="contacts-grid">
            {emergencyContacts.length > 0 ? (
              emergencyContacts.map(contact => (
                <div key={contact.id} className="contact-card">
                  <div className="contact-info">
                    <h3>{contact.name}</h3>
                    <p className="contact-phone">{contact.phone}</p>
                    {contact.email && <p className="contact-email">{contact.email}</p>}
                    {contact.relationship && <p className="contact-relationship">{contact.relationship}</p>}
                  </div>
                  <div className="contact-actions">
                    <button 
                      className="btn btn-outline btn-sm"
                      onClick={() => handleRemoveContact(contact.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-contacts">
                <p>No emergency contacts added yet</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowAddContact(true)}
                >
                  Add Your First Contact
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Debug Information (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="debug-section">
            <div className="section-header">
              <h2>Debug Information</h2>
            </div>
            <div className="debug-content">
              <div className="debug-item">
                <strong>User Profile:</strong>
                <pre>{JSON.stringify(userProfile, null, 2)}</pre>
              </div>
              <div className="debug-item">
                <strong>Emergency Contacts:</strong>
                <pre>{JSON.stringify(emergencyContacts, null, 2)}</pre>
              </div>
              <div className="debug-item">
                <strong>Emergency Settings:</strong>
                <pre>{JSON.stringify(emergencySettings, null, 2)}</pre>
              </div>
            </div>
          </div>
        )}

        {/* Emergency Settings */}
        <div className="settings-section">
          <div className="section-header">
            <h2>Emergency Settings</h2>
            <FaCog className="section-icon" />
          </div>
          
          <div className="settings-grid">
            <div className="setting-card">
              <div className="setting-header">
                <h3>Alert Methods</h3>
                <button 
                  className="btn btn-outline btn-sm"
                  onClick={() => setShowSettings(true)}
                >
                  <FaEdit />
                </button>
              </div>
              <div className="setting-content">
                <div className="setting-item">
                  <span>SMS Alerts:</span>
                  <span className={emergencySettings.autoSMS ? 'enabled' : 'disabled'}>
                    {emergencySettings.autoSMS ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="setting-item">
                  <span>Phone Calls:</span>
                  <span className={emergencySettings.autoCall ? 'enabled' : 'disabled'}>
                    {emergencySettings.autoCall ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="setting-item">
                  <span>Email Alerts:</span>
                  <span className={emergencySettings.autoEmail ? 'enabled' : 'disabled'}>
                    {emergencySettings.autoEmail ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>

            <div className="setting-card">
              <div className="setting-header">
                <h3>Test Emergency Alert</h3>
              </div>
              <div className="setting-content">
                <p>Send a test alert to verify your emergency contacts</p>
                <button 
                  className="btn btn-warning"
                  onClick={handleTestAlert}
                  disabled={emergencyContacts.length === 0}
                >
                  <FaPlay /> Test Alert
                </button>
              </div>
            </div>

            {/* Debug Test Button (Development Only) */}
            {process.env.NODE_ENV === 'development' && (
              <div className="setting-card">
                <div className="setting-header">
                  <h3>Debug Test Flow</h3>
                </div>
                <div className="setting-content">
                  <p>Run comprehensive test of emergency contact functionality</p>
                  <button 
                    className="btn btn-secondary"
                    onClick={handleTestFlow}
                  >
                    <FaBug /> Test Flow
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add Contact Modal */}
        {showAddContact && (
          <div className="modal-overlay" onClick={() => setShowAddContact(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Add Emergency Contact</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowAddContact(false)}
                >
                  <FaTimes />
                </button>
              </div>
              
              <form onSubmit={handleAddContact} className="contact-form">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newContact.name}
                    onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={newContact.email}
                    onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Relationship</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newContact.relationship}
                    onChange={(e) => setNewContact({...newContact, relationship: e.target.value})}
                    placeholder="e.g., Family, Friend, Partner"
                  />
                </div>
                
                <div className="form-actions">
                  <button 
                    type="button" 
                    className="btn btn-outline"
                    onClick={() => setShowAddContact(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <FaCheck /> Add Contact
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="modal-overlay" onClick={() => setShowSettings(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Emergency Settings</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowSettings(false)}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="settings-form">
                <div className="setting-item">
                  <label className="setting-label">
                    <input
                      type="checkbox"
                      checked={emergencySettings.autoSMS}
                      onChange={(e) => updateEmergencySettings({ autoSMS: e.target.checked })}
                    />
                    Send SMS Alerts
                  </label>
                </div>
                
                <div className="setting-item">
                  <label className="setting-label">
                    <input
                      type="checkbox"
                      checked={emergencySettings.autoCall}
                      onChange={(e) => updateEmergencySettings({ autoCall: e.target.checked })}
                    />
                    Make Phone Calls
                  </label>
                </div>
                
                <div className="setting-item">
                  <label className="setting-label">
                    <input
                      type="checkbox"
                      checked={emergencySettings.autoEmail}
                      onChange={(e) => updateEmergencySettings({ autoEmail: e.target.checked })}
                    />
                    Send Email Alerts
                  </label>
                </div>
                
                <div className="setting-item">
                  <label className="setting-label">
                    <input
                      type="checkbox"
                      checked={emergencySettings.silentMode}
                      onChange={(e) => updateEmergencySettings({ silentMode: e.target.checked })}
                    />
                    Silent Mode (No Sound)
                  </label>
                </div>
                
                <div className="form-actions">
                  <button 
                    className="btn btn-primary"
                    onClick={() => setShowSettings(false)}
                  >
                    <FaCheck /> Save Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SOSPage; 