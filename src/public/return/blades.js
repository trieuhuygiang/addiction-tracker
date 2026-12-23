import { mist, dot } from './spirit.js?v=10.0.0';
import { rand, sat, ease, pulse, surface, shine, wave, sparks, wash } from './ether.js?v=10.0.0';
const { sin, cos, PI, max, min } = Math;
const cache = new Map();
// Jian along local X. The two bevels meet on a raised central ridge.
function jian(gold, detail) {
  const key = Number(gold) * 2 + Number(detail);
  if (cache.has(key)) return cache.get(key);
  const k = detail ? 2 : 0.5,
    canvas = surface(448 * k, 104 * k),
    c = canvas.getContext('2d');
  c.scale(k, k);
  c.translate(124, 52);
  const metal = c.createLinearGradient(-90, -30, -76, 34);
  ['#925021', '#ffda74', '#fffbd9', '#bc741a', '#713713', '#ffe493', '#ffd663', '#7b390d'].forEach((s, i) =>
    metal.addColorStop(i / 7, s),
  );
  function shape(s, color, edge, w = 1) {
    const p = new Path2D(s);
    c.fillStyle = color;
    c.fill(p);
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  const ice = gold ? '#ffe595' : '#8dfaff',
    dark = gold ? '#85521a' : '#0a415e';
  const glint = c.createLinearGradient(0, 0, 314, 0);
  [dark, ice, '#fffef1', ice, dark, ice, '#fff'].forEach((v, i) => glint.addColorStop(i / 6, v));
  shape('M-3 -16 L38 -16 L59 -12 L263 -8 L318 0 L263 8 L59 12 L38 16 L-3 16Z', '#f7ffff', ice, 1.8);
  shape('M0 0 L0 -12 L41 -13 L60 -9 L266 -6 L311 0Z', glint);
  shape('M0 0 L305 0 L260 5 L61 9 L41 13 L0 13Z', dark);
  shape('M18 0 L68 -2 L259 0 L68 2Z', ice);
  shape('M0 -10 Q42 -11 64 -3 L138 0 L57 4 Q38 13 0 11Z', dark, metal, 1.2);
  shape('M8 0 L42 -5 55 0 42 5Z M57 0 L67 -2 112 0 67 2Z', metal);
  shape('M-90 -8H-7V8H-90Z', '#11343e', metal, 2);
  for (let i = -84; i < -14; i += 8) shape('M' + i + ' -7l6 14h2l-6 -14Z', metal);
  shape('M-120 0 Q-107 -13 -89 -11 L-82 -7V7L-89 11Q-105 13 -120 0Z', metal, '#784316');
  dot(c, -100, 0, 5, ice);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    shape(
      'M-22 0L-19 -15Q-8 -12 0 -33 Q6 -44 29 -46 Q11 -29 33 -18 Q13 -21 9 -15 L25 0Z',
      metal,
      '#6d3814',
      1.6,
    );
    shape('M-9 -9 Q4 -17 9 -33 Q11 -20 21 -21 L9 -20Z', dark, ice);
    shape('M-20 -11Q-17 -26 -7 -25Q-19 -33 -24 -25L-13 -42Q-16 -32 0 -33 Q-1 -25 -20 -11Z', metal);
    c.restore();
  }
  shape('M-24 0L-3 -16 30 0 -3 16Z', metal, '#724215');
  shape('M-14 0L-3 -9 17 0 -3 9Z', dark, ice, 1.5);
  dot(c, -2, -1, 4.7, ice);
  dot(c, -3, -3, 2.2, '#fff');
  cache.set(key, canvas);
  return canvas;
}
function blade(c, x, y, angle, size, gold, phase, tilt = 1) {
  if (size <= 0.1) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const scale = size / 438;
  c.scale(scale, scale * tilt);
  c.globalCompositeOperation = 'lighter';
  const glow = gold ? '#ffad35' : '#50bfff';
  if (size > 59) mist(c, 118, 0, 246, glow, 0.57, 0.24);
  c.globalCompositeOperation = 'source-over';
  c.drawImage(jian(gold, size > 125), -124, -52, 448, 104);
  if (size > 65) {
    const p = phase % 1;
    shine(c, 53 + p * 206, -8 + p * 2, 57, glow, sin(PI * p) ** 4, 0.092);
    shine(c, 0, 0, 45, glow, 0.53);
    c.beginPath();
    c.moveTo(-118, 0);
    c.bezierCurveTo(-162, 5, -164, 23 * sin(phase * 5), -209, 8 * cos(phase * 3));
    c.quadraticCurveTo(-168, 30 * sin(phase * 5), -116, 2);
    c.fillStyle = gold ? '#bf3912' : '#3fa6b9';
    c.fill();
  }
  c.restore();
}
// Sample the same trajectory for the tapered wake and moving blade.
function trail(c, point, q, span, w, gold, n = 9) {
  const p = point(q),
    end = point(q - span);
  const g = c.createLinearGradient(p[0], p[1], end[0], end[1]),
    tone = gold ? '#ffc05b' : '#72dfff';
  g.addColorStop(0, tone + 'c5');
  g.addColorStop(0.42, tone + '54');
  g.addColorStop(1, tone + '00');
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = g;
  c.beginPath();
  const back = [];
  let [a, b] = point(q + 0.001);
  for (let i = 0; i <= n; i++) {
    const [x, y] = point(q - (i / n) * span),
      dx = a - x,
      dy = b - y,
      s = ((1 - i / n) * w) / max(0.001, Math.hypot(dx, dy));
    c.lineTo(x - dy * s, y + dx * s);
    back.push([x + dy * s, y - dx * s]);
    a = x;
    b = y;
  }
  for (let i = n; i >= 0; i--) c.lineTo(...back[i]);
  c.fill();
  c.restore();
}
function fly(c, fn, q, size, gold, alpha, phase, span, tilt = 1) {
  if (alpha < 0.005 || size < 0.1) return;
  const [x, y] = fn(q),
    [a, b] = fn(q + 0.002);
  c.save();
  c.globalAlpha *= sat(alpha);
  trail(c, fn, q, span, max(0.85, size * 0.052), gold);
  if (size > 45) trail(c, fn, q, span * 1.36, 1.25, gold, 15);
  blade(c, x, y, Math.atan2(b - y, a - x), size, gold, phase, tilt);
  c.restore();
}
// Looking south from the summit, the library is on the right and temple roofs below us.
const ridges = [
  [1503, 402],
  [177, 329],
  [1344, 583],
  [359, 582],
];
function stream(i, x, y, span, summit) {
  const lane = i % 4,
    side = lane % 2 ? -1 : 1,
    phase = (rand(i + 23) - 0.5) * 0.65,
    offset = rand(i + 18) - 0.5,
    alt = lane >= 2 ? 1 : -1;
  return (q) => {
    const a = q * PI * 2.14 + phase + alt * 0.37,
      arm = max(0, 1 - q) ** 1.14,
      r = arm * (1000 + 201 * offset);
    const radial = x + side * r * cos(a) * span;
    const height = y + arm * (203 + alt * 176 + 210 * sin(a) + offset * 203) - sin(PI * q) * 84;
    if (!summit) return [radial, height, sin(a) * arm];
    const [ox, oy] = ridges[lane],
      mix = ease(0.02, 0.49, q);
    return [
      radial * mix + (x + (ox + offset * 116 - x) * span) * (1 - mix),
      height * mix + (oy + offset * 65 - 632 * q) * (1 - mix),
      sin(a) * arm,
    ];
  };
}
export function converge(c, S, t) {
  const u = S.u,
    x = 843,
    y = S.scene === 0 ? 371 : 321,
    light = S.prefs.light,
    v = pulse(u, 0, 0.25, 0.77, 1),
    focus = pulse(u, 0.34, 0.75, 0.79, 0.97),
    impact = ease(0.765, 0.98, u);
  wash(c, '#07132e', 0.39 * v);
  mist(c, x, y, 636, '#3a79ae', v * 0.45, 0.64);
  const swarm = [],
    count = light ? 74 : 196,
    span = min(1, innerWidth / S.k / 1030);
  for (let i = 0; i < count; i++) {
    const delay = 0.034 + rand(i + 33) * 0.37,
      life = 0.731 - delay + rand(i + 30) * 0.055,
      q = (u - delay) / life;
    if (q <= 0 || q >= 1) continue;
    const fn = stream(i, x, y, span, S.scene === 17),
      z = fn(q)[2],
      angle = i * 0.9 + t,
      size = (33 + rand(i + 91) ** 3 * 182) * (1 + z * 0.93) * (1 - 0.83 * q);
    swarm.push({
      fn,
      q,
      size,
      z,
      angle,
      gold: i % 6 === 0,
      alpha: pulse(q, 0, 0.12, 0.93, 1) * (0.81 + z * 0.22),
    });
  }
  swarm.sort((a, b) => a.z - b.z);
  for (const p of swarm)
    fly(
      c,
      p.fn,
      p.q,
      p.size,
      p.gold,
      p.alpha,
      p.angle,
      0.033 + 0.00012 * p.size,
      0.92 + 0.22 * cos(p.angle * 1.7),
    );
  const rise = pulse(u, 0.26, 0.61, 0.765, 0.82);
  if (rise > 0) {
    const size = rise * min(315, y - 61),
      h = y - size * 0.712 - 12 * rise + 104 * ease(0.715, 0.82, u);
    c.save();
    c.globalAlpha = rise;
    shine(c, x, y, 152, '#ffc05c', focus * 0.4, 0.38);
    mist(c, x, h + 85, 222, '#ffbd42', 0.43, 0.94);
    blade(c, x, h, PI * 0.5, size, true, u * 5.5);
    c.restore();
  }
  shine(c, x, y, 487, '#ffca76', focus * 0.39, 0.055);
  if (u >= 0.765) {
    wave(c, x, y, 15 + 810 * impact, 0.26, '#ffe9ae', (1 - impact) * 0.67, t);
    sparks(c, x, y, (u - 0.765) / 0.235, light ? 42 : 141, 1.62);
    shine(
      c,
      x,
      y,
      560,
      '#ffd464',
      (1 - impact) * (S.prefs.quiet ? 0.18 : 0.55) * ease(0.755, 0.784, u),
      0.415,
    );
  }
}
const standard = [1460, 495, 1285, 218, 886, 200, 570, 368, 305, 554, 562, 690, 1040, 654, 1460, 495];
let lastPath, curve;
function strokeCurve(path) {
  if (lastPath === path) return curve;
  let length = 0;
  const pts = [];
  for (let i = 0; i < path.length; i += 2) {
    const p = pts.at(-1),
      d = p ? Math.hypot(path[i] - p[0], path[i + 1] - p[1]) : 0;
    if (p && d < 2) continue;
    length += d;
    pts.push([path[i], path[i + 1], length]);
  }
  if (!length) return strokeCurve(standard);
  lastPath = path;
  // Hermite interpolation with arc length knots avoids abrupt turns.
  return (curve = (q) => {
    const k = sat(q) * length;
    let lo = 0,
      hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid][2] <= k) lo = mid;
      else hi = mid;
    }
    const a = pts[lo - 1] || pts[lo],
      b = pts[lo],
      d = pts[hi],
      e = pts[hi + 1] || d,
      l = d[2] - b[2],
      f = (k - b[2]) / l;
    return [0, 1].map(
      (j) =>
        b[j] +
        (d[j] - b[j]) * f * f * (3 - 2 * f) +
        l * f * (1 - f) * (((1 - f) * (d[j] - a[j])) / (d[2] - a[2]) - (f * (e[j] - b[j])) / (e[2] - b[2])),
    );
  });
}
export function flight(c, S, t) {
  const u = S.u;
  if (S.drawing && S.stroke?.length > 3) {
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    for (let j = 0; j < S.stroke.length; j += 2) c.lineTo(S.stroke[j], S.stroke[j + 1]);
    for (const [color, w] of [
      ['#5bdeff3a', 9],
      ['#defaffd9', 1.6],
    ]) {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
    c.restore();
    return;
  }
  if (S.fx !== 'sword') return;
  const path = strokeCurve(S.stroke?.length >= 4 ? S.stroke : standard),
    aspect = min(1, innerWidth / S.k / 1280);
  const fn =
    aspect === 1 || S.stroke?.length >= 4
      ? path
      : (f) => {
          const [x, y] = path(f);
          return [836 + (x - 836) * aspect * 0.83, y];
        };
  const q = 0.18 * u + 0.82 * ease(0, 1, u),
    v = pulse(u, 0, 0.09, 0.9, 1);
  wash(c, '#071933', v * 0.24);
  for (let i = 0; i < (S.prefs.light ? 27 : 76); i++) {
    const z = rand(i + 13),
      [x, y] = fn(q - z * 0.21);
    c.save();
    c.globalAlpha = v * (1 - z);
    dot(c, x + sin(i) * 32 * z, y + sin(i * 19) * 63 * z, rand(i + 2) * 2, '#a8ecff');
    c.restore();
  }
  shine(c, fn(q)[0], 708, 385, '#6dfcff', v * 0.28, 0.13);
  fly(c, fn, q, 218 + 41 * sin(PI * q), false, v, t * 0.98, 0.14);
}
