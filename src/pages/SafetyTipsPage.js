import React, { useState } from 'react';
import { 
  FaShieldAlt, 
  FaBook, 
  FaGavel, 
  FaLightbulb, 
  FaExclamationTriangle,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaDownload,
  FaShare,
  FaHeart,
  FaEye,
  FaSearch,
  FaFilter,
  FaBookmark
} from 'react-icons/fa';
import './SafetyTipsPage.css';

const SafetyTipsPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookmarkedTips, setBookmarkedTips] = useState([]);

  const safetyTips = [
    {
      id: 1,
      title: "Personal Safety Tips",
      category: "personal",
      content: "Always be aware of your surroundings. Trust your instincts and avoid isolated areas, especially at night. Keep your phone charged and easily accessible.",
      tips: [
        "Stay in well-lit areas when walking at night",
        "Keep your phone charged and easily accessible",
        "Share your location with trusted contacts",
        "Trust your instincts - if something feels wrong, leave",
        "Learn self-defense techniques"
      ],
      emergencyContacts: ["911", "Local Police: 555-0123"],
      tags: ["personal", "night", "awareness"]
    },
    {
      id: 2,
      title: "Digital Safety",
      category: "digital",
      content: "Protect your digital privacy and security. Be cautious about sharing personal information online and use strong passwords.",
      tips: [
        "Use strong, unique passwords for all accounts",
        "Enable two-factor authentication",
        "Be cautious about sharing location on social media",
        "Regularly review privacy settings",
        "Never share personal information with strangers online"
      ],
      emergencyContacts: ["Cyber Crime Helpline: 1-800-CYBER"],
      tags: ["digital", "privacy", "online"]
    },
    {
      id: 3,
      title: "Transportation Safety",
      category: "transportation",
      content: "Stay safe while using public transportation or ride-sharing services. Always verify your driver and share your trip details.",
      tips: [
        "Share your trip details with trusted contacts",
        "Verify driver and vehicle information",
        "Sit in the back seat when possible",
        "Keep your phone handy for emergencies",
        "Trust your instincts about drivers"
      ],
      emergencyContacts: ["Ride-share Safety: 1-800-RIDE"],
      tags: ["transportation", "ride-sharing", "public-transit"]
    },
    {
      id: 4,
      title: "Workplace Safety",
      category: "workplace",
      content: "Maintain professional boundaries and report any harassment or inappropriate behavior immediately.",
      tips: [
        "Document any incidents of harassment",
        "Report inappropriate behavior to HR",
        "Maintain professional boundaries",
        "Keep records of all communications",
        "Know your workplace rights"
      ],
      emergencyContacts: ["HR Department", "Legal Aid: 1-800-LEGAL"],
      tags: ["workplace", "harassment", "professional"]
    },
    {
      id: 5,
      title: "Emergency Preparedness",
      category: "emergency",
      content: "Be prepared for emergencies by having essential contacts and information readily available.",
      tips: [
        "Keep emergency contacts easily accessible",
        "Have a safety plan for different scenarios",
        "Know your local emergency numbers",
        "Keep important documents in a safe place",
        "Practice emergency procedures regularly"
      ],
      emergencyContacts: ["911", "Local Emergency: 555-0000"],
      tags: ["emergency", "preparedness", "contacts"]
    }
  ];

  const legalRights = [
    {
      id: 1,
      title: "Right to Safety",
      description: "You have the fundamental right to be safe from harm and harassment in all environments.",
      laws: ["Title IX", "Civil Rights Act", "State Safety Laws"],
      resources: ["Legal Aid Services", "Women's Rights Organizations"]
    },
    {
      id: 2,
      title: "Workplace Rights",
      description: "Protection against harassment and discrimination in the workplace.",
      laws: ["Title VII", "Equal Pay Act", "Pregnancy Discrimination Act"],
      resources: ["EEOC", "Workplace Safety Organizations"]
    },
    {
      id: 3,
      title: "Digital Rights",
      description: "Protection of privacy and personal information in the digital age.",
      laws: ["GDPR", "CCPA", "Digital Privacy Laws"],
      resources: ["Privacy Rights Organizations", "Cyber Security Resources"]
    },
    {
      id: 4,
      title: "Transportation Rights",
      description: "Right to safe and non-discriminatory transportation services.",
      laws: ["Transportation Safety Laws", "Anti-Discrimination Laws"],
      resources: ["Transportation Safety Organizations", "Ride-share Safety"]
    }
  ];

  const filteredTips = safetyTips.filter(tip => {
    const matchesCategory = selectedCategory === 'all' || tip.category === selectedCategory;
    const matchesSearch = tip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tip.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tip.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const toggleBookmark = (tipId) => {
    setBookmarkedTips(prev => 
      prev.includes(tipId) 
        ? prev.filter(id => id !== tipId)
        : [...prev, tipId]
    );
  };

  const shareTip = (tip) => {
    if (navigator.share) {
      navigator.share({
        title: tip.title,
        text: tip.content,
        url: window.location.href
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(`${tip.title}: ${tip.content}`);
    }
  };

  const downloadSafetyGuide = () => {
    const guide = safetyTips.map(tip => 
      `${tip.title}\n${tip.content}\n\nTips:\n${tip.tips.map(tip => `• ${tip}`).join('\n')}\n\nEmergency Contacts: ${tip.emergencyContacts.join(', ')}\n\n`
    ).join('\n---\n\n');
    
    const blob = new Blob([guide], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'safety-guide.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="safety-tips-container">
      {/* Header */}
      <div className="safety-tips-header">
        <div className="header-content">
          <h1>Safety Tips & Knowledge Center</h1>
          <p>Essential safety information, legal rights, and emergency resources</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={downloadSafetyGuide}>
            <FaDownload /> Download Safety Guide
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="search-filter-section">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search safety tips..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${selectedCategory === 'personal' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('personal')}
          >
            Personal
          </button>
          <button 
            className={`filter-btn ${selectedCategory === 'digital' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('digital')}
          >
            Digital
          </button>
          <button 
            className={`filter-btn ${selectedCategory === 'transportation' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('transportation')}
          >
            Transportation
          </button>
          <button 
            className={`filter-btn ${selectedCategory === 'workplace' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('workplace')}
          >
            Workplace
          </button>
          <button 
            className={`filter-btn ${selectedCategory === 'emergency' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('emergency')}
          >
            Emergency
          </button>
        </div>
      </div>

      {/* Safety Tips */}
      <div className="tips-section">
        <h2>Safety Tips</h2>
        <div className="tips-grid">
          {filteredTips.map(tip => (
            <div key={tip.id} className="tip-card">
              <div className="tip-header">
                <div className="tip-icon">
                  <FaShieldAlt />
                </div>
                <div className="tip-actions">
                  <button 
                    className={`bookmark-btn ${bookmarkedTips.includes(tip.id) ? 'bookmarked' : ''}`}
                    onClick={() => toggleBookmark(tip.id)}
                  >
                    <FaBookmark />
                  </button>
                  <button 
                    className="share-btn"
                    onClick={() => shareTip(tip)}
                  >
                    <FaShare />
                  </button>
                </div>
              </div>
              <div className="tip-content">
                <h3>{tip.title}</h3>
                <p>{tip.content}</p>
                <div className="tip-list">
                  <h4>Key Tips:</h4>
                  <ul>
                    {tip.tips.map((tipItem, index) => (
                      <li key={index}>{tipItem}</li>
                    ))}
                  </ul>
                </div>
                <div className="emergency-contacts">
                  <h4>Emergency Contacts:</h4>
                  <div className="contact-list">
                    {tip.emergencyContacts.map((contact, index) => (
                      <span key={index} className="contact-item">
                        <FaPhone /> {contact}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="tip-tags">
                  {tip.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legal Rights */}
      <div className="legal-rights-section">
        <h2>Legal Rights</h2>
        <div className="rights-grid">
          {legalRights.map(right => (
            <div key={right.id} className="right-card">
              <div className="right-header">
                <FaGavel />
                <h3>{right.title}</h3>
              </div>
              <div className="right-content">
                <p>{right.description}</p>
                <div className="laws-section">
                  <h4>Relevant Laws:</h4>
                  <ul>
                    {right.laws.map((law, index) => (
                      <li key={index}>{law}</li>
                    ))}
                  </ul>
                </div>
                <div className="resources-section">
                  <h4>Resources:</h4>
                  <ul>
                    {right.resources.map((resource, index) => (
                      <li key={index}>{resource}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Resources */}
      <div className="emergency-resources-section">
        <h2>Emergency Resources</h2>
        <div className="resources-grid">
          <div className="resource-card emergency">
            <FaExclamationTriangle />
            <h3>Emergency Services</h3>
            <p>Immediate help in emergency situations</p>
            <div className="resource-contacts">
              <div className="contact-item">
                <FaPhone /> 911 (Emergency)
              </div>
              <div className="contact-item">
                <FaPhone /> 1-800-799-SAFE (Domestic Violence)
              </div>
              <div className="contact-item">
                <FaPhone /> 1-800-273-8255 (Suicide Prevention)
              </div>
            </div>
          </div>

          <div className="resource-card support">
            <FaHeart />
            <h3>Support Organizations</h3>
            <p>Organizations providing support and assistance</p>
            <div className="resource-contacts">
              <div className="contact-item">
                <FaEnvelope /> National Women's Law Center
              </div>
              <div className="contact-item">
                <FaEnvelope /> RAINN (Rape, Abuse & Incest National Network)
              </div>
              <div className="contact-item">
                <FaEnvelope /> Women's Rights Organizations
              </div>
            </div>
          </div>

          <div className="resource-card legal">
            <FaGavel />
            <h3>Legal Resources</h3>
            <p>Legal assistance and rights information</p>
            <div className="resource-contacts">
              <div className="contact-item">
                <FaEnvelope /> Legal Aid Services
              </div>
              <div className="contact-item">
                <FaEnvelope /> ACLU Women's Rights Project
              </div>
              <div className="contact-item">
                <FaEnvelope /> Employment Law Resources
              </div>
            </div>
          </div>

          <div className="resource-card local">
            <FaMapMarkerAlt />
            <h3>Local Resources</h3>
            <p>Find help in your local area</p>
            <div className="resource-contacts">
              <div className="contact-item">
                <FaPhone /> Local Police Department
              </div>
              <div className="contact-item">
                <FaPhone /> Local Women's Shelters
              </div>
              <div className="contact-item">
                <FaPhone /> Local Legal Aid Offices
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button className="action-card">
            <FaPhone />
            <h3>Call Emergency</h3>
            <p>Immediate emergency assistance</p>
          </button>
          <button className="action-card">
            <FaMapMarkerAlt />
            <h3>Find Safe Zones</h3>
            <p>Locate nearby safe locations</p>
          </button>
          <button className="action-card">
            <FaBook />
            <h3>Safety Training</h3>
            <p>Learn self-defense techniques</p>
          </button>
          <button className="action-card">
            <FaEnvelope />
            <h3>Report Incident</h3>
            <p>Report harassment or threats</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SafetyTipsPage; 