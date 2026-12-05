import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { Intro } from './features/intro/index.js';
import { Login, Register } from './features/auth/index.js';
import PasswordReset from './features/auth/PasswordReset/PasswordReset.jsx';
import { WeatherHome as Home, WeatherSpa } from './features/weather/index.js';
import { Dashboard } from './features/dashboard/index.js';
import { AppInfoPage } from './features/settings/index.js';
import { ProtectedRoute } from './components/common/ProtectedRoute/index.js';
import { MobileLayout } from './components/layout/MobileLayout/index.js';
import { 
  MobileWeatherHome, 
  MobileFavorites, 
  MobileHistory, 
  MobileRadar 
} from './features/mobile/index.js';

// Mobile Dashboard Router
const MobileDashboard = () => {
  const [searchParams] = useSearchParams();
  const page = searchParams.get('page') || 'overview';

  return (
    <MobileLayout>
      {page === 'overview' && <MobileWeatherHome />}
      {page === 'settings' && <AppInfoPage />}
      {page === 'favorites' && <MobileFavorites />}
      {page === 'history' && <MobileHistory />}
      {page === 'radar' && <MobileRadar />}
    </MobileLayout>
  );
};

import GlobePage from './features/globe/GlobePage.jsx';

import FloatingNav from './components/common/FloatingNav/FloatingNav.jsx';

function AppRouter() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Intro />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<PasswordReset />} />
        <Route path="/reset-password" element={<PasswordReset />} />
        
        {/* Protected routes */}
        <Route 
          path="/home" 
          element={
            <ProtectedRoute>
              <><WeatherSpa /><FloatingNav /></>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              {isMobile ? <MobileDashboard /> : <Dashboard />}
            </ProtectedRoute>
          } 
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <><AppInfoPage /><FloatingNav /></>
            </ProtectedRoute>
          }
        />
        
        <Route path="/globe" element={<ProtectedRoute><><GlobePage /><FloatingNav /></></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default AppRouter;
