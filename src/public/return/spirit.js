import { pose, drawRig } from './rig.js?v=14.0.0';
export const hues = [
  '#77f9e7',
  '#cdecff',
  '#ff682e',
  '#9eebac',
  '#9ed8ae',
  '#ffb037',
  '#9de6ff',
  '#ffa627',
  '#e69b5c',
  '#85caff',
  '#b6f5ff',
  '#ffd988',
  '#f4d99c',
  '#d59947',
  '#e2d6bb',
  '#d7e4e5',
];
const { max, min, sin, cos, PI, abs } = Math;
const cache = new Map();
function loadImage(id, attempt = 0) {
  const img = new Image();
  const entry = { img, attempt, ready: false, retryAt: Infinity };
  const failed = () => {
    if (attempt < 2) entry.retryAt = performance.now() + 1000 * (attempt + 1);
  };
  img.onerror = failed;
  img.onload = async () => {
    // WebP dimensions can be available long before the last bytes arrive.
    try {
      if (img.decode) await img.decode();
    } catch {
      failed();
      return;
    }
    entry.ready = img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
    if (!entry.ready) failed();
  };
  img.src = id.startsWith('/') ? id : '/return/art/' + id + '.webp?v=14.0.0';
  return entry;
}
export function texture(id) {
  let entry = cache.get(id);
  if (!entry || (!entry.ready && performance.now() >= entry.retryAt)) {
    entry = loadImage(id, entry ? entry.attempt + 1 : 0);
  }
  // Keep all four active bodies and their wing layers resident while switching
  // scenes or previewing other forms, even if the lead was loaded first.
  cache.delete(id);
  cache.set(id, entry);
  if (cache.size > 23) cache.delete(cache.keys().next().value);
  return entry.ready ? entry.img : null;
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
// The far wing has its own stroke and disappears behind the chest on the return.
// For the whale this is the far-side pectoral fin, below the body.
function farWing(c, p, w, h, d) {
  if (p.i === 14 || (!p.flying && !p.fish)) return;
  const img = texture('beast' + p.i + '-3');
  if (!img) return;
  const length = d * (p.fish ? 0.34 : p.kind === 'wyrm' ? 0.512 : 0.5);
  const q = length / max(img.width, img.height);
  c.save();
  c.translate(w * (p.wx - 0.56), h * (p.wy - 0.51));
  c.rotate(p.fish ? 0.41 + 0.22 * sin(p.sway - 0.45) : -0.37 + 0.125 * p.wrist);
  c.scale(q * (p.fish ? 0.76 : 0.72 - 0.17 * p.lift), q * (p.fish ? -0.94 : 0.81 - 0.29 * p.wrist));
  c.globalAlpha *= 0.82;
  c.drawImage(img, -img.width * 0.105, -img.height * 0.885);
  c.restore();
}
const lids = [
  '#618580',
  '#bbb8c8',
  '#af3920',
  '#668776',
  '#578454',
  '#d9903c',
  '#3f6d92',
  '#8e5f25',
  '#af4623',
  '#c48434',
  '#b7d4dc',
  '#94604a',
  '#d7c2a1',
  '#4b3731',
  '#cab69d',
  '#978675',
];
function eye(c, p, head, w, h, d, u, v, r) {
  const a = u * w,
    b = v * h;
  let x = a - w / 2,
    y = b - h / 2;
  if (head) {
    const z = head[8] * a + head[9] * b + head[11] * d;
    const depth = 1 - (0.14 * z) / d;
    x = (head[0] * a + head[1] * b + head[3] * d - w / 2) / depth;
    y = (head[4] * a + head[5] * b + head[7] * d - h / 2) / depth;
  }
  const open = 1 - p.blink,
    size = r * w;
  c.save();
  c.translate(x, y);
  c.rotate((p.f === 0 ? -0.09 : -0.29) + (head ? p.nod : 0));
  if (p.blink > 0.08) {
    c.globalAlpha *= p.blink;
    dot(c, 0, 0, size * 1.15, lids[p.i], p.f === 0 ? 1 : 0.55);
    c.strokeStyle = '#27192c';
    c.lineWidth = max(0.45, 0.19 * size);
    c.beginPath();
    c.moveTo(-size * 1.13, 0);
    c.quadraticCurveTo(0, 0.57 * size, size * 1.23, -size * 0.17);
    c.stroke();
  }
  c.globalAlpha *= open;
  mist(c, 0, 0, size * (p.f === 0 ? 1.26 : 2.7), hues[p.i], 0.31 + p.attention * 0.5, 0.5 * open + 0.14);
  dot(
    c,
    size * (0.19 * p.dx - 0.14),
    size * (0.2 * p.dy - 0.13),
    size * (p.f === 0 ? 0.185 : 0.45),
    '#fffbe9',
    open,
  );
  c.restore();
}
function sparks(c, p, w, h, d) {
  const fire = [2, 5, 7].includes(p.i),
    cool = p.fish || p.heavy;
  const n = p.f === 2 ? 20 : 10;
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let k = 0; k < n; k++) {
    const u = (p.clock * (fire ? 0.43 : cool ? 0.205 : 0.296) + k * 0.38196) % 1;
    const angle = k * 2.4 + u * 0.66 + p.sway * 0.13;
    const x = (0.51 * cos(angle) + 0.1 * u) * w,
      y = (0.46 - u + 0.092 * sin(3 * angle)) * h;
    c.globalAlpha = sin(u * PI) * (0.47 + 0.37 * p.attention);
    const r = (0.0018 + 0.0015 * sin(k * 3.75)) * d + 0.27;
    if (cool) {
      c.beginPath();
      c.arc(x, y, r * 1.68, 0, PI * 2);
      c.strokeStyle = '#c8fcff';
      c.lineWidth = 0.54;
      c.stroke();
    } else
      dot(
        c,
        x,
        y,
        r,
        p.i === 4 ? (k % 2 ? '#b4dbab' : '#f3bf65') : fire ? '#ffcd65' : hues[p.i],
        fire ? 1.97 : 1,
      );
  }
  c.restore();
}
export function spirit(c, i, f, x, y, d, t, react = 0, dir = 1, focus = null, light = false, action = null) {
  if (i < 0) return;
  const body = texture('beast' + i + '-' + f);
  if (!body) return;
  const p = pose(i, f, t, react, focus, action || undefined);
  // Companions and previews stay inside their smaller spaces.
  if (!action) {
    x += p.life.x * d * 0.23 * dir;
    y += p.life.y * d * 0.18;
  }
  const scale = d / max(body.width, body.height),
    w = body.width * scale,
    h = body.height * scale;
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  // Beyond a window the open valley lies below, so there is no ground to shade.
  if (!action?.vista)
    mist(c, 0, h * 0.42, w * (0.54 - 0.12 * p.life.leap), '#04192a', 0.42 + p.bob - 0.23 * p.life.leap, 0.125);
  c.translate(d * (0.006 * sin(p.clock * 1.28) - 0.021 * react), d * p.bob);
  c.rotate(p.lean);
  mist(c, 0, 0, d * 0.64, hues[i], 0.12 + 0.06 * p.breath + 0.21 * p.attention, 0.8);
  farWing(c, p, w, h, d);
  c.save();
  const head = drawRig(c, p, body, d, w, h, light);
  if (!head) {
    // Canvas-only devices retain the sweep, breathing, gaze, eyelids and greeting.
    c.translate(0, h * 0.29);
    c.rotate(0.38 * p.nod);
    c.scale(1 + 0.005 * p.breath, 1 + 0.014 * p.breath);
    c.translate(0, -h * 0.29);
    c.drawImage(body, -w / 2, -h / 2, w, h);
  }
  const [u, v, r, farU, farV] = p.eye;
  eye(c, p, head, w, h, d, u, v, r);
  if (farU) eye(c, p, head, w, h, d, farU, farV, r * 0.73);
  c.restore();
  if (!light && (f === 2 || p.attention > 0.1)) sparks(c, p, w, h, d);
  c.restore();
}
