import React from 'react';
import './AnimatedMeshBackground.css';

/**
 * AnimatedMeshBackground
 * Performant CSS mesh gradient background with subtle SVG particle layers.
 * Adapts to 'clear_day', 'rainy', 'night', and 'thunderstorm'.
 */
const AnimatedMeshBackground = ({ conditionType = 'clear_day', isNight = false }) => {
  return (
    <div className={`spa-mesh-background condition-${conditionType}`} aria-hidden="true">
      {/* 1. Primary Dynamic Mesh Gradient Canvas */}
      <div className="mesh-gradient-layer" />

      {/* 2. Condition-specific lighting & atmosphere */}
      {conditionType === 'clear_day' && (
        <div className="sunburst-glow-layer">
          <div className="sunburst-core" />
          <div className="sunburst-ambient" />
        </div>
      )}

      {conditionType === 'rainy' && (
        <div className="rain-streaks-layer">
          <div className="rain-streak s1" />
          <div className="rain-streak s2" />
          <div className="rain-streak s3" />
          <div className="rain-streak s4" />
          <div className="rain-streak s5" />
          <div className="rain-mist" />
        </div>
      )}

      {conditionType === 'night' && (
        <div className="night-sky-layer">
          <div className="moonlight-orb" />
          {/* Subtle SVG twinkling stars */}
          <svg className="stars-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
            <circle cx="95" cy="80" r="1.5" className="star star-twinkle-1" />
            <circle cx="210" cy="140" r="1" className="star star-twinkle-2" />
            <circle cx="340" cy="65" r="2" className="star star-twinkle-3" />
            <circle cx="490" cy="190" r="1.5" className="star star-twinkle-1" />
            <circle cx="620" cy="110" r="2" className="star star-twinkle-2" />
            <circle cx="730" cy="85" r="1.5" className="star star-twinkle-3" />
            <circle cx="150" cy="270" r="1" className="star star-twinkle-1" />
            <circle cx="310" cy="340" r="1.5" className="star star-twinkle-2" />
            <circle cx="580" cy="290" r="1.2" className="star star-twinkle-3" />
            <circle cx="710" cy="380" r="1.8" className="star star-twinkle-1" />
            <circle cx="430" cy="460" r="1.5" className="star star-twinkle-2" />
            <circle cx="250" cy="480" r="1" className="star star-twinkle-3" />
          </svg>
        </div>
      )}

      {conditionType === 'thunderstorm' && (
        <div className="storm-sky-layer">
          <div className="lightning-sheet" />
          <div className="rain-streak s1 fast" />
          <div className="rain-streak s2 fast" />
          <div className="rain-streak s3 fast" />
          <div className="storm-clouds-mesh" />
        </div>
      )}

      {/* 3. Subtle Vignette & Grain for high-end cinematic polish */}
      <div className="atmosphere-vignette" />
      <div className="atmosphere-grain" />
    </div>
  );
};

export default AnimatedMeshBackground;
