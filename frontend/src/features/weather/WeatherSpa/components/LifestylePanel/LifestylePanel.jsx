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

const ICONS = {
  LuShirt, LuGlasses, LuUmbrella, LuFootprints, LuWind, LuSun, LuBike, LuMoonStar
};

const renderIcon = (iconName) => {
  const Icon = ICONS[iconName] || LuShirt;
  return <Icon className="vector-icon" />;
};

const renderCueIcon = (tag = '') => {
  const t = tag.toLowerCase();
  if (t.includes('precip') || t.includes('rain')) return <LuCloudRain size={14} />;
  if (t.includes('breeze') || t.includes('gust') || t.includes('wind')) return <LuWind size={14} />;
  return <LuThermometer size={14} />;
};

const getStatusClass = (status = '') => {
  const s = status.toLowerCase();
  if (s.includes('ideal') || s.includes('optimal') || s.includes('exceptional')) return 'status-success';
  if (s.includes('caution') || s.includes('moderate') || s.includes('chilly') || s.includes('good')) return 'status-warning';
  if (s.includes('poor') || s.includes('avoid') || s.includes('hazardous') || s.includes('indoor')) return 'status-danger';
  return 'status-neutral';
};

const getActivityIcon = (id) => {
  if (id === 'running') return <LuFootprints size={20} />;
  if (id === 'cycling') return <LuBike size={20} />;
  return <LuMoonStar size={20} />;
};

const LifestylePanel = ({ lifestyle = {} }) => {
  const { whatToWear = {}, activities = [] } = lifestyle;

  return (
    <article className="glass-panel unified-lifestyle-panel" aria-label="Lifestyle Insights">
      {/* 1. Header */}
      <header className="lifestyle-panel-header">
        <div className="lifestyle-title-row">
          <LuSparkles className="lifestyle-header-icon" />
          <h2 className="lifestyle-title-text">Lifestyle & Outdoor Insights</h2>
        </div>
        <span className="lifestyle-panel-badge">
          <span className="guidance-live-dot" aria-hidden="true" />
          Daily Guidance
        </span>
      </header>

      {/* 2. Weather context */}
      <div className="wear-tags-row">
        {(whatToWear.tags || []).map((tag, idx) => (
          <span key={idx} className="wear-chip">
            {renderCueIcon(tag)}
            <span>{tag}</span>
          </span>
        ))}
      </div>

      {/* 3 and 4. What to wear */}
      <section className="lifestyle-sub-section">
        <h3 className="sub-section-title">What to Wear</h3>

        <div className="guidance-hero">
          <span className="guidance-kicker">Recommended outfit</span>
          <p className="wear-headline-text">
            {whatToWear.headline || 'Light layered clothing recommended'}
          </p>
          <p className="wear-advice-text">
            {whatToWear.advice || 'Optimal conditions for everyday casual apparel.'}
          </p>
        </div>

        <div className="clothing-items-grid">
          {(whatToWear.items || []).map((item, idx) => (
            <div key={idx} className="clothing-mini-card">
              <div className="clothing-icon-wrapper">{renderIcon(item.icon)}</div>
              <div className="clothing-meta">
                <span className="clothing-category">{item.category}</span>
                <span className="clothing-label">{item.label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Activities */}
      <section className="lifestyle-sub-section activities-section">
        <div>
          <h3 className="sub-section-title">Outdoor Activities Suitability</h3>
          <p className="sub-section-hint">Recommendations are based on cloud and wind conditions.</p>
        </div>

        <div className="activities-suitability-grid">
          {activities.map((act) => {
            const statusClass = getStatusClass(act.status);
            return (
              <div key={act.id} className={`activity-mini-card ${statusClass}`}>
                <div className="activity-mini-top">
                  <span className="activity-icon">{getActivityIcon(act.id)}</span>
                  <span className="activity-name-label">{act.name}</span>
                </div>
                <div className="activity-result">
                  {act.score > 0 && (
                    <span className="activity-score-val">
                      {act.score}<span className="score-den">/100</span>
                    </span>
                  )}
                  <span className="activity-status-badge">{act.status}</span>
                </div>
                <p className="activity-note-text">{act.note}</p>
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
};

export default LifestylePanel;