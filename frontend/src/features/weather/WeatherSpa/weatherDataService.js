import { getLiveLocationDateTime } from '../../../utils/dateTime.js';

/**
 * Weather Data Service & Lifestyle Insight Engine
 * Generates realistic day/night atmospheric states, solar & lunar data,
 * and dynamically calculates "What to Wear" and "Outdoor Activities" metrics.
 */

export const SOLAR_PRESETS = {
  DAY_CLEAR: 'DAY_CLEAR',
  DAY_RAIN: 'DAY_RAIN',
  NIGHT_CLEAR: 'NIGHT_CLEAR',
  NIGHT_STORM: 'NIGHT_STORM'
};

const nairobiClock = getLiveLocationDateTime(new Date(), 'Africa/Nairobi');
const londonClock = getLiveLocationDateTime(new Date(), 'Europe/London');
const tokyoClock = getLiveLocationDateTime(new Date(), 'Asia/Tokyo');
const miamiClock = getLiveLocationDateTime(new Date(), 'America/New_York');

export const MOCK_SOLAR_WEATHER = {
  [SOLAR_PRESETS.DAY_CLEAR]: {
    id: SOLAR_PRESETS.DAY_CLEAR,
    city: 'Nairobi',
    country: 'Kenya',
    region: 'Nairobi County',
    timeZone: 'Africa/Nairobi',
    localTime: nairobiClock.localTime,
    weekday: nairobiClock.weekday,
    dateStr: nairobiClock.dateStr,
    isNight: false,
    temperature: 25,
    feelsLike: 26,
    highTemp: 28,
    lowTemp: 17,
    condition: 'Sunny & Clear',
    conditionGroup: 'clear', // 'clear', 'rain', 'storm'
    pop: 0, // Probability of Precipitation
    windSpeed: 12, // km/h
    windDirection: 'ESE',
    humidity: 48, // %
    uvIndex: 7.2,

    // Astronomical & Solar Times
    solar: {
      sunrise: '06:14 AM',
      sunset: '06:32 PM',
      solarNoon: '12:23 PM',
      dayLength: '12h 18m',
      status: 'Daytime'
    },

    // Moon Phase Data
    moon: {
      phaseName: 'Waxing Crescent',
      illumination: 34, // %
      ageDays: 4.2,
      moonrise: '08:42 AM',
      moonset: '09:15 PM',
      phaseSvgFraction: 0.34
    },

    // Atmospheric Pressure
    pressure: {
      valueHpa: 1014,
      valueInHg: 29.94,
      trend: 'Rising', // 'Rising', 'Falling', 'Steady'
      trendDelta: '+1.4 hPa/3h',
      status: 'Stable High Pressure'
    },

    // Visibility
    visibility: {
      distanceKm: 10.0,
      distanceMiles: 6.2,
      status: 'Crystal Clear',
      clarityScore: 98 // %
    },

    // Dew Point
    dewPoint: {
      valueC: 13,
      valueF: 55,
      comfortRating: 'Comfortable', // 'Dry', 'Comfortable', 'Muggy', 'Oppressive'
      comfortScalePct: 35,
      description: 'Pleasant, dry air with low relative moisture.'
    }
  },

  [SOLAR_PRESETS.DAY_RAIN]: {
    id: SOLAR_PRESETS.DAY_RAIN,
    city: 'London',
    country: 'United Kingdom',
    region: 'Greater London',
    timeZone: 'Europe/London',
    localTime: londonClock.localTime,
    weekday: londonClock.weekday,
    dateStr: londonClock.dateStr,
    isNight: false,
    temperature: 14,
    feelsLike: 12,
    highTemp: 16,
    lowTemp: 10,
    condition: 'Scattered Showers',
    conditionGroup: 'rain',
    pop: 75,
    windSpeed: 24,
    windDirection: 'SW',
    humidity: 86,
    uvIndex: 2.1,

    solar: {
      sunrise: '07:05 AM',
      sunset: '04:22 PM',
      solarNoon: '11:44 AM',
      dayLength: '9h 17m',
      status: 'Daytime'
    },

    moon: {
      phaseName: 'First Quarter',
      illumination: 50,
      ageDays: 7.4,
      moonrise: '12:15 PM',
      moonset: '11:30 PM',
      phaseSvgFraction: 0.50
    },

    pressure: {
      valueHpa: 1006,
      valueInHg: 29.71,
      trend: 'Falling',
      trendDelta: '-2.1 hPa/3h',
      status: 'Low Pressure Trough'
    },

    visibility: {
      distanceKm: 6.5,
      distanceMiles: 4.0,
      status: 'Moderate Haze',
      clarityScore: 65
    },

    dewPoint: {
      valueC: 12,
      valueF: 54,
      comfortRating: 'Muggy',
      comfortScalePct: 62,
      description: 'High relative humidity with cool damp precipitation.'
    }
  },

  [SOLAR_PRESETS.NIGHT_CLEAR]: {
    id: SOLAR_PRESETS.NIGHT_CLEAR,
    city: 'Tokyo',
    country: 'Japan',
    region: 'Kanto',
    timeZone: 'Asia/Tokyo',
    localTime: tokyoClock.localTime,
    weekday: tokyoClock.weekday,
    dateStr: tokyoClock.dateStr,
    isNight: true,
    temperature: 17,
    feelsLike: 17,
    highTemp: 22,
    lowTemp: 14,
    condition: 'Clear Night',
    conditionGroup: 'clear',
    pop: 5,
    windSpeed: 9,
    windDirection: 'NNW',
    humidity: 58,
    uvIndex: 0,

    solar: {
      sunrise: '06:10 AM',
      sunset: '04:40 PM',
      solarNoon: '11:25 AM',
      dayLength: '10h 30m',
      status: 'Nighttime'
    },

    moon: {
      phaseName: 'Waxing Gibbous',
      illumination: 78,
      ageDays: 10.5,
      moonrise: '02:45 PM',
      moonset: '03:10 AM',
      phaseSvgFraction: 0.78
    },

    pressure: {
      valueHpa: 1019,
      valueInHg: 30.09,
      trend: 'Steady',
      trendDelta: '+0.2 hPa/3h',
      status: 'Strong High Pressure Ridge'
    },

    visibility: {
      distanceKm: 12.0,
      distanceMiles: 7.5,
      status: 'Crystal Clear',
      clarityScore: 99
    },

    dewPoint: {
      valueC: 9,
      valueF: 48,
      comfortRating: 'Comfortable',
      comfortScalePct: 25,
      description: 'Crisp evening air with excellent thermal balance.'
    }
  },

  [SOLAR_PRESETS.NIGHT_STORM]: {
    id: SOLAR_PRESETS.NIGHT_STORM,
    city: 'Miami',
    country: 'United States',
    region: 'Florida',
    timeZone: 'America/New_York',
    localTime: miamiClock.localTime,
    weekday: miamiClock.weekday,
    dateStr: miamiClock.dateStr,
    isNight: true,
    temperature: 24,
    feelsLike: 27,
    highTemp: 27,
    lowTemp: 21,
    condition: 'Heavy Thunderstorm',
    conditionGroup: 'storm',
    pop: 90,
    windSpeed: 42,
    windDirection: 'ESE',
    humidity: 94,
    uvIndex: 0,

    solar: {
      sunrise: '06:35 AM',
      sunset: '05:35 PM',
      solarNoon: '12:05 PM',
      dayLength: '11h 00m',
      status: 'Nighttime'
    },

    moon: {
      phaseName: 'Waning Gibbous',
      illumination: 88,
      ageDays: 16.8,
      moonrise: '08:20 PM',
      moonset: '08:50 AM',
      phaseSvgFraction: 0.88
    },

    pressure: {
      valueHpa: 998,
      valueInHg: 29.47,
      trend: 'Falling',
      trendDelta: '-4.6 hPa/3h',
      status: 'Severe Storm Front'
    },

    visibility: {
      distanceKm: 3.2,
      distanceMiles: 2.0,
      status: 'Dense Rain Sheets',
      clarityScore: 32
    },

    dewPoint: {
      valueC: 23,
      valueF: 73,
      comfortRating: 'Oppressive',
      comfortScalePct: 92,
      description: 'High moisture saturation with persistent heavy downpours.'
    }
  }
};

