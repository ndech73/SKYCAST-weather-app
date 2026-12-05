import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  IoStatsChartOutline,
  IoMapOutline,
  IoTrendingUpOutline,
  IoShirtOutline,
  IoStarOutline,
  IoSettingsOutline,
  IoLogOutOutline,
  IoMenuOutline,
  IoCloseOutline
} from 'react-icons/io5';
import { useAuth } from '../../../../context/authContext.jsx';
import './DashboardSidebar.css';

const DashboardSidebar = ({ currentPage, setCurrentPage, sidebarCollapsed, setSidebarCollapsed }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const navigate = useNavigate();
  const { logout } = useAuth();

  const menuItems = [
    { id: 'overview', icon: <IoStatsChartOutline size={20} />, label: 'Weather Overview' },
    { id: 'radar', icon: <IoMapOutline size={20} />, label: 'Radar Map' },
    { id: 'history', icon: <IoTrendingUpOutline size={20} />, label: 'Weather History' },
    { id: 'outfits', icon: <IoShirtOutline size={20} />, label: 'Outfit Recommender' },
    { id: 'favorites', icon: <IoStarOutline size={20} />, label: 'Favorite Locations' },
    { id: 'settings', icon: <IoSettingsOutline size={20} />, label: 'Settings' },
    { id: 'logout', icon: <IoLogOutOutline size={20} />, label: 'Logout' }
  ];

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNavClick = (pageId) => {
    setCurrentPage(pageId);
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  const handleSettings = () => {
    setCurrentPage('settings');
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    try {
      await logout();
      setShowLogoutModal(false);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      setLogoutError('Unable to log out. Please try again.');
    }
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const sidebarClasses = `dashboard-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${isMobile && mobileMenuOpen ? 'mobile-open' : ''}`;

  return (
    <>
      {/* Mobile Menu Toggle Button */}
      {isMobile && (
        <button 
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {mobileMenuOpen ? <IoCloseOutline size={24} /> : <IoMenuOutline size={24} />}
        </button>
      )}
      
      {/* Sidebar */}
      <div className={sidebarClasses}>
        <div className="sidebar-header">
          {/* Only show toggle button on desktop */}
          {!isMobile && (
            <button 
              className="toggle-btn"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <IoMenuOutline size={20} />
            </button>
          )}
          
          {/* Show title on desktop (when not collapsed) OR on mobile when menu is open */}
          {((!sidebarCollapsed && !isMobile) || isMobile) && (
            <h2 
              className="sidebar-title"
              onClick={() => navigate('/home')}
              style={{ cursor: 'pointer' }}
            >
              SkyCast
            </h2>
          )}
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map(item => (
            item.id === 'logout' ? (
              <button
                key={item.id}
                className="nav-btn logout-btn"
                onClick={handleLogoutClick}
                title={item.label}
              >
                <span className="nav-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>{item.icon}</span>
                {((!sidebarCollapsed && !isMobile) || isMobile) && (
                  <span className="nav-label">{item.label}</span>
                )}
              </button>
            ) : item.id === 'settings' ? (
              <button
                key={item.id}
                className={`nav-btn ${currentPage === item.id ? 'active' : ''}`}
                onClick={handleSettings}
                title={item.label}
              >
                <span className="nav-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>{item.icon}</span>
                {((!sidebarCollapsed && !isMobile) || isMobile) && (
                  <span className="nav-label">{item.label}</span>
                )}
              </button>
            ) : (
              <button
                key={item.id}
                className={`nav-btn ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                title={item.label}
              >
                <span className="nav-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>{item.icon}</span>
                {((!sidebarCollapsed && !isMobile) || isMobile) && (
                  <span className="nav-label">{item.label}</span>
                )}
              </button>
            )
          ))}
        </nav>
      </div>
      
      {/* Overlay for mobile when menu is open */}
      {isMobile && mobileMenuOpen && (
        <div 
          className="mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal-overlay">
          <div className="logout-modal">
            <div className="logout-modal-icon" style={{ display: 'flex', justifyContent: 'center' }}>
              <IoLogOutOutline size={48} color="#e53e3e" />
            </div>
            <h3 className="logout-modal-title">Confirm Logout</h3>
            <p className="logout-modal-message">
              Are you sure you want to logout? You'll need to sign in again to access your account.
            </p>
            {logoutError && <p role="alert">{logoutError}</p>}
            <div className="logout-modal-actions">
              <button 
                className="logout-modal-btn cancel-btn"
                onClick={cancelLogout}
              >
                Cancel
              </button>
              <button 
                className="logout-modal-btn confirm-btn"
                onClick={confirmLogout}
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardSidebar;
