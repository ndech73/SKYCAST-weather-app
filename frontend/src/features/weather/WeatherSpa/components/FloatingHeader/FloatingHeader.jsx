import React, { useState } from 'react';
import { 
  LuMapPin, 
  LuSearch, 
  LuSun, 
  LuMoon, 
  LuSmartphone, 
  LuMonitor,
  LuArrowUp,
  LuArrowDown
} from 'react-icons/lu';
import { IoCloseOutline } from 'react-icons/io5';
import './FloatingHeader.css';

/**
 * FloatingHeader
 * Floating Metrics with NO card background (avoiding box-fatigue).
 * - Left: Live weather status label & sleek control pills.
 * - Top-Right Anchor: Massive floating temperature display, with location,
 *   day/date, and high/low stacked neatly underneath.
 */
const FloatingHeader = ({
  weather,
  tempUnit = '°C',
  onToggleUnit,
  onToggleMode,
  isNight = false,
  viewportMode = 'auto', // 'auto', 'desktop', 'mobile'
  onChangeViewportMode,
  onSearchCity
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const displayTemp = tempUnit === '°F'
    ? Math.round(weather.temperature * 9 / 5 + 32)
    : Math.round(weather.temperature);

  const displayHigh = tempUnit === '°F'
    ? Math.round(weather.highTemp * 9 / 5 + 32)
    : Math.round(weather.highTemp);

  const displayLow = tempUnit === '°F'
    ? Math.round(weather.lowTemp * 9 / 5 + 32)
    : Math.round(weather.lowTemp);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && onSearchCity) {
      onSearchCity(query.trim());
      setQuery('');
      setSearchOpen(false);
    }
  };

  return (
    <header className="floating-header-root" aria-label="Weather Dashboard Header">
      {/* LEFT: Floating Condition Heading & Control Actions */}
      <div className="floating-left-cluster">
        {/* Live Weather Status Label (Floating, no box) */}
        <div className="floating-condition-block">
          <span className="live-telemetry-tag">Live Atmospheric Telemetry</span>
          <h1 className="floating-condition-title">{weather.condition}</h1>
          <p className="floating-summary-text">{weather.summary}</p>
        </div>

        {/* Floating Demo Control Pills */}
        <div className="floating-controls-strip">
          {/* Day / Night Theme Switcher */}
          <button
            className={`pill-btn ${isNight ? 'pill-night' : 'pill-day'}`}
            onClick={onToggleMode}
            title="Toggle between Day/Clear and Night/Storm atmosphere"
            aria-label="Toggle Day/Night Mode"
          >
            {isNight ? <LuMoon className="pill-icon" /> : <LuSun className="pill-icon" />}
            <span>{isNight ? 'Night / Storm' : 'Day / Clear'}</span>
          </button>

          {/* Viewport Preview Toggle (Desktop Widescreen vs Mobile Flow) */}
          <div className="viewport-toggle-group" title="Preview Viewport Strategy">
            <button
              className={`vp-btn ${viewportMode === 'auto' ? 'active' : ''}`}
              onClick={() => onChangeViewportMode('auto')}
              title="Responsive Viewport (Auto)"
              aria-label="Auto Viewport"
            >
              Auto
            </button>
            <button
              className={`vp-btn ${viewportMode === 'desktop' ? 'active' : ''}`}
              onClick={() => onChangeViewportMode('desktop')}
              title="Desktop Widescreen Viewport"
              aria-label="Desktop Layout"
            >
              <LuMonitor size={14} />
            </button>
            <button
              className={`vp-btn ${viewportMode === 'mobile' ? 'active' : ''}`}
              onClick={() => onChangeViewportMode('mobile')}
              title="Mobile Single-Hand Viewport"
              aria-label="Mobile Layout"
            >
              <LuSmartphone size={14} />
            </button>
          </div>

          {/* Unit Toggle */}
          <button 
            className="pill-btn unit-pill"
            onClick={onToggleUnit}
            title="Toggle °C / °F"
            aria-label="Toggle Temperature Unit"
          >
            {tempUnit}
          </button>

          {/* City Search Trigger */}
          <button
            className="pill-icon-btn"
            onClick={() => setSearchOpen(!searchOpen)}
            title="Search Global City"
            aria-label="Search City"
          >
            {searchOpen ? <IoCloseOutline size={18} /> : <LuSearch size={16} />}
          </button>
        </div>

        {/* Expandable Search Drawer */}
        {searchOpen && (
          <form onSubmit={handleSearchSubmit} className="floating-search-bar animate-fade">
            <LuSearch className="search-bar-icon" />
            <input
              type="text"
              placeholder="Search city (e.g. Tokyo, London, Nairobi, Miami)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="search-bar-input"
              autoFocus
            />
            <button type="submit" className="search-bar-submit">
              Lookup
            </button>
          </form>
        )}
      </div>

      {/* TOP-RIGHT ANCHOR: Massive Floating Temperature + Stacked Location & Time */}
      <div className="floating-right-anchor">
        {/* Massive Floating Temperature */}
        <div className="massive-temperature-row">
          <span className="massive-temp-number">{displayTemp}</span>
          <span className="massive-temp-degree">°</span>
        </div>

        {/* Stacked Location Badge directly below temperature */}
        <div className="anchor-location-row" title="Detected Location">
          <LuMapPin className="anchor-gps-icon" />
          <span className="anchor-city">{weather.city}</span>
          <span className="anchor-country">{weather.country}</span>
        </div>

        {/* Current Day, Date & Live Time directly below location */}
        <div className="anchor-datetime-row">
          <span className="anchor-weekday">{weather.weekday},</span>
          <span className="anchor-datestr">{weather.dateStr}</span>
          <span className="anchor-bullet">•</span>
          <span className="anchor-time">{weather.localTime}</span>
        </div>

        {/* High / Low Range Indicator */}
        <div className="anchor-highlow-row">
          <span className="anchor-hl-val high">
            <LuArrowUp size={12} /> H: {displayHigh}°
          </span>
          <span className="anchor-hl-divider">/</span>
          <span className="anchor-hl-val low">
            <LuArrowDown size={12} /> L: {displayLow}°
          </span>
        </div>
      </div>
    </header>
  );
};

export default FloatingHeader;
