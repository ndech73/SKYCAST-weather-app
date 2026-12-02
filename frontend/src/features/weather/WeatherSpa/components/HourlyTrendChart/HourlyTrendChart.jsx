import React, { useState, useRef, useMemo } from 'react';
import { LuTrendingUp, LuCloudRain, LuDroplets } from 'react-icons/lu';
import './HourlyTrendChart.css';

/**
 * HourlyTrendChart
 * Dedicated interactive SVG Line Graph visualizing 24-hour temperature progression
 * and precipitation probability across cubic Bézier splines with interactive hover tooltips.
 */
const HourlyTrendChart = ({ hourly = [], tempUnit = '°C' }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const svgRef = useRef(null);

  // SVG Coordinate Constants
  const svgWidth = 800;
  const svgHeight = 220;
  const padLeft = 40;
  const padRight = 35;
  const padTop = 45;
  const padBottom = 48;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const baselineY = svgHeight - padBottom;

  // Process Hourly Data Points
  const { points, splinePath, areaPath, minTemp, maxTemp } = useMemo(() => {
    if (!hourly || hourly.length === 0) {
      return { points: [], splinePath: '', areaPath: '', minTemp: 0, maxTemp: 0 };
    }

    // Format temperatures
    const formatted = hourly.map((h) => ({
      ...h,
      displayTemp: tempUnit === '°F' ? Math.round(h.temp * 9 / 5 + 32) : Math.round(h.temp)
    }));

    const temps = formatted.map((d) => d.displayTemp);
    const minT = Math.min(...temps) - 2;
    const maxT = Math.max(...temps) + 2;
    const tempRange = maxT - minT || 1;

    // Map each item to (x, y) coordinates
    const stepX = plotWidth / (formatted.length - 1);
    const pts = formatted.map((item, i) => {
      const x = padLeft + i * stepX;
      const y = padTop + plotHeight - ((item.displayTemp - minT) / tempRange) * plotHeight;
      return {
        ...item,
        x,
        y,
        index: i
      };
    });

    // Generate smooth Cubic Bézier Spline path
    let spline = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const curr = pts[i];
      const next = pts[i + 1];
      const cp1X = curr.x + (next.x - curr.x) * 0.45;
      const cp1Y = curr.y;
      const cp2X = next.x - (next.x - curr.x) * 0.45;
      const cp2Y = next.y;
      spline += ` C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${next.x} ${next.y}`;
    }

    // Area path beneath curve
    const area = `${spline} L ${pts[pts.length - 1].x} ${baselineY} L ${pts[0].x} ${baselineY} Z`;

    return {
      points: pts,
      splinePath: spline,
      areaPath: area,
      minTemp: Math.min(...temps),
      maxTemp: Math.max(...temps)
    };
  }, [hourly, tempUnit, plotWidth, plotHeight, baselineY]);

  // Handle pointer hover / touch scrubber
  const handlePointerScrub = (clientX) => {
    if (!svgRef.current || points.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relativeX = (clientX - rect.left) * (svgWidth / rect.width);

    // Find closest data point
    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < points.length; i++) {
      const diff = Math.abs(points[i].x - relativeX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }
    setHoveredIndex(closestIdx);
  };

  const handleMouseMove = (e) => handlePointerScrub(e.clientX);
  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      handlePointerScrub(e.touches[0].clientX);
    }
  };

  const activePoint = hoveredIndex !== null && points[hoveredIndex] ? points[hoveredIndex] : null;

  // Key interval indices to highlight labels (every 3rd or 4th hour)
  const isKeyInterval = (index) => index === 0 || index % 3 === 0;

  return (
    <article className="glass-panel hourly-chart-panel" aria-label="24-Hour Trend Line Graph">
      {/* Chart Panel Header */}
      <div className="chart-panel-header">
        <div className="chart-title-cluster">
          <div className="chart-title-row">
            <LuTrendingUp className="chart-header-icon" />
            <h2 className="chart-title-text">24-Hour Temperature & Rain Trend</h2>
          </div>
          <span className="chart-legend-line">
            <span className="legend-chip temp-chip">── Temp Curve</span>
            <span className="legend-chip rain-chip">▪▪ Rain Prob (%)</span>
          </span>
        </div>

        {/* High / Low Summary Badge */}
        <div className="chart-stats-summary">
          <span className="stat-pill">
            Peak: <strong>{maxTemp}°</strong>
          </span>
          <span className="stat-pill">
            Low: <strong>{minTemp}°</strong>
          </span>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="chart-svg-wrapper">
        <svg
          ref={svgRef}
          className="hourly-svg-canvas"
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          preserveAspectRatio="none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIndex(null)}
          onTouchMove={handleTouchMove}
          onTouchEnd={() => setHoveredIndex(null)}
        >
          <defs>
            {/* Luminous Fill Gradient beneath spline */}
            <linearGradient id="trendAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#0284c7" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
            </linearGradient>

            {/* Spline Stroke Gradient */}
            <linearGradient id="splineStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>

            {/* Rain Bar Gradient */}
            <linearGradient id="rainBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Grid Baseline */}
          <line
            x1={padLeft}
            y1={baselineY}
            x2={svgWidth - padRight}
            y2={baselineY}
            className="chart-baseline-grid"
          />

          {/* Secondary Precipitation Probability Bars (Along Bottom Axis) */}
          {points.map((pt) => {
            const barMaxHeight = 32;
            const barH = (pt.pop / 100) * barMaxHeight;
            if (barH <= 1) return null;
            return (
              <rect
                key={`rain-${pt.index}`}
                x={pt.x - 4}
                y={baselineY - barH}
                width={8}
                height={barH}
                rx={2.5}
                fill="url(#rainBarGrad)"
                className="rain-prob-bar"
              />
            );
          })}

          {/* Glowing Translucent Gradient Area Beneath Curve */}
          {areaPath && (
            <path d={areaPath} fill="url(#trendAreaGradient)" className="spline-area-fill" />
          )}

          {/* Continuous Cubic Bézier Spline Curve */}
          {splinePath && (
            <path
              d={splinePath}
              fill="none"
              stroke="url(#splineStrokeGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="spline-curve-line"
            />
          )}

          {/* Key Interval Nodes & Static Value Labels */}
          {points.map((pt) => {
            if (!isKeyInterval(pt.index)) return null;
            return (
              <g key={`marker-${pt.index}`} className="chart-node-group">
                {pt.index === 0 && (
                  <circle cx={pt.x} cy={pt.y} r="7" className="chart-now-halo" />
                )}
                {/* Node Dot on Curve */}
                <circle cx={pt.x} cy={pt.y} r={pt.index === 0 ? '4.8' : '4'} className="chart-spline-node" />
                {/* Static Temp Label directly above */}
                <text x={pt.x} y={pt.y - 12} textAnchor="middle" className="chart-node-text">
                  {pt.displayTemp}°
                </text>
                {/* Hourly Time Label along bottom axis */}
                <text x={pt.x} y={baselineY + 20} textAnchor="middle" className="chart-time-label">
                  {pt.time}
                </text>
                {/* Rain Probability text if > 20% */}
                {pt.pop >= 20 && (
                  <text x={pt.x} y={baselineY + 34} textAnchor="middle" className="chart-pop-label">
                    {pt.pop}%
                  </text>
                )}
              </g>
            );
          })}

          {/* Interactive Hover / Touch Scrubber & Tooltip Indicator */}
          {activePoint && (
            <g className="scrubber-active-group">
              {/* Vertical Dashed Scrubber Line */}
              <line
                x1={activePoint.x}
                y1={padTop - 10}
                x2={activePoint.x}
                y2={baselineY}
                className="scrubber-vertical-line"
              />
              {/* Highlighted Pulsing Halo on Curve */}
              <circle cx={activePoint.x} cy={activePoint.y} r="10" className="scrubber-halo-outer" />
              <circle cx={activePoint.x} cy={activePoint.y} r="5" className="scrubber-halo-inner" />
            </g>
          )}
        </svg>

        {/* Interactive Floating Glassmorphism Tooltip */}
        {activePoint && (
          <div
            className="interactive-chart-tooltip"
            style={{
              left: `${(activePoint.x / svgWidth) * 100}%`
            }}
          >
            <div className="tooltip-time-badge">{activePoint.time}</div>
            <div className="tooltip-temp-line">
              <span className="tooltip-temp-val">{activePoint.displayTemp}°</span>
              <span className="tooltip-cond-tag">{activePoint.condition}</span>
            </div>
            <div className="tooltip-rain-line">
              <LuCloudRain size={12} /> Rain: <strong>{activePoint.pop}%</strong>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default HourlyTrendChart;
