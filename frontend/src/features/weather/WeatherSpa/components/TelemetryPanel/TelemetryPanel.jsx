import React from 'react';
import {
  LuCompass,
  LuEye,
  LuDroplets,
  LuTrendingUp,
  LuTrendingDown,
  LuMinus
} from 'react-icons/lu';
import './TelemetryPanel.css';

/**
 * Enlarged Animated SVG Moon Glyph
 */
const MinimalistMoonGlyph = ({ fraction = 0.5, phaseName = '' }) => {
  const isWaxing = phaseName.toLowerCase().includes('waxing') || phaseName.toLowerCase().includes('first');
  const clampedFraction = Math.min(Math.max(fraction, 0.05), 0.95);

  return (
    <div className="telemetry-visual-wrap moon-visual-wrap" title={`Moon Illumination: ${Math.round(clampedFraction * 100)}%`}>
      <span className="visual-aura-ring moon-aura-ring" aria-hidden="true" />
      <svg className="telemetry-visual-svg moon-svg" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r="21"
          fill="rgba(255, 255, 255, 0.1)"
          stroke="rgba(216, 180, 254, 0.35)"
          strokeWidth="1.25"
        />
        <path
          d={
            isWaxing
              ? `M 28 7 A 21 21 0 0 1 28 49 A ${21 * Math.abs(1 - clampedFraction * 2)} 21 0 0 ${clampedFraction >= 0.5 ? '1' : '0'} 28 7 Z`
              : `M 28 7 A 21 21 0 0 0 28 49 A ${21 * Math.abs(1 - clampedFraction * 2)} 21 0 0 ${clampedFraction >= 0.5 ? '0' : '1'} 28 7 Z`
          }
          fill="#f1f5f9"
          filter="drop-shadow(0 0 5px rgba(226, 232, 240, 0.75))"
        />
        <circle cx="34" cy="21" r="2.2" fill="rgba(148, 163, 184, 0.3)" />
        <circle cx="37" cy="31" r="1.6" fill="rgba(148, 163, 184, 0.26)" />
        <circle cx="31" cy="37" r="1.3" fill="rgba(148, 163, 184, 0.24)" />
      </svg>
    </div>
  );
};

/**
 * Enlarged Animated SVG Barometric Pressure Gauge
 */
const BarometricGaugeGlyph = ({ valueHpa = 1014, trend = 'Steady' }) => {
  const clamped = Math.min(Math.max(Number(valueHpa) || 1013, 980), 1040);
  const ratio = (clamped - 980) / 60; // 0..1
  const needleAngle = -115 + ratio * 230; // -115deg (Low) to +115deg (High)
  const trendClass = trend.toLowerCase();

  return (
    <div className={`telemetry-visual-wrap pressure-visual-wrap ${trendClass}`} title={`Barometric Pressure: ${clamped} hPa (${trend})`}>
      <svg className="telemetry-visual-svg gauge-svg" viewBox="0 0 56 56">
        {/* Background Dial Arc */}
        <path
          d="M 11.5 41.5 A 21 21 0 1 1 44.5 41.5"
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Luminous Active Arc */}
        <path
          d="M 11.5 41.5 A 21 21 0 1 1 44.5 41.5"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="96"
          strokeDashoffset={Math.round(96 * (1 - ratio))}
          className="gauge-active-arc"
        />
        {/* Animated Gauge Needle */}
        <g
          className="gauge-needle-group"
          style={{ '--needle-angle': `${needleAngle}deg` }}
        >
          <line
            x1="28"
            y1="28"
            x2="28"
            y2="12"
            stroke="#f8fafc"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="28" cy="28" r="3.6" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
        </g>
        <text x="28" y="47" textAnchor="middle" className="gauge-unit-label">hPa</text>
      </svg>
    </div>
  );
};

/**
 * TelemetryPanel
 * Unified atmospheric telemetry section flowing in a clean vertical column layout:
 * 1. Moon Phase (Enlarged animated SVG Moon + Illumination)
 * 2. Atmospheric Pressure (Enlarged animated SVG Barometric Gauge + Trend)
 * 3. Visibility (Enlarged animated Eye indicator + Clarity score)
 * 4. Dew Point (Enlarged animated Droplets indicator + Comfort rating)
 */
