/**
 * Weather Video Mapping System for SkyCast
 * Maps atmospheric weather conditions and WMO codes to video assets,
 * atmospheric gradients, and UI accent colors.
 */

export const WEATHER_CATEGORIES = {
  RAIN: 'RAIN',
  SUNNY: 'SUNNY',
  CLOUDY: 'CLOUDY',
  THUNDERSTORM: 'THUNDERSTORM',
  SNOW: 'SNOW',
  FOGGY: 'FOGGY',
  CLEAR_NIGHT: 'CLEAR_NIGHT',
  PARTLY_CLOUDY: 'PARTLY_CLOUDY'
};

export const WEATHER_VIDEO_CONFIGS = {
  [WEATHER_CATEGORIES.RAIN]: {
    id: 'rain',
    title: 'Rainfall',
    category: WEATHER_CATEGORIES.RAIN,
    videoSrc: '/videos/rain.mp4',
    fallbackGradient: 'linear-gradient(180deg, #09101d 0%, #152238 45%, #0d1527 100%)',
    overlayColor: 'rgba(5, 10, 20, 0.42)',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.25)',
    description: 'Realistic falling rain with atmospheric water droplets'
  },
  [WEATHER_CATEGORIES.SUNNY]: {
    id: 'sunny',
    title: 'Sunny Daylight',
    category: WEATHER_CATEGORIES.SUNNY,
    videoSrc: '/videos/sunny.mp4',
    fallbackGradient: 'linear-gradient(180deg, #0284c7 0%, #0369a1 40%, #075985 100%)',
    overlayColor: 'rgba(3, 20, 40, 0.30)',
    accentColor: '#38bdf8',
    glowColor: 'rgba(14, 165, 233, 0.35)',
    description: 'Bright blue skies illuminated by sunlight'
  },
  [WEATHER_CATEGORIES.CLOUDY]: {
    id: 'cloudy',
    title: 'Overcast & Cloudy',
    category: WEATHER_CATEGORIES.CLOUDY,
    videoSrc: '/videos/cloudy.mp4',
    fallbackGradient: 'linear-gradient(180deg, #1e293b 0%, #334155 50%, #0f172a 100%)',
    overlayColor: 'rgba(15, 23, 42, 0.40)',
    accentColor: '#94a3b8',
    glowColor: 'rgba(148, 163, 184, 0.22)',
    description: 'Moving grey cloud layer with dramatic depth'
  },
  [WEATHER_CATEGORIES.THUNDERSTORM]: {
    id: 'thunderstorm',
    title: 'Thunderstorm',
    category: WEATHER_CATEGORIES.THUNDERSTORM,
    videoSrc: '/videos/thunderstorm.mp4',
    fallbackGradient: 'linear-gradient(180deg, #0b0f19 0%, #181d2f 50%, #050810 100%)',
    overlayColor: 'rgba(3, 7, 18, 0.50)',
    accentColor: '#818cf8',
    glowColor: 'rgba(129, 140, 248, 0.35)',
    description: 'Dark thunder clouds with active lightning and heavy rainfall'
  },
  [WEATHER_CATEGORIES.SNOW]: {
    id: 'snow',
    title: 'Falling Snow',
    category: WEATHER_CATEGORIES.SNOW,
    videoSrc: '/videos/snow.mp4',
    fallbackGradient: 'linear-gradient(180deg, #1e3a8a 0%, #2563eb 45%, #0f172a 100%)',
    overlayColor: 'rgba(10, 20, 45, 0.35)',
    accentColor: '#93c5fd',
    glowColor: 'rgba(147, 197, 253, 0.35)',
    description: 'Crisp falling snowflakes in a cold atmospheric environment'
  },
  [WEATHER_CATEGORIES.FOGGY]: {
    id: 'foggy',
    title: 'Mist & Fog',
    category: WEATHER_CATEGORIES.FOGGY,
    videoSrc: '/videos/fog.mp4',
    fallbackGradient: 'linear-gradient(180deg, #334155 0%, #475569 50%, #1e293b 100%)',
    overlayColor: 'rgba(15, 23, 42, 0.42)',
    accentColor: '#cbd5e1',
    glowColor: 'rgba(203, 213, 225, 0.25)',
    description: 'Low-visibility rolling fog and atmospheric mist'
  },
  [WEATHER_CATEGORIES.CLEAR_NIGHT]: {
    id: 'clear-night',
    title: 'Clear Night Sky',
    category: WEATHER_CATEGORIES.CLEAR_NIGHT,
    videoSrc: '/videos/clear-night.mp4',
    fallbackGradient: 'linear-gradient(180deg, #020617 0%, #090e1a 50%, #02040a 100%)',
    overlayColor: 'rgba(2, 6, 23, 0.40)',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.25)',
    description: 'Moonlit nighttime sky with stars'
  },
  [WEATHER_CATEGORIES.PARTLY_CLOUDY]: {
    id: 'partly-cloudy',
    title: 'Partly Cloudy',
    category: WEATHER_CATEGORIES.PARTLY_CLOUDY,
    videoSrc: '/videos/partly-cloudy.mp4',
    fallbackGradient: 'linear-gradient(180deg, #0284c7 0%, #38bdf8 45%, #0369a1 100%)',
    overlayColor: 'rgba(7, 25, 45, 0.32)',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.30)',
    description: 'Dynamic cloud formations floating across vibrant blue skies'
  }
};

