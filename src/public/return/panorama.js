// World-space scenery. All six plates share the same stone bridge, cliffs and shoreline.
import { mist, dot } from './spirit.js?v=9.0.2';

const { sin, cos, PI, abs, floor, min, max } = Math;
const random = (i) => abs(sin(i * 123.739 + 47.31) * 10092.17) % 1;
const wrap = (n, length) => n - length * floor(n / length);
const seeds = Array.from({ length: 620 }, (_, i) => [
  random(5 * i),
  random(5 * i + 1),
  random(5 * i + 2),
  random(5 * i + 3),
  random(5 * i + 4),
]);
const lake = new Path2D(
  'M493 410 L541 390 561 398 520 424 630 432 664 423 600 408 622 381 803 394 805 440 770 448 723 465 703 547 620 487 582 462 540 481 505 455Z' +
    'M938 398 L1022 388 1073 406 1092 454 1024 439 947 498 1120 508 1110 469 1200 474 1190 538 1112 564 1180 586 1337 584 1250 625 1130 674 1080 622 1006 645 930 598 921 549 884 520 929 496Z' +
    'M523 619 L564 615 610 585 690 601 662 645 565 643 460 655 430 617Z' +
    'M1151 469 L1244 468 1202 504 1100 501Z' +
    'M1450 418 Q1534 400 1634 425 Q1592 449 1472 431Z M1424 463 Q1499 444 1582 468 Q1472 488 1424 463Z',
);
const cascades = [
  // lip x, y, width, drop, drift
  [1123, 245, 13, 117, 12],
  [1141, 247, 29, 128, 12],
  [1142, 372, 34, 92, 22],
  [1238, 251, 10, 65, 4],
  [1235, 331, 16, 125, 1],
  [1068, 335, 20, 35, 13],
  [1081, 123, 7, 49, 9],
  [1155, 146, 8, 56, 11],
  [1569, 402, 23, 10, -4],
  [1523, 440, 36, 19, -6],
  [1422, 509, 24, 37, -9],
];
const windows = [
  [843, 108, 31],
  [842, 161, 14],
  [843, 201, 11],
  [845, 251, 10],
  [845, 319, 14],
  [158, 263, 23],
  [157, 204, 13],
  [155, 156, 15],
  [153, 110, 12],
  [368, 407, 30],
  [1423, 340, 17],
  [1470, 339, 15],
  [1478, 211, 28],
  [1267, 526, 19],
  [1271, 660, 16],
  [619, 868, 31],
  [692, 834, 26],
  [710, 735, 26],
  [949, 735, 26],
  [972, 833, 25],
  [1048, 867, 29],
  [1391, 671, 22],
  [1436, 631, 22],
  [1509, 643, 18],
  [1538, 713, 28],
  [1632, 648, 25],
  [737, 515, 12],
  [817, 512, 12],
  [813, 435, 9],
  [753, 450, 11],
  [902, 388, 7],
  [822, 384, 7],
];
const reflected = [
  [679, 392, 32],
  [717, 396, 28],
  [970, 390, 54],
  [1002, 396, 40],
  [931, 469, 86],
  [1079, 509, 77],
  [1265, 578, 51],
  [1219, 581, 43],
  [1167, 579, 41],
];

