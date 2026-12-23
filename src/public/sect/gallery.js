import { landscape, ambience } from './nature.js';
const $ = (id) => document.getElementById(id);
let { works, home, account, motion, rev, saved, mode, light } = JSON.parse($('art-data').textContent);
const en = document.documentElement.lang === 'en',
  t = (vi, english) => (en ? english : vi);
const portrait = matchMedia('(max-aspect-ratio: 21/20)');
const phone = matchMedia('(max-aspect-ratio: 3/5)');
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stage = $('stage'),
  plane = $('plane'),
  pic = $('painting'),
  viewer = $('viewer'),
  gallery = $('collection');
const art = (id) =>
  '/sect/paintings/' + (id || (phone.matches ? 0 : portrait.matches ? 32 : 31)) + '.webp';
const photos = [works.slice(1, 19), works.slice(19)];
const dialog = () => document.querySelector('dialog[open]');
if (light) $('reduce').checked = true;
const reduce = () => !motion || systemMotion.matches || $('reduce').checked;
const air = landscape($('air')),
  audio = ambience();
let index = home,
  group = Number(index >= 19),
  pref = mode === 'gallery' ? saved : -1,
  seq = 0,
  slide = false,
  timer,
  fade,
  hide,
  toast;
let origin = null,
  resumeGallery = false,
  scroll = 0;
let zoom = 1,
  x = 0,
  y = 0,
  w = 1,
  h = 1,
  whole = !!home;
let tap = null;
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
function say(msg) {
  $('status').textContent = msg;
  clearTimeout(toast);
  toast = setTimeout(() => ($('status').textContent = ''), 3000);
}
function wake() {
  viewer.classList.remove('asleep');
  clearTimeout(hide);
  hide = setTimeout(() => {
    if (!dialog() && !document.querySelector('.controls :focus-visible,#pause:focus-visible')) {
      if (document.activeElement.closest('.controls,#pause')) document.activeElement.blur();
      viewer.classList.add('asleep');
      $('hover').hidden = true;
    }
  }, 3600);
}
for (const event of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'focusin'])
  document.addEventListener(event, wake, { passive: true });
