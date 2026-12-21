const db = require('../src/config/db');
const crypto = require('node:crypto');
const bcrypt = require('bcrypt');
async function main() {
  const [action, name] = process.argv.slice(2);
  if (!name) throw Error('Nhập tên đăng nhập sau dấu --');
  await db.open();
  const user = await db.one('SELECT id FROM users WHERE username=$1', [name]);
  if (!user) throw Error('Không tìm thấy tài khoản.');
  if (action === 'admin') {
    await db.query('UPDATE users SET is_admin=true, auth_version=auth_version+1 WHERE id=$1', [user.id]);
    console.log('Đã cấp quyền quản trị. Hãy đăng nhập lại.');
  } else {
    const code = crypto.randomBytes(18).toString('hex');
    await db.query(
      "UPDATE users SET reset_token=$1, reset_token_expiry=NOW()+interval '15 minutes' WHERE id=$2",
      [await bcrypt.hash(code, 10), user.id],
    );
    console.log('Mã dùng một lần trong 15 phút tại /forgot-password\n' + code);
  }
}
main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(db.close);
