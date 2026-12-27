// Centre and width as percentages of the two illustrated maps. The survey is
// shared by the atlas, flight paths, hit targets and local particle emitters.
export const survey = {
  1:  [[50, 81, 18], [50, 91, 66]],
  2:  [[50, 39, 23], [50, 55, 68]],
  3:  [[31, 23, 12], [24, 28, 38]],
  4:  [[26, 58, 13], [24, 68, 41]],
  5:  [[16, 37, 15], [23, 44, 42]],
  6:  [[16, 16, 14], [26, 18, 43]],
  7:  [[78, 56, 15], [75, 68, 43]],
  8:  [[12, 65, 14], [21, 76, 36]],
  9:  [[34, 42, 11], [73, 35, 39]],
  10: [[84, 34, 14], [76, 44, 40]],
  11: [[66, 63, 12], [73, 76, 43]],
  12: [[86, 73, 15], [78, 84, 37]],
  13: [[66, 42, 12], [77, 60, 35]],
  14: [[31, 75, 12], [23, 36, 39]],
  15: [[85, 15, 13], [75, 19, 43]],
  16: [[91, 51, 12], [22, 60, 36]],
  17: [[69, 21, 13], [76, 27, 39]],
  20: [[49, 61, 21], [50, 82, 47]],
  22: [[50, 14, 19], [50, 9, 71]],
};

export const mapImage = tall => '/return/summits/' + (tall ? 'vertical' : 'valley') + '.webp';
export function surveyMap(box, tall) {
  const places = {};
  for (const [id, positions] of Object.entries(survey)) {
    const [x, y, width] = positions[Number(tall)];
    const w = width * box.w / 100;
    places[id] = { x: box.x + x * box.w / 100, y: box.y + y * box.h / 100, w };
  }
  return places;
}
export function target({ x, y, w }) {
  return [x, y + w * .08, w * .76, w * .48, 'b'];
}
