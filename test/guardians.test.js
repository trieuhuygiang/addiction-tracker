const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const worlds = require('../src/landscapes');

test('Mỗi giao diện có một linh thú riêng, đủ các bộ phận và ảnh xem trước', () => {
  const names = new Set(),
    art = new Set();
  const publicDir = path.resolve(__dirname, '../src/public');
  const check = (file) => {
    const data = fs.readFileSync(path.join(publicDir, file));
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', file);
    assert.ok(data.length > 1000, file);
    return data;
  };
  for (const [id, w] of Object.entries(worlds)) {
    assert.ok(w.spirit[0] && w.spirit[1]);
    names.add(w.spirit[0]);
    art.add(check('guardians/' + id + '.webp').toString('base64'));
    check('guardians/' + id + '-part.webp');
    if (w.art) check('guardians/small/' + id + '.webp');
  }
  assert.equal(names.size, 17);
  assert.equal(art.size, 17);
});
test('Tranh có thú vẽ sẵn dùng nền sạch riêng, giữ nguyên bộ tranh Tông Môn', () => {
  const replaced = [18, 19, 20, 21, 22, 24, 25, 26, 27, 29];
  for (const w of Object.values(worlds)) {
    const folder = replaced.includes(w.art) ? '/guardians/view/' : '/sect/paintings/';
    assert.equal(w.backdrop, folder + (w.art || 17) + '.webp');
    assert.ok(fs.existsSync(path.join(__dirname, '../src/public', w.backdrop)));
  }
});
