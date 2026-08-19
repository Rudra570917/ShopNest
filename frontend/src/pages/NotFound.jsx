import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      textAlign: 'center',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '72px', color: '#2874f0', margin: '0' }}>404</h1>
      <h2 style={{ fontSize: '24px', color: '#212121', marginBottom: '16px' }}>Page Not Found</h2>
      <p style={{ color: '#878787', marginBottom: '32px' }}>
        Oops! The page you are looking for does not exist you can go back to Home page and start exploring products!!
      </p>
      <Link to="/" className="btn btn-primary" style={{ padding: '12px 24px', fontSize: '16px', borderRadius: '4px', textDecoration: 'none' }}>
        Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
