import React from 'react';
import { Link } from 'react-router-dom';
import { IoArrowBackOutline, IoMailOutline, IoSettingsOutline } from 'react-icons/io5';
import './AppInfoPage.css';

const AppInfoPage = () => (
  <main className="app-info-page">
    <div className="app-info-content">
      <header className="app-info-header">
        <div className="app-info-heading">
          <span className="app-info-icon" aria-hidden="true">
            <IoSettingsOutline size={20} />
          </span>
          <div>
            <p>Settings</p>
            <h1>App information</h1>
          </div>
        </div>
        <Link className="app-info-back-link" to="/home">
          <IoArrowBackOutline size={16} aria-hidden="true" />
          Weather
        </Link>
      </header>

      <section className="app-info-card" aria-labelledby="app-info-title">
        <div className="app-info-intro">
          <h2 id="app-info-title">SkyCast</h2>
          <p>Weather conditions, forecasts, and helpful daily insights.</p>
        </div>

        <dl className="app-info-list">
          <div>
            <dt>App version</dt>
            <dd>2.1.0</dd>
          </div>
          <div>
            <dt>Weather data</dt>
            <dd>OpenWeatherMap</dd>
          </div>
          <div>
            <dt>Developer</dt>
            <dd>Daniel Kamau</dd>
          </div>
          <div>
            <dt>Contact</dt>
            <dd>
              <a href="mailto:danielkamau.dev@gmail.com">
                <IoMailOutline size={15} aria-hidden="true" />
                danielkamau.dev@gmail.com
              </a>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  </main>
);

export default AppInfoPage;
