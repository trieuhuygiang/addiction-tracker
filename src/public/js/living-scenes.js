// Twenty rings of moving energy. The rim is carved, everything around it is drawn live.
//   kind   0 fire, 1 water, 2 cloud, 3 storm, 4 ice, 5 stardust, 6 corona, 7 wind
//   tones  deep, middle and hot colour; a second set when two forces share the ring
//   blend  0 one force, 1 left and right, 2 two woven strands, 3 slow quarters
//   motes  0 embers, 1 petals, 2 snow, 3 leaves, 4 bubbles, 5 gold dust, 6 feathers, 7 stars, 8 wisps
export const RIM = 0.52;
export const rings = {
  'thanh-long-dao': { art: 'thanh-long', kind: 2, tones: ['#053d34', '#1fae86', '#c9ffdf'], motes: 5, orbit: 0.1 },
  'bach-ho-kich': { art: 'bach-ho', kind: 7, tones: ['#16294d', '#6fa6f2', '#f2f9ff'], motes: 2, orbit: 0.22 },
  'chu-tuoc-phien': { art: 'chu-tuoc', kind: 0, tones: ['#5c0508', '#ff3a12', '#ffc04a'], motes: 0 },
  'huyen-vu-thuan': { art: 'huyen-vu', kind: 1, tones: ['#032a33', '#0f8b8d', '#a8fff0'], motes: 4 },
  'ky-lan-nhu-y': { art: 'ky-lan', kind: 5, tones: ['#0e3b24', '#4fbf6d', '#fff2b0'], motes: 3, orbit: 0.12, spin: 1 },
  'phuong-vu-cung': { art: 'phuong-hoang', kind: 0, tones: ['#7a1c06', '#ff8420', '#ffe79a'], motes: 6, orbit: 0.14 },
  'con-bang-kich': { art: 'con-bang', kind: 1, tones: ['#04164a', '#1766d6', '#aee9ff'], motes: 4 },
  'kim-o-luan': { art: 'kim-o', kind: 6, tones: ['#8a2a02', '#ff9414', '#fff0b4'], motes: 0 },
  'cuu-vi-tan': { art: 'cuu-vi', kind: 2, tones: ['#6b1338', '#f0769f', '#fff0f2'], motes: 1, orbit: 0.16 },
  'ung-long-chuy': { art: 'ung-long', kind: 3, tones: ['#0b1230', '#4a63d8', '#d9e6ff'], motes: 5, orbit: 0.1 },
  'bach-trach-kinh': { art: 'bach-trach', kind: 4, tones: ['#0c3a78', '#58b4f0', '#eafaff'], motes: 2 },
  'de-thinh-chung': { art: 'de-thinh', kind: 0, tones: ['#25064d', '#8a35e8', '#eeb8ff'], motes: 8 },
  'than-loc-truong': { art: 'than-loc', kind: 7, tones: ['#0d3a1a', '#53b84a', '#f3ffc4'], motes: 3, orbit: 0.2 },
  'ty-huu-dinh': { art: 'ty-huu', kind: 5, tones: ['#4a2204', '#d98a1c', '#fff0b2'], motes: 5, orbit: 0.16, spin: 1.5 },
  'tien-hac-tieu': { art: 'tien-hac', kind: 2, tones: ['#4c6d84', '#bcd6df', '#ffffff'], motes: 6, orbit: 0.12 },
  'thien-lang-nhan': { art: 'thien-lang', kind: 6, tones: ['#0c1c4c', '#5b86e8', '#f0f6ff'], motes: 7 },
  'tu-tuong-kiem': {
    art: 'tu-tuong', kind: 7, blend: 3, tones: ['#0a3b30', '#34b98c', '#e4fff0', '#4d0c08', '#ef5030', '#ffe2a6'], motes: 5, orbit: 0.22,
  },
  'long-phung-kiem': {
    art: 'long-phung', kind: 0, blend: 2, tones: ['#04443a', '#18b48a', '#c8ffe0', '#6e1004', '#ff5a1c', '#ffd88a'], motes: 0,
  },
  'nhat-nguyet-thap': {
    art: 'nhat-nguyet', kind: 6, blend: 1, tones: ['#8a2a02', '#ff9a1c', '#fff0b4', '#12275e', '#6d95ee', '#f2f7ff'], motes: 7,
  },
  'hong-hoang-ho': { art: 'ho-lo', kind: 5, tones: ['#1f0b52', '#8a4be0', '#ffdcae'], motes: 7, spin: 1 },
};
