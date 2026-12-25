// Small lives of the valley: birds around the towers, koi, drifting petals and qi.
import { mist, dot } from './spirit.js?v=16.0.0';
const { sin, cos, PI, floor, abs, max, min } = Math;
const rnd = (i) => abs(sin(i * 91.727 + 13.17) * 7919.31) % 1;
// x, y, spread x, spread y of the crowns, then the fall and the kind of petal.
const crowns = {
  wide: [
    [1600, 275, 74, 34, 250, 0],
    [1400, 358, 52, 26, 200, 0],
    [1625, 356, 40, 24, 220, 0],
    [170, 690, 130, 50, 240, 1],
    [1540, 760, 110, 50, 180, 1],
  ],
  tall: [
    [875, 655, 55, 40, 330, 0],
    [905, 760, 34, 30, 300, 0],
    [80, 1110, 80, 70, 420, 1],
    [880, 1290, 50, 90, 320, 1],
    [120, 90, 90, 50, 520, 1],
  ],
};
const towers = {
  wide: [
    [206, 74, 96, 17, 9],
    [837, 34, 190, 20, 11],
    [1505, 96, 100, 15, 6],
  ],
  tall: [
    [121, 392, 84, 16, 8],
    [470, 318, 150, 22, 10],
    [832, 420, 86, 14, 6],
  ],
};
const pools = {
  wide: [
    [470, 600],
    [1010, 560],
    [1240, 620],
    [560, 480],
    [360, 640],
    [1060, 470],
  ],
  tall: [
    [180, 1080],
    [650, 1110],
    [760, 1130],
    [420, 880],
    [260, 1150],
    [620, 860],
  ],
};
function swallow(c, x, y, r, beat, tilt, color) {
  const h = sin(beat) * r * 0.62;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.strokeStyle = color;
  c.lineWidth = max(0.7, r * 0.17);
  c.beginPath();
  c.moveTo(-r, -h);
  c.quadraticCurveTo(-r * 0.42, -r * 0.34 - h * 0.35, 0, 0);
  c.quadraticCurveTo(r * 0.42, -r * 0.34 - h * 0.35, r, -h);
  c.stroke();
  c.restore();
}
function flock(c, S, t, list) {
  if (S.prefs.cranes === false || [1, 3, 5].includes(S.climate)) return;
  const night = S.hour === 4;
  for (const [n, [x, y, rx, ry, count]] of list.entries()) {
    for (let i = 0; i < count; i++) {
      const lag = i * 0.13 + 0.05 * sin(i * 5),
        a = t * (0.34 - n * 0.045) - lag + n * 2,
        wide = 1 + 0.16 * sin(t * 0.23 + i * 2.1),
        px = x + rx * wide * cos(a),
        py = y + ry * sin(a) + 9 * sin(t * 0.4 + i * 1.3) + 5 * sin(i * 7.1),
        near = sin(a);
      // The far half of the circle is behind the roof.
      if (near < 0 && abs(px - x) < rx * 0.42) continue;
      c.globalAlpha = (night ? 0.42 : 0.78) * (0.62 + 0.38 * near);
      swallow(c, px, py, 3.1 + 1.1 * near, t * (7.4 + rnd(i)) + i * 1.7, -0.2 * sin(a), night ? '#aac3e4' : '#26344a');
    }
  }
}
function petals(c, S, t, list) {
  if (S.climate === 3 || S.climate === 1 || S.climate === 5) return;
  const wind = 26 + 16 * sin(t * 0.31) + 9 * sin(t * 0.83);
  for (const [n, [x, y, w, h, fall, kind]] of list.entries()) {
    const count = S.prefs.light ? 3 : 9;
    for (let i = 0; i < count; i++) {
      const k = n * 31 + i,
        life = t * (0.055 + 0.035 * rnd(k)) + rnd(k + 7),
        z = life % 1,
        s = k + floor(life) * 17,
        px = x + (rnd(s) - 0.5) * 2 * w + z * wind * (1.6 + rnd(k + 3) * 2) + 13 * sin(z * 11 + k),
        py = y + (rnd(s + 5) - 0.5) * 2 * h + z * fall + 5 * sin(z * 17 + k);
      c.save();
      c.globalAlpha = min(1, z * 9, (1 - z) * 5) * (S.hour === 4 ? 0.62 : 0.95);
      c.translate(px, py);
      c.rotate(z * 9 + k);
      c.scale(0.35 + 0.65 * abs(sin(t * 1.9 + k)), 1);
      c.fillStyle = kind ? (k % 3 ? '#e2321f' : '#ff7a35') : k % 3 ? '#ffc0d8' : '#fff0f5';
      c.beginPath();
      if (kind) {
        c.moveTo(0, -3.4);
        c.lineTo(1, -0.9);
        c.lineTo(3.3, -0.7);
        c.lineTo(1.3, 0.8);
        c.lineTo(1.7, 3);
        c.lineTo(0, 1.6);
        c.lineTo(-1.7, 3);
        c.lineTo(-1.3, 0.8);
        c.lineTo(-3.3, -0.7);
        c.lineTo(-1, -0.9);
      } else c.ellipse(0, 0, 1.5, 2.5, 0.3, 0, PI * 2);
      c.fill();
      c.restore();
    }
  }
}
// A leap lasts 1.1 seconds. Rings remain on the water where the fish left and entered.
function koi(c, S, t, list) {
  for (let j = 0; j < 2; j++) {
    const lap = 7.3 + j * 4.1,
      n = floor(t / lap),
      age = t - n * lap;
    if (age > 3.4) continue;
    const [x0, y0] = list[floor(rnd(n * 3 + j) * list.length) % list.length],
      x = x0 + (rnd(n + 9 * j) - 0.5) * 60,
      y = y0 + (rnd(n + 4) - 0.5) * 16,
      dir = rnd(n + j + 2) > 0.5 ? 1 : -1,
      u = age / 1.1,
      reach = 25;
    for (const [a, px] of [
      [age, x],
      [age - 1.02, x + dir * reach],
    ])
      for (let k = 0; k < 3; k++) {
        const z = (a - k * 0.2) / 1.7;
        if (z <= 0 || z >= 1) continue;
        c.globalAlpha = 0.55 * (1 - z) ** 2;
        c.strokeStyle = S.hour === 4 ? '#bfe2ff' : '#f4fff8';
        c.lineWidth = 1.1;
        c.beginPath();
        c.ellipse(px, y, 3 + 25 * z, (3 + 25 * z) * 0.24, 0, 0, PI * 2);
        c.stroke();
      }
    if (u < 1) {
      const px = x + dir * reach * u,
        py = y - 76 * u * (1 - u),
        slope = Math.atan2(-76 * (1 - 2 * u), dir * reach);
      c.save();
      c.globalAlpha = min(1, u * 9, (1 - u) * 9);
      c.translate(px, py);
      c.rotate(slope);
      c.fillStyle = '#fff2e2';
      c.beginPath();
      c.ellipse(0, 0, 6.2, 2.1, 0, 0, PI * 2);
      c.fill();
      c.fillStyle = '#f0531f';
      c.beginPath();
      c.ellipse(1.6, -0.5, 2.8, 1.5, 0, 0, PI * 2);
      c.ellipse(-3, -0.2, 1.5, 1.1, 0, 0, PI * 2);
      c.fill();
      const flick = sin(t * 26) * 1.6;
      c.beginPath();
      c.moveTo(-5.2, 0);
      c.lineTo(-9.8, -2.8 + flick);
      c.lineTo(-8.4, 0);
      c.lineTo(-9.8, 2.8 + flick);
      c.closePath();
      c.fill();
      c.restore();
    }
    for (const at of [0, 1.02])
      for (let k = 0; k < 9; k++) {
        const z = (age - at) / (0.45 + 0.3 * rnd(k));
        if (z <= 0 || z >= 1) continue;
        c.globalAlpha = 0.85 * (1 - z);
        dot(
          c,
          x + (at ? dir * reach : 0) + (rnd(k + 3) - 0.5) * 30 * z,
          y - 30 * z * (1 - z) * (0.7 + rnd(k)),
          0.9,
          '#f3ffff',
        );
      }
  }
}
// Threads of qi rise from the lake toward the palace. Brighter at dusk and by moonlight.
function qi(c, S, t) {
  if (S.prefs.light || !S.realm) return;
  const tall = S.mapTall,
    power = [0, 0.5, 0.34, 0.85, 1][S.hour] * ([1, 3, 5].includes(S.climate) ? 0.4 : 1),
    tone = S.hour === 4 ? '#8fe9ff' : '#ffe08a';
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 44; i++) {
    const z = (t * (0.028 + 0.02 * rnd(i + 5)) + rnd(i)) % 1,
      side = i % 2 ? 1 : -1,
      e = z * z * (3 - 2 * z),
      swirl = sin(z * 7 + t * 0.35 + i) * (1 - z * 0.6);
    const cx = tall ? 470 : 837,
      span = tall ? 330 : 560,
      x = cx + side * (span * (0.35 + 0.65 * rnd(i + 11)) * (1 - e * 0.8) + 26 * swirl),
      y = (tall ? 1080 : 620) - (tall ? 760 : 560) * e + 14 * swirl,
      a = sin(z * PI) ** 1.4 * power * (0.55 + 0.45 * sin(t * 1.7 + i * 2.3));
    if (a <= 0.02) continue;
    c.globalAlpha = a;
    mist(c, x, y, 7 + 5 * rnd(i + 2), tone, 0.42, 1);
    dot(c, x, y, 0.8 + 0.7 * rnd(i + 8), '#fffbe6');
  }
}
export function stir(c, S, t) {
  if (S.calm) return;
  const view = S.mapTall ? 'tall' : 'wide';
  c.save();
  c.lineCap = 'round';
  koi(c, S, t, pools[view]);
  flock(c, S, t, towers[view]);
  petals(c, S, t, crowns[view]);
  qi(c, S, t);
  c.restore();
}