function water(c, S, t) {
  const storm = S.climate === 5,
    rain = storm || S.climate === 1;
  const light = S.prefs.light,
    night = S.hour === 4;
  c.save();
  c.clip(lake);
  // On a portrait viewport the roofs hide most of the sky, but the lake remains visible.
  if (S.climate === 9 || S.climate === 10) {
    const aurora = S.climate === 9;
    c.save();
    c.globalCompositeOperation = 'screen';
    const sheen = c.createLinearGradient(580, 412, 1100, 577);
    const colors = aurora
      ? ['#5236ac', '#43f9bd', '#726bff', '#884dde', '#29eff8']
      : ['#ff8b71', '#ffe383', '#79ffae', '#65cdea', '#9065db'];
    colors.forEach((color, i) => sheen.addColorStop(i / 4, color));
    c.fillStyle = sheen;
    for (let i = 0; i < 96; i++) {
      const x = 490 + i * 8.2,
        h = sin(i * 0.164 + t * 0.56);
      c.globalAlpha = (aurora ? 0.22 : 0.1) * (0.76 + h * 0.24);
      c.fillRect(x, 370, 8.6, 230 + 34 * h);
    }
    for (let j = 0; j < (light ? 45 : 190); j++) {
      const [a, b, d] = seeds[j];
      c.globalAlpha = (aurora ? 0.42 : 0.23) * (0.62 + 0.38 * cos(3 * t + j));
      c.fillRect(528 + 688 * a + 4 * sin(t + j), 389 + 214 * b, 6 + 18 * d, 1.2);
    }
    c.restore();
  }
  if (S.climate === 8) {
    c.save();
    c.translate(0, 640);
    c.scale(1, -1.85);
    c.globalAlpha = 0.42;
    meteors(c, t);
    c.restore();
  }
  // Specular wavelets with two intersecting waves; stretch the reflection nearer the viewer.
  for (let i = 0; i < (light ? 66 : 314); i++) {
    const [a, b, d, f] = seeds[i];
    const x = 450 + a * 875 + 3 * sin(t * 0.85 + i),
      y = 382 + b * 278 + 1.4 * cos(t * 1.15 + i);
    const pulse = sin(x * 0.051 + t * 1.74 + y * 0.31) + cos(y * 0.4 - t * 1.26);
    c.globalAlpha = (0.55 + 0.23 * pulse) * (0.16 + 0.54 * f);
    dot(c, x, y, 1.5 + d * (3.5 + 6 * b), night ? '#a3fcff' : '#edffff', 0.07 + f * 0.07);
  }
  c.fillStyle = '#fff2bf';
  for (const [x, y, h] of reflected) {
    for (let i = 0; i < (light ? 6 : 16); i++) {
      const v = (i / (light ? 6 : 16) + t * 0.11) % 1;
      const q = sin(i * 126 + t * 2.43 + x);
      c.globalAlpha = (night ? 0.62 : 0.33) * (1 - v) * (0.65 + q * 0.34);
      c.fillRect(x + q * (3 + 7 * v) - 4, y + v * h, 7 + 5 * cos(i + t * 1.7), 0.75 + v * 0.58);
    }
  }
  if (rain) {
    c.lineWidth = 1;
    c.strokeStyle = '#d2fbff';
    for (let i = 0; i < (light ? 28 : storm ? 190 : 110); i++) {
      const [a, b, d, f] = seeds[i];
      const z = (t * (1.4 + f) + a) % 1;
      c.globalAlpha = (1 - z) * 0.78;
      c.beginPath();
      c.ellipse(505 + 725 * d, 388 + b * 245, 1 + z * 12, 0.4 + z * 2.1, 0, 0, 2 * PI);
      c.stroke();
    }
  }
  c.restore();
  c.save();
  for (const [x, y, w, h, dx] of cascades) {
    // Falling streams accelerate as they leave the lip and break into mist at the foot.
    const count = light ? 5 : floor(w * 1.35);
    c.strokeStyle = night ? '#cbeeff' : '#f3ffff';
    for (let j = 0; j < count; j++) {
      const [a, b, d, f] = seeds[j + 10];
      let z = (a + t * (0.94 + 0.28 * f) * Math.sqrt(116 / h)) % 1;
      if (S.fx === 'vision2') z = 1 - z;
      const u = z * z,
        xx = x + w * b + dx * (1 - (1 - z) ** 4) + 2 * sin(t * 1.3 + 11 * b) * u;
      c.globalAlpha = sin(z * PI) * 0.57;
      c.lineWidth = 0.7 + 1.6 * d;
      c.beginPath();
      c.moveTo(xx, y + u * h);
      c.lineTo(xx + dx * 0.2 * (1 - z) ** 3, y + (u + 0.018 + 0.092 * z) * h);
      c.stroke();
    }
    c.globalAlpha = 1;
    if (w > 15) mist(c, x + dx + w * 0.5, y + h, w * 1.52, '#dffaff', 0.52 + 0.15 * sin(t * 2.9 + x), 0.4);
  }
  for (let i = 0; i < (light ? 11 : 58); i++) {
    const [a, b, d, f] = seeds[i],
      z = (a + t * (0.44 + d * 0.5)) % 1;
    c.globalAlpha = sin(PI * z) * 0.56;
    dot(c, 1184 + (b - 0.5) * (62 + 99 * z), 463 - 4 * z * (1 - z) * (9 + 38 * f), 0.6 + 1.3 * d, '#edffff');
  }
  c.restore();
}
function crane(c, x, y, s, phase) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const wing = (0.5 + 0.5 * sin(phase * 0.44)) ** 2;
  const lift = sin(phase) * wing * 13 - 3;
  for (const side of [1, -1]) {
    c.beginPath();
    c.moveTo(-4, 0);
    c.quadraticCurveTo(-4 + side * 8, lift * 0.53 - 5, side * 17 + 1, lift);
    c.quadraticCurveTo(side * 7 + 3, lift * 0.54, 4, 2);
    c.closePath();
    c.fillStyle = side === 1 ? '#c7dbe4' : '#fff3df';
    c.fill();
    c.strokeStyle = '#24324b';
    c.lineWidth = 0.85;
    c.stroke();
    c.beginPath();
    c.moveTo(side * 8, lift * 0.6 - 2);
    c.lineTo(side * 17 + 1, lift);
    c.lineTo(side * 7, lift * 0.6);
    c.fillStyle = '#283047';
    c.fill();
  }
  dot(c, 0, 0, 6, '#fcf8df', 0.34);
  c.beginPath();
  c.moveTo(-15, -2);
  c.lineTo(-8, -2);
  c.lineTo(-4, 0);
  c.moveTo(4, 0);
  c.lineTo(14, 2);
  c.stroke();
  dot(c, -10, -2.1, 1.3, '#96382d');
  c.restore();
}
function ferry(c, S, t) {
  if (S.climate === 5) return;
  const passage = (t + 11) % 85,
    right = passage < 46;
  const v = right ? passage / 46 : (passage - 46) / 39;
  const x = right ? 1093 - 143 * v : 678 - 118 * v,
    y = (right ? 573 : 441) + sin(v * PI) * (right ? -38 : 9);
  c.save();
  c.globalAlpha = min(1, v * 10, (1 - v) * 10);
  c.translate(x, y + sin(2 * t) * 0.84);
  c.scale(right ? 0.86 : 0.57, right ? 0.86 : 0.57);
  for (let i = 0; i < 5; i++) {
    const v = (i * 0.2 + t * 0.55) % 1;
    c.beginPath();
    c.ellipse(15 + v * 31, 2, 6 + 14 * v, 1 + 3.2 * v, 0, 0, PI * 2);
    c.strokeStyle = 'rgba(214,245,255,' + (1 - v) * 0.52 + ')';
    c.stroke();
  }
  c.rotate(0.022 * sin(t * 1.5));
  dot(c, 0, 3, 23, '#06162270', 0.15);
  c.fillStyle = '#41261c';
  c.beginPath();
  c.moveTo(-26, -5);
  c.quadraticCurveTo(0, 0, 25, -6);
  c.lineTo(16, 2);
  c.lineTo(-17, 2);
  c.closePath();
  c.fill();
  c.strokeStyle = '#f3b466';
  c.lineWidth = 1;
  c.stroke();
  c.fillStyle = '#5a3928';
  c.fillRect(-7, -14, 2, 12);
  c.fillRect(11, -14, 2, 12);
  c.fillStyle = '#ffce77';
  c.fillRect(-5, -11, 16, 7);
  c.fillStyle = '#243241';
  c.beginPath();
  c.moveTo(-13, -10);
  c.quadraticCurveTo(1, -24, 19, -10);
  c.fill();
  c.stroke();
  mist(c, 2, -7, 18, '#ffae43', 0.5, 0.7);
  c.restore();
}
export function scenery(c, S, t) {
  water(c, S, t);
  ferry(c, S, t);
  const night = S.hour === 4;
  const k = night ? 0.65 : S.hour === 2 && ![1, 3, 5].includes(S.climate) ? 0.12 : 0.37;
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < windows.length; i += S.prefs.light ? 3 : 1) {
    const [x, y, r] = windows[i];
    const pulse = 1 + 0.15 * sin(t * 2.07 + 3 * i) + 0.09 * sin(t * 4.1 + i);
    mist(c, x, y, r * pulse, '#ffad36', k * pulse, 1.15);
  }
  for (let i = 0; i < (S.prefs.light ? 5 : 18); i++) {
    const [a, b, d] = seeds[i],
      z = (a + t * (0.29 + b * 0.21)) % 1;
    c.globalAlpha = sin(z * PI);
    dot(c, 210 + (d - 0.5) * (20 + z * 74) + z * 14, 654 - z * 90, 0.7 + b * 1.2, '#ffcd6a');
  }
  c.restore();
  if (![1, 3, 5].includes(S.climate)) {
    const glide = wrap(1470 - t * 30, 1990) - 140;
    for (let i = 0; i < 6; i++) {
      const j = Math.ceil(i / 2),
        v = glide + j * 32;
      const y = 237 + 39 * sin(t * 0.19) + j * (i % 2 ? 1 : -1) * 15 + 4 * sin(t + i);
      crane(c, v, y, 0.66 - 0.054 * j, 4.2 * t + 2.1 * i);
    }
  }
}

