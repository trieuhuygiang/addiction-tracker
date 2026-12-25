// The hall of the ninth heaven: a lotus of jade light, an armillary that carries the moon,
// lamps that float where they please. Coordinates of the painting, 1672 x 941.
import { mist, dot } from './spirit.js?v=16.0.0';
const { sin, cos, PI, abs, min, max } = Math;
const rnd = (i) => abs(sin(i * 71.13 + 5.7) * 9133.1) % 1;
const heart = [968, 452],
  moon = [972, 190];
export function celestial(c, S, t) {
  const wake = S.fx === 'lotus' ? sin(min(1, S.u) * PI) : 0,
    breath = 0.5 + 0.5 * sin(t * 0.7),
    few = S.prefs.light;
  c.save();
  c.globalCompositeOperation = 'lighter';
  mist(c, ...heart, 250 + 130 * wake, '#ffe9a8', 0.2 + 0.1 * breath + 0.35 * wake, 0.62);
  mist(c, heart[0], heart[1] + 20, 420, '#3fd9b4', 0.12 + 0.05 * breath + 0.2 * wake, 0.5);
  mist(c, ...moon, 120, '#fff0cf', 0.3 + 0.12 * sin(t * 0.9), 1);
  // Three sparks run along the rings, each at its own pace.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < (few ? 6 : 16); i++) {
      const a = t * (0.55 + j * 0.23) * (j % 2 ? -1 : 1) - i * 0.05 * (j % 2 ? -1 : 1) + j * 2.1,
        tilt = [0.35, -0.62, 1.25][j],
        x0 = 128 * cos(a),
        y0 = [44, 58, 36][j] * sin(a);
      c.globalAlpha = (1 - i / 16) ** 2 * 0.9;
      dot(
        c,
        moon[0] + x0 * cos(tilt) - y0 * sin(tilt),
        moon[1] + x0 * sin(tilt) + y0 * cos(tilt),
        2.2 - i * 0.09,
        '#fff2c0',
      );
    }
  // Seeds of light leave the flower and climb to the open sky.
  const n = few ? 14 : 46;
  for (let i = 0; i < n; i++) {
    const z = (t * (0.035 + 0.03 * rnd(i)) + rnd(i + 3)) % 1,
      swirl = z * 7 + i * 2.4 + t * 0.12,
      r = (190 * (1 - z) + 40) * (0.4 + 0.6 * rnd(i + 8)),
      x = heart[0] + (1021 - heart[0]) * z + r * cos(swirl),
      y = heart[1] + 40 - 460 * z + r * 0.16 * sin(swirl);
    c.globalAlpha = sin(z * PI) * (0.55 + 0.45 * sin(t * 2 + i)) * (0.75 + wake);
    if (c.globalAlpha > 0.05) {
      mist(c, x, y, 9 + 6 * wake, i % 3 ? '#ffe29a' : '#8ff5dc', 0.7, 1);
      dot(c, x, y, 1.2 + 0.9 * rnd(i + 1), '#fffbe8');
    }
  }
  // The pool answers with rings of light.
  for (let i = 0; i < 4; i++) {
    const z = (t * 0.11 + i / 4) % 1;
    c.globalAlpha = (0.32 + 0.5 * wake) * (1 - z) * min(1, z * 6);
    c.strokeStyle = i % 2 ? '#a7ffe8' : '#ffe9b0';
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(966, 652, 90 + 390 * z, 12 + 50 * z, 0, 0, PI * 2);
    c.stroke();
  }
  // Lamps breathe.
  for (const [i, [x, y, r]] of [
    [361, 184, 78],
    [497, 306, 48],
    [628, 328, 40],
    [1421, 292, 52],
  ].entries())
    mist(c, x, y, r, '#ffbe62', 0.34 + 0.09 * sin(t * 2.3 + i * 2), 1);
  if (wake) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2 + t * 0.1,
        g = c.createLinearGradient(heart[0], heart[1], heart[0] + 520 * cos(a), heart[1] + 330 * sin(a));
      g.addColorStop(0, '#ffeeb5');
      g.addColorStop(1, '#6fe9c900');
      c.globalAlpha = 0.16 * wake;
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(...heart);
      c.lineTo(heart[0] + 540 * cos(a - 0.05), heart[1] + 340 * sin(a - 0.05));
      c.lineTo(heart[0] + 540 * cos(a + 0.05), heart[1] + 340 * sin(a + 0.05));
      c.fill();
    }
  }
  c.restore();
  // Slow petals, in front of everything
  c.save();
  for (let i = 0; i < (few ? 3 : 9); i++) {
    const z = (t * 0.03 + rnd(i + 20)) % 1,
      x = 300 + 1150 * rnd(i + 30) + 60 * sin(z * 6 + i),
      y = -20 + 900 * z;
    c.globalAlpha = 0.75 * sin(z * PI);
    c.save();
    c.translate(x, y);
    c.rotate(z * 7 + i);
    c.scale(0.4 + 0.6 * abs(sin(t * 1.3 + i)), 1);
    c.fillStyle = i % 2 ? '#c9fff0' : '#ffeec2';
    c.beginPath();
    c.ellipse(0, 0, 3.2, 6.4, 0.3, 0, PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();
}
