import { texture, mist } from './spirit.js?v=10.0.0';

export const personalDefaults = {
  havenName: '',
  welcome: '',
  badge: 0,
  markers: 0,
  ornaments: [],
  cranes: true,
  ferry: true,
  pilgrims: true,
  swords: true,
};
export const badges = [
  '/favicon.svg',
  ...[
    '01-tu-khi',
    '04-tinh-nguyet',
    '18-linh-lien',
    '20-than-moc',
    '21-minh-kinh',
    '24-dao-son',
    '28-vuong-mien',
    '29-de-an',
  ].map((file) => '/art/huy-hieu/' + file + '.webp'),
];

// Source rectangles exclude the gaps in the transparent 1254px sprite atlas.
// Last three values are the suggested centre and width on the world painting.
export const items = [
  ['Tiên đảo|Sky isle', 19, 2, 382, 405, 1326, 138, 118],
  ['Đào tiên|Peach', 414, 3, 426, 393, 518, 758, 172],
  ['Trúc ngọc|Bamboo', 844, 4, 403, 402, 1133, 782, 139],
  ['Bạch liên|Lotus', 14, 435, 389, 375, 682, 463, 54],
  ['Họa thuyền|Barge', 409, 466, 464, 298, 1022, 553, 112],
  ['Cung đăng|Lantern', 938, 411, 219, 417, 751, 818, 85],
  ['Cổ tùng|Old pine', 10, 840, 399, 403, 491, 759, 165],
  ['Hồng phong|Maple', 413, 831, 429, 408, 1164, 750, 182],
  ['Ngọc sư|Jade lion', 879, 834, 337, 411, 739, 834, 75],
];
export const atlasUrl = '/return/art/garden.webp';
export function sprite(c, image, index, x, y, width) {
  const [, sx, sy, w, h] = items[index],
    scale = width / Math.max(w, h);
  c.drawImage(image, sx, sy, w, h, x - (w * scale) / 2, y - (h * scale) / 2, w * scale, h * scale);
}
export function drawGarden(c, S, t) {
  const objects = S.prefs.ornaments;
  if (!objects?.length) return;
  const image = texture(atlasUrl);
  if (!image) return;
  const night = S.hour === 4;
  objects.forEach(([kind, x, y, size, flip], i) => {
    c.save();
    if (S.mapTall) {
      x = 836 + (x - 836) * 0.317;
      size *= 0.48;
    }
    const island = kind === 0,
      afloat = kind === 3 || kind === 4,
      lit = kind === 5;
    const drift = Math.sin(t * (island ? 0.54 : 1.42) + i * 2.51);
    const dy = (island ? size * 0.036 : afloat ? size * 0.013 : 0) * drift;
    c.translate(x, y + dy);
    if (flip) c.scale(-1, 1);
    const base = size * (kind === 4 ? 0.306 : 0.46);
    if (island) mist(c, 0, base * 0.86, size * 0.66, '#c1f3ff', 0.39, 0.17);
    else {
      mist(c, 0, base, size * (lit ? 0.32 : 0.54), '#041829', 0.66, 0.19);
      if (afloat) {
        c.strokeStyle = '#c6fcff87';
        c.lineWidth = 1.1;
        c.beginPath();
        c.ellipse(0, base - 1, size * (0.51 + drift * 0.045), size * 0.06, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }
    // Tint small cutouts independently, keeping the background and sky untouched.
    if (!S.prefs.light)
      c.filter = night ? 'brightness(0.72) saturate(0.89)' : S.climate === 5 ? 'brightness(0.82)' : 'none';
    sprite(c, image, kind, 0, 0, size);
    c.filter = 'none';
    if (lit || kind === 4 || island) {
      const lampY = size * (lit ? -0.24 : island ? -0.2 : 0.016);
      mist(
        c,
        0,
        lampY,
        size * (lit ? 0.58 : 0.34),
        '#ffb048',
        (night ? 0.91 : 0.41) + 0.055 * Math.sin(t * 3 + i),
        lit ? 1.1 : 0.64,
      );
      if (lit) mist(c, 0, lampY, size * 0.19, '#fff9b3', 0.98, 1.22);
    }
    c.restore();
  });
}
