import { editorMarkup, roster, drawRoster, replaceMember } from './circle.js?v=13.0.1';
import { tr, hours, weather, seasons, forms, sceneArt, currentSky, clamp } from './places.js?v=13.0.1';
import { render } from './winds.js?v=13.0.1';
import { atlasUrl, badges, items, personalDefaults, sprite } from './garden.js?v=13.0.1';

const presets = [
  [
    'Đào Nguyên|Peach Spring',
    1,
    4,
    1,
    [
      [1, 480, 743, 206],
      [1, 1180, 757, 182, true],
      [3, 653, 466, 70],
      [3, 1044, 563, 81],
      [5, 754, 821, 72],
      [5, 903, 821, 72],
    ],
  ],
  [
    'Trúc Lâm|Bamboo Grove',
    2,
    6,
    2,
    [
      [2, 535, 760, 144],
      [2, 1112, 751, 165, true],
      [2, 1174, 776, 134],
      [4, 1016, 566, 119],
      [3, 646, 452, 55],
    ],
  ],
  [
    'Hồng Diệp|Maple Dusk',
    3,
    7,
    3,
    [
      [7, 516, 741, 197],
      [7, 1202, 744, 201, true],
      [6, 1102, 792, 97],
      [4, 655, 447, 81],
      [5, 560, 835, 96],
    ],
  ],
  [
    'Tuyết Sơn|Snow Peaks',
    1,
    3,
    4,
    [
      [6, 553, 757, 143],
      [6, 1103, 761, 154, true],
      [8, 743, 833, 72],
      [8, 914, 833, 72, true],
    ],
  ],
  [
    'Vân Hải|Cloud Sea',
    2,
    2,
    2,
    [
      [0, 517, 131, 120],
      [0, 1245, 152, 145, true],
      [0, 295, 123, 83],
      [6, 1127, 743, 171],
      [2, 520, 787, 112],
    ],
  ],
  [
    'Liên Đăng|Lotus Lights',
    4,
    11,
    2,
    [
      [3, 644, 456, 79],
      [3, 1011, 562, 97],
      [3, 1102, 603, 62],
      [4, 953, 425, 73],
      [5, 750, 818, 86],
      [5, 913, 818, 86],
      [5, 567, 772, 88],
      [5, 1090, 772, 88],
    ],
  ],
];
const crests = [
  'Kim liên|Golden lotus',
  'Tử khí|Purple mist',
  'Tinh nguyệt|Moon',
  'Linh liên|Sacred lotus',
  'Thần mộc|Sacred tree',
  'Minh kính|Mirror',
  'Đạo sơn|Peak',
  'Vương miện|Crown',
  'Đế ấn|Seal',
];
const ambience = {
  cranes: 'Tiên hạc|Cranes',
  ferry: 'Đò ngang|Ferry',
  pilgrims: 'Khách bộ hành|Travelers',
  swords: 'Đệ tử ngự kiếm|Sword riders',
  nature: 'Âm thanh thiên nhiên|Nature sounds',
  music: 'Cổ cầm và tiêu|Zither and flute',
};
const fields = [
  ...Object.keys(personalDefaults),
  'guard',
  'retinue',
  'form',
  'hour',
  'climate',
  'season',
  'greetings',
  'nature',
  'music',
];
const clone = (val) => JSON.parse(JSON.stringify(val));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const tabs = ['Cảnh sắc|Scenery', 'Bài trí|Decor', 'Sinh khí|Life', 'Dấu ấn|Identity'];
const select = (key, label, values, first = 0) =>
  '<label class="studioLine">' +
  tr(label) +
  '<select data-field="' +
  key +
  '">' +
  values.map((v, i) => '<option value="' + (i + first) + '">' + tr(v) + '</option>').join('') +
  '</select></label>';
const toggle = (key, label) =>
  '<label class="studioLine">' + tr(label) + '<input type="checkbox" data-field="' + key + '"></label>';
const btn = (action, label, attr = '') =>
  '<button type="button" data-edit="' + action + '" ' + attr + '>' + tr(label) + '</button>';
