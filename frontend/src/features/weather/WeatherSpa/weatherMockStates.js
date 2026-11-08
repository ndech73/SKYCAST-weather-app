/**
 * Comprehensive Mock Weather Datasets for SkyCast SPA
 * Demonstrating Clear Day, Rainy Evening, Clear Night, and Thunderstorm states
 */

export const WEATHER_PRESETS = {
  CLEAR_DAY: 'CLEAR_DAY',
  RAINY_EVENING: 'RAINY_EVENING',
  NIGHT_SKY: 'NIGHT_SKY',
  THUNDERSTORM: 'THUNDERSTORM'
};

export const MOCK_WEATHER_DATA = {
  [WEATHER_PRESETS.CLEAR_DAY]: {
    id: WEATHER_PRESETS.CLEAR_DAY,
    city: 'Nairobi',
    country: 'Kenya',
    localTime: 'Sunday, 10:15 AM',
    temperature: 26,
    feelsLike: 27,
    highTemp: 29,
    lowTemp: 18,
    condition: 'Sunny & Clear',
    conditionType: 'clear_day',
    isNight: false,
    summary: 'Brilliant sunshine throughout the afternoon with gentle breezes.',
    
    // Hourly Timeline for Spline Curve (12 hours)
    hourly: [
      { time: '10 AM', temp: 24, icon: 'WiDaySunny', pop: 0 },
      { time: '11 AM', temp: 26, icon: 'WiDaySunny', pop: 0 },
      { time: '12 PM', temp: 28, icon: 'WiDaySunny', pop: 0 },
      { time: '1 PM', temp: 29, icon: 'WiDaySunny', pop: 5 },
      { time: '2 PM', temp: 29, icon: 'WiDaySunny', pop: 5 },
      { time: '3 PM', temp: 28, icon: 'WiDayCloudy', pop: 10 },
      { time: '4 PM', temp: 27, icon: 'WiDayCloudy', pop: 10 },
      { time: '5 PM', temp: 25, icon: 'WiDaySunny', pop: 5 },
      { time: '6 PM', temp: 23, icon: 'WiDaySunny', pop: 0 },
      { time: '7 PM', temp: 21, icon: 'WiNightClear', pop: 0 },
      { time: '8 PM', temp: 20, icon: 'WiNightClear', pop: 0 },
      { time: '9 PM', temp: 19, icon: 'WiNightClear', pop: 0 }
    ],

    // 7-Day Forecast
    daily: [
      { day: 'Today', condition: 'Sunny', icon: 'WiDaySunny', min: 18, max: 29, pop: 0 },
      { day: 'Mon', condition: 'Partly Cloudy', icon: 'WiDayCloudy', min: 19, max: 28, pop: 15 },
      { day: 'Tue', condition: 'Scattered Clouds', icon: 'WiCloudy', min: 18, max: 27, pop: 20 },
      { day: 'Wed', condition: 'Clear Sky', icon: 'WiDaySunny', min: 17, max: 30, pop: 5 },
      { day: 'Thu', condition: 'Sunny', icon: 'WiDaySunny', min: 18, max: 29, pop: 0 },
      { day: 'Fri', condition: 'Light Showers', icon: 'WiRain', min: 17, max: 25, pop: 45 },
      { day: 'Sat', condition: 'Sunny', icon: 'WiDaySunny', min: 18, max: 28, pop: 10 }
    ],

    // Humidity & Dew Point
    humidity: {
      percentage: 46,
      dewPoint: 13,
      status: 'Comfortable',
      description: 'The air feels crisp and comfortable with low moisture.'
    },

    // Wind Speed & Direction
    wind: {
      speed: 14,
      unit: 'km/h',
      gust: 21,
      degree: 68,
      direction: 'ENE',
      status: 'Gentle Breeze'
    },

    // UV Index
    uv: {
      index: 7.4,
      maxIndex: 11,
      category: 'High',
      advice: 'Wear UV-blocking sunglasses, hat, and apply SPF 30+ sunscreen.'
    },

    // Air Quality Index (AQI)
    aqi: {
      value: 32,
      category: 'Good',
      color: '#10b981',
      description: 'Air quality is satisfactory and poses little or no health risk.',
      pollutants: {
        pm25: { value: 7.8, unit: 'µg/m³', status: 'Good' },
        pm10: { value: 16.4, unit: 'µg/m³', status: 'Good' },
        o3: { value: 42.1, unit: 'µg/m³', status: 'Good' },
        no2: { value: 12.3, unit: 'µg/m³', status: 'Good' }
      }
    }
  },

  [WEATHER_PRESETS.RAINY_EVENING]: {
    id: WEATHER_PRESETS.RAINY_EVENING,
    city: 'London',
    country: 'United Kingdom',
    localTime: 'Sunday, 6:45 PM',
    temperature: 14,
    feelsLike: 12,
    highTemp: 16,
    lowTemp: 11,
    condition: 'Steady Rainfall',
    conditionType: 'rainy',
    isNight: true,
    summary: 'Overcast skies with consistent rain showers through the evening.',

    hourly: [
      { time: '6 PM', temp: 15, icon: 'WiRain', pop: 85 },
      { time: '7 PM', temp: 14, icon: 'WiRain', pop: 90 },
      { time: '8 PM', temp: 14, icon: 'WiRain', pop: 85 },
      { time: '9 PM', temp: 13, icon: 'WiRain', pop: 70 },
      { time: '10 PM', temp: 13, icon: 'WiRain', pop: 60 },
      { time: '11 PM', temp: 12, icon: 'WiDayCloudy', pop: 40 },
      { time: '12 AM', temp: 12, icon: 'WiCloudy', pop: 25 },
      { time: '1 AM', temp: 11, icon: 'WiCloudy', pop: 20 },
      { time: '2 AM', temp: 11, icon: 'WiCloudy', pop: 15 },
      { time: '3 AM', temp: 11, icon: 'WiCloudy', pop: 10 },
      { time: '4 AM', temp: 11, icon: 'WiCloudy', pop: 10 },
      { time: '5 AM', temp: 12, icon: 'WiCloudy', pop: 15 }
    ],

    daily: [
      { day: 'Today', condition: 'Heavy Rain', icon: 'WiRain', min: 11, max: 16, pop: 90 },
      { day: 'Mon', condition: 'Drizzle', icon: 'WiRain', min: 10, max: 15, pop: 70 },
      { day: 'Tue', condition: 'Overcast', icon: 'WiCloudy', min: 9, max: 14, pop: 30 },
      { day: 'Wed', condition: 'Showers', icon: 'WiRain', min: 11, max: 17, pop: 60 },
      { day: 'Thu', condition: 'Partly Cloudy', icon: 'WiDayCloudy', min: 12, max: 18, pop: 20 },
      { day: 'Fri', condition: 'Rain', icon: 'WiRain', min: 11, max: 16, pop: 80 },
      { day: 'Sat', condition: 'Scattered Clouds', icon: 'WiDayCloudy', min: 10, max: 17, pop: 25 }
    ],

    humidity: {
      percentage: 89,
      dewPoint: 12,
      status: 'Very High',
      description: 'High relative humidity with saturated atmospheric moisture.'
    },

    wind: {
      speed: 26,
      unit: 'km/h',
      gust: 38,
      degree: 225,
      direction: 'SW',
      status: 'Moderate Breeze'
    },

    uv: {
      index: 1.1,
      maxIndex: 11,
      category: 'Low',
      advice: 'Minimal sun hazard. No protection required at night.'
    },

    aqi: {
      value: 24,
      category: 'Good',
      color: '#10b981',
      description: 'Rainfall has washed airborne particulates, air is exceptionally fresh.',
      pollutants: {
        pm25: { value: 5.2, unit: 'µg/m³', status: 'Good' },
        pm10: { value: 11.0, unit: 'µg/m³', status: 'Good' },
        o3: { value: 28.4, unit: 'µg/m³', status: 'Good' },
        no2: { value: 18.2, unit: 'µg/m³', status: 'Good' }
      }
    }
  },

  [WEATHER_PRESETS.NIGHT_SKY]: {
    id: WEATHER_PRESETS.NIGHT_SKY,
    city: 'Tokyo',
    country: 'Japan',
    localTime: 'Monday, 11:30 PM',
    temperature: 19,
    feelsLike: 19,
    highTemp: 24,
    lowTemp: 16,
    condition: 'Clear Night',
    conditionType: 'night',
    isNight: true,
    summary: 'Starlit night skies with calm conditions and excellent visibility.',

    hourly: [
      { time: '11 PM', temp: 19, icon: 'WiNightClear', pop: 0 },
      { time: '12 AM', temp: 18, icon: 'WiNightClear', pop: 0 },
      { time: '1 AM', temp: 18, icon: 'WiNightClear', pop: 0 },
      { time: '2 AM', temp: 17, icon: 'WiNightClear', pop: 0 },
      { time: '3 AM', temp: 17, icon: 'WiNightClear', pop: 0 },
      { time: '4 AM', temp: 16, icon: 'WiNightClear', pop: 0 },
      { time: '5 AM', temp: 16, icon: 'WiNightClear', pop: 0 },
      { time: '6 AM', temp: 17, icon: 'WiDaySunny', pop: 0 },
      { time: '7 AM', temp: 19, icon: 'WiDaySunny', pop: 0 },
      { time: '8 AM', temp: 21, icon: 'WiDaySunny', pop: 0 },
      { time: '9 AM', temp: 23, icon: 'WiDaySunny', pop: 0 },
      { time: '10 AM', temp: 24, icon: 'WiDaySunny', pop: 0 }
    ],

    daily: [
      { day: 'Tonight', condition: 'Clear', icon: 'WiNightClear', min: 16, max: 24, pop: 0 },
      { day: 'Tue', condition: 'Sunny', icon: 'WiDaySunny', min: 17, max: 25, pop: 0 },
      { day: 'Wed', condition: 'Clear', icon: 'WiDaySunny', min: 18, max: 26, pop: 5 },
      { day: 'Thu', condition: 'Partly Cloudy', icon: 'WiDayCloudy', min: 19, max: 25, pop: 15 },
      { day: 'Fri', condition: 'Clear', icon: 'WiDaySunny', min: 17, max: 24, pop: 0 },
      { day: 'Sat', condition: 'Sunny', icon: 'WiDaySunny', min: 18, max: 26, pop: 5 },
      { day: 'Sun', condition: 'Mild Clouds', icon: 'WiDayCloudy', min: 17, max: 23, pop: 10 }
    ],

    humidity: {
      percentage: 62,
      dewPoint: 11,
      status: 'Comfortable',
      description: 'Pleasant humidity levels, cool night breeze.'
    },

    wind: {
      speed: 8,
      unit: 'km/h',
      gust: 14,
      degree: 315,
      direction: 'NW',
      status: 'Light Air'
    },

    uv: {
      index: 0.0,
      maxIndex: 11,
      category: 'None',
      advice: 'No UV exposure at night. Enjoy the stargazing conditions.'
    },

    aqi: {
      value: 41,
      category: 'Good',
      color: '#10b981',
      description: 'Air quality is satisfactory for nighttime outdoor activities.',
      pollutants: {
        pm25: { value: 10.2, unit: 'µg/m³', status: 'Good' },
        pm10: { value: 19.5, unit: 'µg/m³', status: 'Good' },
        o3: { value: 34.0, unit: 'µg/m³', status: 'Good' },
        no2: { value: 24.1, unit: 'µg/m³', status: 'Moderate' }
      }
    }
  },

  [WEATHER_PRESETS.THUNDERSTORM]: {
    id: WEATHER_PRESETS.THUNDERSTORM,
    city: 'Miami',
    country: 'United States',
    localTime: 'Sunday, 4:20 PM',
    temperature: 23,
    feelsLike: 26,
    highTemp: 25,
    lowTemp: 20,
    condition: 'Thunderstorm & Lightning',
    conditionType: 'thunderstorm',
    isNight: false,
    summary: 'Active atmospheric cells with frequent lightning and localized heavy downpours.',

    hourly: [
      { time: '4 PM', temp: 23, icon: 'WiThunderstorm', pop: 95 },
      { time: '5 PM', temp: 22, icon: 'WiThunderstorm', pop: 95 },
      { time: '6 PM', temp: 21, icon: 'WiThunderstorm', pop: 85 },
      { time: '7 PM', temp: 21, icon: 'WiRain', pop: 75 },
      { time: '8 PM', temp: 20, icon: 'WiRain', pop: 60 },
      { time: '9 PM', temp: 20, icon: 'WiCloudy', pop: 40 },
      { time: '10 PM', temp: 20, icon: 'WiCloudy', pop: 30 },
      { time: '11 PM', temp: 19, icon: 'WiNightClear', pop: 15 },
      { time: '12 AM', temp: 19, icon: 'WiNightClear', pop: 10 },
      { time: '1 AM', temp: 19, icon: 'WiNightClear', pop: 5 },
      { time: '2 AM', temp: 18, icon: 'WiNightClear', pop: 0 },
      { time: '3 AM', temp: 18, icon: 'WiNightClear', pop: 0 }
    ],

    daily: [
      { day: 'Today', condition: 'Thunderstorm', icon: 'WiThunderstorm', min: 20, max: 25, pop: 95 },
      { day: 'Mon', condition: 'Scattered Storms', icon: 'WiThunderstorm', min: 21, max: 27, pop: 70 },
      { day: 'Tue', condition: 'Showers', icon: 'WiRain', min: 22, max: 28, pop: 50 },
      { day: 'Wed', condition: 'Partly Cloudy', icon: 'WiDayCloudy', min: 22, max: 29, pop: 30 },
      { day: 'Thu', condition: 'Sunny', icon: 'WiDaySunny', min: 23, max: 31, pop: 10 },
      { day: 'Fri', condition: 'Sunny', icon: 'WiDaySunny', min: 23, max: 31, pop: 15 },
      { day: 'Sat', condition: 'PM Storm', icon: 'WiThunderstorm', min: 22, max: 29, pop: 65 }
    ],

    humidity: {
      percentage: 95,
      dewPoint: 22,
      status: 'Oppressive',
      description: 'Extremely high moisture preceding and during heavy storm precipitation.'
    },

    wind: {
      speed: 46,
      unit: 'km/h',
      gust: 68,
      degree: 280,
      direction: 'W',
      status: 'Strong Gale'
    },

    uv: {
      index: 2.1,
      maxIndex: 11,
      category: 'Low',
      advice: 'Stay indoors away from windows during active lightning.'
    },

    aqi: {
      value: 58,
      category: 'Moderate',
      color: '#f59e0b',
      description: 'Air quality is acceptable; strong gust winds kicking up local debris.',
      pollutants: {
        pm25: { value: 16.4, unit: 'µg/m³', status: 'Moderate' },
        pm10: { value: 42.1, unit: 'µg/m³', status: 'Moderate' },
        o3: { value: 22.0, unit: 'µg/m³', status: 'Good' },
        no2: { value: 19.5, unit: 'µg/m³', status: 'Good' }
      }
    }
  }
};
