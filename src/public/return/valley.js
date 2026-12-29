import { skyArt, illuminate, lightingKey } from './daylight.js?v=25.0.0';
import { overview, mapOffset } from './framing.js?v=26.0.0';
import { warmRoom } from './interiors.js?v=25.0.0';
import { pillars } from './craft.js?v=20.0.0';
import { directory, landmarks, exterior, destination } from './guide.js?v=26.0.0';
import { precincts, excursions, projectSite } from './precincts.js?v=16.0.0';
import { editorMarkup, roster, drawRoster, replaceMember } from './circle.js?v=16.0.0';
import { personalDefaults } from './garden.js?v=16.0.0';
import {
  tr,
  title,
  en,
  narrow,
  portraitRoom,
  isTall,
  spanTall,
  marginTall,
  vistas,
  scenes,
  ribbons,
  hours,
  sceneArt,
  clamp,
  defaults,
  omens,
  forms,
  weather,
  hazes,
  currentSky,
  spells,
  seasons,
  lampTitles,
  lights,
} from './places.js?v=29.0.0';
import { render, forecast } from './winds.js?v=27.0.0';
import { spirit } from './spirit.js?v=16.0.0';
import { createSound } from './sound.js?v=16.0.0';
import { createWater } from './water.js?v=27.0.0';
import { sail } from './ferry.js?v=27.0.0';
import { createRealm } from './realm.js?v=25.0.0';
import { reliefKey } from './relief.js?v=25.0.0';
import { bounds, onPaper, surveyMap, target } from './summits.js?v=26.0.0';
const $ = (id) => document.getElementById(id);
const D = JSON.parse($('art-data').textContent),
  E = D.works;
const screen = $('valley'),
  world = $('world'),
  paint = $('paint'),
  canvas = $('weather'),
  targets = $('objects'),
  sheet = $('sheet'),
  panel = $('body');
const realm = createRealm($('realm'));
const water = createWater($('water'));
const audio = createSound(),
  clock = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: D.zone });
const sectMonth = new Intl.DateTimeFormat('en-GB', { month: 'numeric', timeZone: D.zone });
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const escape = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k],
  );
const button = (k, label = title(k), other = '') =>
  '<button type="button" data-c="' + k + '" ' + other + '>' + escape(label) + '</button>';
const link = (url, label) => '<a href="' + url + '">' + escape(label) + '</a>';
const pad = (n) => ('0' + n).slice(-2),
  option = (i, name, val) =>
    '<option value="' + i + '" ' + (+val === i ? 'selected' : '') + '>' + escape(name) + '</option>';
const picker = (key, label, arr, value, base = 0) =>
  '<label>' +
  tr(label) +
  '<select id="' +
  key +
  '">' +
  arr.map((v, i) => option(base + i, tr(v), value)).join('') +
  '</select></label>';
const choices = (items) => '<div class="choices">' + items.join('') + '</div>';
const toggle = (key, label, value) =>
  '<label>' + tr(label) + '<input type="checkbox" id="' + key + '" ' + (value ? 'checked' : '') + '></label>';
const allBeasts = E.slice(19).map((w) => w.title);
const S = {
  prefs: {},
  scene: 0,
  zoom: 1,
  x: 0,
  y: 0,
  k: 1,
  u: 0,
  fx: '',
  hover: null,
  angle: 0,
  orbit: 0,
  paper: 0,
  branch: 0,
  picture: 0,
};
let data = D,
  pending = 0,
  failure = null,
  preview = null,
  started = false;
let veilToken = 0;
let token = 0,
  now = 0,
  last = 0,
  hint,
  snooze,
  bookMark,
  minute,
  tour,
  flight,
  demo = null,
  restorePoint = null;
let paperText = null,
  activeBook = null,
  angle = 0,
  books = [],
  selected = 0,
  form = 0,
  sharedEdit = false,
  party = [],
  month = D.today.slice(0, 7);
const historyViews = [],
  pointers = new Map();
function say(s, ms = 3000) {
  clearTimeout(hint);
  $('message').textContent = s;
  $('message').hidden = !s;
  hint = setTimeout(() => ($('message').hidden = true), ms);
}
function wake() {
  screen.classList.remove('sleep');
  clearTimeout(snooze);
  snooze = setTimeout(() => {
    if (S.mapTall) return; // the names on the mountain stay readable
    if (!sheet.open && !flight && !S.fx && !document.activeElement.matches('button:focus-visible,a:focus-visible'))
      screen.classList.add('sleep');
    else if (!sheet.open) wake();
  }, 8800);
}
function view(off) {
  S.hidden = off;
  screen.classList.toggle('off', off);
  wake();
}
let livingPot;
function page(h, html) {
  livingPot?.leave();
  clearInterval(minute);
  minute = 0;
  preview = null;
  $('heading').textContent = h;
  sheet.classList.toggle('atlasOpen', html.includes('class="routes"'));
  sheet.classList.toggle('exploring', html.includes('class="directory"') || html.includes('class="courtyard"'));
  $('landmark').hidden = true;
  panel.innerHTML = html;
  sheet.scrollTop = 0;
  if (!sheet.open) sheet.showModal();
  wake();
}
function close() {
  if (sheet.open) sheet.close();
  preview = null;
  clearInterval(minute);
  minute = 0;
  wake();
}
sheet.addEventListener('close', () => {
  if (sheet.open) return;
  livingPot?.leave();
  clearInterval(minute);
  preview = null;
  wake();
});
sheet.addEventListener('click', (e) => {
  if (e.target === sheet) close();
});
function formatTime() {
  const h = Number(clock.format(new Date()));
  return h < 5 || h >= 19 ? 4 : h < 9 ? 1 : h < 16 ? 2 : 3;
}
function updateGuardianMarker() {
  targets.querySelector('[data-c="site6"]')?.classList.toggle('ghost', S.species >= 0 && innerWidth >= 800);
}
function prefs() {
  const p = (S.prefs = { ...defaults, ...personalDefaults, ...data.prefs });
  S.calm = !D.motion || reduced.matches || p.reduce;
  if (!p.season) p.season = [4, 4, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4][Number(sectMonth.format(new Date())) - 1];
  const sky = currentSky(p.hour || formatTime(), p.season, p.climate, Date.now(), p.spell);
  if (started && S.scene === 0 && S.climate !== sky.climate && !S.calm && !p.light)
    S.front = { from: S.climate, at: now };
  S.hour = sky.hour;
  S.climate = sky.climate;
  screen.classList.toggle('paper', onPaper(S));
  screen.classList.toggle('calm', S.calm);
  S.retinue = (p.guard === -1 ? data.shared.retinue : p.retinue) || [];
  S.species = p.guard === -1 ? (data.shared.species ?? 0) : p.guard;
  S.form = p.guard === -1 ? (data.shared.form ?? 1) : p.form;
  updateGuardianMarker();
  audio.day(S.hour - 1);
  audio.prefs({
    ...p,
    climate: S.climate,
    door: S.scene === 16 && p.door,
    near: [0, 6, 9, 13, 16, 19].includes(S.scene),
  });
  $('time').textContent = tr(hours[S.hour]) + ' · ' + tr(weather[S.climate]);
  if (started && $('land').getAttribute('src') !== landscape(S.scene)) changeArt();
}
// A single plate feeds both the HTML fallback and the WebGL water/foliage
// pass. Keep the previous sky visible until its replacement has decoded.
function setPlate(img, url, fade = false) {
  const land = $('land');
  const old = $('relit');
  const lit = illuminate(img, S);
  paint.querySelector('.previousSky')?.remove();
  if (fade && S.grand && !S.calm && !S.prefs.light && land.complete && land.naturalWidth) {
    const curtain = old || land.cloneNode();
    curtain.removeAttribute('id');
    curtain.className = 'previousSky';
    curtain.setAttribute('aria-hidden','true');
    paint.append(curtain);
    const anim = curtain.animate([{opacity:1},{opacity:0}], { duration:730, easing:'ease-in-out' });
    anim.onfinish = () => curtain.remove();
  } else old?.remove();
  land.src = url;
  if (lit !== img) {
    lit.id = 'relit';
    lit.setAttribute('aria-hidden','true');
    land.after(lit);
  }
  return lit;
}

async function changeArt() {
  const scene = S.scene;
  const url = landscape(S.scene),
    img = new Image();
  img.src = url;
  try {
    await img.decode();
    if (S.scene !== scene || url !== landscape(S.scene) || url === $('land').getAttribute('src')) return;
    if (S.scene && !S.prefs.light) {
      await realm.prepare(reliefKey(S), S);
      if (url !== landscape(S.scene)) return;
    }
    const plate = setPlate(img, url, true);
    if (S.scene && !S.prefs.light) realm.show(plate, url, S);
    else realm.hide();
  } catch {
    say(tr('Chưa tải được tranh|Cannot load artwork'));
  }
}
function consume(v) {
  if (v.account !== D.account) throw Error();
  if (v.rev >= data.rev && v.version >= data.version) {
    const old = S.prefs;
    data = v;
    prefs();
    if (started && (old.companion !== S.prefs.companion || old.door !== S.prefs.door)) build();
    if (old.light !== S.prefs.light) {
      resize();
      relight();
    }
  }
}
// The living layer follows the low power switch without reloading the scene.
function relight() {
  if (!S.scene || S.prefs.light) return realm.hide();
  const land = $('land'),
    url = landscape(S.scene);
  realm.prepare(reliefKey(S), S).then((ok) => {
    if (!ok || S.prefs.light || land.getAttribute('src') !== url || !land.complete) return;
    realm.show($('relit') || land, url, S);
  });
}
$('realm').addEventListener('webglcontextrestored', () => setTimeout(relight));
async function refresh() {
  if (document.hidden || pending || failure || sheet.open || flight || tour) return;
  try {
    const r = await fetch('/api/retreat', { cache: 'no-store' });
    if (r.redirected) {
      location.replace('/login');
      return;
    }
    if (!r.ok) throw Error();
    const v = await r.json();
    if (v.account !== D.account) {
      location.replace('/tong-mon');
      return;
    }
    if (!pending && !failure && !sheet.open) consume(v);
  } catch {
    if (started && !tour && !flight) prefs();
  }
}
let writes = Promise.resolve();
function save(changes, shared = false, notify = true) {
  pending++;
  const job = async () => {
    try {
      if (failure) {
        failure.queue.push([changes, shared, notify]);
        return false;
      }
      const rev = shared ? data.version : data.rev;
      const r = await fetch('/api/retreat' + (shared ? '/shared' : ''), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account: D.account, rev, changes }),
        signal: AbortSignal.timeout(8500),
      });
      if (!r.ok || r.redirected) throw Error(r.status === 409 ? 'conflict' : 'save');
      const updated = await r.json();
      consume(updated);
      if (notify) say(tr(window.localJourney ? 'Đã lưu trên máy.|Saved on this device.' : 'Đã lưu cho tài khoản này.|Saved to this account.'));
      return true;
    } catch (err) {
      failure = { queue: [[changes, shared, notify]] };
      $('retry').hidden = false;
      $('retry').querySelector('span').textContent =
        err.message === 'conflict'
          ? tr('Có thay đổi trên thiết bị khác. Chưa lưu.|Newer changes found. Not saved.')
          : tr('Chưa lưu được. Kiểm tra mạng.|Not saved. Check your connection.');
      return false;
    } finally {
      pending--;
    }
  };
  writes = writes.then(job, job);
  return writes;
}
async function retry(discard) {
  const prev = failure;
  if (!prev) return;
  try {
    const r = await fetch('/api/retreat');
    if (!r.ok) throw Error();
    const v = await r.json();
    consume(v);
    failure = null;
    $('retry').hidden = true;
    if (!discard) for (const args of prev.queue) save(...args);
  } catch {
    say(tr('Cần kết nối lại.|Please reconnect.'));
  }
}
setInterval(() => {
  // An open panel may defer account sync. The weather follows the clock independently.
  if (started && !document.hidden && !tour && !flight) {
    const p = S.prefs;
    const sky = currentSky(p.hour || formatTime(), p.season, p.climate, Date.now(), p.spell);
    if (sky.hour !== S.hour || sky.climate !== S.climate) prefs();
  }
  refresh();
}, 6500);
window.addEventListener('online', refresh);
document.addEventListener('visibilitychange', () => {
  last = 0;
  refresh();
});
reduced.addEventListener('change', prefs);
for (let e of ['pointerdown', 'keydown'])
  document.addEventListener(
    e,
    () => {
      if (S.prefs.sound || S.prefs.music || S.prefs.nature) audio.begin();
    },
    { passive: true },
  );
