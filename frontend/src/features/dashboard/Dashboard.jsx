import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardSidebar from './components/DashboardSidebar/index.js';
import DashboardContent from './components/DashboardContent/index.js';
import './Dashboard.css';

const Dashboard = () => {
  const [searchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(
    searchParams.get('page') === 'settings' ? 'settings' : 'overview'
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="dashboard-container">
      <DashboardSidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
      />
      <DashboardContent 
        currentPage={currentPage} 
        sidebarCollapsed={sidebarCollapsed}
      />
    </div>
  );
};

export default Dashboard;
