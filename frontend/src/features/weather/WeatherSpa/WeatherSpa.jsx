import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  IoChevronBackOutline, 
  IoChevronForwardOutline, 
  IoPulseOutline,
  IoCheckmarkCircleOutline,
  IoWarningOutline
} from 'react-icons/io5';
import AnimatedMeshBackground from './components/AnimatedMeshBackground/AnimatedMeshBackground.jsx';
import WeatherHero from './components/WeatherHero/WeatherHero.jsx';
import HourlySplineCard from './components/HourlySplineCard/HourlySplineCard.jsx';
import WeeklyForecastCard from './components/WeeklyForecastCard/WeeklyForecastCard.jsx';
import HumidityDewCard from './components/HumidityDewCard/HumidityDewCard.jsx';
import WindCompassCard from './components/WindCompassCard/WindCompassCard.jsx';
import UvIndexGaugeCard from './components/UvIndexGaugeCard/UvIndexGaugeCard.jsx';
import AirQualityCard from './components/AirQualityCard/AirQualityCard.jsx';
import { MOCK_WEATHER_DATA, WEATHER_PRESETS } from './weatherMockStates.js';
import { weatherAPI } from '../../../services/api/weatherApi.js';
import './WeatherSpa.css';

/**
 * WeatherSpa
 * High-performance, viewport-fitted single-page application (SPA)
 * featuring contextual glassmorphism, weather-reactive mesh gradient animations,
 * and an intuitive horizontal snap rail for weather metrics.
 */
