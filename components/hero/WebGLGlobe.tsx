'use client';

// The WebGL globe (cobe). Loaded with next/dynamic (ssr: false) only after the
// hero is in view and the browser is idle. Decoration only: the canvas is
// aria-hidden and every label it shows also exists as HTML text.

import createGlobe from 'cobe';
import { useEffect, useRef, type RefObject } from 'react';
import { cities } from '@/content/cities';
import { GLOBE_ARC_HEIGHT, GLOBE_MARKER_ELEVATION, GLOBE_VIEW } from './globe-view';
import { anglesFor, nearestAngle, projectLocation } from './globe-math';
import type { GlobeActive } from './types';

type Props = {
  active: GlobeActive;
  labelRef: RefObject<HTMLDivElement | null>;
  onPointCity: (id: string | null, kind: 'hover' | 'tap') => void;
  onReady: () => void;
};

const AUTO_SPEED = 0.00009; // radians per ms: about 70 s per turn
const ROTATE_MS = 600;
const MAX_CANVAS_PX = 1600;
const THETA_MIN = -0.55;
const THETA_MAX = 0.85;

const home = cities.find((c) => c.home) ?? cities[0];
const byId = new Map(cities.map((c) => [c.id, c]));
const others = cities.filter((c) => !c.home);

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Anim = { fromPhi: number; toPhi: number; fromTheta: number; toTheta: number; start: number };

