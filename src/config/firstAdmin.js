const db = require('./db');
const { hashPassword } = require('../utils/password');

// Run once per database, before accepting requests. A unique marker also
// serializes concurrent initial starts against a shared PostgreSQL database.
module.exports = async function firstAdmin() {
  return db.transaction(async (tx) => {
    const marker = await tx.query(
      "INSERT INTO global_settings(setting_key,setting_value) VALUES ('initial_admin_checked','true') ON CONFLICT DO NOTHING RETURNING setting_key",
    );
    if (!marker.rows.length) return false;
    const existing = await tx.query('SELECT id FROM users LIMIT 1');
    if (existing.rows.length) return false;
    const password = process.env.INITIAL_ADMIN_PASSWORD || '1';
    const result = await tx.query(
      "INSERT INTO users(username,password_hash,is_admin) SELECT 'admin',$1,true WHERE NOT EXISTS (SELECT 1 FROM users) ON CONFLICT DO NOTHING RETURNING id",
      [await hashPassword(password)],
    );
    return result.rows.length > 0;
  });
};