function draw() {
  const X = Math.max(0, (w * zoom - innerWidth) / 2),
    Y = Math.max(0, (h * zoom - innerHeight) / 2);
  x = clamp(x, -X, X);
  y = clamp(y, -Y, Y);
  plane.style.transform =
    'translate(' +
    ((innerWidth - w * zoom) / 2 + x) +
    'px,' +
    ((innerHeight - h * zoom) / 2 + y) +
    'px) scale(' +
    zoom +
    ')';
  stage.style.cursor = X || Y ? 'grab' : 'default';
  $('out').disabled = zoom <= 1;
  $('in').disabled = zoom >= 4;
  $('hover').hidden = true;
}
function layout() {
  if (!pic.naturalWidth) return;
  const sx = innerWidth / pic.naturalWidth,
    sy = innerHeight / pic.naturalHeight;
  const k = whole ? Math.min(sx, sy) : Math.max(sx, sy);
  w = k * pic.naturalWidth;
  h = k * pic.naturalHeight;
  plane.style.width = w + 'px';
  plane.style.height = h + 'px';
  draw();
}
function magnify(value, cx = innerWidth / 2, cy = innerHeight / 2) {
  const z = clamp(value, 1, 4),
    ratio = z / zoom;
  x = x * ratio + (cx - innerWidth / 2) * (1 - ratio);
  y = y * ratio + (cy - innerHeight / 2) * (1 - ratio);
  zoom = z;
  draw();
}
function frameControls(active) {
  $('zoom').hidden = !active;
  $('bar').hidden = active;
}
$('frame').onclick = () => {
  frameControls(true);
  $('fit').focus({ preventScroll: true });
};
$('done').onclick = () => {
  frameControls(false);
  $('frame').focus({ preventScroll: true });
};
function reset() {
  zoom = 1;
  x = y = 0;
  whole = !whole;
  layout();
  update();
}
function update() {
  $('exit').hidden = false;
  $('return').hidden = !index;
  $('prev').hidden = $('next').hidden = !index;
  $('fit').textContent = whole ? t('Lấp đầy', 'Fill') : t('Trọn tranh', 'Fit');

  document.querySelector('.controls').hidden = slide;
  $('pause').hidden = !slide;
  $('save').disabled = pref === index;
  $('save').textContent =
    pref === index
      ? t('Cảnh trở về hiện tại', 'Current opening view')
      : t('Đặt làm cảnh trở về', 'Set as my opening view');
  $('restore').disabled = pref === -1;
  $('place').textContent = works[index].place;
  $('poem').textContent = works[index].verse;
  $('workTitle').textContent = works[index].title;
  $('shadow').disabled = reduce();
  air.set(!index && !reduce() && !document.hidden, portrait.matches, $('shadow').checked);
  audio.set($('sound').checked && !document.hidden, index);
}
function view() {
  return { index, x, y, zoom, whole };
}
function removeOld() {
  clearTimeout(fade);
  $('old')?.remove();
}
async function show(id, saved = null) {
  const request = ++seq;
  const img = new Image();
  img.src = art(id);
  try {
    await img.decode();
  } catch {
    if (request === seq) {
      stop();
      say(t('Không tải được tranh. Hãy thử lại.', 'Could not load the painting. Try again.'));
    }
    return;
  }
  if (request !== seq) return;
  removeOld();
  frameControls(false);
  if (!reduce() && pic.complete && pic.naturalWidth && id !== index) {
    const old = new Image();
    old.src = pic.currentSrc;
    old.id = 'old';
    old.alt = '';
    const rect = plane.getBoundingClientRect();
    old.style.objectFit = 'fill';
    old.style.width = rect.width + 'px';
    old.style.height = rect.height + 'px';
    old.style.left = rect.left + 'px';
    old.style.top = rect.top + 'px';
    old.style.pointerEvents = 'none';
    stage.append(old);
    requestAnimationFrame(() => requestAnimationFrame(() => (old.style.opacity = '0')));
    fade = setTimeout(removeOld, 1600);
  }
  $('initial')
    .querySelectorAll('source')
    .forEach((source) => source.remove());
  index = id;
  group = Number(id >= 19);
  pic.src = img.src;
  pic.alt = works[id].title;
  viewer.dataset.scene = id;
  zoom = saved?.zoom ?? 1;
  x = saved?.x ?? 0;
  y = saved?.y ?? 0;
  whole = saved?.whole ?? !!id;
  layout();
  update();
  if (slide && !document.hidden) schedule();
}
function stop() {
  slide = false;
  clearTimeout(timer);
  update();
  wake();
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => step(1), 12000);
}
function step(dir) {
  const items = photos[Number(index >= 19)],
    i = items.findIndex((p) => p.id === index);
  show(items[(i + dir + items.length) % items.length].id);
}
function back() {
  if (slide) {
    stop();
    return;
  }
  if (!index) return;
  const saved = origin;
  origin = null;
  if (saved) show(saved.index, saved);
  else show(0);
  if (resumeGallery) {
    resumeGallery = false;
    openGallery(true);
  }
}
function choose(id, fromGallery = false) {
  origin = view();
  resumeGallery = fromGallery;
  if (fromGallery) {
    scroll = $('silk').scrollLeft;
    gallery.close();
  }
  show(id);
}
function paintRow() {
  const silk = $('silk');
  silk.replaceChildren();
  $('mountains').setAttribute('aria-pressed', !group);
  $('beasts').setAttribute('aria-pressed', !!group);
  $('count').textContent = group
    ? t('Thần Thú Du Thiên', 'Celestial Guardians')
    : t('Thập Thất Thắng Cảnh · Dị Tượng', 'Seventeen Views · Celestial Vision');
  for (const work of photos[group]) {
    const b = document.createElement('button');
    b.className = 'tile';
    b.dataset.id = work.id;
    const img = new Image();
    img.loading = 'lazy';
    img.draggable = false;
    img.alt = '';
    img.src = '/sect/small/' + work.id + '.webp';
    const title = document.createElement('span'),
      place = document.createElement('small');
    title.textContent = work.title;
    place.textContent = work.place;
    b.append(img, title, place);
    b.onclick = () => choose(work.id, true);
    if (index === work.id) b.setAttribute('aria-current', 'true');
    silk.append(b);
  }
  silk.scrollLeft = 0;
}
function openGallery(restore = false) {
  if (!restore) group = Number(index >= 19);
  gallery.showModal();
  paintRow();
  if (restore) $('silk').scrollLeft = scroll;
  else $('silk').querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
$('browse').onclick = () => openGallery();
$('beasts').onclick = () => {
  group = 1;
  paintRow();
};
$('mountains').onclick = () => {
  group = 0;
  paintRow();
};
for (const [key, sign] of [
  ['left', -1],
  ['right', 1],
]) {
  $(key).onclick = () =>
    $('silk').scrollBy({
      left: sign * $('silk').clientWidth * 0.84,
      behavior: reduce() ? 'instant' : 'smooth',
    });
}
$('silk').addEventListener(
  'wheel',
  (ev) => {
    if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) {
      ev.preventDefault();
      $('silk').scrollLeft += ev.deltaY;
    }
  },
  { passive: false },
);
// Native touch scrolling; also support grabbing the silk strip with a mouse.
const strip = $('silk');
let grab;
strip.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button === 0) grab = { start: e.clientX, offset: strip.scrollLeft };
});
strip.addEventListener('pointermove', (e) => {
  if (!grab || e.buttons !== 1) return;
  const delta = grab.start - e.clientX;
  if (Math.abs(delta) > 5) {
    strip.setPointerCapture(e.pointerId);
    strip.style.scrollSnapType = 'none';
    strip.scrollLeft = grab.offset + delta;
  }
});
function release() {
  grab = null;
  strip.style.scrollSnapType = '';
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
$('panorama').onclick = () => {
  gallery.close();
  origin = null;
  resumeGallery = false;
  show(0);
};
$('tour').onclick = () => {
  slide = true;
  choose(photos[group][0].id, true);
};
$('pause').onclick = stop;
$('next').onclick = () => step(1);
$('prev').onclick = () => step(-1);
$('return').onclick = back;
$('in').onclick = () => magnify(zoom * 1.35);
$('out').onclick = () => magnify(zoom / 1.35);
$('fit').onclick = reset;
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = (e) => {
    const r = d.getBoundingClientRect();
    if (
      e.target === d &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      d.close();
  };
  d.onclose = () => {
    group = Number(index >= 19);
    wake();
  };
}
$('prefs').onclick = () => {
  $('result').textContent = '';
  $('options').showModal();
};
$('info').onclick = () => {
  $('notice').textContent = '';
  $('verse').showModal();
};
async function save(id, out) {
  $('save').disabled = $('restore').disabled = true;
  try {
    const r = await fetch('/api/gallery/home', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ home: id, account, rev, reset: out === 'result' }),
    });
    if (!r.ok) throw Error();
    const data = await r.json();
    rev = data.rev;
    pref = out === 'result' ? -1 : data.home;
    $(out).textContent = t('Đã lưu cho tài khoản này.', 'Saved for this account.');
  } catch {
    $(out).textContent = t('Chưa lưu được. Hãy tải lại trang.', 'Could not save. Reload this page.');
  }
  update();
}
$('save').onclick = () => save(index, 'notice');
$('restore').onclick = () => save(0, 'result');
$('fullscreen').hidden = !document.fullscreenEnabled;
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    $('options').close();
  } catch {
    $('result').textContent = t('Trình duyệt không hỗ trợ toàn màn hình.', 'Full screen is unavailable.');
  }
};
document.addEventListener('fullscreenchange', () => {
  $('fullscreen').textContent = document.fullscreenElement
    ? t('Thoát toàn màn hình', 'Exit full screen')
    : t('Toàn màn hình', 'Full screen');
});
$('sound').onchange = update;
function settings() {
  $('reduce').disabled = !motion || systemMotion.matches;
  $('reduce').checked = $('reduce').disabled || localStorage.getItem('reduced-' + account) === '1';
  $('shadow').checked = localStorage.getItem('shadow-' + account) !== '0';
  update();
}
for (const [field, key] of [
  ['reduce', 'reduced'],
  ['shadow', 'shadow'],
]) {
  $(field).onchange = () => {
    localStorage.setItem(key + '-' + account, $(field).checked ? '1' : '0');
    update();
  };
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else if (slide && !document.hidden) schedule();
  update();
});
systemMotion.addEventListener('change', settings);
window.onresize = layout;
for (const query of [portrait, phone])
  query.addEventListener('change', () => {
    if (!index) show(0);
  });
