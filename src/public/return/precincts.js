// Normalized survey grid, north at y=0. Elevation relative to the lake.
export const precincts = [
  null,
  [500, 698, 7, 'Sơn Môn', [2, 8, 12]],
  [500, 217, 92, 'Tông Chủ Đại Điện', [1, 14, 17, 11, 18]],
  [211, 182, 124, 'Tu Luyện Phong', [5, 6, 9]],
  [257, 469, 18, 'Luyện Đan Các', [8, 5, 7]],
  [155, 327, 62, 'Tàng Kinh Các', [3, 4, 14, 9]],
  [288, 99, 157, 'Linh Thú Sơn', [3, 14]],
  [884, 423, 37, 'Linh Dược Viên', [16, 11, 4]],
  [133, 512, 12, 'Luyện Khí Các', [1, 4]],
  [72, 270, 75, 'Ngộ Đạo Nhai', [3, 5]],
  [882, 167, 128, 'Thiên Cơ Các', [15, 16]],
  [699, 461, 10, 'Vân Du Lang', [2, 7, 12, 13]],
  [823, 564, 6, 'Trường Minh Điện', [1, 11]],
  [745, 363, 34, 'Lưu Ly Động', [11, 16]],
  [345, 256, 81, 'Hộ Sơn Đại Trận', [2, 5, 6]],
  [765, 101, 164, 'Độ Kiếp Đài', [10, 17]],
  [854, 310, 63, 'Động Phủ', [7, 10, 13, 19]],
  [589, 76, 188, 'Vạn Tiên Đài', [2, 15]],
  [500, 181, 92, 'Nội điện', [2]],
  [833, 314, 63, 'Hiên nhà', [16]],
];
export const river = [
  [684, 47],
  [693, 187],
  [744, 277],
  [739, 340],
  [729, 377],
  [673, 402],
  [614, 501],
  [558, 594],
  [600, 672],
  [612, 748],
];
export const spine = [
  [500, 752],
  [500, 698],
  [500, 620],
  [463, 556],
  [451, 517],
  [488, 487],
  [545, 461],
  [564, 431],
  [500, 386],
  [500, 317],
  [500, 217],
  [500, 181],
];
export const paths = [
  [1, 2, 5, 4, 8, 1],
  [9, 5, 3, 6, 14, 5],
  [3, 9],
  [14, 2, 17, 15, 10, 16, 7, 11, 2],
  [16, 13, 11, 12, 1],
  [2, 18],
  [16, 19],
];
precincts[1][4][0] = 20;
precincts[2][4][0] = 20;
precincts[18][4].push(21);
precincts.push(
  [507, 508, 7, 'Cầu Ngọc', [1, 2, 8, 11]],
  [500, 236, 92, 'Vọng Sơn', [18, 17, 1, 16]],
  [500, 96, 240, 'Cửu Trùng Thiên', [2, 17]],
);
// Every viewpoint can be reached in either direction, even without taking a tour.
for (const [a, b] of [
  [10, 13],
  [21, 11],
  [11, 16],
  [8, 20],
  [11, 20],
  [2, 21],
  [1, 21],
  [17, 21],
  [16, 21],
  [2, 22],
  [17, 22],
  [18, 22],
]) {
  for (const [i, j] of [
    [a, b],
    [b, a],
  ])
    if (!precincts[i][4].includes(j)) precincts[i][4].push(j);
}
export const excursions = [
  ['Trục hành lễ|Ceremonial way', [1, 20, 2, 18, 22]],
  ['Đường dược liệu|Herb passage', [7, 11, 20, 8, 4]],
  ['Đường đọc sách|Scholars’ trail', [9, 5, 3, 6, 14]],
  ['Dòng nước|Follow the water', [10, 13, 11, 12, 1]],
  ['Đường về nhà|Way home', [17, 21, 11, 16, 19]],
];
// Anchor saved objects relative to their nearest landmark without rewriting the account.
export function projectSite(x, y, from, to) {
  let index = 1,
    d = Infinity;
  for (let i = 1; i < from.length; i++) {
    const z = Math.hypot(from[i][0] - x, from[i][1] - y);
    if (z < d) {
      d = z;
      index = i;
    }
  }
  const [ox, oy] = from[index],
    [nx, ny] = to[index];
  return [nx + (x - ox) * (to[1][2] / from[1][2]), ny + (y - oy) * (to[2][3] / from[2][3])];
}
