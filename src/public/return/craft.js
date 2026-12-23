// Timed mechanical details, expressed in the local coordinates of each illustration.
import { clamp } from './places.js?v=10.1.0';
import { mist, dot } from './spirit.js?v=10.1.0';
const { PI, cos, sin, min, max } = Math,
  TAU = PI * 2;
const step = (u, a, b) => {
  const f = clamp((u - a) / (b - a), 0, 1);
  return f * f * (3 - 2 * f);
};
function stroke(c, pts, col, w) {
  c.beginPath();
  pts.forEach(([x, y]) => c.lineTo(x, y));
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke();
}
function material(c, a, b, cols) {
  const g = c.createLinearGradient(0, a, 0, b);
  cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
  return g;
}
function brass(c, y, h) {
  return material(c, y, y + h, ['#452512', '#ce9b4c', '#ffe0a2', '#99612f', '#281509']);
}
function striker(c, S) {
  const u = S.fx === 'bell' ? S.u : 0;
  const excursion =
    step(u, 0, 0.105) * -36 +
    step(u, 0.105, 0.185) * 90 -
    step(u, 0.185, 0.31) * 69 +
    step(u, 0.31, 0.42) * 15;
  const x = 53 + excursion,
    y = 493 + Math.sqrt(360 ** 2 - excursion ** 2) - 360;
  for (const a of [24, 146]) {
    stroke(
      c,
      [
        [53 + a, 123],
        [x + a, y],
      ],
      '#351808',
      6,
    );
    stroke(
      c,
      [
        [52 + a, 123],
        [x + a - 2, y],
      ],
      '#c89c5a',
      1.2,
    );
  }
  c.save();
  c.translate(x, y);
  c.fillStyle = material(c, -20, 20, ['#301206', '#bc7239', '#7b3a1c', '#281006']);
  c.fillRect(0, -20, 185, 40);
  for (let j = 0; j < 6; j++)
    stroke(
      c,
      [
        [0, -13 + j * 4],
        [92, -14 + j * 4],
        [185, -12 + j * 4],
      ],
      '#371c124b',
      1,
    );
  for (const a of [0, 18, 140, 169]) {
    c.fillStyle = brass(c, -22, 44);
    c.fillRect(a, -22, 12, 44);
  }
  c.fillStyle = '#ab7344';
  c.beginPath();
  c.ellipse(185, 0, 8, 20, 0, 0, TAU);
  c.fill();
  c.restore();
}
export function workpiece(c, S) {
  const u = S.u;
  if (!['hammer', 'temper'].includes(S.fx)) return;
  const forging = S.fx === 'hammer',
    v = forging ? step(u, 0.02, 0.34) : step(u, 0.04, 0.54);
  const x = forging ? 208 + 186 * v : 394 + 446 * v,
    y = forging ? 375 + 66 * v - 80 * sin(v * PI) : 441 + 145 * v - 88 * sin(v * PI);
  c.save();
  c.translate(x, y);
  c.rotate(forging ? -0.05 : 0.1 * v);
  const a = forging ? 1 : 1 - step(u, 0.47, 0.89);
  c.globalAlpha = (forging ? step(u, 0, 0.08) : 1) * (1 - step(u, 0.89, 1));
  c.fillStyle = material(
    c,
    -11,
    10,
    a > 0.32 ? ['#ff8d27', '#fff3a6', '#ff4809', '#842608'] : ['#4e636a', '#dbe5e6', '#354851'],
  );
  c.beginPath();
  c.moveTo(-127, -7);
  c.lineTo(96, -9);
  c.lineTo(125, 0);
  c.lineTo(97, 10);
  c.lineTo(-127, 8);
  c.closePath();
  c.fill();
  stroke(
    c,
    [
      [-96, -2],
      [87, 0],
    ],
    '#fff0c9',
    2,
  );
  mist(c, 0, 0, 153, '#ff6610', a * 0.54, 0.22);
  c.restore();
  if (!forging || u < 0.25 || u > 0.93) return;
  c.save();
  const bob = step(u, 0.28, 0.5) * (1 - step(u, 0.5, 0.72));
  c.globalAlpha = step(u, 0.25, 0.3) * (1 - step(u, 0.77, 0.93));
  c.translate(410, 245 + 156 * bob);
  c.rotate(-0.65 * (1 - bob));
  c.fillStyle = material(c, -8, 8, ['#ce8a41', '#703617', '#240e09']);
  c.fillRect(-234, -8, 248, 16);
  c.fillStyle = material(c, -33, 33, ['#313235', '#d6d4ca', '#777d7e', '#222627', '#9ba4a8']);
  c.beginPath();
  c.roundRect(-29, -33, 58, 66, 5);
  c.fill();
  c.fillStyle = '#402b1d';
  c.fillRect(-10, -7, 20, 14);
  c.restore();
}
function channel(c, S, t) {
  const u = S.fx === 'garden' ? S.u : 0;
  if (!u) return;
  const f = step(u, 0.08, 0.72),
    strength = step(u, 0, 0.12) * (1 - step(u, 0.87, 1));
  c.save();
  c.globalAlpha = strength;
  const pts = [
    [189, 322],
    [274, 394],
    [400, 470],
    [740, 538],
    [954, 584],
    [1150, 640],
    [1178, 728],
  ];
  c.fillStyle = brass(c, 300, 53);
  c.fillRect(172, 327 - 42 * step(u, 0, 0.11), 28, 46);
  c.lineCap = 'round';
  const len = f * (pts.length - 1),
    end = Math.floor(len);
  const path = pts.slice(0, end + 1);
  if (end < pts.length - 1) path.push(pts[end].map((v, i) => v + (pts[end + 1][i] - v) * (len - end)));
  stroke(c, path, '#125560bc', 12);
  stroke(c, path, '#79edebc0', 8);
  c.setLineDash([10, 20, 6, 27]);
  c.lineDashOffset = -t * 108;
  stroke(c, path, '#fff8da', 2);
  c.setLineDash([]);
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15 + t * 0.59;
    dot(c, 296 + 72 * cos(a), 510 + 86 * sin(a), 2.4, '#c6fffa');
  }
  if (f > 0.85)
    for (let i = 0; i < 4; i++) {
      let z = (t * 0.68 + i * 0.25) % 1;
      c.strokeStyle = 'rgba(196,251,255,' + (0.7 - 0.7 * z) + ')';
      c.beginPath();
      c.ellipse(1178, 726, z * 94, z * 17, 0, 0, TAU);
      c.stroke();
    }
  c.restore();
}
function dome(c, S, t) {
  const z = S.calm ? 1 : step(t - S.openAt, 0, 1.65),
    q = S.opened ? z : 1 - z;
  c.save();
  for (const side of [-1, 1]) {
    c.save();
    c.translate(836 + side * 713 * q, 0);
    c.scale(side, 1);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(836, 0);
    c.lineTo(836, 199);
    c.quadraticCurveTo(212, 128, 0, 115);
    c.closePath();
    c.fillStyle = material(c, 0, 200, ['#060f26', '#242d46', '#3c2640', '#150f14']);
    c.fill();
    c.clip();
    for (let i = 0; i < 18; i++) {
      let x = i * 48;
      stroke(
        c,
        [
          [x * 1.15, -10],
          [x, 200],
        ],
        '#0e1324',
        27,
      );
      stroke(
        c,
        [
          [x * 1.15 + 12, -10],
          [x + 12, 200],
        ],
        '#c99e5688',
        2,
      );
    }
    c.fillStyle = brass(c, 95, 42);
    c.fillRect(0, 97, 836, 16);
    c.fillRect(0, 0, 11, 158);
    c.restore();
  }
  if (q > 0.95) {
    const a = S.calm ? 0 : max(0, t - max(S.openAt + 1.65, S.orbitStart || 0));
    c.translate(331, 365);
    c.rotate(S.orbit * 0.14 - 0.38);
    c.strokeStyle = '#e9be76';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, 0, 181, 13 + 134 * Math.abs(cos(a * 0.56)), 0, 0, TAU);
    c.stroke();
    for (let i = 0; i < 12; i++) {
      let b = (i * TAU) / 12 + a * 0.42;
      dot(c, 181 * cos(b), (13 + 134 * Math.abs(cos(a * 0.56))) * sin(b), i ? 2 : 8, '#ffe7a9');
    }
  }
  c.restore();
}
function drips(c, x, y, h, t, n) {
  for (let i = 0; i < n; i++) {
    let f = (i * 0.318 + t * (0.69 + 0.03 * i)) % 1,
      dx = x + 24 * i;
    c.globalAlpha = (1 - f) * 0.8;
    stroke(
      c,
      [
        [dx, y + f * f * h],
        [dx - 1, y + f * f * h + 10 * f],
      ],
      '#cef5ff',
      1.35,
    );
  }
  c.globalAlpha = 1;
}
export const pillars = [
  [168, 544],
  [291, 461],
  [534, 430],
  [834, 420],
  [1134, 429],
  [1376, 454],
  [1509, 541],
  [64, 657],
  [1617, 653],
];
export function craft(c, S, t) {
  c.save();
  const id = S.scene,
    rain = S.climate === 1 || S.climate === 5;
  if (id === 1) striker(c, S);
  if (id === 4 && S.fx === 'fire') {
    const a = sin(S.u * PI) ** 2;
    c.globalCompositeOperation = 'screen';
    mist(c, 783, 672, 263, '#f7601d', 0.35 * a, 0.93);
    mist(c, 306, 763, 210, '#ff8323', 0.5 * a, 0.26);
  }
  if (id === 7) channel(c, S, t);
  if (id === 8) workpiece(c, S);
  if (id === 9 && rain) {
    drips(c, 1573, 122, 530, t, 1);
  }
  if (id === 10) dome(c, S, t);
  if (id === 13) {
    drips(c, 881, 79, 515, t, 8);
  }
  if (id === 14 && S.fx === 'ward') {
    const ordered = pillars.map((p, i) => pillars[((S.pillar || 0) + i) % 9]),
      f = S.u * 11;
    for (let i = 0; i < min(9, f); i++) {
      const [x, y] = ordered[i];
      mist(c, x, y, 63, '#ffdb71', min(f - i, 1) * (1 - step(S.u, 0.8, 1)), 1.72);
    }
  }
  if (id === 19) {
    for (let i = 0; i < 5; i++) {
      let f = (t * 0.42 + i * 0.2) % 1;
      mist(c, 1300 + 12 * sin(f * 6 + t), 751 - f * 123, 6 + 13 * f, '#fff9e1', 0.13 * sin(f * PI), 1.9);
    }
    if (rain) drips(c, 1315, 73, 483, t, 7);
  }
  if (id === 21) mist(c, 398, 362, 15, '#ffb84a', 0.78 + 0.14 * sin(t * 3), 0.84);
  c.restore();
}
