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


const MinimalistMoonGlyph = ({ fraction = 0.5, phaseName = '' }) => {
  const isWaxing =
    phaseName.toLowerCase().includes('waxing') ||
    phaseName.toLowerCase().includes('first');
  const clampedFraction = Math.min(Math.max(fraction, 0.05), 0.95);

  return (
    <div
      className="telemetry-visual-wrap moon-visual-wrap"
      title={`Moon Illumination: ${Math.round(clampedFraction * 100)}%`}
    >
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
          filter="drop-shadow(0 0 6px rgba(226, 232, 240, 0.8))"
        />
        <circle cx="34" cy="21" r="2.2" fill="rgba(148, 163, 184, 0.3)" />
        <circle cx="37" cy="31" r="1.6" fill="rgba(148, 163, 184, 0.26)" />
        <circle cx="31" cy="37" r="1.3" fill="rgba(148, 163, 184, 0.24)" />
      </svg>
    </div>
  );
};

const BarometricGaugeGlyph = ({ valueHpa = 1014, trend = 'Steady' }) => {
  const clamped = Math.min(Math.max(Number(valueHpa) || 1013, 980), 1040);
  const ratio = (clamped - 980) / 60;
  const needleAngle = -115 + ratio * 230;

  return (
    <div
      className={`telemetry-visual-wrap pressure-visual-wrap ${trend.toLowerCase()}`}
      title={`Barometric Pressure: ${clamped} hPa (${trend})`}
    >
      <span className="visual-aura-ring pressure-aura-ring" aria-hidden="true" />
      <svg className="telemetry-visual-svg gauge-svg" viewBox="0 0 56 56">
        <path
          d="M 11.5 41.5 A 21 21 0 1 1 44.5 41.5"
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="4"
          strokeLinecap="round"
        />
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
        <g className="gauge-needle-group" style={{ '--needle-angle': `${needleAngle}deg` }}>
          <line x1="28" y1="28" x2="28" y2="12" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="28" cy="28" r="3.6" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
        </g>
        <text x="28" y="47" textAnchor="middle" className="gauge-unit-label">hPa</text>
      </svg>
    </div>
  );
};

const Explain = ({ what, why }) => (
  <div className="telemetry-explain">
    <div>
      <h3>What it is</h3>
      <p>{what}</p>
    </div>
    <div>
      <h3>Why it matters</h3>
      <p>{why}</p>
    </div>
  </div>
);

