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
  assert.equal(precincts.length, 22);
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
  assert.equal(visited.size, 21);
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
