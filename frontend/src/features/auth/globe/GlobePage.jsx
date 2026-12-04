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
  sources: {
    satellite: {
      type: 'raster',
      tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],
      tileSize: 256,
      maxzoom: 14,
      attribution:
        '<a href="https://cloudless.eox.at">EOxCloudless https://cloudless.eox.at</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017)'
    }
  },
  layers: [{ id: 'satellite', type: 'raster', source: 'satellite' }]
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

  const showPlace = useCallback(async (lat, lon, label) => {
    const map = mapRef.current;
    if (!map) return;

    const requestId = ++requestRef.current;
    markerRef.current?.remove();
    markerRef.current = new maplibregl.Marker({ color: '#22d3ee' })
      .setLngLat([lon, lat])
      .addTo(map);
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

  return (
    <div className="globe-page">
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