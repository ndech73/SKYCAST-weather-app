import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook to smoothly interpolate between numeric values over a duration
 * using requestAnimationFrame and a cinematic deceleration curve (cubic-bezier(0.22, 1, 0.36, 1)).
 *
 * @param {number} targetValue - The destination number
 * @param {number} [duration=750] - Animation duration in milliseconds
 * @param {boolean} [round=true] - Whether to round to the nearest whole integer
 * @returns {number} The current animated value
 */
export const useAnimatedNumber = (targetValue, duration = 750, round = true) => {
  const [displayValue, setDisplayValue] = useState(targetValue ?? 0);
  const startValueRef = useRef(targetValue ?? 0);
  const startTimeRef = useRef(null);
  const frameRef = useRef(null);
  const targetRef = useRef(targetValue ?? 0);

  useEffect(() => {
    // Check for prefers-reduced-motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const numTarget = typeof targetValue === 'number' ? targetValue : parseFloat(targetValue);
    if (isNaN(numTarget)) return;

    if (prefersReducedMotion) {
      setDisplayValue(round ? Math.round(numTarget) : numTarget);
      targetRef.current = numTarget;
      return;
    }

    if (numTarget === targetRef.current) return;

    startValueRef.current = displayValue;
    targetRef.current = numTarget;
    startTimeRef.current = null;

    // Cubic-bezier deceleration curve: y = 1 - Math.pow(1 - t, 3.5)
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3.5);

    const animate = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);

      const nextVal = startValueRef.current + (targetRef.current - startValueRef.current) * easedProgress;
      setDisplayValue(round ? Math.round(nextVal) : nextVal);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [targetValue, duration, round]);

  return displayValue;
};

export default useAnimatedNumber;
