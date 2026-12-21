const db = require('../config/db');
const limit = 10;

async function recordLogin(user, viaSignup) {
  await db.transaction(async (tx) => {
    // Serialize simultaneous logins of the same account before trimming its history.
    const check = await tx.query('SELECT auth_version FROM users WHERE id=$1 FOR UPDATE', [user.id]);
    if (check.rows[0]?.auth_version !== user.auth_version) throw Error('Tài khoản vừa thay đổi.');
    await tx.query('INSERT INTO login_history(user_id,via_signup) VALUES ($1,$2)', [user.id, viaSignup]);
    await tx.query(
      `DELETE FROM login_history WHERE id IN (
         SELECT id FROM login_history WHERE user_id=$1 ORDER BY logged_at DESC,id DESC OFFSET $2
       )`,
      [user.id, limit],
    );
  });
}

async function listMembers(zone, locale = 'vi-VN') {
  const members = await db.rows(`SELECT u.id,u.username,u.email,u.is_admin,count(e.id) AS n
    FROM users u LEFT JOIN entries e ON e.user_id=u.id GROUP BY u.id ORDER BY u.id`);
  const byId = new Map(members.map((u) => [u.id, { ...u, logins: [] }]));
  const events = await db.rows(
    'SELECT user_id, logged_at, via_signup FROM login_history ORDER BY logged_at DESC,id DESC',
  );
  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const recent = [];
  for (const event of events) {
    const member = byId.get(event.user_id);
    if (!member) continue;
    const time = new Date(event.logged_at);
    const login = {
      iso: time.toISOString(),
      stamp: formatter.format(time),
      kind: event.via_signup ? 'Đăng nhập sau đăng ký' : 'Đăng nhập',
    };
    member.logins.push(login);
    if (recent.length < limit) recent.push({ ...login, name: member.username || member.email });
  }
  const users = [...byId.values()].sort((a, b) =>
    (b.logins[0]?.iso || '').localeCompare(a.logins[0]?.iso || ''),
  );
  return { users, recent, limit };
}

module.exports = { recordLogin, listMembers };
