/**
 * Live Date, Time, Timezone & Weather Condition Utilities
 * Computes accurate weekday, date, and local time dynamically from the
 * client clock or the target location's timezone/offset.
 */

export const KNOWN_CITY_TIMEZONES = {
  nairobi: 'Africa/Nairobi',
  mombasa: 'Africa/Nairobi',
  kisumu: 'Africa/Nairobi',
  nakuru: 'Africa/Nairobi',
  miami: 'America/New_York',
  'new york': 'America/New_York',
  toronto: 'America/Toronto',
  london: 'Europe/London',
  paris: 'Europe/Paris',
  berlin: 'Europe/Berlin',
  tokyo: 'Asia/Tokyo',
  dubai: 'Asia/Dubai',
  cairo: 'Africa/Cairo',
  sydney: 'Australia/Sydney',
  singapore: 'Asia/Singapore',
  reykjavik: 'Atlantic/Reykjavik',
  zurich: 'Europe/Zurich',
  seattle: 'America/Los_Angeles',
  'san francisco': 'America/Los_Angeles',
  chicago: 'America/Chicago',
  mumbai: 'Asia/Kolkata',
  delhi: 'Asia/Kolkata'
};

/**
 * Resolve an IANA timezone for a city name if known.
 */
export const resolveCityTimeZone = (cityName, fallbackTimeZone = undefined) => {
  if (!cityName || typeof cityName !== 'string') return fallbackTimeZone;
  const key = cityName.trim().toLowerCase().split(',')[0];
  return KNOWN_CITY_TIMEZONES[key] || fallbackTimeZone;
};

/**
 * Compute live weekday, dateStr, localTime, and 24h hour for a target timezone
 * (or UTC offset in seconds), falling back cleanly to the client system clock.
 */
export const getLiveLocationDateTime = (
  dateInput = new Date(),
  timeZone = undefined,
  offsetSeconds = undefined
) => {
  const now = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const validNow = Number.isNaN(now.getTime()) ? new Date() : now;

  // 1. Prefer valid IANA timezone when available
  if (timeZone && typeof timeZone === 'string') {
    try {
      const weekday = new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        timeZone
      }).format(validNow);

      const dateStr = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone
      }).format(validNow);

      const localTime = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone
      }).format(validNow);

      const hourParts = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        hourCycle: 'h23',
        timeZone
      }).formatToParts(validNow);
      const hour24 = Number(hourParts.find((p) => p.type === 'hour')?.value ?? validNow.getHours());

      return {
        weekday,
        dateStr,
        localTime,
        hour24,
        isNightByClock: hour24 < 6 || hour24 >= 19
      };
    } catch {
      // Fall through to offset or client local time if timezone string is unsupported
    }
  }

  // 2. Support OpenWeather-style numeric UTC offset (seconds)
  if (typeof offsetSeconds === 'number' && Number.isFinite(offsetSeconds)) {
    const shifted = new Date(validNow.getTime() + offsetSeconds * 1000);
    const hour24 = shifted.getUTCHours();
    return {
      weekday: new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(shifted),
      dateStr: new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC'
      }).format(shifted),
      localTime: new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC'
      }).format(shifted),
      hour24,
      isNightByClock: hour24 < 6 || hour24 >= 19
    };
  }

  // 3. Default: live system/client local clock
  const hour24 = validNow.getHours();
  return {
    weekday: validNow.toLocaleDateString('en-US', { weekday: 'long' }),
    dateStr: validNow.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    localTime: validNow.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }),
    hour24,
    isNightByClock: hour24 < 6 || hour24 >= 19
  };
};

/**
 * Format 0..23 hour into readable 12-hour label ("12 AM", "3 PM", etc.).
 */
export const formatHourLabel = (hour24) => {
  const h = ((hour24 % 24) + 24) % 24;
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
};

/**
 * Build a 24-hour progression anchored to the target location's current hour.
 */
export const buildHourlyTimeline = (baseTempC, condition = 'Clear', templateHourly = [], startHour24 = new Date().getHours()) => {
  return Array.from({ length: 24 }, (_, idx) => {
    const hour = (startHour24 + idx) % 24;
    const template = templateHourly[idx] || {};
    const diurnalOffset = Math.round(Math.sin(((hour - 9) / 24) * Math.PI * 2) * 3.5);
    const temp = typeof template.temp === 'number' && templateHourly.length === 24
      ? Math.round(baseTempC + (template.temp - templateHourly[0].temp))
      : Math.round(baseTempC + diurnalOffset);

    return {
      time: idx === 0 ? 'Now' : formatHourLabel(hour),
      hour,
      temp,
      pop: typeof template.pop === 'number' ? template.pop : 0,
      condition: idx === 0 ? condition : (template.condition || condition)
    };
  });
};

/**
 * Normalize free-text weather descriptions into canonical landscape condition groups:
 * 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'mist'
 */
export const normalizeConditionGroup = (condition = '', explicitGroup = '') => {
  const raw = `${explicitGroup} ${condition}`.toLowerCase();
  if (/thunder|storm|squall|lightning|tempest/.test(raw)) return 'storm';
  if (/snow|sleet|blizzard|flurries|hail|frost|freezing/.test(raw)) return 'snow';
  if (/mist|fog|haze|smoke|dust|ash/.test(raw)) return 'mist';
  if (/rain|drizzle|shower/.test(raw)) return 'rain';
  if (/cloud|overcast/.test(raw)) return 'cloudy';
  return 'clear';
};
