import { sunStrength } from './daylight.js?v=24.0.0';
// The light of the sect for devices without the relief layer. It is painted once per place,
// cut out by the same depth map, then only breathes. Roofs and near peaks stay in front.
import { relief, reliefKey } from './relief.js?v=20.0.0';
import { marginTall, spanTall } from './places.js?v=16.0.0';
const { sin, abs, min, max, PI } = Math;
const rnd = (i) => abs(sin(i * 57.31 + 9.1) * 8123.7) % 1;
const ready = new Map();
function compose(img, halo, W) {
  const w = img.naturalWidth,
    h = img.naturalHeight / 4,
    k = w / W,
    el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  const c = el.getContext('2d', { willReadFrequently: true });
  c.drawImage(img, 0, 0, w, h, 0, 0, w, h);
  const depth = c.getImageData(0, 0, w, h).data;
  c.clearRect(0, 0, w, h);
  const [x, y, r, horizon, strength = 1] = halo;
  c.translate(x * k, y * k);
  c.scale(k, k);
  for (let i = 0; i < 30; i++) {
    const long = r * (0.8 + 1.1 * rnd(i)),
      wide = 0.018 + 0.05 * rnd(i + 40);
    const g = c.createLinearGradient(0, 0, long, 0);
    g.addColorStop(0, '#ffdf8a88');
    g.addColorStop(0.35, '#ffc85a55');
    g.addColorStop(1, '#ffb53a00');
    c.save();
    c.rotate(((i + rnd(i + 80) * 0.8) / 30) * PI * 2);
    c.fillStyle = g;
    c.globalAlpha = 0.35 + 0.65 * rnd(i + 120);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(long, -long * wide);
    c.lineTo(long, long * wide);
    c.fill();
    c.restore();
  }
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [at, color] of [
    [0, '#fff4cfe6'],
    [0.16, '#ffdf8ca6'],
    [0.45, '#ffc7584a'],
    [1, '#ffb23a00'],
  ])
    g.addColorStop(at, color);
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const out = c.getImageData(0, 0, w, h);
  for (let i = 0; i < depth.length; i += 4) {
    const u = min(1, max(0, (horizon - depth[i] / 255) / (horizon * 0.5)));
    out.data[i + 3] *= u * u * (3 - 2 * u) * min(1, strength);
  }
  c.putImageData(out, 0, 0);
  return el;
}
export function aura(c, S, t) {
  if (S.realm || !sunStrength(S)) return;
  const key = reliefKey(S),
    halo = relief[key]?.halo;
  if (!halo) return;
  if (!ready.has(key)) {
    ready.set(key, null);
    const img = new Image();
    img.onload = () =>
      ready.set(key, compose(img, halo, key.startsWith('portrait') ? 863 : key === 'tall-map' ? 941 : 1672));
    img.src = '/return/relief/' + key + '.webp?v=20.0.0';
  }
  const light = ready.get(key);
  if (!light) return;
  const [left, span] = S.mapTall ? [marginTall, spanTall] : S.narrow ? [613, 446] : [0, 1672];
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = sunStrength(S) * (.9 + .08 * sin(t * .41));
  c.drawImage(light, left, 0, span, 941);
  c.restore();
}
