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
  LuActivity 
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

const getStatusBadgeClass = (status = '') => {
  const s = status.toLowerCase();
  if (s.includes('ideal') || s.includes('optimal') || s.includes('exceptional')) return 'status-success';
  if (s.includes('caution') || s.includes('moderate') || s.includes('chilly') || s.includes('good')) return 'status-warning';
  if (s.includes('poor') || s.includes('avoid') || s.includes('hazardous') || s.includes('indoor')) return 'status-danger';
  return 'status-neutral';
};

/**
 * LifestylePanel
 * Unified Lifestyle Insights panel enclosed in a SINGLE frosted-glass container:
 * - What to Wear: Contextual clothing advice driven by temp, rain chance & wind chill
 * - Activities: Quick-glance suitability badges for running, cycling & stargazing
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
        <span className="lifestyle-panel-badge">Daily Guidance</span>
      </div>

      {/* SUB-SECTION 1: WHAT TO WEAR */}
      <div className="lifestyle-sub-section wear-section">
        <div className="sub-section-title-row">
          <span className="sub-section-title">What to Wear</span>
          <div className="wear-tags-row">
            {(whatToWear.tags || []).map((tag, idx) => (
              <span key={idx} className="wear-chip">{tag}</span>
            ))}
          </div>
        </div>

        {/* Headline & Narrative Advice */}
        <h3 className="wear-headline-text">{whatToWear.headline || 'Light layered clothing recommended'}</h3>
        <p className="wear-advice-text">{whatToWear.advice || 'Optimal conditions for everyday casual apparel.'}</p>

        {/* Minimalist Clothing Grid */}
        <div className="clothing-items-strip">
          {(whatToWear.items || []).map((item, idx) => (
            <div key={idx} className="clothing-pill-item">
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

      {/* SUB-SECTION 2: OUTDOOR ACTIVITIES */}
      <div className="lifestyle-sub-section activities-section">
        <div className="sub-section-title-row">
          <span className="sub-section-title">Outdoor Activities Suitability</span>
          <span className="sub-section-hint">Based on cloud & wind risks</span>
        </div>

        {/* Activities List */}
        <div className="activities-suitability-list">
          {activities.map((act) => (
            <div key={act.id} className="activity-suitability-row">
              <div className="activity-left-block">
                <div className="activity-icon-bubble">
                  {act.id === 'running' ? <LuFootprints size={16} /> : act.id === 'cycling' ? <LuBike size={16} /> : <LuMoonStar size={16} />}
                </div>
                <div className="activity-text-group">
                  <span className="activity-name-label">{act.name}</span>
                  <span className="activity-note-text">{act.note}</span>
                </div>
              </div>

              <div className="activity-right-block">
                <span className={`activity-status-badge ${getStatusBadgeClass(act.status)}`}>
                  {act.status}
                </span>
                {act.score > 0 && (
                  <span className="activity-score-val">{act.score}<span className="score-den">/100</span></span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};

export default LifestylePanel;
