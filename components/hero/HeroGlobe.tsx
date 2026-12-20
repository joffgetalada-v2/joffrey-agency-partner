'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cities } from '@/content/cities';
import { regions, type RegionId } from '@/config/availability';
import { GLOBE_MARKERS } from './globe-view';

const WebGLGlobe = dynamic(() => import('./WebGLGlobe'), { ssr: false });

const byId = new Map(cities.map((c) => [c.id, c]));
const markerById = new Map(GLOBE_MARKERS.map((m) => [m.id, m]));
const regionById = new Map(regions.map((r) => [r.id, r]));
/** The WebGL globe only runs where the journey is pinned (1024 px and wider). */
const WIDE = '(min-width: 1024px)';
/**
 * Starting WebGL compiles shaders in one long main-thread task, so it waits
 * until the visitor has stopped scrolling for this long.
 */
const SCROLL_QUIET_MS = 900;

type Mode = 'static' | 'webgl';

/**
 * Static globe on phones and tablets, when motion is reduced, Save-Data is on
 * or the device is low-end.
 */
function prefersStatic(): boolean {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (!window.matchMedia(WIDE).matches) return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) return true;
  return false;
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * The region panel in focus. The scroll script sets data-region on the
 * journey section and fires `journey:region` on the document when it changes.
 */
function useRegion(): RegionId | null {
  const [region, setRegion] = useState<RegionId | null>(null);
  useEffect(() => {
    const read = () => {
      const value = document.querySelector('[data-journey]')?.getAttribute('data-region') ?? '';
      setRegion(regionById.has(value as RegionId) ? (value as RegionId) : null);
    };
    read();
    document.addEventListener('journey:region', read);
    return () => document.removeEventListener('journey:region', read);
  }, []);
  return region;
}

export function HeroGlobe({ staticGlobe }: { staticGlobe: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('static');
  const [webglReady, setWebglReady] = useState(false);
  const [pointed, setPointed] = useState<string | null>(null);
  const region = useRegion();

  // Upgrade to WebGL after first paint: wide screens only, once the globe is in
  // view, the page has loaded, the visitor isn't scrolling and the browser is idle.
  useEffect(() => {
    if (prefersStatic()) return;
    const stage = stageRef.current;
    if (!stage) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let cancelled = false;
    let done = false;
    let inView = false;
    let loaded = false;
    let lastScroll = 0;
    let idleHandle = 0;
    let timer = 0;

    const quietFor = () => performance.now() - lastScroll;
    const upgrade = () => {
      if (cancelled || done || !inView) return;
      if (quietFor() < SCROLL_QUIET_MS) {
        schedule();
        return;
      }
      done = true;
      cleanup();
      if (hasWebGL()) setMode('webgl');
    };
    function schedule() {
      if (cancelled || done || !inView || !loaded) return;
      window.clearTimeout(timer);
      const wait = SCROLL_QUIET_MS - quietFor();
      if (wait > 0) {
        timer = window.setTimeout(schedule, wait + 30);
        return;
      }
      if (w.requestIdleCallback) {
        w.cancelIdleCallback?.(idleHandle);
        idleHandle = w.requestIdleCallback(upgrade, { timeout: 2000 });
      } else {
        timer = window.setTimeout(upgrade, 200);
      }
    }
    const onLoad = () => {
      loaded = true;
      schedule();
    };
    const onScroll = () => {
      lastScroll = performance.now();
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    });
    io.observe(stage);
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    function cleanup() {
      io.disconnect();
      window.removeEventListener('load', onLoad);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
      w.cancelIdleCallback?.(idleHandle);
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  const onPointCity = useCallback((id: string | null, kind: 'hover' | 'tap') => {
    setPointed((current) => (kind === 'tap' && current === id ? null : id));
  }, []);
  const onReady = useCallback(() => setWebglReady(true), []);

  // The label follows the city the visitor points at, else the region in focus.
  const labelId = pointed ?? (region ? regionById.get(region)?.cities[0] ?? null : null);
  const labelCity = labelId ? byId.get(labelId) : undefined;
  const staticMarker = labelCity ? markerById.get(labelCity.id) : undefined;
  const showStaticLabel = mode === 'static' && !!staticMarker?.visible;

  return (
    <div className="globe" data-globe-mode={mode === 'webgl' && webglReady ? 'webgl' : 'static'}>
      <div className="globe-stage" ref={stageRef} aria-hidden="true">
        <div className="globe-glow" />
        <div className="globe-layer globe-static" data-hidden={webglReady ? 'true' : 'false'}>
          {staticGlobe}
          <svg viewBox="0 0 1000 1000" className="globe-svg globe-markers" focusable="false">
            {GLOBE_MARKERS.filter((m) => m.visible).map((m) => (
              <circle
                key={m.id}
                className="globe-dot"
                data-city={m.id}
                cx={m.x}
                cy={m.y}
                r={byId.get(m.id)?.home ? 11 : 8}
                fill="#dcb874"
              />
            ))}
          </svg>
        </div>
        {mode === 'webgl' && (
          <WebGLGlobe
            region={region}
            label={labelId}
            labelRef={labelRef}
            onPointCity={onPointCity}
            onReady={onReady}
          />
        )}
        <div
          ref={labelRef}
          className="globe-label"
          data-show={mode === 'static' ? String(showStaticLabel) : 'false'}
          style={
            mode === 'static' && staticMarker
              ? {
                  left: `${staticMarker.x / 10}%`,
                  top: `${staticMarker.y / 10}%`,
                  transform: 'translate(-50%, calc(-100% - 14px))',
                }
              : undefined
          }
        >
          {labelCity?.label}
        </div>
      </div>
    </div>
  );
}
