import React from 'react';
import { 
  LuFootprints, 
  LuBike, 
  LuMoonStar, 
  LuSun, 
  LuActivity 
} from 'react-icons/lu';
import { getOutdoorActivityScores } from '../../weatherDataService.js';
import './OutdoorActivitiesCard.css';

/**
 * Helper to render activity vector icons
 */
const renderActivityIcon = (iconName) => {
  switch (iconName) {
    case 'LuFootprints': return <LuFootprints className="activity-icon" />;
    case 'LuBike': return <LuBike className="activity-icon" />;
    case 'LuMoonStar': return <LuMoonStar className="activity-icon" />;
    case 'LuSun': return <LuSun className="activity-icon" />;
    default: return <LuActivity className="activity-icon" />;
  }
};

/**
 * Helper to determine badge color class based on status/score
 */
const getStatusBadgeClass = (status = '') => {
  const s = status.toLowerCase();
  if (s.includes('ideal') || s.includes('optimal') || s.includes('exceptional')) return 'badge-success';
  if (s.includes('caution') || s.includes('moderate') || s.includes('chilly') || s.includes('good')) return 'badge-warning';
  if (s.includes('poor') || s.includes('avoid') || s.includes('hazardous') || s.includes('indoor')) return 'badge-danger';
  return 'badge-neutral';
};

/**
 * OutdoorActivitiesCard
 * Status scores and qualitative conditions for running, cycling, stargazing, and dining.
 */
const OutdoorActivitiesCard = ({ weather }) => {
  const activities = getOutdoorActivityScores(weather);

  return (
    <article className="glass-card outdoor-activities-card" aria-label="Outdoor Activities Forecast">
      {/* Card Header */}
      <div className="lifestyle-card-header">
        <div className="lifestyle-header-title">
          <LuActivity className="lifestyle-header-icon activity-tint" />
          <span>Outdoor Activities</span>
        </div>
        <span className="lifestyle-header-badge">
          Pursuit Scores
        </span>
      </div>

      {/* Activities List */}
      <div className="activities-list">
        {activities.map((act) => (
          <div key={act.id} className="activity-row-item">
            {/* Left: Icon & Name */}
            <div className="activity-primary-block">
              <div className="activity-icon-bubble">
                {renderActivityIcon(act.icon)}
              </div>
              <div className="activity-label-wrap">
                <span className="activity-name">{act.name}</span>
                <p className="activity-advice">{act.advice}</p>
              </div>
            </div>

            {/* Right: Status Pill & Score */}
            <div className="activity-status-cluster">
              <span className={`activity-status-pill ${getStatusBadgeClass(act.status)}`}>
                {act.status}
              </span>
              {act.score > 0 && (
                <span className="activity-score-meter">
                  {act.score}<span className="score-denominator">/100</span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
};

export default OutdoorActivitiesCard;
