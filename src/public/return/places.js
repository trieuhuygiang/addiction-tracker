// Map coordinates refer to the original 1672 x 941 panorama, never screen pixels.
export const points = [
  null,
  [836, 733, 642, 218],
  [836, 164, 368, 213],
  [359, 174, 114, 86],
  [252, 485, 103, 81],
  [203, 163, 142, 232],
  [407, 98, 109, 100],
  [1528, 452, 208, 84],
  [125, 485, 134, 95],
  [73, 201, 115, 84],
  [1504, 132, 180, 111],
  [1328, 533, 218, 79],
  [1506, 587, 174, 137],
  [1290, 363, 111, 84],
  [533, 263, 141, 105],
  [1321, 106, 99, 88],
  [1520, 352, 194, 100],
  [1183, 57, 105, 83],
];
// The portrait illustration has its own landmarks. Keep a single camera coordinate space.
export const isTall = () => innerWidth / innerHeight < 0.74;
export const unit = 941 / 1672,
  spanTall = 941 * unit,
  marginTall = (1672 - spanTall) / 2;
export const tallXY = (x, y) => [marginTall + x * unit, y * unit];
export const phoneSites = [
  null,
  [470, 1326, 584, 242],
  [470, 449, 329, 177],
  [292, 395, 96, 109],
  [195, 889, 100, 96],
  [124, 514, 138, 264],
  [207, 221, 100, 98],
  [842, 855, 158, 103],
  [85, 907, 91, 80],
  [41, 565, 70, 79],
  [831, 439, 115, 140],
  [708, 968, 181, 94],
  [865, 1044, 118, 129],
  [712, 688, 98, 87],
  [241, 559, 103, 77],
  [767, 245, 108, 116],
  [827, 735, 160, 101],
  [590, 172, 111, 105],
];
export const phonePoints = phoneSites.map((p) => p && [...tallXY(p[0], p[1]), p[2] * unit, p[3] * unit]);
export const sitesFor = (s) => (s.mapTall ? phonePoints : points);
export const vistas = [
  ['Tây Sơn|West peaks', 286, 264, 1.76, [6, 3, 5, 9, 14]],
  ['Bến Luyện Khí|Forge wharf', 337, 498, 2.13, [8, 4]],
  ['Sơn Môn|Mountain Gate', 836, 717, 1.88, [1]],
  ['Kim Điện|Golden Hall', 836, 197, 1.92, [2, 17, 15]],
  ['Thủy Tạ|Lake pavilions', 1374, 523, 2.03, [11, 12, 13]],
  ['Đông Viện|East gardens', 1433, 267, 1.86, [16, 7, 10]],
];
export const phoneView = [
  [166, 464],
  [231, 913],
  [470, 1294],
  [470, 544],
  [703, 981],
  [753, 599],
];

