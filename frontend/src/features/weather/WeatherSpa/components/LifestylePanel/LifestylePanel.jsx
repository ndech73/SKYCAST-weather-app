import React from 'react';
import {
  LuSparkles,
  LuShirt,
  LuGlasses,
  LuUmbrella,
  LuFootprints,
  LuWind,
  LuSun,
  LuBike,
  LuMoonStar,
  LuThermometer,
  LuCloudRain
} from 'react-icons/lu';
import './LifestylePanel.css';

/**
 * Minimalist Vector Icon Resolver
 */
const renderIcon = (iconName) => {
  switch (iconName) {
    case 'LuShirt': return <LuShirt className="vector-icon" />;
    case 'LuGlasses': return <LuGlasses className="vector-icon" />;
    case 'LuUmbrella': return <LuUmbrella className="vector-icon" />;
    case 'LuFootprints': return <LuFootprints className="vector-icon" />;
    case 'LuWind': return <LuWind className="vector-icon" />;
    case 'LuSun': return <LuSun className="vector-icon" />;
    case 'LuBike': return <LuBike className="vector-icon" />;
    case 'LuMoonStar': return <LuMoonStar className="vector-icon" />;
    default: return <LuShirt className="vector-icon" />;
  }
};

const renderCueIcon = (tag = '') => {
  const t = tag.toLowerCase();
  if (t.includes('precip') || t.includes('rain')) return <LuCloudRain size={12} />;
  if (t.includes('breeze') || t.includes('gust') || t.includes('wind')) return <LuWind size={12} />;
  return <LuThermometer size={12} />;
};

const getStatusBadgeClass = (status = '') => {
  const s = status.toLowerCase();
  if (s.includes('ideal') || s.includes('optimal') || s.includes('exceptional')) return 'status-success';
  if (s.includes('caution') || s.includes('moderate') || s.includes('chilly') || s.includes('good')) return 'status-warning';
  if (s.includes('poor') || s.includes('avoid') || s.includes('hazardous') || s.includes('indoor')) return 'status-danger';
  return 'status-neutral';
};

/**
 * LifestylePanel
 * Unified Lifestyle Insights panel enclosed in a frosted-glass container,
 * highlighting key guidance items in distinct mini-cards:
 * - Daily Outfit Guidance Highlight Mini-Card (with cue chips)
 * - Clothing & Gear Mini-Cards
 * - Outdoor Activity Tip Mini-Cards
 */
const LifestylePanel = ({ lifestyle = {} }) => {
  const { whatToWear = {}, activities = [] } = lifestyle;

  return (
    <article className="glass-panel unified-lifestyle-panel" aria-label="Lifestyle Insights">
      {/* Panel Header */}
      <div className="lifestyle-panel-header">
        <div className="lifestyle-title-row">
          <LuSparkles className="lifestyle-header-icon" />
          <h2 className="lifestyle-title-text">Lifestyle & Outdoor Insights</h2>
        </div>
        <span className="lifestyle-panel-badge">
          <span className="guidance-live-dot" aria-hidden="true" />
          Daily Guidance
        </span>
      </div>

      {/* SUB-SECTION 1: WHAT TO WEAR (Highlighted Mini-Card + Gear Mini-Cards) */}
      <div className="lifestyle-sub-section wear-section">
        <div className="sub-section-title-row">
          <span className="sub-section-title">What to Wear</span>
          <div className="wear-tags-row">
            {(whatToWear.tags || []).map((tag, idx) => (
              <span key={idx} className="wear-chip">
                {renderCueIcon(tag)}
                <span>{tag}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Highlighted Primary Outfit Advice Mini-Card */}
        <div className="guidance-hero-minicard">
          <div className="guidance-hero-accent" aria-hidden="true" />
          <div className="guidance-hero-body">
            <span className="guidance-kicker">Recommended Ensemble</span>
            <h3 className="wear-headline-text">{whatToWear.headline || 'Light layered clothing recommended'}</h3>
            <p className="wear-advice-text">{whatToWear.advice || 'Optimal conditions for everyday casual apparel.'}</p>
          </div>
        </div>

        {/* Distinct Gear Mini-Cards Grid */}
        <div className="clothing-items-strip">
          {(whatToWear.items || []).map((item, idx) => (
            <div key={idx} className="clothing-mini-card">
              <div className="clothing-icon-wrapper">
                {renderIcon(item.icon)}
              </div>
              <div className="clothing-meta">
                <span className="clothing-category">{item.category}</span>
                <span className="clothing-label">{item.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DIVIDER */}
      <div className="lifestyle-inner-divider" />

      {/* SUB-SECTION 2: OUTDOOR ACTIVITIES (Distinct Activity Tip Mini-Cards) */}
      <div className="lifestyle-sub-section activities-section">
        <div className="sub-section-title-row">
          <span className="sub-section-title">Outdoor Activities Suitability</span>
          <span className="sub-section-hint">Based on cloud & wind risks</span>
        </div>

        {/* Activity Mini-Cards Grid */}
        <div className="activities-suitability-grid">
          {activities.map((act) => {
            const statusClass = getStatusBadgeClass(act.status);
            return (
              <div key={act.id} className={`activity-mini-card ${statusClass}-card`}>
                <div className="activity-mini-top">
                  <div className="activity-icon-bubble">
                    {act.id === 'running' ? <LuFootprints size={18} /> : act.id === 'cycling' ? <LuBike size={18} /> : <LuMoonStar size={18} />}
                  </div>
                  <div className="activity-mini-badges">
                    <span className={`activity-status-badge ${statusClass}`}>
                      {act.status}
                    </span>
                    {act.score > 0 && (
                      <span className="activity-score-val">{act.score}<span className="score-den">/100</span></span>
                    )}
                  </div>
                </div>
                <div className="activity-text-group">
                  <span className="activity-name-label">{act.name}</span>
                  <span className="activity-note-text">{act.note}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
};

export default LifestylePanel;