const compact = matchMedia('(max-width: 700px), (max-height: 540px)');
let mapTop = 0, mapBottom = 0;
function measureBars() {
  const bottom = $('bottom').getBoundingClientRect();
  const header = document.querySelector('header').getBoundingClientRect();
  mapTop = compact.matches ? Math.max(0, header.top - 10) : 0;
  mapBottom = compact.matches ? Math.max(0, innerHeight - bottom.top + 4) : 0;
}
const surveys = [false, true].map(tall => surveyMap(bounds(tall), tall));
const charts = surveys.map(map => [null, ...Array.from({length:17}, (_, i) => target(map[i+1]))]);
const sites = s => charts[Number(s.mapTall)];
const summit = (s, id) => target(surveys[Number(s.mapTall)][id]);
// What is left of a flick after the finger has gone, in pixels a second.
let coast = null;
const atHome = () => (S.grand && (S.zoom <= S.floor * 1.002 || flight?.z === S.floor));
const goHome = () => {
  flight = coast = null;
  placeCamera(836, 470, 0);
};
const snapshot = () => ({
  id: S.scene,
  mapTall: S.mapTall,
  cx: S.cx,
  cy: S.cy,
  z: S.zoom,
  overview: atHome(),
  focus: document.activeElement?.dataset?.c,
});
function placeCamera(cx, cy, z) {
  const W = innerWidth,
    H = innerHeight;
  const span = S.mapTall ? spanTall : S.narrow ? 446 : 1672,
    edge = (1672 - span) * 0.5;
  const base = Math.max(W / span, H / 941);
  S.grand = S.scene === 0;
  const G = S.grand ? bounds(S.mapTall) : { x: edge, y: 0, w: span, h: 941 };
  S.home = overview(G, W, H, mapTop, mapBottom, S.mapTall);
  S.floor = S.grand ? S.home.k / base : 1;
  S.zoom = clamp(z, S.floor, 3);
  screen.classList.toggle('enlarged', S.zoom > 1.1);
  screen.classList.toggle('grand', S.grand);
  screen.classList.toggle('paper', onPaper(S));
  screen.classList.toggle('grandView', S.grand && S.zoom <= S.floor * 1.04);
  S.k = base * S.zoom;
  S.kx = S.grand ? S.k * S.home.kx / S.home.k : S.k;
  if (S.grand) {
    S.x = mapOffset(G.x, G.w, W, S.kx, cx, S.home.kx, S.home.cx);
    S.y = mapOffset(G.y, G.h, H, S.k, cy, S.home.k, S.home.cy);
  } else {
    S.x = clamp(W / 2 - cx * S.k, W - (G.x + G.w) * S.k, -G.x * S.k);
    S.y = clamp(H / 2 - cy * S.k, H - G.h * S.k, 0);
  }
  S.cx = (W / 2 - S.x) / S.kx;
  S.cy = (H / 2 - S.y) / S.k;
  const transform = 'translate3d(' + S.x + 'px,' + S.y + 'px,0) scale(' + S.kx + ',' + S.k + ')';
  paint.style.transform = targets.style.transform = transform;
  targets.style.setProperty('--size-x', S.grand ? 1 / S.kx : '1');
  targets.style.setProperty('--size', 1 / S.k);
  markClimb();
  if (started && !S.scene && targets.dataset.map !== mapName()) build();
  if (S.mapTall) {
    for (const pin of targets.children) {
      const y = S.y + parseFloat(pin.style.top) * S.k;
      pin.classList.toggle('underHeader', y < 48);
    }
  }
}
// The stops of the climb on an upright screen, from the ninth heaven down to the gate.
const stops = [-42, 150, 390, 600, 930];
let stopShown = -1,
  climbTimer = 0;
