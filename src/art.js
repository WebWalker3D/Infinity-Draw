import { origin, offset } from "./space.js";
const ink = "#20222a",
  red = "#fa6048",
  white = "#fcfcfb";
export function alpine() {
  let seed = 227;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shapes = [];
  function scene(center, z) {
    const path = (p, w = 1.7, color = ink) =>
      shapes.push({ p, w, color, center, z });
    const fill = (p, color = ink) => path(p, 0, color);
    function ridge(p, r = 2, step = 4) {
      let out = [p[0]];
      for (let i = 1; i < p.length; i++) {
        let [x, y] = p[i - 1],
          [u, v] = p[i],
          n = Math.ceil(Math.hypot(u - x, v - y) / step);
        for (let k = 1; k < n; k++)
          out.push([
            x + ((u - x) * k) / n + (rand() - 0.5) * r,
            y + ((v - y) * k) / n + (rand() - 0.5) * r,
          ]);
        out.push(p[i]);
      }
      return out;
    }
    const line = (p, w = 1.7, c) => path(ridge(p, 1.1), w, c);
    const circle = (x, y, r, c) =>
      fill(
        Array.from({ length: 180 }, (_, i) => [
          x + r * Math.cos((i * Math.PI) / 90),
          y + r * Math.sin((i * Math.PI) / 90),
        ]),
        c,
      );
    circle(96, -103, 88, red);
    for (const [x, y, l] of [
      [-283, -93, 90],
      [-258, -100, 46],
      [151, -130, 114],
      [125, -121, 92],
      [242, -50, 63],
      [-75, -184, 42],
    ])
      line(
        [
          [x, y],
          [x + l, y],
        ],
        1.4,
        x > 100 ? white : ink,
      );
    for (const [x, y, s] of [
      [-162, -151, 12],
      [-126, -169, 8],
      [-192, -173, 7],
      [228, -99, 8],
      [250, -112, 5],
    ]) {
      path(
        [
          [x - s, y - 3],
          [x - s * 0.4, y - 2],
          [x, y + 2],
          [x + s * 0.45, y - 3],
          [x + s, y - 5],
        ],
        2.1,
      );
    }
    function peak(x, y, w, h) {
      let base = y + h;
      const P = (a, b) => [x + w * a, y + h * b];
      const pts = (arr) => arr.map((p) => P(...p));
      let outline = ridge(
        pts([
          [-1, 1],
          [-0.61, 0.6],
          [-0.54, 0.59],
          [-0.32, 0.33],
          [-0.26, 0.31],
          [-0.05, 0.04],
          [0, 0],
          [0.1, 0.14],
          [0.17, 0.17],
          [0.34, 0.42],
          [0.39, 0.4],
          [0.58, 0.66],
          [0.65, 0.69],
          [1, 1],
        ]),
        3.5,
        3,
      );
      fill(outline, white);
      path(outline, 2.6);
      let shade = pts([
        [0, 0.025],
        [0.1, 0.16],
        [0.16, 0.19],
        [0.34, 0.44],
        [0.39, 0.42],
        [0.57, 0.68],
        [0.64, 0.7],
        [0.93, 0.98],
        [0.59, 0.81],
        [0.51, 0.82],
        [0.21, 0.53],
        [0.29, 0.71],
        [0.02, 0.37],
        [0.085, 0.4],
        [-0.02, 0.19],
        [0.049, 0.24],
      ]);
      fill(ridge(shade, 3));
      for (let i = 0; i < 40; i++) {
        let a = rand() * 0.75,
          b = rand() * 0.18 + 0.03;
        let start = P(a, a * 1.04 + b),
          end = P(a + 0.12, a * 1.04 + b + 0.16);
        if (end[1] < base) line([start, end], 0.55 + rand());
      }
      for (let i = 0; i < 16; i++) {
        let a = rand() * 0.57 + 0.04,
          b = a * 1.06 + rand() * 0.18;
        line(
          [
            P(-a, b),
            P(-a - 0.036, b + 0.065),
            P(-a - 0.054, b + 0.066),
            P(-a - 0.12, b + 0.15),
          ],
          0.8 + rand() * 0.85,
        );
      }
      line(
        pts([
          [-0.01, 0.09],
          [-0.14, 0.32],
          [-0.12, 0.31],
          [-0.27, 0.48],
          [-0.28, 0.54],
          [-0.47, 0.74],
        ]),
        2,
      );
    }
    peak(166, -82, 166, 147);
    peak(-190, -66, 149, 126);
    peak(-42, -156, 237, 221);
    function pine(x, y, h) {
      const t = h / 100;
      path(
        [
          [x, y],
          [x + t, y - h],
        ],
        Math.max(1, t * 2.2),
      );
      for (let j = 1; j <= 14; j++) {
        const a = j / 16,
          Y = y - h + a * h;
        for (const sign of [-1, 1]) {
          const w = sign * (0.02 + a * 0.215) * h * (0.55 + rand() * 0.58);
          fill([
            [x, Y - h * 0.145],
            [x + w * 0.64, Y - h * 0.027],
            [x + w * 0.54, Y - h * 0.06],
            [x + w, Y + h * rand() * 0.055],
            [x + w * 0.65, Y + h * 0.012],
            [x + w * 0.8, Y + h * 0.045],
            [x, Y + h * 0.018],
          ]);
        }
      }
    }
    for (const side of [-1, 1]) {
      const shore = [];
      for (let k = 0; k < 65; k++) {
        const x = side * (19 + k * 5),
          y = 64 - k * 0.5 + rand() * 5;
        shore.push([x, y]);
        if (k % 2 === 0) {
          const h = 8 + rand() * k * 0.68;
          if (side > 0 || x < -185 || x > -68) pine(x, y, h);
        }
      }
      fill([...shore, [side * 354, 66], [side * 14, 70]]);
    }
    fill(
      [
        [-350, 71],
        [350, 71],
        [350, 228],
        [-350, 228],
      ],
      white,
    );
    for (let i = 0; i < 115; i++) {
      const x = (rand() - 0.5) * 620,
        y = 73 + rand() * (140 - Math.abs(x) * 0.4),
        l = rand() * 47 + 4;
      line(
        [
          [x - l / 2, y],
          [x + l / 2, y],
        ],
        rand() * 1.4 + 0.4,
      );
    }
    for (let i = 0; i < 30; i++) {
      let y = 88 + i * 4,
        x = 95 + rand() * 44 - 22,
        l = (1 - i / 35) * rand() * 95;
      line(
        [
          [x - l / 2, y],
          [x + l / 2, y],
        ],
        2 + rand() * 2,
        red,
      );
    }
    for (const side of [-1, 1]) {
      const X = side < 0 ? -186 : 251;
      for (let j = 0; j < 11; j++)
        pine(X + side * j * 13, 103 - j * 0.7, 32 + rand() * 42);
      for (const [a, h] of [
        [24, 97],
        [55, 135],
        [88, 86],
      ])
        pine(X + side * a, 102, h);
      fill(
        ridge(
          [
            [X - side * 32, 98],
            [X + side * 74, 86],
            [X + side * 130, 93],
            [X + side * 155, 104],
            [X + side * 65, 111],
            [X - side * 60, 110],
          ],
          5,
        ),
      );
      for (let i = 0; i < 18; i++) {
        let x = X + side * rand() * 114,
          y = 112 + rand() * 25;
        line(
          [
            [x - 21, y],
            [x + 21, y],
          ],
          rand() * 2 + 0.6,
        );
      }
    }
    // Cabin and a miniature landscape in its lit window.
    fill(
      [
        [-178, 103],
        [-178, 72],
        [-152, 49],
        [-94, 49],
        [-69, 75],
        [-69, 105],
      ],
      white,
    );
    fill(
      [
        [-153, 51],
        [-96, 51],
        [-71, 76],
        [-127, 76],
      ],
      red,
    );
    path(
      [
        [-178, 103],
        [-178, 73],
        [-152, 49],
        [-94, 49],
        [-69, 75],
        [-69, 105],
        [-178, 103],
      ],
      3,
    );
    path(
      [
        [-185, 80],
        [-152, 49],
        [-125, 76],
        [-65, 76],
      ],
      3,
    );
    path(
      [
        [-126, 76],
        [-126, 103],
      ],
      2,
    );
    for (let j = 0; j < 5; j++)
      path(
        [
          [-123, 81 + j * 5],
          [-71, 81 + j * 5],
        ],
        1,
      );
    fill([
      [-161, 81],
      [-144, 81],
      [-144, 104],
      [-161, 104],
    ]);
    fill([
      [-110, 79],
      [-86, 79],
      [-86, 100],
      [-110, 100],
    ]);
    fill(
      [
        [-108, 81],
        [-88, 81],
        [-88, 98],
        [-108, 98],
      ],
      white,
    );
    line(
      [
        [-196, 105],
        [-55, 105],
      ],
      3,
    );
    return offset(center, -98, 89, z);
  }
  let c = origin;
  const stops = [c];
  for (let i = 0; i < 4; i++) {
    c = scene(c, i * 6);
    stops.push(c);
  }
  return { shapes, stops: stops.slice(0, -1) };
}
