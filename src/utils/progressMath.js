const ranks = require('../ranks.json');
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
};
