import React, { createContext, useContext, useState } from 'react';

const WeatherContext = createContext(null);

export const WeatherProvider = ({ children }) => {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [weatherCondition, setWeatherCondition] = useState('Sunny');
  const [activeCity, setActiveCity] = useState('Nairobi');
  const [isNight, setIsNight] = useState(false);

  const updateWeather = (weatherData) => {
    if (!weatherData) return;
    setCurrentWeather(weatherData);
    if (weatherData.condition) {
      setWeatherCondition(weatherData.condition);
    }
    if (weatherData.city || weatherData.name || weatherData.location) {
      setActiveCity(weatherData.city || weatherData.name || weatherData.location);
    }
    if (weatherData.isDay !== undefined) {
      setIsNight(!weatherData.isDay);
    } else if (weatherData.is_day !== undefined) {
      setIsNight(weatherData.is_day === 0);
    }
  };

  return (
    <WeatherContext.Provider value={{
      currentWeather,
      weatherCondition,
      setWeatherCondition,
      activeCity,
      setActiveCity,
      isNight,
      setIsNight,
      updateWeather
    }}>
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    return {
      currentWeather: null,
      weatherCondition: 'Sunny',
      setWeatherCondition: () => {},
      activeCity: 'Nairobi',
      setActiveCity: () => {},
      isNight: false,
      setIsNight: () => {},
      updateWeather: () => {}
    };
  }
  return context;
};

export default WeatherContext;