pic.onload = layout;
pic.onerror = () => say(t('Không tải được tranh.', 'Unable to load painting.'));
viewer.dataset.scene = index;
settings();
layout();
wake();
// Positions are relative to the painting, not the viewport, even while zoomed.
const places = [
  [
    [0.23, 0.81, 0.14, 0.095, 7],
    [0.78, 0.235, 0.155, 0.115, 2],
    [0.49, 0.61, 0.14, 0.09, 11],
    [0.79, 0.44, 0.055, 0.06, 1],
    [0.66, 0.33, 0.058, 0.061, 9],
    [0.89, 0.62, 0.085, 0.16, 16],
    [0.45, 0.245, 0.055, 0.066, 17],
    [0.19, 0.39, 0.048, 0.065, 3],
    [0.97, 0.26, 0.047, 0.09, 5],
    [0.255, 0.08, 0.069, 0.089, 10],
    [0.105, 0.27, 0.052, 0.072, 12],
  ],
  [
    [0.44, 0.91, 0.35, 0.1, 7],
    [0.54, 0.136, 0.269, 0.077, 2],
    [0.52, 0.58, 0.29, 0.095, 11],
    [0.69, 0.36, 0.136, 0.08, 16],
    [0.14, 0.068, 0.1, 0.05, 10],
    [0.22, 0.49, 0.09, 0.06, 12],
    [0.18, 0.335, 0.1, 0.063, 3],
    [0.84, 0.24, 0.1, 0.06, 5],
  ],
  [
    [0.54, 0.165, 0.23, 0.085, 2],
    [0.73, 0.415, 0.17, 0.1, 1],
    [0.65, 0.614, 0.2, 0.1, 11],
    [0.155, 0.521, 0.07, 0.09, 12],
    [0.55, 0.884, 0.44, 0.123, 7],
    [0.455, 0.348, 0.139, 0.095, 16],
    [0.14, 0.07, 0.073, 0.047, 10],
    [0.82, 0.229, 0.074, 0.05, 5],
  ],
];
function site(px, py) {
  if (index || slide) return;
  const r = plane.getBoundingClientRect(),
    u = (px - r.x) / r.width,
    v = (py - r.y) / r.height;
  return places[phone.matches ? 1 : portrait.matches ? 2 : 0].find(
    ([a, b, c, d]) => ((u - a) / c) ** 2 + ((v - b) / d) ** 2 <= 1,
  )?.[4];
}
const fingers = new Map();
let drag;
const span = () => {
  const [a, b] = [...fingers.values()];
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
};
stage.onpointerdown = (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  document.activeElement.blur();
  stage.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 1)
    drag = { sx: e.clientX, sy: e.clientY, x, y, swipe: zoom === 1 && whole && index };
  else {
    drag.pinch = true;
    drag.span = span();
    drag.zoom = zoom;
    drag.moved = true;
  }
};
stage.onpointermove = (e) => {
  const px = e.clientX,
    py = e.clientY;
  if (!fingers.has(e.pointerId)) {
    const id = site(px, py),
      hint = $('hover');
    hint.hidden = !id;
    if (id) {
      stage.style.cursor = 'pointer';
      hint.textContent = works[id].place;
      hint.style.left = clamp(px + 15, 5, innerWidth - hint.offsetWidth - 8) + 'px';
      hint.style.top = Math.max(5, py - 55) + 'px';
    } else stage.style.cursor = zoom > 1 ? 'grab' : 'default';
    return;
  }
  fingers.set(e.pointerId, { x: px, y: py });
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()];
    magnify((drag.zoom * span()) / drag.span, (a.x + b.x) / 2, (a.y + b.y) / 2);
  } else if (!drag.pinch) {
    const dx = px - drag.sx,
      dy = py - drag.sy;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved && !drag.swipe) {
      x = drag.x + dx;
      y = drag.y + dy;
      draw();
    }
  }
};
stage.onpointerleave = () => ($('hover').hidden = true);
stage.onpointercancel = () => {
  fingers.clear();
  drag = null;
};
stage.onpointerup = (e) => {
  if (!fingers.delete(e.pointerId) || fingers.size || !drag) return;
  const px = e.clientX,
    py = e.clientY,
    dx = px - drag.sx,
    dy = py - drag.sy;
  if (slide) {
    stop();
    return;
  }
  if (drag.moved) {
    if (!drag.pinch && drag.swipe && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
      step(dx > 0 ? -1 : 1);
    return;
  }
  const now = performance.now();
  if (tap && now - tap.when < 300 && Math.hypot(tap.x - px, tap.y - py) < 26) {
    clearTimeout(tap.timer);
    tap = null;
    magnify(zoom > 1 ? 1 : 2, px, py);
    return;
  }
  const id = site(px, py);
  tap = { when: now, x: px, y: py };
  if (id)
    tap.timer = setTimeout(() => {
      if (!dialog() && !index) choose(id);
    }, 300);
};
stage.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (slide) stop();
    magnify(zoom * Math.exp(-clamp(e.deltaY, -200, 200) * 0.0025), e.clientX, e.clientY);
  },
  { passive: false },
);
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (dialog()) {
    if (gallery.open && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const item = document.activeElement.closest('.tile');
      const next = e.key === 'ArrowRight' ? item?.nextElementSibling : item?.previousElementSibling;
      (next || item || $('silk').firstElementChild).focus();
    }
    return;
  }
  const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (e.key === 'Escape' && !$('zoom').hidden) {
    frameControls(false);
    return;
  }
  if (e.key === 'Escape' || (slide && e.key === ' ')) {
    e.preventDefault();
    back();
    return;
  }
  if (slide) stop();
  if (e.key.toLowerCase() === 'g') openGallery();
  if (e.key === '+' || e.key === '=') magnify(zoom * 1.35);
  if (e.key === '-') magnify(zoom / 1.35);
  if (e.key === '0') {
    whole = true;
    zoom = 1;
    x = y = 0;
    layout();
    update();
  }
  if (dir && zoom === 1 && index) step(dir);
  else if (e.key.startsWith('Arrow')) {
    e.preventDefault();
    x -= dir * 90;
    y += e.key === 'ArrowUp' ? 90 : e.key === 'ArrowDown' ? -90 : 0;
    draw();
  }
});
if (location.hash === '#collection') openGallery();
