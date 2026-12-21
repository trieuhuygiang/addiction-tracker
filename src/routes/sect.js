const router = require('express').Router();
const { hashPassword } = require('../utils/password');
const db = require('../config/db');
const { listMembers } = require('../utils/loginHistory');
const { validDate, autoTrack } = require('../utils/progress');
router.get('/cong-phap', async (req, res) => {
  const books = await db.rows('SELECT * FROM cong_phap ORDER BY thu_tu,id');
  res.render('books', { title: 'Công pháp', books });
});
router.use((req, res, next) =>
  req.user.is_admin ? next() : res.fail('Chỉ quản trị viên có thể vào mục này.', 403),
);
router.post(['/cong-phap/create', '/cong-phap/:id/edit'], async (req, res) => {
  const { ten, mo_ta, noi_dung, loai, thu_tu, cap_do } = req.body;
  if (!ten?.trim()) return res.fail('Hãy nhập tên công pháp.');
  const params = [
    ten.trim(),
    mo_ta,
    noi_dung,
    loai || res.locals.tr('Tổng hợp'),
    Number(thu_tu) || 0,
    cap_do || res.locals.tr('Nhập môn'),
  ];
  if (req.params.id)
    await db.query(
      'UPDATE cong_phap SET ten=$1,mo_ta=$2,noi_dung=$3,loai=$4,thu_tu=$5,cap_do=$6,updated_at=NOW() WHERE id=$7',
      [...params, req.params.id],
    );
  else
    await db.query(
      'INSERT INTO cong_phap(ten,mo_ta,noi_dung,loai,thu_tu,cap_do,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [...params, req.user.id],
    );
  res.go('/cong-phap', 'Đã lưu công pháp.');
});
router.post('/cong-phap/:id/delete', async (req, res) => {
  await db.query('DELETE FROM cong_phap WHERE id=$1', [req.params.id]);
  res.go('/cong-phap', 'Đã xóa công pháp.');
});
router.get(['/admin', '/users'], async (req, res) => {
  res.render('admin', { title: 'Quản trị', ...(await listMembers(res.locals.zone, res.locals.locale)) });
});
router.post(['/admin/users/create', '/admin/users/update'], async (req, res) => {
  const { userId, username, email, password, confirmPassword, isAdmin } = req.body;
  if (!username?.trim() || username.length > 100) return res.fail('Hãy nhập tên đăng nhập.');
  // Leave both password fields blank when editing only the profile.
  const changePassword = !userId || password || confirmPassword;
  if (changePassword && (typeof password !== 'string' || !password))
    return res.fail('Hãy nhập mật khẩu.');
  if (changePassword && password !== confirmPassword) return res.fail('Mật khẩu xác nhận chưa khớp.');
  const hash = changePassword ? await hashPassword(password) : null;
  const conflict = await db.one('SELECT id FROM users WHERE username=$1 AND id<>$2', [
    username.trim(),
    Number(userId) || 0,
  ]);
  if (conflict) return res.fail('Tên đăng nhập đã được dùng.');
  const args = [
    username.trim(),
    email || null,
    hash,
    Number(userId) === req.user.id || isAdmin === 'on',
  ];
  if (userId)
    await db.query(
      `UPDATE users SET username=$1,email=$2,password_hash=COALESCE($3,password_hash),is_admin=$4,
    reset_token=NULL,auth_version=auth_version+1 WHERE id=$5`,
      [...args, userId],
    );
  else
    await db.query(
      'INSERT INTO users(username,email,password_hash,is_admin) VALUES ($1,$2,$3,$4)',
      args,
    );
  if (Number(userId) === req.user.id) return res.endSession('/login');
  res.go('/admin', 'Đã lưu tài khoản.');
});
router.post('/admin/users/:id/delete', async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.fail('Không thể tự xóa tài khoản quản trị.');
  await db.transaction(async (tx) => {
    await tx.query('UPDATE global_settings SET updated_by=NULL WHERE updated_by=$1', [id]);
    await tx.query('DELETE FROM users WHERE id=$1', [id]);
  });
  res.go('/admin', 'Đã xóa tài khoản.');
});
router.post('/admin/motion', async (req, res) => {
  await db.query(
    "UPDATE global_settings SET setting_value=$1,updated_by=$2,updated_at=NOW() WHERE setting_key='background_video_enabled'",
    [String(!res.locals.motion), req.user.id],
  );
  res.go('/admin');
});
router.post('/admin/auto-track', async (req, res) => {
  if (!validDate(req.body.date) || req.body.date > res.locals.today)
    return res.fail('Ngày không hợp lệ.');
  const n = await autoTrack(req.body.date);
  res.go(
    '/admin',
    res.locals.en
      ? 'Marked previously empty journals as clean. Accounts updated: ' + n
      : 'Đã ghi Thanh tịnh cho ' + n + ' tài khoản chưa điểm danh.',
  );
});
module.exports = router;
