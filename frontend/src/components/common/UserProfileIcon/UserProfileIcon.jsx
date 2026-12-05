import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/authContext.jsx';
import { 
  IoPersonCircleOutline, 
  IoLocationOutline, 
  IoSettingsOutline, 
  IoStatsChartOutline, 
  IoStarOutline, 
  IoLogOutOutline 
} from 'react-icons/io5';
import './UserProfileIcon.css';

const DEFAULT_PROFILE = {
  name: '',
  email: '',
  location: '',
  avatar: '',
  avatarImage: null
};

const safeParseProfile = (value) => {
  try {
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object') return null;
    return { ...DEFAULT_PROFILE, ...parsed };
  } catch {
    return null;
  }
};

const loadProfileFromStorage = () => {
  const raw = localStorage.getItem('userProfile');
  if (!raw) return DEFAULT_PROFILE;
  return safeParseProfile(raw) || DEFAULT_PROFILE;
};

const UserProfileIcon = () => {
  // Initialize from localStorage ONCE (prevents render loops)
  const [userProfile, setUserProfile] = useState(loadProfileFromStorage);
  const [showDropdown, setShowDropdown] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Used to avoid unnecessary state updates (and to remove polling)
  const currentProfileString = useMemo(() => JSON.stringify(userProfile), [userProfile]);

  useEffect(() => {
    // Listen for profile updates from Settings page
    const handleProfileUpdate = (event) => {
      const next = event?.detail ? { ...DEFAULT_PROFILE, ...event.detail } : null;
      if (!next) return;

      const nextString = JSON.stringify(next);
      if (nextString !== currentProfileString) {
        setUserProfile(next);
      }
    };

    window.addEventListener('userProfileUpdated', handleProfileUpdate);

    // Also listen to storage events across tabs
    const handleStorage = (event) => {
      if (event.key === 'userProfile') {
        const next = event.newValue ? safeParseProfile(event.newValue) : DEFAULT_PROFILE;
        if (!next) return;
        const nextString = JSON.stringify(next);
        if (nextString !== currentProfileString) {
          setUserProfile(next);
        }
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('userProfileUpdated', handleProfileUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, [currentProfileString]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.user-profile-icon-container')) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showDropdown]);

  const handleSettingsClick = () => {
    setShowDropdown(false);
    navigate('/dashboard?page=settings');
  };

  const handleLogout = async () => {
    try {
      await logout();
      localStorage.removeItem('userProfile');
      setShowDropdown(false);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      setLogoutError('Unable to log out. Please try again.');
    }
  };

  const displayName = userProfile.name || user?.username || user?.email || 'User';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="user-profile-icon-container">
      <button
        className="user-profile-btn"
        onClick={() => setShowDropdown(!showDropdown)}
        title={displayName}
      >
        {userProfile.avatarImage ? (
          <img
            src={userProfile.avatarImage}
            alt="Profile"
            className="user-profile-image"
          />
        ) : (
          <span className="user-profile-emoji" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {userProfile.avatar && userProfile.avatar !== '👤' ? (
              userProfile.avatar
            ) : (
              <IoPersonCircleOutline size={28} />
            )}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="user-profile-dropdown">
          <div className="dropdown-header">
            <div className="dropdown-avatar">
              {userProfile.avatarImage ? (
                <img
                  src={userProfile.avatarImage}
                  alt="Profile"
                  className="dropdown-avatar-image"
                />
              ) : (
                <span className="dropdown-avatar-emoji" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {userProfile.avatar && userProfile.avatar !== '👤' ? (
                    userProfile.avatar
                  ) : (
                    <IoPersonCircleOutline size={40} />
                  )}
                </span>
              )}
            </div>
            <div className="dropdown-info">
              <h4>{userProfile.name || user?.username || 'User'}</h4>
              <p>{userProfile.email || user?.email || 'No email set'}</p>
              {userProfile.location && (
                <p className="user-location" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <IoLocationOutline /> {userProfile.location}
                </p>
              )}
            </div>
          </div>

          <div className="dropdown-divider"></div>

          <div className="dropdown-menu">
            <button className="dropdown-item" onClick={handleSettingsClick}>
              <span className="dropdown-icon"><IoSettingsOutline size={18} /></span>
              <span>Settings</span>
            </button>

            <button
              className="dropdown-item"
              onClick={() => {
                setShowDropdown(false);
                navigate('/dashboard?page=history');
              }}
            >
              <span className="dropdown-icon"><IoStatsChartOutline size={18} /></span>
              <span>Weather History</span>
            </button>

            <button
              className="dropdown-item"
              onClick={() => {
                setShowDropdown(false);
                navigate('/dashboard?page=favorites');
              }}
            >
              <span className="dropdown-icon"><IoStarOutline size={18} /></span>
              <span>Favorite Locations</span>
            </button>
          </div>

          <div className="dropdown-divider"></div>

          <button className="dropdown-item logout" onClick={handleLogout}>
            <span className="dropdown-icon"><IoLogOutOutline size={18} /></span>
            <span>Logout</span>
          </button>
          {logoutError && <p role="alert">{logoutError}</p>}
        </div>
      )}
    </div>
  );
};

export default UserProfileIcon;
