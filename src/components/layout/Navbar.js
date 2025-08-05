import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaBars, FaTimes, FaUser, FaSignOutAlt, FaCog, FaShieldAlt } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      setIsProfileDropdownOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/" className="navbar-logo">
            <FaShieldAlt className="logo-icon" />
            <span className="logo-text">Women Safety</span>
          </Link>
        </div>

        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link 
            to="/" 
            className={`navbar-link ${isActive('/') ? 'active' : ''}`}
            onClick={closeMenu}
          >
            Home
          </Link>
          
          {currentUser && (
            <>
              <Link 
                to="/dashboard" 
                className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Dashboard
              </Link>
              <Link 
                to="/sos" 
                className={`navbar-link ${isActive('/sos') ? 'active' : ''}`}
                onClick={closeMenu}
              >
                SOS
              </Link>
              <Link 
                to="/location" 
                className={`navbar-link ${isActive('/location') ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Location
              </Link>
              <Link 
                to="/voice" 
                className={`navbar-link ${isActive('/voice') ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Voice
              </Link>
              <Link 
                to="/ai-chat" 
                className={`navbar-link ${isActive('/ai-chat') ? 'active' : ''}`}
                onClick={closeMenu}
              >
                AI Chat
              </Link>
            </>
          )}
          
          <Link 
            to="/safety-tips" 
            className={`navbar-link ${isActive('/safety-tips') ? 'active' : ''}`}
            onClick={closeMenu}
          >
            Safety Tips
          </Link>
          <Link 
            to="/nearby-help" 
            className={`navbar-link ${isActive('/nearby-help') ? 'active' : ''}`}
            onClick={closeMenu}
          >
            Nearby Help
          </Link>
        </div>

        <div className="navbar-auth">
          {currentUser ? (
            <div className="user-profile">
              <button 
                className="profile-button"
                onClick={toggleProfileDropdown}
                aria-label="User profile"
              >
                <FaUser className="profile-icon" />
                <span className="user-name">{currentUser.displayName || 'User'}</span>
              </button>
              
              {isProfileDropdownOpen && (
                <div className="profile-dropdown">
                  <Link 
                    to="/profile" 
                    className="dropdown-item"
                    onClick={() => setIsProfileDropdownOpen(false)}
                  >
                    <FaCog className="dropdown-icon" />
                    Profile Settings
                  </Link>
                  <button 
                    className="dropdown-item logout-button"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt className="dropdown-icon" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        <button 
          className="navbar-toggle"
          onClick={toggleMenu}
          aria-label="Toggle navigation menu"
        >
          {isMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar; 