function markClimb() {
  const on = S.grand && S.mapTall;
  let best = -1;
  if (on) {
    const half = innerHeight / 2 / S.k,
      G = bounds(true),
      seen = (y) => clamp(y, G.y + half, G.y + G.h - half);
    best = stops.reduce((a, y, i) => (Math.abs(seen(y) - S.cy) < Math.abs(seen(stops[a]) - S.cy) ? i : a), 0);
  }
  screen.classList.add('climbing');
  clearTimeout(climbTimer);
  climbTimer = setTimeout(() => screen.classList.remove('climbing'), 1500);
  if (best === stopShown) return;
  stopShown = best;
  for (const [i, b] of [...$('climb').children].entries()) b.toggleAttribute('aria-current', i === best);
}
const mapName = () => (S.scene ? '' : (S.grand ? 'grand' : 'lake') + (S.mapTall ? '-tall' : ''));
function landscape(id) {
  const src = id ? sceneArt(id, S.hour, S.climate, isTall()) : skyArt(isTall(), S.hour, S.climate);
  const key = lightingKey(id, S.hour, S.climate);
  return src + '?v=26.0.0' + (key ? '#' + key : '');
}
function shape() {
  S.mapTall = S.scene === 0 && isTall();
  if (!S.scene) {
    const box = bounds(S.mapTall);
    for (const key of ['x', 'y', 'w', 'h']) paint.style.setProperty('--map-' + key, box[key] + 'px');
  }
  screen.classList.toggle('tallMap', S.mapTall);
  paint.style.setProperty('--span', spanTall + 'px');
  paint.style.setProperty('--edge', marginTall + 'px');
  S.narrow = S.scene === 16 && narrow();
  paint.classList.toggle('portrait', S.narrow);
}
function resize() {
  measureBars();
  coast = null;
  const prior = S.narrow || S.mapTall,
    wasHome = atHome();
  const oldSites = sites(S);
  shape();
  if (started && prior !== (S.narrow || S.mapTall)) {
    if (!S.scene && S.zoom > 1.1) [S.cx, S.cy] = projectSite(S.cx, S.cy, oldSites, sites(S));
    else {
      S.cx = 836;
      S.cy = 470;
      S.zoom = 1;
    }
    flight = null;
    build();
    changeArt();
  }
  const dpr = Math.min(
    window.devicePixelRatio || 1,
    S.prefs.light ? 1 : 2,
    Math.sqrt((S.prefs.light ? 1300000 : 3700000) / (innerWidth * innerHeight)),
  );
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  // Reserve the logo row at the default view. The guardian still pans with the map.
  const mapScale = Math.max(innerWidth / (isTall() ? spanTall : 1672), innerHeight / 941);
  const crop = Math.max(0, center(0)[1] - innerHeight / (2 * mapScale));
  S.guardTop = crop + (document.querySelector('header img').getBoundingClientRect().bottom + 8) / mapScale;
  updateGuardianMarker();
  placeCamera(S.cx ?? 836, S.cy ?? 470, S.zoom);
  if (wasHome) goHome();
  else if (S.scene && S.zoom === 1 && compact.matches) placeCamera(...center(S.scene), 1);
}
window.addEventListener('resize', resize);
new ResizeObserver(() => {
  const home = atHome();
  measureBars();
  if (!started || !S.grand) return;
  if (home) goHome();
  else placeCamera(S.cx, S.cy, S.zoom);
}).observe($('bottom'));
function scale(amount, x = innerWidth / 2, y = innerHeight / 2, dx = 0, dy = 0) {
  flight = coast = null;
  const ratio = clamp(S.zoom * amount, S.floor || 1, 3) / S.zoom;
  if (!S.grand && compact.matches && amount < 1 && S.zoom * ratio <= 1.00001) {
    placeCamera(...center(S.scene), 1);
    return;
  }
  placeCamera(
    S.cx + ((x - innerWidth / 2) * (1 - 1 / ratio) - dx) / S.kx,
    S.cy + ((y - innerHeight / 2) * (1 - 1 / ratio) - dy) / S.k,
    S.zoom * ratio,
  );
}
function travel(x, y, z, duration = 0.85) {
  if (S.calm) {
    flight = null;
    placeCamera(x, y, z);
    return;
  }
  flight = { at: now, duration, from: snapshot(), x, y, z };
}
function flyTo(id) {
  const dest = sites(S)[id];
  if (dest && S.scene === 0) travel(dest[0], dest[1], Math.max(1.48, S.zoom * 1.28), 0.85);
}
function hotspot(key, label, box, major = false, ghost = false) {
  const [x, y, w = 105, h = 85, side] = box;
  const b = document.createElement('button');
  if (side) b.dataset.side = side;
  b.className = 'spot' + (major ? ' major' : '') + (y < 150 ? ' below' : '') + (ghost ? ' ghost' : '');
  b.dataset.c = key;
  b.setAttribute('aria-label', label);
  b.innerHTML = '<span>' + escape(label) + '</span>';
  Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  b.addEventListener('mouseenter', () => {
    S.hover = [x, y];
  });
  b.addEventListener('mouseleave', () => (S.hover = null));
  b.addEventListener('focus', () => {
    if (b.matches(':focus-visible')) placeCamera(x, y, S.zoom);
  });
  const place = landmarks.find(([id]) => destination(id) === key);
  if (!S.scene && place) {
    const card = $('landmark');
    const peek = () => {
      if (!matchMedia('(hover:hover) and (min-width: 850px)').matches || S.prefs.light || sheet.open) return;
      card.hidden = false;
      card.querySelector('img').src = exterior(place[0], true) + '?v=26.0.0';
      card.querySelector('strong').textContent = label;
      card.querySelector('small').textContent = tr(place[2]);
      card.classList.toggle('right', b.getBoundingClientRect().left < innerWidth / 2);
    };
    b.addEventListener('mouseenter', peek);
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) peek(); });
    for (const event of ['mouseleave','blur','pointerdown'])
      b.addEventListener(event, () => (card.hidden = true));
  }
  targets.appendChild(b);
  return b;
}
// The named approaches: the same six on both maps, each with its own standing point.
const approaches = [
  { ids: [5, 9, 6, 3] },
  { ids: [8, 4] },
  { ids: [1, 14] },
  { ids: [2] },
  { ids: [11, 12, 13] },
  { ids: [16, 7, 10, 15, 17] },
];
const approach = (i) => {
  const tall = isTall();
  const locations = approaches[i].ids.map(id => surveys[Number(tall)][id]);
  const mean = key => locations.reduce((sum, p) => sum + p[key], 0) / locations.length;
  return [tr(vistas[i][0]), mean('x'), mean('y'), tall ? 1.1 : 1.22];
};
function siteName(id) {
  return id >= 18
    ? {
        18: tr('Nội điện Tông Chủ|The master’s hall'),
        22: title('heaven'),
        19: tr('Hiên Động Phủ|Private veranda'),
        20: title('crossing'),
        21: title('reverse'),
      }[id]
    : E[id].place;
}
function explore() {
  const here = S.scene;
  const links = precincts[here]?.[4] || [];
  const path = links.map((id) => button('walk' + id, siteName(id))).join('');
  const trails = excursions
    .map(
      ([name, ids], i) =>
        '<li>' +
        button('trail' + i, tr(name)) +
        '<small>' +
        ids.map(siteName).map(escape).join(' → ') +
        '</small></li>',
    )
    .join('');
  page(
    title('paths'),
    '<h3>' +
      escape(siteName(here)) +
      '</h3><div class="choices">' +
      path +
      button('discover', tr('Khám phá|Explore')) +
      button('near') +
      button('wide') +
      '</div><h3>' +
      title('tour') +
      '</h3><ol class="localRoads">' +
      trails +
      '</ol>',
  );
}
function build() {
  $('landmark').hidden = true;
  S.hover = null;
  S.look = null;
  S.cursor = null;
  targets.replaceChildren();
  const n = S.scene;
  $('paths').hidden = !n;
  const heading = $('name');
  heading.hidden = n === 0;
  heading.textContent =
    n === 0 ? '' : n === 18 ? tr('Tông Chủ Kim Điện|The Golden Hall') : n === 19 ? siteName(19) : siteName(n);
  $('back').textContent = n || historyViews.length ? title('back') : title('dashboard');
  $('guide').innerHTML = [
    ['plus', '+', tr('Phóng to|Zoom in')],
    ['minus', '−', tr('Thu nhỏ|Zoom out')],
    ['fit', '1:1', tr('Đặt lại|Reset')],
  ]
    .map(([k, l, a]) => button(k, l, 'aria-label="' + a + '"'))
    .join('');
  if (!n) {
    targets.dataset.map = mapName();
    const places = sites(S);
    for (let i = 1; i < places.length; i++)
      hotspot('site' + i, E[i].place, places[i], (S.mapTall ? [1, 2] : [1, 2, 4, 5, 16]).includes(i));
    hotspot(
      'crossing',
      title('crossing'),
      summit(S, 20),
    );
    if (S.grand) hotspot('heaven', tr('Cửu Trùng Thiên|Ninth Heaven'), summit(S, 22), true).classList.add('sky');
  } else {
    for (let [k, x, y, w, h] of S.narrow ? portraitRoom : scenes[n]) {
      if (k === 'door' && S.prefs.door) k = 'open';
      if (x) hotspot(k, title(k), [x, y, w, h], false, ['voyage', 'return'].includes(k));
    }
    if (n === 14)
      for (let i = 0; i < 9; i++)
        hotspot('pillar' + i, title('ward0') + ' ' + (i + 1), [...pillars[i], 77, 94], false, true);
    if (n === 16 && S.prefs.companion >= 0)
      hotspot('pet', title('pet'), S.narrow ? [762, 609, 88, 72] : [576, 610, 135, 110], false, true);
  }
  const links = { 2: ['reverse'], 18: ['threshold'], 10: ['unroof'], 17: ['reverse'] }[n] || [];
  const discover = button('discover', tr('Khám phá|Explore'), 'aria-haspopup="dialog"');
  const facade = landmarks.some(([id]) => id === n)
    ? button('facade', tr('Ngoại cảnh|Exterior'), 'aria-haspopup="dialog"') : '';
  $('actions').innerHTML = n
    ? [...ribbons[n], ...links].map((k) => button(k)).join('') + facade
    : discover + button('lake', tr('Du hồ|Lake tour')) + button('labels', labelAction());
  $('actions').scrollLeft = 0;
}
const labelAction = () => screen.classList.contains('labels')
  ? tr('Hiện tên|Show names') : tr('Ẩn tên|Hide names');
function center(id) {
  if (id === 15 || id === 20 || id === 21) return [836, 470];
  if (id === 19) return [953, 482];
  if (id === 17) return [843, 398];
  const first = scenes[id]?.[0];
  return id === 0
    ? [836, isTall() ? 470 : 429]
    : id === 16
      ? [835, 460]
      : id === 1
        ? [800, 430]
        : [first?.[1] || 836, first?.[2] || 470];
}
function wait(ms) {
  return new Promise((done) => setTimeout(done, ms));
}
let lastScene = false;
let failedDest = null,
  pendingScene = null;
