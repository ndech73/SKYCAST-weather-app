import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  if (!isAuthenticated) {
    // Automatically initialize guest session so users can immediately test & experience the app
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userEmail', 'guest@skycast.app');
    localStorage.setItem('userName', 'Guest User');
    localStorage.setItem('userId', 'guest-user');
  }
  
  return children;
};

export default ProtectedRoute;
