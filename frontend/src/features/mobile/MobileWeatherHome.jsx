import React, { useState, useEffect } from 'react';
import { weatherAPI } from '../../services/api/weatherApi.js';
import { 
  IoSearchOutline, 
  IoLocationOutline,
  IoWaterOutline,
  IoSpeedometerOutline,
  IoEyeOutline,
  IoChevronForwardOutline,
  IoChevronDownOutline,
  IoRefreshOutline,
  IoWarningOutline
} from 'react-icons/io5';
import { 
  WiDaySunny, 
  WiCloudy, 
  WiRain, 
  WiThunderstorm,
  WiSnow,
  WiFog,
  WiDayCloudy,
  WiNightClear,
  WiWindy
} from 'react-icons/wi';
import { useWeather } from '../../context/weatherContext.jsx';
import { AnimatedTemperature } from '../../components/common/index.js';

const MobileWeatherHome = () => {
  const { updateWeather, activeCity } = useWeather();
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeHour, setActiveHour] = useState(0);
  const [expandedDay, setExpandedDay] = useState(null);

  useEffect(() => {
    fetchWeather(activeCity || 'Nairobi', false);
  }, []);

  const fetchWeather = async (city, isSearchAction = false) => {
    try {
      if (isSearchAction && weatherData) {
        setIsSearching(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const data = await weatherAPI.getCurrentWeather(city);
      setWeatherData(data);
      updateWeather(data);
    } catch (err) {
      setError('Unable to fetch weather data');
      console.error(err);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchWeather(searchQuery.trim(), true);
    }
  };

  const getWeatherIcon = (condition) => {
    if (!condition) return <WiDaySunny />;
    
    const cond = condition.toLowerCase();
    if (cond.includes('thunder')) return <WiThunderstorm />;
    if (cond.includes('rain')) return <WiRain />;
    if (cond.includes('snow')) return <WiSnow />;
    if (cond.includes('cloud')) return <WiCloudy />;
    if (cond.includes('clear') || cond.includes('sunny')) return <WiDaySunny />;
    if (cond.includes('fog') || cond.includes('mist')) return <WiFog />;
    return <WiDayCloudy />;
  };

  // Initial loading glass skeleton (prevents abrupt white/black blank screen)
  if (loading && !weatherData) {
    return (
      <div className="mobile-skeleton-container mobile-animate-in">
        <div className="mobile-skeleton-search" />
        <div className="mobile-skeleton-current-card">
          <div className="mobile-skeleton-line short" />
          <div className="mobile-skeleton-temp" />
          <div className="mobile-skeleton-line medium" />
          <div className="mobile-skeleton-grid">
            <div className="mobile-skeleton-pill" />
            <div className="mobile-skeleton-pill" />
            <div className="mobile-skeleton-pill" />
          </div>
        </div>
        <div className="mobile-skeleton-section" />
      </div>
    );
  }

  if (error && !weatherData) {
    return (
      <div className="mobile-error mobile-animate-in">
        <div className="mobile-error-icon" style={{ display: 'flex', justifyContent: 'center' }}>
          <IoWarningOutline size={40} color="#dc2626" />
        </div>
        <h3 className="mobile-error-title">Oops!</h3>
        <p className="mobile-error-message">{error}</p>
        <button className="mobile-retry-btn" onClick={() => fetchWeather('Nairobi')}>
          <IoRefreshOutline style={{ marginRight: '0.5rem' }} />
          Try Again
        </button>
      </div>
    );
  }

  if (!weatherData) {
    return (
      <div className="mobile-empty-state mobile-animate-in">
        <div className="mobile-empty-icon">
          <WiDaySunny style={{ fontSize: '4rem' }} />
        </div>
        <h2 className="mobile-empty-title">No Weather Data</h2>
        <p className="mobile-empty-message">Search for a city to see weather information</p>
      </div>
    );
  }

  return (
    <div className="mobile-dashboard-container">
      {/* 1. Location & Search Bar (Entrance Stagger 1) */}
      <div className="mobile-search animate-stagger-1">
        <form onSubmit={handleSearch}>
          <div className={`mobile-search-input-wrapper ${isSearching ? 'searching' : ''}`}>
            {isSearching ? (
              <div className="mobile-search-spinner" />
            ) : (
              <IoSearchOutline className="mobile-search-icon" />
            )}
            <input
              type="text"
              className="mobile-search-input"
              placeholder="Search city (e.g. London, Tokyo)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={isSearching}
            />
          </div>
        </form>
      </div>

      {/* 2. Primary Atmospheric Weather Card with Glass Light Sweep (Entrance Stagger 2 & 3) */}
      <div className="mobile-current-weather glass-card-reflection animate-stagger-2">
        {/* Subtle glass reflection sheen */}
        <div className="glass-light-sweep" aria-hidden="true" />

        <div className="mobile-weather-location">
          <IoLocationOutline className="mobile-location-icon" />
          <span className="mobile-location-name">{weatherData.location || 'Unknown'}</span>
          {isSearching && <span className="mobile-updating-badge">Updating...</span>}
        </div>

        <div className="mobile-weather-main">
          <div className="mobile-temp-section">
            <div className="mobile-temperature">
              <AnimatedTemperature value={weatherData.temperature} unit="°" />
            </div>
            <div className="mobile-condition animate-fade-condition" key={weatherData.condition}>
              {weatherData.condition || 'Clear'}
            </div>
            <div className="mobile-feels-like">
              Feels like{' '}
              <AnimatedTemperature 
                value={weatherData.feels_like || weatherData.temperature} 
                unit="°" 
              />
            </div>
          </div>
          <div className="mobile-weather-icon-large animate-icon-float">
            {getWeatherIcon(weatherData.condition)}
          </div>
        </div>

        {/* 3. Weather Details Cards with Staggered Entrance (Entrance Stagger 4) */}
        <div className="mobile-weather-details animate-stagger-3">
          <div className="mobile-detail-item">
            <WiWindy className="mobile-detail-icon" />
            <div className="mobile-detail-value">
              {typeof weatherData.wind_speed === 'number' 
                ? weatherData.wind_speed.toFixed(1) 
                : (weatherData.windSpeed?.toFixed?.(1) || '0')} m/s
            </div>
            <div className="mobile-detail-label">Wind</div>
          </div>
          <div className="mobile-detail-item">
            <IoWaterOutline className="mobile-detail-icon" />
            <div className="mobile-detail-value">{weatherData.humidity || 0}%</div>
            <div className="mobile-detail-label">Humidity</div>
          </div>
          <div className="mobile-detail-item">
            <IoEyeOutline className="mobile-detail-icon" />
            <div className="mobile-detail-value">{(weatherData.visibility || 10) / 1000} km</div>
            <div className="mobile-detail-label">Visibility</div>
          </div>
        </div>
      </div>

      {/* 4. Hourly Forecast Section with Fluid Scrolling & Active Card Glow (Entrance Stagger 5) */}
      <div className="mobile-hourly-section animate-stagger-4">
        <div className="mobile-section-header">
          <h3 className="mobile-section-title">Hourly Forecast</h3>
          <span className="mobile-see-all">
            24 Hours <IoChevronForwardOutline style={{ verticalAlign: 'middle' }} />
          </span>
        </div>

        <div className="mobile-hourly-scroll">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((hour) => {
            const isSelected = activeHour === hour;
            const hourOffsetTemp = weatherData.temperature - hour * 0.4;

            return (
              <div 
                key={hour} 
                className={`mobile-hourly-card ${isSelected ? 'active' : ''}`}
                onClick={() => setActiveHour(hour)}
                role="button"
                tabIndex={0}
                aria-label={`Forecast for hour ${hour}`}
                style={{ '--hourly-index': hour }}
              >
                <div className="mobile-hourly-time">
                  {hour === 0 
                    ? 'Now' 
                    : new Date(Date.now() + hour * 3600000).toLocaleTimeString('en-US', { hour: 'numeric' })}
                </div>
                <div className="mobile-hourly-icon">
                  {hour % 3 === 0 ? <WiDaySunny /> : hour % 3 === 1 ? <WiDayCloudy /> : <WiCloudy />}
                </div>
                <div className="mobile-hourly-temp">
                  <AnimatedTemperature value={hourOffsetTemp} unit="°" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. 7-Day Forecast Section with Cascading Entrance & Expansion (Entrance Stagger 6) */}
      <div className="mobile-daily-section animate-stagger-5">
        <div className="mobile-section-header">
          <h3 className="mobile-section-title">7-Day Forecast</h3>
        </div>

        <div className="mobile-daily-list">
          {['Today', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
            const isExpanded = expandedDay === index;
            const highTemp = weatherData.temperature + index * 0.5;
            const lowTemp = weatherData.temperature - 4 + index * 0.3;

            return (
              <div 
                key={index} 
                className={`mobile-daily-item ${isExpanded ? 'expanded' : ''}`}
                onClick={() => setExpandedDay(isExpanded ? null : index)}
                role="button"
                tabIndex={0}
                style={{ '--item-index': index }}
              >
                <div className="mobile-daily-item-main">
                  <div className="mobile-day-info">
                    <div className="mobile-day-icon">
                      {index % 3 === 0 ? <WiDaySunny /> : index % 3 === 1 ? <WiRain /> : <WiDayCloudy />}
                    </div>
                    <div>
                      <div className="mobile-day-name">{day}</div>
                      <div className="mobile-day-condition">
                        {index % 3 === 0 ? 'Sunny' : index % 3 === 1 ? 'Showers' : 'Partly Cloudy'}
                      </div>
                    </div>
                  </div>
                  <div className="mobile-day-temp">
                    <span className="mobile-temp-high">
                      <AnimatedTemperature value={highTemp} unit="°" />
                    </span>
                    <span className="mobile-temp-low">
                      <AnimatedTemperature value={lowTemp} unit="°" />
                    </span>
                    <IoChevronDownOutline className={`mobile-expand-icon ${isExpanded ? 'rotated' : ''}`} />
                  </div>
                </div>

                {/* Expandable Forecast Details */}
                {isExpanded && (
                  <div className="mobile-daily-expanded-details animate-expand">
                    <div className="mobile-expanded-pill">
                      <span>Precipitation:</span> <strong>{15 + index * 10}%</strong>
                    </div>
                    <div className="mobile-expanded-pill">
                      <span>UV Index:</span> <strong>{Math.min(3 + index, 9)} (Moderate)</strong>
                    </div>
                    <div className="mobile-expanded-pill">
                      <span>Wind:</span> <strong>{(3.2 + index * 0.4).toFixed(1)} m/s</strong>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MobileWeatherHome;