async function go(id, opts = {}) {
  close();
  view(false);
  S.drawing = false;
  S.stroke = null;
  S.fx = '';
  S.u = 0;
  demo = null;
  S.animal = null;
  S.animals = [];
  S.pack = null;
  S.petIndex = 0;
  S.actor = null;
  S.vistaPet = null;
  const seq = ++token,
    old = snapshot(),
    same = id === S.scene && started,
    url = landscape(id);
  const loading = setTimeout(() => {
    if (seq === token) $('loading').hidden = false;
  }, 370);
  if (!opts.quick && started && !S.calm && !S.scene && id <= 17) flyTo(id);
  if (!opts.quick && started && !S.calm && S.grand && id === 22) {
    const [x, y] = summit(S, 22);
    travel(x, y, Math.max(1.3, S.zoom * 1.5), 0.9);
  }
  if (!opts.quick && started && !S.calm && !S.scene && id === 20)
    travel(...summit(S, 20).slice(0, 2), 1.55, 0.69);
  if (pendingScene && pendingScene.getAttribute('src') !== url) pendingScene.removeAttribute('src');
  const img = new Image();
  warmRoom(id);
  pendingScene = img;
  img.src = url;
  // Clouds close over the old place, and open once the next one is ready beneath them.
  const clouds = id !== 0 && realm.active && !same && !S.calm && !S.prefs.light;
  if (clouds) {
    veilToken = seq;
    realm.close(opts.quick ? 0.42 : old.id === 0 ? 0.72 : 0.5);
  }
  const next = { scene: id, hour: S.hour, mapTall: id === 0 && isTall(), narrow: id === 16 && narrow() };
  try {
    await Promise.all([
      img.decode(),
      !id || S.prefs.light ? 0 : realm.prepare(reliefKey(next), { ...next, climate: S.climate }),
      wait(
        clouds
          ? opts.quick
            ? 440
            : old.id === 0
              ? 760
              : 530
          : id !== 0 && started && !same && !opts.quick && !S.calm
            ? old.id === 0
              ? 704
              : 240
            : 0,
      ),
    ]);
  } catch {
    if (seq === token) {
      failedDest = id;
      say(tr('Không tải được cảnh. Hãy thử lại.|Scene unavailable. Retry.'));
      $('actions').innerHTML += button('reload', tr('Thử lại|Retry'));
    }
    return false;
  } finally {
    if (pendingScene === img) pendingScene = null;
    clearTimeout(loading);
    if (seq === token) $('loading').hidden = true;
  }
  if (seq !== token) return false;
  if (id && started && !same && !S.calm && !S.prefs.light && !clouds) {
    const b = $('land').getBoundingClientRect();
    old.src = $('land').src;
    old.style =
      'position:absolute;pointer-events:none;left:' +
      b.left +
      'px;top:' +
      b.top +
      'px;width:' +
      b.width +
      'px;height:' +
      b.height +
      'px';
  }
  if (started && !same && !opts.replace) {
    historyViews.push(old);
    if (historyViews.length > 24) historyViews.shift();
  }
  flight = null;
  S.vessel = S.pond = null;
  S.scene = id;
  S.opened = false;
  S.openAt = -5;
  S.orbitStart = null;
  S.struck = false;
  S.entryTime = now;
  screen.classList.toggle('mainMap', id === 0);
  $('welcome').hidden = true;
  S.front = null;
  paint.querySelector('.previousSky')?.remove();
  shape();
  S.fx = '';
  started = true;
  const plate = setPlate(img, url);
  $('land').alt = id === 18 ? E[2].title : id === 19 ? E[16].title : id >= 20 ? siteName(id) : E[id].title;
  const [cx, cy] = center(id),
    resume = opts.view;
  const target =
    resume && !id && resume.mapTall !== S.mapTall
      ? resume.z > 1.1
        ? projectSite(resume.cx, resume.cy, sites(resume), sites(S))
        : [cx, cy]
      : [resume?.cx ?? cx, resume?.cy ?? cy];
  placeCamera(...target, resume?.z ?? 1);
  if (!id && !tour && (!opts.view || resume.overview)) goHome();
  const first = !historyViews.length && !lastScene;
  lastScene = true;
  if (!id || S.prefs.light) realm.hide();
  else realm.show(plate, url, S);
  veilToken = 0;
  if (realm.active && !S.calm && !same) realm.open(first ? 3.1 : opts.quick ? 0.95 : 1.7, 1);
  else realm.open(0.4, 0);
  if (realm.active && !S.calm) {
    // The mist already joins both places.
  } else if (!S.calm && started && old.id !== id && !S.prefs.light && old.src) {
    const curtain = new Image();
    curtain.src = old.src;
    curtain.className = 'previousVisit';
    curtain.alt = '';
    curtain.style.cssText = old.style;
    world.querySelector('.previousVisit')?.remove();
    $('realm').after(curtain);
    const fade = curtain.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: opts.quick ? 530 : 370,
      easing: 'ease-out',
    });
    fade.onfinish = () => curtain.remove();
  } else if (!S.calm && !opts.quick)
    paint.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 550, easing: 'ease-out' });
  build();
  prefs();
  wake();
  if (resume?.focus) {
    const b = document.querySelector('[data-c="' + resume.focus + '"]');
    if (b) {
      const exact = snapshot();
      b.focus({ preventScroll: true });
      placeCamera(exact.cx, exact.cy, exact.z);
    }
  }
  if (id === 16 && !opts.quick && S.prefs.greetings)
    say(tr('Đèn bên hiên vẫn sáng.|The porch light is still on.'), 2200);
  if (id === 6 && !opts.quick) effect('summon', 2);
  return true;
}
function back() {
  if (tour) return stopShow();
  const v = historyViews.pop();
  if (v) return go(v.id, { replace: true, view: v });
  if (!S.scene) return leave('/dashboard');
  return go(0, { replace: true });
}
function effect(fx, d = 3) {
  if (fx === 'bell' || fx === 'hammer') S.struck = false;
  S.u = 0;
  S.fx = fx;
  demo = { at: now, d: S.calm ? Math.min(d, 2.6) : d, fx };
  wake();
}
function slide(label, steps) {
  close();
  view(false);
  stopShow();
  restorePoint = snapshot();
  $('story').hidden = false;
  $('story').querySelector('span').textContent = label;
  $('story').querySelector('[data-c="pause"]').textContent = tr('Tạm dừng|Pause');
  screen.classList.add('cinema');
  tour = { steps, i: -1, paused: false, until: 0 };
  nextClip();
}
async function nextClip() {
  const r = tour;
  if (!r || r.waiting) return;
  const step = r.steps[++r.i];
  if (!step) {
    const done = r.steps[0]?.[1] === 60;
    stopShow(false);
    if (done) {
      audio.water();
      effect('tea', 2);
      say(tr('Hoàn tất|Complete'));
    }
    return;
  }
  const [id, d, fx, z, x, y] = step;
  r.waiting = true;
  if (id !== S.scene || !started) {
    const ok = await go(id, { quick: true, replace: true });
    if (!ok || tour !== r) {
      if (r === tour) stopShow();
      return;
    }
    if (!S.calm && started && !realm.active) paint.animate([{ opacity: 0.42 }, { opacity: 1 }], { duration: 520 });
  }
  r.waiting = false;
  r.until = now + d;
  if (r.homecoming && id === 19) audio.bell(0.21);
  const next = r.steps[r.i + 1];
  if (next && !S.prefs.light) {
    const prefetch = new Image();
    prefetch.fetchPriority = 'low';
    prefetch.src = landscape(next[0]);
    r.prefetch = prefetch;
  }
  if (fx) {
    effect(fx, d);

    if (fx.startsWith('vision') && fx !== 'vision1') audio.chime();
  }
  if (fx?.startsWith('vision') && !z) placeCamera(836, 394, 1);
  if (fx === 'vision2' && innerWidth / innerHeight < 1) placeCamera(1090, 394, 1);
  if (r.homecoming && id === 2 && !S.calm) placeCamera(838, 664, 1.58);
  if (z) travel(x, y, z, d);
}
function stopShow(restore = true) {
  if (tour) {
    tour.prefetch?.removeAttribute('src');
    pendingScene?.removeAttribute('src');
    token++;
    $('loading').hidden = true;
  }
  const prev = restorePoint;
  restorePoint = null;
  flight = null;
  tour = null;
  demo = null;
  S.fx = '';
  S.u = 0;
  screen.classList.remove('cinema');
  $('story').hidden = true;
  wake();
  if (restore && prev && started) go(prev.id, { quick: true, replace: true, view: prev });
}
function glance(i, seconds) {
  const [, x, y, z] = approach(i);
  return [0, seconds, '', z, x, y];
}
function intro() {
  slide(title('intro'), [
    [1, 3.65, 'bell', 1.22, 763, 431],
    [20, 4.1, '', 1.43, 790, 463],
    [2, 4.25, '', 1.31, 842, 307],
    [11, 3.15, '', 1.18, 744, 357],
    [16, 3.1, 'tea', 1.15, 827, 557],
    [19, 4.3, 'tea', 1.04, 912, 461],
  ]);
  if (tour) tour.homecoming = true;
}
function ritual(i, wide = false) {
  const id = wide ? 0 : [0, 17, 0, 16][i];
  slide(tr(omens[i]), [
    [
      id,
      8,
      'vision' + i,
      ...(wide
        ? []
        : [
            [1.21, 802, 370],
            [1.28, 844, 290],
            [1.48, 1090, 246],
            [1.13, 858, 400],
          ][i]),
    ],
    ...(i === 0 ? [[0, 1, '', 1, 836, 430]] : i === 1 ? [[16, 2, 'tea']] : []),
  ]);
}
// Some mobile drivers and software WebGL incur a full GPU readback for each
// articulated body. Sample only a settled overview, never a scene transition.
// Keep the detailed rigs for inspection, greetings and the sanctuary itself.
let sampleStart = 0,
  sampleFrames = 0;
function measureOverview(ms) {
  const settled =
    started &&
    !S.scene &&
    !S.calm &&
    !S.prefs.light &&
    !S.distantLite &&
    realm.settled() &&
    !sheet.open &&
    !tour &&
    !flight &&
    !S.fx &&
    S.zoom < 1.4 &&
    S.animals?.length > 1;
  if (!settled || ms - last > 450) {
    sampleFrames = sampleStart = 0;
    return;
  }
  if (!sampleStart) sampleStart = ms;
  else sampleFrames++;
  const elapsed = ms - sampleStart;
  if (elapsed >= 800) {
    if ((1000 * sampleFrames) / elapsed < 17) S.distantLite = true;
    sampleFrames = sampleStart = 0;
  }
}
function tick(ms) {
  requestAnimationFrame(tick);
  if (document.hidden) return;
  if (ms - last < (S.prefs.light ? 39 : S.calm ? 65 : 14)) return;
  measureOverview(ms);
  const delta = last ? Math.min(0.2, (ms - last) / 1000) : 0;
  last = ms;
  if (!tour?.paused) now += delta;
  if (!started) return;
  if (tour?.steps[0]?.[1] === 60) {
    const s = Math.ceil(tour.until - now);
    $('story').querySelector('span').textContent = s >= 60 ? '01:00' : '00:' + pad(Math.max(0, s));
  }
  if (tour && !tour.waiting && !tour.paused && now >= tour.until) nextClip();
  if (coast) {
    if (flight || S.scene || sheet.open) coast = null;
    else {
      placeCamera(S.cx - (coast.x * delta) / S.kx, S.cy - (coast.y * delta) / S.k, S.zoom);
      const keep = Math.exp(-delta * 2.6);
      coast.x *= keep;
      coast.y *= keep;
      if (Math.hypot(coast.x, coast.y) < 14) coast = null;
    }
  }
  if (flight) {
    const v = flight,
      raw = clamp((now - v.at) / v.duration, 0, 1),
      q = raw * raw * (3 - 2 * raw);
    placeCamera(v.from.cx * (1 - q) + v.x * q, v.from.cy * (1 - q) + v.y * q, v.from.z * (1 - q) + v.z * q);
    if (raw === 1) flight = null;
  }
  if (demo) {
    const progress = clamp((now - demo.at) / demo.d, 0, 1);
    audio.cue(demo.fx, demo.previous ?? -1, progress, S.calm);
    demo.previous = progress;
    S.u = S.calm ? 0.55 : progress;
    if (progress >= 1) {
      demo = null;
      S.fx = '';
      S.stroke = null;
    }
  }
  if (S.fx === 'hammer' && !S.struck && S.u >= 0.5) {
    S.struck = true;
    audio.strike(angle++);
  }
  if (S.fx === 'bell' && !S.struck && S.u >= 0.185) {
    S.struck = true;
    audio.bell();
  }
  updateGaze(delta);
  // A cancelled journey must never leave the clouds closed.
  if (veilToken && veilToken !== token) {
    veilToken = 0;
    realm.open(0.7);
  }
  if (!S.realm) S.vista = [];
  S.realm = realm.frame(S, now, ms, canvas.width / innerWidth);
  const seen = String(clamp(1 - realm.covered() * 1.25, 0, 1));
  if (canvas.style.opacity !== seen) canvas.style.opacity = targets.style.opacity = seen;
  S.flowing = water.frame(S, now, $('relit') || $('land'), sail(S, now));
  render(canvas, S, now);
  if (preview && sheet.open) preview(S.calm ? 0 : now);
}
function local(e) {
  return [(e.clientX - S.x) / S.kx, (e.clientY - S.y) / S.k];
}
function notice(e) {
  if (!S.calm && !tour && !sheet.open) S.cursor = { x: e.clientX, y: e.clientY, at: now };
}
function updateGaze(dt) {
  if (S.animals?.length) {
    const px = ((S.cursor?.x ?? 0) - S.x) / S.kx,
      py = ((S.cursor?.y ?? 0) - S.y) / S.k;
    const distance = (a) => Math.hypot(px - a.x, py - a.y) / a.d;
    S.animal = S.animals.reduce((best, next) => (distance(best) < distance(next) ? best : next));
  }
  const a = S.scene === 16 ? (S.narrow ? { x: 760, y: 612, d: 87 } : { x: 574, y: 604, d: 144 }) : S.animal;
  if (!a || S.calm || tour || sheet.open) {
    S.look = null;
    return;
  }
  const gaze = (S.look ??= { horizontal: 0, vertical: 0, interest: 0 });
  const k = 1 - Math.exp(-dt * 5.4);
  let dx = 0,
    dy = 0,
    weight = 0;
  if (S.cursor && !blockClick) {
    const pointer = S.cursor;
    dx = ((pointer.x - S.x) / S.kx - a.x) / a.d;
    dy = ((pointer.y - S.y) / S.k - a.y) / a.d;
    if (S.scene === 16 || a.dir === -1) dx = -dx;
    weight = clamp((1.18 - Math.hypot(dx, dy)) * 1.75, 0, 1) * clamp(4.2 - now + pointer.at, 0, 1);
  }
  gaze.interest += (weight - gaze.interest) * k;
  gaze.horizontal += (clamp(1.55 * dx, -1, 1) * weight - gaze.horizontal) * k;
  gaze.vertical += (clamp(1.8 * dy, -1, 1) * weight - gaze.vertical) * k;
}
let drag = null,
  blockClick = false;
