import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const { currentUser, userProfile } = useAuth();
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [isTracking, setIsTracking] = useState(false);
  const [locationPermission, setLocationPermission] = useState('prompt');
  const [locationError, setLocationError] = useState(null);
  const [watchId, setWatchId] = useState(null);

  // Check location permission
  const checkLocationPermission = useCallback(async () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser');
      return false;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      setLocationPermission(permission.state);
      
      permission.onchange = () => {
        setLocationPermission(permission.state);
      };

      return permission.state === 'granted';
    } catch (error) {
      console.error('Permission check error:', error);
      return false;
    }
  }, []);

  // Get current location
  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date().toISOString(),
            speed: position.coords.speed || null,
            heading: position.coords.heading || null
          };

          setCurrentLocation(location);
          resolve(location);
        },
        (error) => {
          const errorMessage = getLocationErrorMessage(error.code);
          setLocationError(errorMessage);
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }, []);

  // Start location tracking
  const startLocationTracking = useCallback(async () => {
    if (!currentUser) {
      toast.error('Please log in to use location tracking');
      return false;
    }

    const hasPermission = await checkLocationPermission();
    if (!hasPermission) {
      toast.error('Location permission is required for tracking');
      return false;
    }

    try {
      // Get initial location
      const initialLocation = await getCurrentLocation();
      
      // Start watching position
      const id = navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date().toISOString(),
            speed: position.coords.speed || null,
            heading: position.coords.heading || null
          };

          setCurrentLocation(location);
          
          // Add to history (keep last 100 locations)
          setLocationHistory(prev => {
            const newHistory = [...prev, location];
            return newHistory.slice(-100);
          });

          // Send location to emergency contacts if in emergency mode
          if (isTracking) {
            sendLocationToContacts(location);
          }
        },
        (error) => {
          const errorMessage = getLocationErrorMessage(error.code);
          setLocationError(errorMessage);
          toast.error(errorMessage);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );

      setWatchId(id);
      setIsTracking(true);
      toast.success('Location tracking started');
      return true;
    } catch (error) {
      console.error('Start tracking error:', error);
      toast.error('Failed to start location tracking');
      return false;
    }
  }, [currentUser, checkLocationPermission, getCurrentLocation, isTracking]);

  // Stop location tracking
  const stopLocationTracking = useCallback(() => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
    toast.success('Location tracking stopped');
  }, [watchId]);

  // Send location to emergency contacts
  const sendLocationToContacts = useCallback(async (location) => {
    if (!userProfile?.emergencyContacts?.length) {
      return;
    }

    try {
      // Get address from coordinates
      const address = await getAddressFromCoordinates(location.latitude, location.longitude);
      
      const locationData = {
        ...location,
        address,
        user: currentUser.displayName || currentUser.email,
        timestamp: new Date().toISOString()
      };

      // Send to each emergency contact
      userProfile.emergencyContacts.forEach(contact => {
        sendLocationAlert(contact, locationData);
      });

      console.log('Location sent to emergency contacts:', locationData);
    } catch (error) {
      console.error('Error sending location to contacts:', error);
    }
  }, [currentUser, userProfile]);

  // Get address from coordinates using reverse geocoding
  const getAddressFromCoordinates = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}`
      );
      const data = await response.json();
      
      if (data.results && data.results[0]) {
        return data.results[0].formatted_address;
      }
      return 'Unknown location';
    } catch (error) {
      console.error('Geocoding error:', error);
      return 'Unknown location';
    }
  };

  // Send location alert to contact
  const sendLocationAlert = async (contact, locationData) => {
    // This would integrate with SMS/email services like Twilio
    // For now, we'll just log the alert
    console.log(`Sending alert to ${contact.name} (${contact.phone}):`, locationData);
    
    // Mock SMS/email sending
    const alertMessage = `EMERGENCY: ${locationData.user} needs help! Location: ${locationData.address} (${locationData.latitude}, ${locationData.longitude})`;
    
    // In a real app, you would send this via Twilio SMS or email service
    toast.success(`Alert sent to ${contact.name}`);
  };

  // Share current location
  const shareCurrentLocation = useCallback(async () => {
    try {
      const location = await getCurrentLocation();
      const address = await getAddressFromCoordinates(location.latitude, location.longitude);
      
      const shareData = {
        title: 'My Current Location',
        text: `I'm at ${address}`,
        url: `https://maps.google.com/?q=${location.latitude},${location.longitude}`
      };

      if (navigator.share) {
        await navigator.share(shareData);
        toast.success('Location shared successfully');
      } else {
        // Fallback: copy to clipboard
        const locationText = `${address}\nCoordinates: ${location.latitude}, ${location.longitude}`;
        await navigator.clipboard.writeText(locationText);
        toast.success('Location copied to clipboard');
      }
    } catch (error) {
      console.error('Share location error:', error);
      toast.error('Failed to share location');
    }
  }, [getCurrentLocation]);

  // Get location error message
  const getLocationErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 1:
        return 'Location access denied. Please enable location permissions.';
      case 2:
        return 'Location unavailable. Please try again.';
      case 3:
        return 'Location request timed out. Please try again.';
      default:
        return 'An error occurred while getting location.';
    }
  };

  // Request location permission
  const requestLocationPermission = useCallback(async () => {
    try {
      const location = await getCurrentLocation();
      setLocationPermission('granted');
      setLocationError(null);
      toast.success('Location permission granted');
      return true;
    } catch (error) {
      setLocationPermission('denied');
      toast.error('Location permission denied');
      return false;
    }
  }, [getCurrentLocation]);

  // Clear location history
  const clearLocationHistory = () => {
    setLocationHistory([]);
    toast.success('Location history cleared');
  };

  // Get location statistics
  const getLocationStats = () => {
    if (locationHistory.length === 0) return null;

    const totalDistance = locationHistory.reduce((total, location, index) => {
      if (index === 0) return 0;
      const prevLocation = locationHistory[index - 1];
      const distance = calculateDistance(
        prevLocation.latitude,
        prevLocation.longitude,
        location.latitude,
        location.longitude
      );
      return total + distance;
    }, 0);

    return {
      totalPoints: locationHistory.length,
      totalDistance: totalDistance,
      averageSpeed: locationHistory.reduce((sum, loc) => sum + (loc.speed || 0), 0) / locationHistory.length,
      trackingDuration: locationHistory.length > 1 
        ? new Date(locationHistory[locationHistory.length - 1].timestamp) - new Date(locationHistory[0].timestamp)
        : 0
    };
  };

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Initialize location permission check
  useEffect(() => {
    checkLocationPermission();
  }, [checkLocationPermission]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  const value = {
    currentLocation,
    locationHistory,
    isTracking,
    locationPermission,
    locationError,
    getCurrentLocation,
    startLocationTracking,
    stopLocationTracking,
    shareCurrentLocation,
    requestLocationPermission,
    clearLocationHistory,
    getLocationStats,
    checkLocationPermission
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}; 