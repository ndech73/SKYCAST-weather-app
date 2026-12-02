import React, { useMemo } from 'react';
import { normalizeConditionGroup } from '../../../utils/dateTime.js';
import './DynamicBackground.css';

const SNOW_PARTICLES = [
  { left: '6%', size: 4, delay: '0s', duration: '11s' },
  { left: '14%', size: 6, delay: '-3s', duration: '14s' },
  { left: '23%', size: 3.5, delay: '-7s', duration: '10s' },
  { left: '32%', size: 5, delay: '-2s', duration: '13s' },
  { left: '41%', size: 4, delay: '-5s', duration: '12s' },
  { left: '52%', size: 6, delay: '-8s', duration: '15s' },
  { left: '61%', size: 3.5, delay: '-1s', duration: '11.5s' },
  { left: '70%', size: 5, delay: '-6s', duration: '13.5s' },
  { left: '79%', size: 4, delay: '-4s', duration: '12.5s' },
  { left: '88%', size: 5.5, delay: '-9s', duration: '14.5s' },
  { left: '95%', size: 3.5, delay: '-2.5s', duration: '10.5s' }
];

const RAIN_COLUMNS = [
  { left: '7%', delay: '0s', duration: '1.05s' },
  { left: '18%', delay: '-0.35s', duration: '1.25s' },
  { left: '29%', delay: '-0.7s', duration: '0.95s' },
  { left: '42%', delay: '-0.2s', duration: '1.15s' },
  { left: '55%', delay: '-0.6s', duration: '1.0s' },
  { left: '67%', delay: '-0.15s', duration: '1.3s' },
  { left: '78%', delay: '-0.8s', duration: '1.1s' },
  { left: '91%', delay: '-0.45s', duration: '1.2s' }
];

/**
 * DynamicBackground
 * Lightweight, GPU-accelerated animated landscape background adapting dynamically
 * to day/night lighting and active weather conditions:
 * clear | cloudy | rain | storm | snow | mist
 */