function interrupt() {
  if (!tour) return false;
  const opening = tour.homecoming;
  stopShow(false);
  if (opening || !started) go(0, { quick: true, replace: true });
  return true;
}
world.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  notice(e);
  const asleep = screen.classList.contains('sleep');
  wake();
  blockClick = false;
  if (S.hidden || asleep || interrupt()) {
    view(false);
    blockClick = true;
    return;
  }
  flight = coast = null;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  drag = { x: e.clientX, y: e.clientY, n: 0 };
  if (S.drawing) {
    S.stroke = local(e);
    world.setPointerCapture(e.pointerId);
  }
  if (pointers.size === 2) {
    token++;
    $('loading').hidden = true;
    blockClick = true;
    drag.n = distance();
  }
});
function distance() {
  const [[x, y], [u, v]] = [...pointers.values()];
  return Math.hypot(x - u, y - v);
}
world.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse') S.cursor = null;
});
window.addEventListener('pointermove', (e) => {
  if (!e.buttons && e.pointerType === 'mouse') notice(e);
  if (!S.hidden) wake();
  if (!sheet.open && !tour) realm.touch(e.clientX, e.clientY, S);
  const prev = pointers.get(e.pointerId);
  if (!prev || !drag) return;
  if (S.drawing) {
    if (S.stroke?.length < 2000) S.stroke.push(...local(e));
    blockClick = true;
    return;
  }
  const [x, y] = prev;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) {
    const [[a, b], [j, k]] = [...pointers.values()],
      d = distance();
    if (drag.n) scale(d / drag.n, (a + j) / 2, (b + k) / 2, (e.clientX - x) / 2, (e.clientY - y) / 2);
    drag.n = d;
    return;
  }
  if (!blockClick && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
  if (!blockClick) {
    token++;
    $('loading').hidden = true;
    world.setPointerCapture(e.pointerId);
  }
  blockClick = true;
  placeCamera(S.cx - (e.clientX - x) / S.kx, S.cy - (e.clientY - y) / S.k, S.zoom);
  // Remember the pace of the hand, so a flick carries on up the mountain.
  const dt = Math.max(1, e.timeStamp - (drag.t || e.timeStamp - 16)) / 1000,
    mix = Math.min(1, dt * 18);
  drag.t = e.timeStamp;
  drag.vx = (drag.vx || 0) + ((e.clientX - x) / dt - (drag.vx || 0)) * mix;
  drag.vy = (drag.vy || 0) + ((e.clientY - y) / dt - (drag.vy || 0)) * mix;
  if (S.mapTall) screen.classList.add('climbed');
});
function release(e) {
  if (!pointers.delete(e.pointerId)) return;
  if (S.drawing) {
    S.drawing = false;
    effect('sword', 2.8);
    blockClick = true;
  }
  if (!pointers.size) {
    if (drag?.t && e.timeStamp - drag.t < 70 && !S.calm && !S.scene && Math.hypot(drag.vx, drag.vy) > 90)
      coast = { x: clamp(drag.vx, -3400, 3400), y: clamp(drag.vy, -3400, 3400) };
    drag = null;
  }
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
world.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    wake();
    view(false);
    interrupt();
    flight = null;
    scale(Math.exp(-0.0015 * e.deltaY), e.clientX, e.clientY);
  },
  { passive: false },
);
document.addEventListener('keydown', (e) => {
  if (sheet.open) return;
  wake();
  if (S.hidden) {
    view(false);
    e.preventDefault();
    return;
  }
  if (e.key === 'Escape') {
    if (S.drawing) {
      S.drawing = false;
      S.stroke = null;
      return;
    }
    if (!interrupt()) {
      if (demo) stopShow();
      else if (S.scene || historyViews.length) back();
    }
    return;
  }
  if (e.key === ' ' && tour) {
    e.preventDefault();
    command('pause');
    return;
  }
  if (e.target.closest?.('button,a') && ['Enter', ' '].includes(e.key)) return;
  if (interrupt()) return;
  const k = e.key.toLowerCase();
  const cmd = {
    m: 'atlas',
    '/': 'discover',
    g: 'gallery',
    h: 'home',
    '+': 'plus',
    '=': 'plus',
    '-': 'minus',
    0: 'fit',
    v: 'view',
  }[k];
  if (cmd) {
    e.preventDefault();
    command(cmd);
  }
  if (k.startsWith('arrow')) {
    e.preventDefault();
    flight = null;
    placeCamera(
      S.cx + (((k === 'arrowright') - (k === 'arrowleft')) * 110) / S.kx,
      S.cy + (((k === 'arrowdown') - (k === 'arrowup')) * 110) / S.k,
      S.zoom,
    );
  }
});
function atlas() {
  // The chart is the same land that the visitor sees, always in the wide layout.
  const land = bounds(false),
    chart = charts[0];
  const pin = (k, name, x, y, number) =>
    button(
      k,
      number || name,
      (number ? 'class="seal" aria-label="' + escape(name) + '" title="' + escape(name) + '" ' : '') +
        'style="left:' +
        ((x - land.x) / land.w) * 100 +
        '%;top:' +
        ((y - land.y) / land.h) * 100 +
        '%"',
    );
  const pins =
    chart
      .slice(1)
      .map(([x, y], i) => pin('site' + (i + 1), E[i + 1].place, x, y, i > 1 && String(i + 1)))
      .join('') + pin('heaven', title('heaven'), ...summit({mapTall:false}, 22).slice(0, 2)) +
    pin('crossing', title('crossing'), ...summit({mapTall:false}, 20).slice(0, 2));
  const groups = vistas
    .map((_, i) => {
      const { ids } = approaches[i];
      return (
        '<section><h3>' +
        button('vista' + i, tr(vistas[i][0])) +
        '</h3>' +
        (i === 3 ? button('heaven') : '') +
        ids.map((id) => button('site' + id, (id > 2 ? id + ' · ' : '') + E[id].place)).join('') +
        '</section>'
      );
    })
    .join('');
  page(
    title('atlas'),
    '<div class="routes"><img src="/return/summits/atlas.webp?v=26.0.0" alt="">' +
      pins +
      '</div>' +
      choices([
        button('discover', tr('Tìm địa điểm|Find places'), 'class="gold"'),
        button('wide'),
        button('lake', tr('Du hồ|Lake passage')),
        button('east', tr('Đường thác|Falls path')),
        button('west', tr('Cầu lửa|Fire bridge')),
      ]) +
      '<div class="districts">' +
      groups +
      '</div>' +
      choices([button('labels', tr('Hiện / ẩn tên|Toggle names')), button('quiet')]),
  );
}
const span = (minutes) =>
  minutes < 60 ? minutes + ' phút|' + minutes + (minutes > 1 ? ' minutes' : ' minute')
    : minutes / 60 + ' giờ|' + minutes / 60 + (minutes > 60 ? ' hours' : ' hour');
