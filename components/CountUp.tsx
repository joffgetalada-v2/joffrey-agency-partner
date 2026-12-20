'use client';

import { useEffect, useRef } from 'react';

/**
 * Renders the final number on the server (so it is correct without JS, for
 * search engines and in print), then counts up from zero the first time it
 * scrolls into view. The number only drops to zero just before it comes on
 * screen, so anything that reads the page without scrolling sees the real
 * value. Skipped with reduced motion, when it is already on screen, and when
 * the page is printed.
 */
export function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const text = el.firstChild;
    const write = (n: number) => {
      if (text) text.nodeValue = `${n}${suffix}`;
    };
    let state: 'idle' | 'armed' | 'done' = 'idle';
    let raf = 0;

    const finish = () => {
      state = 'done';
      cancelAnimationFrame(raf);
      prep.disconnect();
      go.disconnect();
      write(value);
    };

    // Just below the fold: drop to zero, ready to count.
    const prep = new IntersectionObserver(
      ([entry]) => {
        if (state !== 'idle' || !entry.isIntersecting) return;
        const r = entry.boundingClientRect;
        if (r.top < window.innerHeight && r.bottom > 0) {
          finish(); // already on screen: keep the real number
          return;
        }
        state = 'armed';
        prep.disconnect();
        write(0);
      },
      { rootMargin: '0px 0px 25% 0px' },
    );

    // Properly in view: count up over 600 ms.
    const go = new IntersectionObserver(
      ([entry]) => {
        if (state === 'done' || !entry.isIntersecting) return;
        go.disconnect();
        if (state !== 'armed') {
          finish();
          return;
        }
        state = 'done';
        const start = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - start) / 600);
          write(Math.round(value * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );

    prep.observe(el);
    go.observe(el);
    window.addEventListener('beforeprint', finish);
    return () => {
      window.removeEventListener('beforeprint', finish);
      finish();
    };
  }, [value, suffix]);

  return (
    // data-final reserves the width of the final number (see .count::after),
    // so nothing moves while it counts.
    <span ref={ref} className="count" data-final={`${value}${suffix}`}>
      {`${value}${suffix}`}
    </span>
  );
}
