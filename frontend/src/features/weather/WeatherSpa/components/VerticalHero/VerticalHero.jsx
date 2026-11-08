import React from 'react';
import { LuArrowUp, LuArrowDown } from 'react-icons/lu';
import AnimatedWeatherGlyph from './AnimatedWeatherGlyph.jsx';
import './VerticalHero.css';

/**
 * VerticalHero
 * Bold current temperature display (°C/°F), condition label,
 * high/low badges, and an animated condition illustration glyph.
 */
const VerticalHero = ({ weather, tempUnit = '°C', onToggleUnit }) => {
  const displayTemp = tempUnit === '°F'
    ? Math.round(weather.temperature * 9 / 5 + 32)
    : Math.round(weather.temperature);

  const displayHigh = tempUnit === '°F'
    ? Math.round(weather.highTemp * 9 / 5 + 32)
    : Math.round(weather.highTemp);

  const displayLow = tempUnit === '°F'
    ? Math.round(weather.lowTemp * 9 / 5 + 32)
    : Math.round(weather.lowTemp);

  const displayFeelsLike = tempUnit === '°F'
    ? Math.round(weather.feelsLike * 9 / 5 + 32)
    : Math.round(weather.feelsLike);

  return (
    <section className="vertical-hero-card glass-card" aria-label="Current Weather Hero">
      <div className="hero-content-flex">
        {/* Left: Temperature & Conditions */}
        <div className="hero-primary-info">
          {/* Main Temperature Display */}
          <div className="hero-temp-row">
            <span className="hero-temp-value">{displayTemp}</span>
            <button 
              className="hero-degree-unit"
              onClick={onToggleUnit}
              title="Click to switch °C / °F"
              aria-label="Toggle Unit"
            >
              °{tempUnit.replace('°', '')}
            </button>
          </div>

          {/* Condition Text */}
          <h1 className="hero-condition-heading">{weather.condition}</h1>

          {/* High / Low Badge & Feels Like */}
          <div className="hero-submetrics-row">
            <div className="hero-highlow-badge">
              <span className="hl-pill high" title="Today's Maximum Temperature">
                <LuArrowUp className="hl-arrow" /> {displayHigh}°
              </span>
              <span className="hl-divider">•</span>
              <span className="hl-pill low" title="Today's Minimum Temperature">
                <LuArrowDown className="hl-arrow" /> {displayLow}°
              </span>
            </div>

            <span className="hero-feels-like">
              Feels like <strong>{displayFeelsLike}°</strong>
            </span>
          </div>
        </div>

        {/* Right: Animated Weather Glyph / Illustration */}
        <div className="hero-glyph-container">
          <AnimatedWeatherGlyph
            conditionGroup={weather.conditionGroup}
            isNight={weather.isNight}
          />
        </div>
      </div>
    </section>
  );
};

export default VerticalHero;
