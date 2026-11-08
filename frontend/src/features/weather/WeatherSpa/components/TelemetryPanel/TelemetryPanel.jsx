import React from 'react';
import { 
  LuCompass, 
  LuMoon, 
  LuGauge, 
  LuEye, 
  LuDroplets, 
  LuTrendingUp, 
  LuTrendingDown, 
  LuMinus 
} from 'react-icons/lu';
import './TelemetryPanel.css';

/**
 * Minimalist SVG Moon Glyph
 */
const MinimalistMoonGlyph = ({ fraction = 0.5, phaseName = '' }) => {
  const isWaxing = phaseName.toLowerCase().includes('waxing') || phaseName.toLowerCase().includes('first');
  const clampedFraction = Math.min(Math.max(fraction, 0.05), 0.95);

  return (
    <div className="mini-moon-wrap" title={`Moon Illumination: ${Math.round(clampedFraction * 100)}%`}>
      <svg className="mini-moon-svg" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="16" fill="rgba(255, 255, 255, 0.12)" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
        <path
          d={
            isWaxing
              ? `M 20 4 A 16 16 0 0 1 20 36 A ${16 * Math.abs(1 - clampedFraction * 2)} 16 0 0 ${clampedFraction >= 0.5 ? '1' : '0'} 20 4 Z`
              : `M 20 4 A 16 16 0 0 0 20 36 A ${16 * Math.abs(1 - clampedFraction * 2)} 16 0 0 ${clampedFraction >= 0.5 ? '0' : '1'} 20 4 Z`
          }
          fill="#e2e8f0"
          filter="drop-shadow(0 0 3px rgba(255, 255, 255, 0.8))"
        />
      </svg>
    </div>
  );
};

/**
 * TelemetryPanel
 * Unified secondary atmospheric telemetry panel (enclosed in a SINGLE frosted-glass container):
 * 1. Moon Phase (Phase Name + Illumination % + Accurate Minimalist SVG Moon)
 * 2. Atmospheric Pressure (Value in hPa/inHg + Directional Trend Arrow)
 * 3. Visibility (Distance in km/mi + Clarity Descriptor)
 * 4. Dew Point (Reading in °C/°F + Comfort Index Badge)
 */
const TelemetryPanel = ({ telemetry = {}, tempUnit = '°C' }) => {
  const { moon = {}, pressure = {}, visibility = {}, dewPoint = {} } = telemetry;

  const displayDewPoint = tempUnit === '°F'
    ? Math.round(dewPoint.valueC * 9 / 5 + 32)
    : Math.round(dewPoint.valueC);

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
        <span className="telemetry-panel-badge">Unified Telemetry</span>
      </div>

      {/* 4 Unified Telemetry Rows (Enclosed without card boundaries) */}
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
            <div className="telemetry-icon-box pressure-box">
              <LuGauge className="telemetry-icon" />
            </div>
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
              {pressure.trend === 'Rising' ? <LuTrendingUp size={13} /> : pressure.trend === 'Falling' ? <LuTrendingDown size={13} /> : <LuMinus size={13} />}
              {pressure.trend || 'Steady'} {pressure.delta || ''}
            </span>
          </div>
        </div>

        {/* 3. VISIBILITY */}
        <div className="telemetry-row-item">
          <div className="telemetry-item-left">
            <div className="telemetry-icon-box visibility-box">
              <LuEye className="telemetry-icon" />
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
            <div className="telemetry-icon-box dewpoint-box">
              <LuDroplets className="telemetry-icon" />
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
