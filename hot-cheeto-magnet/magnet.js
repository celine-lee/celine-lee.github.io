// The 3D film in the middle of the page. You don't need this file to edit your writing.
//
//   1. Things to edit      captions, camera moves, timing, outlines, sound
//   2. Helpers             small maths
//   3. Shapes              every part of the magnet, built from formulas
//   4. Shaders             how surfaces are lit, and the drawing look
//   5. WebGL plumbing
//   6. Camera and render   one frame of the film
//   7. Labels              captions, callouts and outlines drawn over it
//   8. Engine sound
//   9. Running it          scroll, dragging, the frame loop
//  10. Spec card           on the fridge photo, further down the page
{
/* ═══════════ 1. THINGS TO EDIT ═══════════ */

// The shot list. at = slice of the film, from 0 to 1. Every camera number moves from its first value to its second.
//   yaw, pitch  camera angle, in radians       look   the point it aims at
//   w           half-width of the frame        d      distance (small = wide-angle drama)
//   blur        shallow focus                  key    studio light level
//   long        how much scrolling the shot takes: 2 = twice as much. Nothing else shifts when you change it.
//   whip        slice of the shot in which the camera swings from first to second value. cap2 appears once it lands.
//   finish      slice in which the camera carries on round into the side-on view that becomes the drawing.
// One shot cuts to the next, except for `finish`.
const SHOTS = [
  { at: [0, 0.1], yaw: [1.12, 0.86], pitch: [0.13, 0.11], look: [[0.12, -0.02, 0], [0.08, -0.02, 0]],
    w: [1.6, 1.5], d: [5, 4.6], blur: 0, key: [0.35, 1.1] },
  { at: [0.1, 0.215], long: 1.7, yaw: [-0.95, -0.35], pitch: [0.1, 0.2], look: [[-0.15, 0, 0], [0.05, 0, 0]],
    w: [1.6, 1.55], d: [2.7, 2.7], blur: 0.3, key: [1, 1], cap: 'Hand-rolled polymer clay body.' },
  { at: [0.215, 0.335], yaw: [-0.3, -0.1], pitch: [0.5, 0.62], look: [[0.1, 0.15, 0.05], [0.1, 0.2, 0.05]],
    w: [1.05, 0.55], d: [1.9, 1.5], blur: 1, key: [1, 1], cap: 'Red watercolor finish.' },
  { at: [0.335, 0.4], yaw: [0.35, 0.05], pitch: [1.12, 1.3], look: [[0, 0, 0], [0, 0, 0]],
    w: [1.92, 1.86], d: [3.4, 3.4], blur: 0, key: [1, 1] },
  { at: [0.4, 0.46], long: 3.8, whip: [0.28, 0.44], finish: [0.64, 1], yaw: [4.13, 0.95], pitch: [0.3, 0.1],
    look: [[-0.1, 0, 0], [0.22, -0.02, 0]], w: [1.7, 1.86], d: [2.9, 2.9], blur: 0.3, key: [1, 1],
    cap: 'The rear.', cap2: 'Also the front.' },
];

// When everything after the shots happens, as [start, end] slices of the film.
const TIMES = {
  drawingIn: [0.462, 0.492], cutIn: [0.492, 0.535], sectionLabels: [0.53, 0.55], cutOut: [0.592, 0.606],
  turn: [0.59, 0.65], explode: [0.615, 0.69], partLabels: [0.675, 0.69], drawingOut: [0.735, 0.765],
  photo: [0.75, 0.826], level: [0.755, 0.815], // the photo scrolls in while the camera levels off
  fly: [0.835, 0.895], land: [0.895, 0.907], // materials fly to the table, then fade as their outlines light up
};
const CHEETO_LIT = 0.925; // the one being painted lights up last...
const TWINKLE = 0.945; // ...then the smile

// Where each material lands in the photo (in photo pixels), how wide it is there, and its tilt.
const PHOTO = { w: 1376, h: 2016 };
const DESK = {
  magnet: { at: [799, 725], w: 13, turn: 0.1 },
  foil: { at: [702, 764], w: 54, turn: 0.12 },
  paint: { at: [867, 1078], w: 31, turn: 0.08 },
  clay: { at: [1235, 1112], w: 42, turn: -0.12 },
  glue: { at: [1338, 1392], w: 60, turn: 1 },
};
// The glowing outlines, traced on the photo in the same pixels.
const GLOW = {
  magnet: '767,720 772,717 812,708 817,709 833,724 831,729 791,737 785,737 768,727',
  foil: '677,759 688,754 700,751 717,752 723,759 726,765 721,771 719,776 712,777 701,772 688,768',
  paint: '840,1024 905,1039 909,1036 1000,1042 1001,1054 985,1097 957,1158 951,1169 946,1171 858,1160 849,1155 779,1137 779,1121 814,1066',
  clay: '1220,1090 1229,1094 1251,1094 1255,1104 1257,1117 1254,1132 1237,1133 1223,1128 1217,1113 1214,1104',
  tray: '855,1273 861,1248 1048,1170 1085,1155 1130,1146 1162,1129 1233,1165 1235,1183 1323,1250 1386,1308 1387,1318 1272,1383 1056,1490 1045,1484',
  cheeto: '765,978 770,972 785,965 798,962 810,960 816,963 815,971 810,975 803,978 800,982 793,982 788,978 784,984 775,986 767,983',
  glue: '1437,1282 1460,1268 1478,1300 1512,1318 1512,1392 1440,1438 1384,1467 1352,1452 1322,1420 1300,1380 1303,1350 1345,1342 1400,1318',
};

// volume = overall loudness, idle = purr when you stop scrolling (0 to 1), rev = how eagerly scrolling revs it.
const ENGINE = { volume: 0.5, idle: 0.45, rev: 1 };

// The play button scrolls through the whole film in this many seconds.
const PLAY_SECONDS = 42;

// The magnet being filmed. bend and side = curve of the body, r = thickness along it, blunt = how square the ends are,
// red = how heavily it is painted. knobs = the bumps all over it: how many, how wide they get, how far they stick out.
const MAGNET = {
  seed: 37, len: 3.3, blunt: 9, red: 0.05,
  bend: x => 0.08 * Math.sin(x * 2.6 + 0.4) + 0.02 * x * x,
  side: x => 0.05 * Math.sin(x * 1.7),
  r: x => 0.28 + 0.02 * Math.sin(x * 5.2 + 1) - 0.022 * x * x,
  knobs: [{ count: 60, wide: [0.16, 0.34], out: 0.3 }, { count: 260, wide: [0.06, 0.13], out: 0.2 }],
};

// The four on the fridge: centre x%, centre y%, width%, angle. Hovering one shows the spec card written in index.html.
const FLEET = [[69.2, 26.3, 48, 31], [17.8, 54.4, 43, -68], [41.6, 75, 36, -37], [49, 35.6, 45, 31]];

/* ═══════════ 2. HELPERS ═══════════ */

const $ = selector => document.querySelector(selector);
const { sin, cos, abs, min, max, pow, exp, sqrt, PI, floor, hypot, sign } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const clamp = (x, lo = 0, hi = 1) => min(hi, max(lo, x));
const ease = t => t * t * (3 - 2 * t);
const within = (x, [start, end]) => clamp((x - start) / (end - start)); // how far through a slice, 0 to 1

const hash = (x, y, z) => {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x, y, z) => { // smooth, -1 to 1
  const i = floor(x), j = floor(y), k = floor(z), u = ease(x - i), v = ease(y - j), w = ease(z - k);
  const h = (a, b, c) => hash(i + a, j + b, k + c);
  return mix(
    mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v),
    mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
};

// 4x4 matrices, column by column, as WebGL wants them
const times = (...matrices) => matrices.reduce((a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
});
const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const scale = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
const turnX = a => [1, 0, 0, 0, 0, cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1];
const turnY = a => [cos(a), 0, -sin(a), 0, 0, 1, 0, 0, sin(a), 0, cos(a), 0, 0, 0, 0, 1];
const turnZ = a => [cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

const colour = hex => [1, 3, 5].map(i => pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
const STEEL = [0.62, 0.63, 0.66], CLAY = colour('#f7c04a'), CLAY_IN_PHOTO = colour('#ecc93c');

/* ═══════════ 3. SHAPES ═══════════ */
// Rounded forms are all wrapped with the same net of points, so any one can turn smoothly into another:
// t runs 0 to 1 along the length, and v is the angle round it.

const ALONG = 208, ROUND = 96, ROW = ROUND + 1, POINTS = (ALONG + 1) * ROW;
const DISC = { r: 0.44, h: 0.085, y: -0.17 }; // the magnet: thick, lies flat, and pokes out of both flanks
const BASE = -0.37; // where the body rests on the fridge

// the net is finer at the tips and around the two slots
const lengthwise = t => 2 * (t - 0.05 * sin(4 * PI * t)) - 1;
const angle = j => {
  const v = ((j % ROUND) / ROUND) * 2 * PI, w = v - 0.3 * sin(2 * v);
  return w - 0.45 * cos(w);
};
const wrap = shape => {
  const P = new Float32Array(POINTS * 3);
  for (let i = 0; i <= ALONG; i++) for (let j = 0; j <= ROUND; j++) P.set(shape(i / ALONG, angle(j)), (i * ROW + j) * 3);
  return { P, N: normals(P) };
};
function normals(P) {
  const N = new Float32Array(POINTS * 3);
  let outward = 0;
  for (let i = 0; i <= ALONG; i++) for (let j = 0; j <= ROUND; j++) {
    const col = j % ROUND, k = (i * ROW + j) * 3;
    if (i == 0 || i == ALONG) { N[k] = i ? 1 : -1; continue; } // the tips
    const a = ((i + 1) * ROW + col) * 3, b = ((i - 1) * ROW + col) * 3;
    const c = (i * ROW + ((col + 1) % ROUND)) * 3, d = (i * ROW + ((col + ROUND - 1) % ROUND)) * 3;
    const ux = P[a] - P[b], uy = P[a + 1] - P[b + 1], uz = P[a + 2] - P[b + 2];
    const vx = P[c] - P[d], vy = P[c + 1] - P[d + 1], vz = P[c + 2] - P[d + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hypot(x, y, z);
    if (l < 1e-9) { N[k] = i < ALONG / 2 ? -1e-6 : 1e-6; continue; }
    N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l;
    outward += N[k + 1] * sin(angle(col)) + N[k + 2] * cos(angle(col));
  }
  if (outward < 0) for (let k = ROW * 3; k < (POINTS - ROW) * 3; k++) N[k] *= -1;
  return N;
}

// how far the knobs push the surface out: each is a low mound, and the tallest wins, which leaves creases in between
const KNOBS = MAGNET.knobs.map(({ count, wide, out }, layer) => [...Array(count)].map((_, i) => {
  const random = n => hash(i, n, layer + MAGNET.seed), v = i * 2.39996 + random(1);
  return { x: (((i + random(2)) / count) * 2 - 1) * MAGNET.len / 2, y: 0.3 * sin(v), z: 0.3 * cos(v), r: mix(...wide, random(3)), out };
}));
const knobbly = (x, y, z) => KNOBS.reduce((sum, layer) => sum + max(0, ...layer.map(k => {
  const d = hypot(x - k.x, y - k.y, z - k.z) / k.r;
  return d < 1 ? k.out * k.r * (1 - d * d) : 0;
})), 0);

const body = wrap((t, v) => {
  const M = MAGNET, s = lengthwise(t), x = (s * M.len) / 2, a = sin(v), b = cos(v);
  const middle = exp(-pow(abs(x) / 0.68, 3.2)); // 1 around the magnet, 0 towards the ends
  const taper = sqrt(max(0, 1 - pow(abs(s), M.blunt)));
  const wobble = 0.03 * noise(x * 7, a * 3, b * 3);
  const low = 1 - 0.75 * middle * ease(clamp(0.6 - a)); // calmer round the slot
  const lumps = 1 + 0.1 * noise(x * 2.1 + M.seed, b * 0.9, a * 0.9 + M.seed) + low * (3.4 * knobbly(x + wobble, 0.3 * a + wobble, 0.3 * b) - 0.19);
  const square = a < 0 ? mix(1, pow(pow(abs(a), 5) + pow(abs(b), 5), -1 / 5), middle) : 1; // squarer underneath, so the slot can sit low
  let y = a * square * mix(M.r(x), a > 0 ? 0.35 : 0.365, middle) * taper * lumps + (M.bend(x) - M.bend(0) - 0.03) * (1 - middle);
  const z = b * square * mix(M.r(x), 0.3, middle) * taper * lumps + (M.side(x) - M.side(0)) * (1 - middle);
  const soft = 0.05;
  if (y < BASE + soft) y = BASE + soft * exp((y - BASE - soft) / soft); // sits flat where it meets the fridge
  // a rectangular slot straight through, with a rolled rim
  const flank = z < 0 ? -1 : 1, q = pow(pow(abs(x) / 0.468, 7) + pow(abs(y - DISC.y) / 0.119, 7), 1 / 7);
  const hole = 1 - ease(clamp((q - 0.97) / 0.08)), lip = 0.035 * exp(-pow((q - 1.22) / 0.16, 2));
  return [x, y, mix(z + flank * lip, flank * 0.006, hole)];
});

// what the materials condense into on their way to the table
const ball = (t, v) => [-cos(PI * t), sin(PI * t) * sin(v), sin(PI * t) * cos(v)];
const block = (hx, hy, hz, n) => wrap((t, v) => { // a box with rounded corners: higher n = sharper
  const d = ball(t, v), f = pow(d.reduce((sum, c) => sum + pow(abs(c), n), 0), -1 / n);
  return [d[0] * f * hx, d[1] * f * hy, d[2] * f * hz];
});
const clayBlock = block(1, 0.62, 0.85, 14);
const paintPan = block(0.152, 0.06, 0.142, 8);
const glueStick = wrap((t, v) => {
  const s = lengthwise(t), r = 0.15 * sqrt(max(0, 1 - pow(abs(s), 40)));
  return [s * 0.95, sin(v) * r, cos(v) * r];
});

// the hot glue: a squashed slab filling the slot, oozing a little at both flanks
const glue = wrap((t, v) => {
  const d = ball(t, v), f = pow(pow(pow(abs(d[0]), 7) + pow(abs(d[1]), 7), 2.6 / 7) + pow(abs(d[2]), 2.6), -1 / 2.6);
  const x = d[0] * f, z = d[2] * f;
  return [
    x * (0.452 + 0.004 * noise(d[2] * 3, d[1] * 2, 4)),
    DISC.y + d[1] * f * (0.093 + 0.003 * noise(x * 3, z * 4, 2)),
    z * (0.48 + 0.045 * noise(x * 3.2 + 3, d[1] * 4, sign(z) * 2) + 0.014 * noise(x * 9, d[1] * 11, 7)),
  ];
});

// the paint is the body's own surface, cut into flakes that peel off one after another
const paint = (() => {
  const FLAKES = 26;
  const seeds = [...Array(FLAKES)].map((_, i) => {
    const v = i * 2.39996;
    return { x: (((i + 0.5) / FLAKES) * 2 - 1) * 1.5, y: sin(v) * 0.42, z: cos(v) * 0.42, random: [hash(i, 1, 7), hash(i, 2, 7), hash(i, 3, 7)] };
  });
  // distance from every point to every flake's middle, wobbled so the cracks are ragged
  const distance = new Float32Array(POINTS * FLAKES), nearest = Array(FLAKES).fill(9), middle = [];
  for (let i = 0; i <= ALONG; i++) for (let j = 0; j <= ROUND; j++) {
    const x = lengthwise(i / ALONG) * 1.55, v = angle(j), y = sin(v) * 0.42, z = cos(v) * 0.42, k = i * ROW + j;
    const wx = 0.13 * noise(x * 4, y * 5, z * 5), wy = 0.13 * noise(x * 4 + 9, y * 5, z * 5), wz = 0.13 * noise(x * 4, y * 5 + 9, z * 5);
    seeds.forEach((s, f) => {
      const d = (distance[k * FLAKES + f] = hypot(x + wx - s.x, y + wy - s.y, z + wz - s.z));
      if (d < nearest[f]) { nearest[f] = d; middle[f] = k; }
    });
  }
  const points = [], middles = [], extra = [], triangles = [];
  seeds.forEach((seed, f) => {
    const edge = new Float32Array(POINTS), index = new Map(); // edge = how far inside the flake a point is
    for (let k = 0; k < POINTS; k++) {
      let other = 9;
      for (let g = 0; g < FLAKES; g++) if (g != f) other = min(other, distance[k * FLAKES + g]);
      edge[k] = other - distance[k * FLAKES + f];
    }
    const point = k => {
      if (!index.has(k)) {
        index.set(k, points.length);
        points.push(k); middles.push(middle[f]); extra.push(edge[k], ...seed.random);
      }
      return index.get(k);
    };
    for (let i = 0; i < ALONG; i++) for (let j = 0; j < ROUND; j++) {
      const a = i * ROW + j, b = a + 1, c = a + ROW, d = c + 1;
      for (const corners of [[a, b, c], [b, d, c]]) if (corners.some(k => edge[k] > 0)) triangles.push(...corners.map(point));
    }
  });
  const pick = (from, which) => Float32Array.from({ length: which.length * 3 }, (_, i) => from[which[floor(i / 3)] * 3 + (i % 3)]);
  return { triangles, data: [pick(body.P, points), pick(body.N, points), pick(paintPan.P, points), pick(paintPan.N, points), pick(body.P, middles), new Float32Array(extra)] };
})();

// the foil: one strip folded into a sleeve round the magnet. Its ends overlap on top, and a flat tail runs into the clay each side.
const foil = (() => {
  const c = DISC.y, h = 0.1, R = c + 0.012, L = c + 0.03, gap = 0.014;
  let path = [
    [0.091, c + h], [0.442, c + h], [0.462, c + h - 0.02], [0.464, c], [0.51, R + gap + 0.012], [0.615, R + gap], [0.955, R + gap],
    [0.98, R], [0.955, R - gap], [0.575, R - gap], [0.51, R - gap - 0.004], [0.464, c - 0.09], [0.442, c - h], // right tail and back
    [-0.442, c - h], [-0.462, c - h + 0.02], [-0.464, c - 0.05], [-0.52, L - gap - 0.004], [-0.615, L - gap], [-1.12, L - gap],
    [-1.145, L], [-1.12, L + gap], [-0.615, L + gap], [-0.52, L + gap + 0.004], [-0.464, c + 0.06], [-0.442, c + h], // left tail and back
    [-0.057, c + h + 0.002], [0, c + h + 0.026], [0.159, c + h + 0.028],
  ];
  for (let pass = 0; pass < 2; pass++) { // round the corners off
    const smooth = [path[0]];
    for (let i = 0; i < path.length - 1; i++) {
      const [a, b] = [path[i], path[i + 1]];
      for (const t of [0.25, 0.75]) smooth.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    }
    path = [...smooth, path.at(-1)];
  }
  const n = path.length, across = 10, thickness = 0.009;
  // each gives [x, y, half-width] at step i along the strip
  const folded = i => [...path[i], mix(0.26, 0.14, ease(clamp((abs(path[i][0]) - 0.468) / 0.07))) - 0.05 * clamp((abs(path[i][0]) - 0.8) / 0.3)];
  const crumpled = i => {
    const t = (i / (n - 1)) * 2 - 1;
    return [t * 1.15, 0.16 * sin(i * 0.7) * (1 - t * t * 0.5) + 0.07 * sin(i * 1.9 + 1), 0.5 - 0.22 * abs(sin(i * 0.23 + 0.6))];
  };
  const strip = shape => {
    const P = [], N = [];
    for (const face of [1, -1]) for (let i = 0; i < n; i++) {
      const a = shape(max(0, i - 1)), b = shape(min(n - 1, i + 1)), [x, y, half] = shape(i), l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = (-(b[1] - a[1]) / l) * face, ny = ((b[0] - a[0]) / l) * face;
      for (let j = 0; j <= across; j++) {
        P.push(x + nx * thickness, y + ny * thickness, ((j / across) * 2 - 1) * half);
        N.push(nx, ny, 0);
      }
    }
    return [new Float32Array(P), new Float32Array(N)];
  };
  const triangles = [], W = across + 1, back = n * W, quad = (a, b, c, d) => triangles.push(a, b, c, b, d, c);
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * W + j;
      quad(a, a + 1, a + W, a + W + 1);
      quad(back + a, back + a + W, back + a + 1, back + a + W + 1);
    }
    const a = i * W, b = a + across;
    quad(a, a + W, back + a, back + a + W);
    quad(b, back + b, b + W, back + b + W);
  }
  for (const i of [0, n - 1]) for (let j = 0; j < across; j++) {
    const a = i * W + j;
    quad(a, a + 1, back + a, back + a + 1);
  }
  return { solid: true, triangles, data: [...strip(folded), ...strip(crumpled)] };
})();

const disc = (() => {
  const { r, h } = DISC, sides = 48, bevel = 0.02, P = [], N = [], triangles = [];
  const profile = [ // radius, height, and the way the surface faces there
    [0, h, 0, 1], [r - bevel, h, 0, 1], [r - bevel, h, 0.7, 0.7], [r, h - bevel, 0.7, 0.7], [r, h - bevel, 1, 0],
    [r, -h + bevel, 1, 0], [r, -h + bevel, 0.7, -0.7], [r - bevel, -h, 0.7, -0.7], [r - bevel, -h, 0, -1], [0, -h, 0, -1],
  ];
  profile.forEach(([radius, y, out, up], i) => {
    for (let j = 0; j <= sides; j++) {
      const t = (j / sides) * 2 * PI;
      P.push(cos(t) * radius, y, sin(t) * radius);
      N.push(cos(t) * out, up, sin(t) * out);
      if (i && j < sides) {
        const k = (i - 1) * (sides + 1) + j, below = k + sides + 1;
        triangles.push(k, k + 1, below, k + 1, below + 1, below);
      }
    }
  });
  return { solid: true, triangles, data: [new Float32Array(P), new Float32Array(N)] };
})();

const box = (...half) => {
  const P = [], N = [], triangles = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [1, -1]) {
    const k = P.length / 3, u = (axis + 1) % 3, v = (axis + 2) % 3;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const p = [], n = [0, 0, 0];
      p[axis] = side * half[axis]; p[u] = a * half[u]; p[v] = b * half[v]; n[axis] = side;
      P.push(...p); N.push(...n);
    }
    triangles.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  return { solid: true, triangles, data: [new Float32Array(P), new Float32Array(N)] };
};

const net = () => { // the triangles of any wrapped shape
  const triangles = [];
  for (let i = 0; i < ALONG; i++) for (let j = 0; j < ROUND; j++) {
    const a = i * ROW + j;
    triangles.push(a, a + 1, a + ROW, a + 1, a + ROW + 1, a + ROW);
  }
  return triangles;
};

// data = own shape, then the condensed one: [positions, normals, positions, normals]
const PARTS = {
  clay: { triangles: net(), data: [body.P, body.N, clayBlock.P, clayBlock.N] },
  glue: { triangles: net(), data: [glue.P, glue.N, glueStick.P, glueStick.N] },
  paint, foil, disc,
  seat: box(0.46, 0.121, 0.2), // the inside of the slot, before the drawing opens it up
  floor: { solid: true, triangles: [0, 2, 1, 0, 3, 2], data: [new Float32Array([-9, 0, -9, 9, 0, -9, 9, 0, 9, -9, 0, 9]), new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0])] },
};

