import React, { useState, useMemo, useCallback, useEffect } from 'react';
import DynamicBackground from './components/DynamicBackground/DynamicBackground.jsx';
import FloatingHeader from './components/FloatingHeader/FloatingHeader.jsx';
import HourlyTrendChart from './components/HourlyTrendChart/HourlyTrendChart.jsx';
import TelemetryPanel from './components/TelemetryPanel/TelemetryPanel.jsx';
import LifestylePanel from './components/LifestylePanel/LifestylePanel.jsx';
import { WEATHER_MODES, MOCK_WEATHER_DATA } from './weatherMockData.js';
import { weatherAPI } from '../../../services/api/weatherApi.js';
import { useWeather } from '../../../context/weatherContext.jsx';
import {
  getLiveLocationDateTime,
  normalizeConditionGroup,
  resolveCityTimeZone,
  buildHourlyTimeline
} from '../../../utils/dateTime.js';
import './WeatherSpa.css';

/**
 * WeatherSpa (Executive Single-Page Weather Dashboard)
 * - Naturally responsive Desktop (>=1024px) and Tablet/Mobile (<1024px) layouts.
 * - Scroll-safe desktop shell (overflows scroll cleanly without clipping).
 * - Live location-aware clock computing accurate day, date & time on every mount/refresh.
 * - Dynamic animated landscape background adapting to day/night & weather conditions.
 */
const WeatherSpa = () => {
  const { updateWeather } = useWeather();

  // Mode state: Day/Clear vs Night/Storm
  const [activeMode, setActiveMode] = useState(WEATHER_MODES.DAY_CLEAR);
  const [customWeatherData, setCustomWeatherData] = useState(null);

  // Live system clock state (refreshed on interval, window focus & visibility change)
  const [now, setNow] = useState(() => new Date());

  // Temperature unit (°C / °F)
  const [tempUnit, setTempUnit] = useState('°C');

  // Interaction feedback toast
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    const refreshClock = () => setNow(new Date());
    const intervalId = setInterval(refreshClock, 30000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refreshClock();
    };

    window.addEventListener('focus', refreshClock);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', refreshClock);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const showToast = useCallback((msg, type = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  // Active weather data with live computed weekday, date, local time, and 24h timeline
  const weather = useMemo(() => {
    const base = customWeatherData || MOCK_WEATHER_DATA[activeMode] || MOCK_WEATHER_DATA[WEATHER_MODES.DAY_CLEAR];
    const resolvedTimeZone = base.timeZone || resolveCityTimeZone(base.city);
    const liveClock = getLiveLocationDateTime(now, resolvedTimeZone, base.timezoneOffset);

    return {
      ...base,
      timeZone: resolvedTimeZone,
      weekday: liveClock.weekday,
      dateStr: liveClock.dateStr,
      localTime: liveClock.localTime,
      hourly24: buildHourlyTimeline(base.temperature, base.condition, base.hourly24, liveClock.hour24)
    };
  }, [activeMode, customWeatherData, now]);

  // Keep global WeatherContext synchronized so auth/other pages share live atmosphere
  useEffect(() => {
    updateWeather({
      city: weather.city,
      condition: weather.condition,
      conditionGroup: weather.conditionGroup,
      isNight: weather.isNight,
      timeZone: weather.timeZone
    });
  }, [weather.city, weather.condition, weather.conditionGroup, weather.isNight, weather.timeZone, updateWeather]);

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
    const resolvedTz = resolveCityTimeZone(cityName);

    try {
      if (weatherAPI && typeof weatherAPI.getCurrentWeather === 'function') {
        const live = await weatherAPI.getCurrentWeather(cityName);
        if (live && live.city) {
          const tempC = Math.round(live.temperature ?? 22);
          const cond = live.condition || 'Clear Sky';
          const conditionGroup = normalizeConditionGroup(cond);
          const cityTz = live.timeZone || resolveCityTimeZone(live.city, resolvedTz);
          const cityClock = getLiveLocationDateTime(new Date(), cityTz, live.timezoneOffset);
          const isNight = typeof live.isNight === 'boolean' ? live.isNight : cityClock.isNightByClock;

          const baseData = isNight ? MOCK_WEATHER_DATA[WEATHER_MODES.NIGHT_STORM] : MOCK_WEATHER_DATA[WEATHER_MODES.DAY_CLEAR];
          const adapted = {
            ...baseData,
            city: live.city,
            country: live.country || 'Global',
            timeZone: cityTz,
            timezoneOffset: live.timezoneOffset,
            weekday: cityClock.weekday,
            dateStr: cityClock.dateStr,
            localTime: cityClock.localTime,
            temperature: tempC,
            feelsLike: Math.round(live.feelsLike ?? tempC + 1),
            highTemp: Math.round(live.high ?? tempC + 3),
            lowTemp: Math.round(live.low ?? tempC - 4),
            condition: cond,
            conditionGroup,
            isNight,
            hourly24: buildHourlyTimeline(tempC, cond, baseData.hourly24, cityClock.hour24)
          };

          setCustomWeatherData(adapted);
          showToast(`Live conditions loaded for ${live.city}`, 'success');
          return;
        }
      }
    } catch (err) {
      console.warn('API error, falling back to simulated data:', err.message);
    }

    const fallbackClock = getLiveLocationDateTime(new Date(), resolvedTz);
    const synthesized = {
      ...weather,
      city: cityName.charAt(0).toUpperCase() + cityName.slice(1),
      timeZone: resolvedTz,
      weekday: fallbackClock.weekday,
      dateStr: fallbackClock.dateStr,
      localTime: fallbackClock.localTime,
      isNight: fallbackClock.isNightByClock
    };
    setCustomWeatherData(synthesized);
    showToast(`Loaded ${cityName} conditions`, 'success');
  };

  const isNightOrDark = weather.isNight || weather.conditionGroup === 'storm' || weather.conditionGroup === 'rain';
  const themeClass = isNightOrDark ? 'theme-night-glass' : 'theme-day-glass';

  return (
    <div className={`weather-spa-executive ${themeClass}`}>
      {/* 1. Dynamic Animated Landscape Background */}
      <DynamicBackground
        isNight={weather.isNight}
        conditionGroup={weather.conditionGroup}
        condition={weather.condition}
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
            onSearchCity={handleSearchCity}
          />

          {/* MAIN DASHBOARD (Unified vertical flow: Chart -> Telemetry -> Lifestyle) */}
          <main className="dashboard-vertical-stack">
            <section className="dashboard-section-block panel-enter panel-delay-1" aria-label="24-Hour Temperature Trend">
              <HourlyTrendChart
                hourly={weather.hourly24}
                tempUnit={tempUnit}
              />
            </section>

            <section className="dashboard-section-block panel-enter panel-delay-2" aria-label="Unified Atmospheric Telemetry">
              <TelemetryPanel
                telemetry={weather.telemetry}
                tempUnit={tempUnit}
              />
            </section>

            <section className="dashboard-section-block panel-enter panel-delay-3" aria-label="Lifestyle & Outdoor Insights">
              <LifestylePanel
                lifestyle={weather.lifestyle}
              />
            </section>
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
