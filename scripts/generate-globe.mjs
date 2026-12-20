// Generates the static SVG globe used as the hero fallback (and first paint).
//
// It decodes the world texture that ships inside `cobe`, samples it on a
// spherical Fibonacci lattice (the same kind of lattice cobe draws), and
// projects the land dots, markers and arcs with the same maths cobe uses,
// so the static globe and the WebGL globe line up.
//
// Run: node scripts/generate-globe.mjs  (writes components/hero/globe-data.ts)

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { PI, sin, cos, sqrt, atan2, hypot, floor, round } = Math;

// --- 1. World texture from cobe -------------------------------------------
const cobeSrc = readFileSync(join(root, 'node_modules/cobe/dist/index.esm.js'), 'utf8');
const match = cobeSrc.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/);
if (!match) throw new Error('Could not find the world texture in cobe.');
const png = PNG.sync.read(Buffer.from(match[1], 'base64'));
const TW = png.width;
const TH = png.height;
const isLand = (lat, lon) => {
  const u = (lon + 180) / 360;
  const v = (90 - lat) / 180;
  const x = Math.min(TW - 1, Math.max(0, floor(u * TW)));
  const y = Math.min(TH - 1, Math.max(0, floor(v * TH)));
  return png.data[(y * TW + x) * 4] > 127;
};

if (process.argv.includes('--ascii')) {
  for (let y = 0; y < TH; y += 4) {
    let line = '';
    for (let x = 0; x < TW; x += 2) line += png.data[(y * TW + x) * 4] > 127 ? '#' : '.';
    console.log(line);
  }
  process.exit(0);
}

// --- 2. Cities (keep in sync with content/cities.ts) ----------------------
const CITIES = [
  { id: 'cebu', location: [10.3157, 123.8854] },
  { id: 'london', location: [51.5074, -0.1278] },
  { id: 'manchester', location: [53.4808, -2.2426] },
  { id: 'sydney', location: [-33.8688, 151.2093] },
  { id: 'melbourne', location: [-37.8136, 144.9631] },
  { id: 'auckland', location: [-36.8485, 174.7633] },
  { id: 'new-york', location: [40.7128, -74.006] },
];

// --- 3. Projection (mirrors cobe 2.x) --------------------------------------
const R = 0.8; // globe radius in cobe units (half the canvas = 1)
const MARKER_ELEVATION = 0.02; // keep in sync with the WebGL globe
const ARC_HEIGHT = 0.22; // keep in sync with the WebGL globe

// Default view: centred over the Bay of Bengal so Cebu, the UK and Australia
// are all on the visible side.
const VIEW_LAT = 18;
const VIEW_LON = 92;
const PHI = -PI / 2 - (VIEW_LON * PI) / 180;
const THETA = (VIEW_LAT * PI) / 180 * 0.75;

const to3D = ([lat, lon]) => {
  const a = (lat * PI) / 180;
  const r = (lon * PI) / 180 - PI;
  const o = cos(a);
  return [-o * cos(r), sin(a), o * sin(r)];
};

const project = (p) => {
  const cp = cos(PHI);
  const sp = sin(PHI);
  const x = cp * p[0] + sp * p[2];
  const y = p[1];
  const z = cp * p[2] - sp * p[0];
  const ct = cos(THETA);
  const st = sin(THETA);
  return { x, y: ct * y - st * z, z: st * y + ct * z };
};

// viewBox 0..1000, centre 500, cobe's canvas half-width = 500 units
const SIZE = 1000;
const toScreen = (q) => ({ sx: ((q.x + 1) / 2) * SIZE, sy: ((-q.y + 1) / 2) * SIZE });
const visible = (q) => q.z >= 0 || hypot(q.x, q.y) >= R;

