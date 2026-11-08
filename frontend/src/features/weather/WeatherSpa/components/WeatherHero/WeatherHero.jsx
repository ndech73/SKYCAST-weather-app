import React, { useState } from 'react';
import { 
  IoLocationOutline, 
  IoSearchOutline, 
  IoCloseOutline,
  IoArrowUpOutline,
  IoArrowDownOutline,
  IoSunnyOutline,
  IoRainyOutline,
  IoMoonOutline,
  IoThunderstormOutline
} from 'react-icons/io5';
import { WEATHER_PRESETS } from '../../weatherMockStates.js';
import './WeatherHero.css';

/**
 * WeatherHero
 * Compact, viewport-fitted hero header with city name, live date/time,
 * large bold temperature, condition text, and quick High/Low badge.
 */
const WeatherHero = ({
  weather,
  activePreset,
  onSelectPreset,
  onSearchCity,
  tempUnit = '°C',
  onToggleUnit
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

  const displayTemp = tempUnit === '°F' 
    ? Math.round(weather.temperature * 9 / 5 + 32)
    : Math.round(weather.temperature);

  const displayHigh = tempUnit === '°F'
    ? Math.round(weather.highTemp * 9 / 5 + 32)
    : Math.round(weather.highTemp);

  const displayLow = tempUnit === '°F'
    ? Math.round(weather.lowTemp * 9 / 5 + 32)
    : Math.round(weather.lowTemp);

  return (
    <header className="spa-hero-container">
      {/* Top Controls Row */}
      <div className="hero-top-bar">
        {/* Location Badge */}
        <div className="hero-location-badge">
          <IoLocationOutline className="location-pin-icon" />
          <span className="location-city">{weather.city}</span>
          <span className="location-country">{weather.country}</span>
        </div>

        {/* State Presets Switcher & Search Bar Trigger */}
        <div className="hero-controls-group">
          {/* Preset Buttons for Instant Testing */}
          <div className="preset-toggle-pill" role="tablist" aria-label="Weather condition switcher">
            <button
              className={`preset-btn ${activePreset === WEATHER_PRESETS.CLEAR_DAY ? 'active' : ''}`}
              onClick={() => onSelectPreset(WEATHER_PRESETS.CLEAR_DAY)}
              title="Clear Day Preset"
              aria-label="Clear Day"
            >
              <IoSunnyOutline />
              <span className="preset-label">Day</span>
            </button>
            <button
              className={`preset-btn ${activePreset === WEATHER_PRESETS.RAINY_EVENING ? 'active' : ''}`}
              onClick={() => onSelectPreset(WEATHER_PRESETS.RAINY_EVENING)}
              title="Rainy Evening Preset"
              aria-label="Rainy Evening"
            >
              <IoRainyOutline />
              <span className="preset-label">Rain</span>
            </button>
            <button
              className={`preset-btn ${activePreset === WEATHER_PRESETS.NIGHT_SKY ? 'active' : ''}`}
              onClick={() => onSelectPreset(WEATHER_PRESETS.NIGHT_SKY)}
              title="Clear Night Preset"
              aria-label="Clear Night"
            >
              <IoMoonOutline />
              <span className="preset-label">Night</span>
            </button>
            <button
              className={`preset-btn ${activePreset === WEATHER_PRESETS.THUNDERSTORM ? 'active' : ''}`}
              onClick={() => onSelectPreset(WEATHER_PRESETS.THUNDERSTORM)}
              title="Thunderstorm Preset"
              aria-label="Thunderstorm"
            >
              <IoThunderstormOutline />
              <span className="preset-label">Storm</span>
            </button>
          </div>

          {/* Search Toggle Button */}
          <button 
            className="hero-action-btn"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search city"
            title="Search City"
          >
            {searchOpen ? <IoCloseOutline size={20} /> : <IoSearchOutline size={18} />}
          </button>

          {/* Unit Toggle Button */}
          <button
            className="hero-unit-btn"
            onClick={onToggleUnit}
            title="Toggle °C / °F"
            aria-label="Toggle Temperature Unit"
          >
            {tempUnit}
          </button>
        </div>
      </div>

      {/* Expandable Search Input Row */}
      {searchOpen && (
        <form onSubmit={handleSearchSubmit} className="hero-search-drawer animate-slide-down">
          <IoSearchOutline className="drawer-search-icon" />
          <input
            type="text"
            className="drawer-search-input"
            placeholder="Search any global city (e.g. Tokyo, London, Nairobi)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <button type="submit" className="drawer-search-submit">
            Search
          </button>
        </form>
      )}

      {/* Hero Temperature & Condition Display */}
      <div className="hero-weather-display">
        {/* Date and Time Line */}
        <div className="hero-datetime-row">
          <span className="hero-time-badge">{weather.localTime}</span>
        </div>

        {/* Big Temperature Hero Number */}
        <div className="hero-temp-wrapper">
          <span className="hero-temp-number">{displayTemp}</span>
          <span className="hero-temp-degree">°</span>
        </div>

        {/* Condition Text & High/Low Badge */}
        <div className="hero-condition-row">
          <div className="hero-condition-text">{weather.condition}</div>

          <div className="hero-high-low-badge" aria-label={`High ${displayHigh} degrees, Low ${displayLow} degrees`}>
            <span className="hl-item high">
              <IoArrowUpOutline className="hl-arrow" />
              <span className="hl-label">H</span> {displayHigh}°
            </span>
            <span className="hl-divider">•</span>
            <span className="hl-item low">
              <IoArrowDownOutline className="hl-arrow" />
              <span className="hl-label">L</span> {displayLow}°
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default WeatherHero;
