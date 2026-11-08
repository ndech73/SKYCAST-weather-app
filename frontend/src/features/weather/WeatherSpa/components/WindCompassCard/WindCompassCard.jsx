import React from 'react';
import { WiWindy } from 'react-icons/wi';
import './WindCompassCard.css';

/**
 * WindCompassCard
 * Displays wind speed, gust metrics, and an animated SVG compass dial
 * with a dynamic pointing needle aligned with cardinal degrees.
 */
const WindCompassCard = ({ wind }) => {
  if (!wind) return null;

  const { speed = 12, unit = 'km/h', gust = 18, degree = 0, direction = 'N', status = 'Gentle' } = wind;

  return (
    <article className="glass-card wind-compass-card" aria-label="Wind Speed and Direction">
      {/* Header */}
      <div className="card-header">
        <div className="card-header-title">
          <WiWindy className="card-header-icon" />
          <span>Wind & Gusts</span>
        </div>
        <span className="card-header-badge">{status}</span>
      </div>

      {/* Main Body */}
      <div className="wind-card-body">
        {/* Left: Speed readout */}
        <div className="wind-speed-section">
          <div className="wind-speed-large">
            <span className="speed-number">{speed}</span>
            <span className="speed-unit">{unit}</span>
          </div>

          <div className="wind-gust-badge">
            <span className="gust-label">Gusts:</span>
            <span className="gust-value">{gust} {unit}</span>
          </div>

          <div className="wind-bearing-tag">
            <span className="direction-label">{direction}</span>
            <span className="direction-degree">({degree}°)</span>
          </div>
        </div>

        {/* Right: SVG Compass Dial */}
        <div className="compass-dial-container">
          <svg className="compass-svg" viewBox="0 0 110 110">
            {/* Outer Compass Ring */}
            <circle cx="55" cy="55" r="50" className="compass-ring-outer" />
            <circle cx="55" cy="55" r="42" className="compass-ring-inner" />

            {/* Cardinal Direction Letters */}
            <text x="55" y="16" className="cardinal-text cardinal-n">N</text>
            <text x="96" y="58" className="cardinal-text">E</text>
            <text x="55" y="100" className="cardinal-text">S</text>
            <text x="14" y="58" className="cardinal-text">W</text>

            {/* Degree Ticks */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
              <line
                key={i}
                x1="55"
                y1="8"
                x2="55"
                y2="13"
                className="compass-tick"
                transform={`rotate(${angle} 55 55)`}
              />
            ))}

            {/* Rotating Arrow / Needle */}
            <g 
              className="compass-needle-group"
              style={{
                transform: `rotate(${degree}deg)`,
                transformOrigin: '55px 55px',
                transition: 'transform 1s cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            >
              {/* North Pointer (Cyan) */}
              <polygon points="55,20 50,55 60,55" className="needle-north" />
              {/* South Pointer (Muted) */}
              <polygon points="55,90 50,55 60,55" className="needle-south" />
              {/* Center Pivot Point */}
              <circle cx="55" cy="55" r="4" className="needle-pivot" />
            </g>
          </svg>
        </div>
      </div>
    </article>
  );
};

export default WindCompassCard;
