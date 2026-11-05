import React from 'react';
import { IoNotificationsOutline } from 'react-icons/io5';
import { OverviewPage } from '../Overview/index.js';
import { RadarPage } from '../../../radar/index.js';
import { HistoryPage } from '../History/index.js';
import { OutfitsPage } from '../Outfits/index.js';
import { FavoritesPage } from '../../../favorites/index.js';
import { SettingsPage } from '../../../settings/index.js';
import { UserProfileIcon } from '../../../../components/common/UserProfileIcon/index.js';
import './DashboardContent.css';

const DashboardContent = ({ currentPage, sidebarCollapsed }) => {
  const renderContent = () => {
    switch(currentPage) {
      case 'overview': return <OverviewPage />;
      case 'radar': return <RadarPage />;
      case 'history': return <HistoryPage />;
      case 'outfits': return <OutfitsPage />;
      case 'favorites': return <FavoritesPage />;
      case 'settings': return <SettingsPage />;
      default: return <OverviewPage />;
    }
  };

  return (
    <div className={`dashboard-content ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="content-header">
        <h1>{getPageTitle(currentPage)}</h1>
        <div className="header-actions">
          <button className="action-btn" title="Notifications" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IoNotificationsOutline size={20} />
          </button>
          <UserProfileIcon />
        </div>
      </div>
      {renderContent()}
    </div>
  );
};

const getPageTitle = (page) => {
  const titles = {
    overview: 'Weather Overview',
    radar: 'Interactive Radar',
    history: 'Weather History & Trends',
    outfits: 'AI Outfit Recommender',
    favorites: 'Favorite Locations',
    settings: 'Settings'
  };
  return titles[page] || 'Dashboard';
};

export default DashboardContent;
