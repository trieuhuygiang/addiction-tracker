const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../src/public');
const source = file => fs.readFileSync(path.join(root, 'return', file), 'utf8');

// Record draw operations without a DOM, while retaining the actual pillar positions.
async function loadRooms() {
  const pillars = source('craft.js').match(/export const pillars = \[[\s\S]*?\];/)[0];
  const code = source('interiors.js')
    .replace(/^import .*spirit\.js.*$/m, `
      const dot = (c,...args) => c.dot(...args);
      const mist = (c,...args) => c.mist(...args);
      const texture = src => ({src, naturalHeight: 420, naturalWidth: 360});
    `)
    .replace(/^import .*craft\.js.*$/m, pillars);
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
}

function draw(interiors, scene, time, narrow = false, options = {}) {
  const ops = [];
  let depth = 0;
  const context = new Proxy({
    save() { depth++; },
    restore() { assert.ok(depth-- > 0); },
    createLinearGradient() { return { addColorStop() {} }; },
  }, {
    get(target, name) {
      if (name in target) return target[name];
      return (...args) => {
        for (const v of args) if (typeof v === 'number') assert.ok(Number.isFinite(v), scene + ' ' + name);
        ops.push([name, ...args]);
      };
    },
  });
  const state = { scene, narrow, prefs: {}, fx: '', u: 0, ...options };
  interiors(context, state, time, { flame: (c,...a) => c.flame(...a), ripple: (c,...a) => c.ripple(...a) });
  assert.equal(depth, 0, scene);
  return ops;
}

test('22 nội cảnh có chuyển động riêng và đủ hình trang trí', async () => {
  const { interiors } = await loadRooms();
  const files = new Set();
  const effects = new Set();
  for (let scene = 1; scene <= 22; scene++) {
    const first = draw(interiors, scene, 1);
    const second = draw(interiors, scene, 2);
    assert.notDeepEqual(first, second, 'scene ' + scene);
    effects.add(JSON.stringify(first.filter(([op]) => op !== 'drawImage')));
    for (const [op, image] of first) {
      if (op === 'drawImage') files.add(image.src.split('?')[0]);
    }
  }
  assert.equal(effects.size, 22);
  assert.equal(files.size, 25);
  assert.ok(files.has('/return/interiors/jade-pair.webp'));
  for (const file of files)
    assert.equal(fs.readFileSync(path.join(root, file)).toString('ascii', 8, 12), 'WEBP', file);
  assert.notDeepEqual(draw(interiors, 16, 2, true), draw(interiors, 16, 2));
  assert.deepEqual(draw(interiors, 0, 1), []);
});

test('Đôi ngọc trên quai đỉnh lắc đối xứng khi nhóm lửa và đứng yên ở chế độ tĩnh', async () => {
  const { interiors } = await loadRooms();
  const angles = options => draw(interiors, 4, 1, false, options)
    .filter(([op]) => op === 'rotate').map(([, a]) => a);
  const fire = { fx: 'fire', u: .025 };
  const idle = angles({});
  const shaken = angles(fire);
  assert.ok(shaken.some((a, i) => a - idle[i] > .4));
  assert.ok(shaken.some((a, i) => a - idle[i] < -.4));
  assert.deepEqual(angles({ ...fire, calm: true }), angles({ calm: true }));
});
