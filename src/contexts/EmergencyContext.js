import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useLocation } from './LocationContext';
import toast from 'react-hot-toast';

const EmergencyContext = createContext();

export const useEmergency = () => {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider');
  }
  return context;
};

export const EmergencyProvider = ({ children }) => {
  const { currentUser, userProfile, addEmergencyContact: authAddContact, removeEmergencyContact: authRemoveContact } = useAuth();
  const { currentLocation, getCurrentLocation } = useLocation();
  
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [emergencyHistory, setEmergencyHistory] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [emergencySettings, setEmergencySettings] = useState({
    autoCall: true,
    autoSMS: true,
    autoEmail: false,
    silentMode: false,
    countdownDuration: 5, // seconds
    alertInterval: 30 // seconds
  });
  const [countdown, setCountdown] = useState(0);
  const [lastAlertTime, setLastAlertTime] = useState(null);

  // Initialize emergency contacts from user profile
  useEffect(() => {
    console.log('EmergencyContext: userProfile updated', userProfile);
    if (userProfile?.emergencyContacts) {
      console.log('EmergencyContext: Setting emergency contacts', userProfile.emergencyContacts);
      setEmergencyContacts(userProfile.emergencyContacts);
    } else {
      console.log('EmergencyContext: No emergency contacts found, setting empty array');
      setEmergencyContacts([]);
    }
  }, [userProfile]);

  // Trigger SOS alert
  const triggerSOS = useCallback(async () => {
    if (!currentUser) {
      toast.error('Please log in to use SOS feature');
      return false;
    }

    if (!emergencyContacts.length) {
      toast.error('No emergency contacts configured. Please add emergency contacts first.');
      return false;
    }

    try {
      // Get current location
      const location = currentLocation || await getCurrentLocation();
      
      if (!location) {
        toast.error('Unable to get your location');
        return false;
      }

      // Create emergency record
      const emergencyRecord = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        location: location,
        user: currentUser.displayName || currentUser.email,
        status: 'active',
        contactsNotified: [],
        resolved: false
      };

      // Add to emergency history
      setEmergencyHistory(prev => [emergencyRecord, ...prev]);
      setIsEmergencyActive(true);
      setCountdown(emergencySettings.countdownDuration);

      // Start countdown
      const countdownInterval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            sendEmergencyAlerts(emergencyRecord);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      toast.success('SOS alert triggered! Sending alerts in 5 seconds...');
      return true;
    } catch (error) {
      console.error('SOS trigger error:', error);
      toast.error('Failed to trigger SOS alert');
      return false;
    }
  }, [currentUser, currentLocation, getCurrentLocation, emergencySettings.countdownDuration, emergencyContacts.length]);

  // Send emergency alerts to contacts
  const sendEmergencyAlerts = useCallback(async (emergencyRecord) => {
    if (!emergencyContacts.length) {
      toast.error('No emergency contacts configured');
      return;
    }

    const notifiedContacts = [];

    for (const contact of emergencyContacts) {
      try {
        // Send SMS alert
        if (emergencySettings.autoSMS) {
          await sendSMSAlert(contact, emergencyRecord);
          notifiedContacts.push({ ...contact, method: 'SMS' });
        }

        // Send email alert
        if (emergencySettings.autoEmail) {
          await sendEmailAlert(contact, emergencyRecord);
          notifiedContacts.push({ ...contact, method: 'Email' });
        }

        // Make phone call
        if (emergencySettings.autoCall) {
          await makeEmergencyCall(contact, emergencyRecord);
          notifiedContacts.push({ ...contact, method: 'Call' });
        }

      } catch (error) {
        console.error(`Error alerting ${contact.name}:`, error);
      }
    }

    // Update emergency record
    setEmergencyHistory(prev => 
      prev.map(record => 
        record.id === emergencyRecord.id 
          ? { ...record, contactsNotified: notifiedContacts }
          : record
      )
    );

    setLastAlertTime(new Date().toISOString());
    toast.success(`Emergency alerts sent to ${notifiedContacts.length} contacts`);

    // Start periodic alerts
    startPeriodicAlerts(emergencyRecord);
  }, [emergencyContacts, emergencySettings]);

  // Send SMS alert
  const sendSMSAlert = async (contact, emergencyRecord) => {
    // This would integrate with Twilio SMS service
    const message = `🚨 EMERGENCY ALERT 🚨\n\n${emergencyRecord.user} needs immediate help!\n\n📍 Location: ${emergencyRecord.location.latitude}, ${emergencyRecord.location.longitude}\n⏰ Time: ${new Date(emergencyRecord.timestamp).toLocaleString()}\n\nPlease respond immediately!`;
    
    console.log(`Sending SMS to ${contact.phone}:`, message);
    
    // Mock SMS sending - in real app, use Twilio
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`SMS sent to ${contact.name} (${contact.phone})`);
        resolve();
      }, 1000);
    });
  };

  // Send email alert
  const sendEmailAlert = async (contact, emergencyRecord) => {
    // This would integrate with email service like SendGrid
    const emailData = {
      to: contact.email,
      subject: '🚨 EMERGENCY ALERT - Immediate Action Required',
      body: `
        <h2>🚨 EMERGENCY ALERT 🚨</h2>
        <p><strong>${emergencyRecord.user}</strong> has triggered an emergency alert and needs immediate help!</p>
        
        <h3>Details:</h3>
        <ul>
          <li><strong>Time:</strong> ${new Date(emergencyRecord.timestamp).toLocaleString()}</li>
          <li><strong>Location:</strong> ${emergencyRecord.location.latitude}, ${emergencyRecord.location.longitude}</li>
          <li><strong>Accuracy:</strong> ${emergencyRecord.location.accuracy} meters</li>
        </ul>
        
        <p><strong>Please respond immediately!</strong></p>
        
        <p>This is an automated emergency alert from the Women Safety App.</p>
      `
    };
    
    console.log(`Sending email to ${contact.email}:`, emailData);
    
    // Mock email sending - in real app, use SendGrid or similar
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Email sent to ${contact.name} (${contact.email})`);
        resolve();
      }, 1000);
    });
  };

  // Make emergency call
  const makeEmergencyCall = async (contact, emergencyRecord) => {
    // This would integrate with Twilio Voice service
    console.log(`Making emergency call to ${contact.phone}`);
    
    // Mock call - in real app, use Twilio Voice
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Emergency call made to ${contact.name} (${contact.phone})`);
        resolve();
      }, 2000);
    });
  };

  // Start periodic alerts
  const startPeriodicAlerts = useCallback((emergencyRecord) => {
    const alertInterval = setInterval(() => {
      const timeSinceLastAlert = lastAlertTime 
        ? (new Date() - new Date(lastAlertTime)) / 1000
        : emergencySettings.alertInterval + 1;

      if (timeSinceLastAlert >= emergencySettings.alertInterval) {
        sendEmergencyAlerts(emergencyRecord);
      }
    }, emergencySettings.alertInterval * 1000);

    // Store interval ID for cleanup
    emergencyRecord.alertInterval = alertInterval;
  }, [lastAlertTime, emergencySettings.alertInterval, sendEmergencyAlerts]);

  // Resolve emergency
  const resolveEmergency = useCallback((emergencyId) => {
    setEmergencyHistory(prev => 
      prev.map(record => 
        record.id === emergencyId 
          ? { ...record, status: 'resolved', resolvedAt: new Date().toISOString() }
          : record
      )
    );

    setIsEmergencyActive(false);
    setCountdown(0);

    // Clear any active intervals
    const record = emergencyHistory.find(r => r.id === emergencyId);
    if (record?.alertInterval) {
      clearInterval(record.alertInterval);
    }

    toast.success('Emergency resolved successfully');
  }, [emergencyHistory]);

  // Cancel emergency
  const cancelEmergency = useCallback(() => {
    setIsEmergencyActive(false);
    setCountdown(0);
    toast.success('Emergency alert cancelled');
  }, []);

  // Add emergency contact - now uses AuthContext for backend persistence
  const addEmergencyContact = useCallback(async (contact) => {
    try {
      await authAddContact(contact);
      // The AuthContext will update userProfile, which will trigger the useEffect above
      toast.success(`Emergency contact ${contact.name} added successfully`);
    } catch (error) {
      console.error('Error adding emergency contact:', error);
      toast.error('Failed to add emergency contact');
    }
  }, [authAddContact]);

  // Remove emergency contact - now uses AuthContext for backend persistence
  const removeEmergencyContact = useCallback(async (contactId) => {
    try {
      await authRemoveContact(contactId);
      // The AuthContext will update userProfile, which will trigger the useEffect above
      toast.success('Emergency contact removed successfully');
    } catch (error) {
      console.error('Error removing emergency contact:', error);
      toast.error('Failed to remove emergency contact');
    }
  }, [authRemoveContact]);

  // Update emergency settings
  const updateEmergencySettings = useCallback((settings) => {
    setEmergencySettings(prev => ({ ...prev, ...settings }));
    toast.success('Emergency settings updated');
  }, []);

  // Test emergency alert
  const testEmergencyAlert = useCallback(async () => {
    if (!emergencyContacts.length) {
      toast.error('No emergency contacts configured for testing');
      return;
    }

    try {
      const location = currentLocation || await getCurrentLocation();
      
      const testRecord = {
        id: 'test-' + Date.now(),
        timestamp: new Date().toISOString(),
        location: location,
        user: currentUser.displayName || currentUser.email,
        status: 'test',
        contactsNotified: [],
        resolved: false
      };

      await sendEmergencyAlerts(testRecord);
      toast.success('Test alert sent successfully');
    } catch (error) {
      console.error('Test alert error:', error);
      toast.error('Failed to send test alert');
    }
  }, [emergencyContacts, currentLocation, getCurrentLocation, currentUser, sendEmergencyAlerts]);

  // Get emergency statistics
  const getEmergencyStats = useCallback(() => {
    const totalEmergencies = emergencyHistory.length;
    const activeEmergencies = emergencyHistory.filter(r => r.status === 'active').length;
    const resolvedEmergencies = emergencyHistory.filter(r => r.status === 'resolved').length;
    const averageResponseTime = emergencyHistory
      .filter(r => r.resolvedAt)
      .reduce((total, record) => {
        const responseTime = new Date(record.resolvedAt) - new Date(record.timestamp);
        return total + responseTime;
      }, 0) / resolvedEmergencies || 0;

    return {
      totalEmergencies,
      activeEmergencies,
      resolvedEmergencies,
      averageResponseTime: Math.round(averageResponseTime / 1000 / 60), // minutes
      lastEmergency: emergencyHistory[0] || null
    };
  }, [emergencyHistory]);

  // Clear emergency history
  const clearEmergencyHistory = useCallback(() => {
    setEmergencyHistory([]);
    toast.success('Emergency history cleared');
  }, []);

  const value = {
    isEmergencyActive,
    emergencyHistory,
    emergencyContacts,
    emergencySettings,
    countdown,
    lastAlertTime,
    triggerSOS,
    resolveEmergency,
    cancelEmergency,
    addEmergencyContact,
    removeEmergencyContact,
    updateEmergencySettings,
    testEmergencyAlert,
    getEmergencyStats,
    clearEmergencyHistory
  };

  return (
    <EmergencyContext.Provider value={value}>
      {children}
    </EmergencyContext.Provider>
  );
}; 