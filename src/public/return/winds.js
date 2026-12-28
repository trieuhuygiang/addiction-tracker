import { interiors } from './interiors.js?v=21.0.0';
import { summitLife, lakeWeather } from './summit-life.js?v=24.0.0';
import { celestial } from './celestial.js?v=16.0.0';
import { caravan } from './caravan.js?v=16.0.0';
import { craft } from './craft.js?v=20.0.0';
import { discharge, tempest, plume } from './ether.js?v=16.0.0';
import { converge, flight } from './blades.js?v=16.0.0';
import { kiln, forge } from './furnace.js?v=21.0.0';
import { portents } from './portents.js?v=16.0.0';
import { drawGarden } from './garden.js?v=16.0.0';
import { scenery, atmosphere, branches, mountainSky } from './panorama.js?v=24.0.0';
import { stir } from './stir.js?v=16.0.0';
import { gatehouse, behindGate, throughArch, seatPoint } from './gate.js?v=16.0.0';
import { aura } from './aura.js?v=24.0.0';
import { through } from './vista.js?v=16.0.0';
import { relief, reliefKey } from './relief.js?v=20.0.0';
import { behavior, journey } from './life.js?v=16.0.0';
import { tallXY, unit, marginTall, clamp, lights } from './places.js?v=21.0.0';
import { mist, dot, spirit, hues, texture } from './spirit.js?v=16.0.0';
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
    c.globalAlpha = sin(u * PI) * 0.16;
    const a = rnd(j) * w,
      b = r * r * h;
    line(c, [a, b, a + 2, b + h * 0.07], reverse ? '#acebff' : '#e4fbff', 1.6);
  }
  mist(c, w * 0.5, h, w * 1.45, '#e4f0f2', 0.09 + 0.018 * cos(t * 3));
  c.restore();
}
// A soft irregular edge in every direction. No rectangular fog strips.
function cloud(c, x, y, w, o) {
  plume(c, x, y, w * 0.49, w * 0.066, '#c4dae2', o * 0.59, -0.028);
  plume(c, x + w * 0.08, y - w * 0.019, w * 0.29, w * 0.07, '#f1eecc', o * 0.19, 0.073);
}
// Small silhouettes with a sash, sleeves and a trailing robe. Walkers stay on the bridge.

