const joints = [
  [0.68, 0.61, 0.38],
  [0.73, 0.54, 0.39],
  [0.39, 0.51, 0.62],
  [0.72, 0.57, 0.32],
  [0.72, 0.51, 0.42],
  [0.34, 0.58, 0.62],
  [0.4, 0.5, 0.56],
  [0.34, 0.58, 0.66],
  [0.46, 0.65, 0.53],
  [0.43, 0.48, 0.56],
  [0.68, 0.58, 0.41],
  [0.67, 0.56, 0.4],
];
const eyes = [
  [0.168, 0.4, 0.133, 0.34, 0.134, 0.36],
  [0.26, 0.29, 0.16, 0.35, 0.16, 0.34],
  [0.14, 0.43, 0.12, 0.41, 0.125, 0.4],
  [0.16, 0.55, 0.13, 0.53, 0.13, 0.55],
  [0.15, 0.37, 0.13, 0.32, 0.14, 0.29],
  [0.13, 0.37, 0.12, 0.36, 0.13, 0.38],
  [0.13, 0.5, 0.14, 0.55, 0.13, 0.52],
  [0.17, 0.52, 0.11, 0.52, 0.13, 0.44],
  [0.16, 0.53, 0.12, 0.44, 0.13, 0.5],
  [0.17, 0.43, 0.14, 0.32, 0.13, 0.37],
  [0.15, 0.43, 0.16, 0.33, 0.14, 0.3],
  [0.16, 0.42, 0.14, 0.37, 0.15, 0.38],
];
export const hues = [
  '#77f9e7',
  '#cdecff',
  '#ff682e',
  '#9eebac',
  '#ffd89a',
  '#ffb037',
  '#9de6ff',
  '#ffa627',
  '#e6a2ff',
  '#85caff',
  '#b6f5ff',
  '#ffd988',
];
const { max, min, sin, cos, PI, abs } = Math;
const cache = new Map();
export function texture(id) {
  if (!cache.has(id)) {
    const img = new Image();
    img.src = id.startsWith('/') ? id : '/return/art/' + id + '.webp';
    cache.set(id, img);
    if (cache.size > 12) cache.delete(cache.keys().next().value);
  }
  const img = cache.get(id);
  return img.naturalWidth ? img : null;
}
export function mist(c, x, y, r, color, alpha = 0.6, n = 0.4) {
  c.save();
  c.translate(x, y);
  c.scale(1, n);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + '00');
  c.fillStyle = g;
  c.globalAlpha *= alpha;
  c.fillRect(-r, -r, r * 2, r * 2);
  c.restore();
}
export function dot(c, x, y, r, color, s = 1) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, r * s, 0, 0, PI * 2);
  c.fill();
}
// The three paintings have different proportions. Each has an eye joint and a separate fin, wing, or tuft.
export function spirit(c, i, f, x, y, d, t, react = 0, dir = 1) {
  if (i < 0) return;
  const base = 'beast' + i + '-',
    body = texture(base + f),
    wing = texture(base + 3);
  if (!body) return;
  const fly = [2, 5, 6, 7, 9].includes(i),
    color = hues[i],
    scale = d / max(body.width, body.height),
    w = body.width * scale,
    h = body.height * scale;
  const [jx, jy, jr] = joints[i],
    ex = eyes[i][2 * f] * w,
    ey = eyes[i][2 * f + 1] * h,
    b = sin(t * (1.42 + i * 0.075)),
    a = sin(t * (fly ? (i === 6 ? 1.1 : 2.9) : 1.15) + i);
  c.save();
  c.translate(x, y - react * d * 0.055);
  c.scale(dir, 1);
  mist(c, 0, h * 0.42, w * 0.55, '#04192a', 0.5, 0.14);
  mist(c, 0, 0, d * 0.64, color, 0.24 + react * 0.24, 0.8);
  c.translate(-w / 2, -h / 2);
  function limb() {
    if (!wing) return;
    const q = (d * jr) / max(wing.width, wing.height);
    c.save();
    c.translate(jx * w, jy * h);
    c.rotate((fly ? 0.28 : 0.16) * a + (i === 1 ? 0.51 : i === 8 ? -0.28 : 0) - react * 0.18);
    c.scale(q, q * (fly ? 0.84 + a * 0.15 : 1));
    c.drawImage(wing, -wing.width * 0.08, -wing.height * 0.88);
    c.restore();
  }
  if (!fly) limb();
  c.save();
  c.translate(w * 0.5, h * 0.92);
  c.rotate(react * 0.079 + b * 0.008);
  c.translate(-w * 0.5, -h * 0.92);
  c.drawImage(body, 0, 0, w, h);
  if (fly) limb();
  const blink = min(1, abs(((t + i * 0.4) % 4.75) - 2.6) * 8);
  mist(c, ex, ey, d * 0.029, color, 0.8, blink + 0.12);
  dot(c, ex, ey, d * 0.0045, '#fff5bd', blink + 0.09);
  if (i === 1 || i === 10 || i === 11)
    mist(c, ex - d * 0.07, ey + d * 0.075, d * 0.071, '#f2fdff', 0.2 + 0.17 * b, 0.52);
  c.restore();
  if (f === 2 || react > 0) {
    c.globalCompositeOperation = 'screen';
    for (let k = 1; k <= 24; k++) {
      let u = (t * 0.34 + k * 0.38) % 1;
      c.save();
      c.globalAlpha *= sin(u * PI) * 0.83;
      dot(
        c,
        w * (0.55 + 0.53 * cos(k * 5.4 + t * 0.3)),
        h * (0.88 - u) + sin(k * 33 + t) * w * 0.13,
        d * (0.002 + 0.002 * u),
        i === 4 ? hues[k % 12] : color,
        i === 5 || i === 2 ? 2.4 : 1,
      );
      c.restore();
    }
  }
  c.restore();
}
