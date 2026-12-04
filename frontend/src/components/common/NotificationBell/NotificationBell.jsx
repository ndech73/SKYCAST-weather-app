import React, { useEffect, useState } from 'react';
import { LuBell, LuBellOff } from 'react-icons/lu';
import { weatherAPI } from '../../../services/api/weatherApi.js';
import { notificationManager } from '../../../services/notifications/notificationManager.js';

const KEY = 'skycast_alerts';
const lastSeen = {}; // last weather per city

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
        const raw = await weatherAPI.getCurrentWeather(city);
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