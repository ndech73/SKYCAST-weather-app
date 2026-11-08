import React from 'react';
import { IoTimeOutline } from 'react-icons/io5';
import { WiDaySunny, WiDayCloudy, WiCloudy, WiRain, WiThunderstorm, WiNightClear } from 'react-icons/wi';
import './HourlySplineCard.css';

/**
 * HourlySplineCard
 * Horizontal hourly forecast featuring an inline SVG micro-trend spline curve
 * showing the temperature progression with data points and gradient area fill.
 */
const HourlySplineCard = ({ hourly = [], tempUnit = '°C' }) => {
  if (!hourly.length) return null;

  const getWeatherIcon = (iconName) => {
    switch (iconName) {
      case 'WiDaySunny': return <WiDaySunny className="hourly-weather-icon sunny" />;
      case 'WiDayCloudy': return <WiDayCloudy className="hourly-weather-icon cloudy" />;
      case 'WiCloudy': return <WiCloudy className="hourly-weather-icon overcast" />;
      case 'WiRain': return <WiRain className="hourly-weather-icon rainy" />;
      case 'WiThunderstorm': return <WiThunderstorm className="hourly-weather-icon storm" />;
      case 'WiNightClear': return <WiNightClear className="hourly-weather-icon night" />;
      default: return <WiDaySunny className="hourly-weather-icon" />;
    }
  };

  // Convert temperatures if unit is °F
  const temps = hourly.map(h => 
    tempUnit === '°F' ? Math.round(h.temp * 9 / 5 + 32) : Math.round(h.temp)
  );

  const minTemp = Math.min(...temps) - 2;
  const maxTemp = Math.max(...temps) + 2;
  const tempRange = maxTemp - minTemp || 1;

  // SVG dimensions
  const svgWidth = 560;
  const svgHeight = 110;
  const paddingX = 30;
  const paddingTop = 25;
  const paddingBottom = 25;
  const usableHeight = svgHeight - paddingTop - paddingBottom;
  const stepX = (svgWidth - paddingX * 2) / (hourly.length - 1);

  // Calculate coordinates for each point
  const points = temps.map((temp, i) => {
    const x = paddingX + i * stepX;
    const y = paddingTop + usableHeight - ((temp - minTemp) / tempRange) * usableHeight;
    return { x, y, temp, time: hourly[i].time, icon: hourly[i].icon, pop: hourly[i].pop };
  });

  // Build smooth cubic bezier curve
  const buildSplinePath = () => {
    if (points.length < 2) return '';
    let path = `M ${points[0].x},${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX = (p0.x + p1.x) / 2;
      path += ` C ${cpX},${p0.y} ${cpX},${p1.y} ${p1.x},${p1.y}`;
    }
    return path;
  };

  const splinePath = buildSplinePath();
  const areaPath = `${splinePath} L ${points[points.length - 1].x},${svgHeight} L ${points[0].x},${svgHeight} Z`;

  return (
    <article className="glass-card hourly-spline-card" aria-label="Hourly Weather Timeline">
      {/* Header */}
      <div className="card-header">
        <div className="card-header-title">
          <IoTimeOutline className="card-header-icon" />
          <span>Hourly Forecast</span>
        </div>
        <span className="card-header-badge">Next 12 Hours</span>
      </div>

      {/* Horizontally Scrollable Spline Canvas */}
      <div className="hourly-spline-scroll-container">
        <svg 
          className="hourly-spline-svg" 
          viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="tempSplineArea" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="tempSplineStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>

          {/* Area Fill under spline */}
          <path d={areaPath} fill="url(#tempSplineArea)" />

          {/* Smooth Spline Stroke */}
          <path 
            d={splinePath} 
            fill="none" 
            stroke="url(#tempSplineStroke)" 
            strokeWidth="3" 
            strokeLinecap="round" 
          />

          {/* Points & Temperature Labels */}
          {points.map((p, idx) => (
            <g key={idx} className="spline-node-group">
              {/* Dot */}
              <circle 
                cx={p.x} 
                cy={p.y} 
                r="4" 
                className="spline-dot" 
              />
              <circle 
                cx={p.x} 
                cy={p.y} 
                r="7" 
                className="spline-dot-halo" 
              />
              {/* Temperature text above point */}
              <text 
                x={p.x} 
                y={p.y - 10} 
                className="spline-temp-text" 
                textAnchor="middle"
              >
                {p.temp}°
              </text>
            </g>
          ))}
        </svg>

        {/* Time Labels & Weather Icons aligned under points */}
        <div className="hourly-columns-row" style={{ width: `${svgWidth}px` }}>
          {points.map((p, idx) => (
            <div 
              key={idx} 
              className="hourly-col"
              style={{ left: `${p.x}px` }}
            >
              <div className="hourly-icon-wrap">
                {getWeatherIcon(p.icon)}
              </div>
              <span className="hourly-time-label">{p.time}</span>
              {p.pop > 0 && (
                <span className="hourly-pop-badge">{p.pop}%</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};

export default HourlySplineCard;
