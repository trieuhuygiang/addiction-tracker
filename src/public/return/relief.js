// Survey of the mist. Distances share the scale of each relief map, 0 at the horizon
// and 1 at the viewer. A bank with depth .3 lies in front of anything below .3.
// bank  [ height on the painting, thickness, depth, density, grain, drift, mass, clear centre ]
// plume [ x, y, rise, strength, width ]
// sun   [ x, y, strength, reach ]
const none = [0, 1, 0, 0, 1, 0, 1, 0];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
// Colours of the light, then the survey of each place.
export const relief = {
  map: {
    banks: [
      [132, 74, 0.155, 0.9, 1.15, 0.011, 1.0, 0],
      [272, 104, 0.29, 0.9, 1.0, 0.014, 1.15, 0.6],
      [446, 70, 0.48, 0.74, 0.95, 0.017, 1.3, 0.35],
      [770, 170, 0.9, 0.7, 0.7, 0.022, 1.0, 1],
    ],
    plumes: [
      [145, 431, 150, 0.9, 9],
      [260, 424, 158, 0.9, 9],
      [1500, 296, 88, 0.42, 5],
      [752, 356, 74, 0.4, 3.4],
      [916, 356, 74, 0.4, 3.4],
      [330, 276, 84, 0.34, 4.5],
    ],
    visitor: { from: 230, to: 1480, y: 100, width: 265, offset: 58 },
    ring: [836, 176, 330, 1],
    pivot: 0.4,
    depth: 9,
  },
  'tall-map': {
    banks: [
      [232, 118, 0.15, 0.95, 1.15, 0.011, 1.5, 0],
      [470, 150, 0.24, 0.85, 1.0, 0.013, 1.6, 0.6],
      [812, 78, 0.46, 0.62, 0.95, 0.016, 1.7, 0.3],
      [1420, 220, 0.9, 0.55, 0.72, 0.02, 1.4, 1],
    ],
    plumes: [
      [91, 846, 170, 0.9, 9],
      [170, 834, 176, 0.9, 9],
      [828, 690, 100, 0.42, 5],
      [411, 690, 80, 0.4, 3.4],
      [530, 690, 80, 0.4, 3.4],
    ],
    visitor: { from: 40, to: 900, y: 190, width: 330, offset: 58 },
    ring: [470, 330, 330, 1],
    pivot: 0.4,
    depth: 9,
  },
  1: {
    // Sơn Môn. The mist stays outside the gate and slips over the threshold.
    banks: [
      [352, 42, 0.13, 0.85, 1.9, 0.014, 1.7, 0],
      [446, 48, 0.19, 0.62, 1.8, 0.016, 1.7, 0.4],
      [556, 34, 0.32, 0.62, 1.7, 0.018, 1.8, 0.3],
      [880, 88, 1.2, 0.42, 0.75, 0.02, 1.0, 0.7],
    ],
    plumes: [[574, 520, 60, 0.7, 4]],
    pivot: 0.55,
    depth: 10,
  },
  2: {
    banks: [
      [132, 84, 0.2, 1, 1.05, 0.011, 1.0, 0],
      [330, 78, 0.5, 0.5, 1.0, 0.014, 1.2, 1],
      [560, 90, 0.66, 0.5, 0.9, 0.017, 1.2, 1],
      [846, 104, 1.2, 0.5, 0.65, 0.022, 1.0, 0.8],
    ],
    plumes: [
      [131, 640, 150, 0.6, 6],
      [1530, 640, 150, 0.6, 6],
    ],
    sun: [120, 10, 0.6, 700],
    ring: [837, 214, 420, 1],
    visitor: { from: 60, to: 1610, y: 92, width: 340, offset: 40 },
    pivot: 0.6,
    depth: 10,
  },
  3: {
    tone: 'dawn',
    mood: { amount: 1, cast: 0, ring: 0.3 },
    banks: [
      [540, 66, 0.52, 0.8, 0.85, 0.01, 1.0, 0],
      [668, 96, 0.55, 0.95, 0.75, 0.016, 1.0, 0],
      [842, 130, 0.6, 1, 0.6, 0.024, 0.9, 0],
      [910, 90, 1.2, 0.5, 0.55, 0.03, 0.8, 0.5],
    ],
    plumes: [[226, 330, 120, 0.4, 5]],
    sun: [1272, 441, 0.5, 640, 0.3],
    visitor: { from: 700, to: 1700, y: 300, width: 420, offset: 58, depth: 0.32 },
    ring: [1272, 441, 250, 1, 0.3],
    pivot: 0.5,
    depth: 13,
  },
  4: {
    tone: 'room',
    mood: { lit: rgb('#fff0d2'), ray: 1.1 },
    banks: [
      [352, 60, 0.17, 0.75, 1.2, 0.012, 1.2, 0],
      [500, 82, 0.26, 0.95, 1.1, 0.016, 1.2, 0],
      [700, 90, 0.62, 0.3, 0.9, 0.014, 1.2, 0],
      [905, 100, 1.2, 0.42, 0.65, 0.016, 1.0, 0.3],
    ],
    plumes: [
      [470, 408, 400, 1, 12],
      [445, 412, 330, 0.7, 7],
      [497, 412, 300, 0.7, 7],
    ],
    sun: [1352, 252, 0.6, 620, 0.2],
    pivot: 0.6,
    depth: 11,
  },
  5: {
    tone: 'room',
    mood: { amount: 0.8 },
    banks: [
      [250, 100, 0.3, 0.32, 0.8, 0.008, 1.0, 0],
      [560, 90, 0.45, 0.42, 0.85, 0.011, 1.0, 0],
      none,
      [900, 90, 1.2, 0.42, 0.65, 0.015, 1.0, 0.4],
    ],
    plumes: [
      [494, 672, 300, 0.9, 6],
      [1262, 690, 130, 0.55, 5],
    ],
    sun: [812, 90, 0.75, 620, 1.5],
    pivot: 0.6,
    depth: 11,
  },
  6: {
    mood: { amount: 1, cast: 0, ring: 0.36, ringTone: rgb('#cfe7ff'), beam: rgb('#e6f2ff') },
    banks: [
      [430, 90, 0.3, 0.8, 0.85, 0.01, 1.0, 0],
      [560, 84, 0.42, 1, 0.75, 0.016, 1.0, 0],
      [650, 50, 0.56, 0.75, 0.75, 0.02, 1.1, 0],
      [872, 100, 1.2, 0.62, 0.6, 0.024, 0.9, 0.5],
    ],
    plumes: [
      [122, 372, 160, 0.4, 6],
      [1560, 372, 160, 0.4, 6],
    ],
    sun: [700, -30, 0.35, 700, 0.3],
    ring: [838, 330, 270, 1, 0.34],
    pivot: 0.55,
    depth: 12,
  },
  7: {
    tone: 'dawn',
    mood: { shade: rgb('#b0a3b8'), lit: rgb('#fff6ea'), amount: 1, ring: 0, cast: 0.14 },
    banks: [
      [196, 62, 0.14, 0.95, 1.1, 0.011, 1.0, 0],
      [330, 60, 0.32, 0.6, 1.0, 0.014, 1.2, 0],
      [650, 78, 0.62, 0.45, 0.9, 0.017, 1.2, 0.2],
      [842, 92, 0.82, 0.6, 0.75, 0.02, 1.1, 0],
    ],
    sun: [360, 62, 0.95, 720],
    pivot: 0.55,
    depth: 11,
  },
  8: {
    mood: { shade: rgb('#5d7386'), lit: rgb('#e9f1f6'), amount: 0.95, ray: 0.9, lamp: 0.35, cast: 0 },
    banks: [
      [250, 62, 0.16, 0.9, 1.1, 0.012, 1.2, 0],
      [350, 42, 0.24, 0.8, 1.1, 0.016, 1.2, 0],
      [560, 60, 0.7, 0.4, 0.9, 0.017, 1.2, 0],
      [872, 90, 1.2, 0.5, 0.65, 0.022, 1.0, 0.2],
    ],
    plumes: [
      [760, 575, 210, 0.75, 17],
      [905, 600, 230, 0.8, 19],
      [1050, 625, 200, 0.7, 17],
      [250, 300, 290, 0.45, 20],
    ],
    sun: [1400, 90, 0.5, 700],
    pivot: 0.6,
    depth: 11,
  },
  9: {
    tone: 'jade',
    mood: { shade: rgb('#5f8f78'), lit: rgb('#edfbe9'), beam: rgb('#e8ffcf'), ray: 1 },
    banks: [
      [250, 100, 0.2, 0.55, 0.9, 0.009, 1.1, 0],
      [450, 78, 0.34, 0.72, 0.95, 0.013, 1.2, 0],
      [590, 52, 0.5, 0.75, 1.0, 0.017, 1.3, 0],
      [886, 80, 1.2, 0.36, 0.65, 0.02, 1.0, 0.3],
    ],
    plumes: [[380, 610, 210, 0.85, 7]],
    sun: [1040, 96, 0.8, 640, 0.3],
    pivot: 0.6,
    depth: 11,
  },
  10: {
    tone: 'night',
    mood: { ring: 0.4, ray: 0, lit: rgb('#93b9ee'), shade: rgb('#1d3568'), glint: 0.8 },
    banks: [
      [452, 60, 0.36, 0.8, 0.95, 0.01, 1.1, 0],
      [528, 50, 0.5, 0.8, 0.9, 0.015, 1.1, 0],
      [650, 62, 0.8, 0.5, 0.85, 0.017, 1.1, 0.3],
      [880, 90, 1.2, 0.5, 0.65, 0.022, 1.0, 0.5],
    ],
    visitor: { from: 640, to: 1700, y: 250, width: 380, offset: 48, depth: 0.24 },
    ring: [1010, 210, 178, 1, 0.24],
    pivot: 0.55,
    depth: 11,
  },
  11: {
    mood: { amount: 0.95, ring: 0, lamp: 0.1 },
    banks: [
      [330, 40, 0.12, 0.8, 1.9, 0.014, 1.8, 0],
      [470, 44, 0.24, 0.75, 1.7, 0.017, 1.8, 0],
      [610, 40, 0.42, 0.5, 1.4, 0.018, 1.6, 0],
      [872, 90, 1.2, 0.42, 0.7, 0.021, 1.0, 0.3],
    ],
    sun: [110, 230, 0.7, 620, 0.3],
    pivot: 0.6,
    depth: 11,
  },
  12: {
    tone: 'night',
    mood: { ring: 0.26, amount: 1 },
    banks: [
      [186, 66, 0.1, 0.85, 1.05, 0.011, 1.0, 0],
      [330, 62, 0.2, 0.6, 1.0, 0.014, 1.2, 0],
      [470, 52, 0.36, 0.9, 0.9, 0.017, 1.1, 0],
      [830, 110, 0.8, 0.6, 0.65, 0.021, 0.9, 0.3],
    ],
    sun: [1388, 50, 0.95, 440],
    visitor: { from: 760, to: 1700, y: 120, width: 250, offset: 44 },
    pivot: 0.5,
    depth: 11,
  },
  13: {
    tone: 'jade',
    mood: { ray: 1.2, amount: 1 },
    banks: [
      [430, 72, 0.4, 0.7, 0.9, 0.01, 1.1, 0],
      [516, 56, 0.52, 0.85, 0.9, 0.015, 1.1, 0],
      [690, 90, 0.66, 0.5, 0.75, 0.018, 1.0, 0],
      [890, 90, 1.2, 0.5, 0.6, 0.022, 1.0, 0.2],
    ],
    plumes: [
      [1400, 490, 130, 0.6, 30],
      [1480, 490, 150, 0.65, 36],
      [1560, 490, 130, 0.55, 30],
    ],
    sun: [622, 10, 0.9, 560, 1.5],
    pivot: 0.55,
    depth: 11,
  },
  14: {
    tone: 'dusk',
    mood: { shade: rgb('#a37f78'), lit: rgb('#ffe9cf'), ring: 0.3, amount: 0.92, air: 0.1, beam: rgb('#ffc98c') },
    banks: [
      [96, 52, 0.12, 0.95, 1.1, 0.011, 1.0, 0],
      [204, 62, 0.22, 0.95, 1.0, 0.014, 1.0, 0],
      [366, 62, 0.46, 0.72, 0.9, 0.017, 1.1, 0],
      [866, 96, 1.2, 0.5, 0.65, 0.022, 1.0, 0.8],
    ],
    sun: [386, 62, 0.62, 720],
    visitor: { from: 480, to: 1690, y: 70, width: 270, offset: 52 },
    pivot: 0.55,
    depth: 11,
  },
  15: {
    tone: 'storm',
    mood: {
      shade: rgb('#2c2740'),
      lit: rgb('#a698b4'),
      beam: rgb('#ffcf95'),
      ray: 0.8,
      amount: 1.05,
      wind: 2.6,
      ring: 0.34,
      ringTone: rgb('#b9a0ff'),
      cast: 0.1,
    },
    banks: [
      [90, 100, 0.3, 0.5, 0.7, 0.016, 0.9, 0],
      [330, 80, 0.36, 0.95, 0.8, 0.017, 1.0, 0],
      [520, 110, 0.5, 0.85, 0.7, 0.022, 1.0, 0.4],
      [860, 130, 0.86, 0.95, 0.55, 0.028, 0.9, 0.25],
    ],
    sun: [1390, 110, 0.7, 560, 0.3],
    ring: [814, 250, 262, 1, 0.3],
    pivot: 0.55,
    depth: 13,
  },
  17: {
    tone: 'dawn',
    mood: { lit: rgb('#f8ece0'), shade: rgb('#7f93b8'), amount: 0.95, ring: 0.3 },
    banks: [
      [226, 52, 0.24, 1, 1.1, 0.011, 1.0, 0],
      [338, 64, 0.38, 0.85, 1.0, 0.014, 1.1, 0.2],
      [540, 110, 0.58, 0.6, 0.85, 0.017, 1.1, 0.9],
      [830, 120, 1.0, 0.55, 0.65, 0.022, 1.0, 1],
    ],
    sun: [1228, 198, 0.95, 700],
    visitor: { from: 60, to: 1620, y: 112, width: 330, offset: 58, depth: 0.2 },
    pivot: 0.55,
    depth: 12,
  },
  18: {
    tone: 'room',
    mood: { amount: 1, ray: 1 },
    banks: [
      [430, 66, 0.3, 0.5, 0.9, 0.009, 1.1, 0],
      [404, 34, 0.68, 0.72, 2.0, 0.014, 2.0, 0],
      [600, 70, 0.6, 0.42, 0.9, 0.013, 1.1, 0.6],
      [880, 90, 1.2, 0.42, 0.65, 0.016, 1.0, 0.7],
    ],
    plumes: [
      [57, 632, 340, 0.95, 8],
      [264, 478, 210, 0.7, 6],
      [1408, 478, 210, 0.7, 6],
      [462, 478, 150, 0.5, 4],
      [1210, 478, 150, 0.5, 4],
    ],
    sun: [836, 6, 0.9, 520, 1.5],
    pivot: 0.6,
    depth: 11,
  },
  19: {
    tone: 'dawn',
    mood: { ring: 0.22, amount: 0.8 },
    banks: [
      [222, 58, 0.15, 1, 1.1, 0.011, 1.0, 0],
      [350, 62, 0.25, 0.55, 1.0, 0.014, 1.1, 0],
      [476, 50, 0.45, 0.72, 0.95, 0.017, 1.1, 0],
      [892, 80, 1.2, 0.34, 0.65, 0.02, 1.0, 0.2],
    ],
    plumes: [[1298, 744, 250, 0.95, 7]],
    sun: [295, 172, 0.95, 640],
    visitor: { from: 240, to: 1500, y: 100, width: 250, offset: 50 },
    pivot: 0.55,
    depth: 12,
  },
  20: {
    banks: [
      [172, 72, 0.15, 0.95, 1.1, 0.011, 1.0, 0],
      [326, 92, 0.32, 0.62, 1.0, 0.014, 1.15, 0.6],
      [496, 56, 0.5, 0.75, 0.95, 0.017, 1.2, 0.2],
      [836, 110, 1.2, 0.42, 0.65, 0.022, 1.0, 0.8],
    ],
    plumes: [
      [97, 364, 160, 0.9, 9],
      [219, 372, 170, 0.9, 9],
    ],
    sun: [45, 42, 0.9, 760],
    ring: [868, 196, 330, 1],
    visitor: { from: 300, to: 1500, y: 96, width: 320, offset: 58 },
    pivot: 0.5,
    depth: 11,
  },
  21: {
    tone: 'dawn',
    mood: { lit: rgb('#fbeedd'), shade: rgb('#858bab'), ring: 0.24, amount: 0.9 },
    banks: [
      [176, 54, 0.17, 1, 1.05, 0.011, 1.0, 0],
      [284, 62, 0.32, 0.9, 1.0, 0.014, 1.0, 0],
      [446, 56, 0.5, 0.75, 0.95, 0.017, 1.1, 0.2],
      [860, 104, 1.2, 0.42, 0.65, 0.022, 1.0, 0.9],
    ],
    plumes: [
      [1437, 456, 140, 0.9, 9],
      [1567, 466, 146, 0.9, 9],
    ],
    sun: [1184, 99, 1, 700],
    visitor: { from: 320, to: 1500, y: 106, width: 300, offset: 50 },
    pivot: 0.5,
    depth: 11,
  },
};
const chamber = {
  banks: [
    [330, 64, 0.17, 0.9, 1.05, 0.011, 1.1, 0],
    [420, 66, 0.34, 0.9, 1.0, 0.015, 1.1, 0],
    [506, 44, 0.5, 0.8, 1.0, 0.018, 1.2, 0],
    none,
  ],
  plumes: [[293, 546, 400, 1, 7]],
  visitor: { from: 280, to: 1260, y: 150, width: 240, offset: 46 },
  pivot: 0.6,
  depth: 11,
};
relief.day = {
  ...chamber,
  tone: 'dawn',
  mood: { lit: rgb('#f8e6e4'), shade: rgb('#927fae'), ring: 0, cast: 0, amount: 0.85 },
  sun: [433, 182, 0.75, 700],
};
relief.home = {
  ...chamber,
  tone: 'night',
  mood: { ring: 0, amount: 1.05, lit: rgb('#a9c4ec') },
  sun: [627, 92, 0.85, 460],
};
const slender = {
  ...chamber,
  banks: [
    [770, 90, 0.2, 0.85, 1.1, 0.011, 1.8, 0],
    [905, 84, 0.36, 0.95, 1.0, 0.015, 1.8, 0],
    [1030, 60, 0.5, 0.8, 1.0, 0.018, 1.8, 0],
    none,
  ],
  plumes: [[138, 1166, 520, 1, 8]],
  visitor: { from: 60, to: 760, y: 420, width: 300, offset: 46 },
};
relief['portrait-day'] = { ...relief.day, ...slender, sun: [192, 512, 0.95, 700] };
relief['portrait-home'] = { ...relief.home, ...slender, sun: undefined };
const tone = (shade, lit, beam, more) => ({
  shade: rgb(shade),
  lit: rgb(lit),
  beam: rgb(beam),
  amount: 1,
  lake: 1,
  ray: 1,
  wind: 1,
  air: 0.16, // haze over distant ranges
  guest: 0.42, // haze over a distant visitor
  pick: 0.3, // colour borrowed from the painting around the mist
  lamp: 0.2, // glow of nearby lanterns inside the mist
  bloom: 0.5,
  glint: 1,
  cast: 0.16, // shadow of passing clouds
  ring: 0,
  ringTone: rgb('#ffe2a0'),
  ...more,
});
const tones = {
  day: tone('#93b4d4', '#fafcff', '#fff0c8', { ring: 0.26, ray: 0.8, lamp: 0 }),
  dawn: tone('#a8839f', '#fbe6d4', '#ffc88e', { ring: 0.24, lake: 1.35, amount: 1.12, lamp: 0.05 }),
  dusk: tone('#61364f', '#ffb184', '#ff8a45', { ring: 0.34, cast: 0.1, air: 0.1 }),
  night: tone('#14294f', '#7fa3d8', '#a8c8ff', {
    ring: 0.42,
    ringTone: rgb('#9fd8ff'),
    cast: 0,
    amount: 0.86,
    lamp: 0.55,
    ray: 0.75,
    bloom: 0.9,
    air: 0.08,
    pick: 0.22,
    glint: 1.3,
  }),
  storm: tone('#33475a', '#a3b8c4', '#a8b8ff', { ray: 0, amount: 1.3, wind: 2.3, cast: 0.22, lamp: 0.3 }),
  snow: tone('#a9bace', '#fafdff', '#ffffff', { ray: 0, amount: 1.05, cast: 0.05, lamp: 0.16 }),
  room: tone('#a58a6c', '#ffeccb', '#ffd08a', { amount: 0.9, cast: 0, air: 0, lamp: 0.15, bloom: 0.35 }),
  jade: tone('#1c5f5a', '#bdf5e6', '#d8ffe9', { cast: 0, air: 0.04, bloom: 0.7, glint: 1.5 }),
};
const suns = {
  map: { 1: [1560, 26, 0.9, 720], 2: [96, 18, 0.7, 760], 3: [320, 119, 1.15, 620], 4: [1106, 65, 0.9, 420] },
  'tall-map': { 1: [205, 200, 0.9, 760], 2: [470, -60, 0.5, 700], 3: [185, 222, 1.1, 700], 4: [211, 137, 0.9, 470] },
};
export const reliefKey = (S) =>
  S.scene === 0
    ? S.mapTall
      ? 'tall-map'
      : 'map'
    : S.scene === 16
      ? (S.narrow ? 'portrait-' : '') + (S.hour === 4 ? 'home' : 'day')
      : String(S.scene);
export function toneFor(S, key) {
  const { hour, climate: cl } = S;
  if (S.scene) {
    const conf = relief[key],
      base = { ...tones[conf.tone || 'day'], ...conf.mood, sun: conf.sun };
    if (cl === 2) base.amount *= 1.35;
    if (cl === 5) base.wind *= 1.7;
    return base;
  }
  const name = cl === 3 ? 'snow' : cl === 1 || cl === 5 ? 'storm' : ['day', 'dawn', 'day', 'dusk', 'night'][hour];
  const t = { ...tones[name], sun: suns[key][hour] };
  if (name === 'storm' && cl === 1) t.wind = 1.4;
  if (cl === 2) Object.assign(t, { amount: t.amount * 1.75, lake: 1.5, ring: t.ring * 0.4 });
  if (cl === 6) t.ray *= 1.7;
  if (cl === 4 || cl === 7) t.wind = 1.7;
  if (cl === 9) Object.assign(t, { lit: rgb('#7fe6d2'), shade: rgb('#1c2f63'), ringTone: rgb('#8dffe0') });
  if (cl === 11) Object.assign(t, { lit: rgb('#c9a27c'), lamp: 0.7, ringTone: rgb('#ffcf87') });
  return t;
}
