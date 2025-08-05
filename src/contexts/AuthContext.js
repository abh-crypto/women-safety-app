import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/config';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      const token = apiClient.getToken();
      if (token) {
        try {
          const response = await apiClient.get('/auth/me');
          setCurrentUser(response.user);
          setUserProfile(response.user);
        } catch (error) {
          console.error('Auth check error:', error);
          apiClient.removeToken();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Sign up function
  const signup = async (email, password, displayName, phone) => {
    try {
      const response = await apiClient.post('/auth/register', {
        email,
        password,
        displayName,
        phone
      });

      apiClient.setToken(response.token);
      setCurrentUser(response.user);
      setUserProfile(response.user);
      toast.success('Account created successfully!');
      return response;
    } catch (error) {
      console.error('Signup error:', error);
      toast.error(getErrorMessage(error.message));
      throw error;
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password
      });

      apiClient.setToken(response.token);
      setCurrentUser(response.user);
      setUserProfile(response.user);
      toast.success('Welcome back!');
      return response;
    } catch (error) {
      console.error('Login error:', error);
      toast.error(getErrorMessage(error.message));
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      apiClient.removeToken();
      setCurrentUser(null);
      setUserProfile(null);
      toast.success('Logged out successfully');
    }
  };

  // Password reset function
  const resetPassword = async (email) => {
    try {
      // TODO: Implement password reset with email service
      toast.success('Password reset email sent!');
    } catch (error) {
      console.error('Password reset error:', error);
      toast.error(getErrorMessage(error.message));
      throw error;
    }
  };

  // Update user profile
  const updateUserProfile = async (updates) => {
    try {
      const response = await apiClient.put('/auth/profile', updates);
      setUserProfile(response.user);
      setCurrentUser(response.user);
      toast.success('Profile updated successfully!');
      return response;
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error('Error updating profile');
      throw error;
    }
  };

  // Add emergency contact
  const addEmergencyContact = async (contact) => {
    try {
      const response = await apiClient.post('/users/emergency-contacts', contact);
      setUserProfile(prev => ({
        ...prev,
        emergencyContacts: response.emergencyContacts
      }));
      toast.success('Emergency contact added successfully!');
      return response;
    } catch (error) {
      console.error('Add emergency contact error:', error);
      toast.error('Error adding emergency contact');
      throw error;
    }
  };

  // Remove emergency contact
  const removeEmergencyContact = async (contactId) => {
    try {
      const response = await apiClient.delete(`/users/emergency-contacts/${contactId}`);
      setUserProfile(prev => ({
        ...prev,
        emergencyContacts: response.emergencyContacts
      }));
      toast.success('Emergency contact removed successfully!');
      return response;
    } catch (error) {
      console.error('Remove emergency contact error:', error);
      toast.error('Error removing emergency contact');
      throw error;
    }
  };

  // Update preferences
  const updatePreferences = async (preferences) => {
    try {
      const response = await apiClient.put('/users/preferences', preferences);
      setUserProfile(prev => ({
        ...prev,
        preferences: response.preferences
      }));
      toast.success('Preferences updated successfully!');
      return response;
    } catch (error) {
      console.error('Update preferences error:', error);
      toast.error('Error updating preferences');
      throw error;
    }
  };

  // Generate emergency code
  const generateEmergencyCode = async () => {
    try {
      const response = await apiClient.post('/users/emergency-code');
      setUserProfile(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          emergencyCode: response.emergencyCode
        }
      }));
      toast.success('Emergency code generated successfully!');
      return response;
    } catch (error) {
      console.error('Generate emergency code error:', error);
      toast.error('Error generating emergency code');
      throw error;
    }
  };

  // Error message helper
  const getErrorMessage = (errorMessage) => {
    if (!errorMessage) return 'An error occurred. Please try again';
    
    const errorMap = {
      'User already exists with this email': 'An account with this email already exists',
      'Invalid credentials': 'Invalid email or password',
      'User not found': 'No account found with this email',
      'Password should be at least 6 characters': 'Password should be at least 6 characters',
      'Invalid email address': 'Invalid email address',
      'No token, authorization denied': 'Please log in to continue',
      'Token is not valid': 'Session expired. Please log in again',
      'Network error': 'Network error. Please check your internet connection.',
      'Server error': 'Server error. Please try again later.'
    };

    return errorMap[errorMessage] || errorMessage;
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    signup,
    login,
    logout,
    resetPassword,
    updateUserProfile,
    addEmergencyContact,
    removeEmergencyContact,
    updatePreferences,
    generateEmergencyCode
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}; 