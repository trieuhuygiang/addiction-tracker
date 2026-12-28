const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const legendary = require('../src/legendary.json');
const kilns = require('../src/kilns.json');
const ranks = require('../src/ranks.json');
const { common, map, server } = require('../src/en.json');
const english = { ...common, ...map, ...server };
const read = (file) => fs.readFileSync(path.join(__dirname, '../src/public', file));
const load = (name) => import('data:text/javascript;base64,' + read('js/' + name + '.js').toString('base64'));

test('20 Thần đỉnh có đủ hai ngôn ngữ, mốc mở khóa và hai cỡ hình', () => {
  assert.equal(Object.keys(legendary).length, 20);
  for (const [id, day] of Object.entries(legendary)) {
    assert.ok(kilns[id] && english[kilns[id]], id);
    assert.ok(ranks.some((r) => r.days === day), id);
    for (const file of [id + '-clock.webp', 'kilns/' + id + '.webp'])
      assert.equal(read('art/' + file).toString('ascii', 8, 12), 'WEBP', id);
  }
});

test('51 lò có lửa dưới đáy, giữ đúng tâm đồng hồ và chuyển động khi chạm', async () => {
  const { paintings } = await load('living-paintings');
  const { life } = await load('living-life');
  const { createWorld } = await load('living-world');
  const css = read('css/style.css').toString();
  assert.doesNotMatch(css, /kiln-orbit/);
  assert.deepEqual(Object.keys(paintings).filter(id => paintings[id].baseMist).sort(), Object.keys(legendary).sort());
  const signatures = new Set();
  assert.equal(Object.keys(kilns).length, 51);
  for (const id of Object.keys(kilns)) {
    if (!(id in legendary)) {
      const { lamp, glint, ...effects } = life[id];
      signatures.add(JSON.stringify([paintings[id].motes, effects]));
    }
    const face = paintings[id];
    const [x, y, diameter] = face.dial;
    const rule = css.split("[data-kiln='" + id + "'] {")[1].split('}')[0];
    for (const [prop, value] of [['dial-x', 50 + x * 50], ['dial-y', 50 - y * 50], ['diameter', diameter * 100]]) {
      const percent = parseFloat(rule.split('--' + prop + ':')[1]);
      assert.ok(Math.abs(percent - value) < 0.01, id);
    }
    assert.ok(life[id].glint.length, id);
    const world = createWorld({ face, life: life[id], dial: face.dial });
    world.step(1);
    world.emit();
    const sprites = new Float32Array(world.back.memory);
    let flames = 0;
    for (let i = 0; i < world.back.count * 10; i += 10) {
      if (sprites[i + 7] === 16 && sprites[i + 1] < -.4 && sprites[i + 3] > .3 && sprites[i + 6] > 0) flames++;
    }
    // Two wide beds of flame, each one film as broad as the kiln's feet.
    assert.equal(flames, 2, id);
    assert.ok(read('art/living/' + id + '-sang.webp').length > 200, id);
    const idle = createWorld({ face, life: life[id], dial: face.dial });
    idle.step(1);
    idle.emit();
    idle.step(0.3);
    idle.emit();
    world.poke();
    world.step(0.3);
    world.emit();
    assert.ok(world.front.count > 0, id);
    assert.ok(!Buffer.from(idle.back.memory).equals(Buffer.from(world.back.memory)), id);
    assert.ok(face.dial[2] >= .44, id);
  }
  assert.equal(signatures.size, 31);
});

test('Chạm lò làm vật treo lắc rồi dịu dần hoặc kích hoạt hiệu ứng thuộc tính', async () => {
  const { paintings } = await load('living-paintings');
  const { pieces } = await load('living-pieces');
  const { life } = await load('living-life');
  const { createWorld } = await load('living-world');
  let pairs = 0, drops = 0;
  for (const id of Object.keys(kilns)) {
    const face = paintings[id], list = pieces[id]?.list || [];
    assert.notEqual(Boolean(list.length), Boolean(face.response), id);
    const make = () => createWorld({ face, pieces: list, life: life[id], dial: face.dial });
    const idle = make(), touched = make();
    const advance = dt => {
      for (const world of [idle, touched]) {
        world.step(dt);
        world.emit();
      }
    };
    advance(1);
    touched.poke();
    advance(.13);
    if (!list.length) {
      assert.ok(touched.front.count > idle.front.count, id);
      continue;
    }
    pairs++;
    drops += list.length;
    list.forEach((p, i) => {
      const change = touched.pose[i*3] - idle.pose[i*3];
      assert.ok(change * (p[8] < .5 ? -1 : 1) > .17, id + ' ' + change);
    });
    advance(3);
    list.forEach((_, i) => assert.ok(Math.abs(touched.pose[i*3] - idle.pose[i*3]) < .05, id));
  }
  assert.deepEqual([pairs, drops], [24, 66]);
});
