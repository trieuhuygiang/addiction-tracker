const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../src/public');
const lib = (file) =>
  import(
    'data:text/javascript;base64,' +
      Buffer.from(
        "const document={documentElement:{lang:'vi'}},innerWidth=1440,innerHeight=810;\n" +
          fs.readFileSync(path.join(root, 'return', file + '.js'), 'utf8'),
      ).toString('base64')
  );

test('V10 · Lối đi hai chiều qua 17 khu, nội điện, hiên, cầu và góc nhìn ngược', async () => {
  const { precincts, excursions } = await lib('precincts');
  const { scenes, sceneArt } = await lib('places');
  assert.equal(precincts.length, 23);
  const visited = new Set([1]);
  for (const i of visited) {
    const [x, y, e, name, roads] = precincts[i];
    assert.ok(x >= 0 && x <= 1000 && y >= 0 && y <= 800 && e > 0 && name.length);
    assert.equal(roads.length, new Set(roads).size);
    for (const j of roads) {
      assert.ok(precincts[j][4].includes(i), i + ' → ' + j);
      visited.add(j);
    }
    assert.ok(scenes[i]?.length > 0);
    for (const [action, x, y] of scenes[i])
      if (x !== undefined) assert.ok(x > 0 && x < 1672 && y > 0 && y < 941, action);
    for (const hour of [2, 4]) assert.ok(fs.existsSync(path.join(root, sceneArt(i, hour, 0))));
  }
  assert.equal(visited.size, 22);
  assert.equal(excursions.length, 5);
  for (const [, course] of excursions)
    for (let i = 1; i < course.length; i++) assert.ok(precincts[course[i - 1]][4].includes(course[i]));
  assert.equal(sceneArt(19, 2, 0), '/return/arch/19.webp');
  assert.notEqual(sceneArt(19, 2, 0), sceneArt(16, 2, 0));
});
test('V10 · Xoay màn hình tại mỗi công trình giữ mốc cũ, không ghi đè bài trí', async () => {
  const { projectSite } = await lib('precincts');
  const { points, phonePoints } = await lib('places');
  const source = JSON.stringify([points, phonePoints]);
  for (let i = 1; i <= 17; i++) {
    const [x, y] = points[i],
      t = projectSite(x, y, points, phonePoints);
    assert.deepEqual(t, phonePoints[i].slice(0, 2));
    assert.deepEqual(projectSite(...t, phonePoints, points), [x, y]);
  }
  assert.equal(source, JSON.stringify([points, phonePoints]));
});
test('V10 · Có đủ 96 mảnh cận, góc 3× chỉ cần tải một phần', async () => {
  const { tilePlan } = await lib('detail');
  for (const mapTall of [false, true]) {
    const x = mapTall ? 195 : 836,
      y = mapTall ? 422 : 470.5,
      k = 3;
    const plan = tilePlan({ x: x - 836 * k, y: y - 470.5 * k, k, mapTall }, 2 * x, 2 * y);
    assert.ok(plan.length > 0 && plan.length < 8);
    assert.equal(new Set(plan.map((t) => t.id)).size, plan.length);
    for (const time of ['map', 'dawn', 'noon', 'storm', 'snow', 'night'])
      for (let i = 0; i < 8; i++) {
        const f = path.join(root, 'return/art/tiles', (mapTall ? 'tall-' : '') + time + '-' + i + '.webp');
        const im = fs.readFileSync(f);
        assert.equal(im.toString('ascii', 8, 12), 'WEBP');
        assert.ok(im.length > 10000);
      }
  }
});

