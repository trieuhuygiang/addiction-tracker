// Centre and width as percentages of the two illustrated maps: the sect stands on one
// continuous mountain, and every mark sits on the steps in front of its building.
// The survey is shared by the atlas, flight paths, hit targets and labels.
export const bounds = tall => tall
  ? { x: 546, y: -155, w: 580, h: 1250 }
  : { x: -800, y: -600, w: 3272, h: 1840 };

export const survey = {
  1: [[50.4,75.7,22],[50,82.5,44]],
  2: [[50,33.1,21],[50,40.9,44]],
  3: [[31.4,20.2,11],[19.5,27.2,24]],
  4: [[27.4,61.2,12],[15.1,53,26]],
  5: [[14.5,40,12],[13.4,42.2,24]],
  6: [[15.3,19.9,13],[18.8,18.6,28]],
  7: [[77.8,50,12],[85.8,52.3,26]],
  8: [[10.8,65.2,14],[14.8,65.7,28]],
  9: [[31.7,40.3,12],[53.4,30.9,28]],
  10: [[85.4,34.2,12],[80.9,30.2,24]],
  11: [[69.7,60.6,11],[50.1,56.5,34]],
  12: [[87.6,67.4,13],[84.7,75.5,26]],
  13: [[67.9,40.9,10],[89.4,41.2,22]],
  14: [[32.5,69.9,11],[17.4,75.1,26]],
  15: [[86,18.6,13],[81.6,18,26]],
  16: [[92.6,50.3,11],[83.5,64.6,24]],
  17: [[68.6,21,13],[50,20.1,34]],
  20: [[50,55.7,12],[50,66.3,28]],
  22: [[50,9.4,13],[51.5,8,28]],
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
