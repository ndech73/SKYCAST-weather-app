import React from 'react';
import { NavLink } from 'react-router-dom';
import { LuCloudSun, LuGlobe } from 'react-icons/lu';
import './FloatingNav.css';

const FloatingNav = () => (
  <nav className="floating-nav" aria-label="Main pages">
    <NavLink to="/home">
      <LuCloudSun size={20} />
      <span>Weather</span>
    </NavLink>
    <NavLink to="/globe">
      <LuGlobe size={20} />
      <span>Earth</span>
    </NavLink>
  </nav>
);

export default FloatingNav;