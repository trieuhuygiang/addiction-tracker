const gallery = require('./gallery');
const number = (min, max) => (n) => Number.isInteger(n) && n >= min && n <= max;
const text = (max) => (v) => typeof v === 'string' && v.length <= max && !v.includes('\x00');
const bool = (v) => typeof v === 'boolean';
const lastSpecies = gallery.paintings(false).length - 20;
const species = number(0, lastSpecies),
  form = number(0, 2);
// The lead remains compatible with existing clients. Up to three distinct
// companions are stored together with it in the same revision-checked write.
const retinue = (list) =>
  Array.isArray(list) &&
  list.length <= 3 &&
  list.every((pair) => Array.isArray(pair) && pair.length === 2 && species(pair[0]) && form(pair[1]));
const shared = { species, form, retinue, notice: text(480) };
// A prop stores a kind, its centre on the 1672 × 941 painting, its width and a flip flag.
// No asset URLs, CSS, markup or camera coordinates are accepted from clients.
const ornament = (item) =>
  Array.isArray(item) &&
  item.length === 5 &&
  number(0, 8)(item[0]) &&
  number(0, 1672)(item[1]) &&
  number(0, 941)(item[2]) &&
  number(28, 300)(item[3]) &&
  bool(item[4]);
const personal = {
  havenName: text(36),
  welcome: text(140),
  badge: number(0, 8),
  ornaments: (items) => Array.isArray(items) && items.length <= 24 && items.every(ornament),
  ferry: bool,
  cranes: bool,
  pilgrims: bool,
  swords: bool,
  markers: number(0, 3),
  seen: bool,
  greetings: bool,
  lamp: number(0, 5),
  vase: number(0, 3),
  scroll: number(0, lastSpecies + 19),
  companion: number(-1, lastSpecies),
  guard: number(-2, lastSpecies),
  retinue,
  form,
  door: bool,
  hour: number(0, 4),
  climate: number(0, 12),
  spell: number(0, 8),
  season: number(0, 4),
  haze: number(0, 3),
  light: bool,
  reduce: bool,
  quiet: bool,
  music: bool,
  nature: bool,
  sound: bool,
  book: number(-3, 2147483647),
  page: number(0, 10000),
  wish: text(240),
};
function valid(data, rules) {
  return (
    data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.keys(data).length > 0 &&
    Object.entries(data).every(([k, v]) => Object.hasOwn(rules, k) && rules[k](v))
  );
}
module.exports = { number, personal, shared, valid };