const bridge = [
  [833, 594],
  [814, 581],
  [792, 568],
  [770, 557],
  [750, 547],
  [742, 535],
  [743, 524],
  [751, 511],
  [769, 501],
  [792, 494],
  [824, 488],
  [863, 480],
  [905, 471],
  [928, 461],
  [923, 450],
  [902, 442],
  [872, 435],
  [846, 428],
  [845, 415],
];
const phoneBridge = [
  [480, 1136],
  [481, 1117],
  [464, 1069],
  [414, 1041],
  [388, 1018],
  [375, 991],
  [390, 969],
  [445, 947],
  [504, 927],
  [551, 907],
  [560, 874],
  [532, 842],
  [471, 811],
  [461, 785],
];
function procession(c, t, path, n, s0, s1, duration) {
  c.save();
  for (let j = 0; j < n; j++) {
    const phase = (0.14 + j / n + t / duration) % 1,
      u = j % 2 ? 1 - phase : phase,
      v = u * (path.length - 1);
    const i = min(Math.floor(v), path.length - 2),
      [x, y] = path[i],
      [a, b] = path[i + 1];
    c.globalAlpha = min(1, u * 13, (1 - u) * 13);
    rider(c, x + (a - x) * (v - i) + (j % 2 ? 4 : -4), y + (b - y) * (v - i), s0 + (s1 - s0) * u, 6 + j, t);
  }
  c.restore();
}
function rider(c, x, y, s, k, t) {
  const flying = k < 6,
    step = sin(t * 6.7 + k),
    hem = flying ? -7 + 1.6 * sin(4 * t + k) : 0;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (flying) {
    const tail = c.createLinearGradient(-90, 0, 21, 0);
    tail.addColorStop(0, '#8efcff00');
    tail.addColorStop(1, '#aaffffda');
    line(c, [-90, 1, 21, 0], tail, 1.75);
    line(c, [-12, 0, 21, 0], '#fffac4', 1.55);
    mist(c, -23, 0, 46, '#7ffaff', 0.45, 0.04);
  } else {
    dot(c, 0, 0, 6, '#301e3a64', 0.32);
    c.translate(0, -abs(step) * 0.85);
    line(c, [-1.6, step, 0, -6, 1.6, -step], '#493545', 1.7);
  }
  c.fillStyle = k % 2 ? '#294865' : '#eae9d4';
  c.strokeStyle = k % 2 ? '#dbb475' : '#72523d';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(-1, -14);
  c.quadraticCurveTo(-5, -14, -6, -7);
  c.lineTo(-3, -8);
  c.quadraticCurveTo(-4, -4, -5 + hem, -1.6);
  c.quadraticCurveTo(hem, -3, 5, -1.6);
  c.lineTo(3, -9);
  c.lineTo(6, -7);
  c.quadraticCurveTo(6, -14, 2, -14);
  c.closePath();
  c.fill();
  c.stroke();
  dot(c, 0, -16, 2.6, '#241c2d', 1.18);
  dot(c, -0.5, -19, 1.36, '#2a2237');
  line(c, [-0.7, -15, -2, -11, hem * 1.7 + step, -7], '#302638', 1.72);
  line(c, [-3, -9, 3, -9], '#b45238', 1.16);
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
// Through the near parapet, the boat passes the far arch and vanishes behind stonework.
const bridgeWater = new Path2D('M845 498 L1168 486 1243 521 1171 621 1085 611 881 577 1013 533 926 516Z');
function crossing(c, S, t) {
  const img = S.prefs.ferry !== false && texture('barge');
  if (!img) return;
  const phase = (t - S.entryTime) * 0.23 + 1.32;
  const x = 1212 + 256 * cos(phase),
    y = 571 + 10 * cos(phase) + sin(2 * t),
    w = 89,
    h = (w * img.naturalHeight) / img.naturalWidth;
  c.save();
  c.clip(bridgeWater);
  const partial = new Path2D('M876 461 L1100 474 1101 559 977 600 846 563Z');
  const channel = new Path2D();
  channel.rect(0, 0, 1672, 941);
  channel.addPath(partial);
  c.clip(channel, 'evenodd');
  c.translate(x, y);
  c.scale(sin(phase) > 0 ? 1 : -1, 1);
  c.drawImage(img, -w / 2, -h, w, h);
  c.scale(1, -0.55);
  c.globalAlpha = 0.27;
  c.drawImage(img, -w / 2, -h, w, h);
  c.restore();
}
function world(c, S, t) {
  const { prefs: p, hour, scene: id } = S;
  if (id === 0) {
    c.save();
    const tall = S.mapTall;
    if (tall) {
      c.translate(marginTall, 0);
      c.scale(unit, unit);
    }
    behindGate(c, tall, () => {
      scenery(c, S, t);
      if (p.pilgrims !== false)
        procession(c, t, tall ? phoneBridge : bridge, S.grand ? 8 : 5, tall ? 1.25 : 0.85, 0.46, 55);
    });
    if (p.pilgrims !== false) {
      procession(
        c,
        t + 12.7,
        tall
          ? [
              [471, 590],
              [471, 486],
            ]
          : [
              [837, 259],
              [837, 176],
            ],
        2,
        0.41,
        0.28,
        22,
      );
      if (!S.grand)
        procession(
          c,
          t + 6,
          throughArch.map((q) => seatPoint(q, tall)),
          3,
          1.28,
          0.8,
          26,
        );
      procession(
        c,
        t,
        tall
          ? [
              [471, 787],
              [471, 696],
            ]
          : [
              [837, 413],
              [837, 340],
            ],
        2,
        0.52,
        0.39,
        21,
      );
      procession(
        c,
        t,
        tall
          ? [
              [350, 911],
              [226, 946],
              [157, 955],
            ]
          : [
              [425, 498],
              [304, 518],
              [184, 532],
            ],
        3,
        0.53,
        0.61,
        46,
      );
      if (!S.grand)
        procession(
          c,
          t,
          tall
            ? [
                [384, 1436],
                [460, 1442],
                [528, 1432],
              ]
            : [
                [720, 878],
                [826, 886],
                [948, 878],
              ],
          2,
          1.06,
          1.12,
          29,
        );
    }
    stir(c, S, t);
    if (!S.grand) gatehouse(c, S, t);
    flame(c, tall ? 158 : 197, tall ? 931 : 507, t, '#fa8228', 0.24);
    flame(c, tall ? 156 : 197, tall ? 928 : 501, t, '#ffa735', 0.22);
    c.restore();
    const r = (t + 1) % 59;
    if (p.swords !== false && r < 28 && S.climate !== 5 && !S.grand)
      for (let j = 0; j < 3; j++)
        rider(c, (r / 28) * 2180 - 141 - j * 54, 321 + 82 * sin(r * 0.23) + j * 14, 0.73 + j * 0.07, j, t);
  }

  if (id === 20) crossing(c, S, t);
  if (id === 2 && p.pilgrims !== false) {
    procession(
      c,
      t,
      [
        [832, 758],
        [834, 627],
        [837, 488],
        [839, 373],
      ],
      2,
      1.53,
      0.78,
      33,
    );
    procession(
      c,
      t + 8,
      [
        [270, 542],
        [306, 524],
        [372, 493],
        [452, 489],
      ],
      2,
      0.91,
      0.72,
      28,
    );
  }
  if (id === 16 && !S.narrow) {
    water(c, 116, 104, 82, 416, t);

    for (let i = 0; i < 10; i++) glow(c, 877 + 24 * i, 450 - 5 * i, 8, '#ffb843', 0.67 + 0.16 * sin(t * 2 + i));
  }
  const valleyMist = {
    3: [648, 542],
    6: [880, 563],
    7: [889, 380],
    14: [954, 571],
    15: [711, 698],
    17: [1089, 577],
    19: [956, 489],
  }[id];
  if (valleyMist && !S.realm) cloud(c, valleyMist[0] + 95 * sin(t * 0.11), valleyMist[1], 492, 0.14);
  if (![5, 8, 10, 12, 13, 15, 17, 18, 22].includes(id) && !S.grand) {
    let col = ['', '#f0b16c', '#7adaff', '#f88245', '#082354'][hour];
    c.fillStyle = col;
    c.globalAlpha = hour === 4 ? (id === 16 || !id ? 0.07 : 0.39) : [0, 0.09, 0.02, 0.16][hour];
    if (id === 0) {
      // Preserve contrast in the panorama. Limit the dawn/dusk wash to the horizon.
      const sky = c.createLinearGradient(0, 0, 0, 640);
      sky.addColorStop(0, col);
      sky.addColorStop(1, col + '00');
      c.fillStyle = sky;
      c.globalAlpha *= hour === 1 ? 1.6 : 0.63;
    }
    c.fillRect(0, 0, 1672, 941);
    c.globalAlpha = 1;
  }
  if ([1, 2, 17, 0, 18].includes(id) && !(S.grand && S.mapTall)) {
    const [x, y] = {
      1: [1311, 262],
      0: S.mapTall ? tallXY(833, 747) : [1539, 348],
      2: [1353, 411],
      17: [122, 427],
      18: [1191, 603],
    }[id];
    glow(c, x, y, 39 + sin(t * 3) * 4, lights[p.lamp]);
    dot(c, x, y, 2.4, lights[p.lamp], 1.36);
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
    const image = texture('/sect/paintings/' + (p.scroll >= 31 ? 'spirit-' + p.scroll : p.scroll) + '.webp');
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
    for (let i = 0; i < 4; i++) lotus(c, 1023 + 14 * sin(i * 4) + sin(t + i), 428 + sin(i * 13) * 22, 15, p.vase - 1);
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
// Guardians on duty pass outside the room when the relief layer is not available.
function beyond(c, S, t) {
  if (S.realm || S.isPreview || S.prefs.door || S.species < 0) return;
  // Plate pixels to world units. The upright room is 863 pixels wide and starts at x = 613.
  const k = S.narrow ? 446 / 863 : 1,
    left = S.narrow ? 613 : 0;
  const view = new Path2D(
    S.narrow
      ? 'M130 330L400 300 520 230 600 330 600 540 720 600 700 830 610 1070 130 1070Z'
      : 'M300 268L452 250 440 110 330 60 480 14H1010L1200 84V520H300Z',
  );
  c.save();
  c.translate(left, 0);
  c.scale(k, k);
  S.vista = through(c, S, relief[reliefKey(S)], S.narrow ? 863 : 1672, t, view).map((q) => ({
    slot: q.slot,
    species: q.species,
    x: left + q.x * k,
    y: q.y * k,
    r: q.d * k * 0.46,
  }));
  c.restore();
}
function home(c, S, t) {
  beyond(c, S, t);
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
    const img = texture('/sect/paintings/' + (p.scroll >= 31 ? 'spirit-' + p.scroll : p.scroll) + '.webp');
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
// Four separate poses, clocks and hit boxes in painting coordinates. Their
// anchors move with the art, so panning never pulls a creature off its cloud.
function guardians(c, S, t) {
  const group = S.scene === 0 || S.scene === 6;
  const team =
    group && S.species >= 0 && S.fx !== 'voyage' ? [[S.species, S.form], ...(S.retinue || [])] : [[S.species, S.form]];
  const animals = [],
    prior = S.animal?.slot ?? 0;
  S.pack ??= [];
  for (let j = 0; j < team.length; j++) {
    const [i, f] = team[j],
      part = (S.pack[j] ??= {});
    const fx = S.fx === 'pet' && j !== (S.petIndex ?? 0) ? '' : S.fx;
    const frame = {
      ...S,
      slot: j,
      count: team.length,
      species: i,
      form: f,
      actor: part.actor,
      entered: part.entered,
      look: prior === j ? S.look : null,
      fx,
      animal: null,
    };
    animal(c, frame, t);
    part.actor = frame.actor;
    part.entered = frame.entered;
    if (frame.animal) animals.push(frame.animal);
  }
  S.animals = animals;
  S.animal = animals.find((p) => p.slot === prior) || animals[0] || null;
}
function anchor(S, move, ratio, time) {
  const { slot: j, count: n, form: f, scene } = S;
  const scale = S.k / S.zoom,
    span = S.isPreview ? 1672 : min(1672, innerWidth / scale),
    depth = S.isPreview ? 941 : min(941, innerHeight / scale);
  const close = scene === 6,
    portrait = span < 780;
  const side = j % 2 ? -1 : 1;
  const pair = n === 2,
    last = n === 3 && j === 2;
  const top = S.guardTop || 88;
  const wave = sin(time * 0.61 + j * 2.1),
    float = sin(time * 0.84 + 1.4 * j);
  const r = clamp(ratio, 0.54, 1);
  let x, y, d, spread, lift;
  if (close) {
    const row = pair ? 0 : j > 1 ? 1 : -1;
    const origin = clamp(620 - depth * 0.5, 0, 941 - depth);
    y = origin + depth * (0.466 + row * (portrait ? 0.184 : 0.177));
    x = 844 + (last ? 0 : side * span * (portrait ? 0.238 : pair ? 0.233 : 0.212));
    const maxSide = min(span * (last ? 0.61 : portrait ? 0.41 : 0.37), (depth * (pair ? 0.525 : 0.329)) / r);
    d = min(maxSide, [224, 387, 504][f] * (pair ? 1 : 0.88));
    spread = last ? span * 0.25 : min(span * (portrait ? 0.092 : 0.156), (span / 2 - d) * 0.76);
    lift = depth * (pair ? 0.31 : 0.18);
  } else {
    // Assign habitats by movement and depth. Leave the main bridge and stairs clear.
    // The first pair share the mountain skyline. Different species use different heights.
    const row = j > 1;
    const speciesShift = sin(S.species * 4.25) * 0.028;
    const offset = move.air ? 0.243 : 0.296;
    x = 836 + side * span * ((row ? (S.mapTall ? 0.303 : 0.27) : offset) + speciesShift);
    y = row ? (S.mapTall ? 569 : move.air ? 526 : 584) : max(S.mapTall ? 136 : move.air ? 149 : 244, top + 53);
    y += (j % 2 ? (row ? 24 : -25) : 0) + (move.air ? -24 : 0) + speciesShift * 516;
    d = min(span * (portrait ? 0.265 : 0.18), [122, 183, 229][f]);
    spread = span * (portrait ? 0.043 : move.air ? 0.11 : 0.045);
    lift = portrait ? 39 : 65;
  }
  const dir = x < 836 ? -1 : 1;
  const patrol = move.air ? 0.25 * wave : 0.07 * wave;
  x += dir * spread * (move.x + patrol);
  y += lift * (move.y + 0.057 * float);
  d *= clamp(move.zoom + 0.04 * float, 0.89, 1.096);
  if (S.grand && !close) {
    // From afar the guardians rule the sky around the ninth heaven, at the scale of a palace.
    const u = clamp((S.zoom / S.floor - 1.12) / 0.75, 0, 1),
      q = S.mapTall ? 1 : 1 - u * u * (3 - 2 * u);
    if (q > 0) {
      const tall = S.mapTall,
        reach = [0.66, 0.86, 1][f];
      const seat = (
        tall
          ? [
              [836, 560, 214, 340],
              [836, -60, 250, 350],
              [836, -500, 240, 350],
              [836, -930, 230, 350],
            ]
          : [
              [1345, -290, 420],
              [330, -270, 390],
              [1500, 960, 330],
              [90, 980, 330],
            ]
      )[j % 4];
      const way = journey(j, time, S.calm),
        heading = seat[0] < 836 === !way.turned ? 1 : -1,
        room = seat[3] || (tall ? 110 : 420);
      const big = seat[2] * reach * (0.94 + 0.12 * way.rise);
      const X = seat[0] + heading * room * way.along,
        Y = seat[1] - (tall ? 40 : 60) * way.rise + (tall ? 20 : 34) * move.y;
      move.veil = way.veil * q;
      move.shown = 1 + (way.alpha - 1) * q;
      return {
        x: x + (X - x) * q,
        y: y + (Y - y) * q,
        d: d + (big - d) * q,
        dir: q > 0.5 ? -heading : dir,
        feet: y + (Y - y) * q + (d + (big - d) * q) * ratio * 0.426,
      };
    }
  }
  const half = d * 0.525;
  x = clamp(x, 836 - span * 0.5 + half + 3, 836 + span * 0.5 - half - 3);
  if (!close) y = max(top + half * r + 9, y);
  return { x, y, d, dir, feet: y - move.y * lift + d * ratio * 0.426 };
}

// The air a running body cuts through: long streaks behind it, torn cloud in front.
function rush(c, x, y, d, dir, t, move, slot, near) {
  const n = near ? 5 : 12,
    pace = near ? 1.05 : 0.62;
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let k = 0; k < n; k++) {
    const seed = rnd(k * 7 + slot * 31 + (near ? 90 : 3)),
      u = (t * pace * (0.7 + 0.6 * seed) + rnd(k * 3 + 11)) % 1;
    const X = x + dir * d * (-0.95 + 1.9 * u),
      Y = y + d * (near ? 0.34 + 0.2 * seed : -0.46 + 0.98 * rnd(k * 5 + slot)),
      a = sin(PI * u) * (0.35 + 0.65 * move.pass);
    if (near || k % 3 === 0) {
      mist(c, X, Y, d * (0.1 + 0.13 * seed), near ? '#eef4fb' : '#cfe0ee', a * (near ? 0.2 : 0.17), 0.3);
    } else {
      const l = d * (0.12 + 0.24 * seed),
        g = c.createLinearGradient(X - l, 0, X + l, 0);
      g.addColorStop(0, '#e6f3ff00');
      g.addColorStop(0.5, '#f2f8ff');
      g.addColorStop(1, '#e6f3ff00');
      c.globalAlpha = a * 0.3;
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(X, Y, l, d * 0.0035, 0, 0, tau);
      c.fill();
      c.globalAlpha = 1;
    }
  }
  c.restore();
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
  const time = S.calm ? 0 : max(0, t - S.entered) + S.slot * 2.37;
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
  let feet = 0,
    dir = 1;
  if (S.fx === 'voyage') {
    x = 1550 - 1390 * S.u;
    y = 347 - 126 * sin(PI * S.u);
    d = 121 + 330 * sin(PI * S.u);
  } else if (id === 0 || S.count > 1) {
    ({ x, y, d, feet, dir } = anchor(S, move, ratio, time));
  } else if (hero) {
    // Scale to the unzoomed view. Zooming or panning keeps the animal in the scene.
    const span = innerWidth / scale,
      depth = innerHeight / scale;
    d = min(d * move.zoom, span * 0.73, (depth * 0.635) / max(ratio, 0.82));
    const distance = min(air ? 590 : 475, max(0, span - d * 1.16) * 0.78);
    const room = max(0, (span - d * 1.115) / 2);
    x = 836 + clamp(distance * move.x, -room, room);
    if (id === 15) {
      d *= 0.76;
      x = 648 + clamp(distance * move.x, -200, 148);
    }
    const ceiling = clamp(620 - depth * 0.5, 0, max(0, 941 - depth));
    const center = ceiling + depth * 0.466;
    const floor = min(941, ceiling + depth);
    const clearance = d * (ratio * 0.5 + 0.056);
    const baseline = clamp(center, ceiling + clearance + 44, floor - clearance - 44);
    y = clamp(baseline + move.y * min(340, depth * 0.37), ceiling + clearance + 8, floor - clearance - 8);
    feet = baseline + d * ratio * 0.45;
  }
  // Crop in world space. A hidden creature should never intercept a tap.
  if (!S.isPreview && !id && S.zoom > 1.4) {
    const sx = S.x + x * S.k,
      sy = S.y + y * S.k,
      radius = d * S.k * 0.82;
    if (sx + radius < 0 || sy + radius < 0 || sx - radius > innerWidth || sy - radius > innerHeight) {
      S.animal = null;
      return;
    }
  }
  const tint = hues[i];
  c.save();
  if (!hero) mist(c, x + 54, y + d * 0.57, d * 0.72, '#0d1b36', 0.26, 0.17);
  if (!air) {
    cloud(c, x + sin(t * 0.64) * d * 0.065, feet, d * 1.34, 0.44);
    mist(c, x, feet, d * (0.38 - 0.12 * move.leap), '#31506e', 0.2 - 0.14 * move.leap, 0.13);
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
      ellipse(c, px, py, r, r * (0.22 + 0.37 * abs(cos(spin))), spin, i === 8 ? '#ffe0ad' : '#fff5cc');
    }
    c.restore();
  }
  if (react > 0.1) {
    if ((i === 1 || i === 9) && !S.calm && !S.prefs.quiet)
      discharge(c, x + d * 0.47, y - d * 0.38, x + d * 0.36, y + d * 0.31, Math.floor(t * 3), react * 0.68, 1, true);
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
  if (id === 6 && !S.calm && !S.prefs.light) rush(c, x, y, d, dir, time, move, S.slot, false);
  if (move.air && !S.calm && !S.prefs.light) {
    const q = move.pass;
    for (let n = 0; n < 7; n++) {
      const z = (0.28 * t + n / 7) % 1;
      mist(
        c,
        x + dir * d * (0.28 + 0.48 * z),
        y + d * (0.09 + 0.09 * sin(4 * z + n + time * 0.65)),
        d * (0.042 + 0.087 * z),
        tint,
        0.11 * q * sin(PI * z),
        0.24,
      );
    }
  }
  const far = S.distantLite && id === 0 && S.count > 1 && S.zoom < 1.6 && !react;
  spirit(c, i, f, x, y, d, time, react, dir, look, S.prefs.light || far, move);
  if (id === 6 && !S.calm && !S.prefs.light) rush(c, x, y, d, dir, time, move, S.slot, true);
  c.restore();
  // Inside a bank of cloud there is nothing to touch.
  if (move.shown < 0.35) {
    S.animal = null;
    return;
  }
  S.animal = { x, y, d, dir, slot: S.slot, species: i, w: d * min(1, 1 / ratio), h: max(0.49, ratio) * d };
}
function climate(c, S, t) {
  const { prefs: p, scene: id } = S;
  const cl = S.climate;
  if ([5, 7, 13, 18].includes(id)) return;
  c.save();
  if ([16, 1, 9, 4, 11, 19, 12, 8, 13].includes(id)) {
    if (id === 16 && p.door) {
      c.restore();
      return;
    }
    c.beginPath();
    if (id === 16 && S.narrow) c.rect(650, 122, 325, 425);
    else if (id === 16) c.rect(225, 26, 994, 497);
    else if (id === 1) {
      // The opening of the gate, without the bell that hangs in front of it.
      [
        548, 126, 1250, 126, 1300, 168, 1374, 172, 1374, 742, 308, 742, 308, 522, 420, 526, 560, 516, 540, 420, 530,
        240, 512, 168,
      ].forEach((x, i, list) => i % 2 || c.lineTo(x, list[i + 1]));
      c.closePath();
    } else if (id === 9) {
      c.rect(356, 150, 971, 516);
      c.rect(0, 161, 260, 351);
      c.rect(1430, 145, 239, 403);
    } else if (id === 8) c.rect(916, 147, 449, 267);
    else if (id === 11) c.ellipse(719, 462, 226, 222, 0, 0, Math.PI * 2);
    else if (id === 12) {
      c.moveTo(776, 0);
      c.lineTo(1672, 0);
      c.lineTo(1672, 941);
      c.lineTo(953, 941);
      c.lineTo(779, 510);
      c.closePath();
    } else if (id === 19) c.rect(109, 0, 1272, 596);
    else if (id === 4) c.ellipse(1271, 351, 323, 320, 0, 0, tau);
    else c.rect(543, 0, 1129, 724);
    c.clip();
  }

  if (S.front && !S.calm && !p.light && t - S.front.at < 2) {
    const progress = clamp((t - S.front.at) / 2, 0, 1);
    c.globalAlpha = 1 - progress;
    atmosphere(c, S, t, S.front.from, cloud);
    c.globalAlpha = progress;
  } else S.front = null;
  atmosphere(c, S, t, cl, cloud);
  c.restore();
}
function features(c, S, t) {
  const { scene: id, fx, u } = S;
  if (id === 16) home(c, S, t);
  craft(c, S, t);
  if (id === 11 && S.picture) {
    const a = texture('/sect/paintings/' + (S.picture >= 31 ? 'spirit-' + S.picture : S.picture) + '.webp');
    if (a) {
      c.fillStyle = '#bd9058';
      c.fillRect(1301, 130, 300, 560);
      const w = Math.min(a.naturalWidth, (a.naturalHeight * 284) / 544);
      const h = (w * 544) / 284;
      c.drawImage(a, (a.naturalWidth - w) * 0.5, (a.naturalHeight - h) * 0.5, w, h, 1309, 138, 284, 544);
    }
  }
  if (id === 4) kiln(c, S, t);
  if (id === 8) {
    forge(c, S, t);
    flight(c, S, t);
  }
  if (fx === 'storm' && id === 15) tempest(c, S, t);
  if (fx === 'vision1') converge(c, S, t);
  portents(c, S, t);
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
        id === 16 ? (S.narrow ? 835 : 801) : id === 9 ? 380 : 1276,
        id === 16 ? (S.narrow ? 666 : 692) : id === 9 ? 622 : 751,
        5 + 48 * ((u * 3 + j * 0.33) % 1),
        v,
      );
  if (fx === 'bell' && u >= 0.185) {
    {
      const z = (u - 0.185) * 3,
        [x, y] = [430, 470];
      mist(c, x, y, 107, '#ffd479', max(0, 0.38 - z * 0.34), 1);
      ripple(c, x, y, 34 + z * 113, max(0, 0.28 - z / 4));
    }
    for (let k = 0; k < 12; k++) bird(c, 655 + 51 * k + 155 * u, 422 - u * (150 + 184 * rnd(k)), 6 + 4 * rnd(k), t + k);
  }
  if (fx === 'summon')
    for (const a of S.animals || []) {
      mist(c, a.x, a.y, a.d * 0.8, hues[a.species], 0.18 * v, 0.64);
      if (!S.calm) ripple(c, a.x, a.y + a.h * 0.4, a.d * (0.33 + 0.52 * u), 0.35 * v);
    }
}
export function render(canvas, S, t) {
  const c = canvas.getContext('2d');
  c.resetTransform();
  c.clearRect(0, 0, canvas.width, canvas.height);
  if (S.isPreview) c.scale(canvas.width / 1672, canvas.height / 941);
  else c.scale(canvas.width / innerWidth, canvas.height / innerHeight);
  c.translate(S.x, S.y);
  c.scale(S.kx ?? S.k, S.k);
  const time = S.calm ? 1 : t;
  if (!S.grand) {
    aura(c, S, time);
    world(c, S, time);
    interiors(c, S, time, { flame, ripple });
  }
  if (S.scene === 0) drawGarden(c, S, time);
  // The outer sky has its own traffic. Close to the lake the old, smaller life remains.
  if (S.grand) {
    summitLife(c, S, time, { flame, cloud, procession, ripple });
  }
  if (S.grand) caravan(c, S, time, rider, 1 - clamp((S.zoom / S.floor - 1.5) / 0.9, 0, 1) * 0.75);
  c.save();
  if (S.scene === 15 && S.fx === 'storm') c.globalAlpha *= Math.min(1, S.u * 6, (1 - S.u) * 6);
  guardians(c, S, time);
  c.restore();
  if (S.scene === 22) celestial(c, S, time);
  features(c, S, time);
  if (S.grand) {
    // Rain, snow and petals fall in front of the visitor, not only over the lake.
    const b = max(innerWidth / 1672, innerHeight / 941),
      r = canvas.width / innerWidth;
    c.save();
    c.setTransform(b * r, 0, 0, b * r, (innerWidth / 2 - 836 * b) * r, (innerHeight / 2 - 470 * b) * r);
    climate(c, S, time);
    c.restore();
  } else climate(c, S, time);
  if (!S.scene && !S.grand) branches(c, S, time);
  if (S.hover && !S.hidden) mist(c, S.hover[0], S.hover[1], 84, '#ffd16b', 0.26, 0.8);
}

export function forecast(canvas, art, S, t) {
  const c = canvas.getContext('2d');
  c.save();
  c.scale(canvas.width / 1672, canvas.height / 941);
  c.drawImage(art, 0, 0, 1672, 941);
  const box = { x:0, y:0, w:1672, h:941 };
  mountainSky(c,S,t,box);
  lakeWeather(c,S,t,box);
  atmosphere(c,S,t,S.climate,cloud);
  c.restore();
}
