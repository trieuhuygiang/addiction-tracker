const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { once } = require('node:events');

// Never connect to the user's database or read project secrets during tests.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dao-test-'));
process.chdir(tmp);
Object.assign(process.env, {
  DATABASE_URL: '',
  DB_NAME: '',
  DB_HOST: '',
  NODE_ENV: 'test',
  USE_HTTPS: 'false',
  DATA_DIR: tmp,
});
const db = require('../src/config/db');
const {
  stats,
  ranks,
  rankIndex,
  validDate,
  autoTrack,
  duration,
  scene,
} = require('../src/utils/progress');
const { getTodayString } = require('../src/utils/dateUtils');
test('29 cảnh giới và ngày nhuận', () => {
  assert.equal(ranks.length, 29);
  assert.equal(ranks[rankIndex(1000)].title, 'Tiên Đế');
  assert.equal(validDate('2024-02-29'), true);
  assert.equal(validDate('2025-02-29'), false);
});
test('Năm tranh trang chủ dùng ảnh WebP riêng đủ rộng cho Full HD', () => {
  const template = fs.readFileSync(path.join(__dirname, '../src/views/index.ejs'), 'utf8');
  const images = new Set();
  for (const name of [
    'van-hai',
    'banners/meditate',
    'banners/dragon',
    'banners/sunset',
    'banners/ascend',
  ]) {
    assert.ok(template.includes("'" + name + "'"));
    const file = path.join(__dirname, '../src/public/art', name + '.webp');
    const buf = fs.readFileSync(file);
    assert.equal(buf.toString('ascii', 8, 16), 'WEBPVP8 ');
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    assert.ok(width >= 1920 && height >= 800, name);
    images.add(require('node:crypto').createHash('sha256').update(buf).digest('hex'));
  }
  assert.equal(images.size, 5);
});
test('31 lò và 20 khung Tiên cảnh có hình lớn và ảnh thu nhỏ riêng', () => {
  const kilns = require('../src/kilns.json');
  assert.equal(Object.keys(kilns).length, 31);
  const artwork = require('../src/frames.json');
  assert.equal(Object.keys(artwork).length, 20);
  const all = { ...kilns, ...artwork };
  for (const thumb of [false, true]) {
    const frames = new Set();
    for (const id of Object.keys(all)) {
      const asset = thumb ? 'kilns/' + id + '.webp' : id + '-clock.webp';
      const bytes = fs.readFileSync(path.join(__dirname, '../src/public/art', asset));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      frames.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
    }
    assert.equal(frames.size, 51);
  }
});
test('29 huy hiệu riêng biệt có tên và ý nghĩa song ngữ', () => {
  const { getLanguage } = require('../src/i18n');
  const english = getLanguage('en').ranks;
  const images = new Set();
  for (const [index, rank] of ranks.entries()) {
    assert.equal(english[index].crest, rank.crest);
    assert.ok(rank.sigil && rank.lore);
    assert.notEqual(english[index].sigil, rank.sigil);
    assert.notEqual(english[index].lore, rank.lore);
    const bytes = fs.readFileSync(path.join(__dirname, '../src/public', rank.crest));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    images.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
  }
  assert.equal(images.size, 29);
  assert.equal(new Set(ranks.map((r) => r.sigil)).size, 29);
});
test('Mỗi tầng có tranh riêng và chuyển đúng giây cuối ngày', () => {
  const pictures = new Set();
  for (const [index, rank] of ranks.entries()) {
    assert.ok(rank.art.startsWith('canh-gioi/'));
    assert.ok(rank.alt.length > 10);
    const file = path.join(__dirname, '../src/public/art', rank.art + '.webp');
    const picture = fs.readFileSync(file);
    assert.equal(picture.toString('ascii', 8, 12), 'WEBP');
    pictures.add(require('node:crypto').createHash('sha256').update(picture).digest('hex'));
    assert.equal(scene(rank.days), rank.art);
    assert.equal(rankIndex(rank.days), index);
    if (index) {
      const parts = duration(rank.days * 86400 - 1);
      assert.deepEqual(parts, [rank.days - 1, 23, 59, 59]);
      assert.equal(scene(parts[0]), ranks[index - 1].art);
    }
  }
  assert.equal(pictures.size, 29);
  assert.equal(scene(24000), ranks.at(-1).art);
});

