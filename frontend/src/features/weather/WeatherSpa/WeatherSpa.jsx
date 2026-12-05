import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LuArrowDown,
  LuArrowUp,
  LuDroplets,
  LuEye,
  LuGauge,
  LuMapPin,
  LuNavigation,
  LuSearch,
  LuSun,
  LuWind
} from 'react-icons/lu';
import { IoSettingsOutline } from 'react-icons/io5';
import DynamicBackground from './components/DynamicBackground/DynamicBackground.jsx';
import WhatToWearCard from './components/LifestyleCards/WhatToWearCard.jsx';
import NotificationBell from '../../../components/common/NotificationBell/NotificationBell.jsx';
import { useWeather } from '../../../context/weatherContext.jsx';
import {
  getLiveLocationDateTime,
  normalizeConditionGroup
} from '../../../utils/dateTime.js';
import './WeatherSpa.css';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');
const WEATHER_API_URL = `${API_BASE_URL}/api/weather`;
const WEATHER_REFRESH_INTERVAL = 15 * 60 * 1000;

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const firstNumber = (...values) => values.find(isNumber) ?? null;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const formatTemperature = (value, unit) => (
  unit === '°F' ? Math.round((value * 9) / 5 + 32) : Math.round(value)
);

const shortCondition = (weather) => {
  const main = weather?.weather?.main;
  const labels = {
    Clear: 'Clear',
    Clouds: 'Cloudy',
    Drizzle: 'Drizzle',
    Rain: 'Rain',
    Thunderstorm: 'Storm',
    Snow: 'Snow',
    Mist: 'Mist',
    Smoke: 'Hazy',
    Haze: 'Hazy',
    Dust: 'Dusty',
    Fog: 'Fog',
    Sand: 'Dusty',
    Ash: 'Ash',
    Squall: 'Squalls',
    Tornado: 'Tornado'
  };
  return labels[main] || weather?.weather?.description || main || '';
};

const localDateKey = (timestamp, timezoneOffset = 0) =>
  new Date((timestamp + timezoneOffset) * 1000).toISOString().slice(0, 10);

const formatLocalHour = (timestamp, timezoneOffset = 0) => {
  const shifted = new Date((timestamp + timezoneOffset) * 1000);
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    timeZone: 'UTC'
  }).format(shifted);
};

const formatSunTime = (timestamp, timezoneOffset = 0) => {
  const shifted = new Date((timestamp + timezoneOffset) * 1000);
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC'
  }).format(shifted);
};

const formatForecastDay = (dateKey, todayKey) => {
  if (dateKey === todayKey) return 'Today';
  return new Intl.DateTimeFormat('en', {
    weekday: 'short',
    timeZone: 'UTC'
  }).format(new Date(`${dateKey}T12:00:00.000Z`));
};

const requestWeather = async (path) => {
  const response = await fetch(`${WEATHER_API_URL}${path}`, {
    credentials: 'include'
  });
  const body = await response.json().catch(() => null);

  if (!response.ok || body?.success === false) {
    const details = body?.details;
    const message = typeof details === 'string'
      ? details
      : details?.message || body?.message || body?.error;
    throw new Error(message || `Weather request failed (${response.status})`);
  }

  return body;
};

