import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaShieldAlt, FaPhone, FaEnvelope, FaMapMarkerAlt, FaTwitter, FaFacebook, FaInstagram, FaLinkedin } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-brand">
              <FaShieldAlt className="footer-logo" />
              <h3>Women Safety App</h3>
            </div>
            <p className="footer-description">
              Empowering women with AI-powered safety features, real-time location tracking, 
              and emergency alerts to ensure your safety and peace of mind.
            </p>
            <div className="footer-social">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
                <FaTwitter />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link">
                <FaFacebook />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link">
                <FaInstagram />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link">
                <FaLinkedin />
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/sos">SOS Emergency</Link></li>
              <li><Link to="/location">Location Tracking</Link></li>
              <li><Link to="/voice">Voice Commands</Link></li>
              <li><Link to="/ai-chat">AI Chat Monitor</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Safety Resources</h4>
            <ul className="footer-links">
              <li><Link to="/safety-tips">Safety Tips</Link></li>
              <li><Link to="/nearby-help">Nearby Help Centers</Link></li>
              <li><a href="#emergency-numbers">Emergency Numbers</a></li>
              <li><a href="#legal-rights">Legal Rights</a></li>
              <li><a href="#self-defense">Self Defense</a></li>
              <li><a href="#support-groups">Support Groups</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Emergency Contacts</h4>
            <div className="emergency-contacts-grid">
              <div className="contact-item">
                <FaPhone className="contact-icon" />
                <div className="contact-info-block">
                  <span className="contact-label">Police</span>
                  <span className="contact-value">100</span>
                </div>
              </div>
              <div className="contact-item">
                <FaPhone className="contact-icon" />
                <div className="contact-info-block">
                  <span className="contact-label">Women Helpline</span>
                  <span className="contact-value">1091</span>
                </div>
              </div>
              <div className="contact-item">
                <FaPhone className="contact-icon" />
                <div className="contact-info-block">
                  <span className="contact-label">Ambulance</span>
                  <span className="contact-value">102</span>
                </div>
              </div>
              <div className="contact-item">
                <FaEnvelope className="contact-icon" />
                <div className="contact-info-block">
                  <span className="contact-label">Email Support</span>
                  <span className="contact-value">support@womensafety.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p className="copyright">
              © {currentYear} Women Safety App. Made with <FaHeart className="heart-icon" /> for women's safety.
            </p>
            <div className="footer-bottom-links">
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Service</Link>
              <Link to="/cookies">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 