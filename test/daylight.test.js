const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../src/public');
const load = name => import('data:text/javascript;base64,' +
  fs.readFileSync(path.join(root, 'return', name + '.js')).toString('base64'));

test('Bốn buổi và ba kiểu thời tiết có tranh riêng trên cả hai bản đồ', async () => {
  const { skyArt } = await load('daylight');
  const { mapImage } = await load('summits');
  for (const tall of [false,true]) {
    const scenes = [[1,0],[2,0],[3,0],[4,0],[2,1],[2,3],[2,5]];
    const urls = new Set(scenes.map(([hour,weather]) => skyArt(tall,hour,weather)));
    assert.ok(urls.has(mapImage(tall)));
    assert.equal(urls.size, scenes.length);
    for (const url of urls) {
      const data = fs.readFileSync(path.join(root,url));
      assert.equal(data.toString('ascii',8,12),'WEBP');
      assert.equal(data.length,data.readUInt32LE(4)+8);
      const frame = data.indexOf('VP8 ');
      assert.ok(frame >= 12);
      const w = data.readUInt16LE(frame+14), h = data.readUInt16LE(frame+16);
      assert.ok(Math.abs(w/h - (tall ? 580/1250 : 3272/1840)) < .003, url);
    }
  }
});

test('Mưa, tuyết và giông vẫn đổi ánh sáng theo giờ', async () => {
  const { skyArt, lightingKey } = await load('daylight');
  for (const climate of [1,3,5]) {
    const keys = new Set([1,2,3,4].map(h => lightingKey(0,h,climate)));
    assert.equal(keys.size,4);
    assert.notEqual(skyArt(false,4,climate), skyArt(false,4,0));
  }
  assert.notEqual(lightingKey(0,2,4),lightingKey(0,2,7));
  assert.equal(lightingKey(16,4,0),''); // Động Phủ đã có tranh đêm riêng.
});

test('Giữ ánh lửa ấm khi ánh trăng chiếu lên vật liệu xung quanh', async () => {
  const { illuminate } = await load('daylight');
  const rgba = new Uint8ClampedArray([220,220,220,255, 252,163,37,255]);
  const surface = { drawImage(){}, getImageData:()=>({data:rgba}), putImageData(){} };
  const before = global.document;
  global.document = { createElement:()=>({getContext:()=>surface}) };
  try {
    illuminate({ naturalWidth:2, naturalHeight:1 },{scene:2,hour:4,climate:0,prefs:{}});
    assert.ok(rgba[2] > rgba[0]);
    assert.ok(rgba[4] > 190 && rgba[4] > 2*rgba[6]);
    assert.equal(rgba[3],255);
  } finally {
    if (before === undefined) delete global.document;
    else global.document = before;
  }
});
