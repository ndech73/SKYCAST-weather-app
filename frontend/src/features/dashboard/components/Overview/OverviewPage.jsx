import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  IoLocationOutline, 
  IoRefreshOutline, 
  IoTimeOutline, 
  IoCalendarOutline, 
  IoWarningOutline,
  IoRadioOutline,
  IoTrendingUpOutline,
  IoPhonePortraitOutline
} from 'react-icons/io5';
import { 
  WiDaySunny, 
  WiDayCloudy, 
  WiCloudy, 
  WiRain, 
  WiThunderstorm, 
  WiSnow, 
  WiFog, 
  WiNightClear, 
  WiStars,
  WiHumidity,
  WiStrongWind,
  WiBarometer,
  WiThermometer,
  WiMoonFull
} from 'react-icons/wi';
import { overviewLogic } from './overviewLogic.js';
import { useSettings } from '../../../../context/settingsContext.jsx';
import './OverviewPage.css';

// Helper to convert emoji or text condition to React Icon
const getWeatherIcon = (iconStr, size = 26) => {
  if (React.isValidElement(iconStr)) return iconStr;
  const str = String(iconStr || '').toLowerCase();

  if (str.includes('sun') || str.includes('☀️') || str.includes('clear') && !str.includes('night')) {
    return <WiDaySunny size={size} color="#f59e0b" />;
  }
  if (str.includes('partly') || str.includes('⛅') || str.includes('🌤')) {
    return <WiDayCloudy size={size} color="#60a5fa" />;
  }
  if (str.includes('cloud') || str.includes('☁')) {
    return <WiCloudy size={size} color="#94a3b8" />;
  }
  if (str.includes('rain') || str.includes('🌧') || str.includes('drizzle')) {
    return <WiRain size={size} color="#3b82f6" />;
  }
  if (str.includes('storm') || str.includes('thunder') || str.includes('⛈') || str.includes('⚡')) {
    return <WiThunderstorm size={size} color="#8b5cf6" />;
  }
  if (str.includes('snow') || str.includes('❄')) {
    return <WiSnow size={size} color="#06b6d4" />;
  }
  if (str.includes('fog') || str.includes('mist') || str.includes('🌫')) {
    return <WiFog size={size} color="#94a3b8" />;
  }
  if (str.includes('moon') || str.includes('🌙')) {
    return <WiNightClear size={size} color="#cbd5e1" />;
  }
  if (str.includes('star') || str.includes('✨')) {
    return <WiStars size={size} color="#fbbf24" />;
  }
  return <WiDayCloudy size={size} color="#60a5fa" />;
};

