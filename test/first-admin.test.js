const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'new-install-'));
process.chdir(dir);
Object.assign(process.env, {
  DB_NAME: '',
  DB_HOST: '',
  DATABASE_URL: '',
  NODE_ENV: 'test',
  DATA_DIR: dir,
  INITIAL_ADMIN_PASSWORD: '',
});
const db = require('../src/config/db');
const firstAdmin = require('../src/config/firstAdmin');
const { hashPassword, verifyPassword } = require('../src/utils/password');
test('Tạo admin đúng một lần khi cài mới, giữ mật khẩu và quyền sau khởi động lại', async (t) => {
  await db.open();
  t.after(async () => {
    await db.close();
    process.chdir(os.tmpdir());
    fs.rmSync(dir, { recursive: true, force: true });
  });
  assert.equal(await firstAdmin(), true);
  const [u] = await db.rows('SELECT * FROM users');
  assert.equal(u.username, 'admin');
  assert.equal(u.is_admin, true);
  assert.notEqual(u.password_hash, '1');
  assert.equal(await verifyPassword('1', u.password_hash), true);
  const updated = await hashPassword('changed');
  await db.query('UPDATE users SET password_hash=$1,is_admin=false WHERE id=$2', [updated, u.id]);
  await db.close();
  await db.open();
  assert.equal(await firstAdmin(), false);
  assert.deepEqual(await db.rows('SELECT password_hash,is_admin FROM users'), [
    { password_hash: updated, is_admin: false },
  ]);
  await db.query('DELETE FROM users WHERE id=$1', [u.id]);
  assert.equal(await firstAdmin(), false);
});
