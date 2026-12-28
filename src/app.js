const express = require('express');
const path = require('node:path');
const session = require('express-session');
const Store = require('connect-pg-simple')(session);
const db = require('./config/db');
const { getTodayString, DEFAULT_TIMEZONE } = require('./utils/dateUtils');
const { localize } = require('./i18n');
const app = express();
const landscapes = require('./landscapes');
const access = require('./utils/unlocks');
app.locals.basicTexts = require("./sect/texts");
app.locals.gates = access.gates;
app.locals.rewards = access.rewards;
app.locals.landscapes = landscapes;
app.locals.brand = require('./config/brand').vi;
const sessionName = 'connect.sid';
const cookieOptions = { secure: process.env.USE_HTTPS === 'true', httpOnly: true, sameSite: 'lax' };
app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
for (const font of ['eb-garamond', 'be-vietnam-pro']) {
  app.use(
    '/fonts/' + font,
    express.static(path.join(__dirname, '../node_modules/@fontsource', font, 'files')),
  );
}
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(require('cookie-parser')());
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(
  session({
    name: sessionName,
    store: new Store({ pool: db }),
    secret: db.secret(),
    resave: false,
    saveUninitialized: false,
    // Keep the browser and database expiry in sync on each visit.
    rolling: true,
    unset: 'keep',
    cookie: cookieOptions,
  }),
);
Object.assign(app.locals, require('./utils/progress'), {
  // Existing clients use counter_kiln as the identifier for any illustrated clock.
  living: new Set(require('./living.json')),
  designs: { ...require('./frames.json'), ...require('./kilns.json') },
  digitFonts: require('./digit-fonts.json'),
  themes: {
    ancient: 'Theo mặt đồng hồ',
    golden: 'Kim quang',
    sunset: 'Tà dương',
    sakura: 'Đào hoa',
    blood: 'Huyết nguyệt',
    emberfox: 'Hỏa ngọc',
    spirit: 'Linh hỏa',
    peacock: 'Khổng tước',
    frost: 'Huyền băng',
    aurora: 'Cực quang',
    galaxy: 'Ngân hà',
    rainbow: 'Thất sắc',
    modern: 'Bạch ngọc',
    neon: 'Tử điện',
    minimal: 'Ngân sương',
    ocean: 'Bích hải',
    forest: 'Thanh trúc',
    fire: 'Xích diễm',
  },
});
// Passive reads must not renew an idle session, change its timezone or consume a notice.
app.get('/api/appearance', async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  const { userId, version } = req.session;
  req.session = null; // unset: keep leaves the authenticated session in the store.
  if (!userId) return res.sendStatus(401);
  const row = await db.one(
    `SELECT id, is_admin, clock_start, site_theme, counter_face, counter_kiln, counter_theme, counter_font FROM users
     WHERE id=$1 AND auth_version=$2`,
    [userId, version],
  );
  if (!row) return res.sendStatus(401);
  const u = access.effective(row);
  res.json({
    account: u.id,
    theme: u.site_theme,
    face: u.counter_face,
    kiln: u.counter_kiln,
    color: u.counter_theme,
    font: u.counter_font,
    tier: u.tier,
  });
});
app.use(async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const guestLanguage = req.cookies.guest_language === 'en' ? 'en' : 'vi';
  localize(res, guestLanguage);
  if (req.method === 'POST' && req.get('sec-fetch-site') === 'cross-site')
    return res.sendStatus(403);
  let zone = DEFAULT_TIMEZONE;
  try {
    if (req.cookies.timezone)
      zone = new Intl.DateTimeFormat('vi', { timeZone: req.cookies.timezone }).resolvedOptions()
        .timeZone;
  } catch {}
  const prefs = await db.one(
    "SELECT setting_value FROM global_settings WHERE setting_key='background_video_enabled'",
  );
  Object.assign(res.locals, {
    user: null,
    zone,
    today: getTodayString(zone),
    route: req.path.replace(/\/$/, '') || '/',
    error: null,
    notice: req.session.notice || null,
    motion: prefs?.setting_value !== 'false',
  });
  if (req.session.notice) delete req.session.notice;
  res.go = (url, msg) => {
    if (msg) req.session.notice = msg;
    res.redirect(303, url);
  };
  res.fail = (msg, status = 400) =>
    res.status(status).render('error', { title: 'Không thể thực hiện', error: msg });
  res.endSession = (url) => {
    res.clearCookie(sessionName, cookieOptions);
    req.session.destroy((err) => (err ? next(err) : res.redirect(url)));
  };
  if (req.session.userId) {
    const u = await db.one(
      `SELECT id,username,is_admin,clock_start,counter_theme,counter_font,counter_face,counter_kiln,
              auth_version,time_zone,language,site_theme FROM users WHERE id=$1`,
      [req.session.userId],
    );
    if (u && u.auth_version === req.session.version) {
      res.locals.user = req.user = access.effective(u);
      localize(res, u.language);
      if (u.time_zone !== zone)
        await db.query('UPDATE users SET time_zone=$1 WHERE id=$2', [zone, u.id]);
    } else {
      // The account was removed or its credentials changed.
      res.clearCookie(sessionName, cookieOptions);
      return req.session.regenerate(next);
    }
  }
  next();
});
// The guest cookie never overrides a signed-in account. Reject stale tabs.
app.post('/language', async (req, res) => {
  const { language, account, back } = req.body || {};
  if (!['vi', 'en'].includes(language)) return res.fail('Ngôn ngữ không hợp lệ.');
  if (account !== String(req.user?.id || 'guest'))
    return res.fail('Tài khoản đã thay đổi. Hãy tải lại trang.', 409);
  if (req.user) {
    const updated = await db.query(
      'UPDATE users SET language=$1 WHERE id=$2 AND auth_version=$3 RETURNING id',
      [language, req.user.id, req.user.auth_version],
    );
    if (!updated.rows.length) return res.fail('Hãy đăng nhập lại.', 401);
  } else {
    res.cookie('guest_language', language, { ...cookieOptions, maxAge: 365 * 86400000 });
  }
  const safe = typeof back === 'string' && /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(back);
  res.redirect(303, safe ? back : '/');
});
app.get('/', (req, res) =>
  req.user ? res.redirect('/dashboard') : res.render('index', { title: 'Trang chủ' }),
);
app.get('/canh-gioi', (req, res) => res.render('ranks', { title: 'Cảnh giới' }));
app.use(require('./routes/auth'));
app.use((req, res, next) => (req.user ? next() : res.redirect('/login')));
app.post('/api/site-theme', async (req, res) => {
  const { account, theme } = req.body || {};
  if (account !== String(req.user.id)) return res.sendStatus(409);
  if (typeof theme !== 'string' || !Object.hasOwn(landscapes, theme)) return res.sendStatus(400);
  const result = await access.save(req.user, 'site', theme);
  if (result.status !== 200) return res.status(result.status).json({ required: result.required });
  res.json({ account, theme: result.user.site_theme });
});
app.use(require('./routes/journal'));
app.use(require('./routes/mountain'));
app.use(require('./routes/sect'));
app.use((req, res) => res.fail('Không tìm thấy trang.', 404));
app.use((err, req, res, next) => {
  console.error(err.message);
  if (res.headersSent) return next(err);
  if (!res.fail)
    return res
      .status(500)
      .send(res.locals.tr?.('Không thể kết nối dữ liệu.') || 'Không thể kết nối dữ liệu.');
  res.fail(
    err.code === '23505'
      ? 'Tên đăng nhập hoặc email đã được dùng.'
      : 'Có lỗi khi xử lý yêu cầu. Hãy thử lại.',
    500,
  );
});
module.exports = app;
