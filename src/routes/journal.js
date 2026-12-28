const router = require('express').Router();
const db = require('../config/db');
const access = require('../utils/unlocks');
const { stats, seconds, validDate } = require('../utils/progress');

router.get(['/dashboard', '/summary'], async (req, res) => {
  const entries = await db.rows(
    'SELECT date,had_leakage,failure_level,note FROM entries WHERE user_id=$1 ORDER BY date DESC',
    [req.user.id],
  );
  const summary = req.path === '/summary';
  const best = summary
    ? await db.one('SELECT MAX(duration_seconds) AS best FROM clock_history WHERE user_id=$1', [
        req.user.id,
      ])
    : null;
  res.render(summary ? 'summary' : 'dashboard', {
    title: summary ? 'Thống kê' : 'Đạo tràng',
    entries,
    info: stats(entries, res.locals.today),
    best: Math.max(best?.best || 0, seconds(req.user.clock_start)),
  });
});
router.get(['/entries', '/entries/:date'], async (req, res) => {
  const day = req.params.date || res.locals.today;
  if (!validDate(day) || day > res.locals.today)
    return res.fail('Hãy chọn hôm nay hoặc một ngày trước đó.');
  const entry = await db.one(
    'SELECT id,had_leakage,failure_level,note FROM entries WHERE user_id=$1 AND date=$2',
    [req.user.id, day],
  );
  res.render('entries', { title: 'Nhật ký', entry, day });
});
router.post(['/entries', '/entries/quick'], async (req, res) => {
  const day = req.body.date;
  if (!validDate(day) || day > res.locals.today) return res.fail('Ngày ghi chép không hợp lệ.');
  if (!/^[012]$/.test(String(req.body.failureLevel))) return res.fail('Hãy chọn trạng thái.');
  const code = Number(req.body.failureLevel),
    quick = req.path === '/entries/quick';
  // Keep the automatic marker stable across language changes.
  let note = req.body.note;
  const automatic = 'Tự động ghi nhận';
  if (!quick && res.locals.en && note === res.locals.tr(automatic)) {
    const previous = await db.one('SELECT note FROM entries WHERE user_id=$1 AND date=$2', [
      req.user.id,
      day,
    ]);
    if (previous?.note === automatic) note = automatic;
  }
  await db.query(
    `INSERT INTO entries(user_id,date,had_leakage,failure_level,note)
    VALUES ($1,$2,$3,$4,$5) ON CONFLICT (user_id,date) DO UPDATE SET
    had_leakage=$3,failure_level=$4,updated_at=NOW()${quick ? '' : ',note=$5'}`,
    [req.user.id, day, code > 0, code, note || null],
  );
  res.go(quick ? '/dashboard' : '/entries/' + day, 'Đã lưu ghi chép.');
});
router.post('/entries/:id/delete', async (req, res) => {
  await db.query('DELETE FROM entries WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.go('/dashboard', 'Đã xóa ghi chép.');
});
router.post(['/entries/relapse', '/entries/reset-all'], async (req, res) => {
  await db.query(
    `WITH old AS (DELETE FROM entries WHERE user_id=$1 RETURNING date)
    INSERT INTO streak_history(user_id,streak_days,start_date,end_date)
    SELECT $1,count(*)::int,min(date),$2 FROM old HAVING count(*)>0`,
    [req.user.id, res.locals.today],
  );
  res.go('/history', 'Đã lưu tổng số ngày và xóa nhật ký cũ.');
});

router.get(
  ['/calendar', '/calendar/year', '/calendar/year/:year', '/calendar/:year/:month'],
  async (req, res) => {
    const [y, m] = res.locals.today.split('-').map(Number);
    const year = Number(req.params.year ?? y),
      month = Number(req.params.month ?? m);
    if (
      !Number.isInteger(year) ||
      year < 1000 ||
      year > 9999 ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    )
      return res.fail('Tháng hoặc năm không hợp lệ.');
    const annual = req.path.startsWith('/calendar/year');
    const days = await db.rows(
      'SELECT date,had_leakage,failure_level FROM entries WHERE user_id=$1 AND date BETWEEN $2 AND $3 ORDER BY date DESC',
      [req.user.id, year + '-01-01', year + '-12-31'],
    );
    const months = annual ? Array.from({ length: 12 }, (_, i) => i + 1) : [month];
    const records = Object.fromEntries(days.map((e) => [e.date, e]));
    const filtered = annual ? days : days.filter((e) => Number(e.date.slice(5, 7)) === month);
    res.render('calendar', {
      title: 'Lịch tu luyện',
      records,
      annual,
      months,
      year,
      month,
      info: stats(filtered, res.locals.today),
    });
  },
);

router.post('/clock/start', async (req, res) => {
  await db.query(
    'UPDATE users SET clock_start=NOW(),real_clock_start=NOW() WHERE id=$1 AND clock_start IS NULL',
    [req.user.id],
  );
  res.go('/dashboard');
});
router.post('/clock/edit', async (req, res) => {
  const { days, hours, minutes } = req.body;
  if (
    ![days, hours, minutes].every((v) => /^\d+$/.test(v)) ||
    days > 24000 ||
    hours > 23 ||
    minutes > 59
  )
    return res.fail('Thời gian không hợp lệ.');
  await db.query(
    "UPDATE users SET clock_start=$1,real_clock_start=GREATEST(real_clock_start,$1::timestamp AT TIME ZONE 'UTC') WHERE id=$2 AND clock_start IS NOT NULL",
    [new Date(Date.now() - (days * 86400 + hours * 3600 + minutes * 60) * 1000), req.user.id],
  );
  res.go('/dashboard', 'Đã chỉnh bộ đếm.');
});
router.post('/clock/reset', async (req, res) => {
  const id = req.user.id;
  await db.transaction(async (tx) => {
    const {
      rows: [u],
    } = await tx.query('SELECT clock_start FROM users WHERE id=$1 FOR UPDATE', [id]);
    if (!u.clock_start) return;
    await tx.query(
      'INSERT INTO clock_history(user_id,duration_seconds,start_time,end_time) VALUES($1,$2,$3,NOW())',
      [id, seconds(u.clock_start), u.clock_start],
    );
    await tx.query(
      `INSERT INTO entries(user_id,date,had_leakage,failure_level) VALUES($1,$2,true,2)
      ON CONFLICT (user_id,date) DO UPDATE SET had_leakage=true,failure_level=2,updated_at=NOW()`,
      [id, res.locals.today],
    );
    await tx.query('UPDATE users SET clock_start=NULL,real_clock_start=NULL WHERE id=$1', [id]);
  });
  res.go('/dashboard', 'Đã lưu lượt tu luyện. Hôm nay được ghi là Thất thủ.');
});
for (const clock of [true, false]) {
  const path = clock ? '/clock-history' : '/history',
    base = clock ? path : '/streak-history';
  const table = clock ? 'clock_history' : 'streak_history';
  router.get(path, async (req, res) => {
    const items = await db.rows('SELECT * FROM ' + table + ' WHERE user_id=$1 ORDER BY id DESC', [
      req.user.id,
    ]);
    res.render('history', {
      title: clock ? 'Lịch sử bộ đếm' : 'Lịch sử nhật ký',
      items,
      clock,
      base,
    });
  });
  router.post([base + '/:id/delete', base + '/delete-all'], async (req, res) => {
    const id = req.params.id;
    await db.query(
      'DELETE FROM ' + table + ' WHERE user_id=$1' + (id ? ' AND id=$2' : ''),
      id ? [req.user.id, id] : [req.user.id],
    );
    res.go(path, 'Đã xóa lịch sử đã chọn.');
  });
}
function appearance(user) {
  return { account: user.id, face: user.counter_face, kiln: user.counter_kiln };
}
router.get('/api/clock-appearance', (req, res) => res.json(appearance(req.user)));
router.post('/api/clock-appearance', async (req, res) => {
  const { face, kiln, account } = req.body || {};
  // An old tab may still show the dashboard of a previous account.
  if (account !== undefined && String(account) !== String(req.user.id))
    return res
      .status(409)
      .json({ error: res.locals.tr('Tài khoản đã thay đổi. Hãy tải lại trang.') });
  if (
    !['kiln', 'circle'].includes(face) ||
    (kiln !== undefined &&
      (face !== 'kiln' || typeof kiln !== 'string' || !Object.hasOwn(req.app.locals.designs, kiln)))
  )
    return res.status(400).json({ error: res.locals.tr('Mẫu đồng hồ không hợp lệ.') });
  // Switching faces alone must preserve the account's latest kiln selection.
  const result = await access.save(req.user, 'clock', kiln, face);
  if (result.status !== 200) return res.status(result.status).json({ required: result.required });
  res.json(appearance(result.user));
});
router.post('/api/counter-theme', async (req, res) => {
  const { account, theme } = req.body || {};
  if (account !== undefined && String(account) !== String(req.user.id))
    return res.fail('Tài khoản đã thay đổi. Hãy tải lại trang.', 409);
  if (typeof theme !== 'string' || !Object.hasOwn(req.app.locals.themes, theme))
    return res.fail('Màu không hợp lệ.');
  const result = await access.save(req.user, 'color', theme);
  if (result.status !== 200) {
    if (req.is('json')) return res.status(result.status).json({ required: result.required });
    return res.fail(
      res.locals.en
        ? 'This colour is locked. Check your realm.'
        : 'Màu này chưa mở khóa. Hãy kiểm tra cảnh giới.',
      result.status,
    );
  }
  if (req.is('json')) return res.json({ success: true, counterTheme: theme });
  res.go('/dashboard');
});
router.post('/api/clock-digits', async (req, res) => {
  const { account, theme, font } = req.body || {};
  if (String(account) !== String(req.user.id))
    return res
      .status(409)
      .json({ error: res.locals.tr('Tài khoản đã thay đổi. Hãy tải lại trang.') });
  const { themes, digitFonts } = req.app.locals;
  const known = (list, id) => id === undefined || (typeof id === 'string' && Object.hasOwn(list, id));
  if ((theme === undefined && font === undefined) || !known(themes, theme) || !known(digitFonts, font))
    return res.status(400).json({ error: res.locals.tr('Kiểu số không hợp lệ.') });
  const result = await access.save(req.user, 'digits', theme, font);
  if (result.status !== 200) return res.status(result.status).json({ required: result.required });
  const { id, counter_theme: color, counter_font: saved } = result.user;
  res.json({ account: id, color, font: saved });
});
router.get('/api/counter-theme', (req, res) =>
  res.json({ success: true, counterTheme: req.user.counter_theme }),
);
module.exports = router;
