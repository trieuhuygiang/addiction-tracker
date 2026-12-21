const progress = require('./utils/progress');
const brands = require('./config/brand');
const catalog = require('./sect/catalog');
const kilns = require('./kilns.json');
const frames = require('./frames.json');
const { common, map, server } = require('./en.json');
const english = { ...common, ...map, ...server };
const mapText = { ...common, ...map };
const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleString('en-US', { month: 'long' }),
);

// Localize only static catalogs. IDs, artwork paths, numbers and functions are shared.
function translate(value) {
  if (typeof value === 'string') return Object.hasOwn(english, value) ? english[value] : value;
  if (Array.isArray(value)) return value.map(translate);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, translate(v)]));
  return value;
}
function pack(language) {
  const en = language === 'en';
  const tr = en ? translate : (v) => v;
  const dayText = (n) => n + (en ? (Number(n) === 1 ? ' day' : ' days') : ' ngày');
  return {
    language,
    brand: brands[language],
    en,
    locale: en ? 'en-US' : 'vi-VN',
    tr,
    dayText,
    display: en ? (d) => d || '—' : progress.display,
    monthName: (m) => (en ? months[m - 1] : 'Tháng ' + m),
    accountCount: (n) => n + (en ? (n === 1 ? ' account' : ' accounts') : ' tài khoản'),
    logCount: (n) => dayText(n) + (en ? ' logged' : ' ghi chép'),
    clockText: (d, h, m, s) =>
      dayText(d) +
      (en ? ' ' + h + 'h ' + m + 'm ' + s + 's' : ' ' + h + ' giờ ' + m + ' phút ' + s + ' giây'),
    showNote: (note) => (note === 'Tự động ghi nhận' ? tr(note) : note || ''),
    ...tr({
      ranks: progress.ranks,
      labels: progress.labels,
      catalog,
      kilns,
      frames,
      designs: { ...frames, ...kilns },
    }),
  };
}
const languages = { vi: pack('vi'), en: pack('en') };
const getLanguage = (language) => (language === 'en' ? languages.en : languages.vi);
function localize(res, language) {
  const locale = getLanguage(language);
  Object.assign(res.locals, locale, {
    themes: locale.tr(res.app.locals.themes),
    clientText: res.req.path.replace(/\/$/, '') === '/tong-mon' ? mapText : common,
  });
  res.set('Content-Language', locale.language);
}
module.exports = { localize, getLanguage };
