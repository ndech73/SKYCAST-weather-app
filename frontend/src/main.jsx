import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { SettingsProvider } from "./context/settingsContext.jsx";
import { WeatherProvider } from "./context/weatherContext.jsx";
import { AuthProvider } from "./context/authContext.jsx";
import "./styles/theme.css";
import "./styles/mobile.css";
import "./index.css";

// ✅ Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/ServiceWorker.js')
      .then(reg => {
        console.log('✅ Service Worker registered:', reg.scope)
      })
      .catch(err => {
        console.error('❌ Service Worker registration failed:', err)
      })
  })
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SettingsProvider>
      <WeatherProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </WeatherProvider>
    </SettingsProvider>
  </React.StrictMode>
);
