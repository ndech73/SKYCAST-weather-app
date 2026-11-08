import React from 'react';
import './AnimatedWeatherGlyph.css';

/**
 * AnimatedWeatherGlyph
 * High-performance, vector-animated illustration reacting to
 * conditionGroup ('clear', 'rain', 'storm', 'cloudy') and solar state (Day vs Night).
 */
const AnimatedWeatherGlyph = ({ conditionGroup = 'clear', isNight = false }) => {
  // 1. CLEAR DAY (Sun with rotating corona and radiant rays)
  if (!isNight && conditionGroup === 'clear') {
    return (
      <div className="weather-glyph-wrapper glyph-sun" aria-label="Animated Sun illustration">
        <svg className="glyph-svg sun-svg" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="sunCoreGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
            <filter id="sunGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Rotating Corona Rays */}
          <g className="sun-rays-group">
            <line x1="50" y1="12" x2="50" y2="22" className="sun-ray-stroke" />
            <line x1="50" y1="78" x2="50" y2="88" className="sun-ray-stroke" />
            <line x1="12" y1="50" x2="22" y2="50" className="sun-ray-stroke" />
            <line x1="78" y1="50" x2="88" y2="50" className="sun-ray-stroke" />
            <line x1="23.1" y1="23.1" x2="30.2" y2="30.2" className="sun-ray-stroke" />
            <line x1="69.8" y1="69.8" x2="76.9" y2="76.9" className="sun-ray-stroke" />
            <line x1="23.1" y1="76.9" x2="30.2" y2="69.8" className="sun-ray-stroke" />
            <line x1="69.8" y1="30.2" x2="76.9" y2="23.1" className="sun-ray-stroke" />
          </g>

          {/* Glowing Sun Core */}
          <circle cx="50" cy="50" r="22" fill="url(#sunCoreGrad)" filter="url(#sunGlowFilter)" className="sun-core-pulse" />
        </svg>
      </div>
    );
  }

  // 2. CLEAR NIGHT (Crescent Moon with subtle starlight twinkle)
  if (isNight && conditionGroup === 'clear') {
    return (
      <div className="weather-glyph-wrapper glyph-moon" aria-label="Animated Moon illustration">
        <svg className="glyph-svg moon-svg" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="moonGrad" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#38bdf8" />
            </radialGradient>
            <filter id="moonGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Crescent Moon Path */}
          <path
            d="M 58 22 A 28 28 0 1 0 74 68 A 24 24 0 0 1 58 22 Z"
            fill="url(#moonGrad)"
            filter="url(#moonGlowFilter)"
            className="moon-crescent-float"
          />

          {/* Subtle Twinkling Star beside Moon */}
          <g className="glyph-star-sparkle" transform="translate(68, 26)">
            <polygon points="0,-4 1,-1 4,0 1,1 0,4 -1,1 -4,0 -1,-1" fill="#ffffff" />
          </g>
        </svg>
      </div>
    );
  }

  // 3. THUNDERSTORM (Storm Cloud with pulsating Lightning Bolt and Rain)
  if (conditionGroup === 'storm') {
    return (
      <div className="weather-glyph-wrapper glyph-storm" aria-label="Animated Thunderstorm illustration">
        <svg className="glyph-svg storm-svg" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="stormCloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="lightningGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>

          {/* Storm Cloud Body */}
          <path
            d="M 28 54 A 14 14 0 0 1 40 38 A 18 18 0 0 1 70 42 A 12 12 0 0 1 74 58 L 28 58 Z"
            fill="url(#stormCloudGrad)"
            className="cloud-bob"
          />

          {/* Pulsing Lightning Bolt */}
          <polygon
            points="50,48 44,62 50,62 46,74 58,58 52,58"
            fill="url(#lightningGrad)"
            className="lightning-bolt-flash"
          />

          {/* Fast Falling Rain Droplets */}
          <line x1="34" y1="64" x2="31" y2="72" className="rain-drop drop-1" />
          <line x1="64" y1="64" x2="61" y2="72" className="rain-drop drop-2" />
        </svg>
      </div>
    );
  }

  // 4. RAIN / SCATTERED SHOWERS (Default Rain Cloud with Falling Drops)
  return (
    <div className="weather-glyph-wrapper glyph-rain" aria-label="Animated Rain illustration">
      <svg className="glyph-svg rain-svg" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="rainCloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* Rain Cloud */}
        <path
          d="M 28 50 A 14 14 0 0 1 40 34 A 18 18 0 0 1 70 38 A 12 12 0 0 1 74 54 L 28 54 Z"
          fill="url(#rainCloudGrad)"
          className="cloud-bob"
        />

        {/* Animated Falling Liquid Droplets */}
        <g className="rain-drops-group">
          <line x1="36" y1="60" x2="33" y2="70" className="rain-drop drop-1" />
          <line x1="48" y1="62" x2="45" y2="72" className="rain-drop drop-2" />
          <line x1="60" y1="59" x2="57" y2="69" className="rain-drop drop-3" />
        </g>
      </svg>
    </div>
  );
};

export default AnimatedWeatherGlyph;
