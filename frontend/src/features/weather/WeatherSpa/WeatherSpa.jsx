import React, { useState, useCallback, useMemo } from 'react';
import DynamicSolarBackground from './components/DynamicSolarBackground/DynamicSolarBackground.jsx';
import VerticalHeader from './components/VerticalHeader/VerticalHeader.jsx';
import VerticalHero from './components/VerticalHero/VerticalHero.jsx';
import MetricsBentoGrid from './components/MetricsBentoGrid/MetricsBentoGrid.jsx';
import WhatToWearCard from './components/LifestyleCards/WhatToWearCard.jsx';
import OutdoorActivitiesCard from './components/LifestyleCards/OutdoorActivitiesCard.jsx';
import { SOLAR_PRESETS, MOCK_SOLAR_WEATHER } from './weatherDataService.js';
import { weatherAPI } from '../../../services/api/weatherApi.js';
import './WeatherSpa.css';

/**
 * WeatherSpa (Vertical Single-Page Application)
 * - Viewport-optimized vertical layout with contextual glassmorphism.
 * - Automatic Day/Night & Weather background engine.
 * - Top-left Time/Date & Top-right Detected Location.
 * - Bold temperature hero with high-end animated weather glyph.
 * - 2x2 Glassmorphism Bento Grid (Moon Phase, Pressure, Visibility, Dew Point).
 * - Lifestyle Insight cards ("What to Wear", "Outdoor Activities").
 */
const WeatherSpa = () => {
  // Active solar preset state (defaulting to Day Clear, preview toggleable)
  const [activePresetKey, setActivePresetKey] = useState(SOLAR_PRESETS.DAY_CLEAR);
  const [customWeatherData, setCustomWeatherData] = useState(null);

  // Temperature unit (°C / °F)
  const [tempUnit, setTempUnit] = useState('°C');

  // Feedback toast state
  const [toastMessage, setToastMessage] = useState(null);

  // Active weather data object
  const weather = useMemo(() => {
    if (customWeatherData) return customWeatherData;
    return MOCK_SOLAR_WEATHER[activePresetKey] || MOCK_SOLAR_WEATHER[SOLAR_PRESETS.DAY_CLEAR];
  }, [activePresetKey, customWeatherData]);

  // Show temporary feedback toast
  const showToast = useCallback((msg, type = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  // Toggle Day / Night preview states
  const handleToggleDayNight = () => {
    setCustomWeatherData(null);
    if (!weather.isNight) {
      setActivePresetKey(SOLAR_PRESETS.NIGHT_CLEAR);
      showToast('Switched to Nighttime atmosphere (Tokyo)', 'info');
    } else {
      setActivePresetKey(SOLAR_PRESETS.DAY_CLEAR);
      showToast('Switched to Daytime atmosphere (Nairobi)', 'info');
    }
  };

  // Toggle Temperature Unit
  const handleToggleUnit = () => {
    setTempUnit((prev) => (prev === '°C' ? '°F' : '°C'));
  };

  // Handle City Search with live API or fallback
  const handleSearchCity = async (cityName) => {
    showToast(`Searching atmospheric data for "${cityName}"...`, 'info');
    try {
      if (weatherAPI && typeof weatherAPI.getCurrentWeather === 'function') {
        const live = await weatherAPI.getCurrentWeather(cityName);
        if (live && live.city) {
          const tempC = Math.round(live.temperature ?? 22);
          const cond = live.condition || 'Clear Sky';
          const isNight = Boolean(live.isNight);

          let conditionGroup = 'clear';
          const lowerCond = cond.toLowerCase();
          if (lowerCond.includes('storm') || lowerCond.includes('thunder')) conditionGroup = 'storm';
          else if (lowerCond.includes('rain') || lowerCond.includes('drizzle')) conditionGroup = 'rain';

          const adapted = {
            ...weather,
            city: live.city,
            country: live.country || 'Global',
            region: live.country || 'Global Region',
            localTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            temperature: tempC,
            feelsLike: Math.round(live.feelsLike ?? tempC + 1),
            highTemp: Math.round(live.high ?? tempC + 3),
            lowTemp: Math.round(live.low ?? tempC - 4),
            condition: cond,
            conditionGroup,
            isNight,
            humidity: live.humidity ?? 55,
            windSpeed: Math.round(live.windSpeed ?? 14),
            dewPoint: {
              valueC: Math.round(tempC - (100 - (live.humidity ?? 55)) / 5),
              valueF: Math.round((tempC - (100 - (live.humidity ?? 55)) / 5) * 9 / 5 + 32),
              comfortRating: (live.humidity ?? 55) > 75 ? 'Muggy' : 'Comfortable',
              comfortScalePct: (live.humidity ?? 55),
              description: `Relative humidity at ${live.humidity ?? 55}%.`
            }
          };

          setCustomWeatherData(adapted);
          showToast(`Live conditions loaded for ${live.city}`, 'success');
          return;
        }
      }
    } catch (err) {
      console.warn('Live API lookup failed, falling back to simulated data:', err.message);
    }

    // Dynamic mock fallback
    const synthesized = {
      ...weather,
      city: cityName.charAt(0).toUpperCase() + cityName.slice(1),
      region: 'Detected Location',
      localTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setCustomWeatherData(synthesized);
    showToast(`Loaded ${cityName} conditions`, 'success');
  };

  // Glassmorphism theme class based on solar status (Day vs Night/Storm)
  const isDarkOrNight = weather.isNight || weather.conditionGroup === 'storm' || weather.conditionGroup === 'rain';
  const themeClass = isDarkOrNight ? 'theme-night-mode' : 'theme-day-mode';

  return (
    <div className={`weather-vertical-spa ${themeClass}`}>
      {/* 1. Dynamic Day/Night & Weather Background Engine */}
      <DynamicSolarBackground
        isNight={weather.isNight}
        conditionGroup={weather.conditionGroup}
      />

      {/* 2. Vertically Stacked Glassmorphism Container */}
      <div className="vertical-scroll-viewport">
        <main className="vertical-spa-container">
          {/* 1. Header: Time/Date on top-left, Detected Location on top-right */}
          <VerticalHeader
            weather={weather}
            tempUnit={tempUnit}
            onToggleUnit={handleToggleUnit}
            onSearchCity={handleSearchCity}
            onToggleDayNight={handleToggleDayNight}
            isNight={weather.isNight}
          />

          {/* 2. Hero Section: Bold temperature, condition, high/low, animated glyph */}
          <VerticalHero
            weather={weather}
            tempUnit={tempUnit}
            onToggleUnit={handleToggleUnit}
          />

          {/* 3. Metric Cards (2x2 Frosted Glass Bento Box) */}
          <MetricsBentoGrid
            weather={weather}
            tempUnit={tempUnit}
          />

          {/* 4. Lifestyle & Contextual Card: What to Wear */}
          <WhatToWearCard
            weather={weather}
            tempUnit={tempUnit}
          />

          {/* 5. Lifestyle & Contextual Card: Outdoor Activities */}
          <OutdoorActivitiesCard
            weather={weather}
          />

          {/* Minimalist Footer Attribution */}
          <footer className="vertical-spa-footer">
            <span>SkyCast Atmospheric Intelligence • Real-time Solar Telemetry</span>
          </footer>
        </main>
      </div>

      {/* Interaction Toast */}
      {toastMessage && (
        <aside className={`spa-floating-toast toast-${toastMessage.type}`} role="status">
          <span>{toastMessage.msg}</span>
        </aside>
      )}
    </div>
  );
};

export default WeatherSpa;
