const router = require('express').Router();
const db = require('../config/db');
const gallery = require('../sect/gallery');
const brands = require('../config/brand');
const { seconds, rankIndex, validDate } = require('../utils/progress');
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
async function state(user) {
  const r = await db.one(
    `SELECT u.id AS account, u.retreat AS prefs, u.retreat_rev AS rev,
 s.settings AS shared, s.revision AS version
 FROM users u CROSS JOIN sanctuary_defaults s
 WHERE s.id=1 AND u.id=$1 AND u.auth_version=$2`,
    [user.id, user.auth_version],
  );
  // Older databases can contain a room, painting and camera pose. Ignore them on all devices.
  if (r)
    r.prefs = Object.fromEntries(Object.entries(r.prefs || {}).filter(([k]) => Object.hasOwn(personal, k)));
  return r;
}
router.get('/tong-mon', async (req, res) => {
  const v = await state(req.user);
  if (!v) return res.sendStatus(401);
  const row = await db.one("SELECT data->>'name' AS name FROM mountain WHERE id=1");
  const name = row?.name && row.name !== brands.vi.name ? row.name : res.locals.brand.name;
  const request = Number(req.query.gallery);
  const album = gallery.valid(request);
  const elapsed = seconds(req.user.clock_start);
  const entry = {
    ...v,
    home: album ? request : 0,
    works: gallery.paintings(res.locals.en),
    elapsed,
    running: !!req.user.clock_start,
    tier: rankIndex(elapsed / 86400),
  };
  res.render(album ? 'mountain' : 'valley', { ...entry, entry, title: 'Tông Môn', name });
});
router.use('/api/tong-mon', (req, res) => res.status(410).json({ retired: true }));
router.get('/api/retreat', async (req, res) => {
  req.session = null;
  const s = await state(req.user);
  if (!s) return res.sendStatus(401);
  res.json(s);
});
router.get('/api/retreat/texts', async (req, res) => {
  const books = await db.rows('SELECT id,ten,loai,noi_dung FROM cong_phap ORDER BY thu_tu,id');
  res.json([...books, ...req.app.locals.basicTexts(res.locals.tr).map((v, i) => ({ ...v, id: -1 - i }))]);
});
router.get('/api/retreat/days/:month', async (req, res) => {
  const m = req.params.month;
  if (!validDate(m + '-01') || String(req.user.id) !== req.query.account) return res.sendStatus(400);
  const rows = await db.rows(
    "SELECT date FROM entries WHERE user_id=$1 AND date >= $2::date AND date < $2::date + interval '1 month'",
    [req.user.id, m + '-01'],
  );
  res.json(rows.map((r) => r.date));
});
router.post('/api/gallery/home', (req, res) => res.sendStatus(410));
router.post(['/api/retreat', '/api/retreat/shared'], async (req, res) => {
  if (!req.is('json')) return res.sendStatus(400);
  const { account, rev, changes } = req.body || {};
  if (account !== req.user.id) return res.sendStatus(409);
  const communal = req.path.endsWith('/shared');
  if (communal && !req.user.is_admin) return res.sendStatus(403);
  if (!number(0, 2147483647)(rev) || !valid(changes, communal ? shared : personal))
    return res.sendStatus(400);
  const lead = communal ? 'species' : 'guard';
  if (Object.hasOwn(changes, 'retinue')) {
    const others = changes.retinue.map(([id]) => id);
    if (
      !Object.hasOwn(changes, lead) ||
      (changes[lead] < 0 && others.length) ||
      new Set([changes[lead], ...others]).size !== others.length + 1
    )
      return res.sendStatus(400);
  } else if (Object.hasOwn(changes, lead)) {
    changes.retinue = [];
  }
  const params = [JSON.stringify(changes), account, req.user.auth_version, rev];
  let query;
  if (communal) {
    query = `UPDATE sanctuary_defaults SET settings=settings||$1::jsonb, revision=revision+1
    WHERE id=1 AND revision=$4 AND EXISTS (SELECT 1 FROM users WHERE id=$2 AND auth_version=$3 AND is_admin) RETURNING revision`;
  } else {
    query = `UPDATE users SET retreat=retreat||$1::jsonb,retreat_rev=retreat_rev+1
    WHERE id=$2 AND auth_version=$3 AND retreat_rev=$4 RETURNING retreat_rev`;
  }
  const ok = await db.one(query, params);
  if (!ok) return res.sendStatus(409);
  const current = await state(req.user);
  if (!current) return res.sendStatus(401);
  res.json(current);
});
module.exports = router;