/* ═══════════ 4. SHADERS ═══════════ */
// The scene is drawn twice over: colour, plus (surface direction, part number). The finishing pass then either adds
// lens blur and grain, or inks the edges to make the engineering drawing.

const KINDS = { PAINT: 1, CLAY: 2, STEEL: 3, FLOOR: 4, GLUE: 5, SEAT: 6, FOIL: 7 };
const HEADER = `#version 300 es
precision highp float;
precision highp int;
${Object.entries(KINDS).map(([name, number]) => `#define ${name} ${number}`).join('\n')}
`;

const SCENE_VERTEX = `${HEADER}
layout(location = 0) in vec3 ownPoint;
layout(location = 1) in vec3 ownNormal;
layout(location = 2) in vec3 smallPoint;
layout(location = 3) in vec3 smallNormal;
layout(location = 4) in vec3 flakeMiddle;
layout(location = 5) in vec4 flake; // distance from its edge, then three random numbers
uniform mat4 camera, home, spot;    // spot = where the part lands on the table
uniform int kind;
uniform float fly, apart, mirror;
out vec3 vNormal, vWorld, vRest;
out float vEdge, vMelt;

vec3 rotate(vec3 p, vec3 axis, float t) {
  return p * cos(t) + cross(axis, p) * sin(t) + axis * dot(axis, p) * (1. - cos(t));
}

