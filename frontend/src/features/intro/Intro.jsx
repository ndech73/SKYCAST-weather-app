import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext.jsx";
import DynamicBackground from "../../components/common/DynamicBackground/index.js";
import { useWeather } from "../../context/weatherContext.jsx";
import "./Intro.css";

function Intro() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const { isNight, conditionGroup, weatherCondition } = useWeather();
  const { user, status } = useAuth();

  useEffect(() => {
    if (status === 'loading') return undefined;
    const timer = setTimeout(() => {
      navigate(user ? '/home' : '/login', { replace: true });
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [navigate, status, user]);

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