const TelemetryPanel = ({ telemetry = {}, tempUnit = '°C' }) => {
  const { moon = {}, pressure = {}, visibility = {}, dewPoint = {} } = telemetry;

  const moonPhaseName = moon.phaseName || 'Waxing Gibbous';
  const moonIllum = moon.illumination ?? 78;
  const moonFraction = moon.fraction ?? moonIllum / 100;
  const moonCycleDirection = moonPhaseName.toLowerCase().includes('waning')
    ? 'Waning Cycle'
    : moonPhaseName.toLowerCase().includes('waxing')
    ? 'Waxing Cycle'
    : 'Lunar Phase';

  const hpaValue = pressure.valueHpa || 1014;
  const trend = pressure.trend || 'Steady';
  const pressureBand =
    hpaValue < 1009 ? 'Low Pressure Zone' : hpaValue > 1018 ? 'High Pressure Ridge' : 'Standard Sea-Level Band';

  const visKm = visibility.distanceKm ?? 10;
  const visMiles = visibility.distanceMiles ?? Number((visKm * 0.621371).toFixed(1));
  const visRangeNote =
    visKm >= 10
      ? 'Unobstructed horizon sightline'
      : visKm >= 5
      ? 'Moderate atmospheric clarity'
      : 'Reduced visibility — caution advised';

  const dewC = dewPoint.valueC ?? 13;
  const dewF = Math.round((dewC * 9) / 5 + 32);
  const displayDewPoint = tempUnit === '°F' ? dewF : Math.round(dewC);
  const dewNote =
    dewC >= 20
      ? 'Heavy humidity; slow sweat evaporation'
      : dewC >= 16
      ? 'Noticeable moisture in the air'
      : dewC >= 10
      ? 'Crisp, balanced air comfort'
      : 'Dry air; light hydration recommended';

  const getComfortClass = (rating = '') => {
    const r = rating.toLowerCase();
    if (r.includes('comfort')) return 'comfort-green';
    if (r.includes('muggy')) return 'comfort-amber';
    if (r.includes('oppressive')) return 'comfort-red';
    return 'comfort-cyan';
  };

  return (
    <article className="glass-panel unified-telemetry-panel" aria-label="Atmospheric Telemetry">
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

      <div className="telemetry-sections-list">
        {/* 1. MOON PHASE */}
        <div className="telemetry-row-item moon-tile">
          <div className="telemetry-card-top">
            <div className="telemetry-item-left">
              <MinimalistMoonGlyph fraction={moonFraction} phaseName={moonPhaseName} />
              <div className="telemetry-text-block">
                <span className="telemetry-label">Moon Phase</span>
                <span className="telemetry-main-value">{moonPhaseName}</span>
                <span className="telemetry-sub-meta">
                  Rise: {moon.moonrise || '02:40 PM'} • Set: {moon.moonset || '03:15 AM'}
                </span>
                <div className="telemetry-detail-pills">
                  <span className="telemetry-detail-chip">{moonCycleDirection}</span>
                  <span className="telemetry-detail-chip">
                    Fraction: {Math.min(Math.max(moonFraction, 0), 1).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <div className="telemetry-item-right">
              <span className="telemetry-badge moon-badge">{moonIllum}% Illum</span>
            </div>
          </div>
          <Explain
            what="The shape of the moon's lit part as we see it. Waxing means it is growing. Waning means it is shrinking."
            why="A brighter moon gives more light at night but makes faint stars harder to see."
          />
        </div>

        {/* 2. PRESSURE */}
        <div className="telemetry-row-item pressure-tile">
          <div className="telemetry-card-top">
            <div className="telemetry-item-left">
              <BarometricGaugeGlyph valueHpa={hpaValue} trend={trend} />
              <div className="telemetry-text-block">
                <span className="telemetry-label">Pressure</span>
                <div className="telemetry-reading-inline">
                  <span className="telemetry-main-value">
                    {hpaValue} <span className="unit-sub">hPa</span>
                  </span>
                  <span className="telemetry-secondary-val">
                    ({pressure.valueInHg || (hpaValue * 0.02953).toFixed(2)} inHg)
                  </span>
                </div>
                <span className="telemetry-sub-meta">
                  {pressure.status || 'Barometric Baseline'} • {pressureBand}
                </span>
                <div className="telemetry-detail-pills">
                  <span className="telemetry-detail-chip">Tendency: {trend}</span>
                  <span className="telemetry-detail-chip">Scale: 980–1040 hPa</span>
                </div>
              </div>
            </div>
            <div className="telemetry-item-right">
              <span className={`telemetry-badge trend-badge ${trend.toLowerCase()}`}>
                {trend === 'Rising' ? (
                  <LuTrendingUp size={14} />
                ) : trend === 'Falling' ? (
                  <LuTrendingDown size={14} />
                ) : (
                  <LuMinus size={14} />
                )}
                {trend} {pressure.delta || ''}
              </span>
            </div>
          </div>
          <Explain
            what="The weight of the air pressing down on the ground."
            why="Falling pressure can mean clouds or rain are coming. Rising pressure often means calmer weather."
          />
        </div>

        {/* 3. VISIBILITY */}
        <div className="telemetry-row-item visibility-tile">
          <div className="telemetry-card-top">
            <div className="telemetry-item-left">
              <div className="telemetry-visual-wrap telemetry-icon-box visibility-box">
                <span className="visual-aura-ring visibility-aura-ring" aria-hidden="true" />
                <LuEye className="telemetry-icon visibility-icon" />
              </div>
              <div className="telemetry-text-block">
                <span className="telemetry-label">Visibility</span>
                <div className="telemetry-reading-inline">
                  <span className="telemetry-main-value">
                    {tempUnit === '°F' ? `${visMiles} miles` : `${visKm} km`}
                  </span>
                  <span className="telemetry-secondary-val">
                    ({tempUnit === '°F' ? `${visKm} km` : `${visMiles} mi`})
                  </span>
                </div>
                <span className="telemetry-sub-meta">
                  {visibility.clarity || `${visKm} km - High Visibility`}
                </span>
                <div className="telemetry-detail-pills">
                  <span className="telemetry-detail-chip">{visRangeNote}</span>
                </div>
              </div>
            </div>
            <div className="telemetry-item-right">
              <span className="telemetry-badge clarity-badge">{visibility.score ?? 95}% Clear</span>
            </div>
          </div>
          <Explain
            what="How far away you can clearly see."
            why="Fog, rain, smoke or dust can shorten it. Take more care when driving if it is low."
          />
        </div>

        {/* 4. DEW POINT */}
        <div className="telemetry-row-item dewpoint-tile">
          <div className="telemetry-card-top">
            <div className="telemetry-item-left">
              <div className="telemetry-visual-wrap telemetry-icon-box dewpoint-box">
                <span className="visual-aura-ring dewpoint-aura-ring" aria-hidden="true" />
                <LuDroplets className="telemetry-icon dewpoint-icon" />
              </div>
              <div className="telemetry-text-block">
                <span className="telemetry-label">Dew Point</span>
                <div className="telemetry-reading-inline">
                  <span className="telemetry-main-value">
                    {displayDewPoint}{tempUnit}
                  </span>
                  <span className="telemetry-secondary-val">
                    ({tempUnit === '°F' ? `${Math.round(dewC)}°C` : `${dewF}°F`})
                  </span>
                </div>
                <span className="telemetry-sub-meta">
                  {dewPoint.description || 'Comfortable ambient moisture'}
                </span>
                <div className="telemetry-detail-pills">
                  <span className="telemetry-detail-chip">{dewNote}</span>
                </div>
              </div>
            </div>
            <div className="telemetry-item-right">
              <span className={`telemetry-badge ${getComfortClass(dewPoint.rating)}`}>
                {dewPoint.rating || 'Comfortable'}
              </span>
            </div>
          </div>
          <Explain
            what="The temperature the air must cool to before water drops start to form."
            why="A higher dew point feels sticky. Below 10°C (50°F) feels dry, and 20°C (68°F) or more feels heavy."
          />
        </div>
      </div>
    </article>
  );
};

export default TelemetryPanel;