void main() {
  bool flies = kind == PAINT || kind == CLAY || kind == GLUE || kind == FOIL;
  vec3 p = ownPoint, n = ownNormal;
  float melt = flies ? fly : 0.;
  vEdge = 1.;
  vRest = ownPoint;
  if (kind == PAINT) { // flakes lift off one by one, tumbling, then gather again
    vEdge = flake.x;
    p += ownNormal * .008;
    float wait = flake.w * .55, l = smoothstep(wait, wait + .45, .8 * fly), t = l * (flake.y - .5) * 2.6;
    vec3 axis = normalize(flake.yzw - .5 + vec3(.01)), out_ = vec3(0., flakeMiddle.yz) / max(length(flakeMiddle.yz), .05);
    p = rotate(p - flakeMiddle, axis, t) * mix(1., .86, l) + flakeMiddle;
    n = rotate(n, axis, t);
    p += out_ * l * .3 + vec3(flakeMiddle.x * .12 * l, (flake.z - .5) * .6 * l + apart, (flake.y - .5) * .5 * l);
    melt = smoothstep(flake.z * .35, flake.z * .35 + .65, fly);
  }
  if (flies) {
    p = mix(p, smallPoint, melt);
    n = mix(n, smallNormal, melt);
  }
  vMelt = melt;
  vec4 w = home * vec4(p, 1.);
  vNormal = mat3(home) * n;
  if (flies) {
    w = mix(w, spot * vec4(mix(p, smallPoint, fly), 1.), fly);
    vNormal = mix(vNormal, mat3(spot) * mix(n, smallNormal, fly), fly);
  }
  vWorld = w.xyz;
  if (mirror > .5) w.y = -.75 - w.y;
  gl_Position = camera * w;
}`;

const SCENE_FRAGMENT = `${HEADER}
in vec3 vNormal, vWorld, vRest;
in float vEdge, vMelt;
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outNormal;
uniform int kind;
uniform vec3 col, eye;
uniform mat3 view;
uniform float gloss, id;                      // of the part
uniform float mirror, cut, wipe, clean;       // reflection pass?, cutaway depth, edge of the drawing, before the drawing?
uniform float key, sweep, floorA;             // light level, where the light is, how much floor shows
uniform float red, apart, fly, fade;          // paint coverage, how far apart the parts are, flight to the table, fade on landing

float hash(vec3 p) {
  p = fract(p * .3183 + .1);
  p *= 17.;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
                 mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
                 mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
             f.z);
}

float box(vec2 p, vec2 b, float s) {
  vec2 q = smoothstep(b + s, b - s, abs(p));
  return q.x * q.y;
}