const nextSpell = (spell) => {
  const length = spells[spell] * 60000;
  return new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-US' : 'vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: D.zone })
    .format((Math.floor(Date.now() / length) + 1) * length);
};
function sky() {
  const p = { ...defaults, ...data.prefs };
  page(
    title('sky'),
    '<figure class="skySample"><canvas id="skyCanvas" width="720" height="405" aria-hidden="true"></canvas>' +
      '<figcaption id="skyTitle" aria-live="polite"></figcaption></figure><div class="skyFields">' +
      picker('hour', 'Thời gian|Time', hours, p.hour) +
      picker('season', 'Mùa|Season', seasons, p.season) +
      picker('climate', 'Thời tiết|Weather', weather, p.climate) +
      picker('spell', 'Đổi thời tiết sau|Weather changes every', spells.map(span), p.spell) +
      picker('haze', 'Mây khói|Drifting mist', hazes, p.haze) + '</div>' +
      '<small id="skyNote"></small>' +
      choices([button('saveSky', title('save'), 'class="gold"')]),
  );
  const sample = $('skyCanvas');
  if (S.narrow) {
    sample.width = 446;
    sample.height = 650;
    sample.parentElement.style.maxWidth = 'min(100%, 26dvh)';
  }
  let request = 0;
  const describe = async () => {
    const id = ++request;
    preview = null;
    const cl = +$('climate').value;
    const sky = currentSky(+$('hour').value || formatTime(), +$('season').value || S.prefs.season, cl, Date.now(), +$('spell').value);
    const state = { ...sky, prefs: { ...S.prefs, light:true },
      scene:S.scene, narrow:S.narrow, mapTall:false, grand:!S.scene, calm:S.calm };
    const caption = $('skyTitle');
    caption.textContent = tr('Đang mở cảnh…|Loading…');
    const img = new Image();
    const src = state.scene ? sceneArt(state.scene,sky.hour,sky.climate,false,state.narrow)
      : skyArt(false,sky.hour,sky.climate);
    img.src = src + '?v=24.0.0';
    $('spell').disabled = cl !== 12;
    $('skyNote').textContent = cl === 12
      ? tr('Lần đổi kế tiếp lúc |Next change at ') + nextSpell(+$('spell').value) +
        (+$('hour').value ? '.'
          : tr('. Trời sáng hoặc tối cũng làm thời tiết đổi theo.|. Nightfall and daybreak also change the weather.'))
      : [8, 9, 11].includes(cl)
      ? tr('Cảnh này dùng bầu trời đêm.|This scene uses the night sky.')
      : [6, 10].includes(cl)
        ? tr('Cảnh này dùng ánh sáng ban ngày.|This scene uses daylight.')
        : '';
    try {
      await img.decode();
      if (id !== request || !sample.isConnected || !sheet.open) return;
      const art = illuminate(img,state);
      caption.textContent = tr(hours[sky.hour]) + ' · ' + tr(weather[sky.climate]);
      let lastDraw = -1;
      const draw = t => {
        if (t-lastDraw < .05) return;
        forecast(sample,art,state,t);
        lastDraw = t;
      };
      draw(S.calm ? 1 : now);
      preview = S.calm ? null : draw;
    } catch {
      if (id === request) caption.textContent = tr('Chưa tải được cảnh|Preview unavailable');
    }
  };
  for (const key of ['hour', 'season', 'climate', 'spell']) $(key).onchange = describe;
  describe();
}
const life = {
  pilgrims: 'Đệ tử đi lại|Disciples about',
  swords: 'Đệ tử ngự kiếm|Sword riders',
  cranes: 'Tiên hạc|Cranes',
  ferry: 'Thuyền trên hồ|Ferry',
};
const switches = {
  nature: 'Thiên nhiên|Nature',
  sound: 'Tương tác|Effects',
  music: 'Cổ cầm và tiêu|Music',
  light: 'Tiết kiệm hiệu ứng|Low power',
  reduce: 'Giảm chuyển động|Reduce motion',
  quiet: 'Tắt chớp sáng|Disable flashes',
  greetings: 'Lời chào|Greetings',
};
function settings() {
  const p = S.prefs;
  page(
    title('settings'),
    choices([
      link('/dashboard', title('dashboard')),
      button('gallery'),
      button('sky'),
      button('quiet'),
      ...(document.fullscreenEnabled ? [button('full', tr('Toàn màn hình|Full screen'))] : []),
    ]) +
      '<h3>' +
      tr('Âm thanh và hiệu ứng|Sound and motion') +
      '</h3>' +
      Object.entries(switches)
        .map(([k, v]) => toggle('set' + k, v, p[k]))
        .join('') +
      '<h3>' +
      tr('Sinh hoạt trong tông môn|Life of the sect') +
      '</h3>' +
      Object.entries(life)
        .map(([k, v]) => toggle('set' + k, v, p[k]))
        .join('') +
      choices([button('guardian'), button('decorate'), button('intro')]) +
      $('lang').innerHTML,
  );
}
function decorate() {
  const p = S.prefs;
  page(
    title('decorate'),
    picker('lamp', 'Đèn hiên|Porch light', lampTitles, p.lamp) +
      picker(
        'vase',
        'Bình hoa|Flowers',
        ['Mặc định|Original', 'Sen trắng|White lotus', 'Lan ngọc|Orchid', 'Sen hồng|Red lotus'],
        p.vase,
      ) +
      picker('scroll', 'Tranh treo|Scroll', [tr('Không treo|No scroll'), ...E.slice(1).map((w) => w.title)], p.scroll) +
      picker('companion', 'Linh thú|Companion', [tr('Không chọn|None'), ...allBeasts], p.companion, -1) +
      toggle('screened', 'Buông rèm|Curtain down', p.door) +
      choices([button('saveRoom', title('save'), 'class="gold"'), button('sky'), button('settings')]) +
      (S.scene === 16 ? '' : button('home')),
  );
}
function summon(shared = false, keep = false) {
  sharedEdit = shared;
  if (!keep) {
    selected = shared ? (data.shared.species ?? 0) : Math.max(0, S.species);
    form = shared ? (data.shared.form ?? 1) : S.form;
  }
  party = roster(selected, form, shared ? data.shared.retinue : S.species < 0 ? [] : S.retinue);
  let slot = 0;
  page(
    shared ? tr('Thần thú chung|Shared guardian') : E[6].place,
    '<div class="figure"><canvas id="animal" width="580" height="346"></canvas></div>' +
      editorMarkup() +
      picker('species', 'Thần thú|Guardian', allBeasts, selected) +
      picker('form', 'Hình thái|Form', forms, form) +
      '<p id="lore"></p>' +
      choices([
        button('summon', shared ? tr('Đặt cho tông môn|Set for the sect') : title('guardian'), 'class="gold"'),
        ...(!shared
          ? [button('follow', tr('Theo tông môn|Follow sect')), button('hide', tr('Ẩn thú|Hide guardian'))]
          : []),
      ]) +
      (D.admin
        ? button(
            shared ? 'guardian' : 'shared',
            shared ? tr('Cá nhân|Personal') : tr('Quản trị · Thần thú chung|Admin · Shared guardian'),
          )
        : '') +
      '<p><small>' +
      tr('Đang dùng|Current') +
      ' · ' +
      (S.species < 0
        ? tr('Đã ẩn|Hidden')
        : roster(S.species, S.form, S.retinue)
            .map(([i]) => allBeasts[i])
            .join(' · ')) +
      '</small></p>',
  );
  const portrait = $('animal');
  const c = portrait.getContext('2d');
  let since = now,
    greeted = -10,
    lastTick = now,
    pointer = null;
  const gaze = { horizontal: 0, vertical: 0, interest: 0 };
  const greet = () => {
    greeted = now;
    audio.cry(selected);
  };
  portrait.tabIndex = 0;
  portrait.setAttribute('role', 'button');
  portrait.setAttribute('aria-label', title('pet'));
  portrait.style.cursor = 'pointer';
  portrait.addEventListener('click', greet);
  portrait.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) greet();
    }
  });
  portrait.addEventListener('pointermove', (e) => {
    const b = portrait.getBoundingClientRect();
    pointer = {
      x: (2 * (e.clientX - b.left)) / b.width - 1,
      y: (2 * (e.clientY - b.top)) / b.height - 1,
      at: now,
    };
  });
  portrait.addEventListener('pointerleave', () => {
    pointer = null;
  });
  function showSlot(next, n) {
    party = next;
    slot = n;
    [selected, form] = party[slot];
    $('species').value = selected;
    $('form').value = form;
    since = now;
    greeted = -10;
    $('lore').textContent = E[19 + selected].verse;
    drawRoster($('body'), allBeasts, party, slot, showSlot);
  }
  $('species').onchange = $('form').onchange = () =>
    showSlot(replaceMember(party, slot, +$('species').value, +$('form').value), slot);
  showSlot(party, 0);
  preview = (t) => {
    c.clearRect(0, 0, 580, 346);
    const progress = (now - greeted) / 2;
    const weight = pointer ? clamp(3 - now + pointer.at, 0, 1) : 0;
    const k = 1 - Math.exp(-6 * (now - lastTick));
    lastTick = now;
    gaze.interest += (weight - gaze.interest) * k;
    gaze.horizontal += ((pointer?.x || 0) * weight - gaze.horizontal) * k;
    gaze.vertical += ((pointer?.y || 0) * weight - gaze.vertical) * k;
    gaze.greet = progress < 1 ? progress : -1;
    const reaction = S.calm || progress >= 1 ? 0 : Math.sin(Math.PI * progress);
    spirit(
      c,
      selected,
      form,
      290,
      172,
      [200, 252, 286][form],
      S.calm ? 0 : t - since,
      reaction,
      1,
      S.calm ? null : gaze,
      S.prefs.light,
    );
  };
}
function readSelec(...keys) {
  return Object.fromEntries(keys.map((k) => [k, +$(k).value]));
}
function rites() {
  page(
    title('visions'),
    '<p>' +
      tr(
        'Chọn góc nhìn và xem ngay. Nghi thức không thay đổi cảnh giới.|Choose a view. A performance does not change your realm.',
      ) +
      '</p>' +
      toggle('pan', 'Nhìn từ đại điện|Panoramic view', false) +
      omens.map((v, i) => '<p>' + button('omen' + i, tr(v)) + '</p>').join('') +
      button('storm'),
  );
}
function tours() {
  page(
    title('tour'),
    choices([
      button('intro'),
      button('lake', tr('Du hồ|Lake passage')),
      button('east', tr('Qua rừng trúc|Through the grove')),
      button('west', tr('Qua lầu sách|Through the library')),
      button('voyage'),
    ]) +
      '<h3>' +
      title('visions') +
      '</h3>' +
      omens.map((v, i) => '<p>' + button('omen' + i, tr(v)) + '</p>').join('') +
      button('quiet'),
  );
}
function scroll() {
  page(
    title('scroll'),
    '<h3>' +
      escape(S.prefs.havenName.trim() || D.name) +
      '</h3><p>' +
      tr(
        'Thuở cầu ngọc còn chìm dưới vực, người khai sơn mỗi đêm thắp một ngọn đèn cạnh thác để dẫn đường cho đệ tử. Hôm nay, dù chín tầng điện đã sáng, tục ấy vẫn còn.|Before the jade bridge spanned the gorge, the founder kept a lantern beside the falls to guide the disciples home. Even with nine terraces lit, that light remains.',
      ) +
      '</p><h3>' +
      tr('Lời nhắn chung|Sect notice') +
      '</h3><p>' +
      escape(data.shared.notice || tr('Sơn môn luôn rộng mở.|The gates are always open.')) +
      '</p>' +
      (D.admin
        ? '<textarea id="note" maxlength="480" aria-label="' +
          tr('Thông báo|Notice') +
          '">' +
          escape(data.shared.notice || '') +
          '</textarea>' +
          button('publish', tr('Lưu thông báo|Save notice'))
        : ''),
  );
}
function sit() {
  page(
    E[3].place,
    '<img class="seal" alt="" src="' +
      D.rank.crest +
      '"><h3>' +
      escape(D.rank.title) +
      '</h3><p id="elapsed"></p>' +
      choices([button('rest'), link('/dashboard', title('dashboard')), button('quiet')]),
  );
  const tick = () => {
    let q = D.elapsed + (D.running ? Math.floor(performance.now() / 1000) : 0);
    $('elapsed').textContent =
      Math.floor(q / 86400) +
      tr(' ngày · | days · ') +
      [Math.floor(q / 3600) % 24, Math.floor(q / 60) % 60, q % 60].map(pad).join(':');
  };
  tick();
  minute = setInterval(tick, 1000);
}
function rest() {
  page(
    title('rest'),
    '<p>' +
      tr('Buông lỏng đôi vai. Lắng nghe một âm thanh ở xa.|Relax your shoulders. Listen for a distant sound.') +
      '</p>' +
      choices([button('minute', tr('Một phút|One minute')), button('quiet', tr('Ngồi yên|Stay awhile'))]),
  );
}
function lanterns() {
  page(
    E[12].place,
    picker('paper', 'Giấy đèn|Paper', lampTitles, S.paper) +
      '<textarea maxlength="240" id="wish" aria-label="' +
      title('lanterns') +
      '">' +
      escape(paperText ?? data.prefs.wish ?? '') +
      '</textarea>' +
      toggle('remember', 'Lưu riêng vào tài khoản|Save privately', false) +
      '<p>' +
      tr('Nếu bỏ chọn, lời mới chỉ ở trong trang đang mở.|Unchecked, the new wish stays on this page only.') +
      '</p>' +
      choices([button('release', title('river')), button('forget', tr('Xóa lời đã lưu|Forget saved wish'))]),
  );
}
let kiln = 0;
function furnaces() {
  const list = Object.entries(D.kilns);
  const [key, label] = list[kiln];
  page(
    title('kilns'),
    '<button type="button" id="pot" aria-label="' + escape(label) +
      '"><img class="kiln" alt="" src="/art/kilns/' +
      key +
      '.webp?v=19.0.0"><time></time></button>' +
      picker(
        'model',
        'Lò đan|Furnace',
        list.map(([id, v]) => v),
        kiln,
      ) +
      choices([
        button('previous', '‹'),
        button('spin', tr('Xoay ngắm|Turn')),
        button('following', '›'),
        button('equip'),
      ]),
  );
  const pot = $('pot');
  const time = pot.querySelector('time');
  const tick = () => { time.textContent = new Date().toTimeString().slice(0, 5); };
  tick();
  minute = setInterval(tick, 1000);
  pot.onclick = e => {
    if (!e.detail) livingPot?.touch(); // keyboard activation
    if (!S.calm && !pot.classList.contains('alive'))
      pot.animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], 400);
  };
  if (!S.calm) Promise.all([import('/js/living.js?v=21.0.0'), import('/js/living-paintings.js?v=21.0.0')])
    .then(([module, { paintings }]) => {
      if (!sheet.open || !pot.isConnected || !paintings[key]) return;
      const [x, y] = paintings[key].dial;
      time.style.left = (50 + 50*x) + '%';
      time.style.top = (50 - 50*y) + '%';
      livingPot = module;
      return module.enter(pot, key);
    }).catch(() => {}); // keep the static illustration if WebGL is unavailable
  $('model').onchange = () => {
    kiln = +$('model').value;
    furnaces();
  };
}
async function library(resume = false) {
  if (!books.length) {
    page(E[5].place, tr('Đang mở sách…|Opening books…'));
    const r = await fetch('/api/retreat/texts');
    if (!r.ok || r.redirected) throw Error();
    books = await r.json();
    if (!sheet.open) return;
  }
  if (resume && books.some((b) => b.id === data.prefs.book)) return reader(data.prefs.book);
  const cats = [...new Set(books.map((b) => b.loai))];
  page(
    E[5].place,
    picker('cat', 'Chủ đề|Subject', [tr('Tất cả|All'), ...cats], 0) +
      '<div id="shelf"></div>' +
      link('/cong-phap', tr('Kho công pháp|Techniques')),
  );
  function shelf() {
    $('shelf').innerHTML = books
      .filter((b) => !+$('cat').value || b.loai === cats[+$('cat').value - 1])
      .map((b) => '<p>' + button('book' + b.id, b.ten) + '</p>')
      .join('');
  }
  $('cat').onchange = shelf;
  shelf();
}
function reader(id) {
  const b = books.find((x) => x.id === id);
  if (!b) return;
  const initial = id === data.prefs.book ? data.prefs.page || 0 : 0;
  page(b.ten, '<p>' + escape(b.noi_dung) + '</p>' + button('books', tr('Kệ sách|Bookshelf')));
  activeBook = id;
  save({ book: id, page: initial }, false, false);
  requestAnimationFrame(() => {
    sheet.scrollTop = (initial * (sheet.scrollHeight - sheet.clientHeight)) / 10000;
  });
}
sheet.addEventListener('scroll', () => {
  if (!sheet.open || activeBook === null || $('heading').textContent !== books.find((b) => b.id === activeBook)?.ten)
    return;
  const page = clamp(
      Math.round((10000 * sheet.scrollTop) / Math.max(1, sheet.scrollHeight - sheet.clientHeight)),
      0,
      10000,
    ),
    book = activeBook;
  clearTimeout(bookMark);
  bookMark = setTimeout(() => save({ book, page }, false, false), 450);
});
async function calendar(delta = 0) {
  const [y, m] = month.split('-').map(Number),
    dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  if (dt.getUTCFullYear() < 1000 || dt.getUTCFullYear() > 9999) return;
  month = dt.toISOString().slice(0, 7);
  const stamp = month;
  S.orbit += (delta * Math.PI) / 6;
  page(
    E[10].place,
    choices([button('monthPrev', '‹'), month, button('monthNext', '›')]) +
      '<div id="dates"></div>' +
      link('/calendar/' + month.replace('-', '/'), tr('Mở lịch|View calendar')),
  );
  const r = await fetch('/api/retreat/days/' + month + '?account=' + D.account);
  if (!r.ok || r.redirected) throw Error();
  const entries = await r.json();
  if (stamp !== month || !$('dates')) return;
  const n = new Date(Date.UTC(y, m - 1 + delta + 1, 0)).getUTCDate(),
    week = tr('T2 T3 T4 T5 T6 T7 CN|Mo Tu We Th Fr Sa Su').split(' ');
  let html = week.map((d) => '<small>' + d + '</small>').join('') + '<i></i>'.repeat((dt.getUTCDay() + 6) % 7);
  for (let i = 1; i <= n; i++) {
    const date = month + '-' + pad(i);
    html +=
      date > D.today
        ? '<span>' + i + '</span>'
        : '<a class="' + (entries.includes(date) ? 'marked' : '') + '" href="/entries/' + date + '">' + i + '</a>';
  }
  $('dates').innerHTML =
    '<div class="cal">' +
    html +
    '</div><p>' +
    tr('Màu vàng là ngày có ghi chép riêng.|Gold marks your private entries.') +
    '</p>';
}
async function leave(path) {
  await writes;
  if (!failure) location.assign(window.localJourney?.url(path) ?? path);
}