const readSkin = (p) => Object.fromEntries(fields.map((k) => [k, p[k]]));

export function openStudio({ base, name, beasts, shared, calm, hourNow, seasonNow, save, finish }) {
  const dialog = document.getElementById('studio');
  const el = (id) => dialog.querySelector('#' + id);
  const all = (sel) => [...dialog.querySelectorAll(sel)];
  const on = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: on.signal });
  const initial = readSkin(base);
  let slot = 0,
    draft = clone(initial),
    selected = -1,
    tab = 0,
    dragging = null,
    busy = false,
    activePreset = presets.findIndex(
      ([, hour, climate, season, objects]) =>
        draft.hour === hour &&
        draft.climate === climate &&
        draft.season === season &&
        same(
          draft.ornaments,
          objects.map(([id, x, y, w, f = false]) => [id, x, y, w, f]),
        ),
    );
  const undo = [],
    redo = [];
  let writing = null,
    seq = 0,
    frame,
    last = 0,
    started = performance.now();
  dialog.innerHTML = `
    <div class="studioTop">
      <div><h2 id="studioHeading">${tr('Chốn Về|My haven')}</h2><small>${tr('Chỉ mình bạn nhìn thấy|Visible only to you')}</small></div>
      ${btn('cancel', 'Đóng|Close')}
    </div>
    <div class="studioBody">
      <section class="studioView">
        <div class="previewTitle"><img id="mySeal" alt=""><strong id="myTitle"></strong><span id="mySky"></span></div>
        <div id="modelMap">
          <img draggable="false" id="plate" alt="">
          <canvas id="modelFx" width="1170" height="659" aria-hidden="true"></canvas>
          <div id="handles"></div>
        </div>
        <div class="mapTools">
          ${btn('undo', 'Hoàn tác|Undo')}${btn('redo', 'Làm lại|Redo')}
          <span id="count"></span>
        </div>
        <p id="studioNote" role="status"></p>
      </section>
      <section class="studioControls">
        <div class="tabRow">${tabs.map((s, i) => btn('tab', s, 'data-tab="' + i + '"')).join('')}</div>
        <div class="studioScroll">
          <section data-panel="0">
            <div class="vistas">${presets.map(([label, h, cl], i) => btn('preset', '<span>' + tr(label) + '</span>', 'data-preset="' + i + '" style="background-image:linear-gradient(transparent 23%,#041321ef),url(' + sceneArt(0, h, cl) + '?v=13.0.1' + ')"')).join('')}</div>
            ${select('hour', 'Ánh sáng|Light', hours)}
            ${select('climate', 'Thời tiết|Weather', weather)}
            ${select('season', 'Mùa|Season', seasons)}
            <small>${tr('Chọn mẫu để đổi trời và cách bài trí. Bạn có thể chỉnh tiếp hoặc hoàn tác.|Presets change sky and decor. Adjust any detail or undo.')}</small>
          </section>
          <section data-panel="1" hidden>
            <div class="palette">${items.map(([label], i) => btn('add', '<canvas width="126" height="112"></canvas><span>' + tr(label) + '</span>', 'data-kind="' + i + '"')).join('')}</div>
            <div class="propEditor">
              <label class="studioLine">${tr('Đang chọn|Selected')}<select id="which"></select></label>
              <label class="studioLine">${tr('Kích thước|Size')}<input id="propSize" type="range" min="28" max="300" step="1"></label>
              <div class="propOps">${btn('flip', 'Lật|Flip')}${btn('raise', 'Lên trước|To front')}${btn('copy', 'Nhân đôi|Copy')}${btn('remove', 'Xóa|Delete')}</div>
            </div>
            ${btn('clear', 'Dọn vật trang trí|Clear ornaments')}
          </section>
          <section data-panel="2" hidden>
            ${editorMarkup()}
            ${select('guard', 'Thần thú|Guardian', ['Ẩn thần thú|Hide guardian', 'Theo tông môn|Follow sect', ...beasts], -2)}
            ${select('form', 'Hình thái|Form', forms)}
            ${Object.entries(ambience)
              .map(([k, v]) => toggle(k, v))
              .join('')}
            <small>${tr('Tiên hạc tránh mưa tuyết. Khi có giông, đò và đệ tử ngự kiếm cũng nghỉ. Âm thanh áp dụng sau khi lưu.|Cranes shelter in rain and snow. Ferries and sword riders rest in storms. Sound changes apply on save.')}</small>
          </section>
          <section data-panel="3" hidden>
            <label class="inscription">${tr('Tên tông môn của bạn|Private sect name')}<input type="text" maxlength="36" autocomplete="off" data-field="havenName"></label>
            <div class="crests">${badges.map((src, i) => btn('crest', '<img src="' + src + '" alt="' + tr(crests[i]) + '">', 'title="' + tr(crests[i]) + '" data-crest="' + i + '"')).join('')}</div>
            <label class="inscription">${tr('Lời nhắn khi về|Welcome note')}<textarea rows="2" maxlength="140" data-field="welcome" placeholder="${tr('Về rồi, cứ thong thả uống chén trà.|Welcome home. There’s time for tea.')}"></textarea></label>
            ${toggle('greetings', 'Hiện lời chào|Show greetings')}
            ${select('markers', 'Tên trên bản đồ|Map labels', ['Tên chính|Main sites', 'Tất cả|All', 'Chỉ điểm sáng|Pins only', 'Ẩn khi ngắm|On hover'])}
            <small>${tr('Để trống tên để dùng tên chung. Lời nhắn hiện khi bạn vào lại Tông Môn.|Clear the name to use the shared name. Your note appears on arrival.')}</small>
          </section>
        </div>
      </section>
    </div>
    <div class="studioBottom">${btn('reset', 'Về mặc định|Defaults')}<span id="modified"></span>${btn('apply', 'Lưu Chốn Về|Save haven', 'class="gold"')}</div>
  `;
  dialog.querySelector('[data-field="havenName"]').placeholder = name;
  const stage = el('modelMap'),
    handles = el('handles'),
    note = el('studioNote');
  // Reuse the same scene when users undo unrelated edits.
  let pendingPlate;
  const action = (key) => dialog.querySelector('[data-edit="' + key + '"]');
  const field = (key) => dialog.querySelector('[data-field="' + key + '"]');
  const atlas = new Image();
  let ready = false;
  atlas.onload = () => {
    ready = true;
    all('[data-kind] canvas').forEach((canvas, i) => sprite(canvas.getContext('2d'), atlas, i, 63, 56, 108));
    all('[data-kind]').forEach((b) => (b.disabled = draft.ornaments.length >= 24));
  };
  atlas.onerror = () => {
    note.textContent = tr(
      'Chưa tải được vật trang trí. Hãy mở lại Chốn Về.|Could not load ornaments. Reopen the editor.',
    );
  };
  atlas.src = atlasUrl;
  const state = {
    isPreview: true,
    scene: 0,
    k: 1,
    x: 0,
    y: 0,
    zoom: 1,
    guardTop: 84,
    hidden: true,
    calm,
    u: 0,
    fx: '',
  };
  const canvas = el('modelFx');
  if (base.light) {
    canvas.width = 836;
    canvas.height = 470;
  }
  const tick = (ms) => {
    if (!dialog.open) return;
    frame = requestAnimationFrame(tick);
    if (ms - last < (calm ? 260 : base.light ? 75 : 40)) return;
    last = ms;
    render(canvas, state, (ms - started) / 1000);
  };
  function checkpoint() {
    const prev = { draft: clone(draft), selected, activePreset };
    undo.push(prev);
    if (undo.length > 50) undo.shift();
    redo.length = 0;
    writing = null;
  }
  function undoOrRedo(src, dst) {
    if (!src.length) return;
    dst.push({ draft, selected, activePreset });
    ({ draft, selected, activePreset } = src.pop());
    writing = null;
  }
  function status() {
    const dirty = !same(draft, initial);
    el('modified').textContent = dirty ? tr('Chưa lưu|Unsaved') : '';
    action('apply').disabled = busy || !dirty;
    action('undo').disabled = !undo.length;
    action('redo').disabled = !redo.length;
    el('myTitle').textContent = draft.havenName.trim() || name;
    if (el('mySeal').getAttribute('src') !== badges[draft.badge]) el('mySeal').src = badges[draft.badge];
    el('count').textContent = draft.ornaments.length + ' / 24 ' + tr('vật trang trí|ornaments');
  }
  function syncScene() {
    const p = { ...base, ...draft, season: draft.season || seasonNow() };
    const sky = currentSky(p.hour || hourNow(), p.season, p.climate, Date.now());
    Object.assign(state, sky, {
      prefs: p,
      retinue: p.guard === -1 ? shared.retinue || [] : p.retinue,
      species: p.guard === -1 ? (shared.species ?? 0) : p.guard,
      form: p.guard === -1 ? (shared.form ?? 1) : p.form,
    });
    el('mySky').textContent = tr(hours[sky.hour]) + ' · ' + tr(weather[sky.climate]);
    const url = sceneArt(0, sky.hour, sky.climate) + '?v=13.0.1';
    if (pendingPlate === url) return;
    pendingPlate = url;
    if (el('plate').getAttribute('src') !== url) {
      const n = ++seq;
      const image = new Image();
      image.src = url;
      image
        .decode()
        .then(() => {
          if (n === seq && dialog.open) el('plate').src = url;
        })
        .catch(() => {
          if (n === seq) pendingPlate = null;
          if (n === seq && dialog.open)
            note.textContent = tr('Chưa tải được tranh xem trước.|Preview image unavailable.');
        });
    } else seq++;
  }
  function placeHandle(b, o) {
    b.style.left = (100 * o[1]) / 1672 + '%';
    b.style.top = (100 * o[2]) / 941 + '%';
    b.style.width = (100 * o[3]) / 1672 + '%';
    b.style.height = (100 * o[3]) / 941 + '%';
  }
  function handlesUI() {
    const list = draft.ornaments;
    const o = list[selected];
    el('which').replaceChildren(...list.map(([id], i) => new Option(i + 1 + ' · ' + tr(items[id][0]), i)));
    el('which').disabled = !list.length;
    el('which').selectedIndex = selected;
    el('propSize').disabled = !o;
    el('propSize').value = o?.[3] ?? 28;
    for (const k of ['flip', 'raise', 'copy', 'remove']) action(k).disabled = !o;
    action('raise').disabled = !o || selected === list.length - 1;
    action('copy').disabled = !o || list.length >= 24;
    action('clear').disabled = !list.length;
    all('[data-kind]').forEach((b) => (b.disabled = list.length >= 24 || !ready));
    handles.hidden = tab !== 1;
    handles.replaceChildren();
    list.forEach((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.index = i;
      b.setAttribute('aria-label', tr(items[v[0]][0]) + ' ' + (i + 1));
      b.setAttribute('aria-pressed', String(i === selected));
      placeHandle(b, v);
      handles.append(b);
    });
  }
  const getTeam = () =>
    draft.guard === -1
      ? roster(shared.species ?? 0, shared.form ?? 1, shared.retinue)
      : roster(draft.guard, draft.form, draft.retinue);
  function editTeam(next, index) {
    if (!same(next, getTeam()) || draft.guard < 0) {
      checkpoint();
      [[draft.guard, draft.form], ...draft.retinue] = next;
    }
    slot = index;
    sync();
  }
  function sync() {
    all('[data-field]').forEach((control) => {
      const v = draft[control.dataset.field];
      if (control.type === 'checkbox') control.checked = v;
      else control.value = v;
    });
    const party = getTeam();
    if (slot >= party.length || draft.guard < 0) slot = 0;
    drawRoster(dialog, beasts, party, slot, editTeam);
    if (slot > 0) {
      field('guard').value = party[slot][0];
      field('form').value = party[slot][1];
    }
    field('form').disabled = draft.guard < 0;
    all('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.tab === tab)));
    all('[data-panel]').forEach((b) => (b.hidden = +b.dataset.panel !== tab));
    all('[data-preset]').forEach((b) =>
      b.setAttribute('aria-pressed', String(+b.dataset.preset === activePreset)),
    );
    all('[data-crest]').forEach((b) =>
      b.setAttribute('aria-pressed', String(+b.dataset.crest === draft.badge)),
    );
    note.textContent =
      tab === 1
        ? tr(
            'Chọn vật rồi kéo trên tranh. Bạn cũng có thể chạm vào chỗ muốn đặt hoặc dùng phím mũi tên.|Drag a piece, tap a new spot, or use the arrow keys.',
          )
        : tab === 3 && draft.greetings
          ? draft.welcome
          : '';
    syncScene();
    handlesUI();
    status();
  }
  function moved() {
    activePreset = -1;
    all('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }
  function position(o, x, y) {
    const r = o[3] / 2;
    o[1] = Math.round(clamp(x, r, 1672 - r));
    o[2] = Math.round(clamp(y, r, 941 - r));
  }
  function add(o) {
    const n = draft.ornaments.filter((v) => v[0] === o[0]).length;
    if (n) {
      const [x, y] = o.slice(1, 3);
      let attempt = 1;
      while (attempt <= 24 && draft.ornaments.some((v) => Math.hypot(v[1] - o[1], v[2] - o[2]) < 24)) {
        position(
          o,
          x + (x > 836 ? -1 : 1) * (1 + ((attempt - 1) % 6)) * 43,
          y + (y > 470 ? -1 : 1) * Math.floor((attempt - 1) / 6) * 43,
        );
        attempt++;
      }
    }
    selected = draft.ornaments.push(o) - 1;
  }
  function setText(e) {
    if (!e.target.matches('textarea,input[type=text]')) return;
    if (writing !== e.target) {
      checkpoint();
      writing = e.target;
    }
    draft[e.target.dataset.field] = e.target.value;
    note.textContent = draft.greetings ? draft.welcome : '';
    status();
  }
  listen(dialog, 'input', (e) => {
    if (e.target === el('propSize')) {
      if (writing !== e.target) {
        checkpoint();
        writing = e.target;
      }
      const o = draft.ornaments[selected];
      o[3] = +e.target.value;
      position(o, o[1], o[2]);
      moved();
      placeHandle(handles.children[selected], o);
      status();
    } else setText(e);
  });
  listen(dialog, 'change', (e) => {
    writing = null;
    const key = e.target.dataset.field;
    if (e.target === el('which')) selected = +e.target.value;
    else if (key && !e.target.matches('textarea,input[type=text]')) {
      if (key === 'guard' || key === 'form') {
        const i = +field('guard').value;
        if (i >= 0) return editTeam(replaceMember(getTeam(), slot, i, +field('form').value), slot);
        slot = 0;
      }
      checkpoint();
      if (key === 'guard') draft.retinue = [];
      draft[key] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value;
      if (['hour', 'season', 'climate'].includes(key)) moved();
    } else return;
    sync();
  });
  function point(e) {
    const r = stage.getBoundingClientRect();
    return [((e.clientX - r.left) * 1672) / r.width, ((e.clientY - r.top) * 941) / r.height];
  }
  listen(handles, 'pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || busy) return;
    const i = e.target.dataset.index;
    if (i === undefined && selected < 0) return;
    e.preventDefault();
    handles.setPointerCapture(e.pointerId);
    if (i !== undefined) selected = +i;
    const o = draft.ornaments[selected],
      [x, y] = point(e);
    dragging = {
      id: e.pointerId,
      x: i === undefined ? 0 : o[1] - x,
      y: i === undefined ? 0 : o[2] - y,
      begun: false,
    };
    handlesUI();
    if (i === undefined) drag(e);
  });
  function drag(e) {
    if (!dragging || e.pointerId !== dragging.id) return;
    if (!dragging.begun) {
      checkpoint();
      moved();
      dragging.begun = true;
    }
    const [x, y] = point(e),
      o = draft.ornaments[selected];
    position(o, x + dragging.x, y + dragging.y);
    placeHandle(handles.children[selected], o);
    status();
  }
  listen(handles, 'pointermove', drag);
  for (const key of ['pointerup', 'pointercancel', 'lostpointercapture'])
    listen(handles, key, (e) => {
      if (dragging?.id === e.pointerId) dragging = null;
    });
  listen(handles, 'keydown', (e) => {
    const i = e.target.dataset.index;
    if (i === undefined) return;
    const v = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!v && !['Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    selected = +i;
    if (v) {
      checkpoint();
      moved();
      const o = draft.ornaments[selected],
        step = e.shiftKey ? 15 : 3;
      position(o, o[1] + v[0] * step, o[2] + v[1] * step);
    }
    sync();
    handles.children[selected].focus({ preventScroll: true });
  });
  function dismiss() {
    if (!busy && (same(initial, draft) || confirm(tr('Bỏ các thay đổi chưa lưu?|Discard unsaved changes?'))))
      dialog.close();
  }
  listen(dialog, 'click', async (e) => {
    const b = e.target.closest('[data-edit]');
    if (!b || busy) return;
    const k = b.dataset.edit,
      list = draft.ornaments,
      o = list[selected];
    if (k === 'cancel') return dismiss();
    if (k === 'apply') {
      const patch = Object.fromEntries(
        fields.filter((key) => !same(initial[key], draft[key])).map((key) => [key, draft[key]]),
      );
      if ('retinue' in patch || 'guard' in patch) {
        patch.guard = draft.guard;
        patch.form = draft.form;
        patch.retinue = draft.retinue;
      }
      if (!Object.keys(patch).length) return;
      busy = true;
      dialog.inert = true;
      action('apply').disabled = true;
      try {
        await save(patch);
      } finally {
        dialog.inert = false;
        dialog.close();
      }
      return;
    }
    if (k === 'tab') {
      tab = +b.dataset.tab;
      dialog.querySelector('.studioScroll').scrollTop = 0;
    } else if (k === 'undo') undoOrRedo(undo, redo);
    else if (k === 'redo') undoOrRedo(redo, undo);
    else {
      if (
        k === 'reset' &&
        !confirm(
          tr(
            'Đặt lại Chốn Về gồm cảnh sắc, bài trí, thần thú riêng, âm thanh và dấu ấn? Bạn vẫn có thể hoàn tác trước khi lưu.|Reset the scenery, decor, personal guardian, audio and identity? You can undo before saving.',
          ),
        )
      )
        return;
      checkpoint();
      if (k !== 'crest') moved();
      switch (k) {
        case 'preset': {
          activePreset = +b.dataset.preset;
          const [, hour, climate, season, objects] = presets[activePreset];
          Object.assign(draft, {
            hour,
            climate,
            season,
            ornaments: objects.map(([id, x, y, w, f = false]) => [id, x, y, w, f]),
          });
          selected = objects.length - 1;
          break;
        }
        case 'add': {
          const id = +b.dataset.kind;
          add([id, ...items[id].slice(5), false]);
          break;
        }
        case 'clear':
          draft.ornaments = [];
          selected = -1;
          break;
        case 'remove':
          list.splice(selected, 1);
          selected = Math.min(list.length - 1, selected);
          break;
        case 'raise':
          list.splice(selected, 1);
          selected = list.push(o) - 1;
          break;
        case 'copy':
          add(o.slice());
          break;
        case 'flip':
          o[4] = !o[4];
          break;
        case 'crest':
          draft.badge = +b.dataset.crest;
          break;
        case 'reset':
          draft = {
            ...clone(personalDefaults),
            hour: 0,
            season: 0,
            climate: 12,
            guard: -1,
            retinue: [],
            form: 1,
            greetings: true,
            nature: false,
            music: false,
          };
          selected = -1;
          break;
      }
    }
    sync();
  });
  listen(dialog, 'cancel', (e) => {
    e.preventDefault();
    dismiss();
  });
  listen(dialog, 'close', () => {
    ++seq;
    cancelAnimationFrame(frame);
    on.abort();
    atlas.onload = atlas.onerror = null;
    dialog.replaceChildren();
    finish();
  });
  dialog.showModal();
  sync();
  frame = requestAnimationFrame(tick);
}