// the studio: a long overhead softbox that glides along the body, a cool strip behind, a low card in front
vec3 studio(vec3 R, float ro) {
  vec3 e = mix(vec3(.012), vec3(.05, .052, .06), smoothstep(-.3, .7, R.y));
  float s = .05 + ro * .8, g = 1. / (1. + ro * 2.2);
  if (R.y > .02) {
    vec2 q = R.xz / R.y;
    e += key * g * vec3(3.1, 2.95, 2.75) * box(q - vec2(sweep, .35), vec2(1.7, .26), s);
  }
  if (R.z < -.02) {
    vec2 q = R.xy / -R.z;
    e += g * vec3(1.5, 1.75, 2.2) * box(q - vec2(0., .62), vec2(3.2, .16), s);
  }
  if (R.z > .02) {
    vec2 q = R.xy / R.z;
    e += key * g * vec3(.75, .7, .66) * box(q - vec2(sweep * -.8, .5), vec2(.9, .2), s);
  }
  return e;
}

// 1 = edge of the rectangular slot
float slot(vec3 p) {
  vec2 q = pow(abs(vec2(p.x / .468, (p.y + .17) / .119)), vec2(7.));
  return pow(q.x + q.y, 1. / 7.);
}

// the grainy crust: tilts the surface a little, differently at every speck
vec3 grit(vec3 p) {
  p *= 60.;
  return (vec3(noise(p), noise(p + 9.), noise(p + 5.)) - .5) * .7;
}

// thin evenly spaced lines, w = weight
float lines(float x, float w) {
  float f = fwidth(x);
  float d = abs(fract(x - .5) - .5);
  return 1. - smoothstep(w * f, (w + 1.) * f, d);
}

void main() {
  bool drawing = gl_FragCoord.x < wipe;
  vec3 N = normalize(vNormal), V = normalize(eye - vWorld);
  bool back = gl_FrontFacing == (mirror > .5), cap = false;
  if (mirror > .5) {
    if (drawing || vWorld.y < -.38) discard;
    V = normalize(vec3(eye.x, -.75 - eye.y, eye.z) - vWorld);
  }
  if (vWorld.z > cut) discard;
  if (clean > .5 && ((kind == FOIL && !drawing) || (kind == SEAT && drawing))) discard;
  if (kind == FLOOR) { // studio floor
    if (drawing) discard;
    float r = length(vWorld.xz * vec2(.75, 1.)), pool = exp(-r * r * .16);
    float sh = 1. - .93 * exp(-pow(max(0., length(vec2(max(abs(vWorld.x) - 1.15, 0.), vWorld.z)) - .12) / .30, 2.));
    float g = noise(vWorld * vec3(60., 1., 60.)) * .012;
    vec3 c = (vec3(.115, .112, .118) * pool * (.35 + .65 * key) + g * pool) * sh;
    outColor = vec4(pow(c, vec3(1. / 2.2)) * .86, .80) * smoothstep(8., 2.5, r) * floorA;
    outNormal = vec4(.5, .5, 0., 1.);
    return;
  }
  bool inked = false;
  vec3 c = col;
  float a = 1., ro = 1. - gloss, spec = .05, sss = 0.;
  if (back) {
    N = -N;
    if (cut < 2. && mirror < .5) {
      if (kind == PAINT) discard;
      cap = true;
      N = vec3(0, 0, 1);
    }
  }
  if (kind == PAINT) {
    float lift = .8 * fly;
    if (vEdge < mix(-1., .04 * lift, smoothstep(0., .04, lift) * (1. - smoothstep(.8, 1., vMelt))))
      discard;
    vec3 q = vRest * vec3(11., 14., 14.) + 20.,
         w = vec3(noise(q * 1.3), noise(q * 1.3 + 7.), noise(q * 1.3 + 13.)) - .5;
    float n1 = noise(q * .42 + w * .8), n2 = noise(q * 1.35 + w * .7 + 3.), n3 = noise(q * 3.1 + w + 5.),
          dust = noise(vRest * 100.) - .5;
    vec3 b = vRest + w * .075 + (vec3(n1) - .5) * .10;
    float fib = noise(vec3(b.x * 8., b.yz * 52.) + 9.),
          fine = noise(vec3(b.x * 22., b.yz * 120.)); // brush hairs, dragged along the length
    float up = smoothstep(-.34, .10, vRest.y + .10 * (n1 - .5)),
          load = .5 + (n1 - .5) * .50 + (n2 - .5) * .40 + (n3 - .5) * .30 + (fib - .5) * .62 + (fine - .5) * .2 + dust * .36 +
                 red + .05 - (1. - up) * .20;
    float dense = smoothstep(.45, .57, load),
          wash = (.12 + .34 * n2 + .26 * fib) * mix(.35, 1., up); // loaded strokes over a thin wash
    float el = slot(vRest), rim = smoothstep(1.12, 1.38, el + (n3 - .5) * .12);
    c = mix(vec3(.74, .045, .014), vec3(.52, .006, .012), smoothstep(.54, .76, load));
    a = max(wash, dense * (.86 + .1 * n3)) * rim;
    float fr = pow(1. - abs(dot(N, V)), 1.6);
    a = mix(a, mix(.62 + .34 * fr, .95, fly), vMelt);
    c = mix(c, vec3(.66, .02, .015), vMelt);
    ro = mix(.8, .12, vMelt);
    N = normalize(N + ((vec3(fib, n3, fine) - .5) * .17 + grit(vRest)) * (1. - vMelt));
    spec = .06;
    sss = .4 * vMelt;
    inked = drawing && apart > .02 && vMelt < .5;
    if (a < .02 || (inked && (back || a < .12))) discard;
    if (apart > .02 && !drawing) a = max(a, (.45 + .5 * dense) * (1. - vMelt));
  } else if (kind == CLAY || kind == SEAT) {
    if (kind == CLAY && vMelt < .02 && apart < .02 && cut > 2. && slot(vRest) < 1.03 && abs(vRest.z) < .28)
      c *= mix(.10, 1., smoothstep(.10, .285, abs(vRest.z)));
    if (kind == CLAY && (clean < .5 || drawing) && vMelt < .02 && abs(vRest.z) < .03 && slot(vRest) < .98)
      discard; // the slot really goes through
    float b = noise(vRest * 22.) + .5 * noise(vRest * 47.);
    c *= mix(.92 + .1 * b, 1., vMelt * .7);
    if (!cap) N = normalize(N + grit(vRest) * (1. - vMelt));
    sss = .3;
    ro = .62;
    spec = .035;
  }
  float wr = 0.;
  if (kind == GLUE && !cap && !drawing) {
    vec3 q = vRest * vec3(7., 11., 9.);
    wr = noise(q + noise(q * 1.7) * 2.);
    N = normalize(N + (vec3(noise(q * 1.3 + 4.), wr, noise(q * 2.1)) - .5) * .32 * (1. - .8 * vMelt));
  }
  if (kind == FOIL && !cap) {
    vec3 q = vRest * vec3(17., 17., 13.);
    float a1 = noise(q), b1 = noise(q * 2.3 + 5.);
    N = normalize(N + (vec3(a1, b1, noise(q * 1.4 + 9.)) - .5) * (drawing ? .12 : .75));
    ro = .22;
  }
  float ndv = max(dot(N, V), 0.), F = 0.;
  if (drawing) { // engineering drawing: pale flat tint, one shadow tone, station lines, hatched sections
    float t = .86 + .14 * smoothstep(-.1, .0, dot(N, normalize(vec3(-.4, .8, .5))));
    vec3 g = pow(c, vec3(1. / 2.2)), pc = mix(vec3(1.), g, kind == PAINT ? .72 : .5) * t;
    float ink = 0.;
    if ((kind == PAINT || kind == CLAY) && !cap && !inked && vMelt < .5) {
      ink = .32 * lines(vRest.x * 5., .0);
      ink = max(ink, .32 * lines(vRest.y * 6. + .25, .0));
    }
    if (cap) {
      pc = mix(vec3(1.), g, .55);
      float d = kind == SEAT ? vRest.x - vRest.y : vRest.x + vRest.y;
      if (kind == FOIL)
        pc = vec3(.10);
      else if (kind == STEEL) {
        pc = vec3(.62, .64, .67);
        ink = .8 * lines((vRest.x + vRest.y) * 34., .2);
      } else if (kind == GLUE) {
        pc = vec3(.82, .88, .90);
        ink = .55 * lines((vRest.x + vRest.y) * 26., .2) * step(.5, fract(vRest.x * 22.));
      } else
        ink = .75 * lines(d * (kind == SEAT ? 24. : 13.), .25);
    }
    if (kind == GLUE) a = cap ? 1. : mix(.45, .6, vMelt);
    if (inked) pc = g;
    pc = mix(pc, vec3(.09, .09, .1), ink);
    outColor = vec4(pc * a, a);
  } else {
    vec3 key1 = vec3(1., .95, .88) * key, L = normalize(vec3(sweep * .7 - vWorld.x * .35, 1.7, .75));
    float d = clamp((dot(N, L) + .18 + sss) / (1.18 + sss), 0., 1.),
          rim = pow(clamp(dot(N, normalize(vec3(0., .45, -1.))), 0., 1.), 1.3);
    vec3 r = c * (d * d * key1 * 1.4 + rim * vec3(.45, .52, .66) * .8 + (.5 + .5 * N.y) * .06 + .07 + sss * .08);
    float ao = mix(.45, 1., smoothstep(-.42, .05, vWorld.y));
    if (floorA > .01) r *= mix(1., ao, floorA);
    vec3 R = reflect(-V, N), e = studio(R, ro);
    if (kind == FOIL) {
      r = c * e * .9 + c * .10 + c * d * .45 * key + c * rim * .35;
    } else if (kind == STEEL) {
      r = c * e * .55 + c * .09 + c * d * .26 * key + c * rim * .2;
    } else if (kind == GLUE) {
      F = .04 + .96 * pow(1. - ndv, 3.);
      a = cap ? .75 : mix(.24 + .16 * wr, .58, vMelt) + .45 * F;
      r = vec3(.27, .28, .27) * (d * .75 * key + .12 + rim * .45) * a + e * (F * .8 + .045);
    } else {
      F = spec + (1. - spec) * pow(1. - ndv, 5.) * (1. - ro) * .8;
      r = r * a + e * F * mix(1., a, .7) * (1. + 1.5 * (1. - ro));
    }
    r = pow(1. - exp(-r * 1.75), vec3(1. / 2.2));
    if (mirror > .5) r *= exp(-(vWorld.y + .37) * 2.6); // reflections fade with depth
    outColor = vec4(r, kind == GLUE ? min(1., a + e.g * .12) : a);
  }
  vec3 vn = view * N;
  outColor *= fade;
  outNormal = inked ? vec4(.5, .5, 0., 1.) : vec4(vn.xy * .5 + .5, id + (cap ? .5 : 0.), 1.);
}`;

const FINISH_VERTEX = `${HEADER}
in vec2 corner;
out vec2 uv;
void main() {
  uv = corner * .5 + .5;
  gl_Position = vec4(corner, 0, 1);
}`;

const FINISH_FRAGMENT = `${HEADER}
in vec2 uv;
out vec4 o;
uniform sampler2D colorTex, normalTex, photoTex;
uniform vec2 px;
uniform float blur, wipe, time, key, scale, wiping, glow, shade, hasPhoto, lod;
uniform vec4 photoRect;

