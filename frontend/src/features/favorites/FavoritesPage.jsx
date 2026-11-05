import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  IoStar, 
  IoStarOutline, 
  IoRefreshOutline, 
  IoAddOutline, 
  IoCloseOutline,
  IoDownloadOutline,
  IoTrashOutline
} from 'react-icons/io5';
import { WiHumidity, WiStrongWind, WiThermometer, WiSnow } from 'react-icons/wi';
import { FaCity } from 'react-icons/fa6';
import { weatherAPI } from '../../services/api/weatherApi.js';
import { useSettings } from '../../context/settingsContext.jsx';
import './FavoritesPage.css';

const DEFAULT_FAVORITES = ['Nairobi', 'London', 'Tokyo', 'New York'];

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCity, setNewCity] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const {
    convertTemperature,
    getTempUnit,
    convertSpeed,
    getSpeedUnit
  } = useSettings();

  const tempUnit = getTempUnit();
  const speedUnit = getSpeedUnit();

  useEffect(() => {
    loadFavorites();
  }, []);

  const getSavedCityNames = () => {
    try {
      const stored = localStorage.getItem('favoriteLocations');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to parse favorite locations', e);
    }
    return DEFAULT_FAVORITES;
  };

  const loadFavorites = async () => {
    try {
      setLoading(true);
      setError('');
      const cities = getSavedCityNames();

      const promises = cities.map(city =>
        weatherAPI.getCurrentWeather(city).catch(err => {
          console.error(`Error loading favorite for ${city}:`, err);
          return null;
        })
      );

      const results = await Promise.all(promises);
      const valid = results.filter(Boolean);
      setFavorites(valid);
    } catch (err) {
      console.error('Error loading favorites:', err);
      setError('Unable to load some favorite locations.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCity = async (e) => {
    e.preventDefault();
    const trimmed = newCity.trim();
    if (!trimmed) return;

    try {
      setError('');
      const data = await weatherAPI.getCurrentWeather(trimmed);
      const cityName = data.city || data.name || trimmed;

      const currentCities = getSavedCityNames();
      if (!currentCities.some(c => c.toLowerCase() === cityName.toLowerCase())) {
        const updated = [...currentCities, cityName];
        localStorage.setItem('favoriteLocations', JSON.stringify(updated));
        setFavorites(prev => [...prev, data]);
      }
      setNewCity('');
    } catch (err) {
      setError(`Could not find weather data for "${trimmed}".`);
    }
  };

  const handleRemove = (cityName) => {
    const currentCities = getSavedCityNames();
    const updated = currentCities.filter(c => c.toLowerCase() !== cityName.toLowerCase());
    localStorage.setItem('favoriteLocations', JSON.stringify(updated));
    setFavorites(prev => prev.filter(item => (item.city || item.name || '').toLowerCase() !== cityName.toLowerCase()));
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all favorites?')) {
      localStorage.setItem('favoriteLocations', JSON.stringify([]));
      setFavorites([]);
    }
  };

  const handleExport = () => {
    const jsonStr = JSON.stringify(favorites, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `favorites-${Date.now()}.json`;
    a.click();
  };

  const handleView = (cityName) => {
    navigate(`/dashboard?page=overview&city=${encodeURIComponent(cityName)}`);
  };

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <IoStar color="#f59e0b" size={26} /> Favorite Locations
          </h2>
          <p>Quick access to your saved locations</p>
        </div>
        <button 
          className="refresh-btn" 
          onClick={loadFavorites} 
          disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <IoRefreshOutline size={18} />
          {loading ? 'Refreshing...' : 'Refresh All'}
        </button>
      </div>

      <div className="add-favorite-section">
        <h3>Add New Location</h3>
        <form className="add-favorite-form" onSubmit={handleAddCity}>
          <input
            className="city-input"
            placeholder="Enter city name (e.g. Paris, Sydney)..."
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
          />
          <button className="add-btn" type="submit" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <IoAddOutline size={18} /> Add to Favorites
          </button>
        </form>
        {error && <p style={{ color: '#e53e3e', marginTop: '0.5rem' }}>{error}</p>}
        <p className="form-hint">Tip: You can add any city in the world to your favorites</p>
      </div>

      <div className="favorites-grid">
        {favorites.length > 0 ? (
          favorites.map((fav, index) => {
            const name = fav.city || fav.name || 'Unknown';
            const country = fav.country || '';
            const temp = convertTemperature(fav.temperature, 'celsius');
            const speed = convertSpeed(fav.windSpeed, 'ms');

            return (
              <div key={`${name}-${index}`} className="favorite-card">
                <div className="favorite-header">
                  <div className="location-info">
                    <h3>{name}</h3>
                    {country && <p className="country">{country}</p>}
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => handleRemove(name)}
                    title="Remove from favorites"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <IoCloseOutline size={20} />
                  </button>
                </div>

                <div className="weather-info">
                  <div className="temperature">
                    <span className="temp-value">{temp}{tempUnit}</span>
                    <span className="condition">{fav.condition || 'Clear'}</span>
                  </div>
                  <div className="weather-details">
                    <div className="detail">
                      <span className="detail-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <WiHumidity size={20} color="#3b82f6" />
                      </span>
                      <span className="detail-value">{fav.humidity ?? '--'}%</span>
                    </div>
                    <div className="detail">
                      <span className="detail-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <WiStrongWind size={20} color="#8b5cf6" />
                      </span>
                      <span className="detail-value">{speed} {speedUnit}</span>
                    </div>
                  </div>
                </div>

                <div className="favorite-actions">
                  <button className="action-btn view-btn" onClick={() => handleView(name)}>
                    View Details
                  </button>
                  <button className="action-btn compare-btn" onClick={() => alert(`Comparing ${name}`)}>
                    Compare
                  </button>
                </div>
              </div>
            );
          })
        ) : !loading ? (
          <div className="empty-favorites">
            <div className="empty-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <IoStarOutline size={54} color="#94a3b8" />
            </div>
            <h4>No Favorite Locations Yet</h4>
            <p>Add your frequently visited cities above to keep track of their weather at a glance.</p>
          </div>
        ) : null}
      </div>

      {favorites.length > 0 && (
        <div className="favorites-stats">
          <div className="stat-card">
            <div className="stat-icon" style={{ display: 'flex', alignItems: 'center' }}>
              <FaCity size={24} color="#3b82f6" />
            </div>
            <div className="stat-info">
              <div className="stat-value">{favorites.length}</div>
              <div className="stat-label">Saved Cities</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ display: 'flex', alignItems: 'center' }}>
              <WiThermometer size={32} color="#f59e0b" />
            </div>
            <div className="stat-info">
              <div className="stat-value">
                {Math.max(...favorites.map(f => f.temperature || 0))}{tempUnit}
              </div>
              <div className="stat-label">Warmest City</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ display: 'flex', alignItems: 'center' }}>
              <WiSnow size={32} color="#06b6d4" />
            </div>
            <div className="stat-info">
              <div className="stat-value">
                {Math.min(...favorites.map(f => f.temperature || 0))}{tempUnit}
              </div>
              <div className="stat-label">Coolest City</div>
            </div>
          </div>
        </div>
      )}

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button 
            className="quick-action-btn" 
            onClick={loadFavorites}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <IoRefreshOutline size={18} /> Refresh All
          </button>
          <button 
            className="quick-action-btn" 
            onClick={handleExport}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <IoDownloadOutline size={18} /> Export List
          </button>
          <button 
            className="quick-action-btn" 
            onClick={handleClearAll}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <IoTrashOutline size={18} /> Clear All
          </button>
        </div>
      </div>
    </div>
  );
};

export default FavoritesPage;
