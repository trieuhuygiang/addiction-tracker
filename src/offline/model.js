const math = require('../utils/progressMath');
const { getTodayString } = require('../utils/dateUtils');
const { gates, rewards, effective } = require('../utils/rewards');
const { getLanguage } = require('../i18n');
const { personal, valid } = require('../sect/choices');
const gallery = require('../sect/gallery');
const basicTexts = require('../sect/texts');
const landscapes = require('../landscapes');
const living = new Set(require('../living.json'));
const themes = require('../themes');
const digitFonts = require('../digit-fonts.json');
const clientText = require('../en.json').common;

function fresh() {
  return {
    format: 'luu-tinh-offline-1', language: 'vi', clock: null,
    face: 'kiln', kiln: 'chu-tuoc', theme: 'classic', font: 'be-vietnam', color: 'ancient',
    entries: {}, clocks: [], streaks: [], prefs: {}, rev: 0,
  };
}
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const integer = v => Number.isSafeInteger(v) && v >= 0;
const stamp = v => integer(v) && v <= 8640000000000000;
function validate(s) {
  if (!plain(s) || !Object.keys(s).every(k => Object.hasOwn(fresh(), k)) ||
      s.format !== fresh().format || !['vi','en'].includes(s.language) ||
      !(s.clock === null || stamp(s.clock)) || !integer(s.rev) ||
      !['circle','kiln'].includes(s.face) || s.kiln === 'circle' ||
      ![[gates.clock,s.kiln],[gates.site,s.theme],[gates.color,s.color],[digitFonts,s.font]]
        .every(([map,k]) => typeof k === 'string' && Object.hasOwn(map,k)) ||
      !plain(s.prefs) || (Object.keys(s.prefs).length && !valid(s.prefs, personal)) ||
      !plain(s.entries) || !Object.entries(s.entries).every(([date,v]) =>
        math.validDate(date) && plain(v) && [0,1,2].includes(v.level) && typeof v.note === 'string') ||
      !Array.isArray(s.clocks) || !s.clocks.every(c => plain(c) && stamp(c.start_time) &&
        stamp(c.end_time) && integer(c.id) && integer(c.duration_seconds)) ||
      !Array.isArray(s.streaks) || !s.streaks.every(c => plain(c) && integer(c.id) &&
        integer(c.streak_days) && math.validDate(c.start_date) && math.validDate(c.end_date)))
    throw Error('Bản sao lưu không hợp lệ.');
  return s;
}
function userFor(s) {
  return effective({id:'local', username: s.language === 'en' ? 'Offline' : 'Ngoại tuyến',
    is_admin:false, clock_start:s.clock, site_theme:s.theme, counter_face:s.face,
    counter_kiln:s.kiln, counter_font:s.font, counter_theme:s.color});
}
function retreat(s) {
  return {account:'local', rev:s.rev, version:0, shared:{}, prefs:s.prefs};
}
function page(s, path, zone, notice = null) {
  const l = getLanguage(s.language), user = userFor(s), today = getTodayString(zone);
  const [route, query] = path.split('?');
  const entries = Object.keys(s.entries).sort().reverse().map(date => ({
    date,id:date, failure_level:s.entries[date].level, note:s.entries[date].note,
  }));
  const ctx = { ...math, ...l, user, zone, today, route, offline:true, notice, error:null,
    motion:true, living, gates, rewards, basicTexts, landscapes, clientText,
    digitFonts:l.tr(digitFonts), themes:l.tr(themes), entries, info:math.stats(entries, today) };
  const view = (name, title, extra) => [name, {...ctx, title, ...extra}];
  if (route === '/tong-mon') {
    const params = new URLSearchParams(query);
    const home = params.has('gallery') ? Number(params.get('gallery')) : -1;
    const entry = {...retreat(s), home, works:gallery.paintings(l.en), tier:user.tier,
      elapsed:math.seconds(s.clock), running:!!s.clock};
    return view(gallery.valid(home) ? 'mountain' : 'valley', 'Tông Môn', {...entry,entry,name:l.brand.name});
  }
  if (route === '/canh-gioi') return view('ranks','Cảnh giới');
  if (route === '/cong-phap') return view('books','Công pháp',{books:[]});
  if (route === '/history' || route === '/clock-history') {
    const clock = route === '/clock-history';
    return view('history',clock?'Lịch sử bộ đếm':'Lịch sử nhật ký',
      {clock,base:clock?route:'/streak-history',items:clock?s.clocks:s.streaks});
  }
  if (route === '/entries' || route.startsWith('/entries/')) {
    const requested = route.split('/')[2];
    const day = math.validDate(requested) && requested <= today ? requested : today;
    return view('entries','Nhật ký',{day,entry:entries.find(e=>e.date===day)});
  }
  if (route.startsWith('/calendar')) {
    const [, , a, b] = route.split('/');
    const annual = a === 'year';
    const [y,m] = today.split('-').map(Number);
    const candidate = Number(annual ? b : a);
    const year = Number.isInteger(candidate) && candidate >= 1000 && candidate <= 9999 ? candidate : y;
    const month = !annual && /^\d{1,2}$/.test(b) && +b >= 1 && +b <= 12 ? +b : m;
    const months = annual ? Array.from({length:12},(_,i)=>i+1) : [month];
    const days = entries.filter(e=> +e.date.slice(0,4)===year && months.includes(+e.date.slice(5,7)));
    return view('calendar','Lịch tu luyện',{annual, year,month,months,
      records:Object.fromEntries(days.map(e=>[e.date,e])),info:math.stats(days,today)});
  }
  if (route === '/summary') return view('summary','Thống kê',{
    best:s.clocks.reduce((v,c)=>Math.max(v,c.duration_seconds), math.seconds(s.clock))});
  return view('dashboard','Đạo tràng',{route:'/dashboard'});
}