const WeatherSpa = () => {
  // Preset state (CLEAR_DAY, RAINY_EVENING, NIGHT_SKY, THUNDERSTORM)
  const [activePreset, setActivePreset] = useState(WEATHER_PRESETS.CLEAR_DAY);
  const [weatherData, setWeatherData] = useState(MOCK_WEATHER_DATA[WEATHER_PRESETS.CLEAR_DAY]);
  
  // Temperature unit (°C / °F)
  const [tempUnit, setTempUnit] = useState('°C');

  // Active card index in horizontal carousel
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  // Status notification / feedback toast
  const [toastMessage, setToastMessage] = useState(null);

  // Horizontal scroll rail ref
  const railRef = useRef(null);

  // Show temporary toast notification
  const showToast = useCallback((msg, type = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  // Preset switch handler
  const handleSelectPreset = (presetKey) => {
    if (MOCK_WEATHER_DATA[presetKey]) {
      setActivePreset(presetKey);
      setWeatherData(MOCK_WEATHER_DATA[presetKey]);
      showToast(`Switched to ${presetKey.replace('_', ' ').toLowerCase()} atmosphere`, 'info');
    }
  };

  // Temperature unit toggle
  const handleToggleUnit = () => {
    setTempUnit((prev) => (prev === '°C' ? '°F' : '°C'));
  };

  // City Search handler with graceful fallback
  const handleSearchCity = async (cityName) => {
    showToast(`Searching weather for "${cityName}"...`, 'info');
    try {
      if (weatherAPI && typeof weatherAPI.getCurrentWeather === 'function') {
        const liveWeather = await weatherAPI.getCurrentWeather(cityName);
        if (liveWeather && liveWeather.city) {
          // Adapt live weather into SPA structure
          const tempC = Math.round(liveWeather.temperature ?? 22);
          const cond = liveWeather.condition || 'Clear Sky';
          const isNight = Boolean(liveWeather.isNight);
          
          let conditionType = 'clear_day';
          const lowerCond = cond.toLowerCase();
          if (lowerCond.includes('rain') || lowerCond.includes('drizzle')) conditionType = 'rainy';
          else if (lowerCond.includes('thunder') || lowerCond.includes('storm')) conditionType = 'thunderstorm';
          else if (isNight || lowerCond.includes('night')) conditionType = 'night';

          const adaptedData = {
            ...weatherData,
            city: liveWeather.city,
            country: liveWeather.country || 'Global',
            localTime: new Date().toLocaleTimeString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }),
            temperature: tempC,
            feelsLike: Math.round(liveWeather.feelsLike ?? tempC + 1),
            highTemp: Math.round(liveWeather.high ?? tempC + 3),
            lowTemp: Math.round(liveWeather.low ?? tempC - 4),
            condition: cond,
            conditionType,
            isNight,
            humidity: {
              percentage: liveWeather.humidity ?? 55,
              dewPoint: Math.round(tempC - (100 - (liveWeather.humidity ?? 55)) / 5),
              status: (liveWeather.humidity ?? 55) > 70 ? 'High' : 'Comfortable',
              description: `Relative humidity at ${liveWeather.humidity ?? 55}%.`
            },
            wind: {
              speed: Math.round(liveWeather.windSpeed ?? 14),
              unit: 'km/h',
              gust: Math.round((liveWeather.windSpeed ?? 14) * 1.4),
              degree: liveWeather.windDegree ?? 180,
              direction: liveWeather.windDirection || 'S',
              status: 'Moderate Breeze'
            }
          };

          setWeatherData(adaptedData);
          showToast(`Displaying live conditions for ${liveWeather.city}`, 'success');
          return;
        }
      }
    } catch (err) {
      console.warn('Live API request failed, falling back to simulated data:', err.message);
    }

    // Dynamic mock fallback for queried city
    const synthesizedData = {
      ...weatherData,
      city: cityName.charAt(0).toUpperCase() + cityName.slice(1),
      country: 'Global Location',
      localTime: 'Live Local Time'
    };
    setWeatherData(synthesizedData);
    showToast(`Loaded ${cityName} conditions`, 'success');
  };

  // Horizontal scroll tracking to update active indicator
  const handleRailScroll = () => {
    if (!railRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = railRef.current;
    const cards = railRef.current.children;
    if (!cards || cards.length === 0) return;

    // Determine closest card
    let closestIndex = 0;
    let minDistance = Infinity;
    const railCenter = scrollLeft + clientWidth / 2;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(railCenter - cardCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }

    setActiveCardIndex(closestIndex);
  };

  // Programmatic scroll by card index
  const scrollToCard = (index) => {
    if (!railRef.current) return;
    const cards = railRef.current.children;
    if (cards && cards[index]) {
      cards[index].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'start'
      });
      setActiveCardIndex(index);
    }
  };

  // Navigation arrow buttons
  const scrollRail = (direction) => {
    if (!railRef.current) return;
    const scrollAmount = direction === 'next' ? 320 : -320;
    railRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        scrollRail('next');
      } else if (e.key === 'ArrowLeft') {
        scrollRail('prev');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Contextual theme detection: Night or Stormy uses darker glass, Clear Day uses luminous glass
  const isNightOrStorm = 
    weatherData.isNight || 
    weatherData.conditionType === 'night' || 
    weatherData.conditionType === 'thunderstorm' ||
    weatherData.conditionType === 'rainy';

  const themeClass = isNightOrStorm ? 'theme-night-storm' : 'theme-daytime';

  // Card meta for pagination dots
  const CARD_TABS = [
    { label: 'Hourly Spline', index: 0 },
    { label: '7-Day Outlook', index: 1 },
    { label: 'Humidity & Dew', index: 2 },
    { label: 'Wind & Gusts', index: 3 },
    { label: 'UV Index', index: 4 },
    { label: 'Air Quality', index: 5 }
  ];

  return (
    <div className={`weather-spa-shell ${themeClass}`}>
      {/* 1. Dynamic Animated Mesh Gradient Background */}
      <AnimatedMeshBackground 
        conditionType={weatherData.conditionType} 
        isNight={weatherData.isNight} 
      />

      {/* 2. Main SPA Viewport-Fitted Layout */}
      <main className="spa-main-container">
        {/* Top Hero Section */}
        <WeatherHero
          weather={weatherData}
          activePreset={activePreset}
          onSelectPreset={handleSelectPreset}
          onSearchCity={handleSearchCity}
          tempUnit={tempUnit}
          onToggleUnit={handleToggleUnit}
        />

        {/* 3. Horizontal Carousel Rail Section */}
        <section className="spa-carousel-section" aria-label="Detailed Weather Metrics Carousel">
          <div className="spa-carousel-header">
            <div className="carousel-title-group">
              <span className="carousel-section-pill">
                <IoPulseOutline className="pulse-icon" /> Live Atmospheric Metrics
              </span>
              <span className="carousel-swipe-hint">Swipe or scroll horizontally</span>
            </div>

            {/* Desktop Carousel Navigation Arrows */}
            <div className="carousel-arrow-controls">
              <button
                className="carousel-nav-arrow"
                onClick={() => scrollRail('prev')}
                aria-label="Scroll left to previous card"
                title="Previous Metric"
              >
                <IoChevronBackOutline />
              </button>
              <button
                className="carousel-nav-arrow"
                onClick={() => scrollRail('next')}
                aria-label="Scroll right to next card"
                title="Next Metric"
              >
                <IoChevronForwardOutline />
              </button>
            </div>
          </div>

          {/* Horizontally Scrollable Rail with CSS Snap Points */}
          <div 
            className="spa-cards-rail" 
            ref={railRef} 
            onScroll={handleRailScroll}
            tabIndex={0}
            role="region"
            aria-label="Weather metrics cards"
          >
            {/* Card 1: Hourly Timeline with SVG Spline Curve */}
            <HourlySplineCard hourly={weatherData.hourly} tempUnit={tempUnit} />

            {/* Card 2: 7-Day Forecast with Gradient Min/Max Bars */}
            <WeeklyForecastCard daily={weatherData.daily} tempUnit={tempUnit} />

            {/* Card 3: Humidity & Dew Point with Radial Meter */}
            <HumidityDewCard humidity={weatherData.humidity} tempUnit={tempUnit} />

            {/* Card 4: Wind Speed & Compass Direction Pointer */}
            <WindCompassCard wind={weatherData.wind} />

            {/* Card 5: UV Index Radial Gauge & Sun Protection Advisory */}
            <UvIndexGaugeCard uv={weatherData.uv} />

            {/* Card 6: Air Quality (AQI) & Pollutant Breakdown */}
            <AirQualityCard aqi={weatherData.aqi} />
          </div>

          {/* 4. Carousel Pagination Indicator Dots */}
          <nav className="carousel-pagination" aria-label="Carousel pagination">
            {CARD_TABS.map((tab) => (
              <button
                key={tab.index}
                className={`pagination-dot ${activeCardIndex === tab.index ? 'active' : ''}`}
                onClick={() => scrollToCard(tab.index)}
                aria-label={`Jump to ${tab.label}`}
                title={tab.label}
              />
            ))}
          </nav>
        </section>
      </main>

      {/* Floating Status Toast Notification */}
      {toastMessage && (
        <aside 
          className={`spa-status-toast toast-${toastMessage.type}`} 
          role="status" 
          aria-live="polite"
        >
          {toastMessage.type === 'success' ? (
            <IoCheckmarkCircleOutline className="toast-icon success" />
          ) : toastMessage.type === 'error' ? (
            <IoWarningOutline className="toast-icon error" />
          ) : (
            <IoPulseOutline className="toast-icon info" />
          )}
          <span className="toast-text">{toastMessage.msg}</span>
        </aside>
      )}
    </div>
  );
};

export default WeatherSpa;
