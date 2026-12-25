// The life of the sect on its great map: the watch at the gate, the swords on the training
// terrace, the array, the altar of thunder, the turtle that carries a mountain, the feast.
// Everything is placed by shares of the pictures in grand.js, so both layouts use one text.
import { seatOn, planeAt, climbed } from './grand.js?v=15.0.1';
import { garland, silk, fire, sentry, currents } from './gate.js?v=15.0.1';
import { mist, dot } from './spirit.js?v=15.0.1';
import { plume } from './ether.js?v=15.0.1';
const { sin, cos, PI, abs, max, min, floor } = Math;
const rnd = (i) => abs(sin(i * 53.71 + 9.13) * 8317.7) % 1;
const smooth = (x) => ((x = min(1, max(0, x))), x * x * (3 - 2 * x));

// The marks of all sites on the great map: x, y, width, height, side of the name.
export function mapSites(tall) {
  const at = (name, u, v, w, h, side) => {
    const s = seatOn(tall, name);
    return [...s.at(u, v), s.w * w, s.w * h, side];
  };
  const inner = tall
    ? {
        2: [836, 288, 170, 90, 'b'],
        4: [686, 500, 64, 46, 't'],
        5: [641, 238, 66, 130, 'b'],
        7: [1022, 486, 78, 46, 'l'],
        8: [612, 556, 54, 40, 'r'],
        10: [1040, 236, 70, 64, 'b'],
        11: [946, 560, 84, 42, 'l'],
        12: [1050, 610, 64, 46, 'l'],
        13: [972, 392, 58, 50, 'l'],
        16: [1040, 404, 84, 50, 'b'],
      }
    : {
        2: [836, 176, 320, 180, 'b'],
        4: [262, 492, 120, 80, 'b'],
        5: [203, 150, 130, 220, 'r'],
        7: [1440, 446, 170, 80, 'r'],
        8: [96, 500, 120, 80, 'l'],
        10: [1504, 126, 150, 110, 'r'],
        11: [1240, 540, 170, 70, 'b'],
        12: [1500, 596, 150, 90, 'b'],
        13: [1290, 366, 110, 84, 'l'],
        16: [1500, 342, 160, 80, 'r'],
      };
  return [
    null,
    at('son', 0.5, 0.4, 0.34, 0.3, 'b'),
    inner[2],
    at('phong', 0.56, 0.56, 0.6, 0.3, 'b'),
    inner[4],
    inner[5],
    at('rua', 0.5, 0.2, 0.8, 0.34, 'b'),
    inner[7],
    inner[8],
    at('ngo', 0.55, tall ? 0.34 : 0.42, 0.7, tall ? 0.6 : 0.8, 'b'),
    inner[10],
    inner[11],
    inner[12],
    inner[13],
    at('tran', 0.5, 0.2, 0.8, 0.26, 'b'),
    at('dan', 0.5, 0.16, 0.7, 0.4, 'b'),
    inner[16],
    at('vach', tall ? 0.42 : 0.6, tall ? 0.34 : 0.24, tall ? 0.5 : 0.6, 0.4, 'b'),
  ];
}
// The ninth heaven stands farther away than the lake, so its mark follows its own plane.
export function heavenSite(S) {
  const f = S.mapTall ? 0.84 : 0.72,
    [k, X, Y] = planeAt(S, f),
    [x, y, w, h] = S.mapTall ? [836, climbed(-1010), 440, 250] : [836, -215, 620, 330];
  return [(X + x * k - S.x) / S.k, (Y + y * k - S.y) / S.k, (w * k) / S.k, (h * k) / S.k, 'b'];
}

// ------------------------------------------------------------------ people
// A disciple in a long robe. `arm` lifts the sword arm, `lamp` gives a night watch its light.
// The hour lies on their clothes as it lies on the stones.
let hourTint = [1, 1, 1],
  tinted = new Map(),
  tintKey = '';