/**
 * Determine whether it is night time.
 * Accepts an optional isDay flag (1=day, 0=night) or computes from local hour.
 */
export const checkIsNight = (isDay) => {
  if (typeof isDay === 'boolean') return !isDay;
  if (typeof isDay === 'number') return isDay === 0;
  const currentHour = new Date().getHours();
  return currentHour < 6 || currentHour >= 19;
};

/**
 * Resolve weather condition string, code, or data object to an active video config.
 *
 * @param {string|object|number} weatherCondition - Condition string (e.g. "Rain", "Sunny"), WMO code, or weatherData object
 * @param {boolean} [isNightOverride] - Optional explicit day/night override
 * @returns {object} Full video configuration object from WEATHER_VIDEO_CONFIGS
 */
export const getVideoConfig = (weatherCondition, isNightOverride) => {
  let conditionStr = '';
  let isNight = isNightOverride;

  if (!weatherCondition) {
    const night = checkIsNight(isNight);
    return WEATHER_VIDEO_CONFIGS[night ? WEATHER_CATEGORIES.CLEAR_NIGHT : WEATHER_CATEGORIES.SUNNY];
  }

  // Handle weather data object
  if (typeof weatherCondition === 'object') {
    conditionStr = weatherCondition.condition || weatherCondition.description || weatherCondition.weather || '';
    if (isNight === undefined && weatherCondition.isDay !== undefined) {
      isNight = !weatherCondition.isDay;
    }
    if (isNight === undefined && weatherCondition.is_day !== undefined) {
      isNight = weatherCondition.is_day === 0;
    }
  } else if (typeof weatherCondition === 'string') {
    conditionStr = weatherCondition;
  } else if (typeof weatherCondition === 'number') {
    // Open-Meteo WMO Code Mapping
    const code = weatherCondition;
    const night = checkIsNight(isNight);
    if (code === 0) return WEATHER_VIDEO_CONFIGS[night ? WEATHER_CATEGORIES.CLEAR_NIGHT : WEATHER_CATEGORIES.SUNNY];
    if (code === 1 || code === 2) return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.PARTLY_CLOUDY];
    if (code === 3) return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.CLOUDY];
    if (code === 45 || code === 48) return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.FOGGY];
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.RAIN];
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.SNOW];
    if (code >= 95) return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.THUNDERSTORM];
  }

  const str = conditionStr.toLowerCase().trim();
  const night = checkIsNight(isNight);

  // 1. Thunderstorm / Storms
  if (str.includes('thunder') || str.includes('storm') || str.includes('lightning') || str.includes('squall')) {
    return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.THUNDERSTORM];
  }

  // 2. Snow / Ice / Freezing
  if (str.includes('snow') || str.includes('blizzard') || str.includes('sleet') || str.includes('hail') || str.includes('flurr') || str.includes('ice') || str.includes('freez')) {
    return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.SNOW];
  }

  // 3. Rain / Drizzle / Shower
  if (str.includes('rain') || str.includes('drizzle') || str.includes('shower') || str.includes('pour') || str.includes('precipitation')) {
    return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.RAIN];
  }

  // 4. Fog / Mist / Haze / Smoke
  if (str.includes('fog') || str.includes('mist') || str.includes('haze') || str.includes('smoke') || str.includes('dust') || str.includes('sand')) {
    return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.FOGGY];
  }

  // 5. Partly cloudy / Scattered clouds
  if (str.includes('partly') || str.includes('scatter') || str.includes('broken') || str.includes('few cloud') || str.includes('variable')) {
    return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.PARTLY_CLOUDY];
  }

  // 6. Overcast / Cloudy
  if (str.includes('overcast') || str.includes('cloud') || str.includes('gloomy')) {
    return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.CLOUDY];
  }

  // 7. Clear / Sunny / Night
  if (str.includes('night') || str.includes('moon') || str.includes('star') || (str.includes('clear') && night)) {
    return WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.CLEAR_NIGHT];
  }

  if (str.includes('sun') || str.includes('clear') || str.includes('fair') || str.includes('fine')) {
    return night
      ? WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.CLEAR_NIGHT]
      : WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.SUNNY];
  }

  // Default fallback based on day/night
  return night 
    ? WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.CLEAR_NIGHT]
    : WEATHER_VIDEO_CONFIGS[WEATHER_CATEGORIES.SUNNY];
};
