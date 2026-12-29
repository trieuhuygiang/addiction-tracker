const db = require('../config/db');
const { getTodayString } = require('./dateUtils');
async function autoTrack(date) {
  const zones = await db.rows('SELECT DISTINCT time_zone FROM users');
  let n = 0;
  for (const { time_zone: tz } of zones) {
    if (
      !date &&
      new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }) !==
        '23:59'
    )
      continue;
    const result = await db.rows(
      `INSERT INTO entries (user_id,date,had_leakage,note)
       SELECT id,$1,false,'Tự động ghi nhận' FROM users WHERE time_zone=$2
       ON CONFLICT (user_id,date) DO NOTHING RETURNING id`,
      [date || getTodayString(tz), tz],
    );
    n += result.length;
  }
  return n;
}
module.exports = { ...require('./progressMath'), autoTrack };
