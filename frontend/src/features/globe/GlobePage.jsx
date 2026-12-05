import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { LuChevronLeft, LuSearch, LuLocateFixed, LuX } from 'react-icons/lu';
import './GlobePage.css';

// Check that this matches your backend address
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

const STYLE = {
  version: 8,
  projection: { type: 'globe' },
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    world: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }
  },
  layers: [
    // land
    { id: 'land', type: 'background', paint: { 'background-color': '#2b2b2b' } },
    // oceans and lakes
    {
      id: 'water', type: 'fill', source: 'world', 'source-layer': 'water',
      paint: { 'fill-color': '#000000' }
    },
    // country borders, only when zoomed in
    {
      id: 'borders', type: 'line', source: 'world', 'source-layer': 'boundary',
      minzoom: 3, filter: ['==', ['get', 'admin_level'], 2],
      paint: { 'line-color': '#555555', 'line-width': 0.8 }
    },
    // main roads, only when zoomed in
    {
      id: 'roads', type: 'line', source: 'world', 'source-layer': 'transportation',
      minzoom: 6,
      filter: ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], true, false],
      paint: { 'line-color': '#4a4a4a', 'line-width': 1 }
    },
    // city and country names, only when zoomed in
    {
      id: 'places', type: 'symbol', source: 'world', 'source-layer': 'place',
      minzoom: 3,
      filter: ['match', ['get', 'class'], ['country', 'city', 'town'], true, false],
      layout: {
        'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 12
      },
      paint: { 'text-color': '#cccccc', 'text-halo-color': '#000000', 'text-halo-width': 1 }
    }
  ]
};

// offset = seconds away from UTC, sent by the weather service
const localTime = (offset, now) =>
  new Date(now + offset * 1000).toLocaleString('en-GB', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

// true if the sun is above the horizon at this place (close estimate)
const isDaytime = (lat, lon, now) => {
  const date = new Date(now);
  const rad = Math.PI / 180;
  const dayOfYear = (now - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86400000;
  const tilt = -23.44 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365) * rad;
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60;
  const hourAngle = (utcHours + lon / 15 - 12) * 15 * rad;
  const sunHeight =
    Math.sin(lat * rad) * Math.sin(tilt) +
    Math.cos(lat * rad) * Math.cos(tilt) * Math.cos(hourAngle);
  return sunHeight > 0;
};

const GlobePage = () => {
  const navigate = useNavigate();
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const requestRef = useRef(0);

  const [place, setPlace] = useState(null);
  const [message, setMessage] = useState('Tap any place to see its time and weather');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(Date.now());
  const [spot, setSpot] = useState({ lat: -1.29, lon: 36.82 }); // Nairobi

  const showPlace = useCallback(async (lat, lon, label) => {
    const map = mapRef.current;
    if (!map) return;

    const requestId = ++requestRef.current;
    markerRef.current?.remove();
    markerRef.current = new maplibregl.Marker({ color: '#8b8cf8', scale: 0.6 })
      .setLngLat([lon, lat])
      .addTo(map);
    setSpot({ lat, lon });
    setNow(Date.now());
    setPlace(null);
    setMessage('Loading...');

    try {
      const res = await fetch(`${API_URL}/api/weather?lat=${lat}&lon=${lon}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error('Weather request failed');
      if (requestId !== requestRef.current) return; // a newer tap won

      const name = data.location?.name;
      setPlace({
        ...data,
        title: label || (name && name !== 'Unknown Location' ? name : `${lat.toFixed(2)}, ${lon.toFixed(2)}`)
      });
      setMessage('');
    } catch {
      if (requestId === requestRef.current) setMessage('Could not load weather. Try again.');
    }
  }, []);

  useEffect(() => {
    const map = new maplibregl.Map({
      container: boxRef.current,
      style: STYLE,
      center: [36.82, -1.29],
      zoom: 1.5,
      maxZoom: 13,
      attributionControl: { compact: false }
    });
    mapRef.current = map;
    map.on('click', (e) => {
      const point = e.lngLat.wrap();
      showPlace(point.lat, point.lng);
    });
    return () => {
      mapRef.current = null;
      map.remove();
    };
  }, [showPlace]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (lat, lon, label) => {
    mapRef.current?.flyTo({ center: [lon, lat], zoom: 8 });
    showPlace(lat, lon, label);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setPlace(null);
    setMessage('Searching...');
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(query.trim())}`
      );
      const hit = (await res.json()).results?.[0];
      if (!hit) {
        setMessage('Place not found');
        return;
      }
      setSearchOpen(false);
      setQuery('');
      goTo(hit.latitude, hit.longitude, hit.name);
    } catch {
      setMessage('Search failed. Check your internet.');
    }
  };

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setMessage('Location is not available');
      return;
    }
    setPlace(null);
    setMessage('Finding you...');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => goTo(coords.latitude, coords.longitude),
      () => setMessage('Could not get your location')
    );
  };

  const theme = isDaytime(spot.lat, spot.lon, now) ? 'day' : 'night';

  return (
    <div className={`globe-page ${theme}`}>
      <div ref={boxRef} style={{ width: '100%', height: '100%' }} />

      <button className="globe-btn globe-back" onClick={() => navigate('/home')} aria-label="Back">
        <LuChevronLeft size={22} />
      </button>

      <div className="globe-tools">
        <button className="globe-btn" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search">
          {searchOpen ? <LuX size={20} /> : <LuSearch size={20} />}
        </button>
        <button className="globe-btn" onClick={handleLocate} aria-label="My location">
          <LuLocateFixed size={20} />
        </button>
      </div>

      {searchOpen && (
        <form className="globe-search" onSubmit={handleSearch}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a city"
            autoFocus
          />
          <button type="submit">Go</button>
        </form>
      )}

      <div className="globe-card" role="status">
        {message && <p>{message}</p>}
        {!message && place && (
          <>
            <h2>
              {place.title}
              {place.location?.country !== 'Unknown' && `, ${place.location?.country}`}
            </h2>
            <p>{localTime(place.timezone, now)}</p>
            <p className="globe-temp">{place.temp}°C</p>
            <p className="globe-desc">{place.weather?.description}</p>
            <p>
              Feels like {place.feels_like}°C • Humidity {place.humidity}% • Wind{' '}
              {Math.round((place.wind || 0) * 3.6)} km/h
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default GlobePage;