// Relief maps: four grey sheets stacked in one lossy WebP, read by its VP8 header.
const webpSize = (file) => {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('latin1', 8, 12), 'WEBP');
  assert.equal(b.toString('latin1', 12, 16), 'VP8 ');
  return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
};
test('V10.1 · Mọi khu đều có bản đồ chiều sâu, tầng mây và luồng khói hợp lệ', async () => {
  const { relief, reliefKey, toneFor } = await lib('relief');
  const states = [0, 1].map((tall) => ({ scene: 0, hour: 2, climate: 0, mapTall: !!tall }));
  for (let i = 1; i < 23; i++) states.push({ scene: i, hour: 2, climate: 0 });
  for (const hour of [2, 4]) for (const narrow of [false, true]) states.push({ scene: 16, hour, climate: 0, narrow });
  const used = new Set();
  for (const s of states) {
    const key = reliefKey(s),
      conf = relief[key];
    used.add(key);
    assert.ok(conf, key);
    const [w, h] = webpSize(path.join(root, 'return/relief', key + '.webp'));
    assert.equal(h % 4, 0, key);
    const wide = !(s.mapTall || s.narrow);
    assert.equal(w > h / 4, wide, key);
    assert.equal(conf.banks.length, 4, key);
    for (const b of conf.banks) {
      assert.equal(b.length, 8, key);
      assert.ok(b.every(Number.isFinite) && b[1] > 0 && b[3] >= 0 && b[3] <= 1, key);
    }
    assert.ok((conf.plumes || []).length <= 8, key);
    for (const p of conf.plumes || []) assert.ok(p.length === 5 && p.every(Number.isFinite) && p[2] > 0, key);
    if (s.scene) assert.equal(toneFor(s, key).shade.length, 3);
    else
      for (let hour = 1; hour <= 4; hour++)
        for (let climate = 0; climate < 12; climate++) {
          const t = toneFor({ ...s, hour, climate }, key);
          for (const k of ['amount', 'wind', 'ray', 'halo', 'air']) assert.ok(t[k] >= 0 && t[k] < 4, k);
        }
  }
  assert.deepEqual([...used].sort(), Object.keys(relief).sort());
});
test('V10.1 · Lựa chọn Mây khói có đủ hai ngôn ngữ và mặc định giữ nguyên tài khoản cũ', async () => {
  const { hazes, defaults } = await lib('places');
  assert.equal(defaults.haze, 0);
  assert.equal(hazes.length, 4);
  for (const v of hazes) assert.equal(v.split('|').length, 2);
});

test('V11 · Thần thú đang triệu hồi đều có chỗ đứng, từ một đến bốn con, ở cả hai chiều màn hình', async () => {
  const { relief } = await lib('relief');
  for (const key of ['day', 'home', 'portrait-day', 'portrait-home', '1', '19']) {
    const { perch } = relief[key],
      width = key.startsWith('portrait') ? 863 : 1672;
    assert.equal(perch.length, 4, key);
    perch.forEach((spots, n) => {
      assert.equal(spots.length, n + 1, key);
      for (const [x, y, w, depth, bank, air] of spots) {
        assert.ok(x - w * 0.62 > -60 && x + w * 0.62 < width + 60 && y > 0, key);
        assert.ok(depth > 0 && depth < 0.5 && Number.isInteger(bank) && bank < 4 && air >= 0 && air < 0.4, key);
      }
    });
  }
});
test('V11 · Sơn môn mới khớp mười hai tranh, không còn vòng bát quái', () => {
  const at = (f) => path.join(root, 'return', f);
  for (const tall of ['', 'tall-'])
    for (const light of ['map', 'noon', 'night', 'dawn', 'storm', 'snow'])
      assert.deepEqual(webpSize(at('art/' + tall + light + '.webp')), tall ? [941, 1672] : [1672, 941]);
  for (const f of ['art/striker.webp', 'art/gate-lantern.webp', 'arch/1.webp']) assert.ok(fs.existsSync(at(f)), f);
  for (const f of ['realm.js', 'relief.js', 'gate.js', 'stir.js'])
    assert.doesNotMatch(fs.readFileSync(at(f), 'utf8'), /trigram|bagua|ringTone|uRing/i);
});