const OverviewPage = () => {
  const [state, setState] = useState(overviewLogic.initialState);
  const navigate = useNavigate();
  
  // Get conversion utilities from settings context
  const { 
    convertTemperature, 
    getTempUnit, 
    convertSpeed, 
    getSpeedUnit
  } = useSettings();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await overviewLogic.fetchAllData(state.currentLocation);
    setState(prev => ({ ...prev, ...data, loading: false }));
  };

  const handleLocationChange = (location) => {
    overviewLogic.handleLocationChange(location, setState);
  };

  const handleIconClick = (action) => {
    switch(action) {
      case 'micro-climate':
        navigate('/dashboard?page=radar');
        break;
      case 'weather-memory':
        navigate('/dashboard?page=history');
        break;
      case 'home-widget':
        alert('Home widget configuration will open in a new window');
        break;
      case 'moon-phase':
        alert('Moon phase details will be shown in a modal');
        break;
      default:
        console.log('Icon clicked:', action);
    }
  };

  const handleHourSelect = (hourData) => {
    overviewLogic.handleHourSelect(hourData, setState);
  };

  const handleRefresh = () => {
    overviewLogic.handleRefresh(state, setState);
  };

  const handleGPSLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          alert(`Your location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        },
        (err) => alert('Unable to get your location: ' + err.message)
      );
    } else {
      alert('Geolocation is not supported by your browser');
    }
  };

  const { loading, error, weatherData, hourlyData, selectedHour, currentLocation, forecastData } = state;

  if (loading) {
    return (
      <div className="overview-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading weather data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overview-page">
      {/* Location Selector */}
      <LocationSelector 
        currentLocation={currentLocation}
        onLocationChange={handleLocationChange}
        onGPSClick={handleGPSLocation}
      />

      {/* Weather Summary */}
      <WeatherSummary 
        weatherData={weatherData}
        onRefresh={handleRefresh}
        convertTemperature={convertTemperature}
        getTempUnit={getTempUnit}
        convertSpeed={convertSpeed}
        getSpeedUnit={getSpeedUnit}
      />

      {/* Hourly Forecast Section */}
      <HourlyForecastSection 
        hourlyData={hourlyData}
        selectedHour={selectedHour}
        city={currentLocation}
        onHourSelect={handleHourSelect}
        onRefresh={handleRefresh}
        convertTemperature={convertTemperature}
        getTempUnit={getTempUnit}
        convertSpeed={convertSpeed}
        getSpeedUnit={getSpeedUnit}
      />

      {/* 5-Day Forecast */}
      <FiveDayForecast 
        forecastData={forecastData}
        convertTemperature={convertTemperature}
        getTempUnit={getTempUnit}
      />

      {/* Features Grid */}
      <FeaturesGrid 
        features={overviewLogic.getFeatures()}
        onIconClick={handleIconClick}
      />

      {/* Data Actions */}
      <DataActions onRefresh={handleRefresh} />

      {/* Error Banner */}
      {error && <ErrorBanner error={error} />}
    </div>
  );
};

// ============ SUB-COMPONENTS ============

const LocationSelector = ({ currentLocation, onLocationChange, onGPSClick }) => (
  <div className="location-selector">
    <select 
      value={currentLocation}
      onChange={(e) => onLocationChange(e.target.value)}
      className="location-select"
    >
      <option value="Nairobi">Nairobi, Kenya</option>
      <option value="Mombasa">Mombasa, Kenya</option>
      <option value="London">London, UK</option>
      <option value="New York">New York, USA</option>
      <option value="Tokyo">Tokyo, Japan</option>
    </select>
    <button className="gps-btn" onClick={onGPSClick} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
      <IoLocationOutline size={18} /> Use My Location
    </button>
  </div>
);

const WeatherSummary = ({ 
  weatherData, 
  onRefresh, 
  convertTemperature, 
  getTempUnit, 
  convertSpeed, 
  getSpeedUnit 
}) => {
  const tempUnit = getTempUnit();
  const speedUnit = getSpeedUnit();
  
  // Get metrics with converted values
  const getConvertedMetrics = () => {
    if (!weatherData) return {};
    
    return {
      humidity: {
        icon: <WiHumidity size={24} color="#3b82f6" />,
        value: `${weatherData.humidity || '--'}%`,
        label: 'Humidity'
      },
      wind: {
        icon: <WiStrongWind size={24} color="#8b5cf6" />,
        value: `${convertSpeed(weatherData.windSpeed, 'ms')} ${speedUnit}`,
        label: 'Wind Speed'
      },
      pressure: {
        icon: <WiBarometer size={24} color="#f59e0b" />,
        value: `${weatherData.pressure || '--'} hPa`,
        label: 'Pressure'
      },
      uv: {
        icon: <WiDaySunny size={24} color="#f59e0b" />,
        value: weatherData.uvIndex || '--',
        label: 'UV Index',
        level: weatherData.uvLevel
      }
    };
  };

  const metrics = getConvertedMetrics();

  return (
    <div className="weather-summary">
      <div className="current-weather-card">
        <div className="card-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <WiDayCloudy size={28} color="#f59e0b" /> Current Weather
          </h2>
          <button className="refresh-icon" onClick={onRefresh} title="Refresh data" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IoRefreshOutline size={18} />
          </button>
        </div>
        <div className="temp">
          {convertTemperature(weatherData?.temperature, 'celsius')}{tempUnit}
        </div>
        <div className="condition">{weatherData?.condition}</div>
        <div className="location">
          {weatherData?.city}, {weatherData?.country}
        </div>
      </div>
      
      <div className="weather-metrics">
        {Object.entries(metrics).map(([key, metric]) => (
          <div key={key} className="metric-card">
            <span className="metric-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>{metric.icon}</span>
            <div className="metric-info">
              <div className="metric-value">{metric.value}</div>
              <div className="metric-label">{metric.label}</div>
              {metric.level && <div className="uv-level">{metric.level}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const HourlyForecastSection = ({ 
  hourlyData, 
  selectedHour, 
  city, 
  onHourSelect, 
  onRefresh,
  convertTemperature, 
  getTempUnit, 
  convertSpeed, 
  getSpeedUnit
}) => {
  const temperatureTrend = overviewLogic.calculateTemperatureTrend(hourlyData);

  return (
    <div className="hourly-forecast-section">
      <div className="section-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <IoTimeOutline size={20} color="#3b82f6" /> 24-Hour Forecast
        </h3>
        <div className="header-actions">
          <span className="location">{city}</span>
          <button className="refresh-btn" onClick={onRefresh} title="Refresh forecast" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <IoRefreshOutline size={18} />
          </button>
        </div>
      </div>

      {/* Hourly Timeline */}
      <div className="hourly-timeline">
        <div className="timeline-container">
          {hourlyData.slice(0, 12).map((hour) => (
            <HourItem
              key={hour.hour}
              hour={hour}
              isSelected={selectedHour?.hour === hour.hour}
              onClick={() => onHourSelect(hour)}
              convertTemperature={convertTemperature}
              getTempUnit={getTempUnit}
            />
          ))}
        </div>
        
        <div className="scroll-hint">
          <span className="scroll-icon">→</span>
          <span>Scroll for more hours</span>
        </div>
      </div>

      {/* Selected Hour Details */}
      {selectedHour && (
        <HourDetails 
          hour={selectedHour}
          convertTemperature={convertTemperature}
          getTempUnit={getTempUnit}
          convertSpeed={convertSpeed}
          getSpeedUnit={getSpeedUnit}
        />
      )}

      {/* Temperature Chart */}
      {temperatureTrend && (
        <TemperatureChart 
          hourlyData={temperatureTrend.slice(0, 12)}
          convertTemperature={convertTemperature}
          getTempUnit={getTempUnit}
        />
      )}

      <div className="forecast-note">
        <p>
          <strong>Note:</strong> Hourly forecasts are estimates based on current weather patterns 
          and may change. Updated every 15 minutes.
        </p>
      </div>
    </div>
  );
};

const HourItem = ({ hour, isSelected, onClick, convertTemperature, getTempUnit }) => {
  const tempUnit = getTempUnit();
  const convertedTemp = convertTemperature(hour.temperature, 'celsius');
  
  return (
    <div
      className={`timeline-hour ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
      title={`${hour.displayHour}: ${convertedTemp}${tempUnit}, ${hour.condition}`}
    >
      <div className="hour-time">{hour.displayHour}</div>
      <div className="hour-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {getWeatherIcon(hour.icon, 22)}
      </div>
      <div 
        className="hour-temp"
        style={{ color: overviewLogic.getTemperatureColor(hour.temperature) }}
      >
        {convertedTemp}°
      </div>
      {hour.precipitation > 0 && (
        <div className="precipitation-indicator" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
          <WiRain size={16} color="#3b82f6" />
          <span className="precipitation-value">{Math.round(hour.precipitation)}%</span>
        </div>
      )}
    </div>
  );
};

