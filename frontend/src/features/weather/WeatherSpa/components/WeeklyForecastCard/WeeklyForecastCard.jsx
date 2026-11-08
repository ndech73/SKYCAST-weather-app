import React from 'react';
import { IoCalendarOutline } from 'react-icons/io5';
import { WiDaySunny, WiDayCloudy, WiCloudy, WiRain, WiThunderstorm, WiNightClear } from 'react-icons/wi';
import './WeeklyForecastCard.css';

/**
 * WeeklyForecastCard
 * 7-day weather forecast with min/max range track bars and condition badges
 */
const WeeklyForecastCard = ({ daily = [], tempUnit = '°C' }) => {
  if (!daily.length) return null;

  const getWeatherIcon = (iconName) => {
    switch (iconName) {
      case 'WiDaySunny': return <WiDaySunny className="daily-icon sunny" />;
      case 'WiDayCloudy': return <WiDayCloudy className="daily-icon cloudy" />;
      case 'WiCloudy': return <WiCloudy className="daily-icon overcast" />;
      case 'WiRain': return <WiRain className="daily-icon rainy" />;
      case 'WiThunderstorm': return <WiThunderstorm className="daily-icon storm" />;
      case 'WiNightClear': return <WiNightClear className="daily-icon night" />;
      default: return <WiDaySunny className="daily-icon" />;
    }
  };

  // Convert temps
  const formattedDaily = daily.map(d => ({
    ...d,
    minTemp: tempUnit === '°F' ? Math.round(d.min * 9 / 5 + 32) : Math.round(d.min),
    maxTemp: tempUnit === '°F' ? Math.round(d.max * 9 / 5 + 32) : Math.round(d.max)
  }));

  const globalMin = Math.min(...formattedDaily.map(d => d.minTemp));
  const globalMax = Math.max(...formattedDaily.map(d => d.maxTemp));
  const globalRange = globalMax - globalMin || 1;

  return (
    <article className="glass-card weekly-forecast-card" aria-label="7-Day Weather Forecast">
      {/* Header */}
      <div className="card-header">
        <div className="card-header-title">
          <IoCalendarOutline className="card-header-icon" />
          <span>7-Day Forecast</span>
        </div>
        <span className="card-header-badge">Weekly Outlook</span>
      </div>

      {/* Daily Rows List */}
      <div className="weekly-list">
        {formattedDaily.map((item, idx) => {
          // Calculate range bar percentage
          const leftPercent = Math.max(0, ((item.minTemp - globalMin) / globalRange) * 100);
          const widthPercent = Math.max(12, ((item.maxTemp - item.minTemp) / globalRange) * 100);

          return (
            <div key={idx} className="weekly-day-row">
              <span className="day-name">{item.day}</span>

              <div className="day-icon-condition">
                {getWeatherIcon(item.icon)}
                <span className="day-condition-text">{item.condition}</span>
              </div>

              <div className="day-temp-range-wrap">
                <span className="temp-low-val">{item.minTemp}°</span>

                {/* Range Bar with Gradient Fill */}
                <div className="temp-range-track" aria-hidden="true">
                  <div 
                    className="temp-range-fill"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`
                    }}
                  />
                </div>

                <span className="temp-high-val">{item.maxTemp}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
};

export default WeeklyForecastCard;