test('V11.1 · Hào quang chính khí có mặt ở mọi khung tranh, tâm sáng nằm trong tranh', async () => {
  const { relief, toneFor } = await lib('relief');
  for (const [key, conf] of Object.entries(relief)) {
    const [w, h] = key.startsWith('portrait') ? [863, 1823] : key === 'tall-map' ? [941, 1672] : [1672, 941];
    assert.ok(conf.halo?.length >= 4 && conf.halo.every(Number.isFinite), key);
    const [x, y, r, horizon] = conf.halo;
    assert.ok(x > 0 && x < w && y > 0 && y < h && r > 100 && horizon > 0, key);
  }
  for (let hour = 1; hour <= 4; hour++)
    for (let climate = 0; climate < 12; climate++) {
      const t = toneFor({ scene: 0, hour, climate }, 'map');
      assert.ok(t.halo > 0.5 && t.aura.length === 3);
    }
});

test('V13 · Đại cảnh Cửu Trùng Thiên đủ tranh, phủ kín khung nhìn ngang và dọc', async () => {
  const { plans, bounds } = await lib('grand');
  const has = (file) => assert.ok(fs.existsSync(path.join(root, 'return', file)), file);
  for (const side of ['wide', 'tall']) {
    const { back, front } = plans[side],
      all = [...back, ...front],
      box = bounds(side === 'tall');
    for (const [name, x, y, w, f, o = {}] of all) {
      if (['light', 'rays'].includes(name)) continue;
      assert.ok([x, y, w, f].every(Number.isFinite) && w > 0 && f > 0, name);
      if (name === 'mist') assert.ok(o.h > 0);
      else has((name === 'barge' ? 'art/' : 'vista/') + name + '.webp');
      if (o.sail) assert.ok(o.sail.length === 4 && o.sail.every(Number.isFinite), name);
    }
    // Planes are drawn from the horizon to the visitor. The lake lies at depth 1.
    assert.ok(back.filter((r) => r[4]).every((r) => r[4] <= 1) && front.filter((r) => r[4]).every((r) => r[4] >= 1));
    // The outer world holds the whole old panorama.
    assert.ok(box.y < 0 && box.y + box.h > 941 && box.x + box.w / 2 === 836);
  }
  for (const sky of ['trua', 'sang', 'chieu', 'dem', 'giong', 'tuyet']) has('vista/troi-' + sky + '.webp');
  has('vista/vien.webp');
  has('vista/tall-vien.webp');
});

test('V13.0.1 · Mã vẽ luôn tự tính mức thu nhỏ của tranh, không để chip đồ họa đoán', () => {
  // On Apple hardware an implicit level inside a branch draws dotted outlines over the paintings.
  for (const file of ['return/realm.js', 'return/grand.js', 'js/living-shaders.js']) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    assert.ok(source.includes('textureLod('), file);
    assert.doesNotMatch(source, /(?<![A-Za-z])texture\((?:u[A-Z]\w*|tex|map)\s*,/, file);
  }
});

test('V14 · Đủ 17 nơi trên toàn cảnh, trong khung nhìn và không chồng lên nhau', () => {
  // The data of the map lives in two modules, so read them together.
  const grand = fs.readFileSync(path.join(root, 'return/grand.js'), 'utf8');
  const peaks = fs.readFileSync(path.join(root, 'return/peaks.js'), 'utf8');
  const code = (
    grand +
    peaks
      .slice(peaks.indexOf('const { sin'))
      .replace(/^const \{ sin.*$/m, '')
      .replace(/^const smooth.*$/m, 'const smooth = (x) => x;')
  ).replace(/export /g, '');
  const { mapSites, bounds } = new Function(
    'const mist = 0, dot = 0, plume = 0, garland = 0, silk = 0, fire = 0, sentry = 0, currents = 0, Path2D = class {};' +
      code +
      ';return { mapSites, bounds };',
  )();
  for (const tall of [false, true]) {
    const box = bounds(tall),
      list = mapSites(tall).slice(1);
    assert.equal(list.length, 17);
    for (const [i, [x, y, w, h]] of list.entries()) {
      assert.ok([x, y, w, h].every(Number.isFinite), 'site ' + (i + 1));
      assert.ok(x > box.x && x < box.x + box.w && y > box.y && y < box.y + box.h, 'site ' + (i + 1));
      for (const [a, b] of list.slice(i + 1)) assert.ok(Math.hypot(a - x, b - y) > box.w * 0.03, 'site ' + (i + 1));
    }
  }
});

test('V14 · Cửu Trùng Thiên có nội điện riêng, Chốn Về không còn', async () => {
  const { precincts } = await lib('precincts');
  const { sceneArt, scenes, ribbons } = await lib('places');
  assert.notEqual(sceneArt(22, 2, 0), sceneArt(18, 2, 0));
  assert.ok(
    fs.existsSync(path.join(root, sceneArt(22, 2, 0))) && fs.existsSync(path.join(root, 'return/relief/22.webp')),
  );
  assert.ok(scenes[22].length && ribbons[22].length && precincts[2][4].includes(22) && precincts[22][4].includes(2));
  // An old copy may still lie in an updated folder, but nothing opens it.
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'return/valley.js'), 'utf8'), /studio/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, '../views/valley.ejs'), 'utf8'), /studio|Chốn Về/);
});

