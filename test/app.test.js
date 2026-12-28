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
const { stats, ranks, rankIndex, validDate, autoTrack, duration, scene } = require('../src/utils/progress');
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
  for (const name of ['van-hai', 'banners/meditate', 'banners/dragon', 'banners/sunset', 'banners/ascend']) {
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
test('51 lò và 51 khung Tiên cảnh có hình lớn và ảnh thu nhỏ riêng', () => {
  const kilns = require('../src/kilns.json');
  assert.equal(Object.keys(kilns).length, 51);
  const artwork = require('../src/frames.json');
  const english = require('../src/i18n').getLanguage('en').frames;
  for (const [id, name] of Object.entries(artwork)) {
    assert.ok(!Object.hasOwn(kilns, id));
    assert.ok(english[id] && english[id] !== name, id);
  }
  assert.equal(Object.keys(artwork).length, 51);
  const all = { ...kilns, ...artwork };
  for (const thumb of [false, true]) {
    const frames = new Set();
    for (const id of Object.keys(all)) {
      const asset = thumb ? 'kilns/' + id + '.webp' : id + '-clock.webp';
      const bytes = fs.readFileSync(path.join(__dirname, '../src/public/art', asset));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      frames.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
    }
    assert.equal(frames.size, 102);
  }
});
test('102 mặt đồng hồ đều có phần động: 20 linh hoàn và 82 tranh gốc', async () => {
  const load = (name) => {
    const code = fs.readFileSync(path.join(__dirname, '../src/public/js', name), 'utf8');
    return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
  };
  const ids = require('../src/living.json');
  const all = { ...require('../src/frames.json'), ...require('../src/kilns.json') };
  const { rings, RIM } = await load('living-scenes.js');
  const { paintings } = await load('living-paintings.js');
  const css = fs.readFileSync(path.join(__dirname, '../src/public/css/style.css'), 'utf8');
  const webp = (file) =>
    fs.readFileSync(path.join(__dirname, '../src/public/art/living', file)).toString('ascii', 8, 12);
  assert.equal(ids.length, 20);
  assert.deepEqual(Object.keys(rings).sort(), [...ids].sort());
  assert.deepEqual([...Object.keys(rings), ...Object.keys(paintings)].sort(), Object.keys(all).sort());
  for (const id of ids) {
    const ring = rings[id];
    assert.equal(webp(ring.art + '-vanh.webp'), 'WEBP');
    assert.ok(ring.kind >= 0 && ring.kind <= 7 && [3, 6].includes(ring.tones.length), id);
    // The digits sit exactly inside the carved rim.
    const rule = css.slice(css.indexOf("[data-kiln='" + id + "']")).split('}')[0];
    assert.match(rule, /--dial-x: 50%;\s+--dial-y: 50%;/);
    assert.ok(parseFloat(rule.match(/--diameter: ([\d.]+)/)[1]) < 100 * RIM, id);
  }
  for (const [id, face] of Object.entries(paintings)) {
    if (Object.hasOwn(require('../src/kilns.json'), id)) assert.equal(face.unmasked, true);
    else assert.equal(webp(id + '-net.webp'), 'WEBP');
    assert.equal(face.tones.length, 2);
    assert.ok((face.parts || []).length <= 12);
    for (const part of face.parts || []) assert.equal(part.length, 8, id);
  }
  // No guardians are pasted around a clock any more.
  const source = fs.readFileSync(path.join(__dirname, '../src/public/js/living.js'), 'utf8');
  assert.ok(!/spirit|beast/.test(source));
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
    assert.match(home, /<title>Trang chủ · Lưu Tinh Tông<\/title>/);
    assert.match(home, /Lưu Tinh<br><em>Tông<\/em>/);
    assert.doesNotMatch(home, /Cố Tinh/);
    const legacy = { name: 'Cố Tinh Đạo Tông', news: 'Thông báo riêng', xp: 15 };
    await db.query("DELETE FROM global_settings WHERE setting_key='sect_name_v722'");
    await db.query('UPDATE mountain SET data=$1 WHERE id=1', [JSON.stringify(legacy)]);
    await db.close();
    await db.open();
    assert.deepEqual((await db.one('SELECT data FROM mountain WHERE id=1')).data, {
      ...legacy,
      name: 'Lưu Tinh Tông',
    });
    for (const name of ['Lưu Tinh Thánh Tông', 'Sơn Hải Các']) {
      await db.query("DELETE FROM global_settings WHERE setting_key='sect_name_v920'");
      await db.query('UPDATE mountain SET data=$1 WHERE id=1', [JSON.stringify({ ...legacy, name })]);
      await db.close();
      await db.open();
      assert.deepEqual((await db.one('SELECT data FROM mountain WHERE id=1')).data, {
        ...legacy,
        name: name === 'Lưu Tinh Thánh Tông' ? 'Lưu Tinh Tông' : name,
      });
    }
    await db.query("UPDATE mountain SET data='{}' WHERE id=1");
  });
  await send('/api/appearance', null, 401);
  await send('/api/site-theme', { account: 1, theme: 'dragon' }, 302);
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
      kiln: 'chu-tuoc',
    });
    assert.equal((await db.one('SELECT counter_kiln FROM users WHERE id=1')).counter_kiln, 'thanh-long');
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
  await t.test('Không tạo hoặc cấp quyền admin khi nâng cấp cơ sở dữ liệu đang có thành viên', async () => {
    const create = require('../src/config/firstAdmin');
    assert.equal(await create(), false);
    assert.equal(await create(), false);
    assert.deepEqual(await db.rows('SELECT username,is_admin FROM users'), [
      { username: 'DaoHuu', is_admin: false },
    ]);
  });
  await t.test('Quyền chọn giao diện theo bậc hiện tại, kiểm tra cả khi gửi trực tiếp', async () => {
    const { rewards } = require('../src/utils/unlocks');
    const theme = (key, status) => send('/api/site-theme', { account: 1, theme: key }, status);
    const face = (key, status) =>
      send('/api/clock-appearance', { account: 1, face: 'kiln', kiln: key }, status);
    const color = (key, status) => send('/api/counter-theme', { account: 1, theme: key }, status);
    const read = async () => JSON.parse(await send('/api/appearance'));
    for (const [i, row] of rewards.entries()) {
      if (i) {
        await send('/clock/edit', { days: row.days - 1, hours: 23, minutes: 59 });
        assert.equal((await read()).tier, i - 1);
        const previous = await read();
        for (const key of row.site) await theme(key, 403);
        for (const key of row.clock) await face(key, 403);
        for (const key of row.color) await color(key, 403);
        assert.deepEqual(await read(), previous);
      }
      await send('/clock/edit', { days: row.days, hours: 0, minutes: 0 });
      assert.equal((await read()).tier, i);
      for (const key of row.site) await theme(key, 200);
      for (const key of row.clock) if (key !== 'circle') await face(key, 200);
      for (const key of row.color) await color(key, 303);
    }
    await theme('phoenix', 200);
    await face('thien-cung', 200);
    await color('neon', 303);
    await send('/clock/edit', { days: 0, hours: 0, minutes: 0 });
    const fallback = {
      account: 1,
      theme: 'classic',
      face: 'kiln',
      kiln: 'chu-tuoc',
      color: 'ancient',
      font: 'be-vietnam',
      tier: 0,
    };
    assert.deepEqual(await read(), fallback);
    assert.equal(JSON.parse(await send('/api/counter-theme')).counterTheme, 'ancient');
    assert.equal(JSON.parse(await send('/api/clock-appearance', { face: 'circle' }, 200)).kiln, 'chu-tuoc');
    await send('/api/clock-appearance', { face: 'kiln' }, 200);
    assert.deepEqual(await read(), fallback);
    await send('/api/site-theme', { theme: 'phoenix', account: 1, is_admin: 'true', tier: 28 }, 403);
    assert.deepEqual(await db.one('SELECT site_theme,counter_kiln,counter_theme FROM users WHERE id=1'), {
      site_theme: 'phoenix',
      counter_kiln: 'thien-cung',
      counter_theme: 'neon',
    });
    await send('/clock/edit', { days: 1000, hours: 0, minutes: 0 });
    assert.equal((await read()).theme, 'phoenix');
    assert.equal((await read()).kiln, 'thien-cung');
    await theme('classic', 200);
    await face('chu-tuoc', 200);
    await color('ancient', 303);
    await send('/clock/edit', { days: 0, hours: 0, minutes: 0 });
  });
  // Run the complete catalogue and sync checks as a zero-day administrator.
  await db.query('UPDATE users SET is_admin=true WHERE id=1');
  await t.test('16 giao diện riêng theo tài khoản, giữ đồng hồ, ngôn ngữ và tranh mở đầu', async () => {
    const catalog = require('../src/landscapes');
    const route = '/api/site-theme';
    const before = await db.one('SELECT * FROM users WHERE id=1');
    assert.equal(before.site_theme, 'classic');
    assert.equal(Object.keys(catalog).length, 17);
    const images = new Set();
    for (const [theme, info] of Object.entries(catalog)) {
      if (theme === 'classic') continue;
      assert.ok(info.vi && info.en);
      for (const dir of ['small', 'paintings']) {
        assert.ok(fs.existsSync(path.join(__dirname, '../src/public/sect', dir, info.art + '.webp')));
      }
      images.add(info.art);
      assert.deepEqual(JSON.parse(await send(route, { account: 1, theme }, 200)), {
        account: '1',
        theme,
      });
      const dashboard = await send('/dashboard');
      assert.doesNotMatch(dashboard, /landscape-caption|landscape-name|data-verse=/);
      assert.ok(dashboard.includes('data-world="' + theme + '"'));
      const remote = JSON.parse(await send('/api/appearance'));
      assert.deepEqual(remote, {
        account: 1,
        theme,
        face: before.counter_face,
        kiln: before.counter_kiln,
        color: before.counter_theme,
        font: before.counter_font,
        tier: 28,
      });
      assert.equal(setCookie, '');
    }
    assert.equal(images.size, 16);
    await send(route, { account: 2, theme: 'fox' }, 409);
    await send(route, { theme: 'fox' }, 409);
    for (const theme of ['constructor', '../bad', '__proto__', '']) {
      await send(route, { account: 1, theme }, 400);
    }
    assert.match(await send('/tong-mon'), /data-world="thunder"/);
    assert.match(await send('/entries'), /data-world="thunder"/);
    await send(route, { account: 1, theme: 'classic' }, 200);
    assert.deepEqual(await db.one('SELECT * FROM users WHERE id=1'), before);
  });
  await t.test('Kiểu số: phông và màu lưu theo tài khoản, bỏ trống thì giữ nguyên', async () => {
    const save = async (body, status = 200) => {
      const text = await send('/api/clock-digits', { account: 1, ...body }, status);
      return status === 200 ? JSON.parse(text) : text;
    };
    const { themes, digitFonts } = require('../src/app').locals;
    const css = fs.readFileSync(path.join(__dirname, '../src/public/css/digits.css'), 'utf8');
    for (const font of Object.keys(digitFonts)) {
      assert.equal((await save({ font })).font, font);
      assert.ok(css.includes(`[data-font='${font}']`));
      if (font !== 'be-vietnam')
        assert.ok(fs.existsSync(path.join(__dirname, '../src/public/digits', font + '.woff2')));
    }
    for (const theme of Object.keys(themes)) {
      assert.deepEqual(await save({ theme }), { account: 1, color: theme, font: 'zcool-kuaile' });
      if (theme !== 'ancient') assert.ok(css.includes(`[data-tint='${theme}']`));
    }
    for (const designs of [require('../src/kilns.json'), require('../src/frames.json')])
      for (const id of Object.keys(designs)) assert.match(css, new RegExp(`\\[data-kiln='${id}'\\] \\{ --so-1`));
    await save({ theme: 'rainbow' });
    const page = await send('/dashboard');
    assert.match(page, /class="timer" data-tint="rainbow" data-font="zcool-kuaile"/);
    assert.match(page, /rel="preload"[^>]+\/digits\/zcool-kuaile\.woff2/);
    await save({}, 400);
    await save({ font: '__proto__' }, 400);
    await save({ theme: 'constructor' }, 400);
    await save({ account: 2, font: 'cinzel' }, 409);
    await save({ theme: 'ancient', font: 'be-vietnam' });
  });
  await t.test('Đồng bộ diện mạo bằng phiên đăng nhập đang dùng, không ghi đè màu từ thẻ cũ', async () => {
    const read = async () => JSON.parse(await send('/api/appearance'));
    const original = await read();
    await send('/api/counter-theme', { account: 2, theme: 'fire' }, 409);
    assert.deepEqual(await read(), original);
    await send('/api/counter-theme', { account: 1, theme: 'ocean' });
    await send('/api/clock-appearance', { account: 1, face: 'kiln', kiln: 'tu-diep' }, 200);
    await send('/api/site-theme', { account: 1, theme: 'snow' }, 200);
    const synced = await read();
    assert.deepEqual(synced, {
      account: 1,
      face: 'kiln',
      kiln: 'tu-diep',
      color: 'ocean',
      font: 'be-vietnam',
      tier: 28,
      theme: 'snow',
    });
    assert.equal(setCookie, '');
    await send('/api/clock-appearance', { account: 1, face: 'kiln', kiln: original.kiln }, 200);
    if (original.face === 'circle') await send('/api/clock-appearance', { account: 1, face: 'circle' }, 200);
    await send('/api/site-theme', { account: 1, theme: original.theme }, 200);
    await send('/api/counter-theme', { account: 1, theme: original.color });
  });
  const preferences = '/api/clock-appearance';
  await t.test('Đổi lò theo tài khoản và giữ nguyên bộ đếm', async (t) => {
    const before = await db.one('SELECT clock_start,counter_theme FROM users WHERE id=1');
    const original = JSON.parse(await send(preferences));
    assert.deepEqual(original, { account: 1, face: 'kiln', kiln: 'chu-tuoc' });
    const kilns = require('../src/kilns.json');
    assert.equal(Object.keys(kilns).length, 51);
    for (const kiln of Object.keys(kilns)) {
      const result = JSON.parse(await send(preferences, { face: 'kiln', kiln }, 200));
      assert.equal(result.kiln, kiln);
      assert.match(
        await send('/dashboard'),
        new RegExp('class="kiln" src="/art/' + kiln + '-clock[.]webp[?]v=31[.]0[.]0"'),
      );
    }
    await t.test('51 khung Tiên cảnh dùng chung bộ đếm, không mang nhãn lò', async () => {
      const frames = require('../src/frames.json');
      for (const [id, label] of Object.entries(frames)) {
        await send(preferences, { face: 'kiln', kiln: id, account: 1 }, 200);
        const dashboard = await send('/dashboard');
        assert.ok(dashboard.includes('src="/art/' + id + '-clock.webp?v=31.0.0"'));
        assert.ok(dashboard.includes('>' + label + '</button>'));
        assert.ok(!dashboard.includes('>Lò ' + label + '</button>'));
        assert.equal((dashboard.match(/data-kind="frame"/g) || []).length, 51);
        assert.equal((dashboard.match(/class="kiln-option"[^>]* data-ring/g) || []).length, 20);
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
  await db.query('UPDATE users SET is_admin=false WHERE id=1');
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
  await send('/api/site-theme', { theme: 'snow', account: 1 }, 200);
  await send('/clock/reset', {});
  assert.equal(JSON.parse(await send('/api/appearance')).theme, 'classic');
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
  await send(preferences, { face: 'kiln', kiln: 'bang-phach' }, 403);
  await send(preferences, { face: 'kiln', kiln: 'thanh-truc' }, 200);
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
  await t.test('V8 · ngừng kinh tế, giữ dữ liệu cũ, luôn mở toàn cảnh khi quay về', async () => {
    const uid = (await db.one('SELECT id FROM users WHERE username=$1', [username])).id;
    assert.deepEqual(await db.rows('SELECT * FROM cultivation_awards'), []);
    assert.deepEqual(await db.rows('SELECT * FROM disciples'), []);
    await db.query('INSERT INTO disciples(uid,data) VALUES($1,$2)', [
      uid,
      JSON.stringify({ stones: 807, den: 3 }),
    ]);
    await db.query("INSERT INTO cultivation_awards(uid,token) VALUES($1,'legacy')", [uid]);
    await db.query('UPDATE mountain SET data=$1 WHERE id=1', [
      JSON.stringify({ name: 'Tịnh Sơn', xp: 243, treasury: 820 }),
    ]);
    const snapshot = async () =>
      Promise.all(
        ['disciples', 'cultivation_awards', 'mountain'].map((table) => db.rows('SELECT * FROM ' + table)),
      );
    const before = await snapshot();
    const state = async () => {
      const page = await send('/tong-mon');
      assert.match(page, /Tịnh Sơn/);
      assert.doesNotMatch(page, /api\/tong-mon|game\.js|linh thạch/i);
      return JSON.parse(page.split('id="art-data">')[1].split('</script>')[0]);
    };
    const initial = await state();
    assert.equal(initial.home, 0);
    assert.equal(initial.works.length, 35);
    assert.equal(initial.works[30].title, 'Đế Thính');
    assert.match(await send('/dashboard'), /id="minute"/);
    await send('/entries', {
      date: getTodayString('Asia/Ho_Chi_Minh'),
      failureLevel: 0,
      note: 'Trà sớm',
    });
    await send('/api/tong-mon/board', null, 410);
    await send('/api/tong-mon/members', null, 410);
    async function post(path, body, status) {
      const r = await fetch('http://127.0.0.1:' + server.address().port + path, {
        method: 'POST',
        headers: { cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      assert.equal(r.status, status);
    }
    for (const act of [
      'visit',
      'give',
      'build',
      'check',
      'mission',
      'focus',
      'finish',
      'feedGuard',
      'edit',
      'call',
      'ritual',
    ]) {
      await post('/api/tong-mon', { act, account: uid }, 410);
    }
    await post('/api/gallery/home', { home: 23, account: uid }, 410);
    await db.query('UPDATE users SET gallery_home=23, retreat=retreat||$1::jsonb WHERE id=$2', [
      JSON.stringify({ mode: 'gallery', lamp: 3 }),
      uid,
    ]);
    const album = await send('/tong-mon?gallery=23');
    assert.match(album, /id="viewer"/);
    assert.equal(JSON.parse(album.split('id="art-data">')[1].split('</script>')[0]).home, 23);
    assert.doesNotMatch(album, /id="(?:save|restore)"/);
    for (const phase of ['gallery', 'place']) {
      await db.query('UPDATE users SET retreat=retreat||$1::jsonb WHERE id=$2', [
        JSON.stringify({ mode: phase, place: 16, zoom: 235, focus: 110, vertical: 321 }),
        uid,
      ]);
      await send('/dashboard');
      assert.match(await send('/tong-mon'), /id="valley"/);
      const entry = await state();
      assert.equal(entry.home, 0);
      assert.equal(entry.prefs.lamp, 3);
      for (const key of ['mode', 'place', 'focus', 'zoom', 'vertical']) assert.ok(!(key in entry.prefs));
    }
    cookie = '';
    await send('/login', { username, password: 'old-password' });
    assert.equal((await state()).home, 0);
    await send('/logout', {}, 302);
    await send('/login', account);
    assert.equal((await state()).home, 0);
    assert.deepEqual(await snapshot(), before);
  });
  await t.test('Ngôn ngữ theo tài khoản, độc lập với trình duyệt và nội dung cá nhân', async () => {
    const selection = { language: 'en', account: '1', back: '/entries/2024-04-04' };
    assert.match(await send('/dashboard'), /<html lang="vi"[^>]*>/);
    await send('/language', { ...selection, language: 'fr' }, 400);
    await send('/language', { ...selection, account: 'guest' }, 409);
    await send('/entries', { date: '2024-04-04', failureLevel: 0, note: 'Tĩnh tâm' });
    await send('/language', selection);
    const englishPage = await send(selection.back);
    assert.match(englishPage, /<html lang="en"[^>]*>/);
    assert.match(englishPage, /Save entry/);
    assert.match(englishPage, /<title>Journal · Sect of the Pure Heart<\/title>/);
    assert.doesNotMatch(englishPage, /Cố Tinh|Lưu Tinh Tông/);
    for (const url of [selection.back, '/calendar', '/summary']) {
      assert.doesNotMatch(await send(url), /hasMorningWood|cương buổi sáng|morning erection/i);
    }
    assert.match(englishPage, />Tĩnh tâm<\/textarea>/);
    const dashboard = await send('/dashboard');
    assert.match(dashboard, /Clock designs/);
    assert.match(dashboard, /Enchanted · 51/);
    assert.match(dashboard, /Jade Dragon/);
    assert.match(dashboard, /Ink Landscape/);
    assert.match(await send('/tong-mon'), /Violet Mists from the East/);
    assert.match(await send('/canh-gioi'), /Immortal Emperor/);
    assert.match(await send('/tong-mon'), /Guardian Peak/);
    assert.match(await send('/calendar/2024/4'), /April · 2024/);
    await send('/logout', {}, 302);
    await send('/login', { username, password: 'old-password' });
    assert.match(await send('/dashboard'), /<html lang="vi"[^>]*>/);
    await send('/language', selection, 409);
    await send('/logout', {}, 302);
    cookie = '';
    await send('/login', account);
    assert.match(await send('/dashboard'), /<html lang="en"[^>]*>/);
    await send('/language', { ...selection, language: 'vi' });
    assert.match(await send('/dashboard'), /<html lang="vi"[^>]*>/);
  });
  await send('/logout', {}, 302);
  await t.test('Khách chọn tiếng Anh, tài khoản mới kế thừa lựa chọn', async () => {
    cookie = '';
    await send('/language', { language: 'en', account: 'guest', back: '/signup' });
    assert.match(await send('/'), /Sect of the<br><em>Pure Heart<\/em>/);
    for (const path of ['/login', '/signup', '/forgot-password']) {
      const html = await send(path);
      assert.match(html, /<html lang="en"[^>]*>/);
      assert.match(html, /Sect of the Pure Heart/);
      assert.doesNotMatch(html, /Lưu Tinh Tông/);
    }
    await send('/signup', { username: 'NewGuest', password: 'new!', confirmPassword: 'new!' });
    assert.match(await send('/dashboard'), /<html lang="en"[^>]*>/);
    assert.equal((await db.one("SELECT language FROM users WHERE username='NewGuest'")).language, 'en');
    await send('/logout', {}, 302);
  });
  await t.test('V9 · Tất cả điểm đến và hình thái, quyền riêng tư và chống ghi đè', async (t) => {
    cookie = '';
    await send('/login', { username: 'NewGuest', password: 'new!' });
    const state = async () => JSON.parse(await send('/api/retreat'));
    const patch = async (path, body, status = 200) => {
      const r = await fetch('http://127.0.0.1:' + server.address().port + path, {
        method: 'POST',
        headers: { cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      assert.equal(r.status, status, JSON.stringify(body));
      if (status === 200) return r.json();
    };
    const root = '/api/retreat';
    let v = await state();
    const id = v.account;
    const payload = (changes, rev = v.rev) => ({ account: id, rev, changes });
    const clock = async () =>
      db.one('SELECT clock_start,counter_kiln,site_theme FROM users WHERE id=$1', [id]);
    const initial = await clock();
    await patch(root + '/shared', payload({ species: 5 }, v.version), 403);
    await patch(root, payload({ is_admin: true }), 400);
    await patch(root, payload({ guard: 16 }), 400);
    await patch(root, payload({ form: -1 }), 400);
    await patch(root, payload({ place: 20 }), 400);
    await patch(root, { ...payload({ lamp: 2 }), account: 1 }, 409);
    await t.test('V9.3 · Kiểm tra giới hạn, hình thái và đồng bộ đội hộ sơn', async () => {
      const retinue = [
        [13, 0],
        [14, 1],
        [15, 2],
      ];
      for (const invalid of [
        { guard: 2, retinue: [[2, 1]] },
        { guard: -2, retinue },
        { guard: -1, retinue },
        { retinue },
        { guard: 0, retinue: [...retinue, [12, 2]] },
        { guard: 0, retinue: [[13, 3]] },
        {
          guard: 0,
          retinue: [
            [1, 0],
            [1, 1],
          ],
        },
        { guard: 0, retinue: [[16, 1]] },
        { guard: 0, retinue: [null] },
        { guard: 0, retinue: [[1, 0, 'abc']] },
        { guard: 0, retinue: [['0', 1]] },
      ])
        await patch(root, payload(invalid), 400);
      v = await patch(root, payload({ guard: 12, form: 2, retinue, companion: 15, scroll: 34 }));
      assert.deepEqual((await state()).prefs.retinue, retinue);
      await patch(root, payload({ guard: 15, form: 0 }, v.rev - 1), 409);
      v = await patch(root, payload({ guard: 3 }));
      assert.deepEqual(v.prefs.retinue, []);
      for (let n = 31; n <= 34; n++) {
        const html = await send('/tong-mon?gallery=' + n);
        assert.ok(html.includes('/sect/paintings/spirit-' + n + '.webp'));
      }
    });
    const first = v.rev;
    for (const location of [
      { mode: 'place' },
      { zoom: 130 },
      { focus: 250 },
      { vertical: 400 },
      { place: 16 },
    ])
      await patch(root, payload(location), 400);
    for (let place = 1; place <= 17; place++) {
      const page = await send('/tong-mon?gallery=' + place);
      assert.match(page, /id="viewer"/);
    }
    await patch(root, payload({ climate: 13 }), 400);
    await patch(root, payload({ haze: 4 }), 400);
    await patch(root, payload({ spell: 9 }), 400);
    for (let spell = 0; spell < 9; spell++) {
      v = await patch(root, payload({ spell }));
      assert.equal(v.prefs.spell, spell);
    }
    for (let guard = 0; guard < 16; guard++)
      for (let form = 0; form < 3; form++) {
        v = await patch(root, payload({ guard, form }));
        assert.equal(v.prefs.guard, guard);
        assert.equal(v.prefs.form, form);
      }
    for (let climate = 0; climate <= 12; climate++) {
      v = await patch(root, payload({ climate, season: climate % 5, hour: climate % 5 }));
      assert.equal(v.prefs.climate, climate);
    }
    await patch(root, payload({ lamp: 2 }, first), 409);
    v = await patch(
      root,
      payload({ lamp: 4, scroll: 30, companion: 6, wish: 'Private42</script>', book: -1, page: 835 }),
    );
    assert.doesNotMatch(await send('/tong-mon'), /Private42<\/script>/);
    const a = payload({ door: true }),
      b = payload({ door: false });
    const results = await Promise.all(
      [a, b].map((body) =>
        fetch('http://127.0.0.1:' + server.address().port + root, {
          method: 'POST',
          headers: { cookie, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
      ),
    );
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    v = await state();
    await patch('/api/gallery/home', { account: id, home: 0, rev: v.rev }, 410);
    assert.match(await send('/tong-mon?gallery=0'), /id="viewer"/);
    assert.match(await send('/tong-mon'), /id="valley"/);
    assert.match(await send('/tong-mon?map'), /id="valley"/);
    assert.deepEqual(initial, await clock());
    const haven = {
      havenName: 'Vân Mộng Sơn',
      welcome: 'Private771</script><b>Home</b>',
      badge: 8,
      markers: 3,
      ornaments: Array.from({ length: 24 }, (_, i) => [i % 9, 140 + 32 * i, 470, 90, !!(i % 2)]),
      cranes: true,
      ferry: false,
      pilgrims: false,
      swords: false,
    };
    await t.test('Chốn Về · giới hạn, quyền sở hữu và đồng bộ bản trang trí', async () => {
      const old = v.rev;
      for (const invalid of [
        { havenName: 'a'.repeat(37) },
        { welcome: 'a'.repeat(141) },
        { badge: 9 },
        { markers: -1 },
        { pilgrims: 1 },
        { swords: 'true' },
        { cranes: 'true' },
        { ferry: null },
        { ornaments: [...haven.ornaments, haven.ornaments[0]] },
        { ornaments: {} },
        ...[
          [9, 10, 20, 50, false],
          [0, 0, -1, 50, false],
          [1, 1673, 300, 51, false],
          [7, 33, 942, 41, false],
          [2, 1, 1, 301, false],
          [3, 1, 2, 27, true],
          [6, 1, 2, 155, 0],
          [4, 10.9, 30, 80, true],
          [0, 120, 130, 100, true, 1],
          ['http://invalid.test', 1, 2, 33, false],
          null,
        ].map((item) => ({ ornaments: [item] })),
      ])
        await patch(root, payload(invalid), 400);
      assert.equal((await state()).rev, old);
      await patch(root, { ...payload(haven), account: 1 }, 409);
      v = await patch(root, payload(haven));
      await patch(root, payload({ ornaments: [] }, old), 409);
      const html = await send('/tong-mon');
      assert.doesNotMatch(html, /Private771<\/script>/);
      const entry = JSON.parse(html.split('id="art-data">')[1].split('</script>')[0]);
      for (const [k, val] of Object.entries(haven)) assert.deepEqual(entry.prefs[k], val);
      assert.equal(entry.prefs.guard, 15);
      assert.equal(entry.prefs.lamp, 4);
      assert.equal(entry.prefs.zoom, undefined);
      assert.deepEqual(initial, await clock());
    });
    const member = cookie;
    cookie = '';
    await send('/login', account);
    const admin = await state();
    assert.equal(admin.prefs.havenName, undefined);
    assert.equal(admin.prefs.ornaments, undefined);
    assert.doesNotMatch(await send('/tong-mon'), /Private771|Vân Mộng Sơn/);
    assert.equal(admin.prefs.wish, undefined);
    const sharedBody = {
      account: admin.account,
      rev: admin.version,
      changes: {
        species: 2,
        form: 0,
        retinue: [
          [12, 1],
          [13, 2],
          [15, 1],
        ],
        notice: 'Welcome',
      },
    };
    await patch(root + '/shared', { ...sharedBody, changes: { havenName: 'Test', ornaments: [] } }, 400);
    await patch(root + '/shared', sharedBody);
    await patch(root + '/shared', sharedBody, 409);
    await patch(root + '/shared', { ...sharedBody, changes: { wish: 'no' } }, 400);
    await send('/logout', {}, 302);
    cookie = member;
    v = await state();
    assert.equal(v.shared.species, 2);
    assert.deepEqual(v.shared.retinue, sharedBody.changes.retinue);
    assert.deepEqual(v.prefs.ornaments, haven.ornaments);
    assert.equal(v.prefs.havenName, haven.havenName);
    assert.equal(v.prefs.guard, 15);
    assert.equal(v.prefs.lamp, 4);
    assert.equal(v.prefs.wish, 'Private42</script>');
    await t.test('V10 · Sa bàn và đội chung không phát tán bài trí, lời nguyện hoặc tu luyện', async () => {
      assert.doesNotMatch(JSON.stringify(v.shared), /Private42|Private771|Vân Mộng Sơn|ornaments|journal|retreat|streak|wish|welcome|havenName/);
      assert.equal(v.prefs.ornaments.length, 24);
      assert.deepEqual((await state()).prefs.ornaments, haven.ornaments);
    });
    assert.equal((await patch(root, payload({ guard: -1 }))).prefs.guard, -1);
    await send('/logout', {}, 302);
  });
});

test('Đại cảnh ngang và dọc, 17 thắng cảnh, dị tượng, 16 thần thú và ảnh nhỏ', () => {
  const { paintings } = require('../src/sect/gallery');
  const vi = paintings(false),
    en = paintings(true);
  assert.equal(vi.length, 35);
  const hashes = new Set();
  for (let id = 0; id <= 32; id++) {
    if (id < 31) {
      assert.notEqual(vi[id].title, en[id].title);
      assert.notEqual(vi[id].verse, en[id].verse);
    }
    for (const folder of id === 0 || id >= 31 ? ['paintings'] : ['paintings', 'small']) {
      const bytes = fs.readFileSync(path.join(__dirname, '../src/public/sect', folder, id + '.webp'));
      assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ');
      const w = bytes.readUInt16LE(26) & 0x3fff,
        h = bytes.readUInt16LE(28) & 0x3fff;
      assert.ok(id === 0 || id === 32 ? h > w : w > h);
      assert.ok(folder === 'small' ? w === 560 : Math.max(w, h) >= (id === 32 ? 1448 : 1500));
      hashes.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
    }
  }
  for (let id = 31; id <= 34; id++) {
    assert.notEqual(vi[id].title, en[id].title);
    for (const f of ['paintings/spirit-' + id, 'small/' + id]) {
      const image = fs.readFileSync(path.join(__dirname, '../src/public/sect/' + f + '.webp'));
      assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8 ');
      assert.equal(image.readUInt16LE(26) & 16383, f.startsWith('small') ? 560 : 1672);
      hashes.add(require('node:crypto').createHash('sha256').update(image).digest('hex'));
    }
  }
  assert.equal(hashes.size, 71);
});

test('29 mốc bao phủ chính xác 17 nền, 103 mẫu đồng hồ và 7 màu', () => {
  const { gates, rewards } = require('../src/utils/unlocks');
  const sets = {
    site: require('../src/landscapes'),
    clock: { ...require('../src/kilns.json'), ...require('../src/frames.json'), circle: true },
    color: require('../src/app').locals.themes,
  };
  assert.equal(rewards.length, 29);
  assert.equal(rewards[0].site.length, 2);
  assert.equal(rewards[0].clock.length, 7);
  for (const key of Object.keys(sets)) {
    assert.deepEqual(rewards.flatMap((r) => r[key]).sort(), Object.keys(sets[key]).sort());
    for (const id of Object.keys(sets[key])) assert.ok(Number.isInteger(gates[key][id]));
  }
  for (const r of rewards) {
    assert.ok(r.clock.some((k) => Object.hasOwn(require('../src/kilns.json'), k)));
    assert.ok(r.clock.some((k) => Object.hasOwn(require('../src/frames.json'), k)));
  }
});

test('V9.0.3 · Chu kỳ thời tiết, giờ ngắm cảnh và sáu tranh sơn môn', async () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/public/return/places.js'), 'utf8');
  const code = "const document={documentElement:{lang:'vi'}};\n" + source;
  const { weather, defaults, AUTO, sceneArt, currentSky, spells } = await import(
    'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
  );
  assert.equal(defaults.climate, AUTO);
  assert.equal(weather.length, 13);
  assert.equal(spells[defaults.spell], 3);
  for (const [spell, minutes] of spells.entries()) {
    const at = (i) => currentSky(2, 1, AUTO, i * minutes * 60000, spell);
    assert.deepEqual(at(4), at(4.99));
    assert.notEqual(at(4).climate, at(5).climate);
  }
  const seen = new Set(),
    art = new Set();
  // In every season, at every length, a visitor who always comes at the same minute meets all twelve.
  for (let season = 1; season <= 4; season++)
    for (let spell = 0; spell < spells.length; spell++) {
      const met = new Set();
      for (let day = 0; day < 13; day++)
        for (const [hour, clock] of [[2, 12], [4, 22]])
          met.add(currentSky(hour, season, AUTO, (day * 24 + clock) * 3600000, spell).climate);
      assert.equal(met.size, 12, `season ${season}, spell ${spell}`);
    }
  for (let season = 1; season <= 4; season++) {
    for (let hour = 1; hour <= 4; hour++) {
      let last;
      for (let i = 0; i < 27; i++) {
        const sky = currentSky(hour, season, AUTO, i * 180000);
        assert.deepEqual(sky, currentSky(hour, season, AUTO, (i + 1) * 180000 - 1));
        assert.notEqual(sky.climate, last);
        assert.equal(sky.hour, hour);
        last = sky.climate;
        seen.add(last);
        art.add(sceneArt(0, sky.hour, last));
      }
      for (let c = 0; c < AUTO; c++) {
        assert.equal(currentSky(hour, season, c, 0).climate, c);
        assert.deepEqual(currentSky(hour, season, c, 0), currentSky(hour, season, c, 180000));
      }
    }
  }
  assert.equal(seen.size, 12);
  assert.equal(art.size, 6);
  for (const file of art) assert.ok(fs.statSync(path.join(__dirname, '../src/public', file)).size > 300000);
  assert.equal(currentSky(2, 2, 9, 0).hour, 4);
  assert.equal(currentSky(4, 3, 10, 0).hour, 2);
});

test('V9.0.3 · Trình duyệt có thể phân tích toàn bộ mô-đun Tông Môn', () => {
  const { spawnSync } = require('node:child_process');
  const root = path.join(__dirname, '../src/public');
  for (const folder of ['return', 'sect']) {
    for (const filename of fs.readdirSync(path.join(root, folder)).filter((name) => name.endsWith('.js'))) {
      const input = fs.readFileSync(path.join(root, folder, filename));
      const result = spawnSync(process.execPath, ['--check', '--input-type=module'], { input });
      assert.equal(result.status, 0, filename + ' ' + result.stderr);
    }
  }
});

test('V9.3 · 48 hình thái khác nhau có kênh trong suốt', () => {
  const hashes = new Set();
  for (let i = 0; i < 16; i++)
    for (let f = 0; f < 3; f++) {
      const file = 'beast' + i + '-' + f + '.webp';
      const data = fs.readFileSync(path.join(__dirname, '../src/public/return/art', file));
      assert.equal(data.toString('ascii', 8, 12), 'WEBP');
      assert.ok(data.includes(Buffer.from('ALPH')) || data.includes(Buffer.from('VP8L')), file);
      hashes.add(require('node:crypto').createHash('sha256').update(data).digest('hex'));
    }
  assert.equal(hashes.size, 48);
});

test('V9.4 · Cùng 17 địa điểm, không sót hoặc lặp, trên hai phiên bản Sơn đồ', async () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/public/return/places.js'), 'utf8');
  const code = "const document={documentElement:{lang:'vi'}};\n" + source;
  const { vistas, phoneView, phonePoints, sitesFor, marginTall, spanTall, points } = await import(
    'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
  );
  assert.deepEqual(
    vistas.flatMap((v) => v[4]).sort((a, b) => a - b),
    Array.from({ length: 17 }, (_, i) => i + 1),
  );
  assert.equal(vistas.length, 6);
  assert.equal(phoneView.length, 6);
  assert.equal(sitesFor({ mapTall: true }), phonePoints);
  assert.equal(sitesFor({ mapTall: false }), points);
  for (const list of [phonePoints, points]) {
    const start = list === phonePoints ? marginTall : 0,
      end = start + (list === phonePoints ? spanTall : 1672);
    assert.equal(list.length, 18);
    list.slice(1).forEach(([x, y, w, h], i) => {
      assert.ok(x > start && x < end && y > 0 && y < 941 && w > 0 && h > 0);
      assert.equal(
        list.slice(1).findIndex(([a, b, c, d]) => Math.abs(x - a) < c / 2 && Math.abs(y - b) < d / 2),
        i,
      );
    });
  }
});

test('V9.4 · Sáu tranh ngang, sáu tranh dọc và sáu lớp cận cảnh', async () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/public/return/places.js'), 'utf8');
  const { sceneArt } = await import(
    'data:text/javascript;base64,' +
      Buffer.from("const document={documentElement:{lang:'vi'}};\n" + source).toString('base64')
  );
  const names = new Set();
  for (const [hour, sky] of [
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
    [2, 3],
    [2, 5],
  ]) {
    const url = sceneArt(0, hour, sky);
    for (const [file, w, h] of [
      [url, 1672, 941],
      [sceneArt(0, hour, sky, true), 941, 1672],
      [url.replace('.webp', '-fine.webp'), 3344, 1882],
    ]) {
      names.add(file);
      const image = fs.readFileSync(path.join(__dirname, '../src/public', file));
      assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8 ');
      assert.equal(image.readUInt16LE(26) & 16383, w);
      assert.equal(image.readUInt16LE(28) & 16383, h);
    }
  }
  assert.equal(names.size, 18);
  for (const name of ['pine', 'maple', 'barge']) {
    const image = fs.readFileSync(path.join(__dirname, '../src/public/return/art', name + '.webp'));
    assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8X');
    assert.ok(image[20] & 16);
  }
});
