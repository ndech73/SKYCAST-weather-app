import React, { useState } from 'react';
import { LuMapPin, LuSearch, LuSun, LuMoon } from 'react-icons/lu';
import { IoCloseOutline } from 'react-icons/io5';
import './VerticalHeader.css';

/**
 * VerticalHeader
 * - Top-left: Current time, weekday, and date in clean typography.
 * - Top-right: Detected location (City, Country/Region) with GPS pin icon.
 * - Solar status / Day-Night preview toggle & Temp unit (°C / °F) switch.
 */
const VerticalHeader = ({
  weather,
  tempUnit = '°C',
  onToggleUnit,
  onSearchCity,
  onToggleDayNight,
  isNight = false
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && onSearchCity) {
      onSearchCity(query.trim());
      setQuery('');
      setSearchOpen(false);
    }
  };

  const fallbackNow = new Date();
  const fallbackTime = fallbackNow.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const fallbackWeekday = fallbackNow.toLocaleDateString('en-US', { weekday: 'long' });
  const fallbackDateStr = fallbackNow.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <header className="vertical-spa-header" aria-label="SkyCast Header">
      {/* Top Bar: Left Time/Date vs Right Detected Location */}
      <div className="header-primary-row">
        {/* Top-Left / Center: Current Live Time, Weekday, and Date */}
        <div className="header-datetime-block">
          <span className="live-clock-time">{weather.localTime || fallbackTime}</span>
          <span className="live-date-label">
            {weather.weekday || fallbackWeekday}, {weather.dateStr || fallbackDateStr}
          </span>
        </div>

        {/* Top-Right: Current Detected Location + Controls */}
        <div className="header-right-cluster">
          {/* Detected Location Badge */}
          <div className="detected-location-badge" title="Detected Location">
            <LuMapPin className="gps-pin-icon" />
            <div className="location-text-wrap">
              <span className="location-city-name">{weather.city}</span>
              <span className="location-region-name">{weather.region || weather.country}</span>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="header-actions">
            {/* Solar Day/Night Simulation Toggle */}
            <button
              className={`solar-mode-pill ${isNight ? 'mode-night' : 'mode-day'}`}
              onClick={onToggleDayNight}
              title={`Currently in ${isNight ? 'Night' : 'Day'} mode. Click to toggle solar state.`}
              aria-label="Toggle Solar State (Day/Night)"
            >
              {isNight ? (
                <>
                  <LuMoon className="solar-pill-icon" />
                  <span className="solar-pill-text">Night</span>
                </>
              ) : (
                <>
                  <LuSun className="solar-pill-icon" />
                  <span className="solar-pill-text">Day</span>
                </>
              )}
            </button>

            {/* City Search Trigger */}
            <button
              className="header-icon-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              title="Search City"
              aria-label="Search city weather"
            >
              {searchOpen ? <IoCloseOutline size={18} /> : <LuSearch size={16} />}
            </button>

            {/* °C / °F Unit Toggle */}
            <button
              className="header-unit-btn"
              onClick={onToggleUnit}
              title="Toggle Celsius / Fahrenheit"
              aria-label="Toggle Temperature Unit"
            >
              {tempUnit}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable City Search Drawer */}
      {searchOpen && (
        <form onSubmit={handleSearchSubmit} className="header-search-drawer animate-slide-down">
          <LuSearch className="drawer-search-icon" />
          <input
            type="text"
            className="drawer-search-input"
            placeholder="Search any global city (e.g. Nairobi, Tokyo, London, Paris)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <button type="submit" className="drawer-search-submit">
            Search
          </button>
        </form>
      )}
    </header>
  );
};

export default VerticalHeader;
