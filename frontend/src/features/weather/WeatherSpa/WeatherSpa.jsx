import React, { useState, useMemo, useCallback } from 'react';
import DynamicBackground from './components/DynamicBackground/DynamicBackground.jsx';
import FloatingHeader from './components/FloatingHeader/FloatingHeader.jsx';
import HourlyTrendChart from './components/HourlyTrendChart/HourlyTrendChart.jsx';
import TelemetryPanel from './components/TelemetryPanel/TelemetryPanel.jsx';
import LifestylePanel from './components/LifestylePanel/LifestylePanel.jsx';
import { WEATHER_MODES, MOCK_WEATHER_DATA } from './weatherMockData.js';
import { weatherAPI } from '../../../services/api/weatherApi.js';
import './WeatherSpa.css';

/**
 * WeatherSpa (Executive Single-Page Weather Dashboard)
 * - Distinct Desktop (>=1024px widescreen 100dvh) and Mobile (<768px vertical flow) architectures.
 * - Selective Glassmorphism (3 unified containers, avoiding box fatigue).
 * - Floating top-right anchor for massive temperature, location & weekday.
 * - Interactive 24-hour SVG cubic Bézier spline line graph with rain probability & hover tooltip.
 * - Atmospheric background handling all day/night context without standalone icons.
 */
const WeatherSpa = () => {
  // Mode state: Day/Clear vs Night/Storm
  const [activeMode, setActiveMode] = useState(WEATHER_MODES.DAY_CLEAR);
  const [customWeatherData, setCustomWeatherData] = useState(null);

  // Viewport strategy mode: 'auto' | 'desktop' | 'mobile'
  const [viewportMode, setViewportMode] = useState('auto');

  // Temperature unit (°C / °F)
  const [tempUnit, setTempUnit] = useState('°C');

  // Interaction feedback toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg, type = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  // Active weather data object
  const weather = useMemo(() => {
    if (customWeatherData) return customWeatherData;
    return MOCK_WEATHER_DATA[activeMode] || MOCK_WEATHER_DATA[WEATHER_MODES.DAY_CLEAR];
  }, [activeMode, customWeatherData]);

  // Toggle Day/Clear vs Night/Storm
  const handleToggleMode = () => {
    setCustomWeatherData(null);
    if (activeMode === WEATHER_MODES.DAY_CLEAR) {
      setActiveMode(WEATHER_MODES.NIGHT_STORM);
      showToast('Switched to Night / Storm atmosphere (Miami)', 'info');
    } else {
      setActiveMode(WEATHER_MODES.DAY_CLEAR);
      showToast('Switched to Day / Clear atmosphere (Nairobi)', 'info');
    }
  };

  // Toggle Temperature Unit
  const handleToggleUnit = () => {
    setTempUnit((prev) => (prev === '°C' ? '°F' : '°C'));
  };

  // Handle City Search with API or graceful synthesis
  const handleSearchCity = async (cityName) => {
    showToast(`Loading atmospheric data for "${cityName}"...`, 'info');
    try {
      if (weatherAPI && typeof weatherAPI.getCurrentWeather === 'function') {
        const live = await weatherAPI.getCurrentWeather(cityName);
        if (live && live.city) {
          const tempC = Math.round(live.temperature ?? 22);
          const cond = live.condition || 'Clear Sky';
          const isNight = Boolean(live.isNight);

          let conditionGroup = 'clear';
          const lower = cond.toLowerCase();
          if (lower.includes('storm') || lower.includes('thunder')) conditionGroup = 'storm';
          else if (lower.includes('rain') || lower.includes('drizzle')) conditionGroup = 'rain';

          // Adapt into executive SPA structure
          const baseData = isNight ? MOCK_WEATHER_DATA[WEATHER_MODES.NIGHT_STORM] : MOCK_WEATHER_DATA[WEATHER_MODES.DAY_CLEAR];
          const adapted = {
            ...baseData,
            city: live.city,
            country: live.country || 'Global',
            localTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            temperature: tempC,
            feelsLike: Math.round(live.feelsLike ?? tempC + 1),
            highTemp: Math.round(live.high ?? tempC + 3),
            lowTemp: Math.round(live.low ?? tempC - 4),
            condition: cond,
            conditionGroup,
            isNight,
            hourly24: baseData.hourly24.map((h, i) => ({
              ...h,
              temp: Math.round(tempC + Math.sin(i / 3) * 3)
            }))
          };

          setCustomWeatherData(adapted);
          showToast(`Live conditions loaded for ${live.city}`, 'success');
          return;
        }
      }
    } catch (err) {
      console.warn('API error, falling back to simulated data:', err.message);
    }

    // Dynamic mock fallback
    const synthesized = {
      ...weather,
      city: cityName.charAt(0).toUpperCase() + cityName.slice(1),
      localTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setCustomWeatherData(synthesized);
    showToast(`Loaded ${cityName} conditions`, 'success');
  };

  const isNightOrDark = weather.isNight || weather.conditionGroup === 'storm' || weather.conditionGroup === 'rain';
  const themeClass = isNightOrDark ? 'theme-night-glass' : 'theme-day-glass';
  const viewportClass = viewportMode === 'desktop' ? 'force-desktop' : viewportMode === 'mobile' ? 'force-mobile' : 'responsive-mode';

  return (
    <div className={`weather-spa-executive ${themeClass} ${viewportClass}`}>
      {/* 1. Dynamic Background Engine (Day/Night + Condition Overlays) */}
      <DynamicBackground
        isNight={weather.isNight}
        conditionGroup={weather.conditionGroup}
      />

      {/* 2. Executive Viewport Layout Container */}
      <div className="executive-scroll-shell">
        <div className="executive-max-bounds">
          {/* FLOATING HEADER (Floating metrics with NO card background) */}
          <FloatingHeader
            weather={weather}
            tempUnit={tempUnit}
            onToggleUnit={handleToggleUnit}
            onToggleMode={handleToggleMode}
            isNight={weather.isNight}
            viewportMode={viewportMode}
            onChangeViewportMode={setViewportMode}
            onSearchCity={handleSearchCity}
          />

          {/* MAIN DASHBOARD (Selective Glassmorphism: strictly 3 containers) */}
          <main className="dashboard-content-split">
            {/* LEFT / CENTER HERO COLUMN (Wide) */}
            <section className="dashboard-hero-col" aria-label="Primary Trend & Lifestyle Analysis">
              {/* Glass Container 1: 24-Hour Temperature & Rain Line Graph */}
              <HourlyTrendChart
                hourly={weather.hourly24}
                tempUnit={tempUnit}
              />

              {/* Glass Container 3: Unified Lifestyle Insights (What to Wear & Activities) */}
              <LifestylePanel
                lifestyle={weather.lifestyle}
              />
            </section>

            {/* RIGHT COLUMN */}
            <aside className="dashboard-telemetry-col" aria-label="Secondary Atmospheric Telemetry">
              {/* Glass Container 2: Unified Atmospheric Telemetry Panel */}
              <TelemetryPanel
                telemetry={weather.telemetry}
                tempUnit={tempUnit}
              />
            </aside>
          </main>

          {/* Minimalist Executive Footer */}
          <footer className="executive-footer-row">
            <span>SkyCast Atmospheric Intelligence • Executive Weather Dashboard</span>
          </footer>
        </div>
      </div>

      {/* Interactive Toast Notification */}
      {toastMessage && (
        <aside className="executive-toast-pill" role="status">
          <span>{toastMessage.msg}</span>
        </aside>
      )}
    </div>
  );
};

export default WeatherSpa;