// --- 4. Land dots on a spherical Fibonacci lattice -------------------------
const SAMPLES = 7000;
const buckets = [[], [], [], []]; // by facing ratio, for depth shading
for (let k = 0; k < SAMPLES; k++) {
  const y = 1 - (2 * (k + 0.5)) / SAMPLES;
  const r = sqrt(1 - y * y);
  const ang = 2 * PI * ((k * 0.618033988749895) % 1);
  const unit = [r * cos(ang), y, r * sin(ang)];
  const lat = (Math.asin(y) * 180) / PI;
  const lon = (atan2(-unit[2], unit[0]) * 180) / PI;
  if (!isLand(lat, lon)) continue;
  const q = project([unit[0] * R, unit[1] * R, unit[2] * R]);
  if (q.z <= 0.02) continue;
  const facing = q.z / R; // 0 at the limb, 1 facing the viewer
  const { sx, sy } = toScreen(q);
  const b = facing < 0.3 ? 0 : facing < 0.55 ? 1 : facing < 0.8 ? 2 : 3;
  buckets[b].push([round(sx), round(sy)]);
}

const pathFor = (pts) => {
  pts.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  let d = '';
  let px = 0;
  let py = 0;
  pts.forEach(([x, y], i) => {
    // relative moves keep the path short
    d += i === 0 ? `M${x} ${y}h0` : `m${x - px} ${y - py}h0`;
    px = x;
    py = y;
  });
  return d;
};

const DOT_LAYERS = buckets.map((pts, i) => ({
  opacity: [0.28, 0.45, 0.64, 0.82][i],
  d: pathFor(pts),
  count: pts.length,
}));

// --- 5. Markers -------------------------------------------------------------
const MARKERS = CITIES.map((c) => {
  const u = to3D(c.location);
  const q = project([u[0] * (R + MARKER_ELEVATION), u[1] * (R + MARKER_ELEVATION), u[2] * (R + MARKER_ELEVATION)]);
  const { sx, sy } = toScreen(q);
  return { id: c.id, x: +sx.toFixed(1), y: +sy.toFixed(1), visible: q.z >= 0 };
});

const cebu = CITIES[0];

// --- 5b. Region views for the globe journey --------------------------------
// One view per panel of the journey, centred between Cebu and the region so
// both ends of its arcs sit on the visible side of the globe. Keep the city
// lists in sync with `regions` in config/availability.ts.
const REGIONS = [
  { id: 'uk', cities: ['london', 'manchester'] },
  { id: 'anz', cities: ['sydney', 'melbourne', 'auckland'] },
  { id: 'us', cities: ['new-york'] },
];
const cityById = new Map(CITIES.map((c) => [c.id, c]));
const normalise = (v) => {
  const len = hypot(...v);
  return v.map((x) => x / len);
};
const addVec = (a, b) => a.map((v, i) => v + b[i]);
const REGION_VIEWS = Object.fromEntries(
  REGIONS.map((region) => {
    const centroid = normalise(region.cities.map((id) => to3D(cityById.get(id).location)).reduce(addVec, [0, 0, 0]));
    const mid = normalise(addVec(centroid, to3D(cebu.location)));
    const latRad = Math.asin(mid[1]);
    const lonRad = atan2(mid[2], -mid[0]) + PI; // inverse of to3D
    const phi = -PI / 2 - lonRad;
    const theta = Math.min(0.85, Math.max(-0.55, latRad * 0.75));
    return [region.id, { phi: +phi.toFixed(6), theta: +theta.toFixed(6) }];
  }),
);

// --- 6. Arcs (quadratic Bézier lifted above the surface, like cobe) --------
const ARCS = CITIES.slice(1).map((c) => {
  const a = to3D(cebu.location);
  const b = to3D(c.location);
  const d = R + MARKER_ELEVATION;
  const e = a.map((v) => v * d);
  const f = b.map((v) => v * d);
  const mid = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const len = hypot(...mid);
  const L = len > 1e-3 ? mid.map((v) => v / len) : [0, 1, 0];
  const ctrl = L.map((v) => v * (R + ARC_HEIGHT + MARKER_ELEVATION));
  const steps = 64;
  const segments = [];
  let current = [];
  for (let i = 0; i <= steps; i++) {
    const w = i / steps;
    const m = 1 - w;
    const p = [0, 1, 2].map((j) => m * m * e[j] + 2 * m * w * ctrl[j] + w * w * f[j]);
    const q = project(p);
    if (visible(q)) {
      const { sx, sy } = toScreen(q);
      current.push(`${sx.toFixed(1)} ${sy.toFixed(1)}`);
    } else if (current.length) {
      segments.push(current);
      current = [];
    }
  }
  if (current.length) segments.push(current);
  const dPath = segments
    .filter((s) => s.length > 1)
    .map((s) => `M${s[0]}L${s.slice(1).join(' ')}`)
    .join('');
  return { id: c.id, d: dPath };
});