/**
 * Calculates dynamic outfit recommendations based on temperature,
 * rain probability, wind speed, and UV index.
 */
export const getOutfitRecommendations = (weather, tempUnit = '°C') => {
  const tempC = weather.temperature;
  const temperature = tempUnit === '°F' ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
  const unitLabel = tempUnit === '°F' ? '°F' : '°C';
  const hasRainChance = Number.isFinite(weather.pop);
  const rainContext = hasRainChance
    ? `Rain chance is ${Math.round(weather.pop)}%.`
    : 'Rain is present in the current conditions.';
  const isRainy = weather.conditionGroup === 'rain'
    || weather.conditionGroup === 'storm'
    || (hasRainChance && weather.pop >= 40);
  const isCold = tempC < 13;
  const isChilly = tempC >= 13 && tempC < 19;
  const isWarm = tempC >= 19 && tempC < 26;
  const isHot = tempC >= 26;
  const isWindy = Number.isFinite(weather.windSpeed) && weather.windSpeed >= 25;
  const highUv = Number.isFinite(weather.uvIndex) && weather.uvIndex >= 6 && !weather.isNight;

  let headline = '';
  let rationale = '';
  const items = [];

  // 1. Top Layer
  if (isCold) {
    items.push({
      category: 'Top',
      label: 'Thermal Knit Sweater',
      detail: 'Wool or fleece layer',
      icon: 'LuShirt'
    });
  } else if (isChilly) {
    items.push({
      category: 'Top',
      label: 'Long-Sleeve Henley',
      detail: 'Lightweight cotton blend',
      icon: 'LuShirt'
    });
  } else if (isWarm) {
    items.push({
      category: 'Top',
      label: 'Breathable Cotton Tee',
      detail: 'Relaxed airy fit',
      icon: 'LuShirt'
    });
  } else {
    items.push({
      category: 'Top',
      label: 'Ultra-Light Linen Shirt',
      detail: 'Moisture-wicking fabric',
      icon: 'LuShirt'
    });
  }

  // 2. Outerwear / Jacket
  if (isRainy && isWindy) {
    items.push({
      category: 'Outerwear',
      label: 'Heavy Waterproof Windbreaker',
      detail: 'Taped seams & storm hood',
      icon: 'LuWind'
    });
  } else if (isRainy) {
    items.push({
      category: 'Outerwear',
      label: 'Water-Resistant Trench Coat',
      detail: 'Light rain repellent shell',
      icon: 'LuUmbrella'
    });
  } else if (isCold || (isChilly && isWindy)) {
    items.push({
      category: 'Outerwear',
      label: 'Insulated Bomber or Parka',
      detail: 'Wind-blocking outer layer',
      icon: 'LuShirt'
    });
  } else if (isChilly) {
    items.push({
      category: 'Outerwear',
      label: 'Light Denim / Zip Cardigan',
      detail: 'Easy to remove if warmer',
      icon: 'LuShirt'
    });
  } else {
    items.push({
      category: 'Outerwear',
      label: 'No Jacket Required',
      detail: 'Comfortable bare-arm climate',
      icon: 'LuSun'
    });
  }

  // 3. Accessories / Gear
  if (isRainy) {
    items.push({
      category: 'Weather Gear',
      label: 'Compact Storm Umbrella',
      detail: hasRainChance ? `${Math.round(weather.pop)}% precipitation chance` : 'Rain in current conditions',
      icon: 'LuUmbrella'
    });
  } else if (highUv) {
    items.push({
      category: 'Eyewear',
      label: 'UV400 Polarized Sunglasses',
      detail: `UV Index is high (${weather.uvIndex})`,
      icon: 'LuGlasses'
    });
  } else if (isCold) {
    items.push({
      category: 'Warmth',
      label: 'Ribbed Scarf & Beanie',
      detail: 'Ear and neck protection',
      icon: 'LuShirt'
    });
  } else if (weather.isNight) {
    items.push({
      category: 'Layer',
      label: 'Light evening layer',
      detail: 'Adjust for outdoor comfort',
      icon: 'LuShirt'
    });
  } else {
    items.push({
      category: 'Accessory',
      label: 'Everyday Sunglasses & Cap',
      detail: 'Sun protection for eyes',
      icon: 'LuGlasses'
    });
  }

  // 4. Footwear
  if (isRainy) {
    items.push({
      category: 'Footwear',
      label: 'Waterproof Leather Boots',
      detail: 'Grip sole for wet pavements',
      icon: 'LuFootprints'
    });
  } else if (isHot) {
    items.push({
      category: 'Footwear',
      label: 'Breathable Canvas Sneakers',
      detail: 'Ventilated cushioned soles',
      icon: 'LuFootprints'
    });
  } else {
    items.push({
      category: 'Footwear',
      label: 'Everyday Walking Sneakers',
      detail: 'All-day comfort cushioning',
      icon: 'LuFootprints'
    });
  }

  // Generate headline & rationale
  if (isRainy && isWindy) {
    headline = 'Heavy windbreaker, rain boots & storm umbrella essential';
    rationale = `${rainContext} Winds near ${Math.round(weather.windSpeed)} km/h call for waterproof protection.`;
  } else if (isRainy) {
    headline = 'Light trench coat, umbrella & water-resistant footwear';
    const humidityContext = Number.isFinite(weather.humidity)
      ? ` Relative humidity is ${Math.round(weather.humidity)}%.`
      : '';
    rationale = `${rainContext}${humidityContext} Keep dry layers handy.`;
  } else if (isCold) {
    headline = 'Warm insulated layers, scarf & wind-blocking outerwear';
    rationale = `Cool ${temperature}${unitLabel} conditions call for layered clothing.`;
  } else if (isHot && highUv) {
    headline = 'Light airy cotton, sunglasses & sun protection recommended';
    rationale = `Warm conditions at ${temperature}${unitLabel} with a UV index of ${weather.uvIndex}.`;
  } else {
    headline = 'Breathable layers & comfortable casual sneakers';
    const windContext = Number.isFinite(weather.windSpeed)
      ? ` Winds are near ${Math.round(weather.windSpeed)} km/h.`
      : '';
    rationale = `${temperature}${unitLabel} conditions.${windContext} Choose breathable layers.`;
  }

  return {
    headline,
    rationale,
    items
  };
};

