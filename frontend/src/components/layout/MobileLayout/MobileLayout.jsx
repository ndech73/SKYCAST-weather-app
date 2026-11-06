import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { 
  IoHomeOutline, 
  IoHome,
  IoStarOutline, 
  IoStar,
  IoStatsChartOutline,
  IoStatsChart,
  IoMapOutline,
  IoMap,
  IoSettingsOutline,
  IoSettings,
  IoNotificationsOutline
} from 'react-icons/io5';
import { WiDaySunny } from 'react-icons/wi';
import MobileNotificationToast from './MobileNotificationToast.jsx';
import { notify } from '../../../services/notifications/notificationEvents.js';
import { weatherAPI } from '../../../services/api/weatherApi.js';
import { useWeather } from '../../../context/weatherContext.jsx';
import { WeatherVideoBackground } from '../../../features/weather/background/index.js';
import '../../../styles/mobile.css';

const NAV_TABS = [
  { id: 'home', label: 'Home', icon: IoHomeOutline, activeIcon: IoHome },
  { id: 'favorites', label: 'Favorites', icon: IoStarOutline, activeIcon: IoStar },
  { id: 'history', label: 'History', icon: IoStatsChartOutline, activeIcon: IoStatsChart },
  { id: 'radar', label: 'Radar', icon: IoMapOutline, activeIcon: IoMap },
  { id: 'settings', label: 'Settings', icon: IoSettingsOutline, activeIcon: IoSettings },
];

const MobileLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState('home');
  const { weatherCondition, isNight } = useWeather();

  useEffect(() => {
    const path = location.pathname;
    const page = searchParams.get('page');
    
    if (path === '/home') setCurrentPage('home');
    else if (page === 'overview') setCurrentPage('overview');
    else if (page === 'radar') setCurrentPage('radar');
    else if (page === 'favorites') setCurrentPage('favorites');
    else if (page === 'history') setCurrentPage('history');
    else if (page === 'settings') setCurrentPage('settings');
  }, [location, searchParams]);

  const handleNavigation = (page) => {
    setCurrentPage(page);
    if (page === 'home') {
      navigate('/home');
    } else {
      navigate(`/dashboard?page=${page}`);
    }
  };

  // 🔔 Notification bell — fetch weather and show in-app toast
  const handleNotificationClick = async () => {
    try {
      const weatherData = await weatherAPI.getCurrentWeather('Nairobi');
      const city = weatherData.city || weatherData.name || 'Your location';
      const temp = Math.round(weatherData.temperature);
      const condition = weatherData.condition || 'Clear';

      notify.info(
        `${temp}°C — ${condition}\n${weatherData.humidity || 0}% humidity | ${weatherData.windSpeed || 0} m/s wind`,
        `Weather in ${city}`
      );
    } catch (error) {
      notify.warning('Unable to fetch latest weather. Check your connection.', 'Weather Update');
    }
  };

  const activeIndex = Math.max(0, NAV_TABS.findIndex((t) => t.id === currentPage));

  return (
    <div className="mobile-app-container">
      {/* Full-Screen Dynamic Atmospheric Weather Video Background */}
      <WeatherVideoBackground condition={weatherCondition} isNight={isNight} />

      {/* In-App Notification Toasts */}
      <MobileNotificationToast />

      {/* Top Header */}
      <header className="mobile-header">
        <div className="mobile-header-content">
          <div className="mobile-logo">
            <WiDaySunny className="mobile-logo-icon" />
            <span className="mobile-logo-text">SkyCast</span>
          </div>
          <div className="mobile-header-actions">
            <button 
              className="mobile-icon-btn" 
              aria-label="Notifications"
              onClick={handleNotificationClick}
            >
              <IoNotificationsOutline />
            </button>
            <button className="mobile-icon-btn" onClick={() => handleNavigation('settings')} aria-label="Settings">
              <IoSettingsOutline />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mobile-content">
        {children}
      </main>

      {/* Bottom Floating Glass Navigation */}
      <nav className="mobile-bottom-nav">
        {/* Animated Sliding Cyan Selection Indicator */}
        <div 
          className="mobile-nav-indicator"
          style={{
            width: `${100 / NAV_TABS.length}%`,
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`
          }}
          aria-hidden="true"
        />

        {NAV_TABS.map((tab) => {
          const isActive = currentPage === tab.id;
          const Icon = isActive ? tab.activeIcon : tab.icon;

          return (
            <button
              key={tab.id}
              className={`mobile-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => handleNavigation(tab.id)}
              aria-label={tab.label}
            >
              <span className="mobile-nav-icon">
                <Icon />
              </span>
              <span className="mobile-nav-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default MobileLayout;
