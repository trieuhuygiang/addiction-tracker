// Life in the air of the grand vista: skeins of white cranes and companies of sword riders.
// Everything is drawn in world units on the overlay, small, sharp and always in motion.
import { onPaper } from './summits.js?v=26.0.0';
const { sin, cos, min, max, abs, PI, floor } = Math;
const rnd = (k) => abs(sin(k * 127.1 + 3.7) * 43758.5) % 1;
const smooth = (x) => ((x = min(1, max(0, x))), x * x * (3 - 2 * x));
// One crane, seen from the side. r is half the wing span, dir is where it is going.
export function crane(c, x, y, r, beat, dir, tilt, tone) {
  const up = sin(beat),
    tip = sin(beat - 0.75);
  c.save();
  c.translate(x, y + up * r * 0.06);
  c.rotate(tilt * dir);
  c.scale(dir * r, r);
  // The far wing, in shade.
  c.fillStyle = tone.shade;
  c.beginPath();
  c.moveTo(0.18, -0.02);
  c.quadraticCurveTo(0.32, -up * 0.43 - 0.06, 0.02, -(up * 0.53 + tip * 0.36));
  c.quadraticCurveTo(0.02, -up * 0.43 + 0.12, -0.2, 0.04);
  c.closePath();
  c.fill();
  c.lineCap = 'round';
  c.strokeStyle = tone.dark;
  c.lineWidth = 0.035;
  c.beginPath();
  c.moveTo(-0.24, 0.03);
  c.lineTo(-0.74, 0.1 + 0.03 * sin(beat * 0.5));
  c.stroke();
  c.fillStyle = tone.white;
  c.beginPath();
  c.ellipse(-0.02, 0.02, 0.27, 0.085, 0.05, 0, PI * 2);
  c.fill();
  c.strokeStyle = tone.white;
  c.lineWidth = 0.075;
  c.beginPath();
  c.moveTo(0.18, 0);
  c.quadraticCurveTo(0.36, 0.05, 0.55, -0.05);
  c.stroke();
  c.strokeStyle = tone.dark;
  c.lineWidth = 0.03;
  c.beginPath();
  c.moveTo(0.58, -0.05);
  c.lineTo(0.76, -0.03);
  c.stroke();
  c.fillStyle = '#d8352a';
  c.beginPath();
  c.arc(0.57, -0.08, 0.034, 0, PI * 2);
  c.fill();
  c.restore();
  wingNear(c, x, y, r, up, tip, dir, tilt, tone);
}
function wingNear(c, x, y, r, up, tip, dir, tilt, tone) {
  c.save();
  c.translate(x, y + up * r * 0.06);
  c.rotate(tilt * dir);
  c.scale(dir * r, r);
  const ey = -up * 0.52,
    ty = -(up * 0.66 + tip * 0.46);
  c.fillStyle = tone.white;
  c.beginPath();
  c.moveTo(0.16, 0);
  c.quadraticCurveTo(0.12, ey - 0.08, -0.3, ty);
  c.quadraticCurveTo(-0.26, ey + 0.1, -0.2, 0.05);
  c.closePath();
  c.fill();
  c.fillStyle = tone.dark;
  c.beginPath();
  c.moveTo(-0.3, ty);
  c.quadraticCurveTo(-0.16, ey + 0.02, -0.12, 0.05);
  c.lineTo(-0.22, 0.05);
  c.quadraticCurveTo(-0.34, ey + 0.1, -0.3, ty);
  c.fill();
  c.restore();
}
// A flight crosses the valley on a long curve: [x0, y0, x1, y1, rise, lap, start, birds, size]
const cranes = {
  wide: [
    [-760, 150, 2450, -260, -150, 74, 0.1, 9, 31],
    [2440, 40, -760, -120, -190, 96, 0.55, 7, 22],
    [-700, 560, 1300, 330, -90, 88, 0.72, 5, 38],
  ],
  tall: [
    [520, 640, 1160, 330, -70, 40, 0.12, 6, 22],
    [1160, -40, 510, -330, -60, 47, 0.6, 5, 20],
    [510, -820, 1170, -1130, -50, 52, 0.3, 7, 20],
  ],
};
const riders = {
  wide: [
    [-780, 330, 2450, 60, -210, 46, 0.3, 7, 1.7, '#8ff4ff'],
    [2440, 300, -760, 120, -130, 58, 0.05, 5, 1.5, '#ffd977'],
    [420, -640, 1900, 520, 260, 39, 0.66, 3, 1.8, '#ffe9a6'],
  ],
  tall: [
    [510, 610, 1170, 60, -80, 26, 0.35, 5, 1.2, '#8ff4ff'],
    [1170, -120, 500, -560, -50, 31, 0.8, 4, 1.15, '#ffd977'],
    [500, -650, 1170, -1080, -60, 34, 0.1, 5, 1.1, '#ffe9a6'],
  ],
};
const at = (r, u) => [r[0] + (r[2] - r[0]) * u, r[1] + (r[3] - r[1]) * u + 4 * r[4] * u * (1 - u)];
export function caravan(c, S, t, rider, alpha = 1) {
  const side = S.mapTall ? 'tall' : 'wide',
    storm = S.climate === 5,
    night = S.hour === 4,
    few = S.prefs.light,
    paper = onPaper(S);
  c.save();
  if (S.prefs.cranes !== false && ![1, 5].includes(S.climate)) {
    const tone = night
      ? { white: '#cfdcf5', shade: '#92a5cc', dark: '#1d2745' }
      : S.hour === 3
        ? { white: '#fff0dc', shade: '#d9b0a2', dark: '#3a2230' }
        : paper
          ? { white: '#fdfcf8', shade: '#a9b4b8', dark: '#20262b' }
          : { white: '#ffffff', shade: '#cddae8', dark: '#232a3a' };
    for (const [n, r] of cranes[side].entries()) {
      const u = (t / r[5] + r[6]) % 1.25;
      const count = few ? 3 : r[7],
        dir = r[2] > r[0] ? 1 : -1;
      for (let i = 0; i < count; i++) {
        // A wedge with a loose order. Each bird rides the air a little differently.
        const arm = i % 2 ? 1 : -1,
          rank = floor((i + 1) / 2),
          v = u - rank * r[8] * 0.00062 * (side === 'tall' ? 3.6 : 1.2);
        if (v <= 0 || v >= 1) continue;
        const [x, y] = at(r, v),
          [x2, y2] = at(r, min(1, v + 0.01)),
          bank = Math.atan2(y2 - y, abs(x2 - x));
        // They beat their wings for a while, then glide.
        const glide = smooth(sin(t * 0.5 + i * 0.7 + n) * 2 - 0.5),
          beat = t * 5.2 + i * 0.9 + n * 2;
        c.globalAlpha = alpha * smooth(v * 14) * smooth((1 - v) * 14);
        crane(
          c,
          x,
          y + arm * rank * r[8] * 0.62 + sin(t * 0.8 + i * 2.2) * r[8] * 0.22,
          r[8] * (0.88 + 0.2 * rnd(i + n * 9)),
          glide > 0.5 ? 0.42 + 0.08 * sin(t + i) : beat,
          dir,
          bank * 0.7,
          tone,
        );
      }
    }
  }
  if (S.prefs.swords !== false && !storm)
    for (const [n, r] of riders[side].entries()) {
      const u = (t / r[5] + r[6]) % 1.5;
      const count = few ? 2 : r[7],
        dir = r[2] > r[0] ? 1 : -1;
      for (let i = count - 1; i >= 0; i--) {
        const rank = floor((i + 1) / 2),
          arm = i % 2 ? 1 : -1,
          v = u - rank * (side === 'tall' ? 0.05 : 0.022);
        if (v <= 0 || v >= 1) continue;
        const off = arm * rank * 21 * r[8],
          show = alpha * smooth(v * 12) * smooth((1 - v) * 12);
        const [x, y] = at(r, v);
        // The path of the blade stays in the air as a ribbon of light.
        const long = side === 'tall' ? 0.16 : 0.085,
          tail = at(r, max(0, v - long));
        const hue = paper ? '#2f6a72' : r[9];
        const g = c.createLinearGradient(tail[0], tail[1] + off, x, y + off);
        g.addColorStop(0, hue + '00');
        g.addColorStop(0.7, hue + (paper ? '3a' : '66'));
        g.addColorStop(1, hue + (paper ? 'a0' : 'f2'));
        c.globalAlpha = show;
        c.fillStyle = g;
        c.beginPath();
        const steps = 9,
          back = [];
        for (let k = 0; k <= steps; k++) {
          const z = max(0, v - long * (1 - k / steps)),
            [a, b] = at(r, z),
            w = (k / steps) * 3.1 * r[8] * (1 + 0.25 * sin(t * 9 - k + i));
          c[k ? 'lineTo' : 'moveTo'](a, b + off - w);
          back.push([a, b + off + w]);
        }
        for (const p of back.reverse()) c.lineTo(...p);
        c.closePath();
        c.fill();
        const ahead = at(r, min(1, v + 0.006));
        c.save();
        c.translate(x, y + off + sin(t * 1.7 + i) * 2);
        c.rotate(Math.atan2(ahead[1] - y, abs(ahead[0] - x)) * dir * 0.8);
        c.scale(dir, 1);
        rider(c, 0, 0, r[8] * (i ? 1 : 1.18), i % 6, t);
        c.restore();
      }
    }
  c.restore();
}
