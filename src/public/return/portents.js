import { atlasUrl, sprite } from './garden.js?v=12.0.0';
import { mist, dot, texture } from './spirit.js?v=12.0.0';
import { lights } from './places.js?v=12.0.0';
import { rand, ease, sat, pulse, plume, shine, wave, wash, surface } from './ether.js?v=12.0.0';
const { sin, cos, PI, max, abs } = Math,
  TAU = PI * 2;
function petals(c, u, t, n, x, y, r, color) {
  for (let i = 0; i < n; i++) {
    const p = rand(i + 89),
      z = (u * (0.66 + p * 0.71) + rand(i)) % 1;
    c.save();
    c.translate(
      x + (2 * rand(i + 8) - 1) * r + sin(z * 7 + i) * r * 0.13 - r * (z - 0.5) * 0.49,
      y + (z - 0.5) * r * 0.79 + 52 * sin(z * 5 + i),
    );
    c.rotate(z * 6 + i);
    const k = 0.16 + 0.82 * p ** 3;
    c.scale(k * (0.19 + abs(sin(t * 1.7 + i))), k);
    c.globalAlpha *= sin(PI * z) * 0.93;
    c.beginPath();
    c.moveTo(-10, 1);
    c.bezierCurveTo(-1, -10, 8, -6, 11, -4);
    c.bezierCurveTo(7, 4, 1, 9, -10, 1);
    c.fillStyle = color;
    c.fill();
    c.beginPath();
    c.moveTo(-10, 1);
    c.quadraticCurveTo(-1, 2, 10, -4);
    c.strokeStyle = '#fffadc';
    c.lineWidth = 1.65;
    c.stroke();
    c.restore();
  }
}
function easternMist(c, S, t) {
  const u = S.u,
    v = pulse(u, 0, 0.25, 0.83, 1),
    bg = texture('/sect/paintings/18.webp');
  wash(c, '#241642', 0.26 * v);
  c.save();
  c.globalAlpha = v;
  if (bg) {
    c.save();
    c.globalAlpha *= pulse(u, 0.42, 0.69, 0.84, 1);
    c.drawImage(bg, 0, 0, 1672, 941);
    c.restore();
  }
  for (let j = 0; j < (S.prefs.light ? 5 : 13); j++) {
    const x = 1840 - 2080 * u + (rand(j) - 0.5) * 2090,
      y = 323 + rand(4 * j) * 541;
    plume(
      c,
      x,
      y,
      612,
      139 + 36 * sin(t + j),
      j % 2 ? '#b692fe' : '#edd2ff',
      0.66,
      -0.14 + 0.14 * cos(j + u * 5),
    );
  }
  shine(c, 1477 - u * 416, 185, 572, '#ffbf95', 0.31 * v, 0.26);
  petals(c, u, t, S.prefs.light ? 52 : 149, 874, 481, 1063, '#e2a6fe');
  c.restore();
}
function skyRiver(c, S, t) {
  const u = S.u,
    v = pulse(u, 0, 0.24, 0.8, 1),
    atlas = texture(atlasUrl),
    light = S.prefs.light;
  wash(c, '#06214d', 0.28 * v);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let j = 0; j < (light ? 15 : 52); j++) {
    const a = rand(j),
      off = (a - 0.5) * 105,
      source = S.mapTall ? 973 : j % 2 === 0 ? 1202 : 1266;
    const point = (z) => [
      source +
        off * (0.84 + z * 1.73) +
        42 * sin(z * 5 + t + a * 3) * z -
        z * z * 392 +
        17 * sin(z * 12 + t * 0.75 + a * 4),
      438 - 532 * z,
    ];
    c.beginPath();
    for (let n = 0; n <= 31; n++) c.lineTo(...point(n / 31));
    c.lineWidth = 1 + rand(j + 2) * 5;
    c.strokeStyle = j % 4 ? '#6adfff' : '#fffbea';
    c.globalAlpha = v * (light ? 0.064 : 0.024);
    c.stroke();
    for (let m = 0; m < 4; m++) {
      const z = (t * (0.19 + rand(j) * 0.14) + rand(j + m * 31)) % 1,
        [x, y] = point(z);
      c.globalAlpha = v * sin(z * PI) * 0.85;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(...point(z + 0.004 + rand(j * 14 + m) * 0.012));
      c.lineWidth = 0.78 + rand(j + m) * 1.27;
      c.stroke();
      if (!m) mist(c, x, y, 15, '#70dfff', 0.63, 0.85);
    }
  }
  c.restore();
  for (let i = 0; i < 6; i++) {
    const z = (t * 0.3 + i / 6) % 1;
    plume(
      c,
      (S.mapTall ? 968 : 1257) + sin(8 * z + i) * 88,
      438 - 262 * z,
      155,
      72,
      '#c6feff',
      0.42 * v * sin(PI * z),
      -0.58 + z,
    );
  }
  if (atlas) {
    const x = 1476 - 897 * u,
      y = 223 + 67 * cos(u * 5.1),
      size = 91 + 108 * sin(u * PI);
    c.save();
    c.globalAlpha = v;
    shine(c, x, y + size * 0.23, size * 1.59, '#a6f7ff', 0.39, 0.14);
    sprite(c, atlas, 4, x, y, size);
    plume(c, x + size * 0.2, y + size * 0.22, size * 1.39, size * 0.19, '#d4fcff', 0.55, 0.03);
    c.restore();
  }
}
let paper;
function lantern() {
  if (paper) return paper;
  paper = surface(98, 128);
  const p = paper.getContext('2d');
  const s = new Path2D('M6 15 Q47 -5 92 15 Q101 52 77 110 Q50 126 21 110 Q-2 53 6 15'),
    g = p.createRadialGradient(49, 93, 4, 49, 77, 80);
  ['#ffffce', '#ffcf5c', '#ff9132', '#df5219', '#942d14'].forEach((v, i) => g.addColorStop(i / 4, v));
  p.fillStyle = g;
  p.fill(s);
  p.strokeStyle = '#ffdb87';
  p.lineWidth = 2;
  p.stroke(s);
  p.strokeStyle = '#9b331f8f';
  for (let i = -1; i <= 1; i++) {
    p.beginPath();
    p.moveTo(49 + i * 25, 6 + 5 * abs(i));
    p.quadraticCurveTo(49 + i * 27, 62, 49 + i * 15, 114);
    p.stroke();
  }
  p.beginPath();
  p.ellipse(49, 110, 27, 8, 0, 0, TAU);
  p.fillStyle = '#ffc453';
  p.fill();
  p.stroke();
  dot(p, 49, 105, 7, '#fffbc3', 1.61);
  return paper;
}
function lamps(c, S, t) {
  const u = S.u,
    v = pulse(u, 0, 0.23, 0.79, 1),
    room = S.scene === 16,
    minX = room ? 306 : 130,
    range = room ? 890 : 1390,
    n = S.prefs.light ? 48 : 129;
  wash(c, '#160e32', v * 0.53);
  c.save();
  if (room) {
    c.beginPath();
    c.rect(S.narrow ? 609 : 227, 26, S.narrow ? 455 : 970, 487);
    c.clip();
  }
  for (let j = 0; j < n; j++) {
    const a = rand(j + 23),
      depth = (j / n) ** 4,
      z = sat((u - 0.42 * rand(j)) * (1.07 + depth * 0.43)),
      x = minX + a * range + sin(t * 0.73 + j) * 18 + 40 * z,
      y = (room ? 481 : 590) + 112 * rand(j + 84) - z * (room ? 587 : 746),
      w = 3 + 3 * a + depth * 26;
    if (!z) continue;
    c.save();
    c.globalAlpha = v * pulse(z, 0, 0.16, 0.82, 1);
    c.translate(x, y);
    c.rotate(0.092 * sin(1.6 * t + j));
    mist(c, 0, 0, w * 2.36, '#ff9b34', 0.6, 1);
    c.drawImage(lantern(), -0.5 * w, -0.65 * w, w, w * 1.3);
    c.restore();
  }
  c.restore();
  if (room) {
    for (let j = 0; j < 25; j++)
      mist(c, 514 + rand(j) * 702, 615 + rand(j + 1) * 21, 34, '#ffb343', 0.16 * v, 0.28);
    mist(c, S.narrow ? 1006 : 1312, 163, 245, '#ffb34d', v * 0.37, 1);
  }
}
function river(c, S, t) {
  for (const [x, y, r] of [
    [210, 212, 154],
    [361, 247, 99],
    [494, 301, 56],
    [53, 393, 65],
    [292, 395, 45],
    [401, 384, 42],
  ])
    mist(c, x, y, r, '#ffab30', 0.28 + 0.08 * sin(t * 3 + x), 0.8);
  if (S.fx !== 'river') return;
  const u = S.u,
    atlas = texture(atlasUrl),
    v = pulse(u, 0, 0.093, 0.87, 1),
    color = lights[S.paper] || lights[0],
    x = 904 + 392 * u + 48 * sin(u * PI),
    y = 779 - 280 * u + 2 * sin(t * 3),
    w = 109 - 86 * u;
  c.save();
  c.globalAlpha = v;
  for (let j = 0; j < 3; j++) {
    const z = (t * 0.48 + j / 3) % 1;
    wave(c, x, y + z * 36, w * (0.42 + 0.6 * z), 0.13, color, 0.7 * (1 - z), t + j);
  }
  for (let i = 0; i < 19; i++)
    mist(
      c,
      x + w * 0.13 * sin(t * 2 + i * 4),
      y + w * i * 0.044,
      w * (0.22 + rand(i) * 0.33),
      color,
      (1 - i / 19) * 0.76,
      0.07,
    );
  c.translate(x, y);
  c.rotate(0.035 * sin(t * 2.6));
  if (atlas) sprite(c, atlas, 3, 0, -w * 0.25, w);
  mist(c, 0, -w * 0.145, w * 0.49, color, 0.65, 1);
  shine(c, 0, -w * 0.143, w * 0.28, color, 0.46, 0.46);
  dot(c, 0, -w * 0.17, w * 0.022, '#fff7c6', 2.17 + 0.34 * sin(t * 7));
  c.restore();
}
function garden(c, S, t) {
  const u = S.u,
    v = sin(PI * u),
    b = S.branch || 0,
    [x, y, width] = [
      [279, 621, 342],
      [1112, 567, 379],
      [1430, 417, 259],
    ][b];
  mist(c, x, y, width, '#ffc3b5', v * 0.21, 0.65);
  c.save();
  c.globalAlpha = v;
  petals(c, u, t, S.prefs.light ? 38 : 101, x, y, width, b === 2 ? '#e3c2ff' : '#ffa9c4');
  for (let i = 0; i < 49; i++) {
    const z = (u * 1.57 + rand(i)) % 1,
      a = x + width * (2 * rand(i + 61) - 1) + 18 * sin(z * 7 + i),
      h = y + rand(i + 1) * 175 - z * 317;
    mist(c, a, h, 14, '#f9e77c', sin(z * PI) * 0.85, 1);
    dot(c, a, h, rand(i + 2) * 1.9, '#fffbd4');
  }
  c.restore();
}
function prism(c, S, t) {
  const u = S.u,
    v = S.fx === 'prism' ? sin(PI * u) : 0,
    colors = ['#84fbfc', '#ffe894', '#bba3ff'];
  wash(c, '#001c36', v * 0.32);
  const axis = S.angle || 0;
  c.save();
  c.translate(480, 322);
  c.rotate(0.59);
  c.beginPath();
  c.ellipse(0, 0, 138, 66, 0, 0, TAU);
  c.clip();
  const band = c.createLinearGradient(-120, -52, 120, 60);
  const d = 0.28 + axis * 0.21;
  band.addColorStop(0, '#10253255');
  band.addColorStop(d - 0.09, '#ccddff18');
  band.addColorStop(d, '#fffad4d9');
  band.addColorStop(d + 0.14, colors[axis] + '55');
  band.addColorStop(1, '#0a102733');
  c.fillStyle = band;
  c.fillRect(-148, -74, 296, 148);
  c.restore();
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 3; j++) {
    const x = [145, 806, 1095][j],
      y = [226, 405, 290][j],
      color = colors[(j + (S.angle || 0)) % 3],
      a = (j === S.angle ? 0.36 : 0.05) + 0.03 * sin(t + j) + 0.39 * v;
    mist(c, x, y, 158, color, a, 1.16);
    const focus = 480 + sin(t * 0.82) * 6,
      g = c.createLinearGradient(x, y, focus, 322);
    g.addColorStop(0, color + '00');
    g.addColorStop(0.08, color + '9a');
    g.addColorStop(0.6, color + '43');
    g.addColorStop(1, color + 'aa');
    c.strokeStyle = g;
    c.lineCap = 'round';
    for (let k = 0; k < (S.prefs.light ? 10 : 24); k++) {
      const off = (rand(k + j * 23) - 0.5) * 99;
      c.globalAlpha = a * (k % 7 ? 0.135 : 0.26);
      c.beginPath();
      c.moveTo(x + off, y + off * 0.61);
      c.quadraticCurveTo((x + focus) * 0.5, (y + 322) * 0.5 + off * 0.49 + 11 * sin(t * 0.8 + k), focus, 322);
      c.lineWidth = k % 7 ? 11 : 0.9;
      c.stroke();
    }
    for (let k = 0; k < 18; k++) {
      const z = (rand(k + 8) + t * 0.29) % 1,
        px = x + (focus - x) * z,
        py = y * (1 - z) ** 2 + 2 * z * (1 - z) * ((y + 322) * 0.5) + 322 * z * z + (rand(k + 3) - 0.5) * 29;
      c.globalAlpha = sin(z * PI) * a;
      dot(c, px, py, 1 + rand(k) * 1.55, color);
    }
    c.globalAlpha = 1;
  }
  c.restore();
  if (v) {
    shine(c, 480, 322, 260, '#bbfbff', v * 0.38, 0.07);
    for (let i = 0; i < 9; i++) {
      const z = (t * 0.33 + i / 9) % 1;
      wave(c, 1302, 510 + z * 375, 24 + z * 237, 0.15, colors[i % 3], v * sin(PI * z) * 0.7, t + i);
    }
  }
}
function ward(c, S, t) {
  const u = S.u,
    v = pulse(u, 0, 0.33, 0.74, 1),
    r = 630 * ease(0, 0.45, u);
  wash(c, '#0c1937', v * 0.46);
  c.save();
  c.translate(836, 462);
  c.globalAlpha = v;
  const dome = c.createRadialGradient(0, 0, 0, 0, 0, max(1, r));
  dome.addColorStop(0, '#5ad7ff00');
  dome.addColorStop(0.86, '#61ecd517');
  dome.addColorStop(0.97, '#a2f8f752');
  dome.addColorStop(1, '#a2f8f700');
  c.save();
  c.scale(1, 0.61);
  c.beginPath();
  c.arc(0, 0, r, PI, TAU);
  c.fillStyle = dome;
  c.fill();
  c.restore();
  wave(c, 0, 0, r, 0.27, '#b0fff6', v, t);
  wave(c, 0, 0, r * 0.92, 0.27, '#ffdf85', v, -t);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (S.prefs.light ? 87 : 230); i++) {
    const a = rand(i) * TAU + t * 0.106,
      h = (((t * 0.14 + rand(i + 1)) % 1) * PI) / 2,
      x = r * cos(h) * cos(a),
      y = r * (0.27 * cos(h) * sin(a) - 0.61 * sin(h));
    c.globalAlpha = v * sin(2 * h);
    dot(c, x, y, 1.7 * rand(i + 41) + 0.36, '#bfffe1', 1.5);
  }
  for (const [x, y] of [
    [-668, 82],
    [-545, -1],
    [-302, -32],
    [-2, -42],
    [298, -33],
    [540, -8],
    [673, 79],
    [-772, 195],
    [781, 191],
  ]) {
    c.globalAlpha = v;
    shine(c, x, y, 79, '#ffcc72', 0.36, 0.21);
    for (let j = 0; j < 6; j++) {
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x * 0.69, y - 121, x * 0.37, -r * 0.54 - j * 4 + 9 * sin(t + j), 0, -r * 0.59);
      c.strokeStyle = '#bfffe1';
      c.lineWidth = j % 2 ? 0.9 : 5;
      c.globalAlpha = v * (0.04 + 0.036 * cos(t + j));
      c.stroke();
    }
  }
  c.restore();
  for (let j = 0; j < 6; j++)
    plume(
      c,
      270 + j * 223 + 48 * cos(t + j),
      452 + 81 * sin(j),
      365,
      62,
      '#bce7ff',
      0.37 * v,
      0.2 * cos(t * 0.69 + j),
    );
}
export function portents(c, S, t) {
  if (S.scene === 12) river(c, S, t);
  if (S.scene === 13) prism(c, S, t);
  if (S.fx === 'garden') garden(c, S, t);
  if (S.fx === 'ward') ward(c, S, t);
  if (S.fx === 'vision0') easternMist(c, S, t);
  if (S.fx === 'vision2') skyRiver(c, S, t);
  if (S.fx === 'vision3') lamps(c, S, t);
}
