// Each point has its own binary exponent. Align to the finer scale before subtracting.
export const unit = 65536;
const fixed = (n) => BigInt(Math.round(n * unit));
export const origin = { x: 0n, y: 0n, z: 0 };
export function offset(p, x, y, z) {
  const level = Math.max(p.z, z),
    a = BigInt(level - p.z),
    b = BigInt(level - z);
  return {
    x: (p.x << a) + (fixed(x) << b),
    y: (p.y << a) + (fixed(y) << b),
    z: level,
  };
}
export function relative(p, c, z) {
  const project = (k) =>
    Number(
      ((p[k] << BigInt(c.z - p.z > 0 ? c.z - p.z : 0)) -
        (c[k] << BigInt(Math.max(0, p.z - c.z)))) >>
        BigInt(Math.max(c.z, p.z) - z),
    ) / unit;
  return [project("x"), project("y")];
}
// Clip in arbitrary precision before converting huge, nearly cancelling coordinates to pixels.
export function clip(points, center, camera, z, limit, local = center.z) {
  const level = Math.max(z, center.z, camera.z, local),
    shift = BigInt(level - z);
  const delta = (k) =>
    (center[k] << BigInt(level - center.z)) -
    (camera[k] << BigInt(level - camera.z));
  const x = delta("x"),
    y = delta("y"),
    edge = fixed(limit) << shift;
  let poly = points.map(([u, v]) => [
    x + (fixed(u) << BigInt(level - local)),
    y + (fixed(v) << BigInt(level - local)),
  ]);
  for (const i of [0, 1])
    for (const bound of [-edge, edge]) {
      const inside = (p) => (bound < 0n ? p[i] >= bound : p[i] <= bound);
      const result = [];
      let a = poly.at(-1);
      for (const b of poly) {
        if (inside(a) !== inside(b)) {
          const j = 1 - i,
            t = a[j] + ((b[j] - a[j]) * (bound - a[i])) / (b[i] - a[i]);
          result.push(i ? [t, bound] : [bound, t]);
        }
        if (inside(b)) result.push(b);
        a = b;
      }
      poly = result;
    }
  return poly.map((p) => p.map((n) => Number(n >> shift) / unit));
}
export function basis(yaw, pitch) {
  const a = Math.cos(yaw),
    b = Math.sin(yaw),
    c = Math.cos(pitch);
  return [a, b * c, -b, a * c];
}
export function invert([a, b, c, d], x, y) {
  const det = a * d - b * c;
  return [(d * x - c * y) / det, (a * y - b * x) / det];
}
