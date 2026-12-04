import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  getLiveLocationDateTime,
  normalizeConditionGroup,
  resolveCityTimeZone
} from '../utils/dateTime.js';

const WeatherContext = createContext(null);
const LAST_WEATHER_STORAGE_KEY = 'skycast_last_weather';

const readInitialWeatherState = () => {
  const fallbackClock = getLiveLocationDateTime(new Date());
  try {
    const raw = localStorage.getItem(LAST_WEATHER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const timeZone = parsed.timeZone || resolveCityTimeZone(parsed.city);
      const clock = getLiveLocationDateTime(new Date(), timeZone);
      const condition = parsed.condition || (clock.isNightByClock ? 'Clear Night' : 'Sunny & Clear');
      return {
        city: parsed.city || 'Nairobi',
        condition,
        conditionGroup: normalizeConditionGroup(condition, parsed.conditionGroup),
        timeZone: timeZone || 'Africa/Nairobi',
        isNight: typeof parsed.isNight === 'boolean' ? parsed.isNight : clock.isNightByClock
      };
    }
  } catch {
    // Ignore malformed storage entries
  }

  return {
    city: 'Nairobi',
    condition: fallbackClock.isNightByClock ? 'Clear Night' : 'Sunny & Clear',
    conditionGroup: 'clear',
    timeZone: resolveCityTimeZone('Nairobi') || undefined,
    isNight: fallbackClock.isNightByClock
  };
};

export const WeatherProvider = ({ children }) => {
  const initial = readInitialWeatherState();
  const [currentWeather, setCurrentWeather] = useState(null);
  const [weatherCondition, setWeatherCondition] = useState(initial.condition);
  const [conditionGroup, setConditionGroup] = useState(initial.conditionGroup);
  const [activeCity, setActiveCity] = useState(initial.city);
  const [timeZone, setTimeZone] = useState(initial.timeZone);
  const [isNight, setIsNight] = useState(initial.isNight);

  // Day = light look, night = dark look
  useEffect(() => {
    const look = isNight ? 'dark' : 'light';
    const root = document.documentElement;
    root.dataset.theme = look;
    root.classList.remove('light', 'dark');
    root.classList.add(look);
  }, [isNight]);

  // Refresh time-of-day automatically on mount/focus if no explicit weather override is active
  useEffect(() => {
    const syncClockOnFocus = () => {
      if (!currentWeather) {
        const clock = getLiveLocationDateTime(new Date(), timeZone);
        setIsNight((prev) => {
          try {
            const raw = localStorage.getItem(LAST_WEATHER_STORAGE_KEY);
            if (!raw) return clock.isNightByClock;
          } catch {
            return clock.isNightByClock;
          }
          return prev;
        });
      }
    };

    window.addEventListener('focus', syncClockOnFocus);
    return () => window.removeEventListener('focus', syncClockOnFocus);
  }, [currentWeather, timeZone]);

  const updateWeather = useCallback((weatherData) => {
    if (!weatherData) return;
    setCurrentWeather(weatherData);

    const nextCondition = weatherData.condition || 'Sunny & Clear';
    const nextGroup = normalizeConditionGroup(nextCondition, weatherData.conditionGroup);
    const nextCity = weatherData.city || weatherData.name || weatherData.location || 'Nairobi';
    const nextTimeZone = weatherData.timeZone || resolveCityTimeZone(nextCity);

    let nextIsNight = isNight;
    if (typeof weatherData.isNight === 'boolean') {
      nextIsNight = weatherData.isNight;
    } else if (weatherData.isDay !== undefined) {
      nextIsNight = !weatherData.isDay;
    } else if (weatherData.is_day !== undefined) {
      nextIsNight = weatherData.is_day === 0;
    } else {
      nextIsNight = getLiveLocationDateTime(new Date(), nextTimeZone, weatherData.timezoneOffset).isNightByClock;
    }

    setWeatherCondition(nextCondition);
    setConditionGroup(nextGroup);
    setActiveCity(nextCity);
    setTimeZone(nextTimeZone);
    setIsNight(nextIsNight);

    try {
      localStorage.setItem(
        LAST_WEATHER_STORAGE_KEY,
        JSON.stringify({
          city: nextCity,
          condition: nextCondition,
          conditionGroup: nextGroup,
          timeZone: nextTimeZone,
          isNight: nextIsNight
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [isNight]);

  return (
    <WeatherContext.Provider
      value={{
        currentWeather,
        weatherCondition,
        conditionGroup,
        setWeatherCondition,
        setConditionGroup,
        activeCity,
        setActiveCity,
        timeZone,
        setTimeZone,
        isNight,
        setIsNight,
        updateWeather
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    const fallbackClock = getLiveLocationDateTime(new Date());
    return {
      currentWeather: null,
      weatherCondition: 'Sunny & Clear',
      conditionGroup: 'clear',
      setWeatherCondition: () => {},
      setConditionGroup: () => {},
      activeCity: 'Nairobi',
      setActiveCity: () => {},
      timeZone: undefined,
      setTimeZone: () => {},
      isNight: fallbackClock.isNightByClock,
      setIsNight: () => {},
      updateWeather: () => {}
    };
  }
  return context;
};

export default WeatherContext;
