const router = require('express').Router();
const db = require('../config/db');

const { run } = require('../sect/world');
router.get('/tong-mon', (req, res) => res.render('mountain', { title: 'Tông Môn' }));
router.post('/api/tong-mon', async (req, res) => {
  if (!req.is('json') || !req.body || Array.isArray(req.body) || typeof req.body !== 'object')
    return res.sendStatus(400);
  try {
    const state = await run(req.user, res.locals.zone, req.body);
    res.json(state);
  } catch (e) {
    if ([400, 401, 403, 409].includes(e.status))
      return res.status(e.status).json({ error: res.locals.tr(e.message) });
    throw e;
  }
});
router.get('/api/tong-mon/board', async (req, res) => {
  const rows =
    await db.rows(`SELECT u.username AS name,coalesce((d.data->>'donated')::integer,0) AS score
   FROM disciples d JOIN users u ON d.uid=u.id WHERE d.listed=true
   ORDER BY score DESC,u.username LIMIT 100`);
  res.json(rows);
});
router.get('/api/tong-mon/members', async (req, res) => {
  if (!req.user.is_admin) return res.sendStatus(403);
  res.json(
    await db.rows(`SELECT u.id,u.username AS name,coalesce(d.office,case when u.is_admin then 0 else 8 end) AS office,
    coalesce(d.guardian,false) AS guardian FROM users u LEFT JOIN disciples d ON d.uid=u.id ORDER BY u.id`),
  );
});
module.exports = router;
