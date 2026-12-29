import { onPaper } from './summits.js?v=26.0.0';
import { tallXY, unit, marginTall } from './places.js?v=16.0.0';
import { discharge, plume } from './ether.js?v=16.0.0';
// World-space scenery. All six plates share the same stone bridge, cliffs and shoreline.
import { mist, dot, texture } from './spirit.js?v=16.0.0';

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
  'M97 600 L180 570 183 551 402 520 497 493 600 482 624 430 819 434 825 451 891 467 819 475 728 495 697 520 696 575 770 620 773 643 657 660 682 689 513 707 397 757 309 735 211 662 139 652Z M876 435L1073 429 1163 441 1280 450 1262 477 1152 497 1147 527 1107 546 1180 557 1254 542 1331 565 1424 592 1393 650 1488 664 1635 655 1601 700 1406 771 1240 715 1160 746 1130 696 991 694 1023 647 920 626 907 572 809 533 964 487 964 453Z',
);
const phoneLake = new Path2D(
  'M71 1027 L155 963 348 912 388 806 465 805 501 866 506 881 400 916 342 966 328 1012 367 1060 399 1134 382 1183 263 1224 161 1174 89 1124Z M516 807L677 817 648 889 579 945 692 980 803 1024 811 1080 924 1111 839 1170 664 1253 557 1199 530 1078 441 985 590 918 602 859Z',
);
const cascades = [
  [1310, 262, 23, 67, -21],
  [1334, 256, 11, 70, -14],
  [1293, 281, 6, 52, -16],
  [1241, 306, 12, 56, -17],
  [1226, 326, 10, 54, -14],
  [1210, 357, 18, 64, -36],
  [1177, 392, 16, 36, -9],
  [1232, 395, 24, 41, -9],
  [1260, 406, 21, 33, -10],
  [94, 541, 12, 26, 15],
  [130, 553, 13, 22, 15],
];
const falls = [
  [761, 585, 25, 103, -31],
  [730, 688, 23, 82, -22],
  [690, 712, 19, 87, -49],
  [748, 682, 13, 86, -12],
  [720, 763, 13, 50, -39],
  [657, 758, 14, 55, -28],
];
const windows = [
  [837, 324, 24],
  [708, 329, 16],
  [967, 329, 16],
  [707, 251, 15],
  [972, 251, 15],
  [760, 225, 12],
  [918, 225, 12],
  [742, 162, 22],
  [935, 162, 22],
  [837, 161, 46],
  [205, 263, 19],
  [206, 224, 18],
  [206, 188, 16],
  [206, 154, 14],
  [206, 120, 12],
  [206, 90, 10],
  [314, 330, 22],
  [391, 326, 26],
  [70, 199, 11],
  [114, 282, 12],
  [379, 254, 13],
  [1536, 345, 35],
  [1178, 512, 19],
  [1513, 596, 24],
  [1328, 461, 14],
  [483, 409, 15],
  [542, 807, 17],
  [637, 766, 14],
  [1036, 767, 14],
  [1137, 809, 17],
  [741, 744, 14],
  [929, 744, 14],
  [1327, 870, 34],
  [240, 883, 24],
  [708, 506, 7],
  [779, 570, 8],
  [890, 577, 10],
  [892, 482, 6],
  [927, 448, 5],
  [837, 427, 6],
];
const phoneLights = [
  [465, 472, 35],
  [138, 592, 21],
  [465, 627, 21],
  [246, 738, 17],
  [828, 756, 22],
  [135, 918, 30],
  [234, 902, 26],
  [651, 951, 21],
  [864, 1041, 22],
  [177, 1318, 28],
  [761, 1319, 29],
];
const reflected = [
  [631, 434, 65],
  [690, 433, 52],
  [966, 434, 82],
  [1021, 433, 102],
  [1110, 440, 36],
  [1518, 658, 52],
  [192, 550, 95],
  [338, 534, 75],
  [1187, 561, 102],
  [1324, 571, 77],
  [275, 547, 103],
];
const phoneReflections = [
  [184, 965, 110],
  [250, 945, 95],
  [320, 929, 88],
  [638, 971, 72],
  [718, 1009, 91],
  [856, 1101, 91],
];
function water(c, S, t) {
  const tall = S.mapTall,
    x0 = tall ? 75 : 112,
    y0 = tall ? 805 : 430,
    width = tall ? 796 : 1422,
    depth = tall ? 421 : 298;

  const storm = S.climate === 5,
    rain = storm || S.climate === 1;
  const light = S.prefs.light,
    night = S.hour === 4;
  c.save();
  c.clip(S.mapTall ? phoneLake : lake);
  // On a portrait viewport the roofs hide most of the sky, but the lake remains visible.
  if (S.climate === 9 || S.climate === 10) {
    if (tall) {
      c.translate(-127, 245);
      c.scale(0.68, 1.62);
    }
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
    c.translate(0, tall ? 1120 : 640);
    c.scale(1, -1.85);
    c.globalAlpha = 0.42;
    meteors(c, t);
    c.restore();
  }
  // Specular wavelets with two intersecting waves; stretch the reflection nearer the viewer.
  for (let i = 0; i < (light ? 66 : 314); i++) {
    const [a, b, d, f] = seeds[i];
    const x = x0 + a * width + 3 * sin(t * 0.85 + i),
      y = y0 + b * depth + 1.4 * cos(t * 1.15 + i);
    const pulse = sin(x * 0.051 + t * 1.74 + y * 0.31) + cos(y * 0.4 - t * 1.26);
    c.globalAlpha = (0.55 + 0.23 * pulse) * (0.16 + 0.54 * f);
    dot(c, x, y, 1.5 + d * (3.5 + 6 * b), night ? '#a3fcff' : '#edffff', 0.07 + f * 0.07);
  }
  c.fillStyle = '#fff2bf';
  for (const [x, y, h] of tall ? phoneReflections : reflected) {
    for (let i = 0; i < (light ? 6 : 16); i++) {
      const v = (i / (light ? 6 : 16) + t * 0.11) % 1;
      const q = sin(i * 126 + t * 2.43 + x);
      c.globalAlpha = (night ? 0.62 : 0.33) * (1 - v) * (0.65 + q * 0.34);
      c.fillRect(x + q * (3 + 7 * v) - 4, y + v * h, 7 + 5 * cos(i + t * 1.7), 0.75 + v * 0.58);
    }
  }
  // Each tap creates a short disturbance, clipped to the water between the piers.
  if (S.pond && !S.calm) {
    const age = t - S.pond.at;
    if (age > 2.3) S.pond = null;
    else
      for (let j = 0; j < 3; j++) {
        const f = (age - j * 0.17) / 1.9;
        if (f <= 0 || f >= 1) continue;
        const x = tall ? (S.pond.x - marginTall) / unit : S.pond.x,
          y = tall ? S.pond.y / unit : S.pond.y;
        c.globalAlpha = 0.65 * (1 - f) ** 2;
        c.lineWidth = 1.7 - f;
        c.strokeStyle = '#f8fff5';
        c.beginPath();
        c.ellipse(x, y, 91 * f, 22 * f, 0, 0, PI * 2);
        c.stroke();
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
      c.ellipse(x0 + width * d, y0 + b * depth, 1 + z * 12, 0.4 + z * 2.1, 0, 0, 2 * PI);
      c.stroke();
    }
  }
  c.restore();
  c.save();
  for (const [x, y, w, h, dx] of tall ? falls : cascades) {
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
    if (w > 15) mist(c, x + dx + w * 0.5, y + h, w * 1.52, '#dffaff', 0.23 + 0.12 * sin(t * 2.9 + x), 0.4);
  }
  for (let i = 0; i < (light ? 11 : 58); i++) {
    const [a, b, d, f] = seeds[i],
      z = (a + t * (0.44 + d * 0.5)) % 1;
    c.globalAlpha = sin(PI * z) * 0.56;
    dot(
      c,
      (tall ? 657 : 1238) + (b - 0.5) * (62 + 99 * z),
      (tall ? 809 : 437) - 4 * z * (1 - z) * (9 + 38 * f),
      0.6 + 1.3 * d,
      '#edffff',
    );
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

// Solid near spans occlude the hull. The intersecting water masks keep the reflection off the piers.
const pier = new Path2D(
  'M696 528 L714 497 761 479 928 449 963 457 959 497 858 532 796 541 800 552 906 584 921 650 776 657 699 585Z',
);
const uprightPier = new Path2D(
  'M330 963L429 908 592 848 601 918 451 983 447 1006 527 1070 576 1177 381 1160 326 1021Z',
);
function ferry(c, S, t) {
  const img = texture('barge');
  if (!img) return;
  const tall = S.mapTall,
    phase = ((t + 15) * 2 * PI) / 94,
    u = 0.5 - 0.5 * cos(phase);
  const x = tall ? 256 + 467 * u : 424 + 1028 * u;
  const y =
    (tall ? 959 + 95 * u + 42 * sin(PI * u) : 550 + 109 * u - 39 * sin(PI * u) + 4 * sin(PI * 2 * u)) + sin(t * 1.74);
  const w = tall ? 96 + 16 * u : 82 + 30 * u,
    h = (w * img.naturalHeight) / img.naturalWidth;
  const fade = 1,
    facing = sin(phase) > 0 ? -1 : 1,
    q = tall ? unit : 1;
  const [a, b] = tall ? tallXY(x, y - h / 2) : [x, y - h / 2];
  const occluder = tall ? uprightPier : pier;
  const visible = tall ? x < 321 || x > 546 : x < 691 || x > 910;
  if (visible) S.vessel = { x: a, y: b, w: w * q, h: h * q };
  c.save();
  const waterway = new Path2D(occluder);
  waterway.rect(0, 0, 1672, 1672);
  c.clip(waterway, 'evenodd');
  c.save();
  c.clip(tall ? phoneLake : lake);
  c.translate(x, y - 1);
  c.globalAlpha = 0.27 * fade;
  c.scale(facing, -0.67);
  for (let i = 0; i < 12; i++) {
    const f = i / 12;
    c.drawImage(
      img,
      0,
      img.naturalHeight * f,
      img.naturalWidth,
      img.naturalHeight / 12,
      -w / 2 + (1 - f) * sin(4 * t + i) * 4,
      -h + f * h,
      w,
      h / 12 + 0.45,
    );
  }
  c.restore();
  c.save();
  c.translate(x, y);
  c.scale(facing, 1);
  c.globalAlpha = fade;
  c.strokeStyle = '#e6fcffb9';
  for (let j = 0; j < 8; j++) {
    const f = wrap(0.26 * t + j / 8, 1);
    c.globalAlpha = fade * (1 - f) * 0.6 * abs(sin(phase));
    c.beginPath();
    c.ellipse(w * (f * 0.32), 0, w * 0.45 + 8 * f, 1.8 + 8 * f, -0.07, 0, PI * 2);
    c.stroke();
  }
  c.globalAlpha = fade;
  c.rotate(sin(1.53 * t) * 0.011);
  c.drawImage(img, -w / 2, -h, w, h);
  if (S.hour === 4 || S.hour === 3) mist(c, 0, -h * 0.49, w * 0.16, '#ffac32', 0.66 * fade, 0.46);
  c.restore();
  c.restore();
}
function courtyard(c, S, t) {
  if (S.prefs.light) return;
  const tall = S.mapTall;
  for (const [x, y] of tall
    ? [
        [411, 750],
        [533, 750],
        [399, 520],
        [539, 520],
      ]
    : [
        [767, 395],
        [910, 395],
        [782, 227],
        [893, 227],
      ]) {
    c.save();
    c.translate(x, y);
    c.lineWidth = 1.6;
    c.strokeStyle = '#7a532e';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -28);
    c.stroke();
    dot(c, 0, -29, 1.8, '#fff1a5');
    for (let i = 0; i < 19; i++) {
      const e = sin(4.4 * t + x - i * 0.28) * i * 0.12;
      c.fillStyle = i % 8 === 0 ? '#ffd784' : i % 8 < 5 ? '#942618' : '#bc4b24';
      c.fillRect(i, -27 + e, 1.2, 10 - 0.22 * i);
    }
    c.restore();
  }
  // The living layer already sends smoke from these chimneys.
  if (S.realm) return;
  for (const [x, y] of tall
    ? [
        [104, 830],
        [218, 830],
      ]
    : [
        [144, 431],
        [260, 424],
      ]) {
    for (let j = 0; j < 10; j++) {
      const v = wrap(t * 0.13 + j / 10, 1);
      plume(
        c,
        x - 36 * v + v * 9 * cos(v * 7 + t),
        y - 69 * v,
        7 + v * 29,
        7 + v * 11,
        '#dae4e7',
        sin(v * PI) * 0.13,
        -0.34,
      );
    }
  }
}
export function branches(c, S, t) {
  if (S.prefs.light || S.mapTall || S.climate === 3 || S.zoom >= 1.55) return;
  for (const [key, x, y, side] of [
    ['maple', -5, 624, 1],
    ['pine', 1677, 612, -1],
  ]) {
    const img = texture(key);
    if (!img) continue;
    c.save();
    c.globalAlpha = min(1, (1.55 - S.zoom) * 2.3) * (S.hour === 4 ? 0.65 : 0.96);
    c.translate(x + (836 - (S.cx ?? 836)) * 0.13, y + (470 - (S.cy ?? 470)) * 0.075);
    c.rotate(0.012 * sin(1.3 * t + side) + 0.005 * sin(t * 3.7));
    c.drawImage(img, side > 0 ? 0 : -244, 0, 244, (244 * img.naturalHeight) / img.naturalWidth);
    c.restore();
  }
}
export function scenery(c, S, t) {
  S.vessel = null;
  water(c, S, t);
  courtyard(c, S, t);
  if (S.hour !== 3) S.duskStart = null;
  const lamps = S.mapTall ? phoneLights : windows;
  if (S.prefs.ferry !== false) ferry(c, S, t);
  const night = S.hour === 4;
  const k = night ? 0.65 : S.hour === 2 && ![1, 3, 5].includes(S.climate) ? 0.12 : 0.37;
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < lamps.length; i += S.prefs.light ? 3 : 1) {
    const [x, y, r] = lamps[i];
    const pulse = 1 + 0.15 * sin(t * 2.07 + 3 * i) + 0.09 * sin(t * 4.1 + i);
    const lit =
      S.hour === 3
        ? 0.16 +
          0.84 * min(1, max(0, (t - (S.duskStart ??= t)) * 0.72 - (S.mapTall ? (800 - y) / 72 : i < 10 ? i * 0.57 : 1)))
        : 1;
    mist(c, x, y, r * pulse, '#ffad36', k * pulse * lit, 1.15);
  }
  for (let i = 0; i < (S.prefs.light ? 5 : 18); i++) {
    const [a, b, d] = seeds[i],
      z = (a + t * (0.29 + b * 0.21)) % 1;
    c.globalAlpha = sin(z * PI);
    dot(
      c,
      (S.mapTall ? 156 : 197) + (d - 0.5) * (20 + z * 74) + z * 14,
      (S.mapTall ? 928 : 501) - z * 90,
      0.7 + b * 1.2,
      '#ffcd6a',
    );
  }
  c.restore();
  if (S.prefs.cranes !== false && ![1, 3, 5].includes(S.climate)) {
    const glide = wrap(1470 - t * 30, 1990) - 140;
    for (let i = 0; i < 6; i++) {
      const j = Math.ceil(i / 2),
        v = glide + j * 32;
      const y = (S.mapTall ? 249 : 131) + 39 * sin(t * 0.19) + j * (i % 2 ? 1 : -1) * 15 + 4 * sin(t + i);
      crane(c, v, y, 0.66 - 0.054 * j, 4.2 * t + 2.1 * i);
    }
  }
}

