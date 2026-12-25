// The guardians on duty, seen from indoors and from the terraces. They are painted into
// a small sheet, then placed between the mountains and the clouds of the relief scene.
import { spirit, texture } from './spirit.js?v=16.0.0';
import { behavior, journey } from './life.js?v=16.0.0';
const { sin, cos, max, min, exp, ceil, hypot, PI } = Math;
const room = 1.72; // a cell leaves space for wings, tails and the leap
export const teamOf = (S) =>
  S.species >= 0 && S.fx !== 'voyage' ? [[S.species, S.form], ...(S.retinue || [])].slice(0, 4) : [];
// One pose per guardian, in pixels of the painting. The same data serves drawing and touch.
export function gather(S, conf, size, t, dt = 0) {
  const team = conf.perch ? teamOf(S) : [],
    spots = conf.perch?.[team.length - 1],
    parts = (S.vistaParts ??= []);
  if (!spots) return [];
  const list = [];
  for (let j = 0; j < team.length; j++) {
    const [i, f] = team[j],
      body = texture('beast' + i + '-' + f);
    if (!body) continue;
    const [sx, sy, width, z, order, haze] = spots[j],
      part = (parts[j] ??= {}),
      key = S.scene + '/' + i + '/' + f;
    if (part.key !== key) Object.assign(part, { key, since: t, look: { horizontal: 0, vertical: 0, interest: 0 } });
    const pet = S.vistaPet?.slot === j ? (t - S.vistaPet.at) / 2.4 : 1,
      greeting = !S.calm && pet >= 0 && pet < 1,
      time = S.calm ? 0 : t - part.since + j * 2.9 + 0.6,
      look = { ...part.look, greet: greeting ? pet : -1 },
      react = greeting ? sin(PI * pet) : 0,
      move = behavior(i, f, time, react, S.calm ? null : look);
    move.vista = true;
    const ratio = body.naturalHeight / max(body.naturalWidth, body.naturalHeight),
      way = journey(j, time, S.calm),
      dir = sx < size / 2 !== way.turned ? -1 : 1,
      air = move.air,
      d = width * [0.78, 0.92, 1.04][f] * (0.96 + 0.06 * (move.zoom - 1)),
      // The painting faces left; a traveller always moves the way it is facing.
      x = sx - dir * width * (0.62 * way.along + 0.05 * move.x),
      y = sy + width * (0.16 * move.y - (air ? 0.12 : 0.07) * way.rise + 0.07);
    move.veil = way.veil;
    move.shown = way.alpha;
    if (dt && !S.calm) {
      // A curious glance toward the visitor's hand.
      const k = 1 - exp(-dt * 4),
        c = S.cursor && S.vistaCursor,
        dx = c ? (c[0] - x) / d : 0,
        dy = c ? (c[1] - y) / d : 0,
        w = c ? min(1, max(0, 1.6 - hypot(dx, dy))) : 0;
      part.look.interest += (w * 0.8 - part.look.interest) * k;
      part.look.horizontal += (max(-1, min(1, 1.5 * dx * dir)) * w - part.look.horizontal) * k;
      part.look.vertical += (max(-1, min(1, dy)) * w - part.look.vertical) * k;
    }
    const born = S.calm ? 1 : min(1, (t - part.since) / 1.4);
    list.push({
      slot: j,
      species: i,
      form: f,
      x,
      y,
      d,
      dir,
      z,
      order,
      haze,
      air,
      ratio,
      move,
      look,
      react,
      time,
      alpha: born * (2 - born) * max(way.alpha, min(1, way.veil * 1.4)),
    });
  }
  return list;
}
const sheet = document.createElement('canvas');
const pen = sheet.getContext('2d');
let turn = 0;
export const cells = (n) => (n > 1 ? 2 : 1);
// Returns the sheet when it has been repainted. Pairs and larger groups run at half rate.
export function paint(S, list, scale) {
  const n = list.length,
    cols = cells(n);
  turn++;
  const biggest = max(...list.map((p) => p.d)) * room * scale;
  const cell = min(cols > 1 ? 560 : 760, max(160, ceil(biggest / 32) * 32));
  const side = cell * cols;
  const resized = sheet.width !== side;
  if (resized) sheet.width = sheet.height = side;
  else if (n > 1 && turn % 2 && !S.calm) return null;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, side, side);
  list.forEach((p, k) => {
    const s = cell / (p.d * room);
    pen.save();
    pen.beginPath();
    pen.rect((k % cols) * cell, ((k / cols) | 0) * cell, cell, cell);
    pen.clip();
    pen.setTransform(s, 0, 0, s, ((k % cols) + 0.5) * cell, (((k / cols) | 0) + 0.5) * cell);
    spirit(pen, p.species, p.form, 0, 0, p.d, p.time, p.react, p.dir, p.look, false, p.move);
    pen.restore();
  });
  return sheet;
}
export const reach = room;
// Canvas-only devices see the same company through the open window, without the clouds.
export function through(c, S, conf, size, t, windowPath) {
  const list = gather(S, conf, size, t);
  c.save();
  c.clip(windowPath);
  for (const p of list.sort((a, b) => a.z - b.z)) {
    c.globalAlpha = p.alpha * (1 - p.haze * 0.6);
    spirit(c, p.species, p.form, p.x, p.y, p.d, p.time, p.react, p.dir, p.look, S.prefs.light, p.move);
  }
  c.restore();
  return list;
}
