import React from 'react';
import { 
  LuMoon, 
  LuGauge, 
  LuEye, 
  LuDroplets, 
  LuTrendingUp, 
  LuTrendingDown, 
  LuMinus 
} from 'react-icons/lu';
import './MetricsBentoGrid.css';

/**
 * Accurate Moon Phase SVG Component
 * Generates visual lit and shadowed lunar crescent based on illumination fraction.
 */
const MoonIllustration = ({ illumination = 50, phaseName = '' }) => {
  const isWaxing = phaseName.toLowerCase().includes('waxing') || phaseName.toLowerCase().includes('first');
  const fraction = Math.min(Math.max(illumination / 100, 0.05), 0.98);

  // Approximate lunar crescent path
  return (
    <div className="moon-illustration-box">
      <svg className="moon-disc-svg" viewBox="0 0 60 60">
        <defs>
          <radialGradient id="moonDarkDisk" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
          <radialGradient id="moonLitGlow" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="65%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>
          <filter id="lunarEdgeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Base Dark Moon Disk */}
        <circle cx="30" cy="30" r="24" fill="url(#moonDarkDisk)" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" />
        
        {/* Subtle Crater Details */}
        <circle cx="24" cy="22" r="3.5" fill="rgba(0, 0, 0, 0.25)" />
        <circle cx="36" cy="38" r="4.5" fill="rgba(0, 0, 0, 0.2)" />
        <circle cx="21" cy="37" r="2.5" fill="rgba(0, 0, 0, 0.2)" />

        {/* Lit Lunar Portion */}
        {fraction > 0.9 ? (
          <circle cx="30" cy="30" r="23" fill="url(#moonLitGlow)" filter="url(#lunarEdgeGlow)" />
        ) : (
          <path
            d={
              isWaxing
                ? `M 30 7 A 23 23 0 0 1 30 53 A ${23 * Math.abs(1 - fraction * 2)} 23 0 0 ${fraction >= 0.5 ? '1' : '0'} 30 7 Z`
                : `M 30 7 A 23 23 0 0 0 30 53 A ${23 * Math.abs(1 - fraction * 2)} 23 0 0 ${fraction >= 0.5 ? '0' : '1'} 30 7 Z`
            }
            fill="url(#moonLitGlow)"
            filter="url(#lunarEdgeGlow)"
          />
        )}
      </svg>
    </div>
  );
};

/**
 * MetricsBentoGrid
 * 2x2 Glassmorphism Bento Grid:
 * 1. Moon Phase (Phase Name, SVG Moon, Illumination %)
 * 2. Atmospheric Pressure (hPa/inHg, Rising/Falling Trend)
 * 3. Visibility (km/mi, Descriptive Clarity Status)
 * 4. Dew Point (Precise Reading, Comfort Rating Scale)
 */