// the desk photo, with soft shadows under whatever floats above it
vec4 photoAt(vec2 u) {
  vec2 t = (u - photoRect.xy) / photoRect.zw;
  if (hasPhoto < .5 || t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) return vec4(0.);
  vec3 c = textureLod(photoTex, t, lod).rgb;
  float a = 0.;
  for (int i = 0; i < 8; i++) {
    float k = float(i) * 2.4;
    a += texture(colorTex, u + px * scale * (vec2(-5., 8.) + vec2(cos(k), sin(k)) * float(i + 1) * 1.1)).a;
  }
  return vec4(c * (1. - .045 * a), 1.);
}

vec3 backdrop(vec2 u) {
  vec4 f = photoAt(u);
  if (f.a > 0.) return f.rgb;
  vec2 d = (u - vec2(.5, .60)) * vec2(1., 1.25);
  return vec3(.052, .052, .058) + vec3(.105, .10, .108) * exp(-dot(d, d) * 7.) * (.3 + .7 * key) * glow;
}

vec3 scene(vec2 u) {
  vec4 s = texture(colorTex, u);
  return s.rgb + backdrop(u) * (1. - s.a);
}

void main() {
  float X = gl_FragCoord.x;
  vec3 c;
  if (X < wipe) { // the drawing: paper, with ink wherever the surface turns or the part changes
    vec3 paper = vec3(.945, .95, .945);
    vec4 s = texture(colorTex, uv);
    c = s.rgb + paper * (1. - s.a);
    float e = 0.;
    for (int i = 0; i < 4; i++) {
      vec2 d = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(0, 1) : i == 2 ? vec2(1, 1) : vec2(1, -1)) * px * scale * .8;
      vec4 a = texture(normalTex, uv + d), b = texture(normalTex, uv - d);
      e = max(e, max(step(.03, abs(a.z - b.z)), smoothstep(.28, .6, length(a.xy - b.xy))));
    }
    c = mix(c, vec3(.08, .085, .09), e * .95);
  } else { // the film: lens blur, vignette and grain
    float r = blur * smoothstep(.10, .55, abs(uv.y - .5)) * .017;
    c = scene(uv);
    if (r > .0006) {
      float w = 1.;
      vec2 asp = vec2(px.x / px.y, 1.);
      for (int i = 1; i < 20; i++) {
        float k = float(i) * 2.39996, q = sqrt(float(i) / 20.) * r;
        vec3 s = scene(uv + vec2(cos(k), sin(k)) * q * asp);
        float b = 1. + 3. * dot(s, s);
        c += s * b;
        w += b;
      }
      c /= w;
    }
    vec2 d = uv - .5;
    bool onP = photoAt(uv).a > 0.;
    if (!onP) c *= 1. - dot(d, d) * .75;
    c *= mix(1., smoothstep(-.12, .46, uv.y), shade);
    c += (fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453) - .5) * (onP ? .0 : .028);
  }
  c = mix(c, vec3(.94, .227, .11), wiping * smoothstep(1.6 * scale, .6 * scale, abs(X - wipe)));
  o = vec4(c, 1.);
}`;

/* ═══════════ 5. WEBGL PLUMBING ═══════════ */

const stage = $('#stage'), canvas = $('#gl');
const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 1, H = 1, wide = true; // the stage, in css pixels
let sharpness = 1, quality = 1; // canvas pixels per css pixel; quality drops on slow phones
let sceneProgram, finishProgram, meshes, screen, target, photoTexture = null;

function program(vertex, fragment) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  // set({name: value}) picks the right gl call for each uniform
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name, type } = gl.getActiveUniform(p, i), at = gl.getUniformLocation(p, name);
    uniforms[name] = v => {
      if (type == gl.FLOAT) gl.uniform1f(at, v);
      else if (type == gl.FLOAT_VEC2) gl.uniform2fv(at, v);
      else if (type == gl.FLOAT_VEC3) gl.uniform3fv(at, v);
      else if (type == gl.FLOAT_VEC4) gl.uniform4fv(at, v);
      else if (type == gl.FLOAT_MAT3) gl.uniformMatrix3fv(at, false, v);
      else if (type == gl.FLOAT_MAT4) gl.uniformMatrix4fv(at, false, v);
      else gl.uniform1i(at, v);
    };
  }
  return { id: p, set: values => { for (const name in values) uniforms[name](values[name]); } };
}

function texture(filter, smallFilter = filter) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smallFilter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

function attribute(at, data, size) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
}

function mesh({ triangles, data, solid }) {
  // turn every triangle to face outwards: one at a time for solids, all together for wrapped shapes
  const [P, N] = data, T = new Uint32Array(triangles), swap = t => ([T[t], T[t + 1]] = [T[t + 1], T[t]]);
  let facing = 0;
  for (let t = 0; t < T.length; t += 3) {
    const [a, b, c] = [T[t] * 3, T[t + 1] * 3, T[t + 2] * 3];
    const [ux, uy, uz, vx, vy, vz] = [b, c].flatMap(q => [P[q] - P[a], P[q + 1] - P[a + 1], P[q + 2] - P[a + 2]]);
    const cross = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const out = cross.reduce((sum, v, i) => sum + v * (N[a + i] + N[b + i] + N[c + i]), 0);
    if (!solid) facing += out;
    else if (out < 0) swap(t);
  }
  if (facing < 0) for (let t = 0; t < T.length; t += 3) swap(t);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  data.forEach((d, i) => attribute(i, d, i == 5 ? 4 : 3));
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, T, gl.STATIC_DRAW);
  return { vao, count: T.length };
}

function initGL() {
  sceneProgram = program(SCENE_VERTEX, SCENE_FRAGMENT);
  finishProgram = program(FINISH_VERTEX, FINISH_FRAGMENT);
  meshes = Object.fromEntries(Object.entries(PARTS).map(([name, part]) => [name, mesh(part)]));
  screen = gl.createVertexArray();
  gl.bindVertexArray(screen);
  attribute(gl.getAttribLocation(finishProgram.id, 'corner'), new Float32Array([-1, -1, 3, -1, -1, 3]), 2);
  target = { frame: gl.createFramebuffer() };
}

const deskPhoto = new Image();
deskPhoto.onload = loadPhoto;
function loadPhoto() {
  if (!deskPhoto.naturalWidth) return;
  photoTexture = texture(gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, deskPhoto);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
}

function resize() {
  W = stage.clientWidth;
  H = stage.clientHeight;
  wide = W / H > 1.05;
  sharpness = min(clamp(devicePixelRatio || 1, 1.6, 2) * quality, sqrt(2.8e6 / (W * H)));
  const w = (canvas.width = Math.round(W * sharpness)), h = (canvas.height = Math.round(H * sharpness));
  gl.deleteTexture(target.colour || null);
  gl.deleteTexture(target.normal || null);
  gl.deleteRenderbuffer(target.depth || null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
  const layer = (filter, slot) => {
    const t = texture(filter);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, slot, gl.TEXTURE_2D, t, 0);
    return t;
  };
  target.colour = layer(gl.LINEAR, gl.COLOR_ATTACHMENT0);
  target.normal = layer(gl.NEAREST, gl.COLOR_ATTACHMENT1);
  target.depth = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, target.depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, target.depth);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
}

/* ═══════════ 6. CAMERA AND RENDER ═══════════ */

let film = 0; // where we are, 0 to 1
let yaw = 0, pitch = 0; // how far the reader has dragged the magnet round
const during = name => ease(within(film, TIMES[name]));

function camera(at) {
  const shot = SHOTS.find(s => at < s.at[1]);
  if (shot) {
    const q = within(at, shot.at), t = shot.whip ? 0.03 * q + 0.97 * ease(within(q, shot.whip)) : q;
    const [cam, w] = [{}, mix(...shot.w, t)];
    for (const n of ['yaw', 'pitch', 'd', 'key']) cam[n] = mix(...shot[n], t);
    Object.assign(cam, { look: mix3(...shot.look, t), blur: shot.blur, shade: 1 });
    cam.w = w * (wide ? 1 : w > 1 ? 0.97 : 0.86);
    cam.h = w * (wide ? 0.52 : 0.3);
    if (!shot.finish) return cam;
    const z = ease(within(q, shot.finish)), end = camera(shot.at[1]); // hand over to the drawing's camera
    for (const n of ['yaw', 'pitch', 'w', 'h', 'blur', 'key', 'shade']) cam[n] = mix(cam[n], end[n], z);
    cam.look = mix3(cam.look, end.look, z);
    cam.d = 1 / mix(1 / cam.d, 1 / end.d, z);
    return cam;
  }
  const slice = name => ease(within(at, TIMES[name]));
  const turn = slice('turn'), explode = slice('explode'), level = slice('level');
  return {
    yaw: mix(mix(0, 0.55, turn), 0, level),
    pitch: mix(mix(0, 0.34, turn), 0, level),
    look: mix3(mix3([0, 0, 0], [wide ? 0.25 : 0.05, 0.55 * spread(), 0], explode), [0, wide ? 0.5 : 0.75, 0], level),
    w: mix(mix(wide ? 1.9 : 1.78, wide ? 2.1 : 1.78, turn), wide ? 2 : 1.75, level),
    h: mix(mix(1.62, 2.3 * spread(), explode), wide ? 2.75 : 3.6, level),
    d: mix(16, 11, level),
    blur: 0, key: 1, shade: 0,
  };
}
const spread = () => (wide ? 1 : 1.3); // parts are pulled further apart on a tall screen

// how high each part sits once everything is pulled apart
const heights = () => {
  const k = spread() * during('explode');
  return { paint: 2.05 * k, clay: k, foil: 0.3 * k, glue: -0.33 * k, magnet: -0.84 * k };
};

// where the desk photo is on the stage, scrolling up from below
function photoPlace() {
  const zoom = wide ? (1.45 * H) / PHOTO.h : max(H / PHOTO.h, W / 1070), seenW = W / zoom, seenH = H / zoom;
  const left = seenW < PHOTO.w ? -clamp(918 - seenW / 2, 0, PHOTO.w - seenW) * zoom : (W - PHOTO.w * zoom) / 2;
  const below = (1 - within(film, TIMES.photo)) * (H * 1.02 + clamp(835 - seenH / 2, 0, PHOTO.h) * zoom);
  return { zoom, left, top: below - clamp(835 - seenH / 2, 0, max(0, PHOTO.h - seenH)) * zoom };
}

// how much of the drawing covers the film, 0 to 1
const drawn = () => ease(film < TIMES.drawingOut[0] ? within(film, TIMES.drawingIn) : 1 - within(film, TIMES.drawingOut));

function render(time) {
  const cam = camera(film), high = heights(), photo = photoPlace(), paper = drawn();
  const sway = still ? 0 : 1, wipe = paper <= 0 ? -9 : paper >= 1 ? 1e5 : paper * canvas.width;
  const beforeDrawing = film < TIMES.drawingIn[0];
  const clean = film < TIMES.drawingIn[1]; // the film shows only the finished magnet; foil and glue arrive with the drawing
  const floor = beforeDrawing ? 1 : 1 - during('cutIn');
  stage.classList.toggle('paper', paper > 0.5);

  // the view
  const aspect = W / H, d = cam.d, loose = 1 - ease(clamp(within(film, TIMES.photo) * 6)); // dragging lets go once the photo arrives
  const yawNow = cam.yaw + (yaw + sin(time * 0.00035) * 0.035 * sway) * loose;
  const pitchNow = clamp(cam.pitch + pitch * loose, floor > 0.1 ? 0.03 : -1.4, 1.4);
  const eye = [cam.look[0] + d * sin(yawNow) * cos(pitchNow), cam.look[1] + d * sin(pitchNow), cam.look[2] + d * cos(yawNow) * cos(pitchNow)];
  const view = times(turnX(pitchNow), times(turnY(-yawNow), move(...cam.look.map(v => -v))));
  view[14] -= d;
  const half = max(cam.h, cam.w / aspect), near = d > 10 ? 2 : 0.12, far = 40, f = d / half;
  const lens = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  const toScreen = times(lens, view);

  // the flight to the table
  const fly = during('fly'), fade = 1 - during('land'), unit = (2 * half) / H; // unit = one css pixel, in the scene
  const landing = (name, ownWidth, tilt) => {
    const { at, w, turn } = DESK[name];
    const x = (photo.left + at[0] * photo.zoom - W / 2) * unit + cam.look[0], y = (H / 2 - photo.top - at[1] * photo.zoom) * unit + cam.look[1];
    const size = (w * photo.zoom * unit) / ownWidth;
    return { x, y, size, matrix: times(move(x, y, 0), turnZ(turn), turnX(tilt), scale(size)) };
  };

  // the scene
  const { set } = sceneProgram;
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
  gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 0, 1]);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(sceneProgram.id);
  const cutting = film > TIMES.cutIn[0] && film < TIMES.cutOut[1];
  const cut = cutting ? mix(mix(0.62, 0.03, during('cutIn')), 0.62, during('cutOut')) : 9; // everything nearer than this is sliced off
  set({
    camera: toScreen, eye, view: [0, 1, 2, 4, 5, 6, 8, 9, 10].map(i => view[i]),
    red: MAGNET.red, apart: high.paint, fly, fade, clean: clean ? 1 : 0, wipe, cut, floorA: floor, key: cam.key,
    sweep: sin(time * 0.00045) * 1.1 * sway + mix(-1, 1, 1 - abs(((film * 9) % 2) - 1)) * 0.7, // the light glides back and forth
  });

  const part = (name, kind, { at, lands, col, gloss, id }) => {
    gl.bindVertexArray(meshes[name].vao);
    set({ kind: KINDS[kind], home: at, col, gloss, id });
    if (lands) set({ spot: lands });
    gl.drawElements(gl.TRIANGLES, meshes[name].count, gl.UNSIGNED_INT, 0);
  };
  const switchOn = (what, on) => (on ? gl.enable(what) : gl.disable(what));
  const out = sin(PI * during('explode')) * 0.55; // the inner parts swing out to clear the clay
  const spot = landing('magnet', 0.77, 0.2);
  const magnetAt = times(move(...mix3([0, DISC.y + high.magnet, out], [spot.x, spot.y, 0], fly)), turnX((PI / 2 - 0.25) * fly), scale(mix(1, spot.size, fly)));
  const drawMagnet = () => {
    switchOn(gl.BLEND, fade < 1);
    part('clay', 'CLAY', { at: move(0, high.clay, 0), lands: landing('clay', 2, 0.55).matrix, col: mix3(CLAY, CLAY_IN_PHOTO, fly), gloss: 0.3, id: 0.1 });
    if (!beforeDrawing) part('foil', 'FOIL', { at: move(0, high.foil, out), lands: landing('foil', 2.3, 0.95).matrix, col: [0.66, 0.67, 0.69], gloss: 0.8, id: 0.5 });
    if (clean) {
      part('seat', 'SEAT', { at: move(0, DISC.y, 0), col: CLAY.map(c => c * 0.42), gloss: 0.2, id: 0.1 });
      part('disc', 'STEEL', { at: times(magnetAt, scale(1, mix(1.3, 1, paper), 1)), col: STEEL.map(c => c * 0.62), gloss: 0.74, id: 0.2 });
    } else part('disc', 'STEEL', { at: magnetAt, col: STEEL, gloss: 0.86, id: 0.2 });
    // see-through things last
    gl.enable(gl.BLEND);
    switchOn(gl.CULL_FACE, fly > 0.97);
    part('paint', 'PAINT', { at: move(0, 0, 1.6 * sin(PI * fly)), lands: landing('paint', 0.304, 0.9).matrix, col: [1, 0, 0], gloss: 0.6, id: 0.1 });
    gl.enable(gl.CULL_FACE);
    if (!cutting && !clean) part('glue', 'GLUE', { at: move(0, high.glue, out), lands: landing('glue', 1.9, 0.3).matrix, col: [0.8, 0.8, 0.76], gloss: 0.88, id: 0.4 });
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
  };
  if (floor > 0.01 && paper < 1) { // the reflection, then the floor over it
    set({ mirror: 1 });
    drawMagnet();
    set({ mirror: 0 });
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    part('floor', 'FLOOR', { at: move(0, -0.375, 0), col: [0, 0, 0], gloss: 0, id: 0 });
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
  }
  if (fade > 0) drawMagnet();

  // the finishing pass
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(finishProgram.id);
  [target.colour, target.normal, photoTexture || target.colour].forEach((t, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
  });
  gl.activeTexture(gl.TEXTURE0);
  const photoW = PHOTO.w * photo.zoom, photoH = PHOTO.h * photo.zoom;
  finishProgram.set({
    colorTex: 0, normalTex: 1, photoTex: 2, px: [1 / canvas.width, 1 / canvas.height], scale: sharpness,
    blur: cam.blur, key: cam.key, shade: cam.shade, glow: mix(1, 1.25, during('level')), time: still ? 0 : time % 997,
    wipe, wiping: paper > 0 && paper < 1 ? 1 : 0,
    hasPhoto: photoTexture && film > TIMES.photo[0] ? 1 : 0,
    photoRect: [photo.left / W, 1 - (photo.top + photoH) / H, photoW / W, photoH / H],
    lod: max(0, Math.log2(1240 / (photoW * sharpness))),
  });
  gl.bindVertexArray(screen);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  drawOutlines(photo);
  drawLabels(toScreen, high);
}

/* ═══════════ 7. LABELS ═══════════ */

const add = (tag, className, text, parent) => {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  parent.append(el);
  return el;
};
const show = (el, opacity) => {
  el.style.opacity = opacity;
  el.style.visibility = opacity < 0.02 ? 'hidden' : '';
};

const CAPTIONS = SHOTS.filter(s => s.cap).map(s => {
  const el = add('p', 'cap', s.cap, $('#caps')), inShot = q => mix(...s.at, q);
  return {
    el, at: s.at,
    second: s.cap2 && { el: add('span', '', ' ' + s.cap2, el), from: inShot(s.whip[1] - 0.03) },
    leaves: s.finish && [inShot(s.finish[0]), inShot(mix(...s.finish, 0.35))],
  };
});
CAPTIONS.push({ el: add('p', 'cap top', 'Aluminum-reinforced chassis.', $('#caps')), at: [0.535, 0.6] });

const label = (text, className = 'lab') => add('p', className, text, $('#labs'));
const SECTION = [ // text, the point it names, where the words go
  ['Red watercolor', [-1.05, 0.17, 0.07], [-1.12, 0.86, 0.07]],
  ['Clay body', [-0.02, 0.2, 0.07], [0, 0.86, 0.07]],
  ['Aluminum foil', [0.74, -0.158, 0.07], [1.12, 0.86, 0.07]],
  ['Magnet', [-0.2, -0.17, 0.07], [-0.6, -0.8, 0.07]],
].map(([text, point, words]) => ({ el: label(text), point, words }));
const lengthLabel = label('1 Cheeto');
const PART_LABELS = ['Red watercolor', 'Clay body', 'Aluminum foil'].map(text => label(text, 'lab one')).concat(['Hot glue', 'Magnet'].map(text => label(text)));
const bodyX = body.P.filter((_, i) => i % 3 == 0), ENDS = [min(...bodyX), max(...bodyX)];

function drawLabels(toScreen, high) {
  const project = v => {
    const [x, y, w] = [0, 1, 3].map(r => toScreen[r] * v[0] + toScreen[4 + r] * v[1] + toScreen[8 + r] * v[2] + toScreen[12 + r]);
    return [((x / w) * 0.5 + 0.5) * W, (0.5 - (y / w) * 0.5) * H];
  };
  const place = (el, [x, y], opacity, alignX = -50, alignY = -50) => {
    show(el, opacity);
    if (opacity > 0.02) el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${alignX}%,${alignY}%)`;
  };
  let ink = '';
  const line = (...points) => (ink += 'M' + points.map(p => p.map(v => v.toFixed(1))).join('L'));
  const dot = ([x, y]) => (ink += `M${(x - 2.5).toFixed(1)} ${y.toFixed(1)}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0`);

  for (const { el, at, second, leaves } of CAPTIONS) {
    const on = film >= at[0] && film < at[1];
    show(el, on ? ease(clamp((film - at[0]) / 0.01)) * (leaves ? 1 - within(film, leaves) : 1) : 0);
    if (second) second.el.style.opacity = ease(clamp((film - second.from) / 0.003));
  }

  // callouts on the cutaway, and its length
  const section = film < TIMES.cutOut[0] ? during('sectionLabels') : 0;
  for (const { el, point, words } of SECTION) {
    const from = project(point), to = project(words), above = to[1] < from[1];
    place(el, to, section, -50, above ? -100 : 0);
    if (section > 0.5) { line(from, [to[0], to[1] + (above ? 6 : -6)]); dot(from); }
  }
  place(lengthLabel, project([0, -1.3, 0.07]), section, -50, 20);
  if (section > 0.5) {
    const ends = ENDS.map(x => project([x, -1.3, 0.07]));
    line(...ends);
    ends.forEach(([x, y], i) => {
      const inward = i ? -8 : 8;
      line(project([ENDS[i], -0.5, 0.07]), [x, y + 6]);
      line([x + inward, y - 4], [x, y], [x + inward, y + 4]);
    });
  }

  // names of the parts once they are pulled apart
  const parts = film < TIMES.drawingOut[0] ? during('partLabels') : 0;
  const { paint, clay, foil } = high, glueY = DISC.y + high.glue, magnetY = DISC.y + high.magnet;
  const points = wide
    ? [[1.75, paint, 0], [1.75, clay, 0], [1.3, foil - 0.2, 0], [0.62, glueY, 0.1], [0.62, magnetY, 0.1]]
    : [[-0.8, paint - 0.36, 0.3], [-0.8, clay - 0.36, 0.3], [-0.8, foil - 0.38, 0.2], [0.62, glueY, 0.1], [0.62, magnetY, 0.1]];
  points.forEach((point, i) => {
    const [x, y] = project(point);
    if (i < 3 && !wide) return place(PART_LABELS[i], [x, y], parts, -50, 0);
    place(PART_LABELS[i], [x + 34, y], parts, 0, -50);
    if (parts > 0.5) line([x - 2, y], [x + 28, y]);
  });
  if (during('explode') > 0.3 && film < TIMES.drawingOut[0]) { // the dashed axis they were pulled along
    const [x0, y0] = project([0, paint + 0.75, 0]), [x1, y1] = project([0, high.magnet - 0.55, 0]), length = y1 - y0;
    for (let y = 0; y < length; y += 31) {
      const end = min(length, y + 16);
      line([mix(x0, x1, y / length), y0 + y], [mix(x0, x1, end / length), y0 + end]);
    }
  }
  $('#lines').innerHTML = `<path d="${ink}"/>`;
}

