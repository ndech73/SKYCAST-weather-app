import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authUtils } from "../../utils/auth.js";
import DynamicBackground from "../../components/common/DynamicBackground/index.js";
import { useWeather } from "../../context/weatherContext.jsx";
import "./Intro.css";

function Intro() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const { isNight, conditionGroup, weatherCondition } = useWeather();

  useEffect(() => {
    const checkAuthAndRedirect = () => {
      try {
        // Check if user is authenticated using the simple utility
        const isAuth = authUtils.isAuthenticated();
        const userData = authUtils.getUserData();

        // Debug logging
        console.log("🔐 Authentication Check:");
        console.log("  - isAuthenticated:", isAuth);
        console.log("  - userId:", userData?.id);
        console.log("  - userEmail:", userData?.email);

        // Redirect into the application after 1.5s
        const timer = setTimeout(() => {
          if (!isAuth) {
            authUtils.setAuthentication({
              id: 'guest-user',
              username: 'Guest User',
              email: 'guest@skycast.app'
            });
          }
          console.log("✅ Navigating to /home");
          navigate("/home", { replace: true });
          setLoading(false);
        }, 1500);

        return () => clearTimeout(timer);

      } catch (error) {
        console.error("❌ Auth check error:", error);
        
        const timer = setTimeout(() => {
          navigate("/home", { replace: true });
          setLoading(false);
        }, 1500);

        return () => clearTimeout(timer);
      }
    };

    checkAuthAndRedirect();
  }, [navigate]);

  return (
    <div className="intro-container">
      <DynamicBackground
        isNight={isNight}
        conditionGroup={conditionGroup}
        condition={weatherCondition}
      />

      {/* Main content */}
      <img 
        src="/Copilot_20251115_114124.png"
        alt="SkyCast Logo" 
        className={`intro-logo ${loading ? 'logo-visible' : 'logo-fade-out'}`}
        onError={(e) => {
          console.error('Failed to load logo image');
          e.target.style.display = 'none';
        }}
      />
      
      <h1 className={`intro-title ${loading ? 'title-visible' : 'title-fade-out'}`}>
        SkyCast
      </h1>
      
      {/* Loading animation */}
      {loading && (
        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      )}
    </div>
  );
}

export default Intro;