function light(S) {
  const key = [1, 5].includes(S.climate)
    ? 'rain'
    : S.hour === 4
      ? 'night'
      : S.hour === 3
        ? 'dusk'
        : S.hour === 1
          ? 'dawn'
          : 'day';
  if (key === tintKey) return;
  tintKey = key;
  tinted = new Map();
  hourTint = {
    day: [1, 1, 1],
    dawn: [0.98, 0.88, 0.9],
    dusk: [0.95, 0.68, 0.6],
    night: [0.5, 0.56, 0.78],
    rain: [0.62, 0.68, 0.76],
  }[key];
}
const hue = (hex) => {
  let v = tinted.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1, 7), 16);
    v = 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map((x, i) => Math.round(x * hourTint[i])).join(',') + ')';
    tinted.set(hex, v);
  }
  return v;
};
export function disciple(c, x, y, s, t, k, { arm = 0, step = 0, dir = 1, lamp = 0, seat = 0, tone } = {}) {
  const robe = hue(tone || ['#f3efe2', '#2d5273', '#e8ecf4', '#7d2f35', '#4a7a6a'][floor(rnd(k) * 5)]),
    sash = hue(['#b8423a', '#d9b063', '#4f86a8'][floor(rnd(k + 4) * 3)]),
    skin = hue('#edc8a4'),
    hair = hue('#211a28');
  c.save();
  c.translate(x, y);
  dot(c, 0.6, 0.4, 5.6, '#1a122a58', 0.28);
  if (lamp) mist(c, 7 * dir, -9, 20, '#ffb14a', lamp, 1);
  c.scale(s * dir, s);
  const sway = sin(t * 2.1 + k) * 0.7,
    walk = step ? sin(t * 6.4 + k) * 1.7 : 0;
  c.translate(0, step ? -abs(walk) * 0.35 : 0);
  if (seat) {
    c.fillStyle = robe;
    c.beginPath();
    c.moveTo(-6.6, 0);
    c.quadraticCurveTo(-5, -4.2, -2.6, -5);
    c.quadraticCurveTo(-3.6, -10, -1.4, -11.4);
    c.lineTo(1.4, -11.4);
    c.quadraticCurveTo(3.6, -10, 2.6, -5);
    c.quadraticCurveTo(5, -4.2, 6.6, 0);
    c.closePath();
    c.fill();
    dot(c, 0, -13.4, 2.1, skin, 1.12);
    dot(c, 0, -14.6, 2.25, hair, 0.7);
    dot(c, 0, -16.7, 1.05, hair);
    c.restore();
    return;
  }
  // hem, sleeve, body, sash, head and topknot
  c.fillStyle = robe;
  c.beginPath();
  c.moveTo(-2.4, -14.6);
  c.quadraticCurveTo(-4.4, -8, -4.8 + sway - walk * 0.6, -0.4);
  c.quadraticCurveTo(0, 1.1, 4.8 + sway * 0.6 + walk * 0.6, -0.4);
  c.quadraticCurveTo(4.2, -8, 2.4, -14.6);
  c.closePath();
  c.fill();
  c.fillStyle = '#00000024';
  c.beginPath();
  c.moveTo(0.4, -14);
  c.quadraticCurveTo(2.4, -7, 2.2 + sway * 0.4, 0.1);
  c.lineTo(4.8 + sway * 0.6, -0.4);
  c.quadraticCurveTo(4.2, -8, 2.4, -14.6);
  c.fill();
  c.fillStyle = sash;
  c.fillRect(-2.9, -9.6, 5.8, 1.25);
  c.strokeStyle = sash;
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(-1.6, -8.6);
  c.quadraticCurveTo(-2.4 + sway, -5, -3.2 + sway * 1.8, -2.6);
  c.stroke();
  const a = 1.15 - arm * 3.1,
    hx = 1.6 + 6.2 * cos(a),
    hy = -13 + 6.2 * sin(a);
  c.strokeStyle = robe;
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(1.4, -13);
  c.lineTo(hx, hy);
  c.stroke();
  if (arm) {
    const b = a - 0.25;
    c.strokeStyle = '#f4fbff';
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(hx, hy);
    c.lineTo(hx + 12 * cos(b), hy + 12 * sin(b));
    c.stroke();
  }
  dot(c, 0, -16.6, 2.15, skin, 1.12);
  c.fillStyle = hair;
  c.beginPath();
  c.ellipse(-0.35, -17.5, 2.35, 1.75, 0, 0, PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(-1.8, -17.6);
  c.quadraticCurveTo(-3.8, -13.6, -2.6 + sway * 0.4, -10.8);
  c.lineTo(-1, -14);
  c.fill();
  dot(c, -0.3, -19.6, 0.85, hair);
  c.restore();
}
// People on a road. They keep their distance, some stop to talk, and carry lamps after dark.
function road(c, t, path, n, s0, s1, lap, lamp, seed = 0) {
  const length = path.length - 1;
  for (let j = 0; j < n; j++) {
    const back = j % 2,
      phase = (t / (lap * (0.85 + 0.3 * rnd(j + seed))) + j / n + rnd(j * 3 + seed) * 0.05) % 1,
      u = back ? 1 - phase : phase,
      v = u * length,
      i = min(floor(v), length - 1),
      [x, y] = path[i],
      [X, Y] = path[i + 1],
      s = s0 + (s1 - s0) * u;
    c.globalAlpha = min(1, u * 16, (1 - u) * 16);
    const px = x + (X - x) * (v - i) + (back ? 5 : -5) * s,
      dir = (X - x) * (back ? -1 : 1) >= 0 ? 1 : -1;
    disciple(c, px, y + (Y - y) * (v - i), s, t, j + seed, { step: 1, dir, lamp });
    if (rnd(j + seed + 40) > 0.6)
      disciple(c, px + 8 * s, y + (Y - y) * (v - i) + s, s, t, j + seed + 70, { step: 1, dir });
  }
  c.globalAlpha = 1;
}
const night = (S) => (S.hour === 4 ? 0.62 : S.hour === 3 ? 0.4 : [1, 5].includes(S.climate) ? 0.35 : 0);

// ------------------------------------------------------------------ the great gate
// Drawn in the pixels of the full picture, 3344 across.
const arch = new Path2D('M1525 1534V1232Q1534 1190 1580 1172L1596 1146H1754L1770 1172Q1816 1190 1825 1232V1534Z');
export function greatGate(c, S, t) {
  const seat = seatOn(S.mapTall, 'son'),
    low = S.prefs.light,
    lit = max(0.14, night(S) * 1.3),
    dark = S.hour === 4;
  c.save();
  c.translate(seat.x, seat.y);
  c.scale(seat.w / 3344, seat.w / 3344);
  // Silk on the marble, forty feet long
  for (const [x, y, w, h, k] of [
    [566, 800, 84, 620, 0],
    [2778, 800, 84, 620, 2],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(4.9, 4.9);
    silk(c, 0, 0, w / 4.9, h / 4.9, t, k, dark);
    c.restore();
  }
  for (const [x, y, X, Y, sag] of [
    [500, 770, 330, 905, 60],
    [2844, 770, 3014, 905, 60],
    [1035, 830, 700, 1060, 70],
    [2309, 830, 2644, 1060, 70],
  ]) {
    c.save();
    c.scale(4.4, 4.4);
    garland(c, x / 4.4, y / 4.4, X / 4.4, Y / 4.4, sag / 4.4, low ? 2 : 4, t, lit);
    c.restore();
  }
  // The ward: still water made of light. It answers everyone who passes.
  c.save();
  c.clip(arch);
  c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(0, 1140, 0, 1534);
  g.addColorStop(0, '#ffe3a05c');
  g.addColorStop(0.5, '#86dcff4a');
  g.addColorStop(1, '#5fb8ff14');
  c.fillStyle = g;
  c.globalAlpha = (0.8 + 0.2 * sin(t * 1.3)) * (dark ? 0.6 : 1);
  c.fillRect(1500, 1130, 350, 410);
  if (!low)
    for (let i = 0; i < 6; i++) {
      const v = (t * 0.055 + i / 6) % 1;
      plume(
        c,
        1675 + 105 * sin(i * 2.4 + t * 0.3),
        1550 - 410 * v,
        170,
        96,
        i % 2 ? '#bdf3ff' : '#ffe6ad',
        sin(v * PI) * 0.5,
        sin(i + t * 0.2) * 0.6,
      );
    }
  for (let j = 0; j < 4; j++) {
    const z = (t * 0.22 + j / 4) % 1,
      r = 14 + 240 * z;
    c.globalAlpha = 0.6 * (1 - z) ** 1.6;
    c.strokeStyle = j % 2 ? '#fff0c4' : '#c9f6ff';
    c.lineWidth = 5 - 3 * z;
    c.beginPath();
    c.ellipse(1675, 1420, r * 0.72, r, 0, 0, PI * 2);
    c.stroke();
  }
  c.restore();
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [w, a] of [
    [22, 0.08],
    [9, 0.18],
    [3, 0.5],
  ]) {
    c.globalAlpha = a * (0.75 + 0.25 * sin(t * 1.3)) * (dark ? 1.1 : 0.8);
    c.lineWidth = w;
    c.strokeStyle = '#ffe2a0';
    c.stroke(arch);
  }
  c.restore();
  if (S.prefs.pilgrims !== false) {
    // The great stair, wide enough for two columns
    const lamp = night(S);
    for (const [x, seed] of [
      [1500, 11],
      [1840, 31],
    ])
      road(
        c,
        t + seed,
        [
          [x - (1672 - x) * 0.5, 2210],
          [x - (1672 - x) * 0.2, 2050],
          [x, 1800],
          [1675 + (x - 1672) * 0.4, 1548],
          [1675 + (x - 1672) * 0.25, 1505],
        ],
        low ? 2 : 5,
        5.2,
        3.6,
        58,
        lamp,
        seed,
      );
    road(
      c,
      t,
      [
        [840, 2150],
        [1250, 2170],
        [1672, 2205],
        [2100, 2170],
        [2500, 2150],
      ],
      low ? 2 : 5,
      5.6,
      5.6,
      96,
      lamp,
      57,
    );
    // On the wall walk above, small and slow
    road(
      c,
      t,
      [
        [600, 742],
        [1672, 742],
        [2744, 742],
      ],
      low ? 1 : 4,
      2.9,
      2.9,
      120,
      lamp,
      83,
    );
  }
  // The watch: two ranks down the stair, spears and pennants
  for (let i = 0; i < 4; i++) {
    const u = i / 3,
      y = 1590 + 385 * u,
      w = 470 + 215 * u,
      s = 4.3 + 1.5 * u;
    sentry(c, 1672 - w, y, s, -1, t, i);
    sentry(c, 1672 + w, y, s, 1, t, i);
  }
  fire(c, 1060, 2078, t, 1, 7.4);
  fire(c, 2284, 2078, t, 5, 7.4);
  if (!low) {
    c.save();
    // The golden currents know the old roof, 184 from its middle to the eaves.
    c.translate(1672 - 836 * 5.2, 40 - 527 * 5.2);
    c.scale(5.2, 5.2);
    currents(c, t, dark ? 1 : S.hour === 3 ? 0.95 : 0.7);
    c.restore();
  }
  c.restore();
}

// ------------------------------------------------------------------ the peaks
function trainingTerrace(c, S, t) {
  const s = seatOn(S.mapTall, 'phong'),
    q = s.w / 560;
  if (S.hour === 4 || S.climate === 5) {
    // At night one master stays, and a lamp.
    const [x, y] = s.at(0.5, 0.572);
    disciple(c, x, y, 1.25 * q, t, 3, { seat: 1, tone: '#eef1f6' });
    mist(c, x + 14 * q, y - 4 * q, 26 * q, '#ffb455', 0.5, 0.8);
    return;
  }
  // They move together, a master in front. One stroke lasts three seconds.
  const beat = (t / 3.1) % 1,
    lift = smooth(beat * 3) * (1 - smooth((beat - 0.42) * 5)),
    n = S.prefs.light ? 3 : 7;
  for (let i = 0; i < n; i++) {
    const row = i < 3 ? 0 : 1,
      col = row ? i - 4.5 : i - 1,
      [x, y] = s.at(0.565 + col * 0.088 + row * 0.044, 0.545 + row * 0.036);
    const z = beat - 0.42;
    if (z > 0 && z < 0.16) {
      c.save();
      c.globalAlpha = 0.75 * (1 - z / 0.16);
      c.strokeStyle = '#c8f4ff';
      c.lineWidth = 1.5 * q;
      c.beginPath();
      c.arc(x + 4 * q, y - 14 * q, 17 * q, -1.9 + z * 5, 0.2 + z * 5);
      c.stroke();
      c.restore();
    }
    disciple(c, x, y, 1.3 * q, t, i * 7 + 2, { arm: 0.12 + lift, tone: i === 1 ? '#2d5273' : '#f3efe2' });
  }
  const [x, y] = s.at(0.4, 0.552);
  disciple(c, x, y, 1.4 * q, t, 5, { tone: '#7d2f35', arm: 0.1 + 0.3 * lift });
}
const stones = [
  [88, 268],
  [148, 226],
  [268, 210],
  [420, 204],
  [568, 210],
  [690, 224],
  [758, 268],
].map(([x, y]) => [(x * 1.995 - 40) / 1610, (y * 1.995 - 395) / 1610]);
function array(c, S, t) {
  const s = seatOn(S.mapTall, 'tran'),
    dark = S.hour === 4 ? 1 : S.hour === 3 ? 0.8 : 0.55,
    q = s.w / 640;
  c.save();
  c.globalCompositeOperation = 'lighter';
  const [cx, cy] = s.at(0.493, 0.206);
  // Light runs along the rivers of the bronze map, then climbs the stones one by one.
  for (let i = 0; i < 3; i++) {
    const z = (t * 0.16 + i / 3) % 1;
    c.globalAlpha = dark * 0.55 * sin(z * PI);
    c.strokeStyle = i % 2 ? '#8fe9ff' : '#ffdf96';
    c.lineWidth = (2.4 - z) * q;
    c.beginPath();
    c.ellipse(cx, cy, s.w * 0.25 * z, s.w * 0.072 * z, 0, 0, PI * 2);
    c.stroke();
  }
  mist(c, cx, cy, s.w * 0.27, '#6fdcff', dark * (0.24 + 0.06 * sin(t * 1.4)), 0.3);
  const tops = stones.map(([u, v]) => s.at(u, v));
  tops.forEach(([x, y], i) => {
    const w = max(0, cos(t * 0.9 - i * 0.9)) ** 6;
    const g = c.createLinearGradient(0, y, 0, y - 150 * q);
    g.addColorStop(0, '#b9f6ff');
    g.addColorStop(1, '#7fdcff00');
    c.globalAlpha = dark * (0.14 + 0.7 * w);
    c.fillStyle = g;
    c.fillRect(x - (1.6 + 2.6 * w) * q, y - 150 * q, (3.2 + 5.2 * w) * q, 156 * q);
    mist(c, x, y, (12 + 13 * w) * q, '#c8f8ff', dark * (0.4 + 0.5 * w), 1);
    if (i) {
      const [a, b] = tops[i - 1];
      c.globalAlpha = dark * (0.1 + 0.45 * w);
      c.strokeStyle = '#a5eeff';
      c.lineWidth = 1.1 * q;
      c.beginPath();
      c.moveTo(a, b);
      c.quadraticCurveTo((a + x) / 2, min(b, y) - (24 + 5 * sin(t * 2 + i)) * q, x, y);
      c.stroke();
    }
  });
  c.restore();
  if (S.prefs.pilgrims !== false)
    for (const [i, [u, v]] of [
      [0.33, 0.29],
      [0.655, 0.285],
      [0.5, 0.3],
    ].entries())
      disciple(c, ...s.at(u, v), 1.35 * q, t, i + 21, {
        arm: 0.35 + 0.1 * sin(t + i),
        dir: u > 0.5 ? -1 : 1,
        tone: '#eef1f6',
      });
}
function bolt(c, x, y, X, Y, seed, w) {
  c.beginPath();
  c.moveTo(x, y);
  const n = 11;
  for (let i = 1; i <= n; i++) {
    const u = i / n,
      j = (1 - u) * (rnd(seed + i * 3) - 0.5) * 74 * w;
    c.lineTo(x + (X - x) * u + j, y + (Y - y) * u);
  }
  c.stroke();
}
function thunderAltar(c, S, t) {
  const s = seatOn(S.mapTall, 'dan'),
    q = s.w / 700,
    [x, y] = s.at(0.508, 0.115);
  c.save();
  c.globalCompositeOperation = 'lighter';
  // A shaft of the sun holds the altar.
  const top = y - 330 * q,
    g = c.createLinearGradient(0, top, 0, y);
  g.addColorStop(0, '#ffd87a00');
  g.addColorStop(1, '#ffe9ae');
  c.fillStyle = g;
  for (let i = 0; i < 4; i++) {
    c.globalAlpha = 0.1 + 0.07 * sin(t * 0.7 + i * 2);
    c.beginPath();
    c.moveTo(x + (i * 26 - 20) * q, top);
    c.lineTo(x + (i * 26 + 24) * q, top);
    c.lineTo(x + (i * 20 + 6) * q, y);
    c.lineTo(x + (i * 20 - 60) * q, y);
    c.fill();
  }
  mist(c, x, y, 88 * q, '#ffe19a', 0.4 + 0.1 * sin(t), 0.3);
  // Every few breaths heaven tests the stone.
  const lap = 8.5,
    n = floor(t / lap),
    age = t - n * lap;
  if (age < 0.62 && !S.prefs.quiet && !S.calm) {
    const v = (1 - age / 0.62) * (sin(age * 60) > -0.4 ? 1 : 0.35);
    c.globalAlpha = v;
    c.lineCap = 'round';
    for (const [w, tone] of [
      [9, '#8c6bff30'],
      [3.6, '#b9a3ff90'],
      [1.3, '#ffffff'],
    ]) {
      c.strokeStyle = tone;
      c.lineWidth = w * q;
      bolt(
        c,
        x + (rnd(n) - 0.5) * 120 * q,
        y - 420 * q,
        x + (rnd(n + 7) - 0.5) * 30 * q,
        y - 4 * q,
        n * 17 + floor(age * 18),
        q,
      );
    }
    mist(c, x, y - 8 * q, 130 * q, '#cbb8ff', 0.8 * v, 0.6);
  }
  c.restore();
  disciple(c, x - 6 * q, y + 3 * q, 1.2 * q, t, 9, { seat: 1, tone: '#f3efe2' });
}
function turtle(c, S, t) {
  const s = seatOn(S.mapTall, 'rua'),
    q = s.w / 640,
    [x, y] = s.at(0.925, 0.19),
    [ex, ey] = s.at(0.856, 0.162);
  // It breathes once in eight seconds.
  const z = (t / 8) % 1;
  if (z < 0.6)
    for (let i = 0; i < 4; i++) {
      const u = z / 0.6 - i * 0.12;
      if (u > 0 && u < 1)
        plume(
          c,
          x + (12 + 74 * u) * q,
          y - (4 + 16 * u) * q,
          (22 + 46 * u) * q,
          (14 + 26 * u) * q,
          '#f2fbff',
          sin(u * PI) * 0.5,
          i,
        );
    }
  const wake = max(0, sin(t * 0.8)) ** 3;
  c.save();
  c.globalCompositeOperation = 'lighter';
  mist(c, ex, ey, 9 * q, '#ffe27a', 0.35 + 0.5 * wake, 0.7);
  c.restore();
  const lamp = night(S);
  if (lamp)
    for (const [u, v] of [
      [0.33, 0.28],
      [0.45, 0.2],
      [0.56, 0.22],
      [0.24, 0.31],
    ])
      mist(c, ...s.at(u, v), 15 * q, '#ffb14d', lamp * (0.8 + 0.2 * sin(t * 4 + u * 40)), 1);
}
function insight(c, S, t) {
  const s = seatOn(S.mapTall, 'ngo'),
    q = s.w / 360,
    [x, y] = s.at(0.545, 0.438);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const v = 0.5 + 0.5 * sin(t * 0.8);
  mist(c, x, y - 12 * q, (34 + 8 * v) * q, '#ffe6a4', 0.34 + 0.16 * v, 1);
  for (let i = 0; i < 7; i++) {
    const z = (t * 0.12 + i / 7) % 1;
    c.globalAlpha = sin(z * PI) * 0.8;
    dot(c, x + 15 * q * sin(z * 6 + i * 2), y - (6 + 46 * z) * q, 1.1 * q, '#fff3c4');
  }
  c.restore();
  disciple(c, x, y, 1.35 * q, t, 1, { seat: 1, tone: '#f7f4ea' });
}
function feast(c, S, t) {
  const s = seatOn(S.mapTall, 'vach'),
    q = s.w / 1190,
    lamp = night(S);
  if (S.prefs.pilgrims !== false)
    road(
      c,
      t,
      [s.at(0.545, 0.36), s.at(0.62, 0.285), s.at(0.665, 0.235)],
      S.prefs.light ? 2 : 5,
      1.15 * q + 0.1,
      0.8 * q + 0.1,
      40,
      lamp,
      120,
    );
  if (!lamp || [1, 5].includes(S.climate)) return;
  // After sunset the guests of the ten thousand immortals let their lanterns go.
  for (let i = 0; i < (S.prefs.light ? 5 : 14); i++) {
    const z = (t * 0.021 + rnd(i)) % 1,
      [x, y] = s.at(0.36 + 0.5 * rnd(i + 5) + 0.05 * sin(z * 6 + i), 0.24 - 0.42 * z);
    const a = min(1, z * 8, (1 - z) * 3) * lamp * 1.5;
    c.globalAlpha = min(1, a);
    mist(c, x, y, 15 * q + 3, '#ff9a3c', 0.8, 1);
    c.fillStyle = '#ffd28a';
    c.fillRect(x - 2.4 * q - 0.6, y - 3.4 * q - 0.8, 4.8 * q + 1.2, 6.6 * q + 1.6);
  }
  c.globalAlpha = 1;
}
export function peaks(c, S, t) {
  light(S);
  c.save();
  for (const draw of [turtle, insight, feast, thunderAltar, trainingTerrace, array]) {
    c.save();
    draw(c, S, t);
    c.restore();
  }
  c.restore();
}