const MetricsBentoGrid = ({ weather, tempUnit = '°C' }) => {
  const { moon = {}, pressure = {}, visibility = {}, dewPoint = {} } = weather;

  // Temperature conversions for dew point
  const displayDewPoint = tempUnit === '°F'
    ? Math.round(dewPoint.valueC * 9 / 5 + 32)
    : Math.round(dewPoint.valueC);

  // Pressure trend icon helper
  const renderTrendIcon = (trend) => {
    if (trend === 'Rising') return <LuTrendingUp className="trend-arrow rising" />;
    if (trend === 'Falling') return <LuTrendingDown className="trend-arrow falling" />;
    return <LuMinus className="trend-arrow steady" />;
  };

  // Dew point comfort color class
  const getComfortClass = (rating = '') => {
    const r = rating.toLowerCase();
    if (r.includes('comfort')) return 'comfort-green';
    if (r.includes('muggy')) return 'comfort-amber';
    if (r.includes('oppressive')) return 'comfort-red';
    return 'comfort-cyan';
  };

  return (
    <section className="metrics-bento-section" aria-label="Atmospheric Metrics Grid">
      <div className="metrics-bento-grid">
        {/* CARD 1: MOON PHASE */}
        <article className="glass-card bento-metric-card" aria-label="Moon Phase">
          <div className="bento-header">
            <span className="bento-title">
              <LuMoon className="bento-icon moon-tint" /> Moon Phase
            </span>
            <span className="bento-badge illumination-badge">
              {moon.illumination || 34}%
            </span>
          </div>

          <div className="moon-card-body">
            <MoonIllustration illumination={moon.illumination || 34} phaseName={moon.phaseName || 'Waxing Crescent'} />
            <div className="moon-meta-info">
              <span className="moon-phase-name">{moon.phaseName || 'Waxing Crescent'}</span>
              <span className="moon-sub-times">
                Rise: <strong>{moon.moonrise || '08:42 AM'}</strong>
              </span>
              <span className="moon-sub-times">
                Set: <strong>{moon.moonset || '09:15 PM'}</strong>
              </span>
            </div>
          </div>
        </article>

        {/* CARD 2: ATMOSPHERIC PRESSURE */}
        <article className="glass-card bento-metric-card" aria-label="Atmospheric Pressure">
          <div className="bento-header">
            <span className="bento-title">
              <LuGauge className="bento-icon pressure-tint" /> Pressure
            </span>
            <span className={`bento-badge trend-badge ${(pressure.trend || 'Steady').toLowerCase()}`}>
              {renderTrendIcon(pressure.trend)}
              {pressure.trend || 'Steady'}
            </span>
          </div>

          <div className="pressure-card-body">
            <div className="pressure-main-reading">
              <span className="pressure-val-large">{pressure.valueHpa || 1014}</span>
              <span className="pressure-unit-label">hPa</span>
            </div>

            <div className="pressure-secondary-row">
              <span className="pressure-inhg">{pressure.valueInHg || 29.94} inHg</span>
              <span className="pressure-delta">{pressure.trendDelta || '+1.4 hPa'}</span>
            </div>

            <p className="bento-footer-status">{pressure.status || 'Stable Atmosphere'}</p>
          </div>
        </article>

        {/* CARD 3: VISIBILITY */}
        <article className="glass-card bento-metric-card" aria-label="Visibility">
          <div className="bento-header">
            <span className="bento-title">
              <LuEye className="bento-icon visibility-tint" /> Visibility
            </span>
            <span className="bento-badge clarity-badge">
              {visibility.status || 'Crystal Clear'}
            </span>
          </div>

          <div className="visibility-card-body">
            <div className="visibility-main-reading">
              <span className="visibility-val-large">
                {tempUnit === '°F' ? `${visibility.distanceMiles || 6.2}` : `${visibility.distanceKm || 10.0}`}
              </span>
              <span className="visibility-unit-label">
                {tempUnit === '°F' ? 'miles' : 'km'}
              </span>
            </div>

            {/* Visual Clarity Progress Bar */}
            <div className="clarity-track-bar">
              <div 
                className="clarity-fill" 
                style={{ width: `${visibility.clarityScore || 95}%` }} 
              />
            </div>

            <p className="bento-footer-status">
              {visibility.clarityScore >= 90 ? 'Unrestricted horizon view' : 'Atmospheric haze present'}
            </p>
          </div>
        </article>

        {/* CARD 4: DEW POINT */}
        <article className="glass-card bento-metric-card" aria-label="Dew Point">
          <div className="bento-header">
            <span className="bento-title">
              <LuDroplets className="bento-icon dewpoint-tint" /> Dew Point
            </span>
            <span className={`bento-badge ${getComfortClass(dewPoint.comfortRating)}`}>
              {dewPoint.comfortRating || 'Comfortable'}
            </span>
          </div>

          <div className="dewpoint-card-body">
            <div className="dewpoint-main-reading">
              <span className="dewpoint-val-large">{displayDewPoint}</span>
              <span className="dewpoint-unit-label">°{tempUnit.replace('°', '')}</span>
            </div>

            {/* Visual Comfort Scale Meter */}
            <div className="dewpoint-scale-bar">
              <div
                className="dewpoint-thumb-indicator"
                style={{ left: `calc(${dewPoint.comfortScalePct || 35}% - 5px)` }}
              />
            </div>

            <p className="bento-footer-status">
              {dewPoint.description || 'Crisp air with comfortable moisture'}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
};

export default MetricsBentoGrid;
