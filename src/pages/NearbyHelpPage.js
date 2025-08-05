import React, { useState, useEffect } from 'react';
import { useLocation } from '../contexts/LocationContext';
import { useEmergency } from '../contexts/EmergencyContext';
import { FaMapMarkerAlt, FaPhone, FaGlobe, FaDirections, FaStar, FaFilter, FaSearch, FaHospital, FaShieldAlt, FaHome, FaCar, FaWalking } from 'react-icons/fa';
import './NearbyHelpPage.css';

const NearbyHelpPage = () => {
  const { currentLocation, getAddressFromCoordinates } = useLocation();
  const { emergencyContacts } = useEmergency();
  
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [filteredPlaces, setFilteredPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDistance, setSelectedDistance] = useState(5);
  const [selectedSort, setSelectedSort] = useState('distance');

  // Mock nearby places data
  const mockNearbyPlaces = [
    {
      id: 1,
      name: 'Central Police Station',
      type: 'police',
      category: 'Emergency Services',
      address: '123 Main Street, Downtown',
      phone: '+1-555-0123',
      website: 'https://police.gov',
      distance: 0.8,
      rating: 4.5,
      open: true,
      coordinates: { lat: 40.7128, lng: -74.0060 },
      description: '24/7 police station with emergency response'
    },
    {
      id: 2,
      name: 'City General Hospital',
      type: 'hospital',
      category: 'Medical',
      address: '456 Health Avenue',
      phone: '+1-555-0456',
      website: 'https://hospital.gov',
      distance: 1.2,
      rating: 4.8,
      open: true,
      coordinates: { lat: 40.7130, lng: -74.0062 },
      description: 'Emergency medical services available 24/7'
    },
    {
      id: 3,
      name: 'Women\'s Safety Center',
      type: 'support',
      category: 'Support Services',
      address: '789 Safety Lane',
      phone: '+1-555-0789',
      website: 'https://womensafety.org',
      distance: 1.5,
      rating: 4.9,
      open: true,
      coordinates: { lat: 40.7132, lng: -74.0064 },
      description: 'Counseling and support for women in crisis'
    },
    {
      id: 4,
      name: 'Downtown Fire Station',
      type: 'fire',
      category: 'Emergency Services',
      address: '321 Fire Road',
      phone: '+1-555-0321',
      website: 'https://fire.gov',
      distance: 2.1,
      rating: 4.6,
      open: true,
      coordinates: { lat: 40.7134, lng: -74.0066 },
      description: 'Emergency fire and rescue services'
    },
    {
      id: 5,
      name: 'Safe Haven Shelter',
      type: 'shelter',
      category: 'Support Services',
      address: '654 Shelter Street',
      phone: '+1-555-0654',
      website: 'https://safehaven.org',
      distance: 2.8,
      rating: 4.7,
      open: true,
      coordinates: { lat: 40.7136, lng: -74.0068 },
      description: 'Emergency shelter for women and children'
    },
    {
      id: 6,
      name: 'Community Pharmacy',
      type: 'pharmacy',
      category: 'Medical',
      address: '987 Medicine Way',
      phone: '+1-555-0987',
      website: 'https://pharmacy.com',
      distance: 3.2,
      rating: 4.3,
      open: false,
      coordinates: { lat: 40.7138, lng: -74.0070 },
      description: '24-hour pharmacy with emergency medications'
    }
  ];

  const categories = [
    { value: 'all', label: 'All Places', icon: <FaMapMarkerAlt /> },
    { value: 'police', label: 'Police Stations', icon: <FaShieldAlt /> },
    { value: 'hospital', label: 'Hospitals', icon: <FaHospital /> },
    { value: 'support', label: 'Support Centers', icon: <FaHome /> },
    { value: 'fire', label: 'Fire Stations', icon: <FaShieldAlt /> },
    { value: 'shelter', label: 'Shelters', icon: <FaHome /> },
    { value: 'pharmacy', label: 'Pharmacies', icon: <FaHospital /> }
  ];

  const sortOptions = [
    { value: 'distance', label: 'Distance' },
    { value: 'rating', label: 'Rating' },
    { value: 'name', label: 'Name' }
  ];

  useEffect(() => {
    loadNearbyPlaces();
  }, []);

  useEffect(() => {
    filterAndSortPlaces();
  }, [nearbyPlaces, searchTerm, selectedCategory, selectedDistance, selectedSort]);

  const loadNearbyPlaces = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setNearbyPlaces(mockNearbyPlaces);
    } catch (error) {
      console.error('Error loading nearby places:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPlaces = () => {
    let filtered = nearbyPlaces.filter(place => {
      const matchesSearch = place.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           place.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || place.type === selectedCategory;
      const matchesDistance = place.distance <= selectedDistance;
      
      return matchesSearch && matchesCategory && matchesDistance;
    });

    // Sort places
    filtered.sort((a, b) => {
      switch (selectedSort) {
        case 'distance':
          return a.distance - b.distance;
        case 'rating':
          return b.rating - a.rating;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredPlaces(filtered);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'police':
        return <FaShieldAlt className="place-icon police" />;
      case 'hospital':
        return <FaHospital className="place-icon hospital" />;
      case 'support':
        return <FaHome className="place-icon support" />;
      case 'fire':
        return <FaShieldAlt className="place-icon fire" />;
      case 'shelter':
        return <FaHome className="place-icon shelter" />;
      case 'pharmacy':
        return <FaHospital className="place-icon pharmacy" />;
      default:
        return <FaMapMarkerAlt className="place-icon" />;
    }
  };

  const handleCall = (phone) => {
    window.open(`tel:${phone}`, '_blank');
  };

  const handleWebsite = (website) => {
    window.open(website, '_blank');
  };

  const handleDirections = (coordinates) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${coordinates.lat},${coordinates.lng}`;
    window.open(url, '_blank');
  };

  const handleRefresh = () => {
    loadNearbyPlaces();
  };

  return (
    <div className="nearby-help-page">
      <div className="page-header">
        <h1>Nearby Help Centers</h1>
        <p>Find emergency services, hospitals, police stations, and support centers near you</p>
      </div>

      {/* Current Location Display */}
      <div className="location-info">
        <div className="location-card">
          <FaMapMarkerAlt className="location-icon" />
          <div className="location-details">
            <h3>Your Current Location</h3>
            {currentLocation ? (
              <>
                <p>{currentLocation.address || `${currentLocation.latitude}, ${currentLocation.longitude}`}</p>
                <span className="location-accuracy">Accuracy: ±{currentLocation.accuracy || 10}m</span>
              </>
            ) : (
              <p>Location not available</p>
            )}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="search-filters">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search places..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filters">
          <div className="filter-group">
            <label>Category:</label>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Distance:</label>
            <select value={selectedDistance} onChange={(e) => setSelectedDistance(Number(e.target.value))}>
              <option value={1}>1 km</option>
              <option value={2}>2 km</option>
              <option value={5}>5 km</option>
              <option value={10}>10 km</option>
              <option value={20}>20 km</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Sort by:</label>
            <select value={selectedSort} onChange={(e) => setSelectedSort(e.target.value)}>
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button className="refresh-btn" onClick={handleRefresh}>
            <FaSearch /> Refresh
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="results-section">
        <div className="results-header">
          <h2>Found {filteredPlaces.length} places nearby</h2>
          <div className="results-stats">
            <span>Distance: Up to {selectedDistance}km</span>
            <span>Category: {categories.find(c => c.value === selectedCategory)?.label}</span>
          </div>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Finding nearby help centers...</p>
          </div>
        ) : (
          <div className="places-grid">
            {filteredPlaces.map(place => (
              <div key={place.id} className={`place-card ${!place.open ? 'closed' : ''}`}>
                <div className="place-header">
                  {getTypeIcon(place.type)}
                  <div className="place-info">
                    <h3>{place.name}</h3>
                    <span className="place-category">{place.category}</span>
                  </div>
                  <div className="place-status">
                    {place.open ? (
                      <span className="status-open">Open</span>
                    ) : (
                      <span className="status-closed">Closed</span>
                    )}
                  </div>
                </div>

                <div className="place-details">
                  <p className="place-address">
                    <FaMapMarkerAlt /> {place.address}
                  </p>
                  <p className="place-description">{place.description}</p>
                  
                  <div className="place-metrics">
                    <span className="distance">
                      <FaWalking /> {place.distance}km away
                    </span>
                    <span className="rating">
                      <FaStar /> {place.rating}
                    </span>
                  </div>
                </div>

                <div className="place-actions">
                  <button 
                    className="action-btn call"
                    onClick={() => handleCall(place.phone)}
                    title="Call"
                  >
                    <FaPhone /> Call
                  </button>
                  <button 
                    className="action-btn website"
                    onClick={() => handleWebsite(place.website)}
                    title="Visit Website"
                  >
                    <FaGlobe /> Website
                  </button>
                  <button 
                    className="action-btn directions"
                    onClick={() => handleDirections(place.coordinates)}
                    title="Get Directions"
                  >
                    <FaDirections /> Directions
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredPlaces.length === 0 && (
          <div className="no-results">
            <FaMapMarkerAlt className="no-results-icon" />
            <h3>No places found</h3>
            <p>Try adjusting your search criteria or increasing the distance range.</p>
          </div>
        )}
      </div>

      {/* Emergency Contacts */}
      <div className="emergency-contacts">
        <h3>Your Emergency Contacts</h3>
        <div className="contacts-grid">
          {emergencyContacts.map((contact, index) => (
            <div key={index} className="contact-card">
              <div className="contact-info">
                <h4>{contact.name}</h4>
                <p>{contact.phone}</p>
                <span className="contact-relation">{contact.relation}</span>
              </div>
              <button 
                className="call-contact-btn"
                onClick={() => handleCall(contact.phone)}
              >
                <FaPhone /> Call
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Safety Tips */}
      <div className="safety-tips">
        <h3>Safety Tips</h3>
        <div className="tips-grid">
          <div className="tip-card">
            <h4>When Seeking Help</h4>
            <ul>
              <li>Call emergency services (911) for immediate danger</li>
              <li>Go to well-lit, public areas</li>
              <li>Trust your instincts</li>
              <li>Keep your phone charged and accessible</li>
            </ul>
          </div>
          <div className="tip-card">
            <h4>At Police Stations</h4>
            <ul>
              <li>File a report immediately</li>
              <li>Request a copy of the report</li>
              <li>Ask about victim services</li>
              <li>Get the officer's badge number</li>
            </ul>
          </div>
          <div className="tip-card">
            <h4>Medical Emergencies</h4>
            <ul>
              <li>Go to the nearest emergency room</li>
              <li>Bring any relevant medical records</li>
              <li>Ask about sexual assault nurse examiners</li>
              <li>Request documentation of injuries</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NearbyHelpPage; 