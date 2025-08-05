import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useEmergency } from '../contexts/EmergencyContext';
import { FaUser, FaPhone, FaEnvelope, FaMapMarkerAlt, FaEdit, FaSave, FaTimes, FaPlus, FaTrash, FaShieldAlt, FaBell, FaCog, FaDownload, FaUpload, FaEye, FaEyeSlash } from 'react-icons/fa';
import './ProfilePage.css';

const ProfilePage = () => {
  const { currentUser, updateUserProfile } = useAuth();
  const { emergencyContacts, addEmergencyContact, removeEmergencyContact } = useEmergency();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingContacts, setIsEditingContacts] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    emergencyContact: {
      name: '',
      phone: '',
      relation: ''
    }
  });

  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relation: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (currentUser) {
      setProfileData({
        firstName: currentUser.displayName?.split(' ')[0] || '',
        lastName: currentUser.displayName?.split(' ').slice(1).join(' ') || '',
        email: currentUser.email || '',
        phone: currentUser.phoneNumber || '',
        address: currentUser.address || '',
        emergencyContact: emergencyContacts[0] || { name: '', phone: '', relation: '' }
      });
    }
  }, [currentUser, emergencyContacts]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setNewContact(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!profileData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!profileData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!profileData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!profileData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateContactForm = () => {
    const newErrors = {};
    
    if (!newContact.name.trim()) {
      newErrors.contactName = 'Contact name is required';
    }
    if (!newContact.phone.trim()) {
      newErrors.contactPhone = 'Contact phone is required';
    }
    if (!newContact.relation.trim()) {
      newErrors.contactRelation = 'Relationship is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePasswordForm = () => {
    const newErrors = {};
    
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = async () => {
    if (!validateForm()) return;

    try {
      await updateUserProfile({
        displayName: `${profileData.firstName} ${profileData.lastName}`,
        email: profileData.email,
        phoneNumber: profileData.phone
      });
      
      setIsEditing(false);
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrors({ general: 'Failed to update profile. Please try again.' });
    }
  };

  const handleAddContact = () => {
    if (!validateContactForm()) return;

    addEmergencyContact(newContact);
    setNewContact({ name: '', phone: '', relation: '' });
    setShowAddContact(false);
    setSuccessMessage('Emergency contact added successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleRemoveContact = (index) => {
    removeEmergencyContact(index);
    setSuccessMessage('Emergency contact removed successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleChangePassword = async () => {
    if (!validatePasswordForm()) return;

    try {
      // Mock password change - in real app, this would call Firebase auth
      console.log('Password change requested:', passwordData);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
      setSuccessMessage('Password changed successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrors({ password: 'Failed to change password. Please try again.' });
    }
  };

  const handleDeleteAccount = () => {
    // Mock account deletion - in real app, this would call Firebase auth
    console.log('Account deletion requested');
    setShowDeleteAccount(false);
    setSuccessMessage('Account deletion requested. Please check your email for confirmation.');
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const exportProfileData = () => {
    const data = {
      profile: profileData,
      emergencyContacts,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'profile-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!currentUser) {
    return (
      <div className="profile-page">
        <div className="not-authenticated">
          <h2>Please log in to view your profile</h2>
          <p>You need to be logged in to access your profile information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>Profile Settings</h1>
        <p>Manage your account information and emergency contacts</p>
      </div>

      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      {errors.general && (
        <div className="error-message">
          {errors.general}
        </div>
      )}

      <div className="profile-sections">
        {/* Personal Information */}
        <div className="profile-section">
          <div className="section-header">
            <h2><FaUser /> Personal Information</h2>
            <button 
              className="edit-btn"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? <FaTimes /> : <FaEdit />}
              {isEditing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          <div className="profile-form">
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={profileData.firstName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={errors.firstName ? 'error' : ''}
                />
                {errors.firstName && <span className="error-text">{errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={profileData.lastName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={errors.lastName ? 'error' : ''}
                />
                {errors.lastName && <span className="error-text">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={errors.phone ? 'error' : ''}
                />
                {errors.phone && <span className="error-text">{errors.phone}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                name="address"
                value={profileData.address}
                onChange={handleInputChange}
                disabled={!isEditing}
                placeholder="Enter your address"
              />
            </div>

            {isEditing && (
              <div className="form-actions">
                <button className="save-btn" onClick={handleSaveProfile}>
                  <FaSave /> Save Changes
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="profile-section">
          <div className="section-header">
            <h2><FaShieldAlt /> Emergency Contacts</h2>
            <button 
              className="add-btn"
              onClick={() => setShowAddContact(!showAddContact)}
            >
              <FaPlus /> Add Contact
            </button>
          </div>

          <div className="contacts-list">
            {emergencyContacts.map((contact, index) => (
              <div key={index} className="contact-item">
                <div className="contact-info">
                  <h4>{contact.name}</h4>
                  <div className="contact-details-row">
                    {contact.phone && (
                      <span className="contact-detail"><FaPhone /> {contact.phone}</span>
                    )}
                    {contact.email && (
                      <span className="contact-detail"><FaEnvelope /> {contact.email}</span>
                    )}
                  </div>
                  <span className="contact-relation">{contact.relation}</span>
                </div>
                <button 
                  className="remove-btn"
                  onClick={() => handleRemoveContact(index)}
                  title="Remove contact"
                >
                  <FaTrash />
                </button>
              </div>
            ))}

            {emergencyContacts.length === 0 && (
              <div className="no-contacts">
                <p>No emergency contacts added yet.</p>
                <p>Add at least one emergency contact for your safety.</p>
              </div>
            )}
          </div>

          {showAddContact && (
            <div className="add-contact-form">
              <h3>Add New Emergency Contact</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    name="name"
                    value={newContact.name}
                    onChange={handleContactChange}
                    className={errors.contactName ? 'error' : ''}
                  />
                  {errors.contactName && <span className="error-text">{errors.contactName}</span>}
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={newContact.phone}
                    onChange={handleContactChange}
                    className={errors.contactPhone ? 'error' : ''}
                  />
                  {errors.contactPhone && <span className="error-text">{errors.contactPhone}</span>}
                </div>
              </div>
              <div className="form-group">
                <label>Relationship</label>
                <select
                  name="relation"
                  value={newContact.relation}
                  onChange={handleContactChange}
                  className={errors.contactRelation ? 'error' : ''}
                >
                  <option value="">Select relationship</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Parent">Parent</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Friend">Friend</option>
                  <option value="Colleague">Colleague</option>
                  <option value="Other">Other</option>
                </select>
                {errors.contactRelation && <span className="error-text">{errors.contactRelation}</span>}
              </div>
              <div className="form-actions">
                <button className="save-btn" onClick={handleAddContact}>
                  <FaSave /> Add Contact
                </button>
                <button className="cancel-btn" onClick={() => setShowAddContact(false)}>
                  <FaTimes /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Account Security */}
        <div className="profile-section">
          <div className="section-header">
            <h2><FaCog /> Account Security</h2>
          </div>

          <div className="security-options">
            <div className="security-item">
              <div className="security-info">
                <h4>Change Password</h4>
                <p>Update your account password for better security</p>
              </div>
              <button 
                className="security-btn"
                onClick={() => setShowPasswordForm(!showPasswordForm)}
              >
                Change Password
              </button>
            </div>

            <div className="security-item">
              <div className="security-info">
                <h4>Export Profile Data</h4>
                <p>Download your profile information as a JSON file</p>
              </div>
              <button 
                className="security-btn"
                onClick={exportProfileData}
              >
                <FaDownload /> Export
              </button>
            </div>

            <div className="security-item danger">
              <div className="security-info">
                <h4>Delete Account</h4>
                <p>Permanently delete your account and all associated data</p>
              </div>
              <button 
                className="danger-btn"
                onClick={() => setShowDeleteAccount(true)}
              >
                Delete Account
              </button>
            </div>
          </div>

          {showPasswordForm && (
            <div className="password-form">
              <h3>Change Password</h3>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  className={errors.currentPassword ? 'error' : ''}
                />
                {errors.currentPassword && <span className="error-text">{errors.currentPassword}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className={errors.newPassword ? 'error' : ''}
                  />
                  {errors.newPassword && <span className="error-text">{errors.newPassword}</span>}
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className={errors.confirmPassword ? 'error' : ''}
                  />
                  {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                </div>
              </div>
              <div className="form-actions">
                <button className="save-btn" onClick={handleChangePassword}>
                  <FaSave /> Change Password
                </button>
                <button className="cancel-btn" onClick={() => setShowPasswordForm(false)}>
                  <FaTimes /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteAccount && (
        <div className="modal-overlay" onClick={() => setShowDeleteAccount(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Account</h3>
              <button 
                className="close-btn"
                onClick={() => setShowDeleteAccount(false)}
              >
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <div className="warning-message">
                <FaShieldAlt className="warning-icon" />
                <h4>Are you sure you want to delete your account?</h4>
                <p>This action cannot be undone. All your data will be permanently deleted.</p>
                <ul>
                  <li>Your profile information will be removed</li>
                  <li>Emergency contacts will be deleted</li>
                  <li>All app settings will be lost</li>
                  <li>You will lose access to all features</li>
                </ul>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="danger-btn"
                onClick={handleDeleteAccount}
              >
                Yes, Delete My Account
              </button>
              <button 
                className="cancel-btn"
                onClick={() => setShowDeleteAccount(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage; 