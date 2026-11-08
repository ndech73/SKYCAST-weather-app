import React from 'react';
import { IoLeafOutline, IoInformationCircleOutline } from 'react-icons/io5';
import './AirQualityCard.css';

/**
 * AirQualityCard
 * Visual AQI index level, status badge, pollutant breakdown (PM2.5, PM10, O3, NO2),
 * and environmental advisory text.
 */
const AirQualityCard = ({ aqi }) => {
  if (!aqi) return null;

  const {
    value = 32,
    category = 'Good',
    description = 'Air quality is satisfactory and poses little or no health risk.',
    pollutants = {}
  } = aqi;

  // Max scale calculation for AQI progress bar (0 - 300)
  const aqiPercentage = Math.min(Math.max((value / 300) * 100, 4), 100);

  // Badge category class helper
  const getCategoryClass = (cat) => {
    const normalized = (cat || 'good').toLowerCase().replace(/\s+/g, '-');
    return `aqi-badge-${normalized}`;
  };

  return (
    <article className="glass-card air-quality-card" aria-label="Air Quality Index">
      {/* Card Header */}
      <div className="card-header">
        <div className="card-header-title">
          <IoLeafOutline className="card-header-icon" />
          <span>Air Quality</span>
        </div>
        <span className={`card-header-badge ${getCategoryClass(category)}`}>
          {category}
        </span>
      </div>

      {/* Main AQI Score & Bar */}
      <div className="aqi-main-score-section">
        <div className="aqi-value-row">
          <span className="aqi-number">{value}</span>
          <span className="aqi-scale-caption">AQI (US EPA)</span>
        </div>

        {/* Gradient Multi-segment Progress Bar */}
        <div className="aqi-track-bar">
          <div
            className="aqi-track-fill"
            style={{ width: `${aqiPercentage}%` }}
          />
          <div
            className="aqi-thumb-indicator"
            style={{ left: `calc(${aqiPercentage}% - 6px)` }}
          />
        </div>
      </div>

      {/* Pollutant Grid */}
      <div className="aqi-pollutants-grid">
        <div className="pollutant-item">
          <span className="pollutant-label">PM2.5</span>
          <span className="pollutant-val">
            {pollutants.pm25?.value ?? '7.8'} <span className="pollutant-unit">µg</span>
          </span>
        </div>
        <div className="pollutant-item">
          <span className="pollutant-label">PM10</span>
          <span className="pollutant-val">
            {pollutants.pm10?.value ?? '16.4'} <span className="pollutant-unit">µg</span>
          </span>
        </div>
        <div className="pollutant-item">
          <span className="pollutant-label">O₃</span>
          <span className="pollutant-val">
            {pollutants.o3?.value ?? '42.1'} <span className="pollutant-unit">µg</span>
          </span>
        </div>
        <div className="pollutant-item">
          <span className="pollutant-label">NO₂</span>
          <span className="pollutant-val">
            {pollutants.no2?.value ?? '12.3'} <span className="pollutant-unit">µg</span>
          </span>
        </div>
      </div>

      {/* Health Advisory Text */}
      <p className="aqi-advisory-text">
        <IoInformationCircleOutline className="aqi-info-icon" />
        {description}
      </p>
    </article>
  );
};

export default AirQualityCard;
