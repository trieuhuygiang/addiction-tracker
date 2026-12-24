// Twenty living faces. Positions use the frame as [-1, 1] with y pointing up.
//   dial    centre x, centre y, inner radius
//   beasts  species, x, y, length, facing (1 = left, -1 = right)
//   tint    colour of the qi, light: colour of the radiance
//   aura    0 mist, 1 flames, 2 water, 3 frost, 4 storm
//   motes   0 embers, 1 petals, 2 snow, 3 leaves, 4 bubbles, 5 gold dust, 6 feathers, 7 stars, 8 wisps
//   move    how the weapon behaves; strike: what is seen when it is used
//   flex    how much the ornaments give in the wind (metal is stiffer than leaves)
export const scenes = {
  'thanh-long-dao': {
    art: 'thanh-long', dial: [0, -0.13, 0.46], beasts: [[0, -0.12, 0.7, 1.06, 1]],
    tint: '#3fe0b0', light: '#fff0b4', aura: 0, motes: 5, move: 'whirl', strike: 'slash', flex: 0.4,
  },
  'bach-ho-kich': {
    art: 'bach-ho', dial: [0, -0.13, 0.46], beasts: [[1, 0.14, 0.7, 1.01, 1]],
    tint: '#7fb8ff', light: '#f1f8ff', aura: 3, motes: 2, move: 'whirl', strike: 'slash', flex: 0.6,
  },
  'chu-tuoc-phien': {
    art: 'chu-tuoc', dial: [0, -0.13, 0.46], beasts: [[2, 0.02, 0.72, 0.99, 1]],
    tint: '#ff5426', light: '#ffd27a', aura: 1, motes: 0, move: 'fan', strike: 'flare', flex: 1,
  },
  'huyen-vu-thuan': {
    art: 'huyen-vu', dial: [0, 0, 0.46], beasts: [[3, 0, -0.76, 0.99, 1]],
    tint: '#35c9c4', light: '#d3fff2', aura: 2, motes: 4, move: 'guard', strike: 'wave', flex: 0.35,
  },
  'ky-lan-nhu-y': {
    art: 'ky-lan', dial: [0, -0.13, 0.46], beasts: [[4, -0.14, 0.7, 1.01, 1]],
    tint: '#7ee39a', light: '#fff3b8', aura: 0, motes: 5, move: 'float', strike: 'bless', flex: 0.8,
  },
  'phuong-vu-cung': {
    art: 'phuong-hoang', dial: [0, 0, 0.46], beasts: [[5, 0.54, 0.66, 0.99, 1]],
    tint: '#ff9a3c', light: '#fff0c0', aura: 1, motes: 6, move: 'draw', strike: 'arrow', flex: 1,
  },
  'con-bang-kich': {
    art: 'con-bang', dial: [0, -0.13, 0.46], beasts: [[6, 0.16, 0.72, 1.06, 1]],
    tint: '#3f9dff', light: '#d6f4ff', aura: 2, motes: 4, move: 'whirl', strike: 'wave', flex: 0.8,
  },
  'kim-o-luan': {
    art: 'kim-o', dial: [0, 0, 0.46], beasts: [[7, 0.52, 0.66, 0.97, 1]],
    tint: '#ff9c22', light: '#fff2b0', aura: 1, motes: 0, move: 'wheel', strike: 'flare', flex: 0.4,
  },
  'cuu-vi-tan': {
    art: 'cuu-vi', dial: [0, 0, 0.46], beasts: [[8, 0.42, -0.72, 0.92, 1]],
    tint: '#ff7fa8', light: '#ffe3ea', aura: 0, motes: 1, move: 'parasol', strike: 'bless', flex: 0.8,
  },
  'ung-long-chuy': {
    art: 'ung-long', dial: [0, -0.13, 0.46], beasts: [[9, -0.16, 0.71, 1.03, 1]],
    tint: '#6f9bff', light: '#ffe6a0', aura: 4, motes: 5, move: 'slam', strike: 'bolt', flex: 0.6,
  },
  'bach-trach-kinh': {
    art: 'bach-trach', dial: [0, 0.02, 0.46], beasts: [[10, -0.4, -0.72, 0.92, -1]],
    tint: '#8fdcff', light: '#f4fdff', aura: 3, motes: 2, move: 'float', strike: 'beam', flex: 0.25,
  },
  'de-thinh-chung': {
    art: 'de-thinh', dial: [0, -0.2, 0.45], beasts: [[11, -0.5, -0.76, 0.84, -1]],
    tint: '#a566ff', light: '#ffe2a8', aura: 1, motes: 8, move: 'bell', strike: 'toll', flex: 0.6,
  },
  'than-loc-truong': {
    art: 'than-loc', dial: [0, -0.13, 0.46], beasts: [[12, 0.18, 0.73, 0.97, 1]],
    tint: '#74e36b', light: '#fdffd2', aura: 0, motes: 3, move: 'float', strike: 'bless', flex: 1,
  },
  'ty-huu-dinh': {
    art: 'ty-huu', dial: [0, 0.02, 0.46], beasts: [[13, -0.06, 0.76, 0.88, 1]],
    tint: '#ff8a35', light: '#ffe08a', aura: 1, motes: 5, move: 'boil', strike: 'flare', flex: 0.2,
  },
  'tien-hac-tieu': {
    art: 'tien-hac', dial: [0, -0.13, 0.46], beasts: [[14, -0.16, 0.73, 0.99, 1]],
    tint: '#a9e8d8', light: '#fffdf0', aura: 0, motes: 6, move: 'float', strike: 'song', flex: 1,
  },
  'thien-lang-nhan': {
    art: 'thien-lang', dial: [0, 0, 0.46], beasts: [[15, -0.42, 0.7, 0.95, 1]],
    tint: '#6d9dff', light: '#eef5ff', aura: 3, motes: 7, move: 'blades', strike: 'slash', flex: 0.6,
  },
  'tu-tuong-kiem': {
    art: 'tu-tuong', dial: [0, 0, 0.44],
    beasts: [[0, -0.7, 0.7, 0.73, -1], [1, 0.7, 0.7, 0.7, 1], [2, -0.7, -0.68, 0.68, -1], [3, 0.7, -0.7, 0.7, 1]],
    tint: '#d9b25c', light: '#fff2c4', aura: 4, motes: 5, move: 'array', strike: 'slash', flex: 0.5,
  },
  'long-phung-kiem': {
    art: 'long-phung', dial: [0, -0.13, 0.46], beasts: [[0, -0.5, 0.66, 0.86, -1], [5, 0.52, 0.66, 0.84, 1]],
    tint: '#ff7a4a', light: '#ffe9a6', aura: 0, motes: 0, move: 'duel', strike: 'slash', flex: 0.8, pearl: 1,
  },
  'nhat-nguyet-thap': {
    art: 'nhat-nguyet', dial: [0, -0.17, 0.44], beasts: [[7, -0.68, 0.46, 0.75, -1], [10, 0.68, 0.44, 0.75, 1]],
    tint: '#8fa8ff', light: '#ffeeb8', aura: 0, motes: 7, move: 'float', strike: 'beam', flex: 0.5,
  },
  'hong-hoang-ho': {
    art: 'ho-lo', dial: [-0.08, 0.08, 0.44], beasts: [[6, 0.42, 0.78, 0.79, 1], [5, -0.62, -0.66, 0.79, -1]],
    tint: '#b07bff', light: '#ffe7ac', aura: 0, motes: 5, move: 'gourd', strike: 'vortex', flex: 0.7,
  },
};
