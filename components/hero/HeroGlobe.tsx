'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cities } from '@/content/cities';
import { GLOBE_MARKERS } from './globe-view';
import type { GlobeActive } from './types';

const WebGLGlobe = dynamic(() => import('./WebGLGlobe'), { ssr: false });

const byId = new Map(cities.map((c) => [c.id, c]));
const markerById = new Map(GLOBE_MARKERS.map((m) => [m.id, m]));
const DEFAULT_STATUS = 'Pick a city to see how our clocks line up.';
/** Phones: how long after load before the WebGL globe may start. */
const PHONE_SETTLE_MS = 3000;
/** Phones: no scrolling or tapping for this long before the WebGL globe starts. */
const INPUT_QUIET_MS = 1200;

type Mode = 'static' | 'webgl';
type Pinned = { id: string; source: 'list' | 'globe' } | null;

/** Static globe when motion is reduced, Save-Data is on or the device is low-end. */
function prefersStatic(): boolean {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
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

export function HeroGlobe({ staticGlobe }: { staticGlobe: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('static');
  const [webglReady, setWebglReady] = useState(false);
  const [listHover, setListHover] = useState<string | null>(null);
  const [listFocus, setListFocus] = useState<string | null>(null);
  const [globeHover, setGlobeHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<Pinned>(null);

  // Upgrade to WebGL after first paint, once the hero is in view and the browser is idle.
  // Starting WebGL compiles shaders in one long main-thread task. On phones that task
  // waits until the page has settled (a few seconds after load, and not while the
  // visitor is scrolling or tapping), or runs at once when the visitor touches the globe.
  useEffect(() => {
    if (prefersStatic()) return;
    const stage = stageRef.current;
    if (!stage) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const phone =
      window.matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) < 768;
    const settleMs = phone ? PHONE_SETTLE_MS : 0;

    let cancelled = false;
    let done = false;
    let inView = false;
    let settled = false;
    let lastInput = 0;
    let idleHandle = 0;
    let timer = 0;

    const upgrade = (touched: boolean) => {
      if (cancelled || done || (!touched && !inView)) return;
      done = true;
      cleanup();
      if (hasWebGL()) setMode('webgl');
    };
    const tryUpgrade = () => {
      if (cancelled || done || !inView || !settled) return;
      const quietFor = performance.now() - lastInput;
      if (phone && quietFor < INPUT_QUIET_MS) {
        window.clearTimeout(timer);
        timer = window.setTimeout(tryUpgrade, INPUT_QUIET_MS - quietFor + 50);
        return;
      }
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleHandle);
      if (w.requestIdleCallback) idleHandle = w.requestIdleCallback(() => upgrade(false), { timeout: 3000 });
      else idleHandle = window.setTimeout(() => upgrade(false), 1500);
    };
    const onLoad = () => {
      timer = window.setTimeout(() => {
        settled = true;
        tryUpgrade();
      }, settleMs);
    };
    const onInput = () => {
      lastInput = performance.now();
    };
    const onTouchGlobe = () => upgrade(true);

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      tryUpgrade();
    });
    io.observe(stage);
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    if (phone) {
      window.addEventListener('scroll', onInput, { passive: true });
      window.addEventListener('pointerdown', onInput, { passive: true });
      stage.addEventListener('pointerdown', onTouchGlobe, { passive: true });
    }

    function cleanup() {
      io.disconnect();
      window.removeEventListener('load', onLoad);
      window.removeEventListener('scroll', onInput);
      window.removeEventListener('pointerdown', onInput);
      stage?.removeEventListener('pointerdown', onTouchGlobe);
      window.clearTimeout(timer);
    }

    return () => {
      cancelled = true;
      cleanup();
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleHandle);
      window.clearTimeout(idleHandle);
    };
  }, []);

  const active: GlobeActive = useMemo(() => {
    if (listHover) return { id: listHover, source: 'list' };
    if (listFocus) return { id: listFocus, source: 'list' };
    if (globeHover) return { id: globeHover, source: 'globe' };
    return pinned;
  }, [listHover, listFocus, globeHover, pinned]);

  const onPointCity = useCallback((id: string | null, kind: 'hover' | 'tap') => {
    if (kind === 'hover') {
      setGlobeHover(id);
      return;
    }
    setPinned((current) => (id === null || current?.id === id ? null : { id, source: 'globe' }));
  }, []);

  const onReady = useCallback(() => setWebglReady(true), []);

  const activeCity = active ? byId.get(active.id) : undefined;
  const staticMarker = activeCity ? markerById.get(activeCity.id) : undefined;
  const showStaticLabel = mode === 'static' && !!staticMarker?.visible;

  return (
    <figure className="globe" data-globe-mode={mode === 'webgl' && webglReady ? 'webgl' : 'static'}>
      <div className="globe-stage" ref={stageRef} aria-hidden="true">
        <div className="globe-glow" />
        <div className="globe-layer globe-static" data-hidden={webglReady ? 'true' : 'false'}>
          {staticGlobe}
          {mode === 'static' && (
            <svg viewBox="0 0 1000 1000" className="globe-svg globe-markers" focusable="false">
              {GLOBE_MARKERS.filter((m) => m.visible).map((m) => {
                const city = byId.get(m.id);
                const isActive = active?.id === m.id;
                return (
                  <g key={m.id}>
                    {isActive && (
                      <circle cx={m.x} cy={m.y} r="22" fill="none" stroke="#d6b46f" strokeWidth="2" opacity="0.85" />
                    )}
                    <circle cx={m.x} cy={m.y} r={city?.home ? 11 : 8} fill="#dcb874" />
                    <circle
                      cx={m.x}
                      cy={m.y}
                      r="30"
                      fill="transparent"
                      className="globe-marker-hit"
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setGlobeHover(m.id)}
                      onPointerLeave={(e) => e.pointerType === 'mouse' && setGlobeHover(null)}
                      onClick={() => onPointCity(m.id, 'tap')}
                    />
                  </g>
                );
              })}
            </svg>
          )}
        </div>
        {mode === 'webgl' && (
          <WebGLGlobe active={active} labelRef={labelRef} onPointCity={onPointCity} onReady={onReady} />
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
          {activeCity?.label}
        </div>
      </div>
      <figcaption className="globe-caption">
        <ul className="city-list" aria-label="Cities on the globe">
          {cities.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className="city-btn"
                aria-pressed={pinned?.id === c.id}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setListHover(c.id)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setListHover(null)}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) setListFocus(c.id);
                }}
                onBlur={() => setListFocus(null)}
                onClick={() =>
                  setPinned((current) => (current?.id === c.id ? null : { id: c.id, source: 'list' }))
                }
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
        <p className="globe-status" aria-live="polite">
          {activeCity ? activeCity.detail : DEFAULT_STATUS}
        </p>
      </figcaption>
    </figure>
  );
}
