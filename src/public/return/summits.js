// Centre and width as percentages of the two illustrated maps: the sect stands on one
// continuous mountain, and every mark sits on the steps in front of its building.
// The survey is shared by the atlas, flight paths, hit targets and labels.
export const bounds = tall => tall
  ? { x: 546, y: -155, w: 580, h: 1250 }
  : { x: -800, y: -600, w: 3272, h: 1840 };

export const survey = {
  1: [[50.1,79,26],[50,83,46]],
  2: [[50.1,41,22],[50.4,46,42]],
  3: [[30.1,20.4,9],[18.9,32.6,20]],
  4: [[25.2,61.4,13],[14.6,56.6,26]],
  5: [[10.8,47,12],[12.8,47.8,24]],
  6: [[13.8,28,15],[17.5,26.6,30]],
  7: [[87.7,54,13],[86.6,55.8,26]],
  8: [[10.2,67,14],[16.4,68.4,28]],
  9: [[27.8,46.2,11],[56.5,37,24]],
  10: [[89.5,43,11],[82.9,38.2,24]],
  11: [[71.2,61.6,13],[50,57.4,36]],
  12: [[91.7,69.6,13],[85.6,75,26]],
  13: [[72.7,46.6,10],[88.8,48.4,22]],
  14: [[25,72.8,13],[12.4,75.4,25]],
  15: [[88.8,28,14],[84.4,26.7,26]],
  16: [[77,73.2,12],[85.2,68.3,28]],
  17: [[72.2,30,14],[50.6,26.4,32]],
  20: [[50.1,56,14],[50.3,64,28]],
  22: [[50.1,16.4,20],[52.4,12.3,42]],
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

// By day the overview is ink on pale paper: light needs a darker brush to be seen there.
export const onPaper = S => !!S.grand && !S.scene && S.hour !== 4 && S.climate !== 5;
