import React, { useEffect, useRef, useState } from 'react';

export default function AnimatedCounter({ value = 0, suffix = '', decimals = 0 }) {
  const [display, setDisplay] = useState(value);
  const hasAnimated = useRef(false);
  const elRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 1200;
          const start = performance.now();
          const target = Number(value) || 0;

          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(target * eased);
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setDisplay(target);
            }
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 }
    );

    if (elRef.current) observer.observe(elRef.current);
    return () => observer.disconnect();
  }, [value]);

  const formatted =
    decimals > 0 || !Number.isInteger(Number(value))
      ? Number(display).toFixed(1)
      : Math.round(Number(display)).toLocaleString();

  return (
    <span ref={elRef}>
      {formatted}
      {suffix}
    </span>
  );
}