// Each outline is masked by its own shape, so it glows outwards only and the thing itself stays clear.
const outlines = $('#glow>g');
const EVERYWHERE = 'x="-200" y="-200" width="1800" height="2500"';
outlines.innerHTML = Object.entries(GLOW).map(([name, points]) => `
  <mask id="out-${name}" maskUnits="userSpaceOnUse" ${EVERYWHERE}>
    <rect ${EVERYWHERE} fill="#fff"/><path d="M${points}z" fill="#000"/>
  </mask>
  <g id="glow-${name}" mask="url(#out-${name})"><polygon class="halo" points="${points}"/><polygon points="${points}"/></g>`).join('')
  + '<path id="twinkle" d="M582 574Q582 603 611 603Q582 603 582 632Q582 603 553 603Q582 603 582 574z"/>';

function drawOutlines({ left, top, zoom }) {
  outlines.setAttribute('transform', `translate(${left.toFixed(1)} ${top.toFixed(1)}) scale(${zoom.toFixed(4)})`);
  const fadeIn = TIMES.land[1] - TIMES.land[0];
  for (const name in GLOW) {
    const since = film - (name == 'cheeto' ? CHEETO_LIT : TIMES.land[0]);
    const flare = still ? 0 : 0.25 * sin(PI * clamp(since / 0.03));
    $('#glow-' + name).setAttribute('opacity', (ease(clamp(since / fadeIn)) * (0.8 + flare)).toFixed(3));
  }
  $('#twinkle').classList.toggle('on', film > TWINKLE); // plays once
}