async function command(k) {
  wake();
  if (!k) return;
  if (tour && !['stop', 'pause'].includes(k)) stopShow(false);
  if (
    ![
      'storm',
      'fire',
      'sword',
      'hammer',
      'temper',
      'omen1',
      'legend',
      'close',
      'pause',
      'stop',
      'music',
      'bell',
      'call',
      'pet',
      'retry',
      'discard',
    ].includes(k)
  )
    audio.tap();
  if (/^vista[0-5]$/.test(k) || k === 'lake') {
    close();
    view(false);
    if (S.scene && !(await go(0, { quick: true }))) return;
    if (k === 'lake') {
      audio.water();
      return slide(tr('Du hồ|Lake passage'), [
        glance(1, 3.3),
        [0, 3.9, '', 1.65, ...summit(S, 20).slice(0, 2)],
        glance(4, 4.4),
        glance(5, 3.8),
        [0, 3.4, '', S.floor, S.home.cx, S.home.cy],
      ]);
    }
    const i = Number(k.slice(5)),
      [, , , z, x, y] = glance(i, 1);
    travel(x, y, z, 1.25);
    say(tr(vistas[i][0]), 1350);
    return;
  }
  if (k.startsWith('site')) return go(+k.slice(4));
  if (/^walk\d+$/.test(k)) return go(+k.slice(4));
  if (/^trail\d$/.test(k)) {
    const [name, ids] = excursions[+k.slice(5)];
    return slide(
      tr(name),
      ids.map((i) => [i, 4.5, '', 1.16, ...center(i)]),
    );
  }
  if (k === 'paths') return explore();
  if (k === 'near') {
    close();
    const [, x, y] = scenes[S.scene][0];
    return travel(x, y, 2.18, 1.24);
  }
  if (k === 'unroof') {
    S.opened = !S.opened;
    S.openAt = now;
    effect('unroof', 2.3);
    return;
  }
  if (k === 'heaven') return go(22);
  if (['threshold', 'reverse'].includes(k)) return go(21);
  if (k === 'stair') return go(2);
  if (k === 'toGate') return go(1);
  if (k === 'crossing' || k === 'enter') return go(20);
  if (/^book-?\d/.test(k)) return reader(+k.slice(4));
  if (k.startsWith('omen')) return ritual(+k.slice(4), !!$('pan')?.checked);
  if (k.startsWith('pillar')) {
    S.pillar = +k.slice(6);
    k = 'ward';
  }
  if (/^note\d/.test(k)) {
    audio.pluck(+k.slice(4));
    return;
  }
  const p = S.prefs;
  switch (k) {
    case 'discover':
    case 'facade': {
      const guide = directory({
        panel, page, tr, siteName, escape, button, scene: S.scene,
        actions: id => ribbons[id].map(title),
      });
      return k === 'facade' ? guide.show(S.scene) : guide.list();
    }
    case 'close':
      close();
      break;
    case 'back':
      return back();
    case 'retry':
      return retry(false);
    case 'discard':
      return retry(true);
    case 'reload':
      return go(failedDest);
    case 'wide':
      return go(0);
    case 'atlas':
    case 'model':
      return atlas();
    case 'stop0':
    case 'stop1':
    case 'stop2':
    case 'stop3':
    case 'stop4':
      screen.classList.add('climbed');
      return travel(836, stops[+k.slice(4)], S.floor * 1.9, .65);
    case 'labels':
      close();
      screen.classList.toggle('labels');
      if (!S.scene) $('actions').querySelector('[data-c="labels"]').textContent = labelAction();
      break;
    case 'plus':
      scale(1.25);
      break;
    case 'minus':
      scale(0.8);
      break;
    case 'fit': {
      flight = coast = null;
      if (S.grand) {
        goHome();
        break;
      }
      const [x, y] = center(S.scene);
      placeCamera(x, y, 1);
      break;
    }
    case 'view':
    case 'quiet':
      close();
      view(true);
      break;
    case 'stop':
      return restorePoint?.id === 0 && tour?.steps[0]?.[2] === 'bell' ? interrupt() : stopShow();
    case 'pause':
      if (tour) {
        tour.paused = !tour.paused;
        $('story').querySelector('[data-c="pause"]').textContent = tour.paused
          ? tr('Tiếp tục|Play')
          : tr('Tạm dừng|Pause');
      }
      break;
    case 'home':
    case 'return':
    case 'inside':
      return go(16);
    case 'skyward':
      return go(2);
    case 'look':
      return go(19);
    case 'gallery':
      return leave('/tong-mon?gallery=0#collection');
    case 'tour':
      return tours();
    case 'intro':
      return intro();
    case 'east':
    case 'west': {
      const route = k === 'east' ? [1, 7, 9, 13, 16, 2] : [1, 5, 4, 8, 11, 2];
      return slide(
        k === 'east' ? tr('Đường thác|Falls path') : tr('Cầu lửa|Fire bridge'),
        route.map((n) => [n, 3.7, n === 1 ? 'bell' : n === 4 ? 'fire' : n === 7 ? 'garden' : '', 1.23, ...center(n)]),
      );
    }
    case 'settings':
      return settings();
    case 'sky':
      return sky();
    case 'saveSky': {
      const changes = readSelec('climate', 'spell', 'hour', 'season', 'haze');
      close();
      return save(changes);
    }
    case 'full':
      return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    case 'bell':
      S.struck = false;
      effect('bell', 4);
      break;
    case 'hall':
      return go(18);
    case 'steps':
      return go(2);
    case 'scroll':
      return scroll();
    case 'publish': {
      const notice = $('note').value;
      close();
      return save({ notice }, true);
    }
    case 'sit':
      travel(567, 527, 1.48, 1.5);
      return sit();
    case 'dashboard':
      return leave('/dashboard');
    case 'fire':
      travel(462, 575, Math.min(1.35, S.zoom), 0.58);
      effect('fire', 6);
      break;
    case 'kilns':
      return furnaces();
    case 'following':
    case 'previous': {
      const total = Object.keys(D.kilns).length;
      kiln = (kiln + (k === 'following' ? 1 : -1) + total) % total;
      return furnaces();
    }
    case 'spin':
      livingPot?.touch();
      if (!S.calm)
        $('pot').animate(
          [{ transform: 'rotate(-10deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0deg)' }],
          1300,
        );
      else $('pot').style.transform = 'rotate(10deg)';
      break;
    case 'equip':
      return leave('/dashboard#kiln-gallery');
    case 'books':
    case 'resume':
      return library(k === 'resume');
    case 'guardian':
      return summon();
    case 'shared':
      if (D.admin) return summon(true);
      break;
    case 'follow':
    case 'hide':
    case 'summon': {
      const isShared = k === 'summon' && sharedEdit;
      const [[lead, age], ...retinue] = party;
      const changes = isShared
        ? { species: lead, form: age, retinue }
        : k === 'summon'
          ? { guard: lead, form: age, retinue }
          : { guard: k === 'hide' ? -2 : -1, retinue: [] };
      close();
      const ok = await save(changes, isShared, false);
      if (ok) {
        say(
          isShared
            ? tr('Đã đặt thần thú chung.|Sect guardian updated.')
            : S.species >= 0
              ? roster(S.species, S.form, S.retinue)
                  .map(([i]) => allBeasts[i])
                  .join(' · ')
              : tr('Đã ẩn.|Hidden.'),
        );
        if (S.species >= 0 && (!isShared || S.prefs.guard === -1)) {
          if (![0, 6].includes(S.scene)) await go(6);
          effect('summon', 2.6);
          audio.cry(S.species);
        }
      }
      break;
    }
    case 'call':
    case 'pet': {
      if (k === 'call') S.petIndex = 0;
      const chosen = S.animals?.find((a) => a.slot === S.petIndex);
      const i = S.scene === 16 ? p.companion : (chosen?.species ?? S.species);
      if (i < 0) return summon();
      audio.cry(i);
      effect('pet', 2.4);
      say(allBeasts[i] + ' · ' + E[i + 19].verse);
      break;
    }
    case 'flow1':
    case 'flow2':
    case 'garden':
      S.branch = k === 'garden' ? 0 : +k.slice(-1);
      travel([297, 1112, 1430][S.branch], [621, 567, 417][S.branch], 1, 0.64);
      audio.water();
      effect('garden', 5);
      break;
    case 'hammer':
      if (Math.abs(S.cx - 426) * S.k > innerWidth * 0.41) placeCamera(426, 471, 1);
      S.struck = false;
      effect('hammer', 1.8);
      break;
    case 'temper':
      travel(790, 557, 1, 0.52);
      effect('temper', 2.5);
      break;
    case 'sword':
      travel(836, 446, 1, 0.94);
      S.stroke = null;
      effect('sword', 3.4);
      break;
    case 'draw':
      flight = null;
      S.stroke = null;
      S.drawing = true;
      S.fx = '';
      demo = null;
      say(tr('Vẽ một nét trên mặt hồ.|Draw a stroke on the lake.'));
      break;
    case 'tea':
      effect('tea', 3.5);
      audio.water();
      say(tr('Trà vừa chín. Mưa cũng vừa sang.|Tea is ready. Rain touches the eaves.'));
      break;
    case 'rain':
      return save({ climate: S.climate === 1 ? 0 : 1 });
    case 'rest':
      return rest();
    case 'minute':
      close();
      slide(title('rest'), [[S.scene, 60, '']]);
      break;
    case 'calendar':
      if (!S.opened) {
        S.opened = true;
        S.openAt = now;
      }
      S.orbitStart = now;
      return calendar();
    case 'monthNext':
    case 'monthPrev':
      return calendar(k === 'monthNext' ? 1 : -1);
    case 'stats':
      return leave('/summary');
    case 'paint':
      return leave('/tong-mon?gallery=' + (S.picture || 11));
    case 'next':
      S.picture = (S.picture % (E.length - 1)) + 1;
      say(E[S.picture].title);
      break;
    case 'lanterns':
      return lanterns();
    case 'release': {
      S.paper = +$('paper').value;
      paperText = $('wish').value;
      const remember = $('remember').checked;
      close();
      if (remember) save({ wish: paperText });
      audio.water();
      travel(979, 630, 1, 0.69);
      effect('river', 6);
      break;
    }
    case 'forget':
      paperText = '';
      close();
      return save({ wish: '' });
    case 'river':
      audio.water();
      travel(979, 630, 1, 0.69);
      effect('river', 6);
      break;
    case 'mirror':
      S.angle = (S.angle + 1) % 3;
      audio.pluck(S.angle + 2);
      if (!S.angle) effect('prism', 4);
      break;
    case 'prism':
      travel(917, 482, 1, 0.7);
      effect('prism', 5);
      audio.chime();
      break;
    case 'ward': {
      const z = S.zoom;
      if (z < 1.1 && !S.calm) placeCamera(S.cx, S.cy, 1.28);
      effect('ward', 6);
      audio.chime();
      travel(836, 470, 1, 4);
      break;
    }
    case 'lotus':
      audio.chime();
      effect('lotus', 5);
      break;
    case 'visions':
      return rites();
    case 'storm':
      close();
      if (S.scene !== 15 && !(await go(15, { quick: true }))) return;
      travel(818, 376, 1, 0.96);
      effect('storm', 6);
      break;
    case 'decorate':
      return decorate();
    case 'saveRoom': {
      const changes = {
        ...readSelec('lamp', 'vase', 'scroll', 'companion'),
        door: $('screened').checked,
      };
      close();
      await save(changes);
      break;
    }
    case 'door':
    case 'open':
      await save({ door: !p.door }, false, false);
      break;
    case 'diary':
      return leave('/entries');
    case 'music':
      audio.pluck(0);
      page(
        title('music'),
        '<p>' +
          tr('Chọn từng dây đàn.|Touch each string.') +
          '</p>' +
          choices(
            ['Cung', 'Thương', 'Giốc', 'Chủy', 'Vũ', 'Thiếu cung', 'Thiếu thương'].map((n, i) =>
              button('note' + i, en ? ['D', 'E', 'G', 'A', 'B', 'D′', 'E′'][i] : n),
            ),
          ) +
          toggle('setsound', tr('Bật tiếng đàn|Enable strings'), p.sound),
      );
      break;
    case 'legend':
      return ritual(1);
    case 'ride':
      return slide(title(k), [
        [0, 3.6, 'vision1', 1.34, 843, 340],
        [16, 2, 'tea'],
      ]);
    case 'voyage':
      return slide(title(k), [
        [16, 4, 'voyage'],
        [0, 5, 'voyage', 1.27, 1320, 322],
        [16, 2.2, 'tea'],
      ]);
  }
}
document.addEventListener('change', (e) => {
  if (e.target.id.startsWith('set') && e.target.type === 'checkbox') {
    const k = e.target.id.slice(3);
    if (!Object.hasOwn(switches, k) && !Object.hasOwn(life, k)) return;
    audio.begin();
    const value = e.target.checked;
    audio.prefs({ ...S.prefs, [k]: value });
    if (k === 'sound' && value) audio.pluck(0);
    save({ [k]: value }, false, false).then((ok) => {
      if (!ok) close();
      resize();
    });
  }
});
document.addEventListener('click', (e) => {
  const inside = world.contains(e.target);
  if (inside && blockClick && e.detail) {
    blockClick = false;
    return;
  }
  if (inside && S.hidden) {
    view(false);
    return;
  }
  let k = e.target.closest('[data-c]')?.dataset.c;
  // Guardians roam the whole sky of the sect. The name of a place always wins over one passing behind it.
  const named = !!e.target.closest('.spot span');
  if (inside && S.animals?.length && e.detail && !named) {
    const [x, y] = local(e);
    const a = S.animals.findLast((p) => Math.hypot((x - p.x) / p.w, (y - p.y) / p.h) < 0.505);
    const marker = k?.startsWith('site') ? sites(S)[+k.slice(4)] : null;
    if (
      a &&
      (!k || k === 'call' || k === 'guardian' || (marker && Math.hypot(x - marker[0], y - marker[1]) > 19 / S.k))
    ) {
      S.petIndex = a.slot;
      k = 'pet';
    }
  }
  // A guardian outside the window answers a touch, unless a control lies there.
  if (inside && !k && e.detail && S.vista?.length) {
    const [x, y] = local(e),
      a = S.vista.findLast((q) => Math.hypot(x - q.x, y - q.y) < q.r);
    if (a) {
      S.vistaPet = { slot: a.slot, at: now };
      audio.cry(a.species);
      say(allBeasts[a.species] + ' · ' + E[a.species + 19].verse);
      return;
    }
  }
  if (inside && !k && e.detail && !S.scene) {
    const [x, y] = local(e),
      a = S.vessel;
    if (a && Math.abs(x - a.x) < a.w * 0.55 && Math.abs(y - a.y) < a.h * 0.9) k = 'lake';
    else if (water.wet(x, y, S.mapTall)) S.pond = { x, y, at: now };
  }
  if (k === 'music' && inside && e.detail && S.prefs.sound) {
    const [x] = local(e),
      i = clamp(Math.floor((x - (S.narrow ? 882 : 1060)) / (S.narrow ? 22 : 67)), 0, 6);
    audio.pluck(i);
    effect('pluck', 0.67);
    S.string = i;
    return;
  }
  if (k) command(k).catch(() => say(tr('Không thể mở lúc này. Thử lại sau.|Could not open. Please try again.')));
});
async function start() {
  prefs();
  resize();
  requestAnimationFrame(tick);
  const ready = await go(0, { quick: true });
  const greeting = S.prefs.welcome.trim();
  if (ready && greeting && S.prefs.greetings) {
    $('welcome').textContent = greeting;
    $('welcome').hidden = false;
    setTimeout(() => ($('welcome').hidden = true), 5800);
  }
  wake();
}
// Restoring a frozen page would otherwise revive the last visit, including tours and dialogs.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
start();
