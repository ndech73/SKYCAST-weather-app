import React from 'react';
import { IoSunnyOutline, IoShieldCheckmarkOutline } from 'react-icons/io5';
import './UvIndexGaugeCard.css';

/**
 * UvIndexGaugeCard
 * Semi-circular radial gauge indicating the UV index severity
 * with advisory guidance.
 */
const UvIndexGaugeCard = ({ uv }) => {
  if (!uv) return null;

  const { index = 5.0, category = 'Moderate', advice = 'Use sun protection until evening.' } = uv;

  // Gauge calculations for 180-degree semi-circle
  // Value mapped from 0 to 12
  const clampedIndex = Math.min(Math.max(index, 0), 12);
  const percentage = clampedIndex / 12; // 0 to 1
  
  // Angle from -180 deg to 0 deg
  const needleAngle = -180 + percentage * 180;

  // Arc path constants
  const arcRadius = 45;
  const arcCircumference = Math.PI * arcRadius;
  const dashOffset = arcCircumference * (1 - percentage);

  return (
    <article className="glass-card uv-gauge-card" aria-label="UV Index Gauge">
      {/* Header */}
      <div className="card-header">
        <div className="card-header-title">
          <IoSunnyOutline className="card-header-icon" />
          <span>UV Index</span>
        </div>
        <span className={`card-header-badge uv-badge-${category.toLowerCase().replace(/\s+/g, '-')}`}>
          {category}
        </span>
      </div>

      {/* Main Semi-Circle Gauge */}
      <div className="uv-gauge-content">
        <div className="uv-gauge-visual">
          <svg className="uv-gauge-svg" viewBox="0 0 120 75">
            <defs>
              <linearGradient id="uvArcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22c55e" />   {/* Low */}
                <stop offset="30%" stopColor="#eab308" />  {/* Moderate */}
                <stop offset="65%" stopColor="#f97316" />  {/* High */}
                <stop offset="85%" stopColor="#ef4444" />  {/* Very High */}
                <stop offset="100%" stopColor="#a855f7" /> {/* Extreme */}
              </linearGradient>
            </defs>

            {/* Background Track Arc */}
            <path
              d="M 15 65 A 45 45 0 0 1 105 65"
              className="uv-arc-bg"
            />

            {/* Filled Progress Arc */}
            <path
              d="M 15 65 A 45 45 0 0 1 105 65"
              className="uv-arc-fill"
              strokeDasharray={arcCircumference}
              strokeDashoffset={dashOffset}
            />

            {/* Needle Pivot & Arm */}
            <g 
              className="uv-needle-arm"
              style={{
                transform: `rotate(${needleAngle}deg)`,
                transformOrigin: '60px 65px',
                transition: 'transform 1s cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            >
              <line x1="60" y1="65" x2="22" y2="65" className="uv-needle-line" />
              <circle cx="20" cy="65" r="3.5" className="uv-needle-tip" />
            </g>
            <circle cx="60" cy="65" r="4.5" className="uv-center-pin" />
          </svg>

          {/* Value Display Inside Semi-Circle */}
          <div className="uv-score-display">
            <span className="uv-number">{index.toFixed(1)}</span>
            <span className="uv-max-label">/ 11+</span>
          </div>
        </div>

        {/* Protection Advisory Text */}
        <p className="uv-advice-text">
          <IoShieldCheckmarkOutline className="uv-shield-icon" />
          {advice}
        </p>
      </div>
    </article>
  );
};

export default UvIndexGaugeCard;