const HourDetails = ({ hour, convertTemperature, getTempUnit, convertSpeed, getSpeedUnit }) => {
  const tempUnit = getTempUnit();
  const speedUnit = getSpeedUnit();
  
  const details = [
    { key: 'temperature', icon: <WiThermometer size={22} color="#f59e0b" />, label: 'Temperature', value: `${convertTemperature(hour.temperature, 'celsius')}${tempUnit}` },
    { key: 'feelsLike', icon: <WiThermometer size={22} color="#ec4899" />, label: 'Feels Like', value: `${convertTemperature(hour.feelsLike, 'celsius')}${tempUnit}` },
    { key: 'humidity', icon: <WiHumidity size={22} color="#3b82f6" />, label: 'Humidity', value: `${hour.humidity}%` },
    { key: 'windSpeed', icon: <WiStrongWind size={22} color="#8b5cf6" />, label: 'Wind Speed', value: `${convertSpeed(hour.windSpeed, 'ms')} ${speedUnit}` },
    { key: 'precipitation', icon: <WiRain size={22} color="#06b6d4" />, label: 'Precipitation', value: `${hour.precipitation}%` },
    { key: 'uvIndex', icon: <WiDaySunny size={22} color="#f59e0b" />, label: 'UV Index', value: hour.uvIndex }
  ];
  
  return (
    <div className="hour-details">
      <div className="details-header">
        <h4>{hour.displayHour} Details</h4>
        {hour.hour === new Date().getHours() && (
          <span className="current-badge">Current</span>
        )}
      </div>
      
      <div className="details-grid">
        {details.map(item => (
          <div key={item.key} className="detail-card">
            <div className="detail-icon" style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</div>
            <div className="detail-info">
              <div className="detail-value">{item.value}</div>
              <div className="detail-label">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="condition-summary">
        <div className="condition-icon" style={{ display: 'flex', alignItems: 'center' }}>
          {getWeatherIcon(hour.icon, 32)}
        </div>
        <div className="condition-info">
          <h5>{hour.condition}</h5>
          <p>Weather conditions at {hour.displayHour}</p>
        </div>
      </div>
    </div>
  );
};

const TemperatureChart = ({ hourlyData, convertTemperature, getTempUnit }) => {
  const tempUnit = getTempUnit();
  
  return (
    <div className="temperature-chart">
      <h4>Temperature Trend</h4>
      <div className="chart-container">
        <div className="chart-line">
          {hourlyData.map((hour, index) => (
            <div key={index} className="chart-point">
              <div 
                className="point"
                style={{
                  bottom: `${hour.chartHeight}%`,
                  backgroundColor: overviewLogic.getTemperatureColor(hour.temperature)
                }}
                title={`${hour.displayHour}: ${convertTemperature(hour.temperature, 'celsius')}${tempUnit}`}
              ></div>
              <div className="point-label">{hour.displayHour}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="chart-legend">
        {['cold', 'cool', 'warm', 'hot'].map(type => (
          <div key={type} className="legend-item">
            <div className={`legend-color ${type}`}></div>
            <span>{type.charAt(0).toUpperCase() + type.slice(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const FiveDayForecast = ({ forecastData, convertTemperature, getTempUnit }) => {
  const forecast = overviewLogic.getFiveDayForecast(forecastData);
  const tempUnit = getTempUnit();
  
  if (!forecast.length) return null;

  return (
    <div className="five-day-forecast">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <IoCalendarOutline size={20} color="#3b82f6" /> 5-Day Forecast
      </h3>
      <div className="forecast-cards">
        {forecast.map((day, index) => (
          <div key={index} className="forecast-card">
            <div className="forecast-day">{day.day}</div>
            <div className="forecast-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {getWeatherIcon(day.icon, 28)}
            </div>
            <div className="forecast-temp">
              {convertTemperature(day.temperature, 'celsius')}{tempUnit}
            </div>
            <div className="forecast-condition">{day.condition}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const getFeatureIcon = (featureId) => {
  switch (featureId) {
    case 'moon-phase': return <WiMoonFull size={32} color="#f59e0b" />;
    case 'micro-climate': return <IoRadioOutline size={30} color="#3b82f6" />;
    case 'weather-memory': return <IoTrendingUpOutline size={30} color="#8b5cf6" />;
    case 'home-widget': return <IoPhonePortraitOutline size={30} color="#10b981" />;
    default: return <WiDaySunny size={30} color="#f59e0b" />;
  }
};

const FeaturesGrid = ({ features, onIconClick }) => (
  <div className="features-grid">
    {features.map(feature => (
      <div 
        key={feature.id}
        className="feature-card clickable" 
        onClick={() => onIconClick(feature.id)}
      >
        <div className="feature-icon" style={{ display: 'flex', alignItems: 'center' }}>
          {getFeatureIcon(feature.id)}
        </div>
        <h3>{feature.title}</h3>
        <p>{feature.desc}</p>
        {feature.extra && <div className="feature-extra">{feature.extra}</div>}
      </div>
    ))}
  </div>
);

const DataActions = ({ onRefresh }) => (
  <div className="data-actions">
    <button className="refresh-btn" onClick={onRefresh} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
      <IoRefreshOutline size={18} /> Refresh Data
    </button>
    <span className="last-updated">
      Last updated: {new Date().toLocaleTimeString()}
    </span>
  </div>
);

const ErrorBanner = ({ error }) => (
  <div className="error-banner">
    <span className="error-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
      <IoWarningOutline size={20} color="#dc2626" />
    </span>
    <span>{error}</span>
  </div>
);

export default OverviewPage;