test('V15 · 48 thần thú có đủ bộ phận rời, khớp nối nằm trong tranh', () => {
  const dir = path.join(root, 'return/art/than');
  for (let i = 0; i < 16; i++)
    for (let f = 0; f < 3; f++) {
      const key = i + '-' + f;
      assert.ok(fs.existsSync(path.join(dir, key + '.webp')), key);
      const data = fs.readFileSync(path.join(dir, key + '.bin'));
      const [head, n, m] = [0, 4, 8].map((o) => data.readUInt32LE(o));
      assert.equal(data.length, 12 + head + n * 12 + m * 2, key);
      const info = JSON.parse(data.toString('utf8', 12, 12 + head));
      const names = info.p.map((p) => p.n);
      assert.ok(names.includes('body') && (i === 6 || names.includes('head')) && names.length >= 3, key);
      assert.equal(info.p.at(-1).v[1], n);
      assert.equal(info.p.at(-1).i[1], m);
      for (const p of info.p) {
        assert.ok(p.b.length >= 2 && p.b.flat().every((v) => v > -0.05 && v < 1.05), key + ' ' + p.n);
        for (let k = p.i[0]; k < p.i[1]; k++) {
          const v = data.readUInt16LE(12 + head + n * 12 + k * 2);
          assert.ok(v >= p.v[0] && v < p.v[1], key + ' ' + p.n);
        }
      }
    }
});

test('V15 · Dáng chạy, nhịp cánh và hành trình liền mạch, không giật', async () => {
  const gait = await lib('gait');
  const life = fs
    .readFileSync(path.join(root, 'return/life.js'), 'utf8')
    .replace(/^import .*$/m, fs.readFileSync(path.join(root, 'return/gait.js'), 'utf8').replace(/export /g, ''))
    .replace(/\nconst \{ sin, cos, PI, floor, max, exp \} = Math;/, '\nconst { exp } = Math;');
  const { behavior, journey } = await import('data:text/javascript;base64,' + Buffer.from(life).toString('base64'));
  for (let i = 0; i < 16; i++) {
    let last = gait.gait(i, 1, 0),
      mood = behavior(i, 1, 0);
    for (let t = 1 / 60; t < 40; t += 1 / 60) {
      const g = gait.gait(i, 1, t),
        b = behavior(i, 1, t);
      assert.ok(g.phase >= last.phase - 1e-6 && g.phase - last.phase < 0.06, i + ' phase ' + t);
      assert.ok(Math.abs(g.glide - last.glide) < 0.1, i + ' glide ' + t);
      assert.ok(Math.hypot(b.x - mood.x, b.y - mood.y) < 0.04, i + ' path ' + t);
      last = g;
      mood = b;
    }
  }
  // It only turns round while the cloud hides it.
  for (let slot = 0; slot < 4; slot++) {
    let last = journey(slot, 0);
    for (let t = 1 / 60; t < 120; t += 1 / 60) {
      const w = journey(slot, t);
      if (w.turned !== last.turned || Math.abs(w.along - last.along) > 0.1)
        assert.ok(w.alpha < 0.02 && last.alpha < 0.02);
      last = w;
    }
  }
});