test('Chuỗi qua năm mới và ngày bỏ trống', () => {
  const info = stats(
    ['2026-01-01', '2025-12-31', '2025-12-27'].map((date) => ({ date })),
    '2026-01-01',
  );
  assert.equal(info.current, 2);
  assert.deepEqual(
    info.runs.map((r) => r.length),
    [2, 1],
  );
});

test('Khởi tạo, nhật ký, lịch, bộ đếm, phân quyền, lưu trữ', async (t) => {
  await db.open();
  const server = require('../src/app').listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await db.close();
    process.chdir(os.tmpdir());
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  let cookie = '';
  let setCookie;
  async function send(url, body, status = body ? 303 : 200) {
    const r = await fetch('http://127.0.0.1:' + server.address().port + url, {
      method: body ? 'POST' : 'GET',
      headers: { cookie: cookie + '; timezone=Asia%2FHo_Chi_Minh' },
      body: body ? new URLSearchParams(body) : undefined,
      redirect: 'manual',
    });
    const text = await r.text();
    setCookie = r.headers.get('set-cookie') || '';
    if (setCookie) cookie = setCookie.split(';')[0];
    assert.equal(r.status, status, url + ' ' + text.slice(-300));
    return text;
  }
  await t.test('Tên website và tên mặc định khi nâng cấp', async () => {
    const home = await send('/');
    assert.match(home, /<title>Trang chủ · Lưu Tinh Thánh Tông<\/title>/);
    assert.match(home, /Lưu Tinh<br><em>Thánh Tông<\/em>/);
    assert.doesNotMatch(home, /Cố Tinh/);
    const legacy = { name: 'Cố Tinh Đạo Tông', news: 'Thông báo riêng', xp: 15 };
    await db.query("DELETE FROM global_settings WHERE setting_key='sect_name_v722'");
    await db.query('UPDATE mountain SET data=$1 WHERE id=1', [JSON.stringify(legacy)]);
    await db.close();
    await db.open();
    assert.deepEqual((await db.one('SELECT data FROM mountain WHERE id=1')).data, {
      ...legacy,
      name: 'Lưu Tinh Thánh Tông',
    });
    await db.query("UPDATE mountain SET data='{}' WHERE id=1");
  });
  await send('/api/clock-appearance', null, 302);
  await send('/api/clock-appearance', { face: 'kiln', kiln: 'tu-loi' }, 302);
  const account = { username: 'DaoHuu', password: 'example-for-testing' };
  await t.test('Ghi nhớ phiên, hết hạn và đăng xuất', async () => {
    for (const url of ['/login', '/signup']) {
      const html = await send(url);
      assert.match(html, /name="remember"/);
      assert.doesNotMatch(html, /name="remember"\s+checked/);
    }
    assert.doesNotMatch(await send('/'), /href="\/admin"/);
    assert.doesNotMatch(await send('/forgot-password'), /name="remember"/);
    await send('/login', { ...account, remember: 'on' }, 200);
    assert.equal(setCookie, '');
    assert.equal((await db.rows('SELECT * FROM login_history')).length, 0);
    await send('/signup', { ...account, confirmPassword: account.password, remember: 'on' });
    const month = 30 * 86400 * 1000;
    const assertRemembered = () => {
      assert.match(setCookie, /HttpOnly/);
      assert.match(setCookie, /SameSite=Lax/);
      const expiry = Date.parse(setCookie.match(/Expires=([^;]+)/)[1]);
      assert.ok(Math.abs(expiry - Date.now() - month) < 10000);
    };
    assertRemembered();
    await db.query("UPDATE users SET counter_face='circle',counter_kiln='thai-cuc' WHERE id=1");
    await db.close();
    await db.open();
    assert.deepEqual(JSON.parse(await send('/api/clock-appearance')), {
      account: 1,
      face: 'circle',
      kiln: 'thanh-long',
    });
    await send('/api/clock-appearance', { face: 'kiln', kiln: 'chu-tuoc' }, 200);
    await send('/dashboard');
    assertRemembered();
    assert.deepEqual(await db.rows('SELECT via_signup FROM login_history'), [{ via_signup: true }]);
    const saved = await db.one(
      'SELECT EXTRACT(EPOCH FROM (expire::timestamptz - now()))::int AS ttl, sess FROM session',
    );
    assert.ok(Math.abs(saved.ttl * 1000 - month) < 10000);
    assert.ok(!JSON.stringify(saved.sess).includes(account.password));
    const prior = cookie;
    await send('/logout', {}, 302);
    assert.match(setCookie, /Expires=Thu, 01 Jan 1970/);
    cookie = prior;
    await send('/dashboard', null, 302);
    await send('/login', { ...account, remember: 'on' });
    assertRemembered();
    await db.query("UPDATE session SET expire=NOW()-interval '2 days'");
    await send('/dashboard', null, 302);
    await send('/login', { ...account, remember: 'on' });
    await db.query('UPDATE users SET auth_version=auth_version+1');
    await send('/dashboard', null, 302);
    assert.match(setCookie, /Expires=Thu, 01 Jan 1970/);
  });
  await send('/login', account);
  assert.match(setCookie, /connect.sid=/);
  assert.doesNotMatch(setCookie, /Expires=|Max-Age=/);
  await send('/admin', null, 403);
  await send('/users', null, 403);
  assert.doesNotMatch(await send('/dashboard'), /login-detail|data-member=|href="\/admin"/);
  const date = getTodayString('Asia/Ho_Chi_Minh');
  await send('/entries', { date, note: 'Dòng ghi chú', failureLevel: 1 });
  await send('/entries/quick', { date, failureLevel: 0 });
  let entry = await db.one('SELECT * FROM entries');
  assert.equal(entry.note, 'Dòng ghi chú');
  await t.test('Nhật ký chỉ ghi trạng thái và ghi chú', async () => {
    assert.equal(Object.hasOwn(entry, 'has_morning_wood'), false);
    for (const url of ['/entries', '/calendar', '/calendar/year', '/summary']) {
      assert.doesNotMatch(await send(url), /hasMorningWood|cương buổi sáng|morning erection/i);
    }
    await send('/entries/' + date + '/morning-wood', {}, 403);
    assert.equal((await db.one('SELECT count(*)::int AS n FROM entries')).n, 1);
  });
  assert.equal(entry.date, date);
  assert.equal(entry.failure_level, 0);
  assert.equal(await autoTrack(date), 0);
  for (const url of [
    '/dashboard',
    '/entries',
    '/calendar',
    '/calendar/year',
    '/summary',
    '/history',
    '/clock-history',
    '/cong-phap',
    '/canh-gioi',
  ])
    await send(url);
  await send('/clock/start', {});
  const preferences = '/api/clock-appearance';
  await t.test('Đổi lò theo tài khoản và giữ nguyên bộ đếm', async (t) => {
    const before = await db.one('SELECT clock_start,counter_theme FROM users WHERE id=1');
    const original = JSON.parse(await send(preferences));
    assert.deepEqual(original, { account: 1, face: 'kiln', kiln: 'chu-tuoc' });
    const kilns = require('../src/kilns.json');
    assert.equal(Object.keys(kilns).length, 31);
    for (const kiln of Object.keys(kilns)) {
      const result = JSON.parse(await send(preferences, { face: 'kiln', kiln }, 200));
      assert.equal(result.kiln, kiln);
      assert.match(
        await send('/dashboard'),
        new RegExp('class="kiln" src="/art/' + kiln + '-clock.webp"'),
      );
    }
    await t.test('20 khung Tiên cảnh dùng chung bộ đếm, không mang nhãn lò', async () => {
      const frames = require('../src/frames.json');
      for (const [id, label] of Object.entries(frames)) {
        await send(preferences, { face: 'kiln', kiln: id, account: 1 }, 200);
        const dashboard = await send('/dashboard');
        assert.ok(dashboard.includes('src="/art/' + id + '-clock.webp"'));
        assert.ok(dashboard.includes('>' + label + '</button>'));
        assert.ok(!dashboard.includes('>Lò ' + label + '</button>'));
        assert.equal((dashboard.match(/data-kind="frame"/g) || []).length, 20);
      }
      await send(preferences, { face: 'circle' }, 200);
      assert.equal(JSON.parse(await send(preferences)).kiln, 'son-thuy');
      await send(preferences, { face: 'kiln' }, 200);
      assert.equal(JSON.parse(await send(preferences)).kiln, 'son-thuy');
      assert.deepEqual(await db.one('SELECT clock_start,counter_theme FROM users WHERE id=1'), before);
    });
    await send(preferences, { face: 'kiln', kiln: 'van-kiem' }, 200);
    for (const body of [
      {},
      { face: 'kiln', kiln: 'thai-cuc' },
      { face: 'bad' },
      { face: 'kiln', kiln: '__proto__' },
      { face: 'kiln', kiln: '../other' },
      { face: 'circle', kiln: 'chu-tuoc' },
      { face: 'kiln', kiln: 'unknown' },
    ])
      await send(preferences, body, 400);
    await send(preferences, { face: 'kiln', kiln: 'thanh-lien', account: 2 }, 409);
    await send(preferences, { face: 'circle' }, 200);
    assert.deepEqual(JSON.parse(await send(preferences)), {
      account: 1,
      face: 'circle',
      kiln: 'van-kiem',
    });
    assert.match(await send('/dashboard'), /data-style="circle" data-kiln="van-kiem"/);
    await send(preferences, { face: 'kiln' }, 200);
    assert.equal(JSON.parse(await send(preferences)).kiln, 'van-kiem');
    assert.deepEqual(await db.one('SELECT clock_start,counter_theme FROM users WHERE id=1'), before);
    await send(preferences, { face: 'kiln', kiln: 'chu-tuoc' }, 200);
  });
  for (const rank of ranks) {
    await send('/clock/edit', { days: rank.days, hours: 0, minutes: 0 });
    const html = await send('/dashboard');
    assert.ok(html.includes('class="realm-art" src="/art/' + rank.art + '.webp"'));
    assert.ok(html.includes('aria-live="polite">' + rank.title + '</h1>'));
    const crest = 'class="crest" src="' + rank.crest + '"';
    assert.ok(html.includes(crest) && html.indexOf(crest) < html.indexOf('id="rank-title"'));
    const target = html.match(/<span id="target">(.*?)<strong id="percent"/)[1];
    const nextRank = ranks[ranks.indexOf(rank) + 1];
    if (nextRank) assert.ok(target.includes(nextRank.crest) && target.includes(nextRank.title));
    else assert.ok(!target.includes('<img'));
    assert.ok(html.includes('role="timer"'));
    assert.ok(html.includes('data-face="kiln"') && html.includes('data-face="circle"'));
    assert.ok(html.includes('class="seconds-hand"'));
    assert.ok(html.includes('/art/chu-tuoc-clock.webp'));
  }
  await send('/clock/edit', { days: 40, hours: 2, minutes: 30 });
  assert.match(await send('/dashboard'), /Trúc Cơ/);
  await send('/clock/reset', {});
  assert.equal((await db.one('SELECT * FROM entries')).failure_level, 2);
  assert.match(await send('/clock-history'), /40 ngày 2 giờ/);
  await send('/entries/reset-all', {});
  assert.match(await send('/history'), /1 ngày ghi chép/);
  await send('/logout', {}, 302);
  await db.query('UPDATE users SET is_admin=true');
  await send('/login', account);
  await t.test('Quản trị nằm cuối chân trang, sau Cảnh giới và ngoài thanh điều hướng', async () => {
    const html = await send('/dashboard');
    assert.equal(html.match(/href="\/admin"/g)?.length, 1);
    assert.match(html, /<footer[^>]*>[^]*href="\/canh-gioi"[^]*href="\/admin"[^>]*>Quản trị<[^]*<\/footer>/);
    assert.doesNotMatch(await send('/admin'), /minlength=/);
  });

  await send('/cong-phap/create', { ten: 'Tâm pháp', noi_dung: 'Thử nghiệm' });
  assert.match(await send('/cong-phap'), /Thử nghiệm/);
  await send('/admin/motion', {});
  await send('/admin/auto-track', { date });
  await send('/admin/users/create', { username: 'DaoHuu2', password: '1', confirmPassword: '1' });
  await t.test('Lịch sử quản trị theo tài khoản, theo thời gian và theo múi giờ', async () => {
    const html = await send('/admin');
    assert.match(html, /Chưa ghi nhận đăng nhập/);
    assert.match(html, /Đăng nhập sau đăng ký/);
    assert.match(html, /Múi giờ Việt Nam/);
    assert.match(html, /data-member="DaoHuu2"/);
    await db.query(`INSERT INTO login_history(user_id,logged_at)
      SELECT 2,'2025-01-02 04:00:00+00'::timestamptz - n*interval '1 hour'
      FROM generate_series(0,9) AS n`);
  });
  const long = 'Đạo tâm 🌙 '.repeat(200) + ' * ';
  await send('/admin/users/update', {
    userId: 2,
    username: 'DaoHuu2',
    password: long,
    confirmPassword: long,
  });

  await send('/admin/users/update', { userId: 2, username: 'ThanhVan' });
  await send(preferences, { face: 'kiln', kiln: 'thanh-lien' }, 200);
  await send('/logout', {}, 302);
  await send('/login', { username: 'ThanhVan', password: long });
  assert.equal(JSON.parse(await send(preferences)).kiln, 'chu-tuoc');
  await send(preferences, { face: 'kiln', kiln: 'bang-phach' }, 200);
  await send('/admin', null, 403);
  assert.equal((await db.rows('SELECT id FROM login_history WHERE user_id=2')).length, 10);
  await send('/logout', {}, 302);
  await send('/login', account);
  const log = await send('/users');
  assert.equal(JSON.parse(await send(preferences)).kiln, 'thanh-lien');
  assert.match(await send('/dashboard'), /data-style="kiln" data-kiln="thanh-lien"/);
  assert.match(log, /11:00:00 02\/01\/2025/);
  assert.doesNotMatch(log, /02:00:00 02\/01\/2025/);
  assert.ok(log.indexOf('data-member="DaoHuu"') < log.indexOf('data-member="ThanhVan"'));
  assert.equal(
    (
      log
        .split('id="activity"')[1]
        .split('</section>')[0]
        .match(/<time /g) || []
    ).length,
    10,
  );
  await send('/admin/users/2/delete', {});
  assert.equal((await db.rows('SELECT id FROM login_history WHERE user_id=2')).length, 0);
  await send('/logout', {}, 302);
  await db.close();
  await db.open();
  assert.equal((await db.one('SELECT * FROM entries')).date, date);
  assert.equal((await db.rows('SELECT * FROM users')).length, 1);
  for (const url of ['/signup', '/login', '/forgot-password']) {
    assert.doesNotMatch(await send(url), /minlength=|ít nhất 8 ký tự/i);
  }
  const username = 'TuTien';
  await send('/signup', { username, password: '', confirmPassword: '' }, 200);
  await send('/signup', { username, password: 'x', confirmPassword: 'y' }, 200);
  await send('/signup', { username, password: '7', confirmPassword: '7' });
  await send('/logout', {}, 302);
  await send('/login', { username, password: '7' });
  await send('/logout', {}, 302);
  const bcrypt = require('bcrypt');
  const code = 'one-time-code';
  await db.query(
    "UPDATE users SET reset_token=$1,reset_token_expiry=NOW()+interval '15 minutes' WHERE username=$2",
    [await bcrypt.hash(code, 10), username],
  );
  await send('/forgot-password', { username, code, password: long, confirmPassword: long });
  assert.match(await send('/login', { username, password: long + '!' }, 200), /Sai tên đăng nhập/);
  await send('/login', { username, password: long });
  await send('/logout', {}, 302);
  await db.query('UPDATE users SET password_hash=$1 WHERE username=$2', [
    await bcrypt.hash('old-password', 10),
    username,
  ]);
  await send('/login', { username, password: 'old-password' });
  await t.test('Tông môn · đồng bộ, phân quyền, chống cấp trùng, nâng cấp và dị tượng', async (t) => {
    assert.match(await send('/tong-mon'), /id="land"/);
    assert.match(await send('/dashboard'), /href="\/tong-mon"/);
    await send('/api/tong-mon/members', null, 403);
    let state;
    const payload = (act, fields = {}) => ({
      act,
      account: state?.me.account,
      version: state?.me.version,
      worldVersion: state?.world.version,
      ...fields,
    });
    async function post(body, status = 200) {
      const r = await fetch('http://127.0.0.1:' + server.address().port + '/api/tong-mon', {
        method: 'POST',
        headers: {
          cookie: cookie + '; timezone=Asia%2FHo_Chi_Minh',
          'content-type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      const result = await r.text();
      assert.equal(r.status, status, body.act + ' ' + result.slice(0, 150));
      if (r.ok) state = JSON.parse(result);
      return JSON.parse(result);
    }
    const act = (name, fields, status) => post(payload(name, fields), status);
    await act('visit');
    assert.equal(state.world.name, 'Lưu Tinh Thánh Tông');
    const uid = state.me.account;
    assert.equal(state.me.stones, 190);
    const readVersion = state.me.version;
    await act('visit');
    assert.equal(state.me.stones, 190);
    assert.equal(state.me.version, readVersion);
    assert.equal(state.me.listed, false);
    await act('office', { uid, index: 0, guardian: true }, 403);
    await act('call', { index: 1 }, 403);
    await act('build', { index: 0 }, 403);
    await act('edit', { name: 'bad', news: 'bad' }, 403);
    await act('give', { index: -5 }, 400);
    await act('give', { index: 50, account: 1 }, 409);
    const token = payload('give', { index: 10 });
    await post(token);
    await post(token, 409);
    assert.equal(state.me.donated, 10);
    await act('check');
    assert.equal(state.me.stones, 230);
    await act('check', {}, 400);
    await send('/entries', { date: state.me.today, failureLevel: 0, note: 'SECRET_7' });
    await act('visit');
    assert.equal(state.me.merit, 21);
    await act('share', { yes: true });
    assert.deepEqual(JSON.parse(await send('/api/tong-mon/board')), [{ name: username, score: 10 }]);
    await act('share', { yes: false });
    assert.deepEqual(JSON.parse(await send('/api/tong-mon/board')), []);
    await act('focus');
    await act('finish', {}, 400);
    await act('plant', { index: 1, seed: 0 });
    await act('harvest', { index: 1 }, 400);
    await act('prefs', { key: 'music', yes: true });
    await act('pet', { index: 2 });
    const other = await db.one('SELECT data FROM disciples WHERE uid=1');
    assert.equal(other.data.pet, 1);
    const p = (await db.one('SELECT data FROM disciples WHERE uid=$1', [uid])).data;
    p.focus -= 61000;
    p.plants[1].ready -= 61000;
    await db.query('UPDATE disciples SET data=$2 WHERE uid=$1', [uid, JSON.stringify(p)]);
    await act('finish');
    await act('finish', {}, 400);
    await act('mission');
    await act('mission', {}, 400);
    await act('harvest', { index: 1 });
    await act('harvest', { index: 1 }, 400);
    for (let j = 0; j < 3; j++) await act('feed', { index: 2 });
    await act('evolve', { index: 2 });
    assert.equal(state.me.pets[2].form, 1);
    await act('den');
    await act('vista', { index: 1 });
    await send('/clock/start', {});
    await send('/clock/edit', { days: 365, hours: 0, minutes: 0 });
    await act('visit');
    assert.equal(state.me.chests, 0);
    assert.equal(state.me.record, 22);
    assert.equal(state.event.kind, 'rank');
    await act('ritual');
    assert.equal(state.me.chests, 0);
    await db.query(
      "UPDATE users SET real_clock_start=NOW()-interval '3 days',is_admin=true WHERE id=$1",
      [uid],
    );
    await act('visit');
    assert.equal(state.me.chests, 1);
    await act('visit');
    assert.equal(state.me.chests, 1);
    await act('chest');
    await act('chest', {}, 400);
    await act('forge', { index: 0 });
    const members = JSON.parse(await send('/api/tong-mon/members'));
    assert.deepEqual(Object.keys(members[0]).sort(), ['guardian', 'id', 'name', 'office']);
    await act('office', { index: 4, uid: 1, guardian: true });
    await t.test('Tên bản đồ theo ngôn ngữ không làm đổi tên chung', async () => {
      const switchTo = (language) =>
        send('/language', { language, account: String(uid), back: '/tong-mon' });
      await switchTo('en');
      await act('visit');
      assert.equal(state.world.name, 'Sect of the Pure Heart');
      await act('edit', { name: state.world.name, news: 'Shared news' });
      assert.equal(
        (await db.one('SELECT data FROM mountain WHERE id=1')).data.name,
        'Lưu Tinh Thánh Tông',
      );
      await switchTo('vi');
      await act('visit');
      assert.equal(state.world.name, 'Lưu Tinh Thánh Tông');
      assert.equal(state.world.news, 'Shared news');
      await act('edit', { name: 'Tịnh Sơn', news: 'Hôm nay tu luyện' });
      await switchTo('en');
      await act('visit');
      assert.equal(state.world.name, 'Tịnh Sơn');
      await switchTo('vi');
    });
    await act('build', { index: 6 });
    await act('ward');
    await act('give', { index: 100 });
    await act('unlock', { index: 3 });
    await act('call', { index: 3 });
    await act('feedGuard', { index: 3 });
    assert.equal(state.world.keeper, 3);
    assert.equal(state.world.stable[3].food, 1);
    const today = getTodayString();
    await db.query(
      "INSERT INTO users(username,password_hash) SELECT 'Member'||g,'unused' FROM generate_series(1,10) g",
    );
    await db.query(
      "INSERT INTO entries (user_id,date,had_leakage,failure_level) SELECT id,$1::date-k,false,0 FROM users CROSS JOIN generate_series(0,29) k WHERE username LIKE 'Member%'",
      [today],
    );
    await db.query(
      'INSERT INTO entries (user_id,date,had_leakage,failure_level) SELECT $1,$2::date-k,false,0 FROM generate_series(1,99) k',
      [uid, state.me.today],
    );
    await send('/entries', { date: state.me.today, failureLevel: 0, note: 'SECRET_7' });
    await act('visit');
    assert.ok(state.world.festival > Date.now());
    assert.equal(state.world.stable[3].form, 1);
    assert.deepEqual(
      state.me.badges.sort((a, b) => a - b),
      [7, 30, 100],
    );
    assert.equal(state.me.relic[3], 1);
    const saved = state.me.stones;
    assert.ok(saved >= 3500);
    await send('/entries', { date: state.me.today, failureLevel: 0, note: 'SECRET_7' });
    await db.close();
    await db.open();
    await act('visit');
    assert.equal(state.world.stable[3].form, 1);
    assert.equal(state.me.music, true);
    assert.equal(state.me.pet, 2);
    assert.equal(state.me.stones, saved);
    assert.equal(state.me.chests, 0);
    assert.equal(state.world.name, 'Tịnh Sơn');
    assert.ok(!JSON.stringify(state).includes('SECRET_7'));
    await send('/logout', {}, 302);
    await send('/login', account);
    await db.query('UPDATE users SET is_admin=false WHERE id=1');
    await act('visit');
    assert.equal(state.me.rights.call, true);
    assert.equal(state.me.rights.manage, false);
    await act('call', { index: 0 });
    await act('edit', { name: 'x', news: 'y' }, 403);
  });
  await t.test('Ngôn ngữ theo tài khoản, độc lập với trình duyệt và nội dung cá nhân', async () => {
    const selection = { language: 'en', account: '1', back: '/entries/2024-04-04' };
    assert.match(await send('/dashboard'), /<html lang="vi">/);
    await send('/language', { ...selection, language: 'fr' }, 400);
    await send('/language', { ...selection, account: 'guest' }, 409);
    await send('/entries', { date: '2024-04-04', failureLevel: 0, note: 'Tĩnh tâm' });
    await send('/language', selection);
    const englishPage = await send(selection.back);
    assert.match(englishPage, /<html lang="en">/);
    assert.match(englishPage, /Save entry/);
    assert.match(englishPage, /<title>Journal · Sect of the Pure Heart<\/title>/);
    assert.doesNotMatch(englishPage, /Cố Tinh|Lưu Tinh Thánh Tông/);
    for (const url of [selection.back, '/calendar', '/summary']) {
      assert.doesNotMatch(await send(url), /hasMorningWood|cương buổi sáng|morning erection/i);
    }
    assert.match(englishPage, />Tĩnh tâm<\/textarea>/);
    const dashboard = await send('/dashboard');
    assert.match(dashboard, /Clock designs/);
    assert.match(dashboard, /Enchanted · 20/);
    assert.match(dashboard, /Jade Dragon/);
    assert.match(dashboard, /Ink Landscape/);
    assert.match(await send('/tong-mon'), /Violet Lotus/);
    assert.match(await send('/canh-gioi'), /Immortal Emperor/);
    assert.match(await send('/tong-mon'), /Guardian Peak/);
    assert.match(await send('/calendar/2024/4'), /April · 2024/);
    await send('/logout', {}, 302);
    await send('/login', { username, password: 'old-password' });
    assert.match(await send('/dashboard'), /<html lang="vi">/);
    await send('/language', selection, 409);
    await send('/logout', {}, 302);
    cookie = '';
    await send('/login', account);
    assert.match(await send('/dashboard'), /<html lang="en">/);
    await send('/language', { ...selection, language: 'vi' });
    assert.match(await send('/dashboard'), /<html lang="vi">/);
  });
  await send('/logout', {}, 302);
  await t.test('Khách chọn tiếng Anh, tài khoản mới kế thừa lựa chọn', async () => {
    cookie = '';
    await send('/language', { language: 'en', account: 'guest', back: '/signup' });
    assert.match(await send('/'), /Sect of the<br><em>Pure Heart<\/em>/);
    for (const path of ['/login', '/signup', '/forgot-password']) {
      const html = await send(path);
      assert.match(html, /<html lang="en">/);
      assert.match(html, /Sect of the Pure Heart/);
      assert.doesNotMatch(html, /Lưu Tinh Thánh Tông/);
    }
    await send('/signup', { username: 'NewGuest', password: 'new!', confirmPassword: 'new!' });
    assert.match(await send('/dashboard'), /<html lang="en">/);
    assert.equal((await db.one("SELECT language FROM users WHERE username='NewGuest'")).language, 'en');
    await send('/logout', {}, 302);
  });
});

test('Bản đồ có đủ 17 kiến trúc, 12 thần thú với 36 hình thái và các lớp cảnh riêng', () => {
  const { sites, beasts, forms, levels } = require('../src/sect/catalog');
  assert.equal(sites.length, 17);
  assert.equal(beasts.length, 12);
  assert.equal(forms.length, 3);
  assert.equal(levels.length, 10);
  const ids = new Set();
  for (const [prefix, count] of [
    ['site', 24],
    ['land', 4],
    ['leaf', 4],
    ...beasts.map((_, i) => ['beast' + i + '-', 4]),
  ]) {
    for (let j = 0; j < count; j++) {
      const src = fs.readFileSync(path.join(__dirname, '../src/public/sect/art', prefix + j + '.webp'));
      assert.equal(src.toString('ascii', 8, 12), 'WEBP');
      assert.ok(src.length > 12000, prefix + j);
      ids.add(require('node:crypto').createHash('sha256').update(src).digest('hex'));
    }
  }
  assert.equal(ids.size, 80);
});