function submit(s, path, data, today, now = Date.now()) {
  const fail = () => { throw Error('Thông tin không hợp lệ.'); };
  if (path === '/language') {
    if (!['vi','en'].includes(data.language)) fail();
    s.language = data.language;
    return null;
  }
  if (path === '/clock/start') s.clock ??= now;
  else if (path === '/clock/edit') {
    const {days,hours,minutes} = data;
    if (!s.clock || ![days,hours,minutes].every(v=>/^\d+$/.test(v)) ||
        +days>24000 || +hours>23 || +minutes>59) fail();
    s.clock = now - (days*86400+hours*3600+minutes*60)*1000;
  } else if (path === '/clock/reset') {
    if (s.clock) {
      s.clocks.unshift({id:now,start_time:s.clock,end_time:now,
        duration_seconds:Math.max(0,Math.floor((now-s.clock)/1000))});
      s.entries[today] = {level:2,note:s.entries[today]?.note || ''};
      s.clock = null;
    }
  } else if (path === '/entries' || path === '/entries/quick') {
    const {date, failureLevel} = data;
    if (!math.validDate(date) || date>today || !/^[012]$/.test(failureLevel)) fail();
    s.entries[date] = {level:+failureLevel,note:(path === '/entries'?data.note:s.entries[date]?.note)||''};
    if (path === '/entries') return '/entries/'+date;
  } else if (path === '/entries/reset-all') {
    const dates = Object.keys(s.entries).sort();
    if (dates.length) s.streaks.unshift({id:now,start_date:dates[0],end_date:today,streak_days:dates.length});
    s.entries = {};
    return '/history';
  } else if (/^\/entries\/\d{4}-\d\d-\d\d\/delete$/.test(path)) {
    delete s.entries[path.split('/')[2]];
  } else if (/^\/(clock|streak)-history\/(delete-all|\d+\/delete)$/.test(path)) {
    const [,base,id] = path.split('/');
    const key = base === 'clock-history'?'clocks':'streaks';
    s[key] = id === 'delete-all'?[]:s[key].filter(item=>item.id!==+id);
    return key==='clocks'?'/clock-history':'/history';
  } else fail();
  return '/dashboard';
}

function api(s, path, body) {
  if (path === '/api/retreat/texts')
    return basicTexts(getLanguage(s.language).tr).map((b,i)=>({...b,id:-i-1}));
  if (path.startsWith('/api/retreat/days/'))
    return Object.keys(s.entries).filter(d=>d.slice(0,7)===path.split('/').pop());
  if (path === '/api/retreat') {
    if (body) {
      if (body.rev !== s.rev) throw Error('conflict');
      if (!valid(body.changes,personal)) throw Error('settings');
      if (Object.hasOwn(body.changes,'guard') && !Object.hasOwn(body.changes,'retinue')) s.prefs.retinue=[];
      Object.assign(s.prefs,body.changes);
      s.rev++;
    }
    return retreat(s);
  }
  if (body) {
    const unlocked = (type,key) => {
      if (!(gates[type][key] <= userFor(s).tier)) throw Error('locked');
      return key;
    };
    if (path === '/api/clock-appearance') {
      if (body.kiln) s.kiln=unlocked('clock',body.kiln);
      s.face=body.face;
    } else if (path === '/api/clock-digits') {
      s.font=body.font;
      if (body.theme) s.color=unlocked('color',body.theme);
    } else if (path === '/api/site-theme') s.theme=unlocked('site',body.theme);
    else throw Error('unknown');
  }
  const u=userFor(s);
  return {account:u.id,theme:u.site_theme,face:u.counter_face,kiln:u.counter_kiln,
    font:u.counter_font,color:u.counter_theme,tier:u.tier};
}
module.exports = {fresh,validate,page,submit,api};
