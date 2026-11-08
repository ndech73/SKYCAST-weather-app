import React from 'react';
import './DynamicSolarBackground.css';

/**
 * DynamicSolarBackground
 * Automatically derives the visual atmosphere from solar status (Day vs. Night)
 * combined with the active weather condition (Clear/Cloudy vs. Rain/Storm).
 * 
 * Themes:
 * - Day + Clear: Cyan-to-golden mesh gradient with drifting sun rays.
 * - Day + Rain: Desaturated slate & steel blue with rain streaks.
 * - Night + Clear: Deep indigo-to-midnight with twinkling stars & lunar glow.
 * - Night + Rain/Storm: Dark charcoal & stormy purple with ambient lightning flickers.
 */
const DynamicSolarBackground = ({ isNight = false, conditionGroup = 'clear' }) => {
  // Derive automatic theme key
  let themeMode = 'day-clear';
  if (!isNight && (conditionGroup === 'rain' || conditionGroup === 'storm')) {
    themeMode = 'day-rain';
  } else if (isNight && conditionGroup === 'clear') {
    themeMode = 'night-clear';
  } else if (isNight && (conditionGroup === 'rain' || conditionGroup === 'storm')) {
    themeMode = 'night-rain';
  }

  return (
    <div className={`solar-bg-root theme-${themeMode}`} aria-hidden="true">
      {/* 1. Primary Smooth Mesh Canvas */}
      <div className="solar-mesh-canvas" />

      {/* 2. Theme-Specific Particle & Lighting Layers */}

      {/* Day + Clear: Drifting Sunburst & Luminous Rays */}
      {themeMode === 'day-clear' && (
        <div className="solar-sunburst-layer">
          <div className="sun-orb-glow" />
          <div className="sun-ray ray-1" />
          <div className="sun-ray ray-2" />
          <div className="sun-ray ray-3" />
        </div>
      )}

      {/* Day + Rain: Steel Blue with Smooth Rain Streaks */}
      {themeMode === 'day-rain' && (
        <div className="solar-rain-layer">
          <div className="rain-column c1" />
          <div className="rain-column c2" />
          <div className="rain-column c3" />
          <div className="rain-column c4" />
          <div className="rain-column c5" />
          <div className="slate-mist-overlay" />
        </div>
      )}

      {/* Night + Clear: Deep Indigo with Twinkling Stars & Lunar Glow */}
      {themeMode === 'night-clear' && (
        <div className="solar-night-layer">
          <div className="lunar-ambient-glow" />
          <svg className="stars-canvas-svg" viewBox="0 0 800 600">
            <circle cx="80" cy="70" r="1.4" className="star-dot twinkle-fast" />
            <circle cx="210" cy="120" r="1.8" className="star-dot twinkle-med" />
            <circle cx="340" cy="50" r="1.2" className="star-dot twinkle-slow" />
            <circle cx="490" cy="160" r="1.6" className="star-dot twinkle-fast" />
            <circle cx="620" cy="90" r="2.0" className="star-dot twinkle-slow" />
            <circle cx="730" cy="140" r="1.3" className="star-dot twinkle-med" />
            <circle cx="140" cy="240" r="1.5" className="star-dot twinkle-slow" />
            <circle cx="280" cy="310" r="1.2" className="star-dot twinkle-fast" />
            <circle cx="560" cy="270" r="1.9" className="star-dot twinkle-med" />
            <circle cx="710" cy="340" r="1.4" className="star-dot twinkle-slow" />
            <circle cx="420" cy="420" r="1.3" className="star-dot twinkle-fast" />
            <circle cx="220" cy="460" r="1.6" className="star-dot twinkle-med" />
          </svg>
        </div>
      )}

      {/* Night + Rain/Storm: Charcoal & Purple with Ambient Lightning Sheets */}
      {themeMode === 'night-rain' && (
        <div className="solar-storm-layer">
          <div className="lightning-ambient-sheet" />
          <div className="rain-column c1 fast" />
          <div className="rain-column c2 fast" />
          <div className="rain-column c3 fast" />
          <div className="rain-column c4 fast" />
          <div className="rain-column c5 fast" />
          <div className="storm-purple-fog" />
        </div>
      )}

      {/* 3. Global Atmospheric Depth: Soft Vignette & Fine Noise */}
      <div className="solar-vignette-overlay" />
    </div>
  );
};

export default DynamicSolarBackground;
