const router = require('express').Router();
const db = require('../config/db');
const gallery = require('../sect/gallery');
const brands = require('../config/brand');
const { seconds, rankIndex, validDate } = require('../utils/progress');
const number = (min, max) => (n) => Number.isInteger(n) && n >= min && n <= max;
const text = (max) => (v) => typeof v === 'string' && v.length <= max && !v.includes('\x00');
const bool = (v) => typeof v === 'boolean';
const choice =
  (...values) =>
  (v) =>
    values.includes(v);
const species = number(0, 11),
  form = number(0, 2);
const shared = { species, form, notice: text(480) };
const personal = {
  mode: choice('map', 'gallery', 'place'),
  place: number(1, 19),
  focus: number(0, 1000),
  zoom: number(100, 300),
  vertical: number(0, 1000),
  seen: bool,
  greetings: bool,
  lamp: number(0, 5),
  vase: number(0, 3),
  scroll: number(0, 30),
  companion: number(-1, 11),
  guard: number(-2, 11),
  form,
  door: bool,
  hour: number(0, 4),
  climate: number(0, 5),
  season: number(0, 4),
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
 u.gallery_home AS home, s.settings AS shared, s.revision AS version
 FROM users u CROSS JOIN sanctuary_defaults s
 WHERE s.id=1 AND u.id=$1 AND u.auth_version=$2`,
    [user.id, user.auth_version],
  );
  return r;
}
router.get('/tong-mon', async (req, res) => {
  const v = await state(req.user);
  if (!v) return res.sendStatus(401);
  const row = await db.one("SELECT data->>'name' AS name FROM mountain WHERE id=1");
  const name = row?.name && row.name !== brands.vi.name ? row.name : res.locals.brand.name;
  const saved = gallery.valid(v.home) ? v.home : 0;
  const mode = v.prefs.mode || (saved ? 'gallery' : 'map');
  const request = Number(req.query.gallery);
  const override = gallery.valid(request);
  const album = override || (!Object.hasOwn(req.query, 'map') && mode === 'gallery');
  const elapsed = seconds(req.user.clock_start);
  const entry = {
    ...v,
    mode,
    home: override ? request : saved,
    saved,
    works: gallery.paintings(res.locals.en),
    elapsed,
    running: !!req.user.clock_start,
    tier: rankIndex(elapsed / 86400),
    map: Object.hasOwn(req.query, 'map'),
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
router.post(['/api/retreat', '/api/retreat/shared', '/api/gallery/home'], async (req, res) => {
  if (!req.is('json')) return res.sendStatus(400);
  const { account, rev, changes, home, reset } = req.body || {};
  if (account !== req.user.id) return res.sendStatus(409);
  const communal = req.path.endsWith('/shared'),
    album = req.path.endsWith('/home');
  if (communal && !req.user.is_admin) return res.sendStatus(403);
  if (!(album && rev === undefined) && !number(0, 2147483647)(rev)) return res.sendStatus(400);
  const patch = album ? { mode: reset === true ? 'map' : 'gallery' } : changes;
  if ((album && !gallery.valid(home)) || !valid(patch, communal ? shared : personal))
    return res.sendStatus(400);
  const params = [JSON.stringify(patch), account, req.user.auth_version, rev ?? null];
  let query;
  if (communal) {
    query = `UPDATE sanctuary_defaults SET settings=settings||$1::jsonb, revision=revision+1
    WHERE id=1 AND revision=$4 AND EXISTS (SELECT 1 FROM users WHERE id=$2 AND auth_version=$3 AND is_admin) RETURNING revision`;
  } else {
    params.push(album ? home : null);
    query = `UPDATE users SET retreat=retreat||$1::jsonb,retreat_rev=retreat_rev+1,gallery_home=COALESCE($5,gallery_home)
   WHERE id=$2 AND auth_version=$3 AND (( $4::int IS NULL AND NOT (retreat ? 'place') AND NOT (retreat ? 'seen') ) OR retreat_rev=$4) RETURNING retreat_rev`;
  }
  const ok = await db.one(query, params);
  if (!ok) return res.sendStatus(409);
  const current = await state(req.user);
  if (!current) return res.sendStatus(401);
  res.json(current);
});
module.exports = router;
