const db = require('../config/db');
const ranks = require('../ranks.json');
const { getTodayString } = require('./dateUtils');
const labels = ['Thanh tịnh', 'Sơ suất', 'Thất thủ'];
const level = (e) => (e.failure_level === 2 ? 2 : e.had_leakage || e.failure_level === 1 ? 1 : 0);
const validDate = (d) =>
  typeof d === 'string' &&
  /^[1-9]\d{3}-\d\d-\d\d$/.test(d) &&
  !isNaN(Date.parse(d)) &&
  new Date(d).toISOString().slice(0, 10) === d;
const display = (d) => (d ? d.split('-').reverse().join('/') : '—');
const duration = (s) => [
  Math.floor(s / 86400),
  Math.floor(s / 3600) % 24,
  Math.floor(s / 60) % 60,
  Math.floor(s) % 60,
];
const seconds = (start) => (start ? Math.max(0, Math.floor((Date.now() - new Date(start)) / 1000)) : 0);
const rankIndex = (days) => ranks.findLastIndex((r) => days >= r.days);
const scene = (days) => ranks[rankIndex(days)].art;

function stats(entries, today) {
  const counts = [0, 0, 0],
    runs = [];
  let current = 0,
    longest = 0,
    tracked = 0,
    prev,
    run;
  // Rows are in descending date order. A missing day interrupts both kinds of streak.
  for (const e of entries) {
    const adjacent = Date.parse(prev) - Date.parse(e.date) === 86400000;
    if (!adjacent) {
      tracked = 0;
      run = null;
    }
    longest = Math.max(longest, ++tracked);
    if (Date.parse(today) - Date.parse(e.date) === current * 86400000) current++;
    const code = level(e);
    counts[code]++;
    if (code) run = null;
    else {
      if (!run) {
        run = { end: e.date, length: 0 };
        runs.push(run);
      }
      run.start = e.date;
      run.length++;
    }
    prev = e.date;
  }
  return {
    current,
    longest,
    counts,
    total: entries.length,
    rate: Math.round((100 * counts[0]) / (entries.length || 1)),
    runs: runs.sort((a, b) => b.length - a.length),
  };
}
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
module.exports = {
  labels,
  level,
  validDate,
  display,
  duration,
  seconds,
  rankIndex,
  ranks,
  scene,
  stats,
  autoTrack,
};