/**
 * Calculates Outdoor Activities scores and guidance based on
 * current atmospheric parameters.
 */
export const getOutdoorActivityScores = (weather) => {
  const tempC = weather.temperature;
  const isRainy = weather.conditionGroup === 'rain' || weather.conditionGroup === 'storm';
  const isStorm = weather.conditionGroup === 'storm';
  const isNight = weather.isNight;
  const humidity = weather.humidity;
  const wind = weather.windSpeed;

  // 1. Running
  let runningStatus = 'Ideal';
  let runningScore = 95;
  let runningNote = 'Great ambient temperature and gentle wind.';
  if (isStorm) {
    runningStatus = 'Hazardous';
    runningScore = 15;
    runningNote = 'Severe lightning risk and gale gusts. Avoid outdoor workouts.';
  } else if (isRainy) {
    runningStatus = 'Caution';
    runningScore = 55;
    runningNote = 'Slick pavement and active showers. Wear reflective rain gear.';
  } else if (tempC > 28) {
    runningStatus = 'Moderate';
    runningScore = 68;
    runningNote = 'Elevated heat. Hydrate frequently and seek shaded paths.';
  } else if (tempC < 5) {
    runningStatus = 'Brisk';
    runningScore = 72;
    runningNote = 'Cold air. Warm up thoroughly and wear wind protection.';
  }

  // 2. Cycling
  let cyclingStatus = 'Optimal';
  let cyclingScore = 92;
  let cyclingNote = 'Dry asphalt, excellent tire traction, and clear road visibility.';
  if (isStorm || wind >= 40) {
    cyclingStatus = 'Avoid';
    cyclingScore = 10;
    cyclingNote = 'Dangerous crosswinds and poor braking conditions.';
  } else if (isRainy) {
    cyclingStatus = 'Caution';
    cyclingScore = 48;
    cyclingNote = 'Wet roads reduce tire grip and extend braking distances.';
  } else if (wind >= 25) {
    cyclingStatus = 'Moderate';
    cyclingScore = 70;
    cyclingNote = 'Noticeable headwind resistance. Maintain balanced cadence.';
  }

  // 3. Stargazing
  let stargazingStatus = 'Optimal';
  let stargazingScore = 94;
  let stargazingNote = 'Crystal clear skies and high contrast for celestial viewing.';
  if (!isNight) {
    stargazingStatus = 'Daytime';
    stargazingScore = 0;
    stargazingNote = 'Sun is above the horizon. Celestial viewing starts after dusk.';
  } else if (isRainy || isStorm || weather.condition.toLowerCase().includes('cloud')) {
    stargazingStatus = 'Poor';
    stargazingScore = 20;
    stargazingNote = 'Cloud cover obscures stars and planetary constellations.';
  } else if (weather.moon && weather.moon.illumination > 80) {
    stargazingStatus = 'Good (Bright Moon)';
    stargazingScore = 75;
    stargazingNote = 'High lunar brightness reduces faint deep-sky visibility.';
  }

  // 4. Outdoor Dining & Patio
  let diningStatus = 'Ideal';
  let diningScore = 96;
  let diningNote = 'Balmy temperatures and calm air. Great for patio seating.';
  if (isStorm) {
    diningStatus = 'Indoor Only';
    diningScore = 5;
    diningNote = 'Thunderstorms and sudden gusts. Patio service unavailable.';
  } else if (isRainy) {
    diningStatus = 'Covered Only';
    diningScore = 40;
    diningNote = 'Rainfall requires a sheltered canopy or heated indoor table.';
  } else if (tempC < 14) {
    diningStatus = 'Chilly';
    runningScore = 60;
    diningNote = 'Colder air. Outdoor heaters or warm jackets recommended.';
  }

  return [
    {
      id: 'running',
      name: 'Running & Cardio',
      icon: 'LuFootprints',
      status: runningStatus,
      score: runningScore,
      advice: runningNote
    },
    {
      id: 'cycling',
      name: 'Road Cycling',
      icon: 'LuBike',
      status: cyclingStatus,
      score: cyclingScore,
      advice: cyclingNote
    },
    {
      id: 'stargazing',
      name: 'Stargazing & Astronomy',
      icon: 'LuMoonStar',
      status: stargazingStatus,
      score: stargazingScore,
      advice: stargazingNote
    },
    {
      id: 'dining',
      name: 'Patio & Outdoor Dining',
      icon: 'LuSun',
      status: diningStatus,
      score: diningScore,
      advice: diningNote
    }
  ];
};
