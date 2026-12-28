const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { paintings } = require('../src/sect/gallery');
const root = path.join(__dirname, '../src/public');
const code = fs.readFileSync(path.join(root, 'return/guide.js'));
const guide = import('data:text/javascript;base64,' + code.toString('base64'));

test('Hai bản đồ dùng đúng 19 điểm đến, có đủ ảnh và vùng bấm riêng', async () => {
  const load = name => import('data:text/javascript;base64,' +
    fs.readFileSync(path.join(root, 'return', name + '.js')).toString('base64'));
  const { bounds, mapImage, surveyMap, target } = await load('summits');
  const ids = (await guide).landmarks.map(([id]) => id).filter(Boolean).sort((a,b) => a-b);
  const check = url => {
    const bytes = fs.readFileSync(path.join(root, url));
    assert.equal(bytes.toString('ascii',8,12), 'WEBP');
  };
  check('/return/summits/atlas.webp');
  for (const tall of [false, true]) {
    check(mapImage(tall));
    const box = bounds(tall);
    const map = surveyMap(box, tall);
    assert.deepEqual(Object.keys(map).map(Number), ids);
    for (const id of ids) {
      const [x,y,w,h] = target(map[id]);
      assert.ok(x-w/2 > box.x && x+w/2 < box.x + box.w, id);
      assert.ok(y-h/2 > box.y && y+h/2 < box.y + box.h, id);
      for (const other of ids) {
        if (other === id) continue;
        const [a,b] = target(map[other]);
        assert.ok(Math.abs(x-a) > w/2 || Math.abs(y-b) > h/2, id + ' / ' + other);
      }
    }
  }
});

test('Tông Môn có đủ 20 ngoại cảnh, tên song ngữ và đường vào đúng cảnh', async () => {
  const { landmarks, districts, destination, exterior, simplify } = await guide;
  const ids = Array.from({length:18}, (_,i) => i).concat(20,22);
  assert.deepEqual(landmarks.map(([id]) => id).sort((a,b) => a-b), ids);
  const images = new Set();
  for (const [id, group, info] of landmarks) {
    assert.ok(group > 0 && districts[group]);
    assert.ok(info.split('|').length === 2 && info.split('|').every(Boolean));
    assert.equal(destination(id), ({0:'wide',20:'crossing',22:'heaven'})[id] || 'site' + id);
    for (const small of [false,true]) {
      const bytes = fs.readFileSync(path.join(root, exterior(id, small)));
      assert.equal(bytes.toString('ascii',8,12), 'WEBP');
      images.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
    }
  }
  assert.equal(images.size,40);
  assert.equal(simplify(paintings(false)[4].place), 'luyen dan cac');
  assert.equal(simplify('  ĐỌC   sách '), 'doc sach');
});

test('Thu nhỏ và kéo bản đồ không làm hở mép màn hình', async () => {
  const load = name => import('data:text/javascript;base64,' +
    fs.readFileSync(path.join(root, 'return', name + '.js')).toString('base64'));
  const { bounds, surveyMap, target } = await load('summits');
  const { overview, mapOffset } = await load('framing');
  for (const [width,height,top,bottom] of [
    [320,568,0,112], [375,667,0,112], [390,844,37,140],
    [430,932,49,140], [568,320,0,57], [844,390,0,72],
    [1917,1031,0,0], [1366,615,0,0], [1536,735,0,0], [2560,1080,0,0],
  ]) {
    const tall = width / height < .74;
    const box = bounds(tall);
    const home = overview(box, width, height, top, bottom, tall);
    function checkAxis(origin, span, viewport, k, centre) {
      const start = viewport / 2 - centre * k;
      for (const zoom of [1,1.01,1.08,1.3,3]) {
        for (const focus of [-5000, centre, 5000]) {
          const pos = mapOffset(origin, span, viewport, k * zoom, focus, k, centre);
          assert.ok(pos + origin * k * zoom <= .001);
          assert.ok(pos + (origin + span) * k * zoom >= viewport - .001);
          if (zoom === 1) assert.ok(Math.abs(start - pos) < .001);
        }
      }
      return start;
    }
    const x = checkAxis(box.x,box.w,width,home.kx,home.cx);
    const y = checkAxis(box.y,box.h,height,home.k,home.cy);
    for (const site of Object.values(surveyMap(box, tall))) {
      const [cx,cy] = target(site);
      assert.ok(x + cx*home.kx > 0 && x + cx*home.kx < width);
      assert.ok(y + cy*home.k > top && y + cy*home.k < height);
    }
  }
});
