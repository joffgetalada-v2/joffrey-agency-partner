// Projection maths that mirror cobe 2.x, so HTML labels and hit-testing line
// up with the markers cobe draws. Coordinates come back in 0..1 of the canvas.

const { PI, sin, cos, hypot } = Math;
export const GLOBE_RADIUS = 0.8;

export function latLonTo3D([lat, lon]: [number, number]): [number, number, number] {
  const a = (lat * PI) / 180;
  const r = (lon * PI) / 180 - PI;
  const o = cos(a);
  return [-o * cos(r), sin(a), o * sin(r)];
}

export function projectLocation(
  location: [number, number],
  phi: number,
  theta: number,
  elevation: number,
  scale = 1,
): { x: number; y: number; visible: boolean } {
  const u = latLonTo3D(location);
  const d = GLOBE_RADIUS + elevation;
  const p = [u[0] * d, u[1] * d, u[2] * d];
  const cp = cos(phi);
  const sp = sin(phi);
  const x = cp * p[0] + sp * p[2];
  const y = p[1];
  const z = cp * p[2] - sp * p[0];
  const ct = cos(theta);
  const st = sin(theta);
  const gy = ct * y - st * z;
  const gz = st * y + ct * z;
  return {
    x: (x * scale + 1) / 2,
    y: (-gy * scale + 1) / 2,
    visible: gz >= 0 || hypot(x, gy) >= GLOBE_RADIUS,
  };
}

/** phi/theta that bring a location to the front of the globe. */
export function anglesFor([lat, lon]: [number, number]): { phi: number; theta: number } {
  return { phi: -PI / 2 - (lon * PI) / 180, theta: (lat * PI) / 180 };
}

/** Closest equivalent of `target` to `current`, so rotations take the short way round. */
export function nearestAngle(current: number, target: number): number {
  const TAU = PI * 2;
  let t = target;
  while (t - current > PI) t -= TAU;
  while (t - current < -PI) t += TAU;
  return t;
}
