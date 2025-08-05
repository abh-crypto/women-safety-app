import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaShieldAlt, 
  FaMapMarkerAlt, 
  FaMicrophone, 
  FaRobot, 
  FaVideo, 
  FaPhone,
  FaArrowRight,
  FaHeart,
  FaUsers,
  FaGlobe
} from 'react-icons/fa';
import './HomePage.css';

const HomePage = () => {
  const { currentUser } = useAuth();

  const features = [
    {
      icon: <FaShieldAlt />,
      title: 'One-Click SOS Alert',
      description: 'Instantly alert emergency contacts with your current location and situation details.',
      color: 'primary'
    },
    {
      icon: <FaMapMarkerAlt />,
      title: 'Live Location Tracking',
      description: 'Real-time GPS tracking with automatic location sharing to trusted contacts.',
      color: 'secondary'
    },
    {
      icon: <FaMicrophone />,
      title: 'Voice-Activated Emergency',
      description: 'Use voice commands like "Help me" to trigger emergency alerts hands-free.',
      color: 'success'
    },
    {
      icon: <FaRobot />,
      title: 'AI Chat Monitoring',
      description: 'Advanced AI detects harassment and threats in messages, providing real-time alerts.',
      color: 'warning'
    },
    {
      icon: <FaVideo />,
      title: 'Automatic Recording',
      description: 'Record audio/video evidence automatically during emergency situations.',
      color: 'error'
    },
    {
      icon: <FaPhone />,
      title: 'Emergency Contacts',
      description: 'Manage trusted contacts who will be notified during emergencies.',
      color: 'primary'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Users Protected', icon: <FaUsers /> },
    { number: '50+', label: 'Countries Covered', icon: <FaGlobe /> },
    { number: '99.9%', label: 'Uptime', icon: <FaHeart /> },
    { number: '24/7', label: 'Support', icon: <FaPhone /> }
  ];

  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Stay Safe, Stay Connected</h1>
            <p>
              Empowering women with AI-powered safety features, real-time location tracking, 
              and instant emergency alerts. Your safety is our priority.
            </p>
            <div className="hero-buttons">
              {currentUser ? (
                <Link to="/dashboard" className="btn btn-primary btn-lg">
                  Go to Dashboard
                  <FaArrowRight />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Get Started Free
                    <FaArrowRight />
                  </Link>
                  <Link to="/login" className="btn btn-outline btn-lg">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Powerful Safety Features</h2>
            <p>Comprehensive protection designed specifically for women's safety needs</p>
          </div>
          
          <div className="feature-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className={`feature-icon ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <div className="stat-icon">
                  {stat.icon}
                </div>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Simple steps to ensure your safety</p>
          </div>
          
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Sign Up</h3>
              <p>Create your account and add emergency contacts</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Configure</h3>
              <p>Set up your safety preferences and location sharing</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Stay Protected</h3>
              <p>Use SOS button or voice commands when needed</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Take Control of Your Safety?</h2>
            <p>
              Join thousands of women who trust our app for their safety. 
              Get started today and experience peace of mind.
            </p>
            <div className="cta-buttons">
              {currentUser ? (
                <Link to="/sos" className="btn btn-danger btn-lg">
                  Emergency SOS
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Start Free Trial
                  </Link>
                  <Link to="/safety-tips" className="btn btn-outline btn-lg">
                    Learn More
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <h2>What Our Users Say</h2>
            <p>Real stories from women who found safety and peace of mind</p>
          </div>
          
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"This app gave me the confidence to travel alone. The SOS feature is incredibly reliable."</p>
              </div>
              <div className="testimonial-author">
                <strong>Sarah M.</strong>
                <span>Student, 22</span>
              </div>
            </div>
            
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"The voice activation feature is amazing. I can trigger help without even touching my phone."</p>
              </div>
              <div className="testimonial-author">
                <strong>Priya K.</strong>
                <span>Professional, 28</span>
              </div>
            </div>
            
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"The AI chat monitoring helped me identify a potential threat before it escalated."</p>
              </div>
              <div className="testimonial-author">
                <strong>Maria L.</strong>
                <span>Entrepreneur, 35</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage; 