// The skyline mask keeps celestial light behind the eaves, pagoda and observatory.
const horizon = new Path2D(
  'M0 0H1672V91 L1590 110 1498 108 1408 117 1287 110 1269 92 1246 112 1175 106 1095 81 1086 72 1045 70 1020 80 995 24 970 77 929 67 924 38 879 36 845 1 807 34 758 41 749 72 713 73 692 32 664 81 630 69 600 91 577 71 544 100 433 108 413 82 398 102 263 93 201 104 158 43 113 91 0 98Z',
);
// The open sky of the two paintings, down to the far ranges. The palace, the floating islands,
// the eagles and the boughs stand in front of stars, bows and lightning.
const ridge = new Path2D('M335 0 1672 0 1672 150 1640 112 1600 128 1560 145 1500 150 1450 170 1400 152 1370 155 1310 180 1280 172 1230 190 1195 192 1150 175 1126 182 1124 150 1110 122 1095 117 1077 120 1070 150 1050 176 1032 172 1010 140 987 113 974 140 956 86 944 110 930 122 918 70 910 100 894 80 884 55 876 90 862 78 852 45 838 5 825 45 814 78 796 92 788 54 779 92 764 110 754 70 748 120 728 128 718 86 708 125 700 142 688 112 680 142 664 134 650 158 625 175 612 150 598 120 588 138 572 118 558 122 546 150 530 160 503 126 472 162 456 190 430 165 395 180 340 155 290 180 225 170 160 150 110 165 94 150 60 112 108 75 62 32 175 56 232 50 290 24ZM262 73 261 77 259 79 253 81 253 83 256 84 256 87 251 87 251 91 248 92 249 94 252 95 252 103 249 103 244 99 241 99 240 98 236 98 234 100 230 100 227 103 227 106 223 106 220 111 224 114 231 113 232 110 236 110 235 118 237 121 238 128 244 131 249 129 248 125 251 125 253 127 254 133 257 134 259 141 260 140 262 133 267 132 270 140 273 145 277 146 280 152 281 161 283 165 284 165 287 156 290 152 292 147 295 147 295 152 296 153 298 153 303 142 303 134 308 128 310 128 311 133 313 133 315 130 318 117 328 115 328 113 326 110 323 109 323 107 321 104 315 104 312 102 308 104 300 106 299 103 302 100 301 99 296 98 296 96 298 94 299 91 294 91 289 87 289 83 287 83 286 87 283 91 279 91 277 92 273 92 273 88 270 87 271 82 266 80 264 74ZM395 88 395 89 399 90 401 88 407 89 410 87 414 88 414 92 411 95 414 97 415 99 416 100 416 103 419 109 423 122 427 124 429 132 432 136 432 140 434 144 436 144 438 140 441 131 444 129 447 121 454 122 455 129 457 130 457 135 460 136 464 130 465 125 468 123 470 115 474 111 477 111 477 120 474 121 476 124 475 128 477 128 477 131 474 132 475 135 476 134 477 134 478 124 481 123 481 116 484 116 484 122 486 121 487 117 490 117 491 133 492 132 491 131 491 126 493 126 493 123 491 123 491 119 493 118 494 113 497 113 504 118 512 121 522 123 530 122 530 116 519 116 513 115 506 113 497 108 497 105 500 99 500 92 505 92 506 89 513 90 515 91 519 90 517 85 512 84 513 79 507 76 506 72 501 70 494 72 493 73 492 76 484 76 483 73 479 73 479 70 481 67 476 66 471 64 471 62 474 59 475 57 469 57 467 54 464 53 463 49 462 47 460 48 459 53 454 56 449 56 448 57 449 59 451 61 451 64 445 65 443 64 441 66 438 67 436 69 436 74 438 76 438 79 431 77 429 78 428 79 425 79 424 76 431 74 431 72 428 69 425 69 423 67 417 67 409 70 406 74 407 78 405 80 403 80 400 82 400 85ZM600 112 596 108 593 108 594 103 591 101 588 101 587 97 582 96 579 101 574 101 574 97 575 96 575 94 570 93 567 90 567 86 565 86 564 87 564 90 562 93 555 94 557 97 557 100 552 100 551 103 545 103 542 106 538 106 537 109 539 111 539 113 536 115 531 115 531 121 538 118 542 118 543 126 579 126 583 112 592 112 596 114ZM1106 91 1105 94 1103 96 1106 98 1112 96 1113 94 1123 94 1123 98 1128 105 1129 118 1133 126 1134 126 1137 112 1140 112 1144 125 1148 126 1148 130 1151 138 1154 142 1156 137 1160 138 1164 144 1166 156 1170 161 1173 155 1176 144 1179 143 1185 128 1188 127 1190 129 1192 128 1195 128 1195 132 1199 132 1199 133 1203 133 1203 134 1203 146 1206 146 1207 137 1210 137 1210 156 1212 166 1213 159 1211 158 1211 154 1213 153 1214 150 1213 149 1211 148 1211 144 1213 144 1213 112 1214 109 1217 108 1229 116 1238 120 1238 113 1230 111 1223 108 1218 103 1219 90 1221 88 1230 89 1231 87 1234 87 1234 85 1232 82 1228 81 1225 79 1225 74 1228 74 1229 72 1223 67 1218 68 1216 67 1216 64 1212 62 1204 61 1200 66 1188 64 1187 63 1187 61 1190 58 1190 56 1184 56 1180 53 1178 46 1175 47 1175 52 1173 53 1169 56 1165 55 1164 56 1164 59 1166 60 1166 63 1161 64 1159 61 1151 59 1146 61 1144 65 1140 65 1137 68 1138 70 1149 71 1149 73 1146 75 1147 80 1142 80 1139 78 1136 80 1133 80 1132 77 1130 77 1128 76 1124 76 1122 78 1117 80 1114 83 1113 87 1109 89ZM1337 73 1335 75 1334 79 1331 83 1323 84 1322 86 1326 88 1326 91 1319 93 1313 92 1308 96 1307 99 1305 99 1304 97 1301 96 1295 97 1290 100 1290 102 1286 103 1283 106 1284 109 1288 109 1288 112 1278 113 1278 119 1289 114 1292 115 1294 126 1296 128 1301 128 1302 135 1305 138 1307 145 1311 146 1313 155 1316 156 1320 167 1324 168 1325 175 1327 178 1330 174 1333 160 1335 160 1337 156 1339 147 1344 147 1344 154 1347 157 1349 152 1351 150 1352 138 1356 132 1358 132 1361 129 1362 124 1364 122 1367 122 1368 128 1369 128 1372 124 1373 117 1375 116 1378 108 1387 109 1389 107 1385 103 1385 100 1381 95 1377 95 1377 92 1375 91 1366 91 1362 95 1362 99 1357 98 1357 92 1351 93 1348 91 1348 88 1352 86 1352 84 1346 83 1343 82 1340 79 1340 75Z');
const tallRidge = new Path2D('M684 0 1672 0 1672 292 1621 268 1543 297 1484 287 1436 268 1428 251 1397 210 1367 201 1344 230 1320 246 1289 220 1250 203 1231 227 1205 174 1188 210 1172 205 1133 145 1113 186 1074 162 1059 129 1041 164 1008 143 982 113 967 154 938 133 920 102 893 72 879 51 863 77 838 102 809 128 787 154 773 111 756 154 727 169 701 127 682 179 647 184 625 143 606 195 578 200 555 172 539 220 504 198 486 230 465 218 441 241 400 251 371 220 342 201 313 205 283 241 287 268 234 279 176 271 117 287 59 268 0 282 0 148 98 135 78 108 176 82 156 56 215 47 293 61 434 63 449 36 596 33ZM179 152 174 155 173 159 167 161 156 162 157 169 143 170 142 174 133 176 131 180 124 180 118 178 107 180 103 182 103 185 92 188 91 190 102 193 106 191 114 191 117 199 127 199 139 215 144 216 147 212 154 213 160 223 169 225 171 229 179 237 182 236 186 232 188 226 195 218 201 218 203 219 207 219 216 209 222 209 223 244 225 239 229 239 225 238 227 230 232 229 236 239 238 239 236 245 239 247 241 195 248 192 249 187 257 188 257 182 253 182 247 180 238 180 237 176 227 173 213 175 212 177 206 177 206 174 212 174 212 171 199 169 199 166 204 165 204 162 202 161 192 161 186 160 184 154ZM439 110 434 114 434 117 432 119 417 120 417 128 402 128 400 131 403 132 402 136 396 138 391 138 388 136 374 136 363 140 362 145 357 145 351 149 354 151 370 151 372 156 354 166 344 170 340 171 340 179 357 173 377 161 382 161 383 165 389 168 390 172 397 174 403 184 405 185 409 183 411 176 417 176 421 182 427 183 429 189 435 195 438 195 442 191 449 180 456 180 460 177 463 171 475 170 475 173 471 174 472 195 475 183 482 183 482 190 486 193 488 164 494 160 497 159 501 151 511 152 518 151 520 149 509 142 499 140 499 137 490 133 477 134 477 129 473 128 465 128 465 120 462 119 453 119 446 117 444 112ZM1276 104 1272 106 1272 110 1268 112 1255 113 1255 120 1241 121 1242 127 1237 130 1231 130 1227 128 1214 129 1206 133 1206 136 1201 136 1195 138 1191 143 1209 144 1210 147 1217 149 1220 157 1223 159 1232 158 1241 169 1244 169 1247 166 1253 166 1259 175 1267 176 1269 181 1274 186 1276 186 1281 182 1283 176 1288 173 1290 169 1296 169 1298 171 1302 171 1303 209 1305 184 1306 182 1313 182 1315 212 1322 212 1326 214 1328 162 1334 161 1349 169 1363 173 1363 165 1358 165 1345 160 1331 152 1331 149 1335 147 1337 144 1346 143 1347 139 1356 139 1363 138 1363 136 1360 136 1350 131 1342 131 1341 126 1335 125 1330 123 1320 123 1317 124 1311 124 1310 121 1298 120 1298 117 1300 114 1283 111 1281 106ZM1516 135 1511 138 1509 142 1507 144 1492 145 1492 153 1479 154 1478 155 1482 157 1481 160 1473 161 1470 159 1455 159 1449 162 1445 162 1438 165 1438 171 1422 173 1422 179 1444 176 1445 181 1453 182 1458 189 1468 190 1477 203 1481 203 1483 202 1490 202 1493 210 1499 211 1501 217 1508 223 1512 222 1516 218 1518 212 1520 209 1528 208 1530 199 1537 196 1542 196 1546 200 1549 199 1554 193 1555 188 1560 185 1562 180 1568 180 1572 182 1578 175 1580 171 1597 171 1597 165 1585 163 1585 160 1580 158 1565 157 1562 158 1554 158 1552 153 1538 152 1537 149 1542 147 1540 145 1529 145 1522 142 1522 139Z');
// The great moon behind the summit, as an ellipse of the drawing space: no star shines through it.
const moons = [[838,152,149,148],[875,202,300,158]];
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
  for (let i = 0; i < 36; i++) {
    const [a, b, d, f] = seeds[i];
    // Stagger the leading cluster to keep a bright trail in view on small screens.
    const z = i < 6 ? wrap(t*.82+i*.38,2.28) : wrap(t * (.74 + .65*f) + d * 4.1, 4.1);
    if (z >= 1) continue;
    const x = (i < 6 ? 380+i*236 : 160+a*1620) - z * 350,
      y = b * 91 + z * 169 - 30;
    c.save();
    c.translate(x, y);
    c.rotate(-0.45);
    if (i<6) c.scale(1.36,1.44);
    c.globalAlpha *= sin(z * PI);
    const length = 92 + 179 * f;
    const g = c.createLinearGradient(0, 0, length, 0);
    g.addColorStop(0, '#fffffb');
    g.addColorStop(0.3, '#97ddffed');
    g.addColorStop(1, '#7dbbff00');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -2.7);
    c.lineTo(length, 0);
    c.lineTo(0, 2.7);
    c.fill();
    mist(c, 0, 0, 36, '#4ca6ff', .85, .68);
    mist(c, 0, 0, 11, '#dcffff', 1, 1);
    for(let j=1;j<13;j++) {
      const q = j/13;
      dot(c, q*length*.74, 11*q*sin(19*j+13*t+i), (1-q)*1.9, '#d2f9ff');
    }
    dot(c, 0, 0, 2, '#fffefa');
    c.restore();
  }
}
function sun(c, S, t, strength) {
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha *= strength;
  const x = S.scene ? (S.hour === 1 ? 320 : 1480) : 150;
  c.translate(x, -40);
  c.rotate(!S.scene || S.hour === 1 ? -0.48 : 0.61);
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
  discharge(c, x, -3, x + 51, 131, 51 + seq, 0.81, Math.min(1, z * 11), true);
  c.restore();
}
// Sky phenomena occupy the upper part of the actual painting. Precipitation
// is drawn separately at camera scale, so a falling flake never grows with zoom.
export function mountainSky(c, S, t, box) {
  const cl = S.climate;
  const tall = S.mapTall;
  const H = tall ? 1882 : 941;
  c.save();
  c.translate(box.x, box.y);
  c.scale(box.w/1672, box.h/H);
  if (S.hour === 4 && ![1,3,5].includes(cl)) {
    c.save();
    c.clip(tall ? tallRidge : ridge,'evenodd');
    for (let i=0;i<104;i++) {
      const [x,y,speed] = seeds[i];
      const a = .5+.5*sin(t*(1.3+speed)+i);
      const px = x*1672, py = y*(tall ? 250 : 150), m = moons[+!!tall];
      if (((px-m[0])/m[2])**2+((py-m[1])/m[3])**2 < 1.06) continue;
      dot(c,px,py,.5+a*1.1,'#daefff');
      if (a>.8 && i%5===0) mist(c,px,py,10,'#77bfff',a*.6,1);
    }
    c.restore();
  }
  if (cl===9) {
    c.save();
    c.clip(tall ? tallRidge : ridge,'evenodd');
    // The curtains hang behind the moon and the towers that stand against it.
    c.beginPath();
    c.rect(-400,-400,2500,2700);
    c.ellipse(...moons[+!!tall],0,0,PI*2);
    c.clip('evenodd');
    c.scale(1, tall ? 2.55 : 1.63);
    c.translate(0,31);
    mist(c,810,29,745,'#2efaac',.31,.14);
    aurora(c,t);
    c.restore();
  }
  if (cl===8) {
    c.save();
    c.clip(tall ? tallRidge : ridge,'evenodd');
    c.scale(1,tall ? 2.2 : 1.35);
    meteors(c,t);
    c.restore();
  }
  if (cl===10) {
    // A pale secondary bow appears just beyond the main arc.
    c.save();
    c.clip(tall ? tallRidge : ridge,'evenodd');
    c.translate(836,tall ? 528 : 358);
    c.scale(1,tall ? .83 : .56);
    arc(c,0,0,574,28,onPaper(S) ? .4 : .7);
    arc(c,0,0,623,14,onPaper(S) ? .08 : .15);
    c.restore();
    mist(c,332,H*.315,157,'#fff5c7',.45,.48);
  }
  if (cl===6 || cl===10) sun(c,S,t,cl===6 ? 1 : .36);
  if (cl===5) {
    // A flash expands inside the cloud first, then travels down a fork.
    const phase = (t+6.15)%7.4, cycle = floor((t+6.15)/7.4);
    const [x,foot] = (tall ? [[290,250],[1405,232]] : [[352,172],[1530,140]])[cycle%2];
    const power = S.calm || S.prefs.quiet ? 0 : Math.exp(-((phase-.31)**2)*23);
    plume(c,x,54,560,128,'#293960',.45);
    if (power>.01) {
      mist(c,x,42,491,'#bcaaff',power*.93,.58);
      discharge(c,x,0,x-24,foot,cycle+31,power,Math.min(1,phase*6),S.prefs.light);
      mist(c,x-24,foot,190,'#b7e5ff',power*.53,.58);
    }
  }
  if (cl===2 || cl===1 || cl===5 || S.hour===1) {
    const fog = cl===2, storm = cl===5;
    const tone = S.hour===4 ? '#9bb5e3' : storm ? '#687e9e' : S.hour===3 ? '#ffd8bb' : '#e2f4ff';
    const layers = tall ? [.16,.245,.362,.49,.61,.782] : [.205,.31,.489,.56,.793];
    for (let i=0;i<(fog ? layers.length : 3);i++) {
      for (let j=0;j<(S.prefs.light ? 3 : 6);j++) {
        const phase = j*19+i*113;
        const x = wrap(random(phase)*2110+t*(storm ? -48 : 13+i*3),2110)-210;
        const y = H*(layers[i]+.013*sin(phase+t*.32));
        const r = 290+random(phase+45)*350;
        plume(c,x,y,r,r*(fog ? .16 : .1),tone,fog ? .73 : storm ? .36 : .23,.035*sin(phase));
      }
    }
  }
  if (cl===11) {
    for (let i=0;i<(S.prefs.light ? 29 : 64);i++) {
      const [a,b,d] = seeds[i];
      const u = (b+t*(.036+.035*d))%1;
      c.save();
      c.translate(55+a*1550+28*sin(i+t*.58),H*(.96-u));
      c.globalAlpha *= min(1,u*10,(1-u)*7);
      const r = (.56+d*1.75)*(1-.49*u)*(tall ? 1.74 : 1.18);
      c.scale(r,r);
      c.rotate(.12*sin(i+t));
      mist(c,0,0,46,'#ff7123',.59,1.16);
      const silk = c.createLinearGradient(0,-13,0,10);
      silk.addColorStop(0,'#dd3216'); silk.addColorStop(.75,'#ffae38'); silk.addColorStop(1,'#fff7a4');
      c.fillStyle = silk;
      c.beginPath(); c.moveTo(-6,9); c.lineTo(-10,-10);
      c.quadraticCurveTo(0,-16,10,-10); c.lineTo(6,9); c.fill();
      dot(c,0,9,6,'#8b2d13',.32);
      dot(c,0,8,3,'#fffac6',1.32);
      c.restore();
    }
  }
  c.restore();
}

