import { getLiveLocationDateTime } from '../../../utils/dateTime.js';

/**
 * Executive Mock Weather Data & 24-Hour Hourly Progression
 * High-precision telemetry for Day/Clear and Night/Storm states
 */

export const WEATHER_MODES = {
  DAY_CLEAR: 'DAY_CLEAR',
  NIGHT_STORM: 'NIGHT_STORM'
};

const nairobiNow = getLiveLocationDateTime(new Date(), 'Africa/Nairobi');
const miamiNow = getLiveLocationDateTime(new Date(), 'America/New_York');

export const MOCK_WEATHER_DATA = {
  [WEATHER_MODES.DAY_CLEAR]: {
    id: WEATHER_MODES.DAY_CLEAR,
    city: 'Nairobi',
    country: 'Kenya',
    timeZone: 'Africa/Nairobi',
    weekday: nairobiNow.weekday,
    dateStr: nairobiNow.dateStr,
    localTime: nairobiNow.localTime,
    isNight: false,
    temperature: 25,
    feelsLike: 26,
    highTemp: 28,
    lowTemp: 17,
    condition: 'Sunny & Clear',
    conditionGroup: 'clear', // 'clear' | 'rain' | 'storm'
    summary: 'Warm sunshine throughout the afternoon with gentle breezes.',

    // 24-Hour Progression for SVG Bézier Spline Chart
    hourly24: [
      { time: 'Now', hour: 11, temp: 25, pop: 0, condition: 'Sunny' },
      { time: '12 PM', hour: 12, temp: 26, pop: 0, condition: 'Sunny' },
      { time: '1 PM', hour: 13, temp: 27, pop: 5, condition: 'Sunny' },
      { time: '2 PM', hour: 14, temp: 28, pop: 5, condition: 'Sunny' },
      { time: '3 PM', hour: 15, temp: 28, pop: 10, condition: 'Partly Cloudy' },
      { time: '4 PM', hour: 16, temp: 27, pop: 10, condition: 'Partly Cloudy' },
      { time: '5 PM', hour: 17, temp: 26, pop: 5, condition: 'Sunny' },
      { time: '6 PM', hour: 18, temp: 24, pop: 0, condition: 'Golden Sunset' },
      { time: '7 PM', hour: 19, temp: 22, pop: 0, condition: 'Clear Sky' },
      { time: '8 PM', hour: 20, temp: 21, pop: 0, condition: 'Clear Night' },
      { time: '9 PM', hour: 21, temp: 20, pop: 0, condition: 'Clear Night' },
      { time: '10 PM', hour: 22, temp: 19, pop: 0, condition: 'Clear Night' },
      { time: '11 PM', hour: 23, temp: 18, pop: 0, condition: 'Clear Night' },
      { time: '12 AM', hour: 0, temp: 18, pop: 0, condition: 'Clear Night' },
      { time: '1 AM', hour: 1, temp: 17, pop: 0, condition: 'Clear Night' },
      { time: '2 AM', hour: 2, temp: 17, pop: 0, condition: 'Clear Night' },
      { time: '3 AM', hour: 3, temp: 17, pop: 0, condition: 'Clear Night' },
      { time: '4 AM', hour: 4, temp: 17, pop: 5, condition: 'Clear Night' },
      { time: '5 AM', hour: 5, temp: 18, pop: 5, condition: 'Dawn' },
      { time: '6 AM', hour: 6, temp: 19, pop: 0, condition: 'Sunrise' },
      { time: '7 AM', hour: 7, temp: 21, pop: 0, condition: 'Sunny' },
      { time: '8 AM', hour: 8, temp: 22, pop: 0, condition: 'Sunny' },
      { time: '9 AM', hour: 9, temp: 24, pop: 0, condition: 'Sunny' },
      { time: '10 AM', hour: 10, temp: 25, pop: 0, condition: 'Sunny' }
    ],

    // Unified Telemetry
    telemetry: {
      moon: {
        phaseName: 'Waxing Gibbous',
        illumination: 78,
        fraction: 0.78,
        moonrise: '02:40 PM',
        moonset: '03:15 AM'
      },
      pressure: {
        valueHpa: 1014,
        valueInHg: 29.94,
        trend: 'Rising',
        delta: '+1.4 hPa',
        status: 'Stable Barometric High'
      },
      visibility: {
        distanceKm: 10,
        distanceMiles: 6.2,
        clarity: '10 km - High Visibility',
        score: 98
      },
      dewPoint: {
        valueC: 13,
        valueF: 55,
        rating: 'Comfortable',
        description: 'Crisp, pleasant moisture level'
      }
    },

    // Unified Lifestyle
    lifestyle: {
      whatToWear: {
        headline: 'Light cotton tee & UV polarized sunglasses recommended',
        advice: 'Warm balmy temperatures with 0% rain probability. Light layers and sun protection are ideal for outdoor comfort.',
        tags: ['25°C Warmth', '0% Precip', '12 km/h Breeze'],
        items: [
          { category: 'Top', label: 'Breathable Cotton Tee', icon: 'LuShirt' },
          { category: 'Eyewear', label: 'UV400 Sunglasses', icon: 'LuGlasses' },
          { category: 'Outerwear', label: 'No jacket needed', icon: 'LuSun' },
          { category: 'Footwear', label: 'Everyday Sneakers', icon: 'LuFootprints' }
        ]
      },
      activities: [
        { id: 'running', name: 'Running & Cardio', status: 'Ideal', score: 95, note: 'Optimal thermal comfort and gentle 12 km/h breeze.' },
        { id: 'cycling', name: 'Road Cycling', status: 'Optimal', score: 92, note: 'Dry asphalt traction with unrestricted visibility.' },
        { id: 'stargazing', name: 'Night Stargazing', status: 'Optimal', score: 90, note: 'Minimal evening cloud cover anticipated.' }
      ]
    }
  },

  [WEATHER_MODES.NIGHT_STORM]: {
    id: WEATHER_MODES.NIGHT_STORM,
    city: 'Miami',
    country: 'United States',
    timeZone: 'America/New_York',
    weekday: miamiNow.weekday,
    dateStr: miamiNow.dateStr,
    localTime: miamiNow.localTime,
    isNight: true,
    temperature: 21,
    feelsLike: 23,
    highTemp: 24,
    lowTemp: 18,
    condition: 'Thunderstorm',
    conditionGroup: 'storm',
    summary: 'Squall lines moving eastward with active lightning and heavy rainfall.',

    // 24-Hour Progression with Storm Curve & Rain Probabilities
    hourly24: [
      { time: 'Now', hour: 22, temp: 21, pop: 85, condition: 'Thunderstorm' },
      { time: '11 PM', hour: 23, temp: 20, pop: 90, condition: 'Heavy Rain' },
      { time: '12 AM', hour: 0, temp: 20, pop: 80, condition: 'Thunderstorm' },
      { time: '1 AM', hour: 1, temp: 19, pop: 70, condition: 'Rain' },
      { time: '2 AM', hour: 2, temp: 19, pop: 60, condition: 'Showers' },
      { time: '3 AM', hour: 3, temp: 18, pop: 45, condition: 'Light Rain' },
      { time: '4 AM', hour: 4, temp: 18, pop: 35, condition: 'Scattered Showers' },
      { time: '5 AM', hour: 5, temp: 18, pop: 25, condition: 'Overcast' },
      { time: '6 AM', hour: 6, temp: 19, pop: 20, condition: 'Cloudy' },
      { time: '7 AM', hour: 7, temp: 20, pop: 15, condition: 'Overcast' },
      { time: '8 AM', hour: 8, temp: 21, pop: 10, condition: 'Partly Cloudy' },
      { time: '9 AM', hour: 9, temp: 22, pop: 10, condition: 'Partly Cloudy' },
      { time: '10 AM', hour: 10, temp: 23, pop: 15, condition: 'Cloudy' },
      { time: '11 AM', hour: 11, temp: 24, pop: 25, condition: 'Passing Showers' },
      { time: '12 PM', hour: 12, temp: 24, pop: 30, condition: 'Passing Showers' },
      { time: '1 PM', hour: 13, temp: 24, pop: 35, condition: 'Scattered Showers' },
      { time: '2 PM', hour: 14, temp: 23, pop: 40, condition: 'Rain' },
      { time: '3 PM', hour: 15, temp: 23, pop: 35, condition: 'Cloudy' },
      { time: '4 PM', hour: 16, temp: 22, pop: 20, condition: 'Partly Cloudy' },
      { time: '5 PM', hour: 17, temp: 22, pop: 15, condition: 'Partly Cloudy' },
      { time: '6 PM', hour: 18, temp: 21, pop: 10, condition: 'Dusk' },
      { time: '7 PM', hour: 19, temp: 21, pop: 10, condition: 'Cloudy Night' },
      { time: '8 PM', hour: 20, temp: 20, pop: 15, condition: 'Cloudy Night' },
      { time: '9 PM', hour: 21, temp: 20, pop: 20, condition: 'Scattered Rain' }
    ],

    telemetry: {
      moon: {
        phaseName: 'Waning Gibbous',
        illumination: 86,
        fraction: 0.86,
        moonrise: '08:15 PM',
        moonset: '09:05 AM'
      },
      pressure: {
        valueHpa: 1002,
        valueInHg: 29.59,
        trend: 'Falling',
        delta: '-3.8 hPa',
        status: 'Low Pressure Storm Trough'
      },
      visibility: {
        distanceKm: 4.5,
        distanceMiles: 2.8,
        clarity: '4.5 km - Rain Sheets',
        score: 45
      },
      dewPoint: {
        valueC: 20,
        valueF: 68,
        rating: 'Muggy',
        description: 'Saturated air with heavy rain squalls'
      }
    },

    lifestyle: {
      whatToWear: {
        headline: 'Layered wool, waterproof storm shell & umbrella required',
        advice: 'High precipitation probability (85%) and 42 km/h storm gusts. Keep waterproof footwear and windproof outerwear on hand.',
        tags: ['21°C Humid', '85% Rain Risk', '42 km/h Gusts'],
        items: [
          { category: 'Outerwear', label: 'Waterproof Windbreaker', icon: 'LuWind' },
          { category: 'Gear', label: 'Storm Umbrella', icon: 'LuUmbrella' },
          { category: 'Footwear', label: 'Treaded Rain Boots', icon: 'LuFootprints' },
          { category: 'Mid-Layer', label: 'Light Knit Hoodie', icon: 'LuShirt' }
        ]
      },
      activities: [
        { id: 'running', name: 'Running & Cardio', status: 'Hazardous', score: 15, note: 'Lightning strike hazard and slippery road hazards.' },
        { id: 'cycling', name: 'Road Cycling', status: 'Avoid', score: 10, note: 'Severe crosswinds and standing water on road lanes.' },
        { id: 'stargazing', name: 'Night Stargazing', status: 'Poor', score: 10, note: 'Dense overcast rain clouds blocking all celestial bodies.' }
      ]
    }
  }
};