test('V15 · Tranh đồng hồ không bị kéo méo, mảnh treo là hình cắt rời', async () => {
  const shader = fs.readFileSync(path.join(root, 'js/living-shaders.js'), 'utf8');
  assert.doesNotMatch(shader, /sway\*w\.r|reach\*\(1\.\+surge/);
  const code = (f) => 'data:text/javascript;base64,' + fs.readFileSync(path.join(root, 'js', f)).toString('base64');
  const { pieces } = await import(code('living-pieces.js')),
    { paintings } = await import(code('living-paintings.js'));
  for (const [id, { scale, list }] of Object.entries(pieces)) {
    assert.ok(paintings[id] && fs.existsSync(path.join(root, 'art/living', id + '-treo.webp')), id);
    assert.ok(list.length > 0 && list.length <= 12, id);
    for (const r of list) {
      assert.equal(r.length, 12);
      for (const o of [4, 6]) assert.ok(r[o] + r[2] * scale <= 1.001 && r[o + 1] + r[3] * scale <= 1.001, id);
    }
  }
});

test('V15.0.1 · Bảng tên trên bản đồ luôn được ưu tiên hơn thần thú bay ngang phía sau', () => {
  const source = fs.readFileSync(path.join(root, 'return/valley.js'), 'utf8');
  assert.match(source, /const named = !!e\.target\.closest\('\.spot span'\);/);
  assert.match(source, /S\.animals\?\.length && e\.detail && !named/);
});

test('V16 · Tranh đồng hồ đứng yên, mọi thứ chuyển động là vật thể riêng', async () => {
  const load = (f) =>
    import('data:text/javascript;base64,' + fs.readFileSync(path.join(root, 'js', f)).toString('base64'));
  const { plateFragment, glassFragment } = await load('living-shaders.js');
  // Neither the painting nor the glass knows the time or any noise: they cannot ripple.
  for (const shader of [plateFragment, glassFragment]) assert.doesNotMatch(shader, /uniform[^;]*\bT\b|fbm|vn\(/);
  const { createWorld } = await load('living-world.js'),
    { rings, RIM } = await load('living-scenes.js'),
    { paintings } = await load('living-paintings.js'),
    { pieces } = await load('living-pieces.js'),
    { life } = await load('living-life.js');
  assert.deepEqual(Object.keys(life).sort(), Object.keys(paintings).sort());
  for (const film of ['lua', 'khoi', 'may', 'roi'])
    assert.ok(fs.existsSync(path.join(root, 'art/living', film + '.webp')), film);
  for (const id of [...Object.keys(rings), ...Object.keys(paintings)]) {
    if (life[id]?.bare) assert.ok(fs.existsSync(path.join(root, 'art/living', id + '-nen.webp')), id);
    const world = createWorld({
      ring: rings[id],
      face: paintings[id],
      life: life[id],
      pieces: pieces[id]?.list,
      dial: paintings[id]?.dial || [0, 0, RIM],
    });
    for (let k = 0; k < 40; k++) {
      if (k === 20) world.poke();
      world.step(0.25);
      world.emit();
      for (const list of [world.back, world.front]) {
        const limit = list.memory.byteLength / 40;
        assert.ok(list.count < limit, id + ' đầy bộ đệm');
        const f = new Float32Array(list.memory);
        for (let n = 0; n < list.count; n++)
          for (let o = 0; o < 8; o++) assert.ok(Number.isFinite(f[n * 10 + o]), id);
      }
      assert.ok(world.pose.every((v) => Number.isFinite(v) && Math.abs(v) < 1.6), id + ' vật treo văng quá xa');
    }
    assert.ok(world.back.count + world.front.count > 0, id);
  }
});