const DynamicBackground = ({ isNight = false, conditionGroup = '', condition = '' }) => {
  const activeGroup = useMemo(
    () => normalizeConditionGroup(condition, conditionGroup),
    [condition, conditionGroup]
  );

  const isStorm = activeGroup === 'storm';
  const isRain = activeGroup === 'rain' || isStorm;
  const isCloudy = activeGroup === 'cloudy' || isRain || activeGroup === 'snow';
  const isSnow = activeGroup === 'snow';
  const isMist = activeGroup === 'mist';
  const isClear = activeGroup === 'clear';

  return (
    <div
      className={`dynamic-bg-container ${isNight ? 'time-night' : 'time-day'} cond-${activeGroup}`}
      aria-hidden="true"
    >
      {/* 1. Sky & Atmospheric Mesh Plane */}
      <div className="dynamic-mesh-plane" />

      {/* 2. Daytime Solar Glow & Beams */}
      {!isNight && (isClear || activeGroup === 'cloudy') && (
        <div className={`day-sunbeam-system ${activeGroup === 'cloudy' ? 'diffused' : ''}`}>
          <div className="sunbeam-orb" />
          {isClear && (
            <>
              <div className="sunbeam-streak beam-1" />
              <div className="sunbeam-streak beam-2" />
              <div className="sunbeam-streak beam-3" />
            </>
          )}
        </div>
      )}

      {/* 3. Nighttime Starfield & Lunar Halo */}
      {isNight && (
        <div className={`night-starfield-system ${!isClear ? 'veiled' : ''}`}>
          <div className="lunar-ambient-halo" />
          <div className="lunar-crescent-disc" />
          <svg className="stars-svg-plane" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMin slice">
            <circle cx="90" cy="80" r="1.4" className="star star-s1" />
            <circle cx="240" cy="140" r="1.8" className="star star-s2" />
            <circle cx="380" cy="60" r="1.2" className="star star-s3" />
            <circle cx="510" cy="170" r="1.6" className="star star-s1" />
            <circle cx="680" cy="90" r="2.0" className="star star-s2" />
            <circle cx="820" cy="130" r="1.3" className="star star-s3" />
            <circle cx="920" cy="60" r="1.5" className="star star-s1" />
            <circle cx="150" cy="240" r="1.4" className="star star-s2" />
            <circle cx="320" cy="290" r="1.1" className="star star-s3" />
            <circle cx="620" cy="250" r="1.8" className="star star-s1" />
            <circle cx="780" cy="310" r="1.3" className="star star-s2" />
            <circle cx="450" cy="340" r="1.5" className="star star-s3" />
            <circle cx="220" cy="380" r="1.6" className="star star-s1" />
          </svg>
        </div>
      )}

      {/* 4. Drifting Atmospheric Cloud Banks */}
      <div className={`landscape-clouds ${isCloudy ? 'clouds-dense' : 'clouds-subtle'}`}>
        <div className="cloud-puff cloud-1" />
        <div className="cloud-puff cloud-2" />
        <div className="cloud-puff cloud-3" />
        <div className="cloud-puff cloud-4" />
      </div>

      {/* 5. Mist / Fog Valley Layers */}
      {(isMist || isRain || isSnow) && (
        <div className={`landscape-mist-layer ${isMist ? 'mist-heavy' : 'mist-soft'}`}>
          <div className="mist-ribbon mist-a" />
          <div className="mist-ribbon mist-b" />
          <div className="mist-ribbon mist-c" />
        </div>
      )}

      {/* 6. Rain & Thunderstorm Precipitation */}
      {isRain && (
        <div className="storm-precipitation-system">
          {isStorm && <div className="lightning-sheet-flash" />}
          {RAIN_COLUMNS.map((col, idx) => (
            <div
              key={idx}
              className={`rain-column ${isStorm ? 'rain-heavy' : 'rain-steady'}`}
              style={{
                left: col.left,
                animationDelay: col.delay,
                animationDuration: isStorm ? col.duration : `${parseFloat(col.duration) * 1.25}s`
              }}
            />
          ))}
        </div>
      )}

      {/* 7. Snowfall Particles */}
      {isSnow && (
        <div className="snow-precipitation-system">
          {SNOW_PARTICLES.map((flake, idx) => (
            <span
              key={idx}
              className="snow-flake"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDelay: flake.delay,
                animationDuration: flake.duration
              }}
            />
          ))}
        </div>
      )}

      {/* 8. Layered Animated Horizon & Mountain Landscape Silhouette */}
      <div className="landscape-horizon-wrap">
        <div className="landscape-horizon-glow" />
        <svg
          className="landscape-horizon-svg"
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
        >
          {/* Far Alpine Mountain Ridge */}
          <path
            className="ridge-far"
            d="M0,230 L110,165 L210,198 L340,120 L465,182 L610,108 L755,175 L905,98 L1045,168 L1190,118 L1325,176 L1440,142 L1440,360 L0,360 Z"
          />

          {/* Subtle Snow Cap Highlights on Far Peaks (visible in snow/clear winter) */}
          {isSnow && (
            <path
              className="ridge-snow-caps"
              d="M340,120 L374,138 L352,141 L322,135 Z M610,108 L648,131 L618,133 L586,125 Z M905,98 L945,122 L914,125 L878,118 Z M1190,118 L1222,137 L1195,139 L1168,132 Z"
            />
          )}

          {/* Midground Rolling Foothills */}
          <path
            className="ridge-mid"
            d="M0,255 Q180,190 360,238 T740,218 T1120,242 T1440,210 L1440,360 L0,360 Z"
          />

          {/* Foreground Ridge & Stylized Pine Horizon */}
          <path
            className="ridge-near"
            d="M0,300 Q240,262 490,296 T980,278 T1440,294 L1440,360 L0,360 Z"
          />
          <g className="horizon-pines">
            <polygon points="84,288 94,254 104,288" />
            <polygon points="106,290 114,262 122,290" />
            <polygon points="265,280 274,248 283,280" />
            <polygon points="642,292 652,256 662,292" />
            <polygon points="665,293 673,265 681,293" />
            <polygon points="1038,282 1049,246 1060,282" />
            <polygon points="1272,286 1281,255 1290,286" />
            <polygon points="1294,288 1304,252 1314,288" />
          </g>
        </svg>
      </div>

      {/* 9. Cinematic Vignette for High-Contrast Readability */}
      <div className="vignette-dimmer" />
    </div>
  );
};

export default DynamicBackground;
