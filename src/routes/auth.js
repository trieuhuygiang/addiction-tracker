const router = require('express').Router();
const bcrypt = require('bcrypt');
const { hashPassword, verifyPassword } = require('../utils/password');
const db = require('../config/db');
const { recordLogin } = require('../utils/loginHistory');
const pages = {
  '/signup': 'Đăng ký',
  '/login': 'Đăng nhập',
  '/forgot-password': 'Đặt lại mật khẩu',
};
const rememberMs = 30 * 24 * 60 * 60 * 1000;
router.post('/logout', (req, res) => res.endSession('/'));
router.all(Object.keys(pages), async (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  const remember = req.method === 'POST' && req.body?.remember === 'on';
  const form = (error = null) => res.render('auth', { title: pages[req.path], error, remember });
  if (req.method !== 'POST') return form();
  const { username, password, confirmPassword, code } = req.body;
  if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password)
    return form('Hãy điền tên đăng nhập và mật khẩu.');
  if (req.path !== '/login' && password !== confirmPassword)
    return form('Mật khẩu xác nhận chưa khớp.');
  let user = await db.one('SELECT * FROM users WHERE username=$1', [username]);
  if (req.path === '/signup') {
    if (!/^[a-zA-Z0-9_]{1,60}$/.test(username))
      return form('Tên đăng nhập chỉ dùng chữ không dấu, số và dấu gạch dưới.');
    if (user) return form('Tên đăng nhập đã được dùng.');
    user = await db.one(
      'INSERT INTO users(username,password_hash,time_zone,language) VALUES ($1,$2,$3,$4) RETURNING *',
      [username, await hashPassword(password), res.locals.zone, res.locals.language],
    );
  } else if (req.path === '/forgot-password') {
    const invalid = 'Mã không đúng hoặc đã hết hạn.';
    if (!user?.reset_token || !code || !(await bcrypt.compare(code, user.reset_token)))
      return form(invalid);
    const ok = await db.one(
      `UPDATE users SET password_hash=$1,reset_token=NULL,reset_token_expiry=NULL,
      auth_version=auth_version+1 WHERE id=$2 AND reset_token=$3 AND reset_token_expiry>NOW() RETURNING id`,
      [await hashPassword(password), user.id, user.reset_token],
    );
    return ok ? res.go('/login', 'Đã đổi mật khẩu. Hãy đăng nhập lại.') : form(invalid);
  } else if (!user || !(await verifyPassword(password, user.password_hash))) {
    return form('Sai tên đăng nhập hoặc mật khẩu.');
  }
  await new Promise((resolve, reject) =>
    req.session.regenerate((err) => (err ? reject(err) : resolve())),
  );
  await recordLogin(user, req.path === '/signup');
  req.session.userId = user.id;
  req.session.version = user.auth_version;
  if (remember) req.session.cookie.maxAge = rememberMs;
  if (user.is_admin && password === '1')
    return res.go(
      '/dashboard',
      res.locals.en
        ? 'Change your administrator password in Admin before making the site public.'
        : 'Hãy đổi mật khẩu trong mục Quản trị trước khi mở website cho mọi người.',
    );
  res.go('/dashboard');
});
module.exports = router;