export const names = {
  paths: 'Lối đi|Paths',
  crossing: 'Cầu Ngọc|Jade Bridge',
  reverse: 'Vọng Sơn|Southward view',
  toGate: 'Đến Sơn Môn|To the gate',
  stair: 'Lên điện|Climb to the hall',
  threshold: 'Ra thềm|Step outside',
  near: 'Cận cảnh|Look closer',
  unroof: 'Mở đài|Open roof',
  back: 'Trở về|Back',
  atlas: 'Sơn đồ|Map',
  home: 'Động Phủ|Home',
  gallery: 'Họa Các|Gallery',
  tour: 'Du cảnh|Tours',
  settings: 'Tùy chọn|Options',
  intro: 'Hồi Sơn|Homecoming',
  bell: 'Gióng chuông|Ring the bell',
  enter: 'Qua cổng|Cross the gate',
  hall: 'Vào nội điện|Enter hall',
  scroll: 'Tông sử|Sect annals',
  model: 'Sa bàn|Relief map',
  steps: 'Sân điện|Courtyard',
  sit: 'Tọa thiền|Meditate',
  dashboard: 'Đạo tràng|Sanctuary',
  fire: 'Quạt lửa|Stoke the fire',
  kilns: 'Ngắm lò|View furnaces',
  equip: 'Đổi đồng hồ|Clock designs',
  books: 'Chọn sách|Books',
  resume: 'Đọc tiếp|Resume',
  guardian: 'Triệu hồi|Summon',
  call: 'Gọi thần thú|Call guardian',
  pet: 'Chạm linh thú|Greet spirit',
  garden: 'Dẫn nước|Channel water',
  hammer: 'Rèn kiếm|Forge',
  temper: 'Tôi kiếm|Quench',
  sword: 'Múa kiếm|Sword dance',
  draw: 'Vẽ kiếm khí|Trace a stroke',
  tea: 'Rót trà|Pour tea',
  rest: 'Tĩnh tâm|Stillness',
  sky: 'Thiên tượng|Sky',
  calendar: 'Xoay thiên cầu|Turn the armillary',
  stats: 'Thống kê|Stats',
  paint: 'Bước vào tranh|Enter painting',
  next: 'Đổi tranh|Next painting',
  lanterns: 'Viết lời nguyện|Make a wish',
  river: 'Thả đèn|Float lantern',
  mirror: 'Xoay gương|Turn mirror',
  prism: 'Chiếu tinh hà|Light the cave',
  ward: 'Khai trận|Awaken ward',
  wide: 'Toàn cảnh|Panorama',
  visions: 'Dị tượng|Visions',
  storm: 'Gọi sấm|Thunder',
  decorate: 'Bài trí|Decorate',
  diary: 'Nhật ký|Journal',
  music: 'Gảy đàn|Play guqin',
  door: 'Buông rèm|Lower screen',
  open: 'Vén rèm|Raise screen',
  look: 'Ra hiên|On the balcony',
  legend: 'Vạn Kiếm Quy Tông|A Thousand Swords Return',
  ride: 'Ngự kiếm về nhà|Fly home',
  return: 'Về Động Phủ|Return home',
  quiet: 'Thưởng cảnh|Hide controls',
  save: 'Lưu|Save',
  cancel: 'Hủy|Cancel',
  repeat: 'Xem lại|Replay',
  voyage: 'Theo bóng Côn Bằng|Follow Kunpeng',
  skyward: 'Ngắm núi|Mountain view',
  inside: 'Vào nhà|Go inside',
};
// Action, x, y, hit width, hit height, with extra keyboard-accessible actions in the ribbon.
export const scenes = [
  [],
  [
    ['bell', 430, 372, 250, 330],
    ['enter', 830, 655, 300, 180],
    ['intro', 960, 232, 230, 130],
  ],
  [
    ['hall', 851, 293, 502, 312],
    ['scroll', 398, 430, 174, 120],
    ['return', 1353, 411, 121, 110],
  ],
  [['sit', 523, 572, 330, 180], ['rest'], ['dashboard']],
  [['fire', 462, 575, 433, 373], ['kilns', 870, 650, 230, 120], ['equip']],
  [
    ['books', 263, 416, 300, 370],
    ['resume', 806, 754, 491, 124],
  ],
  [
    ['guardian', 844, 620, 252, 118],
    ['call', 1100, 360, 145, 152],
  ],
  [
    ['garden', 289, 514, 300, 285],
    ['flow1', 1126, 625],
    ['flow2', 1414, 737],
  ],
  [['hammer', 407, 447, 317, 213], ['temper', 847, 590, 345, 108], ['sword', 1398, 495, 305, 203], ['draw']],
  [['tea', 376, 630, 158, 100], ['rest', 844, 794, 156, 164], ['rain']],
  [['calendar', 428, 298, 431, 394], ['stats', 1430, 595, 226, 259], ['sky']],
  [['paint', 1452, 416, 280, 510], ['next', 720, 440], ['gallery']],
  [
    ['river', 905, 714, 308, 196],
    ['lanterns', 207, 205, 175, 223],
  ],
  [
    ['mirror', 480, 325, 324, 252],
    ['prism', 1083, 287, 236, 205],
  ],
  [['ward', 839, 704, 439, 179], ['wide']],
  [
    ['visions', 1142, 509, 329, 264],
    ['storm', 814, 236, 174, 261],
  ],
  [
    ['tea', 803, 723, 170, 105],
    ['music', 1304, 739, 489, 154],
    ['diary', 327, 775, 420, 120],
    ['decorate', 1315, 173, 157, 220],
    ['door', 1470, 389, 135, 306],
    ['skyward', 943, 190, 236, 163],
    ['voyage', 800, 656, 87, 49],
    ['books', 1608, 282, 84, 214],
    ['look'],
  ],
  [
    ['legend', 567, 548, 302, 165],
    ['ride', 1030, 405, 252, 129],
    ['return', 1319, 438, 122, 106],
  ],
  [
    ['model', 836, 560, 761, 255],
    ['scroll', 274, 836, 361, 104],
    ['steps', 841, 346, 98, 101],
    ['return', 1191, 603, 83, 96],
  ],
  [
    ['inside', 571, 631],
    ['tea', 1303, 760],
    ['voyage', 880, 332],
  ],
  [
    ['stair', 843, 243, 528, 269],
    ['toGate', 837, 804, 344, 135],
  ],
  [
    ['toGate', 841, 383, 247, 133],
    ['hall', 819, 784, 433, 190],
    ['look', 374, 355, 159, 95],
  ],
  [
    ['lotus', 962, 520, 660, 300],
    ['sky', 972, 196, 280, 250],
    ['visions', 1021, 40, 330, 80],
    ['scroll', 240, 830, 440, 170],
  ],
];
Object.assign(names, {
  flow1: 'Ngọc lan|Jade orchid',
  flow2: 'Hỏa liên|Fire lotus',
  rain: 'Mưa trúc|Bamboo rain',
  ward0: 'Trụ ngọc|Jade pillar',
  heaven: 'Cửu Trùng Thiên|Ninth Heaven',
  lotus: 'Khai liên|Wake the lotus',
});
export const ribbons = scenes.map((list) => list.map(([key]) => key));
ribbons[22] = ['lotus', 'sky', 'visions', 'rest'];
ribbons[16] = ['tea', 'music', 'diary', 'decorate', 'look'];
export const hours = ['Giờ thực|Real time', 'Bình minh|Dawn', 'Giữa trưa|Day', 'Hoàng hôn|Dusk', 'Đêm trăng|Moonlight'];
export const weather = [
  'Trời quang|Clear',
  'Mưa trúc|Rain',
  'Sương núi|Mist',
  'Tuyết rơi|Snow',
  'Gió hoa đào|Petals',
  'Giông xa|Storm',
  'Nắng xuyên mây|Sunbeams',
  'Phong đỏ|Maple wind',
  'Mưa sao băng|Meteors',
  'Cực quang|Aurora',
  'Cầu vồng|Rainbow',
  'Đêm hoa đăng|Lanterns',
  'Tự động theo mùa|Seasonal cycle',
];
export const hazes = ['Tự nhiên|Natural', 'Không có|None', 'Thoang thoảng|Faint', 'Cuồn cuộn|Rolling'];
// Keep 0–5 stable for existing accounts. The cycle is derived, never written back.
export const AUTO = 12;
// How long each spell of weather lasts, in minutes. The account stores the position in this list.
export const spells = [1, 3, 5, 10, 15, 30, 60, 180, 360];
// Every season visits every kind of weather and lingers on its own. Night skies hold the meteors,
// aurora and lanterns; days hold the sunbeams and rainbow. Thirteen steps never fall into rhythm
// with the hours of a day, so at any length and any hour the whole list comes round.
const fronts = [
  [2, 4, 0, 1, 10, 6, 4, 3, 2, 5, 7, 1, 6],
  [0, 6, 2, 5, 10, 0, 4, 6, 1, 10, 7, 3, 5],
  [6, 7, 0, 2, 7, 1, 10, 6, 4, 2, 7, 5, 3],
  [3, 2, 0, 6, 3, 1, 10, 0, 3, 5, 2, 4, 7],
];
const nights = [
  [0, 8, 2, 4, 11, 1, 9, 0, 4, 5, 8, 7, 3],
  [0, 8, 5, 1, 11, 8, 2, 9, 0, 5, 4, 7, 3],
  [0, 8, 2, 7, 11, 0, 9, 1, 7, 5, 8, 4, 3],
  [0, 3, 8, 2, 9, 3, 11, 0, 1, 5, 9, 4, 7],
];
export function currentSky(hour, season, choice, timestamp, spell = 1) {
  const slot = Math.floor(timestamp / (spells[spell] * 60000));
  const cycle = (hour === 4 ? nights : fronts)[season - 1];
  const climate = choice === AUTO ? cycle[slot % cycle.length] : choice;
  // A celestial exhibition is temporary. It never alters the saved hour.
  if ([8, 9, 11].includes(climate)) hour = 4;
  if ([6, 10].includes(climate) && hour === 4) hour = 2;
  return { climate, hour };
}
export const seasons = ['Theo tháng|By month', 'Xuân|Spring', 'Hạ|Summer', 'Thu|Fall', 'Đông|Winter'];
export const forms = ['Ấu Thú|Young', 'Thành Niên|Adult', 'Thái Cổ Thần Thú|Primordial'];
export const omens = [
  'Tử Khí Đông Lai|Violet Mists from the East',
  'Vạn Kiếm Quy Tông|A Thousand Swords Return',
  'Thiên Hà Đảo Lưu|Rivers Rise to Heaven',
  'Vạn Gia Đăng Hỏa|Ten Thousand Lights',
];
export const lights = ['#ffba4f', '#71ffe2', '#ffa5bd', '#8ad9ff', '#d5a4ff', '#ff724d'];
export const lampTitles = ['Mật ong|Honey', 'Ngọc|Jade', 'Đào|Peach', 'Biển|Sea', 'Tử đằng|Wisteria', 'Son|Vermilion'];
export const defaults = {
  guard: -1,
  retinue: [],
  form: 1,
  companion: -1,
  hour: 0,
  climate: AUTO,
  spell: 1,
  season: 0,
  haze: 0,
  scroll: 0,
  vase: 0,
  lamp: 0,
  greetings: true,
  door: false,
  nature: false,
  music: false,
  sound: false,
  light: false,
  reduce: false,
  quiet: false,
};
export const en = document.documentElement.lang === 'en';
export const tr = (s) => s?.split('|')[en ? 1 : 0] ?? s;
export const title = (k) => tr(names[k] || k);
export const clamp = (v, l, h) => Math.min(h, Math.max(l, v));
export const sceneArt = (id, hour, climate, tall = false, portrait = id === 16 && narrow()) => {
  // The observatory and lantern hall have moonlit skies in their original art.
  const lunar = id === 10 || id === 12;
  if (id >= 1 && id <= 22 && climate === 3) {
    const folder = lunar && hour !== 4 ? 'snowday' : 'winter';
    return '/return/' + folder + '/' + (id === 16 && portrait ? 'portrait' : id) + '.webp';
  }
  if ((lunar && hour !== 4) || (id === 4 && hour !== 3))
    return '/return/daylight/' + id + '.webp';
  let key;
  if (id >= 1 && id <= 22 && id !== 16)
    return '/return/arch/' + id + '.webp';
  if (id === 0) {
    if (climate === 3) key = 'snow';
    else if (climate === 1 || climate === 5) key = 'storm';
    else if (climate === 10) key = 'noon';
    else key = ['map', 'dawn', 'noon', 'map', 'night'][hour];
  } else if (id === 16) {
    key = (portrait ? 'portrait-' : '') + (hour === 4 ? 'home' : 'day');
  }
  return key
    ? '/return/art/' + (id === 0 && tall ? 'tall-' : '') + key + '.webp'
    : '/sect/paintings/' + (id === 19 ? 16 : id) + '.webp';
};
export const narrow = () => innerWidth / innerHeight < 0.56;
export const portraitRoom = [
  ['tea', 834, 683, 78, 70],
  ['music', 962, 679, 167, 77],
  ['diary', 708, 719, 147, 65],
  ['decorate', 966, 231, 86, 128],
  ['door', 997, 490, 48, 150],
  ['skyward', 851, 351, 162, 69],
  ['voyage', 833, 476, 205, 62],
  ['books', 1024, 553, 45, 67],
  ['look'],
];
