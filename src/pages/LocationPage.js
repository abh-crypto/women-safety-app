import React, { useState, useEffect } from 'react';
import { 
  FaMapMarkerAlt, 
  FaShare, 
  FaHistory, 
  FaDownload, 
  FaCog, 
  FaPlay, 
  FaPause, 
  FaStop,
  FaLocationArrow,
  FaClock,
  FaRoute,
  FaUserFriends,
  FaExclamationTriangle
} from 'react-icons/fa';
import { useLocation } from '../contexts/LocationContext';
import { useEmergency } from '../contexts/EmergencyContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './LocationPage.css';

const LocationPage = () => {
  const { 
    currentLocation, 
    isTracking, 
    locationHistory, 
    locationPermission,
    startLocationTracking, 
    stopLocationTracking,
    getCurrentLocation,
    sendLocationToContacts
  } = useLocation();
  
  const { emergencyContacts } = useEmergency();
  
  const [mapCenter, setMapCenter] = useState({ lat: 0, lng: 0 });
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationStats, setLocationStats] = useState({
    totalDistance: 0,
    averageSpeed: 0,
    trackingTime: 0,
    locationsCount: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [filterDate, setFilterDate] = useState('');

  useEffect(() => {
    if (currentLocation) {
      setMapCenter({
        lat: currentLocation.latitude,
        lng: currentLocation.longitude
      });
    }
  }, [currentLocation]);

  useEffect(() => {
    calculateLocationStats();
  }, [locationHistory]);

  const calculateLocationStats = () => {
    if (locationHistory.length < 2) return;

    let totalDistance = 0;
    let totalTime = 0;

    for (let i = 1; i < locationHistory.length; i++) {
      const prev = locationHistory[i - 1];
      const curr = locationHistory[i];
      
      const distance = calculateDistance(
        prev.latitude, prev.longitude,
        curr.latitude, curr.longitude
      );
      totalDistance += distance;

      const timeDiff = (curr.timestamp - prev.timestamp) / 1000; // seconds
      totalTime += timeDiff;
    }

    const averageSpeed = totalTime > 0 ? (totalDistance / totalTime) * 3.6 : 0; // km/h
    const trackingTime = locationHistory.length > 0 ? 
      (Date.now() - locationHistory[0].timestamp) / 1000 : 0;

    setLocationStats({
      totalDistance: totalDistance,
      averageSpeed: averageSpeed,
      trackingTime: trackingTime,
      locationsCount: locationHistory.length
    });
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const handleStartTracking = async () => {
    setIsLoading(true);
    try {
      await startLocationTracking();
    } catch (error) {
      console.error('Error starting location tracking:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStopTracking = () => {
    stopLocationTracking();
  };

  const handleGetCurrentLocation = async () => {
    setIsLoading(true);
    try {
      await getCurrentLocation();
    } catch (error) {
      console.error('Error getting current location:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShareLocation = async () => {
    if (!currentLocation) return;
    
    setIsLoading(true);
    try {
      await sendLocationToContacts(currentLocation);
    } catch (error) {
      console.error('Error sharing location:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportLocationData = () => {
    const data = {
      currentLocation,
      locationHistory,
      stats: locationStats,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `location-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDistance = (km) => {
    if (km < 1) {
      return `${(km * 1000).toFixed(0)}m`;
    }
    return `${km.toFixed(2)}km`;
  };

  const formatSpeed = (kmh) => {
    return `${kmh.toFixed(1)} km/h`;
  };

  return (
    <div className="location-container">
      {/* Header */}
      <div className="location-header">
        <div className="header-content">
          <h1>Location Tracking</h1>
          <p>Real-time location sharing and tracking for your safety</p>
        </div>
        <div className="header-actions">
          <button 
            className={`btn ${isTracking ? 'btn-danger' : 'btn-primary'}`}
            onClick={isTracking ? handleStopTracking : handleStartTracking}
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner size="small" color="white" />
            ) : isTracking ? (
              <>
                <FaPause /> Stop Tracking
              </>
            ) : (
              <>
                <FaPlay /> Start Tracking
              </>
            )}
          </button>
        </div>
      </div>

      {/* Permission Status */}
      {locationPermission === 'denied' && (
        <div className="permission-alert">
          <FaExclamationTriangle />
          <div>
            <h3>Location Permission Denied</h3>
            <p>Please enable location access in your browser settings to use tracking features.</p>
          </div>
        </div>
      )}

      {/* Current Location Display */}
      <div className="current-location-section">
        <h2>Current Location</h2>
        <div className="location-display">
          {currentLocation ? (
            <div className="location-info">
              <div className="coordinates">
                <FaMapMarkerAlt />
                <div>
                  <p className="coordinate-text">
                    {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                  </p>
                  <p className="accuracy-text">
                    Accuracy: ±{currentLocation.accuracy?.toFixed(0) || 'Unknown'} meters
                  </p>
                </div>
              </div>
              <div className="location-actions">
                <button className="btn btn-outline" onClick={handleGetCurrentLocation}>
                  <FaLocationArrow /> Refresh
                </button>
                <button className="btn btn-primary" onClick={handleShareLocation}>
                  <FaShare /> Share Location
                </button>
              </div>
            </div>
          ) : (
            <div className="no-location">
              <FaMapMarkerAlt />
              <p>No location data available</p>
              <button className="btn btn-primary" onClick={handleGetCurrentLocation}>
                <FaLocationArrow /> Get Current Location
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tracking Stats */}
      <div className="stats-section">
        <h2>Tracking Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <FaRoute className="stat-icon" />
            <div className="stat-content">
              <h3>{formatDistance(locationStats.totalDistance)}</h3>
              <p>Total Distance</p>
            </div>
          </div>

          <div className="stat-card">
            <FaClock className="stat-icon" />
            <div className="stat-content">
              <h3>{formatTime(locationStats.trackingTime)}</h3>
              <p>Tracking Time</p>
            </div>
          </div>

          <div className="stat-card">
            <FaLocationArrow className="stat-icon" />
            <div className="stat-content">
              <h3>{formatSpeed(locationStats.averageSpeed)}</h3>
              <p>Average Speed</p>
            </div>
          </div>

          <div className="stat-card">
            <FaMapMarkerAlt className="stat-icon" />
            <div className="stat-content">
              <h3>{locationStats.locationsCount}</h3>
              <p>Location Points</p>
            </div>
          </div>
        </div>
      </div>

      {/* Location History */}
      <div className="history-section">
        <div className="section-header">
          <h2>Location History</h2>
          <div className="history-controls">
            <button 
              className="btn btn-outline"
              onClick={() => setShowHistory(!showHistory)}
            >
              <FaHistory /> {showHistory ? 'Hide' : 'Show'} History
            </button>
            <button className="btn btn-outline" onClick={handleExportLocationData}>
              <FaDownload /> Export Data
            </button>
          </div>
        </div>

        {showHistory && (
          <div className="history-content">
            <div className="history-filters">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="form-input"
                placeholder="Filter by date"
              />
            </div>

            <div className="history-list">
              {locationHistory.length > 0 ? (
                locationHistory
                  .filter(location => {
                    if (!filterDate) return true;
                    const locationDate = new Date(location.timestamp).toISOString().split('T')[0];
                    return locationDate === filterDate;
                  })
                  .map((location, index) => (
                    <div key={index} className="history-item">
                      <div className="history-icon">
                        <FaMapMarkerAlt />
                      </div>
                      <div className="history-details">
                        <p className="history-coordinates">
                          {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                        </p>
                        <p className="history-time">
                          {new Date(location.timestamp).toLocaleString()}
                        </p>
                        {location.accuracy && (
                          <p className="history-accuracy">
                            Accuracy: ±{location.accuracy.toFixed(0)}m
                          </p>
                        )}
                      </div>
                      <div className="history-actions">
                        <button 
                          className="btn btn-sm btn-outline"
                          onClick={() => setSelectedLocation(location)}
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="no-history">
                  <FaHistory />
                  <p>No location history available</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Emergency Contacts */}
      <div className="contacts-section">
        <h2>Emergency Contacts</h2>
        <div className="contacts-grid">
          {emergencyContacts.length > 0 ? (
            emergencyContacts.map((contact, index) => (
              <div key={index} className="contact-card">
                <div className="contact-avatar">
                  <FaUserFriends />
                </div>
                <div className="contact-info">
                  <h3>{contact.name}</h3>
                  <p>{contact.phone}</p>
                  <p className="contact-relationship">{contact.relationship}</p>
                </div>
                <div className="contact-actions">
                  <button className="btn btn-sm btn-outline">
                    <FaShare /> Share Location
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-contacts">
              <FaUserFriends />
              <p>No emergency contacts added</p>
              <button className="btn btn-primary">
                Add Emergency Contact
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Settings */}
      <div className="settings-section">
        <h2>Location Settings</h2>
        <div className="settings-grid">
          <div className="setting-card">
            <div className="setting-header">
              <FaCog />
              <h3>Tracking Interval</h3>
            </div>
            <div className="setting-content">
              <select className="form-input">
                <option value="5000">5 seconds</option>
                <option value="10000">10 seconds</option>
                <option value="30000">30 seconds</option>
                <option value="60000">1 minute</option>
              </select>
            </div>
          </div>

          <div className="setting-card">
            <div className="setting-header">
              <FaShare />
              <h3>Auto Share</h3>
            </div>
            <div className="setting-content">
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>Automatically share location with emergency contacts</span>
              </label>
            </div>
          </div>

          <div className="setting-card">
            <div className="setting-header">
              <FaHistory />
              <h3>History Retention</h3>
            </div>
            <div className="setting-content">
              <select className="form-input">
                <option value="1">1 day</option>
                <option value="7">7 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Map Placeholder */}
      <div className="map-section">
        <h2>Location Map</h2>
        <div className="map-container">
          <div className="map-placeholder">
            <FaMapMarkerAlt />
            <p>Google Maps integration will be implemented here</p>
            <p>Current coordinates: {currentLocation ? 
              `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}` : 
              'Not available'
            }</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPage; 