// The skyline mask keeps celestial light behind the eaves, pagoda and observatory.
const horizon = new Path2D(
  'M0 0H1672V91 L1590 110 1498 108 1408 117 1287 110 1269 92 1246 112 1175 106 1095 81 1086 72 1045 70 1020 80 995 24 970 77 929 67 924 38 879 36 845 1 807 34 758 41 749 72 713 73 692 32 664 81 630 69 600 91 577 71 544 100 433 108 413 82 398 102 263 93 201 104 158 43 113 91 0 98Z',
);
function arc(c, x, y, r, w, alpha) {
  const g = c.createRadialGradient(x, y, r - w, x, y, r + w);
  for (const [i, col] of [
    '#ad78ff00',
    '#a779ed',
    '#628aff',
    '#87ebde',
    '#a6ed83',
    '#fff2a1',
    '#ffb761',
    '#ff8a86',
    '#ff946d00',
  ].entries())
    g.addColorStop(i / 8, col);
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - r - w, y - r - w, 2 * (r + w), r + w);
  c.restore();
}
function aurora(c, t) {
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let band = 0; band < 2; band++) {
    const green = band === 0;
    const gradient = c.createLinearGradient(0, -82, 0, 10);
    gradient.addColorStop(0, '#412c8a00');
    gradient.addColorStop(0.56, green ? '#19cbc354' : '#8334bc63');
    gradient.addColorStop(0.87, green ? '#45ffcbbd' : '#a75ff3c4');
    gradient.addColorStop(1, '#7797ff00');
    c.fillStyle = gradient;
    // A moving light curtain drawn in local space follows successive magnetic folds.
    for (let x = 0; x < 1672; x += 4) {
      const u = x * 0.012 + 0.36 * t + band * 1.5;
      const y = 55 + 23 * sin(u) + 14 * cos(0.72 * u + t * 0.39) + 6 * sin(4 * u + t * 0.26) + band * 21;
      c.save();
      c.translate(x, y);
      c.transform(1, 0, -0.21 + 0.11 * sin(u), 1, 0, 0);
      c.globalAlpha *= 0.55 + 0.19 * sin(3 * u) + 0.21 * random(x);
      c.fillRect(0, -82, 4.5, 92);
      c.restore();
    }
  }
  c.restore();
}
function meteors(c, t) {
  for (let i = 0; i < 12; i++) {
    const [a, b, d, f] = seeds[i];
    const z = wrap(t * 0.96 + d * 4.7, 4.7);
    if (z >= 1) continue;
    const x = 200 + a * 1560 - z * 240,
      y = b * 59 + z * 98 - 26;
    c.save();
    c.translate(x, y);
    c.rotate(-0.39);
    c.globalAlpha *= sin(z * PI);
    const length = 50 + 118 * f;
    const g = c.createLinearGradient(0, 0, length, 0);
    g.addColorStop(0, '#fffffb');
    g.addColorStop(0.3, '#97ddffab');
    g.addColorStop(1, '#7dbbff00');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -1.4);
    c.lineTo(length, 0);
    c.lineTo(0, 1.4);
    c.fill();
    mist(c, 0, 0, 14, '#91dfff', 0.85, 1);
    dot(c, 0, 0, 2, '#fffefa');
    c.restore();
  }
}
function sun(c, S, t, strength) {
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha *= strength;
  const x = S.hour === 1 ? 320 : 1480;
  c.translate(x, -40);
  c.rotate(S.hour === 1 ? -0.48 : 0.61);
  const g = c.createLinearGradient(0, 0, 0, 840);
  g.addColorStop(0, '#fffbd9de');
  g.addColorStop(0.5, '#ffe6a73d');
  g.addColorStop(1, '#fff6cc00');
  c.fillStyle = g;
  for (let j = 0; j < 15; j++) {
    c.save();
    c.rotate((j - 7) * 0.075 + 0.032 * sin(j + t * 0.26));
    c.globalAlpha *= 0.18 + 0.19 * (1 + sin(t * 0.47 + j * 4));
    c.beginPath();
    c.moveTo(-4, 0);
    c.lineTo(-30 - (j % 3) * 33, 850);
    c.lineTo(43, 850);
    c.lineTo(3, 0);
    c.fill();
    c.restore();
  }
  mist(c, 0, 0, 321, '#ffdf90', 0.73, 0.92);
  c.restore();
}
function lightning(c, t) {
  const seq = floor((t + 6) / 12);
  const z = (t + 6) % 12;
  if (z > 0.52) return;
  c.save();
  c.globalAlpha *= sin((z / 0.52) * PI) ** 2;
  const x = (seq % 2 ? 1150 : 264) + 189 * random(seq);
  mist(c, x, 45, 252, '#cedcff', 0.65, 0.63);
  c.translate(x, 0);
  c.beginPath();
  c.moveTo(0, 0);
  for (let j = 1; j < 16; j++) {
    const a = 9 * (random(j * 17 + seq) - 0.5) + j * 2.6,
      y = 7 * j;
    c.lineTo(a, y);
    if (j === 6 || j === 10) {
      c.lineTo(a - 14, y + 4);
      c.lineTo(a - 25, y + 24);
      c.moveTo(a, y);
    }
  }
  c.strokeStyle = '#c4cbff75';
  c.lineWidth = 5;
  c.stroke();
  c.strokeStyle = '#fffafa';
  c.lineWidth = 1.55;
  c.stroke();
  c.restore();
}
function skyLayer(c, S, t, cl) {
  c.save();
  c.clip(horizon);
  if (cl === 9) aurora(c, t);
  if (cl === 8) meteors(c, t);
  if (cl === 10) arc(c, 433, 312, 282, 20, 0.57);
  if (cl === 5 && !S.calm && !S.prefs.quiet) lightning(c, t);
  if (S.hour === 4 && ![1, 3, 5].includes(cl)) {
    for (let j = 0; j < 96; j++) {
      const [a, b, d] = seeds[j];
      const r = 0.68 + 0.53 * sin(j + t * (0.7 + d));
      dot(c, a * 1672, b * 115, r, '#e4f4ffbd');
      if (r > 1.14 && j % 3 === 1) mist(c, a * 1672, b * 115, 6, '#7fcaff', 0.7, 1);
    }
  }
  c.restore();
  if (cl === 10) {
    c.save();
    c.beginPath();
    c.rect(1108, 303, 153, 158);
    c.clip();
    arc(c, 1177, 471, 96 + sin(t * 0.45) * 2, 7, 0.34);
    c.restore();
  }
  if (cl === 6 || cl === 10) sun(c, S, t, cl === 6 ? 1 : 0.38);
  if (cl === 1 || cl === 5 || cl === 3) {
    const g = c.createLinearGradient(0, 0, 0, 900);
    const night = S.hour === 4;
    g.addColorStop(0, night ? '#0614379a' : cl === 5 ? '#151b394d' : '#b5dcff12');
    g.addColorStop(1, night ? '#1323624b' : S.hour === 3 ? '#ff874b1c' : '#b8ddff00');
    c.fillStyle = g;
    c.fillRect(0, 0, 1672, 941);
  }
}
function lanterns(c, S, t) {
  c.save();
  c.clip(lake);
  for (let j = 0; j < (S.prefs.light ? 12 : 35); j++) {
    const [a, b, d, f] = seeds[j];
    const x = 505 + wrap(a * 716 + t * (2 + d * 3), 716),
      y = 403 + b * 215 + 0.95 * sin(1.9 * t + j);
    c.save();
    c.translate(x, y);
    c.scale(0.36 + b * 0.61, 0.36 + b * 0.61);
    mist(c, 0, 7, 13, '#ffb141', 0.68, 2.4);
    for (let k = 0; k < 6; k++) dot(c, 2 * sin(t * 3 + k + j), 4 + k * 3, 4 + k * 0.35, '#ffcc6a8c', 0.22);
    c.rotate(0.04 * sin(t * 2 + j));
    for (let k = -2; k <= 2; k++) {
      c.save();
      c.rotate(k * 0.57);
      dot(c, 0, -5, 3.36, f > 0.5 ? '#fd7976' : '#ffb245', 2.2);
      c.restore();
    }
    mist(c, 0, -8, 22, '#ff9b32', 0.73, 1.15);
    dot(c, 0, -8, 2.7, '#ffffce', 1.6);
    c.restore();
  }
  c.restore();
  for (let i = 0; i < (S.prefs.light ? 7 : 21); i++) {
    const [a, b, d, f] = seeds[25 + i];
    const z = wrap(a + t * (0.016 + 0.013 * d), 1);
    const x = 155 + 1370 * b + 24 * sin(t * 0.27 + i) + z * 53;
    const y = 500 - 520 * z - 102 * f;
    const r = (1.08 - z * 0.72) * (0.42 + d * 0.64);
    c.save();
    c.globalAlpha *= min(1, z * 8, (1 - z) * 8);
    c.translate(x, y);
    c.scale(r, r);
    c.rotate(0.12 * sin(t + i));
    mist(c, 0, 0, 37, '#ff9739', 0.53, 1.17);
    c.fillStyle = '#ff7336';
    c.beginPath();
    c.moveTo(-5, 9);
    c.lineTo(-9, -9);
    c.quadraticCurveTo(0, -15, 9, -9);
    c.lineTo(5, 9);
    c.closePath();
    c.fill();
    mist(c, 0, 2, 10, '#fff597', 1, 1.45);
    dot(c, 0, 8, 5, '#fff0a0', 0.34);
    c.restore();
  }
}
const maple = new Path2D('M0 6L-8 4 -5 1 -11 -5 -3 -3 -1 -12 2 -3 9 -6 6 1 9 3 1 6 0 10Z');
const petal = new Path2D('M0 6 Q-9 -1 -3 -6 Q-1 -7 0 -4 Q2 -8 4 -5 Q7 1 0 6Z');
function shower(c, S, t, cl) {
  const rain = cl === 1 || cl === 5,
    snow = cl === 3,
    leaves = cl === 7;
  const count = rain ? (cl === 5 ? 585 : 350) : snow ? 288 : leaves ? 86 : 125;
  const gust = sin(t * 0.74) + 0.48 * sin(t * 1.29);
  const wind = cl === 5 ? -0.32 + gust * 0.056 : -0.13;
  const n = S.prefs.light ? floor(count * 0.34) : count;
  for (let i = 0; i < n; i++) {
    const [a, b, d, f, j] = seeds[i],
      depth = 0.32 + 0.77 * d;
    const y = wrap(1040 * b + t * (rain ? 990 : snow ? 84 : 62) * depth, 1040) - 37;
    const x =
      wrap(1840 * a + (rain ? y * wind : t * (14 + 39 * d) + 44 * sin(t * 0.72 + i) + gust * 15 * d), 1840) -
      74;
    if (rain) {
      c.strokeStyle = d > 0.77 ? '#d9efffa3' : '#cee5ff69';
      c.lineWidth = depth * 1.1;
      const dy = depth * (cl === 5 ? 30 : 22);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + wind * dy, y + dy);
      c.stroke();
    } else if (snow) {
      dot(c, x, y, 0.6 + 3.15 * d * d, f > 0.5 ? '#feffffe0' : '#dff4ffba');
      if (d > 0.94) mist(c, x, y, 8, '#ffffff', 0.4, 1);
    } else {
      c.save();
      c.translate(x, y);
      c.rotate(t * (0.82 + f) + i + 0.7 * gust);
      c.scale(depth * (0.16 + 0.74 * abs(sin(t * 1.7 + i))), depth);
      c.fillStyle = leaves ? (j > 0.5 ? '#e85228e8' : '#ffab36de') : j > 0.5 ? '#ffadc8f2' : '#ffdeedf0';
      c.fill(leaves ? maple : petal);
      c.restore();
    }
  }
}
export function atmosphere(c, S, t, cl, cloud) {
  const { scene, hour, prefs: p } = S;
  if (!scene) skyLayer(c, S, t, cl);
  if (cl === 2 || cl === 5 || cl === 1 || !scene) {
    // Drift through valleys and behind the gate; leave the middle of the stairs readable.
    const banks = [
      [373, 166, 476],
      [1320, 157, 365],
      [337, 321, 444],
      [1238, 415, 389],
      [426, 562, 453],
      [1067, 592, 374],
      [679, 369, 463],
    ];
    for (let i = 0; i < (cl === 2 ? 7 : cl === 5 ? 5 : scene ? 3 : 4); i++) {
      const [x, y, w] = banks[i];
      cloud(
        c,
        x + 97 * sin(i + t * (0.076 + i * 0.009)) + (S.x / S.k) * 0.04,
        y + 12 * cos(i + t * 0.22),
        w * (cl === 2 ? 1.86 : 1),
        cl === 2 ? 0.59 : cl === 5 ? 0.28 : hour === 4 ? 0.094 : 0.155,
      );
    }
  }
  if ([1, 3, 4, 5, 7].includes(cl)) shower(c, S, t, cl);
  if (cl === 11 && !scene) lanterns(c, S, t);
  if (cl === 6 && scene) sun(c, S, t, 0.68);
  if (hour === 4 && ![1, 3, 5].includes(cl)) {
    for (let j = 0; j < (p.light ? 14 : 48); j++) {
      const [a, b, d] = seeds[29 + j];
      const x = a * 1660 + 18 * sin(1.12 * t + j),
        y = 380 + 519 * b + 17 * sin(t * 0.7 + j * 4);
      const r = 0.68 + 0.58 * cos(t * (1.15 + d) + j);
      mist(c, x, y, 10, '#f6ff78', 0.43 * r, 1);
      dot(c, x, y, 1.39 * r, '#fff3ae');
    }
  }
}