/* ═══════════ 8. ENGINE SOUND ═══════════ */
// Made from scratch in the browser, no sound file. It purrs through the film shots and revs with the scroll.

// One loop of uneven cylinder pops. Played faster = higher revs; the fixed filters after it are the exhaust pipe.
function motor(audio) {
  const rate = audio.sampleRate, POPS = 32, perSecond = 27, length = floor((rate * POPS) / perSecond);
  const LOUD = [1, 0.72, 0.9, 0.66, 1, 0.8, 0.6, 0.88], LATE = [0, 0.07, -0.04, 0.05, 0, -0.06, 0.08, 0]; // eight cylinders, none quite alike
  const buffer = audio.createBuffer(1, length, rate), samples = buffer.getChannelData(0);
  for (let i = 0; i < POPS; i++) {
    const loud = LOUD[i % 8] * (0.9 + 0.2 * hash(i, 3, 1)), start = floor(((i + LATE[i % 8] * 0.8) * rate) / perSecond);
    let hiss = 0;
    for (let j = 0; j < rate * 0.05; j++) {
      const t = j / rate;
      hiss += (Math.random() * 2 - 1 - hiss) * 0.25;
      const thump = sin(2 * PI * 82 * t) * exp(-t * 70) + 0.5 * sin(2 * PI * 171 * t) * exp(-t * 110) + 1.1 * hiss * exp(-t * 150);
      samples[(start + j + length) % length] += loud * (1 - exp(-t * 1800)) * thump;
    }
  }
  const pops = new AudioBufferSourceNode(audio, { buffer, loop: true });
  const filter = (type, frequency, Q, gain = 0) => new BiquadFilterNode(audio, { type, frequency, Q, gain });
  const grit = new WaveShaperNode(audio, { curve: Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2.2)) });
  const tone = filter('lowpass', 420, 0.7), volume = new GainNode(audio, { gain: 0 });
  [pops, filter('highpass', 85, 0.8), filter('peaking', 165, 1.1, 9), filter('peaking', 360, 1.4, 10), grit, tone, volume, audio.destination]
    .reduce((from, to) => from.connect(to));
  pops.start();
  return (revs, loudness, glide = 0.05) => {
    const to = (knob, value) => knob.setTargetAtTime(value, audio.currentTime, glide);
    to(pops.playbackRate, 0.95 + 2.5 * revs);
    to(tone.frequency, 380 + 1500 * revs);
    to(volume.gain, loudness * ENGINE.volume * mix(ENGINE.idle, 1, revs) * 0.5);
  };
}