// --- 7. Write the modules --------------------------------------------------
// globe-view.ts is small and shared with client code (WebGL globe, overlay).
// globe-dots.ts is large and only imported by a Server Component.
const header = `// Generated by scripts/generate-globe.mjs. Do not edit by hand.\n`;

const view = `${header}// Default view and the projected markers and arcs of the static globe
// (viewBox 0 0 1000 1000, globe radius 400).

export const GLOBE_VIEW = { phi: ${PHI.toFixed(6)}, theta: ${THETA.toFixed(6)} } as const;
export const GLOBE_MARKER_ELEVATION = ${MARKER_ELEVATION};
export const GLOBE_ARC_HEIGHT = ${ARC_HEIGHT};

export const GLOBE_MARKERS: ReadonlyArray<{ id: string; x: number; y: number; visible: boolean }> = ${JSON.stringify(MARKERS)};

/** Globe journey: the view for each panel (UK and Europe, Australia and NZ, the US). */
export const GLOBE_REGION_VIEWS: Readonly<Record<'uk' | 'anz' | 'us', { phi: number; theta: number }>> = ${JSON.stringify(REGION_VIEWS)};
`;

const dots = `${header}// Land dots (grouped by depth for shading) and arcs of the static globe.
// Server-only: rendered once into the HTML.

export const GLOBE_DOT_LAYERS: ReadonlyArray<{ opacity: number; d: string }> = ${JSON.stringify(
  DOT_LAYERS.map(({ opacity, d }) => ({ opacity, d })),
)};

export const GLOBE_ARCS: ReadonlyArray<{ id: string; d: string }> = ${JSON.stringify(ARCS)};
`;

writeFileSync(join(root, 'components/hero/globe-view.ts'), view);
writeFileSync(join(root, 'components/hero/globe-dots.ts'), dots);

// --- 8. The same globe as a standalone SVG file ------------------------------
// Used as a lazy-loaded decorative <img> in the final call to action.
const markerDots = MARKERS.filter((m) => m.visible)
  .map((m) => `<circle cx="${m.x}" cy="${m.y}" r="${m.id === 'cebu' ? 9 : 6.5}"/>`)
  .join('');
const svgFile =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">' +
  '<circle cx="500" cy="500" r="400" fill="none" stroke="#d6b46f" stroke-opacity=".18" stroke-width="1.5"/>' +
  `<g fill="none" stroke="#c4bdae" stroke-linecap="round" stroke-width="5.4">${DOT_LAYERS.map((l) => `<path opacity="${l.opacity}" d="${l.d}"/>`).join('')}</g>` +
  `<g fill="none" stroke="#c9a35b" stroke-linecap="round" stroke-width="2.6" opacity=".8">${ARCS.map((a) => `<path d="${a.d}"/>`).join('')}</g>` +
  `<g fill="#dcb56f">${markerDots}</g></svg>\n`;
writeFileSync(join(root, 'public/globe-dots.svg'), svgFile);
console.log(
  `globe-view.ts ${Buffer.byteLength(view)} bytes, globe-dots.ts ${Buffer.byteLength(dots)} bytes, ${DOT_LAYERS.reduce(
    (n, l) => n + l.count,
    0,
  )} dots. Texture ${TW}x${TH}.`,
);
console.log('markers', MARKERS.map((m) => `${m.id}:${m.visible ? 'front' : 'back'}`).join(' '));
