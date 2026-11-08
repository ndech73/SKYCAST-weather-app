import React from 'react';
import './DynamicBackground.css';

/**
 * DynamicBackground
 * Live atmospheric background derived from solar time (Day vs Night)
 * combined with active condition (Sunny/Clear vs Rain/Storm).
 * Eliminates standalone status icons — the environment handles all context.
 */
const DynamicBackground = ({ isNight = false, conditionGroup = 'clear' }) => {
  const isStorm = conditionGroup === 'storm' || conditionGroup === 'rain';

  return (
    <div 
      className={`dynamic-bg-container ${isNight ? 'time-night' : 'time-day'} ${isStorm ? 'cond-storm' : 'cond-clear'}`}
      aria-hidden="true"
    >
      {/* 1. Fluid GPU-accelerated Mesh Gradient Layer */}
      <div className="dynamic-mesh-plane" />

      {/* 2. Day-Specific Lighting: Soft Sunbeam Drift & Warm Highlights */}
      {!isNight && !isStorm && (
        <div className="day-sunbeam-system">
          <div className="sunbeam-orb" />
          <div className="sunbeam-streak beam-1" />
          <div className="sunbeam-streak beam-2" />
          <div className="sunbeam-streak beam-3" />
        </div>
      )}

      {/* 3. Night-Specific Elements: Twinkling Stars & Lunar Ambient Glow */}
      {isNight && (
        <div className="night-starfield-system">
          <div className="lunar-ambient-halo" />
          <svg className="stars-svg-plane" viewBox="0 0 1000 700">
            <circle cx="90" cy="80" r="1.4" className="star star-s1" />
            <circle cx="240" cy="140" r="1.8" className="star star-s2" />
            <circle cx="380" cy="60" r="1.2" className="star star-s3" />
            <circle cx="510" cy="170" r="1.6" className="star star-s1" />
            <circle cx="680" cy="90" r="2.0" className="star star-s2" />
            <circle cx="820" cy="130" r="1.3" className="star star-s3" />
            <circle cx="920" cy="60" r="1.5" className="star star-s1" />
            <circle cx="150" cy="280" r="1.4" className="star star-s2" />
            <circle cx="320" cy="350" r="1.1" className="star star-s3" />
            <circle cx="620" cy="290" r="1.8" className="star star-s1" />
            <circle cx="780" cy="360" r="1.3" className="star star-s2" />
            <circle cx="450" cy="460" r="1.5" className="star star-s3" />
            <circle cx="220" cy="520" r="1.7" className="star star-s1" />
          </svg>
        </div>
      )}

      {/* 4. Rain & Storm Elements: Vertical Falling Streaks & Ambient Lightning */}
      {isStorm && (
        <div className="storm-precipitation-system">
          {/* Ambient lightning sheet illumination */}
          <div className="lightning-sheet-flash" />

          {/* Falling Rain Streaks */}
          <div className="rain-column c-1" />
          <div className="rain-column c-2" />
          <div className="rain-column c-3" />
          <div className="rain-column c-4" />
          <div className="rain-column c-5" />
          <div className="rain-column c-6" />
          <div className="storm-ground-mist" />
        </div>
      )}

      {/* 5. Cinematic Vignette for Contrast */}
      <div className="vignette-dimmer" />
    </div>
  );
};

export default DynamicBackground;
