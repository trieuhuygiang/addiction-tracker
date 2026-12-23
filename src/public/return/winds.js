import { behavior } from './life.js?v=9.0.2';
import { points, clamp, lights } from './places.js';
import { mist, dot, spirit, hues, texture } from './spirit.js?v=9.0.2';
const { sin, cos, PI, max, min, abs } = Math,
  tau = PI * 2;
const rnd = (k) => Math.abs(Math.sin(321.782 * k + 2.4) * 54831) % 1;

function line(c, p, color, w = 1) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}
function glow(c, x, y, r, tone, a = 1) {
  mist(c, x, y, r, tone, a, 1);
  dot(c, x, y, r * 0.09, '#fff5c5');
}
function ellipse(c, x, y, r, h, angle, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, r, h, angle, 0, tau);
  c.fill();
}
function lotus(c, x, y, r, palette) {
  const color = ['#fff6e2', '#8efde4', '#ff8992', '#dbadff'][palette];
  c.save();
  c.translate(x, y);
  mist(c, 0, 0, r * 1.5, color, 0.61);
  for (let i = -4; i <= 4; i++) {
    let a = i * 0.38;
    ellipse(c, sin(a) * r * 0.52, -cos(a) * r * 0.37, r * 0.18, r * 0.55, a, i % 2 ? color : color + 'cf');
  }
  glow(c, 0, -r * 0.13, r * 0.36, '#ffdb73');
  c.restore();
}
function thunder(c, x, y, len, t) {
  const trail = [x, y];
  for (let k = 1; k < 12; k++)
    trail.push(x + len * 0.12 * (rnd(k + Math.floor(t * 5)) - 0.5), y + (len * k) / 11);
  line(c, trail, '#c2aaff60', 9);
  line(c, trail, '#f6f4ff', 2);
}
function ripple(c, x, y, r, a) {
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = '#ffedd0';
  c.lineWidth = 1.7;
  c.beginPath();
  c.ellipse(x, y, r, r * 0.22, 0, 0, tau);
  c.stroke();
  c.restore();
}
function flame(c, x, y, t, color, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  mist(c, 0, 0, 56, color, 0.8, 1.4);
  for (let j = 0; j < 9; j++)
    ellipse(
      c,
      8 * sin(j),
      -8 + sin(t * 6 + j) * 3,
      5.5,
      12 + sin(j * 45 + t * 4) * 6,
      sin(j * 45 + t * 2) * 0.4,
      color + 'ba',
    );
  ellipse(c, 0, -3, 6, 12, 0, '#fff8d3');
  c.restore();
}
function water(c, x, y, w, h, t, reverse = false) {
  c.save();
  c.translate(x, y);
  for (let j = 0; j < max(w, 14); j++) {
    const u = (rnd(j * 17) + t * 0.69) % 1,
      r = reverse ? 1 - u : u;
    c.globalAlpha = sin(u * PI) * 0.38;
    const a = rnd(j) * w,
      b = r * r * h;
    line(c, [a, b, a + 2, b + h * 0.07], reverse ? '#acebff' : '#e4fbff', 1.6);
  }
  mist(c, w * 0.5, h, w * 2, '#efffff', 0.4 + 0.06 * cos(t * 3));
  c.restore();
}
const haze = document.createElement('canvas');
haze.width = 512;
haze.height = 132;
for (let i = 0; i < 55; i++) {
  const k = rnd(i);
  mist(haze.getContext('2d'), 58 + 394 * k, 68 + sin(i) * 13, 33 + 30 * sin(k * PI), '#eef8ff', 0.24, 0.78);
}
function cloud(c, x, y, w, o) {
  c.save();
  c.globalAlpha *= o;
  c.drawImage(haze, x - w * 0.5, y - w * 0.094, w, w * 0.18);
  c.restore();
}
function rider(c, x, y, s, k, t) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = k % 2 ? '#c5e8eb' : '#fff1c7';
  c.beginPath();
  c.moveTo(0, -15);
  c.lineTo(-6, 0);
  c.lineTo(10, -1);
  c.fill();
  dot(c, 1, -16, 2.7, '#342637', 1.2);
  line(c, [1, -14, 7, -12, 10, -13], '#eee1b7', 2);
  line(c, [0, -16, -7, -12, -15, -13 + sin(t * 5) * 2], '#252135', 1.3);
  if (k < 6) {
    line(c, [-93, 1, -9, 0, 22, 0], '#c5ffff65', 1.2);
    line(c, [-11, 0, 22, 0], '#fffac4', 2);
    mist(c, -23, 0, 52, '#7ffaff', 0.5, 0.05);
  }
  c.restore();
}
function bird(c, x, y, r, t) {
  let h = sin(t * 4) * r;
  line(
    c,
    [x - r, y - h, x - r * 0.4, y - 3 - h * 0.5, x, y, x + r * 0.4, y - 3 - h * 0.5, x + r, y - h],
    '#253443c7',
    r * 0.13,
  );
}
function pathLight(c, x, y, u, v, q, color) {
  const z = clamp(q, 0, 1);
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo((x + u) * 0.5, (y + v) * 0.5 + 70, u, v);
  c.strokeStyle = color + '93';
  c.lineWidth = 2;
  c.stroke();
  glow(c, x + (u - x) * z, y + (v - y) * z + 140 * z * (1 - z), 13, color, 0.9);
}
function world(c, S, t) {
  const { prefs: p, hour, scene: id } = S,
    night = hour === 4;
  if (id === 0) {
    cloud(c, 349 + 100 * sin(t * 0.12) + S.x * 0.08, 261, 422, 0.5);
    cloud(c, 1252 + 64 * cos(t * 0.14) + S.x * 0.05, 191, 384, 0.43);
    water(c, 1125, 244, 32, 205, t, S.fx === 'vision2');
    water(c, 1236, 256, 20, 189, t + 0.33, S.fx === 'vision2');
    water(c, 1068, 122, 13, 96, t);
    for (let j = 0; j < 59; j++) {
      let x = 529 + 592 * rnd(j),
        y = (x < 947 ? 400 : 485) + 75 * rnd(j + 343);
      if (x > 714 && x < 926) continue;
      c.globalAlpha = 0.25 + 0.22 * sin(t * 1.7 + j * 43);
      dot(c, x + sin(t + j) * 4, y, 2 + rnd(j * 9) * 11, night ? '#ffcf86' : '#d4ffff', 0.11);
    }
    c.globalAlpha = 1;
    for (let j = 0; j < 5; j++) {
      let p = (0.14 + 0.052 * j + t / 87) % 1;
      rider(c, 845 + 53 * sin(p * 6 - 2), 600 - 200 * p, 0.74 - 0.36 * p, 6 + j, t);
    }
    const r = (t + 9) % 59;
    if (r < 28)
      for (let j = 0; j < 4; j++)
        rider(c, (r / 28) * 2180 - 141 - j * 54, 359 + 82 * sin(r * 0.23) + j * 14, 0.78 + j * 0.06, j, t);
    const boat = (t % 53) / 53;
    c.save();
    c.translate(552 + 518 * boat, 446 + 98 * boat + 6 * sin(boat * 4));
    if (boat < 0.299 || boat > 0.56) {
      line(c, [-17, -4, -10, 0, 10, 0, 19, -4], '#572c13', 4);
      line(c, [-9, -4, 10, -4], '#ce9049', 3);
      rider(c, -4, -5, 0.47, 7, t);
      line(c, [-6, -10, 15, 3], '#35251a', 1.5);
      ripple(c, 0, 3, 22, 0.25);
    }
    c.restore();
    for (let k = 0; k < 4; k++)
      bird(c, 1603 - ((t * 21 + 344) % 1510) + k * 20, 154 + 23 * sin(t * 0.2) + k * k * 3, 7, t + 0.7 * k);
    for (let j = 0; j < 12; j++)
      glow(c, 842 + sin(j * 110) * j * 6, 124 + j * 20, 9, '#ffc875', 0.28 + 0.16 * cos(t * 3 + j));
    flame(c, 194, 631, t, '#fa8228', 0.82);
  }
  if (id === 0 && !p.light) {
    for (let j = 0; j < 6; j++) {
      const a = 1550 + sin(t * 0.14 + j * 2) * 25 + j * 21;
      ellipse(c, a + S.x * 0.025, 775 + j * 19, 8, 3.1, -0.65 + 0.17 * sin(t * 2 + j), '#ffcfdaec');
    }
  }
  if (id === 1) {
    cloud(c, 695 + 63 * sin(t * 0.11), 438, 461, 0.71);
    water(c, 1080, 346, 13, 69, t);
  }
  if (id === 16 && !S.narrow) {
    water(c, 116, 104, 82, 416, t);
    cloud(c, 604 + 118 * sin(0.1 * t), 411, 600, 0.52);
    for (let i = 0; i < 10; i++)
      glow(c, 877 + 24 * i, 450 - 5 * i, 8, '#ffb843', 0.67 + 0.16 * sin(t * 2 + i));
  }
  if ([3, 6, 7, 9, 14, 15, 17, 19].includes(id))
    cloud(c, 780 + 211 * sin(t * 0.15) + S.x * 0.11, 362, 1024, 0.28);
  if (![5, 8, 10, 12, 13, 15, 17, 18].includes(id)) {
    let col = ['', '#f0b16c', '#7adaff', '#f88245', '#082354'][hour];
    c.fillStyle = col;
    c.globalAlpha = hour === 4 ? (id === 16 || !id ? 0.07 : 0.39) : [0, 0.09, 0.02, 0.16][hour];
    c.fillRect(0, 0, 1672, 941);
    c.globalAlpha = 1;
  }
  if ([1, 2, 17, 0, 18].includes(id)) {
    const [x, y] = { 1: [1314, 251], 0: [1455, 338], 2: [1353, 411], 17: [1319, 438], 18: [1191, 603] }[id];
    glow(c, x, y, 39 + sin(t * 3) * 4, lights[p.lamp]);
    dot(c, x, y, 6, lights[p.lamp], 1.36);
  }
}
function smallRoom(c, S, t) {
  const p = S.prefs,
    color = lights[p.lamp];
  if (p.door) {
    c.fillStyle = '#502716df';
    c.fillRect(648, 109, 351, 445);
    for (let i = 0; i < 15; i++) line(c, [651 + i * 24, 109, 651 + i * 24, 554], '#e8ac633c', 6);
  } else {
    water(c, 633, 259, 25, 286, t);
    water(c, 873, 375, 11, 74, t);
    cloud(c, 802 + sin(t * 0.19) * 32, 502, 351, 0.57);
  }
  mist(c, 964, 232, 79, color, 0.84, 1.2);
  mist(c, 965, 599, 83, color, 0.31, 0.25);
  for (let i = 0; i < 16; i++) {
    let u = (t * 0.35 + i / 16) % 1;
    mist(
      c,
      833 + sin(6 * u + t) * u * 13,
      662 - 70 * u,
      5 + u * 15,
      '#fffbea',
      (0.07 + 0.1 * (S.fx === 'tea')) * sin(PI * u),
      0.96,
    );
  }
  if (p.scroll) {
    const image = texture('/sect/paintings/' + p.scroll + '.webp');
    if (image) {
      for (const x of [667, 782]) line(c, [x, 91, x, 242], '#a87032', 1.45);
      c.fillStyle = '#debf84';
      c.fillRect(660, 240, 129, 84);
      c.drawImage(image, 663, 244, 123, 76);
      for (const y of [240, 322]) {
        line(c, [656, y, 793, y], '#4b2e18', 5);
        line(c, [656, y - 1, 793, y - 1], '#e2b66c', 1.5);
      }
    }
  }
  if (p.vase)
    for (let i = 0; i < 4; i++)
      lotus(c, 1023 + 14 * sin(i * 4) + sin(t + i), 428 + sin(i * 13) * 22, 15, p.vase - 1);
  if (p.companion >= 0)
    spirit(
      c,
      p.companion,
      0,
      760,
      612,
      87,
      t,
      S.fx === 'pet' ? sin(PI * S.u) : 0,
      -1,
      S.fx === 'pet' ? { ...S.look, greet: S.u } : S.look,
      S.prefs.light,
    );
}
function home(c, S, t) {
  if (S.narrow) return smallRoom(c, S, t);
  const p = S.prefs,
    color = lights[p.lamp];
  if (p.door) {
    const g = c.createLinearGradient(229, 0, 1220, 0);
    for (let j = 0; j <= 16; j++) g.addColorStop(j / 16, j % 2 ? '#a76030e8' : '#412918ee');
    c.fillStyle = g;
    c.fillRect(250, 0, 968, 535);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = '#c99250';
      c.fillRect(254, 38 + i * 94, 956, 2);
    }
    c.strokeStyle = '#5d3419';
    c.lineWidth = 15;
    c.strokeRect(248, 0, 968, 536);
  }
  if (p.scroll) {
    const img = texture('/sect/paintings/' + p.scroll + '.webp');
    if (img) {
      for (const x of [280, 551]) line(c, [x, 0, x, 177], '#845c32', 3);
      c.fillStyle = '#ead2a1';
      c.fillRect(267, 176, 297, 191);
      c.drawImage(img, 276, 188, 279, 167);
      for (let y of [170, 363]) {
        c.fillStyle = '#55331a';
        c.fillRect(259, y, 311, 10);
        c.fillStyle = '#f5c768';
        c.fillRect(259, y, 13, 10);
        c.fillRect(557, y, 13, 10);
      }
    }
  }
  mist(c, 1314, 184, 142, color, 0.72, 1.2);
  mist(c, 1263, 823, 291, color, 0.25, 0.29);
  c.save();
  c.fillStyle = color + '3d';
  c.beginPath();
  c.moveTo(1257, 104);
  c.lineTo(1367, 104);
  c.lineTo(1351, 244);
  c.lineTo(1270, 244);
  c.fill();
  c.restore();
  if (p.vase) {
    for (let j = 0; j < 6; j++) {
      let x = 1470 + j * 25 + sin(t + j) * 4,
        y = 441 + sin(j * 7) * 46;
      line(c, [1528, 576, x, y], '#48662e', 4);
      lotus(c, x, y, 27, j % 2 ? p.vase - 1 : p.vase);
    }
    ellipse(c, 1528, 584, 48, 63, 0, '#7da3b2');
    ellipse(c, 1519, 587, 34, 54, 0, '#d9eddd');
    ellipse(c, 1525, 523, 28, 9, 0, '#446371');
  }
  for (let i = 0; i < 24; i++) {
    let u = (t * 0.35 + i * 0.0417) % 1;
    mist(
      c,
      802 + sin(6 * u + t) * u * 32 + u * (p.door ? 3 : 40),
      694 - 142 * u,
      13 + u * 21,
      '#fffbea',
      (0.055 + 0.1 * (S.fx === 'tea')) * sin(PI * u),
      0.96,
    );
  }
  if (p.companion >= 0)
    spirit(
      c,
      p.companion,
      0,
      574,
      604,
      144,
      t,
      S.fx === 'pet' ? sin(PI * S.u) : 0,
      -1,
      S.fx === 'pet' ? { ...S.look, greet: S.u } : S.look,
      S.prefs.light,
    );
}
function animal(c, S, t) {
  let { species: i, form: f, scene: id } = S;
  if (S.fx === 'voyage') {
    i = 6;
    f = 2;
  }
  if (i < 0 || ![0, 6, 15, 16, 19].includes(id) || ([16, 19].includes(id) && S.fx !== 'voyage')) {
    S.animal = null;
    return;
  }
  if (id === 15 && !S.fx) {
    S.animal = null;
    return;
  }
  const hero = id === 6 || id === 15;
  const react = !S.calm && ['pet', 'summon', 'storm'].includes(S.fx) ? sin(S.u * PI) : 0;
  const look = !S.calm && S.fx === 'pet' ? { ...S.look, greet: S.u } : S.look;
  const actor = [id, i, f, S.calm].join('/');
  if (S.actor !== actor) {
    S.actor = actor;
    S.entered = t;
  }
  const time = S.calm ? 0 : max(0, t - S.entered);
  const move = behavior(i, f, time, react, look);
  const body = texture('beast' + i + '-' + f);
  if (!body) {
    S.animal = null;
    return;
  }
  const ratio = body.naturalHeight / max(body.naturalWidth, body.naturalHeight);
  const air = move.air,
    scale = S.k / S.zoom;
  let x = 825,
    y = 439,
    d = [117, 194, 269][f] * 2.12;
  let feet = 0;
  if (S.fx === 'voyage') {
    x = 1550 - 1390 * S.u;
    y = 347 - 126 * sin(PI * S.u);
    d = 121 + 330 * sin(PI * S.u);
  } else if (hero) {
    // Scale to the unzoomed view. Zooming or panning keeps the animal in the scene.
    const span = innerWidth / scale,
      depth = innerHeight / scale;
    d = min(d * move.zoom, span * 0.73, (depth * 0.635) / max(ratio, 0.82));
    const distance = min(air ? 590 : 475, max(0, span - d * 1.16) * 0.78);
    const room = max(0, (span - d * 1.115) / 2);
    x = 836 + clamp(distance * move.x, -room, room);
    const ceiling = clamp(620 - depth * 0.5, 0, max(0, 941 - depth));
    const center = ceiling + depth * 0.466;
    const floor = min(941, ceiling + depth);
    const clearance = d * (ratio * 0.5 + 0.056);
    const baseline = clamp(center, ceiling + clearance + 44, floor - clearance - 44);
    y = clamp(baseline + move.y * min(340, depth * 0.37), ceiling + clearance + 8, floor - clearance - 8);
    feet = baseline + d * ratio * 0.45;
  } else {
    d = [117, 194, 269][f] * (0.98 + 0.5 * (move.zoom - 1));
    if (innerWidth < 800) {
      d *= 0.64;
      const span = innerWidth / scale;
      const left = 836 - span / 2 + d * 0.55 + 8;
      x = clamp(max(704, left + 24) + move.x * 64, left, 836 + span / 2 - d * 0.55 - 8);
      y = max(250, points[2][1] + 74 + d * 0.54) + move.y * 26;
    } else {
      const floor = points[4][1] - 60;
      const margin = air ? 19 : 12;
      d = min(d, max(106, (floor - S.guardTop - margin * 2) / ratio));
      const half = (d * ratio) / 2;
      x = (air ? 406 : 393) + move.x * (air ? 155 : 123);
      y = clamp(
        (air ? 209 : 201) + move.y * 106,
        S.guardTop + half + margin * 0.75,
        floor - half - margin * 0.65,
      );
    }
    feet = y - move.y * 44 + d * ratio * 0.42;
    if (!air) cloud(c, x + move.x * 16, feet - d * 0.092, d * 1.6, 0.67);
  }
  const tint = hues[i];
  c.save();
  if (!hero) mist(c, x + 54, y + d * 0.57, d * 0.72, '#0d1b36', 0.26, 0.17);
  if (hero && !air) {
    cloud(c, x + sin(t * 0.64) * d * 0.065, feet, d * 1.66, 0.65);
    mist(c, x, feet, d * (0.38 - 0.12 * move.leap), '#102843', 0.35 - 0.24 * move.leap, 0.1);
  }
  if (move.ground && !S.prefs.light && move.landing > 0 && move.landing < 0.86) {
    // The landing stirs the cloud at the actual point of contact.
    const u = move.landing / 0.86;
    for (let j = 0; j < 18; j++) {
      const side = j % 2 ? -1 : 1;
      const px = x + side * d * (0.19 + u * (0.08 + 0.4 * rnd(j + 2)));
      const py = feet - d * (u * (1 - u) * 0.32 * rnd(j + 21));
      mist(c, px, py, d * (0.026 + 0.08 * u), '#f4faff', sin(PI * u) * 0.4, 0.56);
    }
  }
  if (i === 6 || i === 3) {
    const phase = (t * 0.34) % 1;
    ripple(c, x, y + d * 0.31, d * (0.26 + 0.43 * phase), sin(PI * phase) * 0.46);
  }
  if (i === 7 || i === 5) mist(c, x, y, d * 0.71, '#ff9c22', 0.55, 0.84);
  if ((i === 4 || i === 8) && !S.prefs.light) {
    c.save();
    for (let j = 0; j < 19; j++) {
      const phase = (rnd(j + 72) + t * (0.17 + 0.096 * rnd(j + 14))) % 1;
      const spin = phase * PI * 2 + j * 2.4;
      const px = x + d * ((rnd(j + 142) - 0.59) * 0.95 + phase * 0.29 + 0.105 * sin(spin));
      const py = y + d * (0.44 - phase * (0.21 + 0.72 * rnd(j + 17)));
      const r = d * (0.004 + 0.007 * rnd(j + 81));
      c.globalAlpha = sin(phase * PI) * 0.76;
      mist(c, px, py, r * 2.9, tint, 0.83, 0.82);
      ellipse(c, px, py, r, r * (0.22 + 0.37 * abs(cos(spin))), spin, i === 8 ? '#ffe4ff' : '#fff5cc');
    }
    c.restore();
  }
  if (react > 0.1) {
    if ((i === 1 || i === 9) && !S.calm && !S.prefs.quiet)
      thunder(c, x + d * 0.47, y - d * 0.38, d * 0.74, t);
    c.save();
    c.globalAlpha *= react;
    for (let k = 0; k < 28; k++) {
      const a = k * 2.4 + t * 0.5,
        dr = d * (0.19 + 0.44 * S.u + rnd(k) * 0.19);
      dot(c, x + dr * sin(a), y + dr * 0.62 * cos(a) - d * S.u * 0.12, 0.7 + 1.7 * rnd(k + 23), tint, 1.7);
    }
    c.restore();
    if (i === 11 || i === 10 || i === 3) ripple(c, x, y + d * 0.29, d * S.u, 0.9);
  }
  if (react > 0.1) {
    if (i === 0 || i === 9)
      for (let k = 0; k < 45; k++) {
        const px = x + d * (rnd(k) - 0.5),
          py = y + d * (((rnd(k + 1) + t * 1.3) % 1) - 0.2);
        line(c, [px, py, px - 2, py + 13], '#aaeaff96', 1.1);
      }
    if (i === 1)
      for (let k = 0; k < 30; k++) dot(c, x + d * (rnd(k) - 0.5), y + d * (1 - S.u) * rnd(k), 2, '#ffffffa8');
    if (i === 2 || i === 5 || i === 7)
      for (let k = 0; k < 11; k++) flame(c, x + (k - 5) * d * 0.084, y + d * 0.29, t + k, tint, react * 0.64);
    if (i === 3 || i === 6)
      for (let k = 0; k < 3; k++) ripple(c, x, y + d * 0.31, d * (0.3 + 0.64 * ((S.u + k / 3) % 1)), 0.52);
    if (i === 10 || i === 11)
      for (let k = 0; k < 8; k++) {
        let a = k * 0.785,
          b = (k + 1) * 0.785;
        pathLight(
          c,
          x + d * 0.52 * cos(a),
          y + d * 0.38 * sin(a),
          x + d * 0.52 * cos(b),
          y + d * 0.38 * sin(b),
          S.u,
          tint,
        );
      }
  }
  if (i === 0 || i === 9) cloud(c, x + d * 0.22, y + d * 0.2, d * 1.3, 0.51);
  spirit(c, i, f, x, y, d, time, react, 1, look, S.prefs.light, move);
  if (!hero) cloud(c, x + 54 + 24 * cos(t * 0.43), y + d * 0.27, d * 1.46, 0.36);
  else if (!air) cloud(c, x + d * (0.14 + 0.09 * cos(t * 0.59)), feet + d * 0.036, d * 1.4, 0.4);
  c.restore();
  S.animal = { x, y, d };
}
function climate(c, S, t) {
  const { prefs: p, scene: id } = S;
  const cl = p.climate;
  if ([5, 13, 18].includes(id)) return;
  c.save();
  if (id === 16 || id === 1 || id === 9 || id === 4) {
    if (id === 16 && p.door) {
      c.restore();
      return;
    }
    c.beginPath();
    if (id === 16 && S.narrow) c.rect(650, 122, 325, 425);
    else if (id === 16) c.rect(225, 26, 994, 497);
    else if (id === 1) c.rect(293, 134, 1088, 595);
    else if (id === 4) c.arc(1165, 379, 335, 0, tau);
    else c.rect(543, 0, 1129, 724);
    c.clip();
  }
  if (p.season) {
    c.fillStyle = ['', '#ff8ab40e', '#29bca40c', '#f0822c20', '#b3e5ff29'][p.season];
    c.fillRect(0, 0, 1672, 941);
  }
  if (cl === 1 || cl === 5) {
    c.fillStyle = cl === 5 ? '#07182870' : '#061a343c';
    c.fillRect(0, 0, 1672, 941);
    if (!p.quiet && !S.calm && cl === 5 && t % 11 < 0.37) thunder(c, 686, 0, 413, t);
  }
  if (cl === 2 || cl === 5 || cl === 0)
    for (let k = 0; k < (cl ? 9 : 3); k++)
      cloud(c, ((273 * k) % 1650) + 140 * sin(0.16 * t + k), 276 + k * 55, 1033, cl ? 0.53 : 0.12);
  const n = p.light ? 49 : cl === 1 || cl === 5 ? 315 : cl === 0 ? 25 : 129;
  for (let j = 0; j < n; j++) {
    const speed = 0.4 + 0.6 * rnd(j + 19),
      rain = cl === 1 || cl === 5;
    const y = ((rnd(j + 6) + t * (rain ? 0.94 : cl === 3 ? 0.076 : 0.036) * speed) % 1) * 963;
    const x =
      ((1720 * rnd(j) + sin(j + t * 0.71) * 23 + (rain ? -y * 0.207 : t * (8 + 12 * rnd(j))) + 1870) % 1760) -
      32;
    if (rain) line(c, [x, y, x - 4 * speed, y + 20 * speed], '#daf0ff60', 1.2 * speed);
    else if (cl === 3 || (!cl && p.season === 4)) dot(c, x, y, 3.4 * speed, '#f9ffffce');
    else if (cl === 4 || (!cl && [1, 3].includes(p.season)))
      ellipse(c, x, y, 6 * speed, 3.4 * speed, t + j, p.season === 3 ? '#ffad63df' : '#ffc9dedc');
    else if (S.hour === 4 || cl === 0)
      glow(c, x, 385 + y * 0.5, 7 * speed, '#ffea80', 0.45 + 0.32 * sin(t * 3 + j));
  }
  c.restore();
}
function features(c, S, t) {
  const { scene: id, fx, u } = S;
  if (id === 16) home(c, S, t);
  if (id === 9) {
    const bamboo = texture('bamboo');
    if (bamboo) {
      c.save();
      c.translate(1648 + S.x * 0.032, 955);
      c.rotate(0.01 * sin(t * 1.25));
      c.globalAlpha = 0.79;
      c.scale(-1, 1);
      c.drawImage(bamboo, -210, -812, 466, 814);
      c.restore();
    }
  }
  if (id === 14) {
    for (let i = 0; i < 9; i++) {
      let a = (i * tau) / 9,
        x = 836 + cos(a) * 521,
        y = 462 + sin(a) * 226;
      line(c, [x, y, x, y - 49], '#a5ffe1ac', 8);
      glow(c, x, y - 49, 17, '#e7e79e');
    }
  }
  if (id === 10) {
    c.save();
    c.translate(331, 365);
    c.rotate(S.orbit || 0);
    for (let i = 0; i < 12; i++)
      dot(c, 189 * cos((i * PI) / 6), 189 * sin((i * PI) / 6), i ? 2 : 7, '#ffe7a9');
    c.restore();
  }
  if (id === 12) {
    for (let n = 0; n < 11; n++) {
      let z = (n * 0.164 + t * 0.035) % 1;
      const x = 1073 + 101 * sin(5 * z) + cos(27 * n) * 139,
        y = 568 + z * 321;
      flame(c, x, y, t + n, '#ffbd47', 0.18 + z * 0.37);
      ripple(c, x, y + 3, 5 + z * 23, 0.29);
    }
  }
  if (id === 4)
    flame(c, 434, 373, t, fx === 'fire' && u < 0.48 ? '#35d4ff' : '#ffad34', fx === 'fire' ? 2.7 : 1);
  if (id === 11 && S.picture) {
    const a = texture('/sect/paintings/' + S.picture + '.webp');
    if (a) {
      c.fillStyle = '#bd9058';
      c.fillRect(762, 222, 516, 307);
      c.drawImage(a, 770, 230, 500, 291);
    }
  }
  if (id === 13) {
    const i = S.angle || 0;
    for (let j = 0; j < 3; j++)
      pathLight(
        c,
        356 + j * 372,
        473,
        650 + j * 372,
        338 + Math.sin(i + j) * 123,
        t % 1,
        ['#9cefff', '#faecbb', '#daaaff'][(j + i) % 3],
      );
  }
  if (id === 8) {
    flame(c, 461, 465, t, '#f97d38', 1.9);
    if (S.stroke?.length > 3) {
      line(c, S.stroke, '#68ffff83', 11);
      line(c, S.stroke, '#ffffff', 2);
    }
  }
  if (!fx) return;
  if (fx === 'pluck') {
    const x = S.narrow ? 877 + S.string * 22 : 1070 + S.string * 67,
      y = S.narrow ? 667 : 714;
    mist(c, x, y, 67, '#ffdd8d', 0.84 * (1 - u), 0.24);
  }
  const v = sin(u * PI);
  if (fx === 'tea')
    for (let j = 0; j < 3; j++)
      ripple(
        c,
        id === 16 ? (S.narrow ? 835 : 801) : id === 9 ? 350 : 1276,
        id === 16 ? (S.narrow ? 666 : 692) : id === 9 ? 561 : 620,
        5 + 48 * ((u * 3 + j * 0.33) % 1),
        v,
      );
  if (fx === 'bell') {
    const j = clamp(Math.floor(u * 4), 0, 3);
    for (let k = 0; k <= j; k++) {
      const z = u * 4 - k,
        [x, y] = [
          [420, 450],
          [800, 438],
          [973, 251],
          [1168, 302],
        ][k];
      mist(c, x, y, 91, '#fff699', max(0, 1 - z * 0.58), 1);
      ripple(c, x, y, 34 + z * 133, max(0, 1 - z / 2));
    }
    for (let k = 0; k < 12; k++)
      bird(c, 655 + 51 * k + 155 * u, 422 - u * (150 + 184 * rnd(k)), 6 + 4 * rnd(k), t + k);
  }
  if (fx === 'fire') {
    lotus(c, 435, 405 - 204 * u, 91 * v, 0);
    mist(c, 352, 481, 235, '#ffa73c', v);
  }
  if (fx === 'garden') {
    const j = S.branch;
    pathLight(c, 832, 347, 406 + j * 418, 661, min(1, u * 2), '#4efde3');
    for (let k = 0; k < 22; k++) {
      const x = 484 + j * 351 + sin(304 * k) * 216,
        y = 604 + cos(k * 132) * 114;
      lotus(c, x, y, clamp(u * 4 - k * 0.106, 0, 1) * v * (22 + 19 * rnd(k)), j);
      glow(c, x, y - 29, 8, '#fffbb9', v);
    }
  }
  if (fx === 'hammer' || fx === 'temper') {
    const x = fx === 'hammer' ? 465 : 743;
    for (let k = 0; k < 27; k++) {
      if (fx === 'hammer')
        line(
          c,
          [x, 468, x + cos(71 * k) * u * 242, 468 - sin(k + 1) * 178 * u + u * u * 60],
          '#ffcf72a0',
          1.4,
        );
      else mist(c, x + cos(k) * 104, 691 - u * 210 + rnd(k) * 50, 75, '#dffeff', 0.53 * v, 0.8);
    }
  }
  if (fx === 'sword') {
    let path =
      S.stroke?.length > 3
        ? S.stroke
        : [1393, 451, 1128, 240, 823, 257, 617, 516, 279, 595, 568, 700, 1104, 667, 1393, 451];
    let n = path.length / 2 - 1,
      q = min(0.999, u) * n,
      i = Math.floor(q) * 2;
    let x = path[i],
      y = path[i + 1],
      dx = path[i + 2] - x,
      dy = path[i + 3] - y;
    c.save();
    c.translate(x + dx * (q % 1), y + dy * (q % 1));
    c.rotate(Math.atan2(dy, dx));
    mist(c, 0, 0, 221, '#83edff', 0.9, 0.083);
    line(c, [-58, 0, 105, 0], '#fffbe1', 7);
    line(c, [-38, -16, -38, 16], '#fcd789', 7);
    c.restore();
  }
  if (fx === 'river') {
    let x = 774 + 301 * u + 39 * sin(t * 1.7),
      y = 857 - 353 * u;
    c.save();
    c.translate(x, y);
    c.scale(1 - u * 0.75, 1 - u * 0.75);
    lotus(c, 0, 0, 49, 0);
    flame(c, 0, -21, t, lights[S.paper], 1.8);
    ripple(c, 0, 8, 77, 0.78);
    c.restore();
  }
  if (fx === 'prism' || fx === 'storm') {
    if (fx === 'storm' && !S.calm && !S.prefs.quiet && u < 0.27) thunder(c, 1090, 0, 505, t);
    if (fx === 'storm') {
      mist(c, 1090, 280, 162, '#ffdfa0', v, 3);
      cloud(c, 872 - 318 * u, 343, 1102, 1 - u);
    }
    for (let k = 0; k < 200; k++)
      glow(c, 1672 * rnd(k), 150 + 365 * rnd(k + 284) + 69 * cos(k * 2.4 + t), 6, '#b0e4ff', v);
  }
  if (fx === 'ward') {
    for (let i = 0; i < 9; i++) {
      const a = ((i + (S.pillar || 0)) * tau) / 9,
        b = a + tau / 9;
      const x = 836 + cos(a) * 521,
        y = 413 + sin(a) * 226;
      if (u * 16 > i)
        pathLight(c, x, y, 836 + cos(b) * 521, 413 + sin(b) * 226, clamp(u * 16 - i, 0, 1), '#a3ffe0');
      if (u > 0.46)
        mist(c, x, y - 181 + 39 * sin(t + i), 115, '#77ffd9', sin(((u - 0.46) * PI) / 0.54) * 0.66, 2.5);
    }
  }
  if (fx.startsWith('vision')) {
    if (fx === 'vision0') {
      mist(c, 1680 - 1540 * u, 493, 1150, '#c582fc', 0.86 * v);
      for (let i = 0; i < 62; i++)
        lotus(c, 1620 - 1505 * rnd(i), 445 + 339 * rnd(i + 41), v * (15 + 44 * rnd(i + 111)), i % 2 ? 3 : 0);
      const a = texture('/sect/paintings/18.webp');
      if (a && u > 0.69) {
        c.save();
        c.globalAlpha = clamp((u - 0.69) * 8, 0, 1);
        c.drawImage(a, 0, 0, 1672, 941);
        c.restore();
      }
    }
    if (fx === 'vision1') {
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 1; i <= 230; i++) {
        const [x, y] = points[1 + (i % 16)],
          k = rnd(i + 11);
        const up = u < 0.61,
          q = up ? clamp(u * 2.25 - k * 0.35, 0, 1) : clamp((u - 0.61) * 3.4 - k * 0.41, 0, 1);
        const a = up ? x + (840 - x) * q + sin(q * PI) * 165 * sin(i) : rnd(i) * 1792 - 112 + q * 312,
          b = up ? y + (128 - y) * q - 270 * sin(q * PI) * k : 941 * q;
        const dx = up ? (840 - x) * 0.044 : 28,
          dy = up ? -32 : -71;
        line(c, [a, b, a - dx, b + abs(dy)], up ? '#76d5ff99' : '#ffe29fa0', 1.9);
        dot(c, a, b, 2.1, '#fffada', 2.5);
      }
      mist(c, 841, 124, 398, '#ffefb4', max(0, 1 - abs(u - 0.55) * 8), 0.43);
      c.restore();
    }
    if (fx === 'vision2') {
      for (let j = 0; j < 285; j++) {
        let z = (t * 0.35 + rnd(j + 2)) % 1,
          x = 1156 + sin(z * 6 + j * 0.04) * 386 * z + cos(42 * j) * (24 + z * 38),
          y = 450 - 426 * z;
        line(c, [x, y, x + 6 * sin(6 * z + j * 0.04), y + 14], '#ccfaffaa', 1.7);
        glow(c, x, y, 9, '#7ce9ff', v);
      }
      const x = 1530 - 1210 * u,
        y = 164 + 56 * sin(u * tau);
      line(c, [x - 54, y, x - 15, y + 12, x + 21, y + 12, x + 63, y - 9], '#fff9db', 5);
      line(c, [x, y, x, y - 71, x + 30, y - 18, x, y - 12], '#dcfdff', 4);
      mist(c, x, y, 116, '#dcfeff', 0.71);
    }
    if (fx === 'vision3') {
      for (let j = 0; j < 180; j++) {
        let q = clamp(u * 3 - rnd(j) * 1.7, 0, 1);
        glow(c, 361 + 812 * rnd(j * 7), 483 - rnd(j + 200) * 231 - q * 125, 12 * q + 0.01, '#ffb533', q);
      }
      glow(c, 612 + 151 * u, 416 + 269 * u, 26, '#ffeb72', 0.97);
    }
  }
  if (fx === 'summon') mist(c, 828, 520, 678, '#fff597', 0.29 * v, 0.87);
}
export function render(canvas, S, t) {
  const c = canvas.getContext('2d');
  c.resetTransform();
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.scale(canvas.width / innerWidth, canvas.height / innerHeight);
  c.translate(S.x, S.y);
  c.scale(S.k, S.k);
  const time = S.calm ? 1 : t;
  world(c, S, time);
  animal(c, S, time);
  if (S.scene === 0) cloud(c, 486 + sin(time * 0.11) * 118 + S.x * 0.15, 559, 595, 0.2);
  features(c, S, time);
  climate(c, S, time);
  if (S.hover && !S.hidden) mist(c, S.hover[0], S.hover[1], 84, '#ffd16b', 0.26, 0.8);
}
