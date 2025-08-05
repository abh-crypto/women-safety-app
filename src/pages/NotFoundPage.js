import React from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaHome } from 'react-icons/fa';
import './NotFoundPage.css';

const NotFoundPage = () => {
  return (
    <div className="notfound-page">
      <div className="notfound-content">
        <FaExclamationTriangle className="notfound-icon" />
        <h1>404 - Page Not Found</h1>
        <p>Sorry, the page you are looking for does not exist or has been moved.</p>
        <Link to="/" className="home-link">
          <FaHome /> Go to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage; 