const TelemetryPanel = ({ telemetry = {}, tempUnit = '°C' }) => {
  const { moon = {}, pressure = {}, visibility = {}, dewPoint = {} } = telemetry;

  const displayDewPoint = tempUnit === '°F'
    ? Math.round((dewPoint.valueC ?? 13) * 9 / 5 + 32)
    : Math.round(dewPoint.valueC ?? 13);

  const getComfortClass = (rating = '') => {
    const r = rating.toLowerCase();
    if (r.includes('comfort')) return 'comfort-green';
    if (r.includes('muggy')) return 'comfort-amber';
    if (r.includes('oppressive')) return 'comfort-red';
    return 'comfort-cyan';
  };

  return (
    <article className="glass-panel unified-telemetry-panel" aria-label="Atmospheric Telemetry">
      {/* Panel Header */}
      <div className="telemetry-panel-header">
        <div className="telemetry-title-row">
          <LuCompass className="telemetry-header-icon" />
          <h2 className="telemetry-title-text">Atmospheric Telemetry</h2>
        </div>
        <span className="telemetry-panel-badge">
          <span className="badge-pulse-dot" aria-hidden="true" />
          Unified Telemetry
        </span>
      </div>

      {/* Vertical Column of Telemetry Metrics */}
      <div className="telemetry-sections-list">
        {/* 1. MOON PHASE */}
        <div className="telemetry-row-item">
          <div className="telemetry-item-left">
            <MinimalistMoonGlyph fraction={moon.fraction || 0.78} phaseName={moon.phaseName || 'Waxing Gibbous'} />
            <div className="telemetry-text-block">
              <span className="telemetry-label">Moon Phase</span>
              <span className="telemetry-main-value">{moon.phaseName || 'Waxing Gibbous'}</span>
              <span className="telemetry-sub-meta">
                Rise: {moon.moonrise || '02:40 PM'} • Set: {moon.moonset || '03:15 AM'}
              </span>
            </div>
          </div>
          <div className="telemetry-item-right">
            <span className="telemetry-badge moon-badge">
              {moon.illumination || 78}% Illum
            </span>
          </div>
        </div>

        {/* 2. ATMOSPHERIC PRESSURE */}
        <div className="telemetry-row-item">
          <div className="telemetry-item-left">
            <BarometricGaugeGlyph valueHpa={pressure.valueHpa || 1014} trend={pressure.trend || 'Steady'} />
            <div className="telemetry-text-block">
              <span className="telemetry-label">Pressure</span>
              <div className="telemetry-reading-inline">
                <span className="telemetry-main-value">{pressure.valueHpa || 1014} <span className="unit-sub">hPa</span></span>
                <span className="telemetry-secondary-val">({pressure.valueInHg || 29.94} inHg)</span>
              </div>
              <span className="telemetry-sub-meta">{pressure.status || 'Barometric Baseline'}</span>
            </div>
          </div>
          <div className="telemetry-item-right">
            <span className={`telemetry-badge trend-badge ${(pressure.trend || 'Steady').toLowerCase()}`}>
              {pressure.trend === 'Rising' ? <LuTrendingUp size={14} /> : pressure.trend === 'Falling' ? <LuTrendingDown size={14} /> : <LuMinus size={14} />}
              {pressure.trend || 'Steady'} {pressure.delta || ''}
            </span>
          </div>
        </div>

        {/* 3. VISIBILITY */}
        <div className="telemetry-row-item">
          <div className="telemetry-item-left">
            <div className="telemetry-visual-wrap telemetry-icon-box visibility-box">
              <span className="visual-aura-ring visibility-aura-ring" aria-hidden="true" />
              <LuEye className="telemetry-icon visibility-icon" />
            </div>
            <div className="telemetry-text-block">
              <span className="telemetry-label">Visibility</span>
              <span className="telemetry-main-value">
                {tempUnit === '°F' ? `${visibility.distanceMiles || 6.2} miles` : `${visibility.distanceKm || 10} km`}
              </span>
              <span className="telemetry-sub-meta">{visibility.clarity || '10 km - High Visibility'}</span>
            </div>
          </div>
          <div className="telemetry-item-right">
            <span className="telemetry-badge clarity-badge">
              {visibility.score || 95}% Clear
            </span>
          </div>
        </div>

        {/* 4. DEW POINT */}
        <div className="telemetry-row-item">
          <div className="telemetry-item-left">
            <div className="telemetry-visual-wrap telemetry-icon-box dewpoint-box">
              <span className="visual-aura-ring dewpoint-aura-ring" aria-hidden="true" />
              <LuDroplets className="telemetry-icon dewpoint-icon" />
            </div>
            <div className="telemetry-text-block">
              <span className="telemetry-label">Dew Point</span>
              <span className="telemetry-main-value">
                {displayDewPoint}°{tempUnit.replace('°', '')}
              </span>
              <span className="telemetry-sub-meta">{dewPoint.description || 'Comfortable ambient moisture'}</span>
            </div>
          </div>
          <div className="telemetry-item-right">
            <span className={`telemetry-badge ${getComfortClass(dewPoint.rating)}`}>
              {dewPoint.rating || 'Comfortable'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default TelemetryPanel;
