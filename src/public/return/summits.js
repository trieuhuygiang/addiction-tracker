// Centre and width as percentages of the two illustrated maps. The survey is
// shared by the atlas, flight paths, hit targets and local particle emitters.
export const bounds = tall => tall
  ? { x: 546, y: -155, w: 580, h: 1250 }
  : { x: -800, y: -600, w: 3272, h: 1840 };

export const survey = {
  1: [[50,81,17],[50,83,33]],
  2: [[50,38,23],[50,44,35]],
  3: [[31,21,14],[17,28,29]],
  4: [[25,58,13],[18,55,27]],
  5: [[15,38,14],[17,42,27]],
  6: [[15,17,13],[18,14,28]],
  7: [[78,55,14],[82,54,28]],
  8: [[11,64,13],[17,68,27]],
  9: [[33,41,11],[49,30,25]],
  10: [[84,35,14],[83,28,28]],
  11: [[66,64,12],[50,57,26]],
  12: [[85,73,14],[82,81,26]],
  13: [[67,41,12],[83,41,27]],
  14: [[31,75,12],[18,81,27]],
  15: [[85,16,12],[82,14,26]],
  16: [[91,51,12],[82,67,28]],
  17: [[69,20,13],[50,20,24]],
  20: [[50,61,20],[50,70,31]],
  22: [[50,13,18],[50,9,31]],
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
