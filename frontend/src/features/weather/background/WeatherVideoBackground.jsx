import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getVideoConfig, WEATHER_CATEGORIES } from './weatherVideoMap.js';
import './WeatherVideoBackground.css';

/**
 * WeatherVideoBackground
 * Full-screen, continuously looping, weather-responsive video background with
 * a dual-layer crossfade engine, cinematic Ken Burns breathing motion, atmospheric
 * dynamic lighting overlays, day/night transitions, and scroll parallax depth.
 *
 * @param {string|object} condition - Current weather condition, code, or weatherData object
 * @param {boolean} [isNight] - Optional explicit day/night override
 */
const WeatherVideoBackground = ({ condition = 'Sunny', isNight }) => {
  const config = getVideoConfig(condition, isNight);

  // Dual-layer state for seamless crossfades
  const [activeLayer, setActiveLayer] = useState('A');
  const [layerASrc, setLayerASrc] = useState(config.videoSrc);
  const [layerBSrc, setLayerBSrc] = useState('');
  const [activeConfig, setActiveConfig] = useState(config);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  const videoRefA = useRef(null);
  const videoRefB = useRef(null);
  const transitionTimerRef = useRef(null);

  // Passive parallax scroll listener with RAF throttling
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrollY(window.scrollY || 0);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Play video safely handling browser autoplay policies
  const safePlay = useCallback(async (videoEl) => {
    if (!videoEl) return;
    try {
      videoEl.muted = true;
      videoEl.playsInline = true;
      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        await playPromise;
      }
    } catch (err) {
      console.warn('Weather video autoplay deferred by browser policy:', err.message);
    }
  }, []);

  // Update background when condition changes
  useEffect(() => {
    const newConfig = getVideoConfig(condition, isNight);
    
    // Check which layer is active and what video it is playing
    const currentActiveSrc = activeLayer === 'A' ? layerASrc : layerBSrc;

    // If condition maps to the exact same video asset, avoid reloading
    if (newConfig.videoSrc === currentActiveSrc) {
      setActiveConfig(newConfig);
      return;
    }

    // Prepare crossfade to the opposite layer
    const nextLayer = activeLayer === 'A' ? 'B' : 'A';
    const nextVideoEl = nextLayer === 'A' ? videoRefA.current : videoRefB.current;

    setActiveConfig(newConfig);
    setIsTransitioning(true);

    if (nextLayer === 'A') {
      setLayerASrc(newConfig.videoSrc);
    } else {
      setLayerBSrc(newConfig.videoSrc);
    }

    if (nextVideoEl) {
      nextVideoEl.currentTime = 0;
      safePlay(nextVideoEl);
    }

    // Switch active layer after a slight buffer to allow new video frames to render
    const switchTimer = setTimeout(() => {
      setActiveLayer(nextLayer);

      // After transition duration (1.2s), pause the old video to save CPU/battery
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = setTimeout(() => {
        const prevVideoEl = nextLayer === 'A' ? videoRefB.current : videoRefA.current;
        if (prevVideoEl) {
          try {
            prevVideoEl.pause();
          } catch (e) {
            // Ignore pause error
          }
        }
        setIsTransitioning(false);
      }, 1200);
    }, 100);

    return () => {
      clearTimeout(switchTimer);
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, [condition, isNight, activeLayer, layerASrc, layerBSrc, safePlay]);

  // Initial playback on mount
  useEffect(() => {
    const initialVideo = activeLayer === 'A' ? videoRefA.current : videoRefB.current;
    if (initialVideo) {
      safePlay(initialVideo);
    }
  }, [activeLayer, safePlay]);

  // Page visibility awareness: pause video when tab is hidden, resume when visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      const currentVideo = activeLayer === 'A' ? videoRefA.current : videoRefB.current;
      if (!currentVideo) return;

      if (document.hidden) {
        try {
          currentVideo.pause();
        } catch (e) {}
      } else {
        safePlay(currentVideo);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [activeLayer, safePlay]);

  // Calculate clamped subtle parallax offset (moves at ~12% speed of foreground)
  const parallaxOffsetY = Math.min(Math.max(scrollY * 0.12, 0), 45);

  return (
    <div 
      className="weather-video-container"
      style={{
        background: activeConfig.fallbackGradient,
        filter: isNight ? 'brightness(0.85) contrast(1.06)' : 'brightness(1.0) contrast(1.0)'
      }}
      aria-hidden="true"
    >
      {/* Video Viewport Wrapper with Parallax & Ken Burns motion */}
      <div 
        className="weather-video-viewport"
        style={{
          transform: `translate3d(0, -${parallaxOffsetY}px, 0)`
        }}
      >
        {/* Layer A Video */}
        <video
          ref={videoRefA}
          className={`weather-video-layer ${activeLayer === 'A' ? 'active' : 'inactive'}`}
          src={layerASrc || undefined}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={() => {
            if (activeLayer === 'A' || isTransitioning) {
              safePlay(videoRefA.current);
            }
          }}
        />

        {/* Layer B Video */}
        <video
          ref={videoRefB}
          className={`weather-video-layer ${activeLayer === 'B' ? 'active' : 'inactive'}`}
          src={layerBSrc || undefined}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={() => {
            if (activeLayer === 'B' || isTransitioning) {
              safePlay(videoRefB.current);
            }
          }}
        />
      </div>

      {/* Atmospheric Dynamic Lighting: Condition-specific Overlays */}
      {activeConfig.category === WEATHER_CATEGORIES.SUNNY && (
        <div className="weather-sunlight-beam" />
      )}
      {activeConfig.category === WEATHER_CATEGORIES.THUNDERSTORM && (
        <div className="weather-lightning-overlay" />
      )}
      {activeConfig.category === WEATHER_CATEGORIES.RAIN && (
        <div className="weather-rain-mist" />
      )}
      {activeConfig.category === WEATHER_CATEGORIES.CLEAR_NIGHT && (
        <div className="weather-moonlight-shimmer" />
      )}
      {(activeConfig.category === WEATHER_CATEGORIES.CLOUDY || activeConfig.category === WEATHER_CATEGORIES.FOGGY) && (
        <div className="weather-mist-drift" />
      )}

      {/* Layer 2: Subtle Ambient Lighting Glow matching condition */}
      <div 
        className="weather-ambient-glow"
        style={{
          background: activeConfig.glowColor || 'rgba(56, 189, 248, 0.25)'
        }}
      />

      {/* Layer 3: Contrast & Readability Vignette Overlay */}
      <div 
        className="weather-video-overlay"
        style={{
          backgroundColor: activeConfig.overlayColor || 'rgba(0, 0, 0, 0.35)'
        }}
      />

      {/* Layer 4: Micro-Grain texture for depth */}
      <div className="weather-video-grain" />
    </div>
  );
};

export default WeatherVideoBackground;
