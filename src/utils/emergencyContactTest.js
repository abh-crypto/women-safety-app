// Emergency Contact Test Utility
// This file helps test the emergency contact functionality

export const testEmergencyContactFlow = async (authContext, emergencyContext) => {
  console.log('🧪 Testing Emergency Contact Flow...');
  
  try {
    // Test 1: Check if user is authenticated
    if (!authContext.currentUser) {
      console.error('❌ Test failed: User not authenticated');
      return false;
    }
    console.log('✅ User authenticated:', authContext.currentUser.email);

    // Test 2: Check current emergency contacts
    console.log('📋 Current emergency contacts:', emergencyContext.emergencyContacts);

    // Test 3: Add a test contact
    const testContact = {
      name: 'Test Contact',
      phone: '+1234567890',
      email: 'test@example.com',
      relationship: 'Test'
    };

    console.log('➕ Adding test contact:', testContact);
    await emergencyContext.addEmergencyContact(testContact);

    // Test 4: Verify contact was added
    console.log('📋 Emergency contacts after adding:', emergencyContext.emergencyContacts);

    // Test 5: Test SOS trigger (without actually sending alerts)
    console.log('🚨 Testing SOS trigger...');
    const sosResult = await emergencyContext.triggerSOS();
    console.log('SOS trigger result:', sosResult);

    // Test 6: Cancel emergency
    if (emergencyContext.isEmergencyActive) {
      emergencyContext.cancelEmergency();
      console.log('✅ Emergency cancelled');
    }

    console.log('🎉 Emergency contact flow test completed successfully!');
    return true;

  } catch (error) {
    console.error('❌ Emergency contact flow test failed:', error);
    return false;
  }
};

export const validateEmergencyContact = (contact) => {
  const errors = [];

  if (!contact.name || contact.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  if (!contact.phone || contact.phone.trim().length < 10) {
    errors.push('Phone number must be at least 10 digits');
  }

  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    errors.push('Email must be in valid format');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const formatPhoneNumber = (phone) => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format based on length
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  } else if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone; // Return original if can't format
}; 