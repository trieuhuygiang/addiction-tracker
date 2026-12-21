const DEFAULT_TIMEZONE = 'America/Los_Angeles';

function getTodayString(timeZone = DEFAULT_TIMEZONE) {
  const date = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  return ['year', 'month', 'day'].map((type) => parts.find((p) => p.type === type).value).join('-');
}

module.exports = { DEFAULT_TIMEZONE, getTodayString };
