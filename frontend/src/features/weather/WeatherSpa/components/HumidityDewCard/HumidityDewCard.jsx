import React from 'react';
import { IoWaterOutline, IoInformationCircleOutline } from 'react-icons/io5';
import './HumidityDewCard.css';

/**
 * HumidityDewCard
 * Displays humidity percentage with a circular radial meter,
 * calculated dew point, and comfort assessment.
 */
const HumidityDewCard = ({ humidity, tempUnit = '°C' }) => {
  if (!humidity) return null;

  const { percentage = 50, dewPoint = 12, status = 'Comfortable', description = '' } = humidity;
  
  const displayDewPoint = tempUnit === '°F'
    ? Math.round(dewPoint * 9 / 5 + 32)
    : Math.round(dewPoint);

  // SVG Circular Meter calculation
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <article className="glass-card humidity-dew-card" aria-label="Humidity and Dew Point">
      {/* Header */}
      <div className="card-header">
        <div className="card-header-title">
          <IoWaterOutline className="card-header-icon" />
          <span>Humidity & Dew Point</span>
        </div>
        <span className="card-header-badge">{status}</span>
      </div>

      {/* Main Content Body */}
      <div className="humidity-card-body">
        {/* Left: Circular SVG Meter */}
        <div className="humidity-meter-wrapper">
          <svg className="humidity-radial-svg" viewBox="0 0 100 100">
            <circle
              className="radial-bg"
              cx="50"
              cy="50"
              r={radius}
            />
            <circle
              className="radial-progress"
              cx="50"
              cy="50"
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="humidity-center-label">
            <span className="humidity-val-number">{percentage}</span>
            <span className="humidity-val-percent">%</span>
          </div>
        </div>

        {/* Right: Dew Point & Comfort Details */}
        <div className="humidity-info-column">
          <div className="metric-box">
            <span className="metric-label">Dew Point</span>
            <span className="metric-value">{displayDewPoint}°{tempUnit}</span>
          </div>

          <div className="metric-box">
            <span className="metric-label">Comfort Level</span>
            <span className="metric-value-pill">{status}</span>
          </div>
        </div>
      </div>

      {/* Footer Advisory */}
      <p className="humidity-advisory-text">
        <IoInformationCircleOutline className="advisory-icon" />
        {description}
      </p>
    </article>
  );
};

export default HumidityDewCard;
