import test from "node:test";
import assert from "node:assert/strict";
import { origin, offset, relative, clip, basis, invert } from "../src/space.js";
test("detail survives a 4096-level round trip", () => {
  const center = offset(origin, 401, -33, -2048);
  const mark = offset(center, 0.125, 37, 2048);
  assert.deepEqual(relative(mark, center, 2048), [0.125, 37]);
  const away = offset(mark, 700, 700, -2048);
  assert.deepEqual(offset(away, -700, -700, -2048), mark);
});
test("a huge filled shape cuts through the viewport at the expected pixel", () => {
  const c = offset(offset(origin, 1, 0, 0), -9, 0, 2048);
  const p = clip(
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    origin,
    c,
    2048,
    80,
  );
  assert.equal(Math.max(...p.map((a) => a[0])), 9);
  assert.equal(Math.min(...p.map((a) => a[0])), -80);
});
test("inverse projection maps pointer coordinates back onto tilted paper", () => {
  const m = basis(1.13, -0.81);
  const [a, b, c, d] = m;
  const [x, y] = invert(m, a * 3 + c * 9, b * 3 + d * 9);
  assert.ok(Math.abs(x - 3) + Math.abs(y - 9) < 1e-12);
});
