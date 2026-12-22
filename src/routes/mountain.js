const router = require('express').Router();
const db = require('../config/db');
const gallery = require('../sect/gallery');
const brands = require('../config/brand');

router.get('/tong-mon', async (req, res) => {
  const row = await db.one(
    `SELECT u.gallery_home, m.data->>'name' AS name
    FROM users u LEFT JOIN mountain m ON m.id=1 WHERE u.id=$1`,
    [req.user.id],
  );
  const name = row.name && row.name !== brands.vi.name ? row.name : res.locals.brand.name;
  res.render('mountain', {
    title: 'Tông Môn',
    name,
    works: gallery.paintings(res.locals.en),
    home: gallery.valid(row.gallery_home) ? row.gallery_home : 0,
  });
});

// Old tabs must never write to the archived game or read its member data.
router.use('/api/tong-mon', (req, res) => res.status(410).json({ retired: true }));
router.post('/api/gallery/home', async (req, res) => {
  if (!req.is('json') || !gallery.valid(req.body?.home)) return res.sendStatus(400);
  if (req.user.id !== req.body.account) return res.sendStatus(409);
  const row = await db.one(
    'UPDATE users SET gallery_home=$1 WHERE id=$2 AND auth_version=$3 RETURNING gallery_home AS home',
    [req.body.home, req.user.id, req.user.auth_version],
  );
  if (!row) return res.sendStatus(401);
  res.json(row);
});
module.exports = router;
