// Seeded with world coordinates. The shape of a leader stays fixed through
// the return stroke, even after a dropped frame or when the camera moves.
import { mist, dot } from './spirit.js?v=13.0.1';
const { min, max, floor, abs, sin, cos, PI } = Math;
export const rand = (i) => abs(sin(i * 234.872 + 7.45) * 5291.789) % 1;
export const sat = (x) => min(1, max(0, x));
export const ease = (a, b, t) => {
  const x = sat((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const pulse = (t, a, b, c, d) => ease(a, b, t) * ease(d, c, t);
export function surface(w, h) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el;
}
export function wash(c, color, v) {
  c.save();
  c.globalAlpha *= sat(v);
  c.fillStyle = color;
  c.fillRect(-1600, -1600, 4900, 4200);
  c.restore();
}
export function shine(c, x, y, r, color, v, h = 0.16) {
  if (v <= 0 || r <= 0) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha *= sat(v);
  mist(c, x, y, r, color, 0.49, 0.76);
  mist(c, x, y, r, color, 0.92, h);
  mist(c, x, y, r * 0.29, '#fffcdf', 0.94, h * 1.5);
  c.restore();
}
// Smooth, tileable field shared by fire and smoke.
const field = Float32Array.from({ length: 4096 }, (_, i) => rand(i));
export function noise(x, y) {
  const i = floor(x),
    j = floor(y),
    a = i & 63,
    b = (i + 1) & 63,
    d = (j & 63) * 64,
    e = ((j + 1) & 63) * 64;
  x -= i;
  y -= j;
  x *= x * (3 - 2 * x);
  y *= y * (3 - 2 * y);
  return (
    (field[d + a] * (1 - x) + field[d + b] * x) * (1 - y) + (field[e + a] * (1 - x) + field[e + b] * x) * y
  );
}
const plumes = new Map();
export function plume(c, x, y, r, h, color, v, angle = 0) {
  if (v <= 0.001) return;
  if (!plumes.has(color)) {
    const tile = surface(192, 160),
      p = tile.getContext('2d'),
      out = p.createImageData(192, 160),
      data = out.data,
      rgb = parseInt(color.slice(1), 16);
    for (let j = 0, k = 0; j < 160; j++)
      for (let i = 0; i < 192; i++, k += 4) {
        const u = i / 96 - 1,
          w = j / 80 - 1;
        let s = 0;
        for (let l = 2; l <= 64; l *= 2) s += (noise(l * u + 11, l * w + 3) * 1.35) / l;
        data[k] = rgb >> 16;
        data[k + 1] = (rgb >> 8) & 255;
        data[k + 2] = rgb & 255;
        data[k + 3] = 255 * sat((s - 0.35) * 1.6) * sat((1 - u * u - w * w) * 1.2) ** 2;
      }
    p.putImageData(out, 0, 0);
    plumes.set(color, tile);
  }
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.globalAlpha *= sat(v);
  c.drawImage(plumes.get(color), -r, -h, r * 2, h * 2);
  c.restore();
}
export function wave(c, x, y, r, ratio, color, v, t) {
  if (v <= 0 || r <= 0.1) return;
  c.save();
  c.translate(x, y);
  c.scale(1, ratio);
  c.globalCompositeOperation = 'lighter';
  const alpha = c.globalAlpha * sat(v);
  c.strokeStyle = color;
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4 + t * 0.4;
    c.beginPath();
    c.arc(0, 0, r * (1 - 0.04 * (j % 3)), a, a + 1.1 + sin(j) * 0.45);
    c.lineWidth = 8;
    c.globalAlpha = alpha * 0.15;
    c.stroke();
    c.lineWidth = 1.8;
    c.globalAlpha = alpha * (0.36 + 0.34 * sin(a));
    c.stroke();
  }
  c.restore();
}
export function sparks(c, x, y, u, n, scale = 1, blue = false) {
  if (u < 0 || u > 1) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  const alpha = c.globalAlpha;
  for (let j = 0; j < n; j++) {
    const z = u / (0.36 + 0.64 * rand(j + 6));
    if (z >= 1) continue;
    const dx = (rand(j * 3) - 0.5) * scale * 530,
      dy = (0.18 + rand(j * 5)) * scale * 325,
      a = x + dx * z * (1 - 0.22 * z),
      b = y - dy * z + z * z * scale * 282,
      h = 0.012 * (0.32 + rand(j + 3));
    c.globalAlpha = alpha * (1 - z);
    c.strokeStyle = blue ? '#a4dbff' : j % 2 ? '#ffa535' : '#fff1a2';
    c.lineWidth = 0.7 + 1.7 * rand(j * 9);
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(a - dx * h, b + (dy - 564 * z * scale) * h);
    c.stroke();
    if (j % 5 === 0) mist(c, a, b, 9, blue ? '#708cff' : '#ff6107', 0.64, 0.89);
  }
  c.restore();
}
// Recursive midpoints retain both the winding main channel and tiny branches.
function channel(x, y, X, Y, key, level, points) {
  if (!level) {
    points.push([X, Y]);
    return;
  }
  const f = (rand(key) - 0.5) * 0.41,
    g = 0.45 + 0.1 * rand(key + 47),
    m = x + (X - x) * g + (Y - y) * f,
    n = y + (Y - y) * g - (X - x) * f;
  channel(x, y, m, n, key * 2 + 1, level - 1, points);
  channel(m, n, X, Y, key * 2 + 2, level - 1, points);
}
export function discharge(c, x, y, X, Y, key, weight, reach, low = false) {
  if (reach <= 0 || weight <= 0) return;
  const trunk = [[x, y]],
    length = Math.hypot(X - x, Y - y),
    alpha = c.globalAlpha;
  channel(x, y, X, Y, key, 7, trunk);
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.globalCompositeOperation = 'lighter';
  function branch(pts, portion, w, opacity) {
    if (portion <= 0) return;
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let j = 1; j <= Math.ceil((pts.length - 1) * sat(portion)); j++) c.lineTo(...pts[j]);
    for (const [width, a, color] of w > 1
      ? [
          [32, 0.08, '#535eff'],
          [13, 0.22, '#5b76ff'],
          [4, 0.48, '#829cff'],
          [1, 0.98, '#f5fbff'],
        ]
      : [
          [4, 0.19, '#8497ff'],
          [1, 0.73, '#c8e2ff'],
        ]) {
      c.globalAlpha = alpha * sat(weight * opacity * a);
      c.lineWidth = w * width;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  for (let j = 1; j <= (low ? 7 : 16); j++) {
    const seed = key + j * 17,
      k = 4 + floor(rand(seed) * 104),
      [a, b] = trunk[k],
      dz = length * (0.055 + 0.32 * rand(seed + 2)),
      endX = a + (j % 2 ? 1 : -1) * dz,
      endY = b + dz * (rand(seed + 3) * 1.5 - 0.35),
      path = [[a, b]],
      f = (reach - k / 128) * 3.8;
    if (f <= 0) continue;
    channel(a, b, endX, endY, seed, 5, path);
    branch(path, f, 0.38 + (dz / length) * 1.6, 0.92);
    if (!low)
      for (let h = 0; h < 3; h++) {
        const [px, py] = path[7 + h * 9],
          thread = [[px, py]];
        channel(
          px,
          py,
          px + (endX - a) * 0.38,
          py + dz * (rand(seed + h + 19) - 0.27),
          seed + h + 20,
          4,
          thread,
        );
        branch(thread, (f - 0.22 - h * 0.28) * 3, 0.51, 0.63);
      }
  }
  branch(trunk, reach, max(1.14, min(3.4, length * 0.0055)), 1);
  c.restore();
}
export const strikes = [0.252, 0.514, 0.737];
export function tempest(c, S, t) {
  const u = S.u,
    x = 814,
    y = 116,
    low = S.prefs.light,
    quiet = S.prefs.quiet || S.calm,
    v = pulse(u, 0, 0.22, 0.76, 1);
  wash(c, '#100d33', 0.47 * v);
  for (let j = 0; j < (low ? 4 : 8); j++)
    plume(
      c,
      791 + ((j % 4) - 1.5) * 419 + sin(t * 0.73 + j) * 82,
      48 + (j % 3) * 35,
      583,
      238,
      '#181335',
      0.79 * v,
      j * 0.14 - 0.4,
    );
  mist(c, 804, 142, 480, '#747aff', 0.45 * v, 0.68);
  mist(c, x, y, 304, '#5765ff', 0.52 * v, 0.32);
  for (let j = 0; j < 3; j++) {
    const z = u - strikes[j],
      a = [538, 1135, 886][j],
      b = [60, 59, 12][j];
    plume(c, a, b + 50, 332, 148, '#adbcff', v * pulse(z, -0.135, -0.015, 0.001, 0.115) * 0.88, j * 0.49);
    if (z < -0.118 || z > 0.191) continue;
    const energy = quiet
      ? 0.52 * pulse(z, -0.118, 0.01, 0.042, 0.168)
      : (0.27 * ease(-0.052, 0, z) +
          0.65 * ease(-0.015, 0, z) * Math.exp(-max(0, z) * 38) +
          0.31 * Math.exp(-abs(z - 0.034) * 125)) *
        ease(0.139, 0.04, z);
    const reach = quiet ? 1 : ease(-0.052, 0, z),
      h = quiet ? energy * 0.57 : energy;
    shine(c, a, b + 44, 325, '#8e92ff', h * 0.37, 0.47);
    discharge(c, a, b, x, y, 74 + 61 * j, energy, reach, low);
    if (z >= 0) {
      const w = z / 0.191;
      shine(c, x, y, 275, '#939dff', h * 0.57, 0.135);
      mist(c, x, y, 91, '#f8fcff', h * 0.77, 0.28);
      wave(c, x, 490, 14 + 300 * Math.sqrt(w), 0.219, '#b7d5ff', (quiet ? 0.27 : 1) * (1 - w) ** 2, t);
      sparks(c, x, y, w, low ? 28 : 87, 0.73, true);
      for (let n = 0; n < 4; n++)
        plume(
          c,
          x + (n - 1.5) * w * 151,
          y - 61 * w,
          72 + 112 * w,
          37 + w * 36,
          '#c0d0ff',
          0.56 * sin(PI * w),
          n * 0.36 - 0.6,
        );
    }
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (low ? 25 : 115); i++) {
    const z = (t * 0.32 + rand(i)) % 1,
      a = i * 2.4 + z * 3.9,
      r = 18 + 196 * (1 - z);
    c.globalAlpha = v * sin(z * PI);
    dot(c, x + r * cos(a), y - 198 * z * z + sin(a) * r * 0.2, rand(i + 2) * 1.8 + 0.47, '#baccff', 1.5);
  }
  c.restore();
}
