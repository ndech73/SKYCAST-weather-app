import React from 'react';
import { 
  LuShirt, 
  LuGlasses, 
  LuUmbrella, 
  LuFootprints, 
  LuWind, 
  LuSun, 
  LuSparkles 
} from 'react-icons/lu';
import { getOutfitRecommendations } from '../../weatherDataService.js';
import './WhatToWearCard.css';

/**
 * Helper to render clothing vector icons
 */
const renderClothingIcon = (iconName) => {
  switch (iconName) {
    case 'LuShirt': return <LuShirt className="clothing-icon" />;
    case 'LuGlasses': return <LuGlasses className="clothing-icon" />;
    case 'LuUmbrella': return <LuUmbrella className="clothing-icon" />;
    case 'LuFootprints': return <LuFootprints className="clothing-icon" />;
    case 'LuWind': return <LuWind className="clothing-icon" />;
    case 'LuSun': return <LuSun className="clothing-icon" />;
    default: return <LuShirt className="clothing-icon" />;
  }
};

/**
 * WhatToWearCard
 * Dynamic lifestyle outfit recommendations based on temperature,
 * rain probability, wind chill, and UV index.
 */
const WhatToWearCard = ({ weather, tempUnit = '°C' }) => {
  const outfit = getOutfitRecommendations(weather, tempUnit);

  return (
    <article className="glass-card what-to-wear-card" aria-label="What to Wear Recommendations">
      {/* Card Header */}
      <div className="lifestyle-card-header">
        <div className="lifestyle-header-title">
          <LuSparkles className="lifestyle-header-icon sparkle-tint" />
          <span>What to Wear</span>
        </div>
        <span className="lifestyle-header-badge">
          Lifestyle Insight
        </span>
      </div>

      {/* Main Headline Recommendation */}
      <div className="outfit-headline-block">
        <h2 className="outfit-headline-text">{outfit.headline}</h2>
        <p className="outfit-rationale-text">{outfit.rationale}</p>
      </div>

      {/* Contextual Weather Tags */}
      <div className="outfit-tags-row">
        <span className="outfit-tag">
          🌡️ {weather.temperature}°C Temp
        </span>
        <span className="outfit-tag">
          🌧️ {weather.pop || 0}% Rain Risk
        </span>
        <span className="outfit-tag">
          💨 {weather.windSpeed || 12} km/h Wind
        </span>
      </div>

      {/* Recommended Clothing Items Grid */}
      <div className="outfit-items-grid">
        {outfit.items.map((item, idx) => (
          <div key={idx} className="outfit-item-card">
            <div className="outfit-item-icon-box">
              {renderClothingIcon(item.icon)}
            </div>
            <div className="outfit-item-details">
              <span className="outfit-item-category">{item.category}</span>
              <span className="outfit-item-label">{item.label}</span>
              <span className="outfit-item-sub">{item.detail}</span>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
};

export default WhatToWearCard;
