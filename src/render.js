import { clip, relative, basis, unit } from "./space.js";
const bounds = new WeakMap();
function box(s) {
  if (!bounds.has(s)) {
    let l = Infinity,
      r = -Infinity,
      t = Infinity,
      b = -Infinity;
    for (const [x, y] of s.p) {
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
    bounds.set(s, [l, r, t, b]);
  }
  return bounds.get(s);
}
function capsule(a, b, r) {
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  let points = [];
  for (const [i, p] of [b, a].entries())
    for (let k = 0; k <= 64; k++) {
      let theta = angle + (i - 0.5 + k / 64) * Math.PI;
      points.push([p[0] + r * Math.cos(theta), p[1] + r * Math.sin(theta)]);
    }
  return points;
}
export function render(ctx, view, items, W, H, dpr, grid) {
  const { center, zoom, yaw, pitch } = view,
    z = Math.floor(zoom),
    f = 2 ** (zoom - z);
  const limit = Math.hypot(W, H) / Math.cos(pitch) / f;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.translate(W / 2, H / 2);
  ctx.transform(...basis(yaw, pitch), 0, 0);
  ctx.scale(f, f);
  ctx.lineJoin = ctx.lineCap = "round";
  function trace(p, x = 0, y = 0, k = 1) {
    ctx.beginPath();
    for (const [u, v] of p) ctx.lineTo(x + u * k, y + v * k);
  }
  for (const s of items) {
    const diff = z - s.z,
      k = 2 ** diff;
    if (diff < -18) continue;
    if (diff > 500) {
      const [u, v] = relative(s.center, center, s.z),
        [l, r, t, b] = box(s),
        e = s.w / 2 + 0.001;
      if (u + r + e < 0 || u + l - e > 0 || v + b + e < 0 || v + t - e > 0)
        continue;
    }
    const [x, y] = relative(s.center, center, z);
    const [l, r, t, b] = box(s),
      rad = s.w / 2;
    if (
      diff < 990 &&
      (x + (r + rad) * k < -limit ||
        x + (l - rad) * k > limit ||
        y + (b + rad) * k < -limit ||
        y + (t - rad) * k > limit)
    )
      continue;
    if ((r - l + s.w) * k < 0.04 && (b - t + s.w) * k < 0.04) continue;
    ctx.globalCompositeOperation = s.color ? "source-over" : "destination-out";
    ctx.fillStyle = ctx.strokeStyle = s.color || "black";
    if (
      diff <= 4 &&
      Math.max(Math.abs(l), Math.abs(r), Math.abs(t), Math.abs(b)) * k < 24000
    ) {
      trace(s.p, x, y, k);
      if (!s.w) ctx.fill();
      else if (s.p.length === 1) {
        ctx.beginPath();
        ctx.arc(x + l * k, y + t * k, rad * k, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.lineWidth = s.w * k;
        ctx.stroke();
      }
    } else {
      function draw(p) {
        const q = clip(p, s.center, center, z, limit, s.z);
        if (q.length) {
          trace(q);
          ctx.fill();
        }
      }
      if (!s.w) draw(s.p);
      else
        for (let i = 0; i < Math.max(1, s.p.length - 1); i++) {
          const a = s.p[i],
            b = s.p[i + 1] || a;
          if (
            diff < 990 &&
            [x, y].some(
              (v, j) =>
                v + (Math.min(a[j], b[j]) - rad) * k > limit ||
                v + (Math.max(a[j], b[j]) + rad) * k < -limit,
            )
          )
            continue;
          draw(capsule(a, b, rad));
        }
    }
  }
  ctx.globalCompositeOperation = "destination-over";
  if (grid) {
    const step = 22,
      period = BigInt(step * unit);
    const start = (n) =>
      -Number((n >> BigInt(center.z - z)) % period) / unit -
      Math.ceil(limit / step) * step;
    ctx.beginPath();
    for (let x = start(center.x); x < limit; x += step)
      for (let y = start(center.y); y < limit; y += step) {
        ctx.moveTo(x + 0.85 / f, y);
        ctx.arc(x, y, 0.85 / f, 0, Math.PI * 2);
      }
    ctx.fillStyle = "#dcdee4";
    ctx.fill();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#fcfcfb";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.globalCompositeOperation = "source-over";
}
