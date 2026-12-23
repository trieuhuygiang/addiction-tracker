require('dotenv').config();
process.env.TZ = 'UTC';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const pg = require('pg');
const env = process.env;
const external = !!(env.DATABASE_URL || env.DB_NAME || env.DB_HOST);
const dir = path.resolve(env.DATA_DIR || 'data');
const file = (name) => path.join(dir, name);
const local = !external;
let db, lock;

function secret() {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  if (env.NODE_ENV === 'production') throw Error('Cần cấu hình SESSION_SECRET.');
  if (!fs.existsSync(file('secret'))) {
    fs.writeFileSync(file('secret'), crypto.randomBytes(48).toString('hex'), {
      mode: 0o600,
      flag: 'wx',
    });
  }
  return fs.readFileSync(file('secret'), 'utf8').trim();
}

// A calendar day is a date string, never a midnight timestamp.
async function open() {
  if (env.NODE_ENV === 'production' && local) throw Error('Cần PostgreSQL cho chế độ production.');
  if (local || !env.SESSION_SECRET) fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  if (external) {
    pg.types.setTypeParser(1082, (value) => value);
    db = new pg.Pool(
      env.DATABASE_URL
        ? { connectionString: env.DATABASE_URL }
        : {
            host: env.DB_HOST,
            port: env.DB_PORT,
            database: env.DB_NAME,
            user: env.DB_USER,
            password: env.DB_PASSWORD,
          },
    );
    db.on('error', (e) => console.error(e.message));
    await db.query(schema);
  } else {
    // Only one process can own an embedded database directory.
    const pidFile = file('server.pid');
    if (fs.existsSync(pidFile)) {
      const pid = Number(fs.readFileSync(pidFile, 'utf8'));
      try {
        process.kill(pid, 0);
        throw Error('Hãy dừng máy chủ đang chạy trước.');
      } catch (e) {
        if (e.code !== 'ESRCH') throw e;
      }
      fs.unlinkSync(pidFile);
    }
    fs.writeFileSync(pidFile, String(process.pid), { flag: 'wx' });
    lock = pidFile;
    const { PGlite } = require('@electric-sql/pglite');
    db = new PGlite(file('pg'), { parsers: { 1082: (value) => value } });
    await db.exec(schema);
  }
  // Rename only the original shared default on upgrade. Later edits belong to the sect.
  await db.query(
    `WITH first_run AS (
      INSERT INTO global_settings(setting_key, setting_value) VALUES ('sect_name_v722','done')
      ON CONFLICT DO NOTHING RETURNING setting_key
    )
    UPDATE mountain SET data=jsonb_set(data, '{name}', to_jsonb($1::text))
    WHERE id=1 AND data->>'name'=$2 AND EXISTS (SELECT 1 FROM first_run)`,
    [require('./brand').vi.name, 'Cố Tinh Đạo Tông'],
  );
  await db.query(
    `WITH first_run AS (
      INSERT INTO global_settings(setting_key, setting_value) VALUES ('sect_name_v920','done')
      ON CONFLICT DO NOTHING RETURNING setting_key
    )
    UPDATE mountain SET data=jsonb_set(data, '{name}', to_jsonb($1::text))
    WHERE id=1 AND data->>'name'=$2 AND EXISTS (SELECT 1 FROM first_run)`,
    [require('./brand').vi.name, 'Lưu Tinh Thánh Tông'],
  );
}

async function close() {
  if (db) await (local ? db.close() : db.end());
  if (lock) fs.rmSync(lock, { force: true });
}

function query(sql, params = []) {
  return db.query(sql, params);
}
async function rows(sql, params) {
  return (await query(sql, params)).rows;
}
async function one(sql, params) {
  return (await rows(sql, params))[0];
}
async function transaction(fn) {
  if (local) return db.transaction((tx) => fn(tx));
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const value = await fn(client);
    await client.query('COMMIT');
    return value;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = { open, close, secret, local, query, rows, one, transaction };