export default function WebGLGlobe({ active, labelRef, onPointCity, onReady }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<GlobeActive>(active);
  const callbacks = useRef({ onPointCity, onReady });
  const stateRef = useRef({
    phi: GLOBE_VIEW.phi as number,
    theta: GLOBE_VIEW.theta as number,
    vel: 0,
    dragging: false,
    hovering: false,
    anim: null as Anim | null,
  });

  useEffect(() => {
    callbacks.current = { onPointCity, onReady };
  });

  // Rotate to a city picked from the list (not when pointing at the globe itself).
  useEffect(() => {
    activeRef.current = active;
    if (!active || active.source !== 'list') return;
    const city = byId.get(active.id);
    if (!city) return;
    const st = stateRef.current;
    const target = anglesFor(city.location);
    st.vel = 0;
    st.anim = {
      fromPhi: st.phi,
      toPhi: nearestAngle(st.phi, target.phi),
      fromTheta: st.theta,
      toTheta: clamp(target.theta * 0.65, THETA_MIN, THETA_MAX),
      start: performance.now(),
    };
  }, [active]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const st = stateRef.current;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const phone = coarse && Math.min(window.screen.width, window.screen.height) < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
    let size = host.clientWidth || 480;
    const drawSize = () => Math.max(1, Math.floor(Math.min(size, MAX_CANVAS_PX / dpr)));

    const arcsAt = (p: number) =>
      others.map((c, i) => ({
        from: home.location,
        to: c.location,
        progress: clamp((p - i * 0.08) / 0.6, 0, 1),
      }));

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: drawSize(),
      height: drawSize(),
      phi: st.phi,
      theta: st.theta,
      dark: 1,
      diffuse: 1.1,
      scale: 1,
      mapSamples: 15000,
      mapBrightness: 3.1,
      mapBaseBrightness: 0,
      baseColor: [0.3, 0.285, 0.258],
      markerColor: [0.86, 0.71, 0.44],
      glowColor: [0.2, 0.18, 0.14],
      arcColor: [0.76, 0.6, 0.33],
      arcWidth: 0.55,
      arcHeight: GLOBE_ARC_HEIGHT,
      markerElevation: GLOBE_MARKER_ELEVATION,
      markers: cities.map((c) => ({ location: c.location, size: c.home ? 0.06 : 0.042 })),
      arcs: arcsAt(0),
      opacity: 0.95,
    });

    let raf = 0;
    let running = false;
    let last = 0;
    let frames = 0;
    let introStart = 0;
    let inView = true;
    let hoverId: string | null = null;

    const placeLabel = () => {
      const el = labelRef.current;
      if (!el) return;
      const act = activeRef.current;
      const city = act ? byId.get(act.id) : undefined;
      if (!city) {
        if (el.dataset.show !== 'false') el.dataset.show = 'false';
        return;
      }
      const pos = projectLocation(city.location, st.phi, st.theta, GLOBE_MARKER_ELEVATION);
      const show = pos.visible ? 'true' : 'false';
      if (el.dataset.show !== show) el.dataset.show = show;
      const half = el.offsetWidth / 2;
      const x = clamp(pos.x * size, half + 4, size - half - 4);
      const y = Math.max(pos.y * size, el.offsetHeight + 18);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, calc(-100% - 14px))`;
    };

    const frame = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      if (!introStart) introStart = t;
      const act = activeRef.current;

      if (st.anim) {
        const k = Math.min(1, (t - st.anim.start) / ROTATE_MS);
        const e = easeInOut(k);
        st.phi = st.anim.fromPhi + (st.anim.toPhi - st.anim.fromPhi) * e;
        st.theta = st.anim.fromTheta + (st.anim.toTheta - st.anim.fromTheta) * e;
        if (k >= 1) st.anim = null;
      } else if (!st.dragging) {
        const holding = act !== null || st.hovering;
        if (!holding) st.phi += AUTO_SPEED * dt;
        if (st.vel) {
          st.phi += st.vel;
          st.vel *= 0.92;
          if (Math.abs(st.vel) < 1e-5) st.vel = 0;
        }
        if (!holding) st.theta += (GLOBE_VIEW.theta - st.theta) * Math.min(1, dt / 1200);
      }

      const p = (t - introStart) / 1100;
      if (p <= 1.1) {
        globe.update({ phi: st.phi, theta: st.theta, arcs: arcsAt(Math.min(1, p)) });
      } else {
        globe.update({ phi: st.phi, theta: st.theta });
      }
      placeLabel();

      frames += 1;
      if (frames === 2) {
        host.dataset.ready = 'true';
        callbacks.current.onReady();
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || !inView || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // Pause when the hero is off-screen or the tab is hidden.
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(host);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    const ro = new ResizeObserver(() => {
      const next = host.clientWidth;
      if (!next || next === size) return;
      size = next;
      globe.update({ width: drawSize(), height: drawSize() });
    });
    ro.observe(host);

    // Pointer: drag to rotate, hover or tap a marker for its label.
    const cityAt = (clientX: number, clientY: number, radius: number) => {
      const rect = host.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      let best: string | null = null;
      let bestD = Infinity;
      for (const c of cities) {
        const pos = projectLocation(c.location, st.phi, st.theta, GLOBE_MARKER_ELEVATION);
        if (!pos.visible) continue;
        const d = Math.hypot((pos.x - x) * rect.width, (pos.y - y) * rect.height);
        if (d < bestD) {
          bestD = d;
          best = c.id;
        }
      }
      return bestD <= radius ? best : null;
    };

    let down: { id: number; x: number; y: number; phi: number; theta: number; moved: boolean } | null = null;
    let lastX = 0;
    let lastT = 0;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, phi: st.phi, theta: st.theta, moved: false };
      lastX = e.clientX;
      lastT = e.timeStamp;
      st.vel = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (down && e.pointerId === down.id) {
        const dx = e.clientX - down.x;
        const dy = e.clientY - down.y;
        if (!down.moved && Math.hypot(dx, dy) > 6) {
          down.moved = true;
          st.dragging = true;
          st.anim = null;
          host.dataset.dragging = 'true';
          try {
            host.setPointerCapture(e.pointerId);
          } catch {
            /* capture is best effort */
          }
        }
        if (down.moved) {
          st.phi = down.phi + (dx / size) * Math.PI;
          st.theta = clamp(down.theta + (dy / size) * 1.2, THETA_MIN, THETA_MAX);
          const dtMove = Math.max(1, e.timeStamp - lastT);
          st.vel = ((e.clientX - lastX) / size) * Math.PI * (16 / dtMove);
          lastX = e.clientX;
          lastT = e.timeStamp;
        }
        return;
      }
      if (e.pointerType === 'mouse') {
        const id = cityAt(e.clientX, e.clientY, 18);
        if (id !== hoverId) {
          hoverId = id;
          callbacks.current.onPointCity(id, 'hover');
        }
      }
    };

    const endDrag = (e: PointerEvent, cancelled: boolean) => {
      if (!down || e.pointerId !== down.id) return;
      if (!down.moved && !cancelled) {
        const id = cityAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 18 : 30);
        callbacks.current.onPointCity(id, 'tap');
      }
      if (e.timeStamp - lastT > 80) st.vel = 0;
      st.dragging = false;
      host.dataset.dragging = 'false';
      down = null;
    };
    const onUp = (e: PointerEvent) => endDrag(e, false);
    const onCancel = (e: PointerEvent) => endDrag(e, true);
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') st.hovering = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      st.hovering = false;
      if (hoverId) {
        hoverId = null;
        callbacks.current.onPointCity(null, 'hover');
      }
    };

    host.addEventListener('pointerdown', onDown);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerup', onUp);
    host.addEventListener('pointercancel', onCancel);
    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointerleave', onLeave);

    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onCancel);
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      globe.destroy();
      host.replaceChildren();
      delete host.dataset.ready;
    };
  }, [labelRef]);

  return <div ref={hostRef} className="globe-layer globe-webgl" data-ready="false" />;
}
