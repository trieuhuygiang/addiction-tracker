// The mountain gate at work: silk, lanterns, braziers, sentries and the ward in the arch.
// Drawn in the coordinates of the wide painting. The upright painting shares the same gate.
import { mist, dot } from './spirit.js?v=14.0.0';
import { plume } from './ether.js?v=14.0.0';
const { sin, cos, PI, abs, max, min, floor } = Math;
const rnd = (i) => abs(sin(i * 77.31 + 3.7) * 6151.7) % 1;
const seat = (c, tall) => {
  if (!tall) return;
  c.translate(470 - 836 * 1.023, 1150 - 605 * 1.045);
  c.scale(1.023, 1.045);
};
const arch = new Path2D('M781 846V764Q783 744 800 735L814 727H855L869 735Q885 744 886 764V846Z');
const sideArch = new Path2D('M661 826V770H697V826Z M975 826V770H1011V826Z');
// The new storeys cover the end of the bridge. Walkers and the boat must pass behind them.
const storeys = new Path2D(
  'M744 521L770 527 836 515 902 527 928 521 920 536 903 541 903 556 938 552 966 563 957 579 928 583 922 606 1012 611 1012 640 700 700 660 640 660 611 750 606 744 583 715 579 706 563 734 552 769 556 769 541 752 536Z',
);
export function behindGate(c, tall, draw) {
  c.save();
  const outside = new Path2D();
  outside.rect(-900, -900, 3600, 3600);
  const m = tall ? new DOMMatrix([1.023, 0, 0, 1.045, 470 - 836 * 1.023, 1150 - 605 * 1.045]) : new DOMMatrix();
  outside.addPath(storeys, m);
  c.clip(outside, 'evenodd');
  draw();
  c.restore();
}
function lantern(c, x, y, s, t, k, glow) {
  c.save();
  c.translate(x, y);
  c.rotate(0.13 * sin(t * 1.35 + k * 0.8) + 0.05 * sin(t * 2.9 + k));
  c.scale(s, s);
  if (glow) mist(c, 0, 6, 17, '#ff8a2c', glow * (0.85 + 0.15 * sin(t * 5 + k * 3)), 1);
  c.fillStyle = '#d8a748';
  c.fillRect(-2, 0.6, 4, 1.4);
  c.fillStyle = '#c3261b';
  c.beginPath();
  c.ellipse(0, 5.4, 4.6, 4.1, 0, 0, PI * 2);
  c.fill();
  c.fillStyle = '#ff7a3a';
  c.beginPath();
  c.ellipse(-0.5, 5.2, 2.6, 3.4, 0, 0, PI * 2);
  c.fill();
  c.strokeStyle = '#7d1410';
  c.lineWidth = 0.5;
  c.beginPath();
  c.ellipse(0, 5.4, 2, 4.1, 0, 0, PI * 2);
  c.stroke();
  c.fillStyle = '#d8a748';
  c.fillRect(-1.8, 9, 3.6, 1.2);
  c.strokeStyle = '#e0483a';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(0, 10);
  c.quadraticCurveTo(0.6, 13, 0.9 * sin(t * 2 + k), 16);
  c.stroke();
  c.restore();
}
export function garland(c, x, y, X, Y, sag, n, t, glow) {
  const at = (u) => [
    x + (X - x) * u,
    y + (Y - y) * u + sag * 4 * u * (1 - u) + 1.4 * sin(t * 0.9 + u * 6 + x) * sin(u * PI),
  ];
  c.strokeStyle = '#5a1d14';
  c.lineWidth = 0.9;
  c.beginPath();
  for (let i = 0; i <= 18; i++) c.lineTo(...at(i / 18));
  c.stroke();
  for (let i = 1; i <= n; i++) lantern(c, ...at(i / (n + 1)), 1.3, t, i + x, glow);
}
// Hanging silk. Each row is shifted by a travelling fold, and folds are shaded by their slope.
export function silk(c, x, y, w, h, t, key, dark) {
  const rows = 26,
    wind = 0.6 + 0.4 * sin(t * 0.37 + key);
  c.save();
  c.fillStyle = '#d9a849';
  c.fillRect(x - w / 2 - 2, y - 2.4, w + 4, 2.4);
  for (let i = 0; i < rows; i++) {
    const v = i / rows,
      p = v * 5.4 - t * 2.1 + key,
      off = wind * v * v * 7 * sin(p) + v * v * 3.4 * wind,
      fold = cos(p) * v * wind,
      hh = h / rows + 0.6,
      top = y + v * h;
    const tip = v > 0.86 ? (v - 0.86) / 0.14 : 0;
    const g = c.createLinearGradient(x - w / 2 + off, 0, x + w / 2 + off, 0);
    const lum = (dark ? 0.62 : 1) * (1 + 0.24 * fold);
    const red = (r, a, b) => `rgb(${(r * lum) | 0},${(a * lum) | 0},${(b * lum) | 0})`;
    g.addColorStop(0, red(196, 142, 60));
    g.addColorStop(0.1, red(122, 14, 16));
    g.addColorStop(0.45, red(204, 34, 28));
    g.addColorStop(0.9, red(138, 16, 18));
    g.addColorStop(1, red(206, 152, 66));
    c.fillStyle = g;
    if (tip) {
      // Swallow tail
      const gap = (w / 2) * tip;
      c.fillRect(x - w / 2 + off, top, w / 2 - gap * 0.5, hh);
      c.fillRect(x + gap * 0.5 + off, top, w / 2 - gap * 0.5, hh);
    } else c.fillRect(x - w / 2 + off, top, w, hh);
  }
  // Golden lotus of the sect
  const v = 0.42,
    p = v * 5.4 - t * 2.1 + key,
    off = wind * v * v * 7 * sin(p) + v * v * 3.4 * wind;
  c.translate(x + off, y + h * v);
  c.scale(w / 17, w / 17);
  c.fillStyle = dark ? '#b98a3e' : '#f3cb6c';
  for (let k = -2; k <= 2; k++) {
    c.save();
    c.rotate(k * 0.56);
    c.beginPath();
    c.ellipse(0, -2.7, 1.25, 3.5, 0, 0, PI * 2);
    c.fill();
    c.restore();
  }
  c.fillRect(-3.4, 0.8, 6.8, 0.9);
  c.restore();
}
export function fire(c, x, y, t, k, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = '#3d2413';
  c.beginPath();
  c.moveTo(-7, -2);
  c.lineTo(7, -2);
  c.lineTo(4, 4);
  c.lineTo(-4, 4);
  c.fill();
  c.fillStyle = '#d7a34a';
  c.fillRect(-7.5, -3, 15, 1.6);
  c.globalCompositeOperation = 'lighter';
  mist(c, 0, -9, 36, '#ff7a1e', 0.46 + 0.1 * sin(t * 7 + k), 1);
  c.globalCompositeOperation = 'source-over';
  for (let j = 13; j >= 0; j--) {
    const u = (t * (0.95 + 0.4 * rnd(j + k)) + rnd(j * 3 + k)) % 1,
      w = (1 - u) * (3 + 1.8 * rnd(j)),
      px = (rnd(j + 9) - 0.5) * 8 * (1 - u * 0.4) + 2.4 * sin(t * 5 + j + u * 5) * u;
    c.globalAlpha = sin(min(1, 0.12 + u * 1.1) * PI) * 0.72;
    c.fillStyle = u < 0.3 ? '#fff0b0' : u < 0.62 ? '#ffa62e' : '#ee4a12';
    c.beginPath();
    c.ellipse(px, -4 - 23 * u, w * 0.82, w * 2, 0.16 * sin(t * 6 + j), 0, PI * 2);
    c.fill();
  }
  for (let j = 0; j < 5; j++) {
    const u = (t * 0.42 + rnd(j + k * 7)) % 1;
    c.globalAlpha = 1 - u;
    dot(c, 8 * sin(u * 6 + j * 2) + 6 * u, -14 - 44 * u, 0.75, '#ffc85a');
  }
  c.restore();
}
export function sentry(c, x, y, s, side, t, k) {
  const bow = max(0, sin(t * 0.42 + k * 0.35)) ** 18;
  c.save();
  c.translate(x, y);
  c.scale(s * side, s);
  dot(c, 0, 0.6, 6.4, '#1b132a70', 0.3);
  c.rotate(0.05 * bow);
  // Spear, pennant, robe, armour, belt and topknot
  c.strokeStyle = '#4a2c18';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(6, 0);
  c.lineTo(6, -27);
  c.stroke();
  c.fillStyle = '#e9eef2';
  c.beginPath();
  c.moveTo(6, -33);
  c.lineTo(7.4, -28);
  c.lineTo(6, -26.4);
  c.lineTo(4.6, -28);
  c.fill();
  c.fillStyle = '#c8291d';
  c.beginPath();
  c.moveTo(6, -26);
  c.quadraticCurveTo(10, -26 + 1.4 * sin(t * 4 + k), 13.6, -24.4 + 1.8 * sin(t * 4 + k - 1));
  c.lineTo(6, -21.6);
  c.fill();
  c.fillStyle = '#efe7d3';
  c.beginPath();
  c.moveTo(-3, -14);
  c.lineTo(-5.4 - 0.4 * sin(t * 1.7 + k), 0);
  c.lineTo(5.2, 0);
  c.lineTo(3, -14);
  c.fill();
  c.fillStyle = '#20435e';
  c.beginPath();
  c.moveTo(-4.2, -15);
  c.lineTo(-3.4, -7);
  c.lineTo(3.4, -7);
  c.lineTo(4.4, -15);
  c.quadraticCurveTo(0, -17.4, -4.2, -15);
  c.fill();
  c.fillStyle = '#c99a45';
  c.fillRect(-3.6, -8.2, 7.2, 1.3);
  c.strokeStyle = '#20435e';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(3.4, -13.6);
  c.lineTo(6, -10.4);
  c.stroke();
  dot(c, 0, -18.4, 2.5, '#e9c4a0', 1.12);
  c.fillStyle = '#1f1826';
  c.beginPath();
  c.ellipse(0, -19.8, 2.75, 1.9, 0, 0, PI * 2);
  c.fill();
  dot(c, 0, -22.4, 1.25, '#1f1826');
  c.fillStyle = '#d7ab55';
  c.fillRect(-1.3, -21.9, 2.6, 0.7);
  c.restore();
}
function ward(c, S, t, night) {
  c.save();
  c.clip(arch);
  c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(0, 727, 0, 846);
  g.addColorStop(0, '#ffe3a066');
  g.addColorStop(0.45, '#7fdcff5c');
  g.addColorStop(1, '#5fb8ff18');
  c.fillStyle = g;
  c.globalAlpha = 0.85 + 0.15 * sin(t * 1.3);
  c.fillRect(775, 720, 120, 130);
  for (let i = 0; i < 7; i++) {
    const v = (t * 0.06 + i / 7) % 1;
    plume(
      c,
      833 + 34 * sin(i * 2.4 + t * 0.3),
      850 - 130 * v,
      52,
      30,
      i % 2 ? '#bdf3ff' : '#ffe6ad',
      sin(v * PI) * 0.6,
      sin(i + t * 0.2) * 0.6,
    );
  }
  // Visitors cross every few seconds, and the ward answers like water.
  for (let j = 0; j < 4; j++) {
    const z = (t * 0.22 + j / 4) % 1,
      r = 4 + 74 * z;
    c.globalAlpha = 0.72 * (1 - z) ** 1.6;
    c.strokeStyle = j % 2 ? '#fff0c4' : '#c9f6ff';
    c.lineWidth = 1.6 - z;
    c.beginPath();
    c.ellipse(833 + 7 * sin(floor(t * 0.22 + j / 4) * 3), 806, r * 0.72, r, 0, 0, PI * 2);
    c.stroke();
  }
  c.restore();
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [w, a] of [
    [7, 0.09],
    [3, 0.2],
    [0.9, 0.62],
  ]) {
    c.globalAlpha = a * (0.75 + 0.25 * sin(t * 1.3)) * (night ? 1.15 : 0.9);
    c.lineWidth = w;
    c.strokeStyle = '#ffe2a0';
    c.stroke(arch);
  }
  c.globalAlpha = 0.16 + 0.05 * sin(t);
  c.fillStyle = '#ffcf7a';
  c.fill(sideArch);
  mist(c, 834, 706, 34, '#ffd577', 0.42 + 0.16 * sin(t * 1.3), 0.86);
  c.restore();
}
// Two streams of golden dust leave the ridge dragons, wind around the storeys and meet at the finial.
export function currents(c, t, power) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const side of [1, -1]) {
    const head = (t * 0.06 + (side > 0 ? 0 : 0.5)) % 1.25;
    for (let i = 0; i < 96; i++) {
      const lag = (i / 96) ** 1.35,
        u = head - lag * 0.3;
      if (u < 0 || u > 1) continue;
      const a = u * PI * 5 * side + (side > 0 ? 0 : PI),
        r = 184 * (1 - u) ** 0.85 + 7,
        loose = 3 + 13 * lag,
        x = 836 + r * sin(a) + (rnd(i * 3) - 0.5) * loose * 1.6 + 3 * sin(t * 2 + i),
        y = 650 - 122 * u + 0.17 * r * cos(a) + (rnd(i * 7) - 0.5) * loose + 9 * lag,
        // The far side of each turn is hidden by the roofs.
        front = min(1, max(0, (cos(a) + 0.3) * 2.4)),
        v = (1 - lag) ** 1.3 * front * power * min(1, u * 7) * (0.62 + 0.38 * sin(t * 6 + i * 2.3));
      if (v < 0.03) continue;
      c.globalAlpha = v;
      if (i % 4 === 0) mist(c, x, y, 11 * (1 - lag) + 3, '#ffc24e', 0.6, 1);
      dot(c, x, y, 0.5 + 1.5 * (1 - lag) * rnd(i + 5), i < 9 ? '#fffbe2' : '#ffd673');
    }
  }
  c.globalAlpha = 1;
  const z = 0.6 + 0.4 * sin(t * 1.07);
  mist(c, 836, 527, 24 + 8 * z, '#ffdf8d', (0.42 + 0.3 * z) * power, 1);
  c.restore();
}
export function gatehouse(c, S, t) {
  const night = S.hour === 4,
    dusk = S.hour === 3,
    wet = [1, 5].includes(S.climate),
    lit = night ? 0.85 : dusk || wet ? 0.66 : 0.16,
    low = S.prefs.light;
  c.save();
  seat(c, S.mapTall);
  if (lit > 0.3) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const [x, y, r] of [
      [836, 551, 46],
      [836, 597, 70],
      [775, 600, 30],
      [897, 600, 30],
      [527, 702, 34],
      [1145, 702, 34],
      [527, 790, 34],
      [1145, 790, 34],
    ])
      mist(c, x, y, r * (1 + 0.05 * sin(t * 3 + x)), '#ff9c34', lit * 0.5, 0.42);
    c.restore();
  }
  garland(c, 716, 574, 552, 668, 26, low ? 3 : 6, t, lit);
  garland(c, 956, 574, 1120, 668, 26, low ? 3 : 6, t, lit);
  for (const [x, y, w, h, k] of [
    [635, 738, 17, 84, 0],
    [1037, 738, 17, 84, 2],
    [742, 738, 13, 52, 4],
    [930, 738, 13, 52, 5.4],
  ])
    silk(c, x, y, w, h, t, k, night);
  ward(c, S, t, night);
  if (night || dusk || wet)
    for (const x of [748, 761, 907, 921]) mist(c, x, 786, 4.4, '#8ff4ff', 0.6 + 0.35 * sin(t * 1.9 + x), 1);
  fire(c, 584, 862, t, 1, 1.45);
  fire(c, 1088, 862, t, 5, 1.45);
  for (let i = 0; i < 3; i++) {
    sentry(c, 744 - i * 21, 866 + i * 7, 0.94 + i * 0.05, -1, t, i);
    sentry(c, 924 + i * 21, 866 + i * 7, 0.94 + i * 0.05, 1, t, i);
  }
  if (!low) currents(c, t, night ? 1 : dusk ? 0.95 : 0.72);
  c.restore();
}
export const throughArch = [
  [833, 936],
  [833, 884],
  [833, 850],
  [833, 806],
  [833, 762],
];
export const seatPoint = ([x, y], tall) => (tall ? [470 + (x - 836) * 1.023, 1150 + (y - 605) * 1.045] : [x, y]);
