// Server Component: the static SVG globe (land dots and arcs). It paints with
// the HTML, so the hero is complete before any JavaScript runs, and it is the
// globe on phones and tablets, and when WebGL is off, motion is reduced,
// Save-Data is on or the device is low-end. Decoration only. Each arc carries
// its city id, so the journey can light up the arcs of the region in focus.

import { GLOBE_ARCS, GLOBE_DOT_LAYERS } from './globe-dots';

export function StaticGlobe() {
  return (
    <svg viewBox="0 0 1000 1000" aria-hidden="true" focusable="false" className="globe-svg">
      <defs>
        <radialGradient id="globe-body" cx="40%" cy="36%" r="66%">
          <stop offset="0%" stopColor="#26251f" />
          <stop offset="100%" stopColor="#141412" />
        </radialGradient>
      </defs>
      <circle cx="500" cy="500" r="400" fill="url(#globe-body)" />
      <circle cx="500" cy="500" r="400" fill="none" stroke="rgba(214,180,111,0.18)" strokeWidth="1.5" />
      <g fill="none" stroke="#c4bdae" strokeLinecap="round" strokeWidth="5.4">
        {GLOBE_DOT_LAYERS.map((layer, i) => (
          <path key={i} d={layer.d} opacity={layer.opacity} />
        ))}
      </g>
      <g className="globe-arcs" fill="none" stroke="#c9a35b" strokeLinecap="round" strokeWidth="2.6">
        {GLOBE_ARCS.map((arc) => (
          <path key={arc.id} className="globe-arc" data-arc={arc.id} d={arc.d} />
        ))}
      </g>
    </svg>
  );
}