function skyLayer(c, S, t, cl) {
  c.save();
  if (S.mapTall) {
    c.beginPath();
    c.rect(565, 0, 545, 158);
    c.clip();
  } else c.clip(horizon);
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
    g.addColorStop(0, night ? (S.grand ? '#06143740' : '#0614379a') : cl === 5 ? '#151b394d' : '#b5dcff12');
    g.addColorStop(1, night ? (S.grand ? '#1323621c' : '#1323624b') : S.hour === 3 ? '#ff874b1c' : '#b8ddff00');
    c.fillStyle = g;
    c.fillRect(-1600, -1600, 4900, 4200);
  }
}
function lanterns(c, S, t) {
  c.save();
  c.clip(S.mapTall ? phoneLake : lake);
  for (let j = 0; j < (S.prefs.light ? 12 : 35); j++) {
    const [a, b, d, f] = seeds[j];
    const x = (S.mapTall ? 110 : 354) + wrap(a * 716 + t * (2 + d * 3), 716),
      y = (S.mapTall ? 911 : 454) + b * 215 + 0.95 * sin(1.9 * t + j);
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
    const x = (S.mapTall ? 80 + 764 * b : 155 + 1370 * b) + 24 * sin(t * 0.27 + i) + z * 53;
    const y = (S.mapTall ? 930 - 975 * z : 500 - 520 * z) - 102 * f;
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
export function shower(c, S, t, cl) {
  const rain = cl === 1 || cl === 5,
    snow = cl === 3,
    leaves = cl === 7;
  const count = rain ? (cl === 5 ? 585 : 350) : snow ? 288 : leaves ? 86 : 125;
  const gust = sin(t * 0.74) + 0.48 * sin(t * 1.29);
  const wind = cl === 5 ? -0.32 + gust * 0.056 : -0.13;
  const n = S.prefs.light ? floor(count * 0.56) : count;
  const portrait = S.grand && S.mapTall;
  for (let i = 0; i < n; i++) {
    const [a, b, d, f, j] = seeds[i],
      depth = 0.32 + 0.77 * d;
    const y = wrap(1040 * b + t * (rain ? 990 : snow ? 84 : 62) * depth, 1040) - 37;
    const rawX =
      wrap(1840 * a + (rain ? y * wind : t * (14 + 39 * d) + 44 * sin(t * 0.72 + i) + gust * 15 * d), 1840) - 74;
    const x = portrait ? 836 + (rawX-836)*.42 : rawX;
    if (rain) {
      c.strokeStyle = d > 0.77 ? '#d9efffa3' : '#cee5ff69';
      c.lineWidth = depth * 1.1;
      const dy = depth * (cl === 5 ? 30 : 22);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + wind * dy, y + dy);
      c.stroke();
    } else if (snow) {
      dot(c, x, y, 0.65 + 4.1 * d * d, f > 0.5 ? '#feffffe0' : '#dff4ffba');
      if (d > .94) {
        mist(c,x,y,10,'#ffffff',.45,1);
        c.save(); c.translate(x,y); c.rotate(i+t*.65); c.strokeStyle='#f5ffffdf'; c.lineWidth=1.4;
        c.beginPath();
        for (let arm=0;arm<6;arm++) {
          c.rotate(PI/3); c.moveTo(0,0); c.lineTo(8,0);
          c.moveTo(6,-2); c.lineTo(4,0); c.lineTo(6,2);
        }
        c.stroke(); c.restore();
      }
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
  if (!scene && !S.grand) skyLayer(c, S, t, cl);
  if (!scene && !S.realm && !S.grand) {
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
        cl === 2 ? 0.39 : cl === 5 ? 0.22 : hour === 4 ? 0.05 : 0.09,
      );
    }
  }
  if ([1, 3, 4, 5, 7].includes(cl)) shower(c, S, t, cl);
  if (cl === 11 && !scene && !S.grand) {
    c.save();
    if (S.mapTall) {
      c.translate(marginTall, 0);
      c.scale(unit, unit);
    }
    lanterns(c, S, t);
    c.restore();
  }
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
