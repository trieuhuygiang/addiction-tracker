import { drawBody, inInk } from './than.js?v=16.0.0';
import { behavior } from './life.js?v=16.0.0';
import { gait, TAU } from './gait.js?v=16.0.0';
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
const { max, min, sin, cos, PI } = Math;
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
  img.src = id.startsWith('/') ? id : '/return/art/' + id + '.webp?v=16.0.0';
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
// Where the eyes are painted: across, down, half-width, and the far eye of the young.
const eyes = [
  [
    [0.113, 0.461, 0.027],
    [0.122, 0.518, 0.008],
    [0.078, 0.447, 0.008],
  ],
  [
    [0.26, 0.307, 0.027, 0.152, 0.278],
    [0.141, 0.327, 0.012],
    [0.116, 0.29, 0.011],
  ],
  [
    [0.111, 0.477, 0.029],
    [0.059, 0.366, 0.009],
    [0.073, 0.289, 0.009],
  ],
  [
    [0.151, 0.257, 0.036],
    [0.093, 0.367, 0.009],
    [0.091, 0.36, 0.01],
  ],
  [
    [0.195, 0.311, 0.026],
    [0.182, 0.294, 0.012],
    [0.196, 0.293, 0.01],
  ],
  [
    [0.112, 0.35, 0.025],
    [0.061, 0.286, 0.007],
    [0.072, 0.287, 0.008],
  ],
  [
    [0.156, 0.44, 0.022],
    [0.16, 0.365, 0.012],
    [0.122, 0.423, 0.009],
  ],
  [
    [0.147, 0.555, 0.023],
    [0.085, 0.447, 0.011],
    [0.083, 0.338, 0.008],
  ],
  [
    [0.19, 0.343, 0.027, 0.092, 0.338],
    [0.165, 0.347, 0.012],
    [0.164, 0.32, 0.012],
  ],
  [
    [0.132, 0.428, 0.027],
    [0.116, 0.359, 0.009],
    [0.133, 0.319, 0.008],
  ],
  [
    [0.139, 0.415, 0.022, 0.048, 0.39],
    [0.167, 0.377, 0.009],
    [0.115, 0.326, 0.009],
  ],
  [
    [0.162, 0.419, 0.024, 0.051, 0.441],
    [0.148, 0.336, 0.014],
    [0.137, 0.333, 0.011],
  ],
  [
    [0.22, 0.344, 0.025],
    [0.173, 0.268, 0.01],
    [0.159, 0.258, 0.009],
  ],
  [
    [0.211, 0.35, 0.029],
    [0.192, 0.257, 0.011],
    [0.162, 0.251, 0.011],
  ],
  [
    [0.171, 0.348, 0.022],
    [0.154, 0.318, 0.009],
    [0.145, 0.278, 0.008],
  ],
  [
    [0.186, 0.308, 0.019],
    [0.106, 0.218, 0.011],
    [0.109, 0.218, 0.009],
  ],
];
function eye(c, p, head, w, h, d, u, v, r) {
  let x = u * w,
    y = v * h,
    a = 0;
  if (head) {
    const px = x / d,
      py = y / d;
    x = (head[0] * px + head[2] * py + head[4]) * d;
    y = (head[1] * px + head[3] * py + head[5]) * d;
    a = Math.atan2(head[1], head[0]);
  }
  const open = 1 - p.blink,
    size = r * w;
  c.save();
  c.translate(x - w / 2, y - h / 2);
  c.rotate((p.f === 0 ? -0.09 : -0.29) + a);
  if (p.blink > 0.08) {
    c.globalAlpha *= p.blink;
    dot(c, 0, 0, size * 1.15, lids[p.i], p.f === 0 ? 1 : 0.55);
    c.strokeStyle = '#27192c';
    c.lineWidth = max(0.45, 0.19 * size);
    c.beginPath();
    c.moveTo(-size * 1.13, 0);
    c.quadraticCurveTo(0, 0.57 * size, size * 1.23, -size * 0.17);
    c.stroke();
    c.globalAlpha /= p.blink;
  }
  c.globalAlpha *= open;
  mist(c, 0, 0, size * (p.f === 0 ? 1.26 : 2.7), hues[p.i], 0.31 + p.attention * 0.5, 0.5 * open + 0.14);
  dot(c, size * (0.19 * p.dx - 0.14), size * (0.2 * p.dy - 0.13), size * (p.f === 0 ? 0.185 : 0.45), '#fffbe9', open);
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
    } else dot(c, x, y, r, p.i === 4 ? (k % 2 ? '#b4dbab' : '#f3bf65') : fire ? '#ffcd65' : hues[p.i], fire ? 1.97 : 1);
  }
  c.restore();
}
// A bank of cloud that a traveller passes through on its way out of sight.
function bank(c, d, veil, t) {
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4,
      r = d * (0.2 + 0.1 * sin(k * 5.1)) * (0.55 + 0.6 * veil);
    mist(
      c,
      d * 0.36 * cos(a) * (0.45 + 0.07 * k) + d * 0.03 * sin(t * 0.7 + k),
      d * (0.05 + 0.24 * sin(a) * (0.3 + 0.07 * k)),
      r,
      k % 3 ? '#f3f6fb' : '#ffeccb',
      min(1, veil * 0.62),
      0.62,
    );
  }
}
export function spirit(c, i, f, x, y, d, t, react = 0, dir = 1, focus = null, light = false, action = null) {
  if (i < 0) return;
  const body = texture('beast' + i + '-' + f);
  if (!body) return;
  const life = action || behavior(i, f, t, react, focus),
    g = gait(i, f, t);
  const look = focus?.interest || 0;
  const p = {
    i,
    f,
    blink: life.blink,
    attention: look + (1 - look) * react,
    dx: focus?.horizontal || 0,
    dy: focus?.vertical || 0,
    clock: g.clock,
    sway: g.clock * 2,
    fish: i === 6,
    heavy: i === 3,
  };
  const scale = d / max(body.width, body.height),
    w = body.width * scale,
    h = body.height * scale;
  const veil = life.veil || 0,
    seen = c.globalAlpha,
    shown = life.shown ?? 1;
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.globalAlpha = seen * shown;
  // Beyond a window the open valley lies below, so there is no ground to shade.
  if (!action && !life.air) mist(c, 0, h * 0.46, w * (0.5 - 0.1 * life.leap), '#04192a', 0.4 - 0.2 * life.leap, 0.11);
  c.rotate(life.bank);
  mist(c, 0, 0, d * 0.64, hues[i], (inInk() ? 0.04 : 0.14) + 0.2 * p.attention, 0.8);
  c.save();
  const pose = light ? null : drawBody(c, i, f, t, d, { ...life, react, dx: p.dx, dy: p.dy });
  if (!pose) {
    // Without WebGL the painting stays whole and only rises, falls and leans with the stride.
    const a = g.phase * TAU,
      k = 1 - 0.7 * g.glide;
    c.translate(0, d * (-0.022 * cos(a) * k - 0.03 * g.glide));
    c.rotate(0.03 * sin(a - 0.5) * k);
    c.drawImage(body, -w / 2, -h / 2, w, h);
  }
  const [u, v, r, farU, farV] = eyes[i][f],
    head = pose?.joints.head?.[0] || (pose ? pose.spine[0] : null);
  eye(c, p, head, w, h, d, u, v, r);
  if (farU) eye(c, p, head, w, h, d, farU, farV, r * 0.73);
  c.restore();
  if (!light && (f === 2 || p.attention > 0.1)) sparks(c, p, w, h, d);
  if (veil > 0.02) {
    c.globalAlpha = seen;
    bank(c, d, veil, t);
  }
  c.restore();
}
