import React, { useEffect, useState } from 'react';
import { LuBell, LuBellOff } from 'react-icons/lu';
import { notificationManager } from '../../../services/notifications/notificationManager.js';

const KEY = 'skycast_alerts';
const lastSeen = {}; // last weather per city
const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

const requestLiveWeather = async (url) => {
  const response = await fetch(url, { credentials: 'include' });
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

const getLiveWeather = async (city) => {
  const cityData = await requestLiveWeather(
    `${API_BASE_URL}/api/weather/current/${encodeURIComponent(city)}`
  );
  const coordinates = cityData?.data?.location?.coordinates;
  if (
    typeof coordinates?.lat !== 'number' ||
    !Number.isFinite(coordinates.lat) ||
    typeof coordinates?.lon !== 'number' ||
    !Number.isFinite(coordinates.lon)
  ) {
    throw new Error('The weather service did not return coordinates for this place.');
  }

  const params = new URLSearchParams({
    lat: String(coordinates.lat),
    lon: String(coordinates.lon)
  });
  const current = await requestLiveWeather(`${API_BASE_URL}/api/weather?${params}`);

  if (!current.location?.name || typeof current.temp !== 'number' || !Number.isFinite(current.temp)) {
    throw new Error('The weather service returned incomplete current conditions.');
  }

  return {
    city: current.location.name,
    country: current.location.country,
    temp: current.temp,
    feels_like: current.feels_like,
    humidity: current.humidity,
    pressure: current.pressure,
    wind: current.wind,
    condition: current.weather?.description || current.weather?.main
  };
};

// Works on Android too, because it goes through the service worker
const show = async (title, body) => {
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification(title, { body, tag: 'skycast-alert' });
};

const NotificationBell = ({ city }) => {
  const supported = 'Notification' in window && 'serviceWorker' in navigator;
  const [on, setOn] = useState(
    () => supported && localStorage.getItem(KEY) === 'on' && Notification.permission === 'granted'
  );

  useEffect(() => {
    if (!on || !city) return undefined;

    const check = async () => {
      try {
        const raw = await getLiveWeather(city);
        const next = notificationManager.normalizeWeatherData(raw);
        if (!next) return;
        const before = lastSeen[city];
        lastSeen[city] = next;
        if (!before) return;
        const changes = notificationManager.detectSignificantChanges(before, next);
        if (changes.length) await show(`Weather alert: ${city}`, changes.join('\n'));
      } catch (error) {
        console.error('Weather alert check failed:', error);
      }
    };

    check();
    const timer = setInterval(check, 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, [on, city]);

  const toggle = async () => {
    if (on) {
      localStorage.setItem(KEY, 'off');
      setOn(false);
      return;
    }
    if (!supported) {
      alert('This browser does not support notifications.');
      return;
    }
    if ((await Notification.requestPermission()) !== 'granted') {
      alert('Notifications are blocked. Allow them in your browser settings.');
      return;
    }
    localStorage.setItem(KEY, 'on');
    setOn(true);
    show('SkyCast alerts are on', `Watching weather changes in ${city}`).catch(console.error);
  };

  return (
    <button
      type="button"
      className="pill-icon-btn"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Turn weather alerts off' : 'Turn weather alerts on'}
      title={on ? 'Weather alerts on' : 'Weather alerts off'}
    >
      {on ? <LuBell size={16} color="#fbbf24" /> : <LuBellOff size={16} />}
    </button>
  );
};

export default NotificationBell;