const summarizeDailyForecast = (rows, now, timezoneOffset) => {
  const nowSeconds = Math.floor(now / 1000);
  const todayKey = localDateKey(nowSeconds, timezoneOffset);
  const groups = new Map();

  rows.forEach((row) => {
    if (!isNumber(row.timestamp) || row.timestamp < nowSeconds - 3600) return;
    const dateKey = localDateKey(row.timestamp, timezoneOffset);
    const temperature = isNumber(row.temperature) ? row.temperature : null;
    const low = isNumber(row.tempMin) ? row.tempMin : temperature;
    const high = isNumber(row.tempMax) ? row.tempMax : temperature;
    if (low === null && high === null) return;

    if (!groups.has(dateKey)) {
      groups.set(dateKey, {
        key: dateKey,
        low: null,
        high: null,
        rainChance: null,
        samples: []
      });
    }

    const day = groups.get(dateKey);
    if (low !== null) day.low = day.low === null ? low : Math.min(day.low, low);
    if (high !== null) day.high = day.high === null ? high : Math.max(day.high, high);
    if (isNumber(row.pop)) {
      day.rainChance = day.rainChance === null ? row.pop : Math.max(day.rainChance, row.pop);
    }
    day.samples.push(row);
  });

  return [...groups.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(0, 5)
    .map((day) => {
      const representative = day.samples.reduce((closest, sample) => {
        const hour = new Date((sample.timestamp + timezoneOffset) * 1000).getUTCHours();
        const closestHour = new Date((closest.timestamp + timezoneOffset) * 1000).getUTCHours();
        return Math.abs(hour - 12) < Math.abs(closestHour - 12) ? sample : closest;
      }, day.samples[0]);

      return {
        key: day.key,
        label: formatForecastDay(day.key, todayKey),
        low: day.low,
        high: day.high,
        rainChance: day.rainChance,
        condition: representative.weather?.description || representative.weather?.main || '',
        icon: representative.weather?.icon || ''
      };
    });
};

const WeatherIcon = ({ code, description, className = '' }) => {
  if (!code) return null;
  return (
    <img
      className={`weather-api-icon ${className}`}
      src={`https://openweathermap.org/img/wn/${encodeURIComponent(code)}@2x.png`}
      alt={description || 'Weather'}
      loading="lazy"
    />
  );
};

const HourlyForecast = ({ rows, tempUnit, timezoneOffset }) => {
  const samples = rows.filter((row) => isNumber(row.temperature)).slice(0, 8);
  if (samples.length === 0) return null;
  const slotWidth = 82;
  const width = samples.length * slotWidth;
  const temperatures = samples.map((row) => formatTemperature(row.temperature, tempUnit));
  const minTemp = Math.min(...temperatures);
  const maxTemp = Math.max(...temperatures);
  const range = maxTemp - minTemp || 1;
  const points = temperatures.map((temperature, index) => ({
    x: index * slotWidth + slotWidth / 2,
    y: 44 - ((temperature - minTemp) / range) * 26
  }));
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <section className="glass-card weather-spa-card hourly-forecast-card" aria-label="Three-hour forecast">
      <header className="weather-card-heading">
        <div>
          <h2>Next 24 hours</h2>
          <p>Forecast updates every 3 hours</p>
        </div>
        <span className="forecast-cadence">3-hour outlook</span>
      </header>

      <div className="hourly-forecast-scroll" role="region" aria-label="Scroll through forecast periods">
        <div className="hourly-forecast-track" style={{ width }}>
          <svg
            className="hourly-temperature-line"
            width={width}
            height={58}
            viewBox={`0 0 ${width} 58`}
            role="img"
            aria-label="Temperature trend across forecast periods"
          >
            {points.length > 1 && <polyline points={linePoints} />}
            {points.map((point, index) => (
              <circle key={samples[index].timestamp} cx={point.x} cy={point.y} r="3.5" />
            ))}
          </svg>

          <div
            className="hourly-forecast-items"
            style={{ gridTemplateColumns: `repeat(${samples.length}, ${slotWidth}px)` }}
          >
            {samples.map((sample) => (
              <article className="hourly-forecast-item" key={sample.timestamp}>
                <span className="hourly-forecast-time">
                  {formatLocalHour(sample.timestamp, timezoneOffset)}
                </span>
                <WeatherIcon
                  code={sample.weather?.icon}
                  description={sample.weather?.description}
                  className="hourly-weather-icon"
                />
                {isNumber(sample.pop) && (
                  <span className="hourly-rain-chance">{Math.round(sample.pop)}% rain</span>
                )}
                {isNumber(sample.temperature) && (
                  <strong className="hourly-temperature">
                    {formatTemperature(sample.temperature, tempUnit)}°
                  </strong>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const DailyForecast = ({ days, tempUnit }) => {
  if (days.length === 0) return null;

  return (
    <section className="glass-card weather-spa-card daily-forecast-card" aria-label="Daily forecast">
      <header className="weather-card-heading">
        <div>
          <h2>5-day outlook</h2>
          <p>Summarized from the available 3-hour forecast</p>
        </div>
      </header>

      <div className="daily-forecast-list">
        {days.map((day) => (
          <div className="daily-forecast-row" key={day.key}>
            <span className="daily-forecast-day">{day.label}</span>
            <div className="daily-forecast-condition">
              <WeatherIcon code={day.icon} description={day.condition} className="daily-weather-icon" />
              {day.condition && <span>{day.condition}</span>}
            </div>
            <span className="daily-rain-chance">
              {isNumber(day.rainChance) ? `Up to ${Math.round(day.rainChance)}%` : '—'}
            </span>
            <div className="daily-temperature-range">
              {isNumber(day.low) && <span className="daily-low"><LuArrowDown />{formatTemperature(day.low, tempUnit)}°</span>}
              {isNumber(day.high) && <span className="daily-high"><LuArrowUp />{formatTemperature(day.high, tempUnit)}°</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const MetricCard = ({ title, value, Icon, children }) => (
  <article className="weather-metric-card">
    <header className="metric-card-heading">
      <Icon size={17} aria-hidden="true" />
      <h3>{title}</h3>
    </header>
    <div className="metric-card-value">{value}</div>
    {children}
  </article>
);

const WeatherMetrics = ({ weather, tempUnit }) => {
  const uv = firstNumber(weather.uvi, weather.uv_index, weather.uvIndex);
  const dewPoint = firstNumber(weather.dew_point, weather.dewPoint);
  const humidity = firstNumber(weather.humidity);
  const wind = firstNumber(weather.wind);
  const windDirection = firstNumber(weather.wind_deg);
  const pressure = firstNumber(weather.pressure);
  const visibility = firstNumber(weather.visibility);

  const metrics = [];

  if (uv !== null) {
    metrics.push(
      <MetricCard key="uv" title="UV index" value={uv} Icon={LuSun}>
        <div className="uv-scale" aria-label={`UV index ${uv} on a scale from 0 to 11`}>
          <span style={{ left: `${clamp((uv / 11) * 100, 0, 100)}%` }} />
        </div>
      </MetricCard>
    );
  }

  if (humidity !== null) {
    metrics.push(
      <MetricCard key="humidity" title="Humidity" value={`${Math.round(humidity)}%`} Icon={LuDroplets}>
        <div className="humidity-scale" aria-label={`Humidity ${Math.round(humidity)} percent`}>
          <span style={{ width: `${clamp(humidity, 0, 100)}%` }} />
        </div>
      </MetricCard>
    );
  }

  if (wind !== null || windDirection !== null) {
    const windValue = wind === null ? `${Math.round(windDirection)}°` : `${(wind * 3.6).toFixed(1)} km/h`;
    metrics.push(
      <MetricCard key="wind" title="Wind" value={windValue} Icon={LuWind}>
        {windDirection !== null && (
          <div className="wind-compass" aria-label={`Wind direction ${Math.round(windDirection)} degrees`}>
            <span className="compass-north">N</span>
            <LuNavigation
              className="wind-compass-needle"
              size={24}
              style={{ transform: `rotate(${windDirection}deg)` }}
            />
            <span className="compass-south">S</span>
          </div>
        )}
      </MetricCard>
    );
  }

  if (dewPoint !== null) {
    metrics.push(
      <MetricCard
        key="dewpoint"
        title="Dew point"
        value={`${formatTemperature(dewPoint, tempUnit)}${tempUnit}`}
        Icon={LuDroplets}
      />
    );
  }

  if (pressure !== null) {
    const pressureRatio = clamp((pressure - 950) / 100, 0, 1);
    const needleAngle = -135 + pressureRatio * 270;
    metrics.push(
      <MetricCard key="pressure" title="Pressure" value={`${Math.round(pressure)} hPa`} Icon={LuGauge}>
        <div className="pressure-dial" aria-label={`Pressure ${Math.round(pressure)} hectopascals`}>
          <span className="pressure-dial-arc" />
          <span className="pressure-dial-needle" style={{ transform: `rotate(${needleAngle}deg)` }} />
          <span className="pressure-dial-center" />
        </div>
      </MetricCard>
    );
  }

  if (visibility !== null) {
    const visibilityLabel = visibility >= 1000
      ? `${(visibility / 1000).toFixed(visibility % 1000 === 0 ? 0 : 1)} km`
      : `${Math.round(visibility)} m`;
    metrics.push(
      <MetricCard key="visibility" title="Visibility" value={visibilityLabel} Icon={LuEye} />
    );
  }

  if (metrics.length === 0) return null;

  return (
    <section className="weather-metrics-section" aria-label="Weather details">
      <h2 className="weather-section-title">Details</h2>
      <div className="weather-metrics-grid">{metrics}</div>
    </section>
  );
};

const SunPathCard = ({ sunrise, sunset, timezoneOffset, now }) => {
  if (!isNumber(sunrise) || !isNumber(sunset) || sunset <= sunrise) return null;

  const nowSeconds = now / 1000;
  const progress = clamp((nowSeconds - sunrise) / (sunset - sunrise), 0, 1);
  const x = 18 + progress * 264;
  const y = 82 - Math.sin(progress * Math.PI) * 62;

  return (
    <section className="glass-card weather-spa-card sun-path-card" aria-label="Sunrise and sunset">
      <header className="weather-card-heading">
        <div>
          <h2>Sun path</h2>
          <p>Local daylight</p>
        </div>
        <LuSun size={18} aria-hidden="true" />
      </header>
      <svg className="sun-path-illustration" viewBox="0 0 300 100" role="img" aria-label="Sun position between sunrise and sunset">
        <path className="sun-path-horizon" d="M 12 84 H 288" />
        <path className="sun-path-curve" d="M 18 82 C 78 8, 222 8, 282 82" />
        <circle className="sun-path-marker" cx={x} cy={y} r="8" />
      </svg>
      <div className="sun-path-times">
        <span><small>Sunrise</small><strong>{formatSunTime(sunrise, timezoneOffset)}</strong></span>
        <span><small>Sunset</small><strong>{formatSunTime(sunset, timezoneOffset)}</strong></span>
      </div>
    </section>
  );
};

const WeatherSpa = () => {
  const { activeCity, updateWeather } = useWeather();
  const lastCityRef = useRef(activeCity || 'Nairobi');
  const requestIdRef = useRef(0);
  const [weather, setWeather] = useState(null);
  const [forecastRows, setForecastRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshError, setRefreshError] = useState('');
  const [forecastError, setForecastError] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [tempUnit, setTempUnit] = useState('°C');
  const [now, setNow] = useState(Date.now());
  const [isScrolled, setIsScrolled] = useState(false);

  const loadWeather = useCallback(async (cityName, { backgroundRefresh = false } = {}) => {
    const city = cityName.trim();
    if (!city) return;

    lastCityRef.current = city;
    const requestId = ++requestIdRef.current;
    if (backgroundRefresh) {
      setRefreshError('');
    } else {
      setLoading(true);
      setWeather(null);
      setForecastRows([]);
      setError('');
      setRefreshError('');
      setForecastError('');
    }

    try {
      const cityResponse = await requestWeather(`/current/${encodeURIComponent(city)}`);
      const coordinates = cityResponse.data?.location?.coordinates;
      if (!isNumber(coordinates?.lat) || !isNumber(coordinates?.lon)) {
        throw new Error('The weather service did not return coordinates for this place.');
      }

      const params = new URLSearchParams({
        lat: String(coordinates.lat),
        lon: String(coordinates.lon)
      });
      const [currentResponse, forecastResponse] = await Promise.all([
        requestWeather(`?${params}`),
        requestWeather(`/forecast?${params}`)
          .then((payload) => ({ payload }))
          .catch((forecastRequestError) => ({ error: forecastRequestError }))
      ]);

      if (!currentResponse.location?.name || !isNumber(currentResponse.temp)) {
        throw new Error('The weather service returned incomplete current conditions.');
      }
      if (requestId !== requestIdRef.current) return;

      const rows = Array.isArray(forecastResponse.payload?.data?.forecast)
        ? forecastResponse.payload.data.forecast
        : [];
      const forecastIssue = forecastResponse.error
        ? forecastResponse.error.message
        : rows.length === 0
        ? 'Forecast data is not available.'
        : '';

      setWeather(currentResponse);
      setForecastRows(rows);
      setForecastError(forecastIssue);
      setRefreshError('');
      if (!backgroundRefresh) {
        setQuery(currentResponse.location.name);
        setSearchOpen(false);
      }
    } catch (requestError) {
      if (requestId === requestIdRef.current) {
        if (backgroundRefresh) {
          setRefreshError('Weather could not be refreshed; showing the last available conditions.');
        } else {
          setError(requestError.message || 'Could not load live weather data.');
        }
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(lastCityRef.current);
  }, [loadWeather]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadWeather(lastCityRef.current, { backgroundRefresh: true });
      }
    }, WEATHER_REFRESH_INTERVAL);
    return () => clearInterval(timer);
  }, [loadWeather]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 150);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  const timezoneOffset = isNumber(weather?.timezone) ? weather.timezone : 0;
  const condition = shortCondition(weather);
  const hasWeatherCondition = Boolean(weather?.weather?.description || weather?.weather?.main);
  const conditionGroup = weather
    ? normalizeConditionGroup(weather.weather?.description || '', weather.weather?.main || '')
    : 'clear';
  const isNight = weather
    ? isNumber(weather.sunrise) && isNumber(weather.sunset)
      ? now / 1000 < weather.sunrise || now / 1000 >= weather.sunset
      : getLiveLocationDateTime(new Date(now), undefined, timezoneOffset).isNightByClock
    : false;

  useEffect(() => {
    if (!weather) return;
    updateWeather({
      city: weather.location.name,
      condition: condition || '',
      conditionGroup,
      timezoneOffset,
      isNight
    });
  }, [weather, condition, conditionGroup, timezoneOffset, isNight, updateWeather]);

  const futureForecast = useMemo(() => {
    const cutoff = Math.floor(now / 1000) - 3600;
    return forecastRows.filter((row) => isNumber(row.timestamp) && row.timestamp >= cutoff);
  }, [forecastRows, now]);

  const dailyForecast = useMemo(
    () => summarizeDailyForecast(futureForecast, now, timezoneOffset),
    [futureForecast, now, timezoneOffset]
  );
  const todayForecast = dailyForecast.find(
    (day) => day.key === localDateKey(Math.floor(now / 1000), timezoneOffset)
  );
  const nextPrecipitation = futureForecast.find((row) => isNumber(row.pop))?.pop;
  const outfitWeather = useMemo(() => ({
    temperature: weather?.temp,
    conditionGroup,
    pop: isNumber(nextPrecipitation) ? nextPrecipitation : null,
    windSpeed: isNumber(weather?.wind) ? weather.wind * 3.6 : null,
    humidity: firstNumber(weather?.humidity),
    uvIndex: firstNumber(weather?.uvi, weather?.uv_index, weather?.uvIndex),
    isNight
  }), [weather, conditionGroup, nextPrecipitation, isNight]);

  const handleSearch = (event) => {
    event.preventDefault();
    loadWeather(query);
  };

  const retryWeather = () => loadWeather(lastCityRef.current);

  return (
    <div className={`weather-spa-executive ${isNight ? 'weather-night' : 'weather-day'}`}>
      {weather && hasWeatherCondition && (
        <DynamicBackground
          isNight={isNight}
          conditionGroup={conditionGroup}
          condition={weather.weather?.description || condition}
        />
      )}
      <div className="weather-page-column">
        <header className="weather-sticky-header">
          <div className={`weather-place-pill ${isScrolled && weather ? 'is-visible' : ''}`}>
            <LuMapPin size={14} aria-hidden="true" />
            <span>{weather?.location?.name || ''}</span>
          </div>
          <div className="weather-header-actions">
            <button
              className="weather-icon-button"
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label={searchOpen ? 'Close city search' : 'Search city'}
              aria-expanded={searchOpen}
            >
              <LuSearch size={18} />
            </button>
            <Link
              to="/settings"
              className="weather-icon-button"
              aria-label="Settings"
              title="Settings"
            >
              <IoSettingsOutline size={18} />
            </Link>
            <NotificationBell city={weather?.location?.name || activeCity || ''} />
          </div>
          {searchOpen && (
            <form className="weather-search-popover" onSubmit={handleSearch}>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a city"
                aria-label="City name"
                autoFocus
              />
              <button type="submit" disabled={loading || !query.trim()}>
                {loading ? 'Loading' : 'Go'}
              </button>
            </form>
          )}
        </header>

        <main className="weather-page-content">
          {loading && !weather && (
            <div className="weather-loading" role="status">
              <span className="loading-mark" aria-hidden="true" />
              <p>Loading live weather</p>
            </div>
          )}

          {!loading && !weather && error && (
            <div className="weather-error" role="alert">
              <p>{error}</p>
              <button type="button" onClick={retryWeather}>Try again</button>
            </div>
          )}

          {weather && (
            <>
              <section className="weather-hero" aria-label="Current weather">
                <div className="weather-hero-shade" />
                <div className="weather-hero-content">
                  <div className="weather-place-heading">
                    <span>{weather.location.name}</span>
                    {weather.location.country && <small>{weather.location.country}</small>}
                  </div>

                  {isNumber(weather.temp) && (
                    <div className="weather-temperature-line">
                      <strong>{formatTemperature(weather.temp, tempUnit)}°</strong>
                      <button
                        type="button"
                        className="temperature-unit-button"
                        onClick={() => setTempUnit((unit) => (unit === '°C' ? '°F' : '°C'))}
                        aria-label={`Switch temperature unit from ${tempUnit}`}
                      >
                        {tempUnit}
                      </button>
                    </div>
                  )}

                  {condition && <p className="weather-condition-label">{condition}</p>}

                  <div className="weather-hero-facts">
                    {isNumber(weather.feels_like) && (
                      <span>Feels like {formatTemperature(weather.feels_like, tempUnit)}°</span>
                    )}
                    {isNumber(todayForecast?.high) && isNumber(todayForecast?.low) && (
                      <span className="weather-high-low">
                        <span><LuArrowUp size={14} /> {formatTemperature(todayForecast.high, tempUnit)}°</span>
                        <span><LuArrowDown size={14} /> {formatTemperature(todayForecast.low, tempUnit)}°</span>
                      </span>
                    )}
                  </div>
                </div>
              </section>

              <div className="weather-information-stack">
                {refreshError && (
                  <p className="weather-update-notice" role="status">{refreshError}</p>
                )}

                {forecastError && (
                  <p className="forecast-unavailable" role="status">
                    Forecast unavailable: {forecastError}
                  </p>
                )}

                <HourlyForecast
                  rows={futureForecast}
                  tempUnit={tempUnit}
                  timezoneOffset={timezoneOffset}
                />

                <DailyForecast days={dailyForecast} tempUnit={tempUnit} />

                <WeatherMetrics weather={weather} tempUnit={tempUnit} />

                <SunPathCard
                  sunrise={weather.sunrise}
                  sunset={weather.sunset}
                  timezoneOffset={timezoneOffset}
                  now={now}
                />

                <WhatToWearCard weather={outfitWeather} tempUnit={tempUnit} />
              </div>
            </>
          )}
        </main>
        <footer className="weather-developer-footer">
          <a className="weather-developer-badge" href="mailto:danielkamau.dev@gmail.com">
            <span className="weather-developer-initials" aria-hidden="true">DK</span>
            <span className="weather-developer-copy">
              <strong>Developed by Daniel Kamau</strong>
              <small>danielkamau.dev@gmail.com</small>
            </span>
          </a>
        </footer>
      </div>
    </div>
  );
};

export default WeatherSpa;