let audio, drive = () => {}, soundOn = false, revs = 0, lastY = scrollY, lastYaw = 0;
const hush = () => drive(0, 0, 0.1);

const controls = add('div', '', '', stage);
controls.id = 'controls';
controls.addEventListener('pointerdown', e => e.stopPropagation()); // so a press doesn't grab the Cheeto
const drawButton = (button, title, shapes) => {
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${shapes}</svg>`;
  button.title = title;
  button.setAttribute('aria-label', title);
};
const soundButton = add('button', '', '', controls);
function drawSoundButton() {
  const waves = soundOn
    ? '<path d="M15.2 9a4.2 4.2 0 0 1 0 6M17.8 6.4a8 8 0 0 1 0 11.2"/>'
    : '<path d="M15.2 9a4.2 4.2 0 0 1 0 6"/><path class="gap" d="M4.5 3.5l16 17"/><path d="M4.5 3.5l16 17"/>';
  drawButton(soundButton, `Turn sound ${soundOn ? 'off' : 'on'}`, `<path class="solid" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>${waves}`);
}
drawSoundButton();
soundButton.onclick = () => {
  soundOn = !soundOn;
  drawSoundButton();
  if (!soundOn) return hush();
  if (!audio) { audio = new AudioContext(); drive = motor(audio); }
  audio.resume();
  revs = 0.75; // starts with a little vroom
};

function purr(dt, time) {
  const inFilm = 1 - within(film, TIMES.drawingIn), yawNow = camera(film).yaw;
  show(soundButton, inFilm);
  const screensPerSecond = (abs(scrollY - lastY) / H / dt) * 1000;
  const swing = abs(yawNow - lastYaw) > 1 ? 0 : abs(yawNow - lastYaw) / dt; // more than 1 is a cut, not a swing
  [lastY, lastYaw] = [scrollY, yawNow];
  const want = clamp((1 - exp(-screensPerSecond * 0.55)) * ENGINE.rev + swing * 90);
  revs += (want - revs) * (1 - exp(-dt / (want > revs ? 170 : 620))); // quick to rev, slow to settle
  if (soundOn) drive(clamp(revs + 0.012 * sin(time * 0.0031) + 0.01 * sin(time * 0.0083)), inFilm);
}

/* ═══════════ 9. RUNNING IT ═══════════ */

const scroller = $('#scroll');
let goal = 0; // where the scroll says the film should be; `film` glides after it
let onScreen = true, request = 0, lastTime = 0, slowFrames = 0;
let drag = null, spin = 0;

// scroll distance -> film time, giving each shot its `long` share
const REEL = [...SHOTS.map(s => [s.at[1] - s.at[0], s.long || 1]), [1 - SHOTS.at(-1).at[1], 1]];
const REEL_LENGTH = REEL.reduce((sum, [length, long]) => sum + length * long, 0);
function readScroll() {
  let left = clamp(-scroller.getBoundingClientRect().top / (scroller.offsetHeight - innerHeight)) * REEL_LENGTH, at = 0;
  goal = 1;
  for (const [length, long] of REEL) {
    if (left <= length * long) { goal = at + left / long; break; }
    left -= length * long;
    at += length;
  }
}

// The play button scrolls for you, until you scroll, press a key or grab the Cheeto.
const playButton = add('button', '', '', controls);
let playing = false, playhead = 0; // playhead = the page's scroll position, kept here because browsers round theirs
function play(on) {
  playing = on;
  playhead = scrollY;
  drawButton(playButton, on ? 'Pause' : 'Play', `<path class="solid" d="${on ? 'M7.5 5.5h2.5v13H7.5zM14 5.5h2.5v13H14z' : 'M8 5.5v13l10.5-6.5z'}"/>`);
  playButton.append(on ? 'Pause' : 'Play');
}
play(false);
playButton.onclick = () => {
  if (!playing && goal > 0.99) scroller.scrollIntoView({ behavior: 'instant' }); // at the end: start again
  play(!playing);
};
for (const type of ['wheel', 'pointerdown', 'keydown']) {
  addEventListener(type, e => { if (playing && (type == 'wheel' || !controls.contains(e.target))) play(false); }, { passive: true, capture: true });
}
function autoScroll(dt) {
  playhead += ((scroller.offsetHeight - innerHeight) * dt) / (PLAY_SECONDS * 1000);
  scrollTo({ top: playhead, behavior: 'instant' });
  if (goal > 0.9999) play(false);
}

// film shots cut; the camera glides only inside a shot. -1 = the drawing onwards, and the shot that glides into it.
const shotAt = x => SHOTS.findIndex(s => x < s.at[1] && !s.finish);

function frame(time) {
  const dt = min(50, time - lastTime || 16);
  lastTime = time;
  if (playing) autoScroll(dt);
  film = still || shotAt(film) != shotAt(goal) ? goal : film + (goal - film) * (1 - exp(-dt / 110));
  if (abs(goal - film) < 1e-5) film = goal;
  if (!drag) { // spin on, slow down, and settle facing the camera again
    yaw += spin * dt;
    spin *= exp(-dt / 400);
    const rest = Math.round(yaw / (2 * PI)) * 2 * PI;
    if (abs(spin) < 0.0006) yaw = mix(yaw, rest, 1 - exp(-dt / 1400));
    pitch *= exp(-dt / 900);
  }
  render(time);
  purr(dt, time);
  slowFrames = dt > 30 ? slowFrames + 1 : max(0, slowFrames - 0.5);
  if (slowFrames > 25 && quality > 0.5) { quality *= 0.8; slowFrames = 0; resize(); }
  request = onScreen ? requestAnimationFrame(frame) : 0;
}
const wake = () => {
  if (request || !onScreen) return;
  lastTime = 0;
  request = requestAnimationFrame(frame);
};

if (gl) {
  scroller.style.height = 100 + 1060 * REEL_LENGTH + (CSS.supports('height', '1svh') ? 'svh' : 'vh');
  initGL();
  resize();
  deskPhoto.src = DESK_PHOTO; // from desk-photo.js
  readScroll();
  film = goal;

  addEventListener('scroll', readScroll, { passive: true });
  new ResizeObserver(() => { resize(); readScroll(); wake(); }).observe(stage);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (!onScreen) hush(); wake(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onScreen = false; });
  canvas.addEventListener('webglcontextrestored', () => { initGL(); resize(); loadPhoto(); onScreen = true; wake(); });

  stage.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    spin = 0;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = max(1, e.timeStamp - drag.t);
    yaw -= dx * 0.009;
    spin = mix(spin, (-dx * 0.009) / dt, 0.5);
    if (e.pointerType == 'mouse') pitch = clamp(pitch + dy * 0.006, -1.2, 1.2);
    drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  });
  for (const type of ['pointerup', 'pointercancel']) stage.addEventListener(type, () => (drag = null));
} else scroller.remove(); // no 3D in this browser: the writing simply carries on

/* ═══════════ 10. SPEC CARD ═══════════ */
// Hover, tap or tab to a magnet in the fridge photo to see its card.

const card = $('#sheet');
const hideCard = () => card.classList.remove('on');
function showCard(x, y) {
  // beside the pointer, flipping to its other side near the edge of the window
  const fit = (at, size, room) => clamp(at + 18 + size > room - 8 ? at - 18 - size : at + 18, 8, max(8, room - size - 8));
  card.style.transform = `translate(${fit(x, card.offsetWidth, innerWidth)}px,${fit(y, card.offsetHeight, innerHeight)}px)`;
  card.classList.add('on');
}
for (const [x, y, width, turn] of FLEET) {
  const spot = add('button', 'spot', '', $('#photo'));
  spot.setAttribute('aria-label', 'Hot Cheeto magnet');
  spot.setAttribute('aria-describedby', 'sheet');
  spot.style.cssText = `left:${x}%;top:${y}%;--w:${width}%;--r:${turn}deg`;
  for (const type of ['pointerenter', 'pointermove']) spot.addEventListener(type, e => showCard(e.clientX, e.clientY));
  spot.addEventListener('pointerleave', e => { if (e.pointerType == 'mouse') hideCard(); });
  spot.onblur = hideCard;
  spot.onfocus = () => {
    if (!spot.matches(':focus-visible')) return;
    const at = spot.getBoundingClientRect();
    showCard(at.x + at.width / 2, at.y + at.height / 2);
  };
}
addEventListener('scroll', hideCard, { passive: true });
addEventListener('pointerdown', e => { if (!e.target.closest?.('.spot')) hideCard(); });
}
