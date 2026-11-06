import React from 'react';
import { useAnimatedNumber } from '../../../hooks/index.js';

/**
 * AnimatedTemperature
 * Cinematic temperature display that smoothly counts up/down when values change
 * without jarring instant changes or resetting components.
 *
 * @param {number|string} value - Current temperature
 * @param {string} [unit='°'] - Temperature unit (default '°')
 * @param {string} [className=''] - Additional CSS classes
 */
const AnimatedTemperature = ({ value, unit = '°', className = '' }) => {
  const animatedValue = useAnimatedNumber(value ?? 0, 800, true);

  return (
    <span className={`animated-temperature ${className}`}>
      {animatedValue}{unit}
    </span>
  );
};

export default AnimatedTemperature;
