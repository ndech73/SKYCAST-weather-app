import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/authContext.jsx';

const ProtectedRoute = ({ children }) => {
  const { user, status, error, refreshSession } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <div role="status" aria-live="polite">Verifying your session...</div>;
  }

  if (status === 'error') {
    return (
      <div role="alert">
        <p>{error}</p>
        <button type="button" onClick={refreshSession}>Retry</button>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;
