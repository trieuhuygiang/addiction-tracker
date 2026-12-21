import { tr, en } from '/js/language.js';
import { bindKilnSearch } from '../js/kiln-search.js';
import { createScene, climates } from './scene.js?v=7.3.4';
import { createSound } from './sound.js';
const $ = (s) => document.querySelector(s),
  root = $('#realm'),
  sheet = $('#sheet'),
  content = $('#content'),
  toast = $('#toast');
const data = JSON.parse($('#atlas').textContent);
const {
  sites,
  ranks,
  kilns,
  frames,
  levels,
  marks,
  offices,
  forms,
  beasts,
  seeds,
  relics,
  vistas,
  omens,
  thresholds,
} = data;
const designs = { ...frames, ...kilns };
let me,
  w,
  stamp,
  base,
  busy = false,
  view = null,
  personal = false,
  selected = 0,
  preview = 0,
  hide,
  quote = 0,
  goTimer,
  seq = 0,
  look = -1,
  sky = -1;
const audio = createSound();
const time = () => base + performance.now() - stamp;
const scene = createScene(
  $('#land'),
  data,
  audio,
  time,
  go,
  showBeast,
  () => ($('#omen').hidden = true),
);
const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const art = (x) => '/sect/art/' + x + '.webp';
const beast = (i, f) => art('beast' + i + '-' + f);
const img = (src, alt = '') => `<img src="${src}" alt="${esc(alt)}" loading="lazy">`;
const tag = (label, attr, cls = '', off = false) =>
  `<button ${attr} class="${cls}" ${off ? 'disabled' : ''}>${label}</button>`;
const cmd = (act, label, i = '', cls = '', off = false) =>
  tag(label, `data-do="${act}" data-index="${i}"`, cls, off);
const action = (act, label, i = '', cls = '') =>
  tag(label, `data-action="${act}" data-index="${i}"`, cls);
const dest = (i, label = sites[i]) => tag(label, 'data-go="' + i + '"');
const rankLabel = (r) =>
  `<span class="rank-label" title="${esc(r.sigil)}"><img src="${esc(r.crest)}" class="crest" alt="" loading="lazy"><span>${esc(r.title)}</span></span>`;
const row = (l, r) => `<div class="row"><span>${l}</span><b>${r}</b></div>`;
const p = (x) => `<p>${x}</p>`,
  h = (x) => `<h3>${x}</h3>`,
  actions = (...x) => `<div class="actions">${x.join('')}</div>`;
const link = (url, title) => `<a href="${url}">${title}</a>`;
const grid = (items, fn, extra = '') => `<div class="grid ${extra}">${items.map(fn).join('')}</div>`;
const bar = (n, max) =>
  `<span class="gauge"><i style="width:${100 * Math.min(1, n / max)}%"></i></span>`;
const hero = (url, seal = '', land = null) =>
  `<div class="hero${land === null ? '' : ' scenic'}" ${land === null ? '' : 'style="--art:url(' + art('land' + land) + ')"'}>${img(url)}${seal ? '<span class="seal">' + seal + '</span>' : ''}</div>`;
const when = (t) => '<time data-due="' + t + '"></time>';
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const daysLabel = (n) => (en ? n + (n === 1 ? ' day' : ' days') : n + tr(' ngày'));
const herbsLabel = (n) => (en ? n + (n === 1 ? ' herb' : ' herbs') : n + tr(' linh dược'));
const num = (x) => Number(x).toLocaleString(en ? 'en-US' : 'vi-VN');
const done = (key) => me.completed.includes(key);
function say(message) {
  if (!message) return;
  clearTimeout(hide);
  (sheet.open ? sheet : root).append(toast);
  toast.textContent = message;
  toast.hidden = false;
  hide = setTimeout(() => (toast.hidden = true), 3400);
}
function cycle() {
  for (const el of document.querySelectorAll('[data-due]')) {
    const left = Math.max(0, Math.ceil((Number(el.dataset.due) - time()) / 1000));
    el.textContent = left
      ? Math.floor(left / 60) + tr(' phút ') + (left % 60) + tr(' giây')
      : tr('Đã đủ thời gian');
    const btn = el.closest('.row')?.querySelector('button');
    if (btn) btn.disabled = !!left;
  }
  const timer = $('#duration');
  if (timer && me?.clock) {
    const sec = Math.max(0, Math.floor((time() - Date.parse(me.clock)) / 1000));
    timer.textContent =
      daysLabel(Math.floor(sec / 86400)) +
      ' · ' +
      [(sec / 3600) % 24, (sec / 60) % 60, sec % 60]
        .map((n) => String(Math.floor(n)).padStart(2, '0'))
        .join(' : ');
  }
}
setInterval(cycle, 500);
async function request(url, body) {
  const response = await fetch(
    url,
    body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : {},
  );
  if (response.redirected || response.status === 401) {
    location.assign('/login');
    throw Error(tr('Hãy đăng nhập lại.'));
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result)
    throw Object.assign(Error(result?.error || tr('Không thể đồng bộ. Hãy thử lại.')), {
      status: response.status,
    });
  return result;
}
function scout(n) {
  $('#scout').hidden = !n;
  $('#hud').hidden = !!n;
  if (n) $('#scout span').textContent = tr('Xem trước · ') + levels[n - 1];
  scene.scout(n);
}
function present(e) {
  if (!$('#scout').hidden) scout(0);
  const pet = e.kind !== 'rank' && e.id !== undefined;
  const festival = e.kind === 'festival',
    rank = e.kind === 'rank';
  if (sheet.open) {
    sheet.close();
    scene.restore();
  }
  clearTimeout(goTimer);
  $('#omen small').textContent = rank
    ? omens[thresholds[e.id]]
    : pet
      ? (e.kind === 'evolve'
          ? tr('Tiến hóa')
          : e.kind === 'skill'
            ? tr('Thần thông')
            : tr('Triệu hồi')) +
        ' · ' +
        beasts[e.id].skill
      : festival
        ? tr('Mười đạo hữu · Ba mươi ngày')
        : tr('Linh lực hội tụ');
  if (rank) $('#omen strong').innerHTML = rankLabel(ranks[e.id]);
  else
    $('#omen strong').textContent = pet
      ? beasts[e.id].name
      : festival
        ? tr('Tử Khí Đông Lai')
        : tr('Hộ Sơn Đại Trận · Tầng ') + w.ward;
  $('#omen').hidden = false;
  scene.celebrate(e);
  audio.chime();
}
async function send(act = 'visit', args = {}, quiet = false) {
  if (busy) {
    if (!quiet) say(tr('Đang đồng bộ, hãy thử lại sau giây lát.'));
    return;
  }
  busy = true;
  let retry = false;
  try {
    const old = w,
      prev = me,
      reply = await request('/api/tong-mon', {
        act,
        account: data.account,
        version: me?.version,
        worldVersion: w?.version,
        ...args,
      });
    if (reply.me.account !== data.account) {
      location.reload();
      return;
    }
    me = reply.me;
    w = reply.world;
    stamp = performance.now();
    base = reply.now;
    $('#loading').hidden = true;
    $('#hud').hidden = !$('#scout').hidden;
    $('#degree').textContent = tr('Cấp ') + w.level + ' · ' + levels[w.level - 1];
    $('#progress').style.width =
      (w.level === 10
        ? 100
        : (100 * (w.xp - marks[w.level - 1])) / (marks[w.level] - marks[w.level - 1])) + '%';
    $('#title').textContent = w.name;
    $('#stock').innerHTML = [
      [tr('Linh thạch'), me.stones],
      [tr('Linh khí'), me.qi],
      [tr('Công đức'), me.merit],
    ]
      .map(([l, v]) => '<span>' + l + '<b>' + num(v) + '</b></span>')
      .join('');
    audio.prefs(me);
    scene.set(w, me);
    const changed =
      old?.version !== w.version ||
      prev?.version !== me.version ||
      prev?.kiln !== me.kiln ||
      prev?.face !== me.face ||
      prev?.role !== me.role ||
      prev?.listed !== me.listed ||
      prev?.rights.call !== me.rights.call;
    if (
      sheet.open &&
      (!quiet || (changed && !sheet.querySelector('form :focus, #sect-kiln-search:focus') && view !== 1))
    )
      render(true);
    else if (quiet && sheet.open && view === 16) updateBoard();
    if (act === 'evolve' || act === 'evolveGuard') choose(selected);
    const event =
      reply.event || (old && w.summon !== old.summon ? { kind: 'summon', id: w.keeper } : null);
    if (event && (!sheet.open || !quiet || event.kind === 'rank')) present(event);
    if (w.festival > time() && w.festival !== old?.festival && !event && !sheet.open)
      present({ kind: 'festival' });
    if (!event) say(reply.notice || reply.rewards.slice(0, 3).join('   ·   '));
  } catch (e) {
    if (!w)
      $('#loading').innerHTML =
        tr('Chưa mở được sơn môn. ') +
        link('/tong-mon', tr('Thử lại')) +
        ' ' +
        link('/dashboard', tr('Đạo tràng'));
    if (!quiet || !w) say(e.message);
    retry = e.status === 409;
  } finally {
    busy = false;
    if (retry) send('visit', {}, false);
  }
}
function choose(i) {
  selected = i;
  preview = (personal ? me.pets : w.stable)[i]?.form ?? 0;
}
function showBeast() {
  go(5, true);
}
function go(page, direct = false) {
  if (!me) return;
  clearTimeout(goTimer);
  toast.hidden = true;
  if (sheet.open) {
    sheet.close();
    scene.restore();
  }
  scene.skip();
  view = page;
  if (page === 5) {
    personal = false;
    choose(w.keeper);
  }
  if (page === 15) {
    personal = true;
    choose(me.pet);
  }
  if (typeof page === 'number' && !direct) scene.focus(page);
  goTimer = setTimeout(
    () => {
      goTimer = null;
      view = page;
      render();
      sheet.showModal();
      sheet.scrollTop = 0;
    },
    typeof page === 'number' && !direct && !scene.light ? 570 : 0,
  );
}
sheet.addEventListener('close', () => {
  if (!sheet.open) {
    if (!goTimer) scene.restore();
    toast.hidden = true;
  }
});
sheet.addEventListener('click', (e) => {
  if (e.target === sheet && !inside(sheet.getBoundingClientRect(), e)) sheet.close();
});
function inside(r, e) {
  return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
}
function gate() {
  const next = marks[w.level];
  return (
    hero(art('site0'), tr('Cấp ') + w.level, scene.land) +
    h(esc(w.name)) +
    p(esc(w.news === 'Cùng tu một đạo, cùng dựng sơn môn.' ? tr(w.news) : w.news)) +
    row(levels[w.level - 1], num(w.xp) + ' / ' + (next ? num(next) : tr('Viên mãn'))) +
    bar(w.xp, next || w.xp) +
    p(
      tr(
        'Mỗi phần thưởng tu luyện góp 2 điểm. Góp 1 linh thạch được 1 điểm. Xây điện và nuôi thần thú cũng giúp sơn môn lớn mạnh.',
      ),
    ) +
    actions(dest(12, tr('Góp linh thạch')), dest(1, tr('Vào đại điện'))) +
    h(tr('Mười bậc tiên môn')) +
    levels
      .map((l, i) =>
        row(
          i + 1 + '. ' + l + ' · ' + num(marks[i]),
          i === w.level - 1 ? tr('Đương thời') : action('scout', tr('Xem cảnh'), i + 1),
        ),
      )
      .join('') +
    festival()
  );
}
function festival() {
  return (
    h(tr('Tử Khí Đông Lai')) +
    p(
      tr(
        'Khi 10 thành viên cùng có 30 ngày Thanh tịnh liên tiếp, tông môn nhận 300 điểm, thần thú hộ sơn tiến hóa một bậc nếu còn có thể và tử khí bao phủ núi trong 24 giờ.',
      ),
    ) +
    (w.festival
      ? actions(action('festival', tr('Xem lại dị tượng'))) +
        (w.festival > time() ? when(w.festival) : '')
      : '')
  );
}
function palace() {
  return (
    row(esc(me.name), offices[me.role]) +
    p(
      esc(w.news === 'Cùng tu một đạo, cùng dựng sơn môn.' ? tr(w.news) : w.news) ||
        tr('Chưa có cáo thị.'),
    ) +
    (me.rights.manage
      ? `<form id="edit"><label>${tr('Tên tông môn')}<input required maxlength="42" name="name" value="${esc(w.name)}"></label><label>${tr('Cáo thị')}<textarea name="news" maxlength="280" rows="3">${esc(w.news)}</textarea></label><button class="main">${tr('Ban cáo thị')}</button></form>`
      : '') +
    (me.rights.admin
      ? h(tr('Bổ nhiệm')) +
        p(
          tr(
            'Tông Chủ và Phó Tông Chủ có thể xây dựng, đổi tên và ban cáo thị. Tông Chủ luôn có quyền triệu hồi. Chỉ quản trị viên được bổ nhiệm.',
          ),
        ) +
        '<div id="members">' +
        tr('Đang đọc danh sách…') +
        '</div>' +
        link('/admin', tr('Quản trị tài khoản'))
      : p(tr('Quản trị viên phụ trách bổ nhiệm và cấp quyền hộ sơn.')))
  );
}
async function extra(node, url, fn) {
  const cur = seq;
  try {
    const list = await request('/api/tong-mon/' + url);
    if (cur === seq && $(node)) $(node).innerHTML = fn(list);
  } catch (e) {
    if (cur === seq && $(node)) $(node).textContent = e.message;
  }
}
function officesList(list) {
  return list
    .map(
      (m) =>
        `<details><summary>${esc(m.name)} · ${offices[m.office]}</summary><form class="office" data-uid="${m.id}"><select aria-label="${tr('Chức vị')}" name="role">${offices.map((role, i) => '<option value="' + i + '" ' + (i === m.office ? 'selected' : '') + '>' + role + '</option>').join('')}</select><label><input type="checkbox" name="guardian" ${m.guardian ? 'checked' : ''}> ${tr('Được triệu hồi và tiến hóa thần thú chung')}</label><button>${tr('Bổ nhiệm')}</button></form></details>`,
    )
    .join('');
}
function cultivation(ritual = false) {
  const r = ranks[me.rank],
    next = ranks[me.rank + 1];
  return (
    hero('/art/' + r.art + '.webp') +
    h(rankLabel(r)) +
    p(r.subtitle) +
    (me.clock ? '<time id="duration"></time>' : p(tr('Hãy khởi động bộ đếm trong Đạo tràng.'))) +
    (next
      ? row(rankLabel(next), next.days + tr(' ngày')) +
        bar(me.clock ? (time() - Date.parse(me.clock)) / 86400000 : 0, next.days)
      : p(tr('Viên mãn Tiên Đế.'))) +
    (ritual
      ? h(omens[thresholds[me.rank]]) +
        cmd('ritual', tr('Cử hành nghi thức'), 0, 'main', !me.rank) +
        p(
          tr(
            'Đạt mốc thời gian sẽ tự đột phá. Mỗi tầng chỉ nhận rương một lần theo thời gian thực trên máy chủ. Chỉnh đồng hồ chỉ thay đổi mốc hiển thị.',
          ),
        )
      : actions(dest(14), link('/canh-gioi', tr('29 cảnh giới')))) +
    link('/dashboard', tr('Về Đạo tràng'))
  );
}
function companions() {
  const active = personal ? me.pet : w.keeper,
    list = personal ? me.pets : w.stable;
  const i = selected,
    b = beasts[i],
    pet = list[i],
    lvl = pet ? [0, 3, 11][pet.form] + pet.food + 1 : 0,
    max = pet ? [3, 8, 15][pet.form] : 3;
  const own = personal || me.rights.call;
  const skill = (i === active && !personal ? tr('Thi triển ') : tr('Xem ')) + b.skill;
  return (
    actions(
      action('mode', tr('Thần thú hộ sơn'), 0, personal ? '' : 'selected'),
      action('mode', tr('Linh thú riêng'), 1, personal ? 'selected' : ''),
    ) +
    hero(beast(i, preview), forms[preview], personal ? [0, 1, 3][me.vista] : scene.land) +
    actions(...forms.map((s, f) => action('preview', s, f, f === preview ? 'selected' : ''))) +
    h(b.name + (active === i ? ' · ' + (personal ? tr('Tại động phủ') : tr('Đang hộ sơn')) : '')) +
    row(
      b.race + tr(' · Hành ') + b.element,
      pet ? forms[pet.form] + tr(' · Cấp ') + lvl : tr('Chưa mở khóa'),
    ) +
    (pet
      ? row(
          tr('Trưởng thành ') + pet.food + ' / ' + max,
          tr('Linh lực ') + num(lvl * 100 + pet.form * 500),
        ) + bar(pet.food, max)
      : '') +
    p(b.lore) +
    actions(
      action('skill', skill, i),
      pet
        ? own
          ? cmd(
              personal ? 'pet' : 'call',
              personal ? tr('Đưa về động phủ') : active === i ? tr('Triệu hồi') : tr('Đổi thần thú'),
              i,
              'main',
            )
          : ''
        : personal || (own && me.rights.manage)
          ? cmd(
              personal ? 'tame' : 'unlock',
              tr('Mở khóa · ') + b.price + tr(' thạch ') + (personal ? '' : tr('từ kho')),
              i,
              'main',
            )
          : '',
    ) +
    (pet
      ? actions(
          cmd(personal ? 'feed' : 'feedGuard', tr('Nuôi · 1 linh dược'), i, '', pet.food >= max),
          own && pet.form < 2
            ? cmd(
                personal ? 'evolve' : 'evolveGuard',
                tr('Tiến hóa · ') + 20 * (1 + pet.form) + tr(' khí'),
                i,
                '',
                pet.food < max,
              )
            : '',
        ) + p(tr('Túi riêng còn ') + me.herbs + tr(' linh dược và ') + me.qi + tr(' linh khí.'))
      : '') +
    (!own
      ? p(
          tr(
            'Mọi thành viên có thể nuôi thú đã mở. Tông Chủ hoặc người được ủy quyền có thể đổi thần thú chung.',
          ),
        )
      : '') +
    h(tr('Linh thú phổ')) +
    grid(beasts, (v, j) =>
      action(
        'petView',
        img(beast(j, list[j]?.form ?? 0)) + v.name + (list[j] ? '' : ' · ' + v.price),
        j,
        j === i ? 'selected' : '',
      ),
    ) +
    actions(dest(6), dest(15))
  );
}
function garden() {
  return (
    hero(art('site6'), tr('Linh điền'), 0) +
    row(tr('Trong túi'), herbsLabel(me.herbs)) +
    p(
      tr(
        'Chọn hạt để mua và gieo ngay. Mỗi linh dược thu được kèm 5 linh khí. Cứ 2 lần nâng cấp vườn, mỗi luống cho thêm 1 linh dược.',
      ),
    ) +
    seeds
      .map(([name, cost, duration, yieldCount]) =>
        row(
          name + ' · ' + cost + tr(' thạch'),
          duration / 60 +
            tr(' phút · ') +
            (yieldCount + Math.floor((w.buildings[6] - 1) / 2)) +
            tr(' dược'),
        ),
      )
      .join('') +
    me.plants
      .map(
        (v, i) =>
          h(tr('Luống ') + (i + 1) + (v ? ' · ' + seeds[v.seed][0] : '')) +
          (v
            ? row(when(v.ready), cmd('harvest', tr('Thu hoạch'), i, 'main', v.ready > time()))
            : actions(...seeds.map(([name], j) => action('plant', name, i * 3 + j)))),
      )
      .join('') +
    actions(dest(5), dest(7))
  );
}
function forge() {
  return (
    hero(art('site7')) +
    p(
      tr('Mỗi cấp pháp bảo tăng 1 linh thạch thưởng nhật khóa. Luyện mỗi lần dùng 1 linh dược, còn ') +
        me.herbs +
        tr(' trong túi.'),
    ) +
    relics
      .map((r, i) =>
        row(
          r + ' · ' + (me.relic[i] ? tr('Cấp ') + me.relic[i] : tr('Chưa có')),
          i === 3 && !me.relic[i]
            ? tr('Mốc 100 ngày')
            : me.relic[i] === 10
              ? tr('Viên mãn')
              : cmd(
                  'forge',
                  (me.relic[i] ? tr('Nâng') : tr('Luyện')) +
                    ' · ' +
                    (me.relic[i] + 1) * 20 +
                    tr(' thạch'),
                  i,
                ),
        ),
      )
      .join('') +
    dest(6)
  );
}
const verses = [
  tr('Mây qua núi, núi vẫn ở đây. Hãy nhìn một ý nghĩ đi qua mà không cần đuổi theo nó.'),
  tr('Trước khi tiếp tục, hãy nhớ lại điều khiến mình bắt đầu.'),
  tr('Buông lỏng đôi vai. Nghe tiếng gió. Để hơi thở trở về nhịp tự nhiên.'),
  tr('Một ngày vững lòng bắt đầu từ một lựa chọn rất nhỏ. Hôm nay, bạn chọn điều gì?'),
];
function still() {
  return (
    hero(art('site8'), tr('Tĩnh tâm'), 0) +
    '<em>' +
    verses[quote] +
    '</em>' +
    action('quote', tr('Lời nhắc khác')) +
    (done('still')
      ? p(tr('Đã nhận 20 linh khí hôm nay.'))
      : me.focus
        ? row(when(me.focus + 60000), cmd('finish', tr('Hoàn tất'), 0, 'main', true))
        : cmd('focus', tr('Tĩnh tâm một phút'), 0, 'main')) +
    actions(dest(10), link('/entries', tr('Viết suy ngẫm')))
  );
}
function missions() {
  const tasks = [
    ['login', tr('Vào đạo tràng'), tr('10 thạch')],
    ['pure', tr('Điểm danh Thanh tịnh'), tr('50 thạch')],
    ['write', tr('Viết nhật ký'), tr('10 công đức')],
    ['still', tr('Tĩnh tâm một phút'), tr('20 khí')],
  ];
  return (
    h(en ? me.today : me.today.split('-').reverse().join(' / ')) +
    p(tr('Máy chủ tự ghi nhận và trao từng phần thưởng một lần mỗi ngày.')) +
    tasks.map(([key, label, gift]) => row(label, done(key) ? tr('Đã nhận · ') + gift : gift)).join('') +
    actions(
      !done('pure') && !me.hasEntry ? action('check', tr('Điểm danh Thanh tịnh')) : '',
      link('/entries', tr('Nhật ký')),
      dest(8),
    ) +
    cmd(
      'mission',
      done('task') ? tr('Đã nhận thưởng nhật khóa') : tr('Nhận thưởng nhật khóa'),
      0,
      'main',
      done('task') || !tasks.every(([key]) => done(key)),
    ) +
    p(
      tr(
        'Hoàn thành cả bốn việc để nhận thêm 5 công đức và linh thạch theo cấp trận, động phủ, pháp bảo và Nhiệm Vụ Đường.',
      ),
    ) +
    dest(11)
  );
}
function merits() {
  return (
    row(tr('Công đức cá nhân'), num(me.merit)) +
    row(tr('Thanh tịnh liên tiếp'), daysLabel(me.streak)) +
    [7, 30, 100]
      .map((n, i) =>
        row(
          n + tr(' ngày · ') + [tr('500 thạch'), tr('3.000 thạch'), tr('Ấn Bách Nhật')][i],
          me.badges.includes(n) ? tr('Đã nhận') : tr('Đang tu'),
        ),
      )
      .join('') +
    (me.chests ? cmd('chest', tr('Mở 1 trong ') + me.chests + tr(' rương'), 0, 'main') : '') +
    h(tr('Dị tượng đã chứng kiến')) +
    range(me.record + 1, (i) => row(rankLabel(ranks[i]), action('replay', omens[thresholds[i]], i))) +
    festival()
  );
}
function den() {
  return (
    hero(beast(me.pet, me.pets[me.pet].form), vistas[me.vista], [0, 1, 3][me.vista]) +
    row(esc(me.name), offices[me.role]) +
    h(beasts[me.pet].name) +
    p(tr('Động phủ riêng cấp ') + me.den + tr('. Mỗi cấp cộng 1 linh thạch khi hoàn tất nhật khóa.')) +
    actions(
      action('private', tr('Chăm linh thú')),
      me.den < 10 ? cmd('den', tr('Nâng · ') + 30 * me.den + tr(' thạch')) : '',
    ) +
    h(tr('Cảnh quan riêng')) +
    actions(
      ...vistas.map((v, i) =>
        cmd(
          'vista',
          v + (me.unlocked.includes(i) ? '' : ' · ' + 10 * i + tr(' công đức')),
          i,
          i === me.vista ? 'selected' : '',
        ),
      ),
    ) +
    link('/entries', tr('Nhật ký riêng'))
  );
}
function panel() {
  switch (view) {
    case 'map':
      return (
        p(
          tr(
            'Chọn một nơi để đến. Kéo bản đồ, dùng con lăn hoặc chụm hai ngón tay để thay đổi tầm nhìn.',
          ),
        ) + grid(sites, (s, i) => dest(i, img(art('site' + i)) + s), 'palaces')
      );
    case 'options':
      return (
        h(tr('Âm thanh và chuyển động')) +
        [
          ['music', tr('Nhạc nền')],
          ['sound', tr('Âm thanh tương tác và thiên nhiên')],
          ['light', tr('Giảm hiệu ứng')],
        ]
          .map(([k, s]) =>
            row(s, action('pref', me[k] ? tr('Đang bật') : tr('Đang tắt'), k, me[k] ? 'selected' : '')),
          )
          .join('') +
        p(
          tr(
            'Thiết lập trên được lưu cho tài khoản. Chế độ giảm chuyển động của thiết bị và cấu hình máy chủ được ưu tiên.',
          ),
        ) +
        (document.fullscreenEnabled
          ? action(
              'full',
              document.fullscreenElement ? tr('Thoát toàn màn hình') : tr('Mở toàn màn hình'),
            )
          : '') +
        h(tr('Ngắm cảnh')) +
        p(tr('Xem thử thời khắc và thời tiết trên máy này. Chọn Tự động để xem thời gian thực.')) +
        [tr('Thời khắc'), tr('Thiên tượng')]
          .map(
            (s, j) =>
              `<label>${s}<select id="sky${j}">${[tr('Tự động'), ...(j ? climates : [tr('Bình minh'), tr('Ban ngày'), tr('Hoàng hôn'), tr('Ban đêm')])].map((n, i) => '<option value="' + (i - 1) + '" ' + ((j ? sky : look) === i - 1 ? 'selected' : '') + '>' + n + '</option>').join('')}</select></label>`,
          )
          .join('') +
        action('back', tr('Trở lại ngắm cảnh'))
      );
    case 0:
      return gate();
    case 1:
      return palace();
    case 2:
      return cultivation();
    case 3:
      return (
        p(tr('Chọn một mẫu đồng hồ để áp dụng ngay trên mọi thiết bị.')) +
        link('/dashboard', tr('Xem bộ đếm')) +
        '<div class="design-groups" role="group" aria-label="' +
        tr('Nhóm giao diện') +
        '">' +
        tag(tr('Tất cả'), 'data-filter="all"') +
        tag(tr('Tiên cảnh') + ' · ' + Object.keys(frames).length, 'data-filter="frame"') +
        tag(tr('Lò đan') + ' · ' + Object.keys(kilns).length, 'data-filter="kiln"') +
        '</div>' +
        '<input type="search" autocomplete="off" id="sect-kiln-search" aria-label="' +
        tr('Tìm mẫu theo tên') +
        '" placeholder="' +
        tr('Tìm mẫu theo tên') +
        '">' +
        '<p id="sect-kiln-empty" role="status" hidden>' +
        tr('Không có mẫu phù hợp. Hãy thử tên khác.') +
        '</p>' +
        grid(Object.entries(designs), ([key, v]) =>
          tag(
            img('/art/kilns/' + key + '.webp') + v,
            'data-action="kiln" data-index="' +
              key +
              '" data-kind="' +
              (Object.hasOwn(frames, key) ? 'frame' : 'kiln') +
              '"',
            me.kiln === key && me.face === 'kiln' ? 'selected' : '',
          ),
        )
      );
    case 4:
      return (
        hero(art('site4'), tr('Tàng thư')) +
        h(tr('Ba quyển nhập môn')) +
        [tr('Lập chí'), tr('Tu tâm'), tr('Giữ giới')]
          .map(
            (t, i) =>
              '<details><summary>' +
              t +
              '</summary>' +
              p(
                [
                  tr(
                    'Viết điều mình muốn giữ trong một câu. Mỗi sáng đọc lại một lần trước khi mở điện thoại.',
                  ),
                  tr('Ngồi yên một phút. Mỗi khi ý nghĩ đi xa, nhẹ nhàng trở về với âm thanh gần nhất.'),
                  tr(
                    'Nhìn lại một lúc mình đã khó giữ lòng. Chọn trước một việc nhỏ có thể làm khi tình huống ấy lặp lại.',
                  ),
                ][i],
              ) +
              '</details>',
          )
          .join('') +
        link('/cong-phap', tr('Đọc toàn bộ công pháp của tông môn'))
      );
    case 5:
      return companions();
    case 6:
      return garden();
    case 7:
      return forge();
    case 8:
      return still();
    case 9:
      return (
        hero(art('site9')) +
        row(tr('Cảnh giới hiện tại'), rankLabel(ranks[me.rank])) +
        row(tr('Cao nhất đã thấy'), rankLabel(ranks[me.record])) +
        row(tr('Chuỗi Thanh tịnh gần đây'), daysLabel(me.streak)) +
        p(tr('Chỉ bạn xem được các ghi chép này.')) +
        actions(
          link('/summary', tr('Thống kê chi tiết')),
          link('/calendar', tr('Lịch')),
          link('/history', tr('Lịch sử nhật ký')),
          link('/clock-history', tr('Lịch sử bộ đếm')),
        )
      );
    case 10:
      return missions();
    case 11:
      return merits();
    case 12:
      return (
        hero(art('site12')) +
        row(tr('Kho chung'), num(w.treasury) + tr(' linh thạch')) +
        row(tr('Túi riêng'), num(me.stones) + tr(' linh thạch · ') + herbsLabel(me.herbs)) +
        row(tr('Đã đóng góp'), num(me.donated) + tr(' linh thạch')) +
        h(tr('Góp vào kho chung')) +
        p(tr('Cứ 10 linh thạch góp vào kho, bạn nhận 1 công đức. Không thể rút lại phần đã góp.')) +
        actions(...[10, 50, 100, 500].map((n) => cmd('give', tr('Góp ') + n, n, '', me.stones < n))) +
        actions(dest(0, tr('Cấp tông môn')), dest(13), dest(6))
      );
    case 13:
      return (
        hero(art('site13'), tr('Tầng ') + w.ward) +
        p(
          tr('Trận pháp gia hộ toàn tông. Tăng ') +
            w.ward * 2 +
            tr(' linh thạch cho mỗi người hoàn tất nhật khóa.'),
        ) +
        row(tr('Kho chung'), w.treasury + tr(' linh thạch')) +
        action('ward', tr('Kích hoạt pháp trận')) +
        (w.ward === 10
          ? p(tr('Trận pháp viên mãn.'))
          : me.rights.manage
            ? cmd('ward', tr('Nâng trận · ') + 60 * w.ward + tr(' thạch từ kho'), 0, 'main')
            : p(tr('Ban quản lý có thể nâng cấp trận pháp.')))
      );
    case 14:
      return cultivation(true);
    case 15:
      return den();
    case 16:
      return (
        hero(art('site16')) +
        p(
          tr(
            'Chỉ chia sẻ tên đăng nhập và tổng linh thạch đã góp. Có thể rút tên bất cứ lúc nào. Nhật ký, bộ đếm và lịch sử cá nhân luôn ở chế độ riêng tư.',
          ),
        ) +
        cmd('share', me.listed ? tr('Rút tên khỏi bảng') : tr('Đồng ý chia sẻ và ghi danh'), 0, 'main') +
        h(tr('Bảng cống hiến')) +
        '<div id="board">' +
        tr('Đang đọc danh sách…') +
        '</div>'
      );
  }
}
function render(keep = false) {
  seq++;
  $('#map-language').hidden = view !== 'options';
  const group = keep
    ? content.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter
    : 'all';
  const query = keep ? $('#sect-kiln-search')?.value : '';
  const y = sheet.scrollTop,
    site = typeof view === 'number',
    level = w.buildings[view];
  $('#heading').textContent = site ? sites[view] : view === 'map' ? tr('Sơn đồ') : tr('Thiết lập');
  $('#subtitle').textContent = site ? tr('Kiến trúc · Cấp ') + level : levels[w.level - 1];
  content.innerHTML =
    panel() +
    (site && me.rights.manage && level < 10
      ? '<div class="ledger">' +
        row(
          tr('Kho chung · ') + w.treasury + tr(' thạch'),
          cmd('build', tr('Nâng kiến trúc · ') + 40 * level + tr(' thạch'), view),
        ) +
        p(tr('Tông môn nhận ') + 30 * level + tr(' điểm sau khi nâng.')) +
        '</div>'
      : '');
  if (view === 1 && me.rights.admin) extra('#members', 'members', officesList);
  if (view === 3) {
    const input = $('#sect-kiln-search');
    input.value = query || '';
    bindKilnSearch(input, content.querySelector('.grid'), $('#sect-kiln-empty'))(group || 'all');
  }
  if (view === 16) updateBoard();
  cycle();
  sheet.scrollTop = keep ? y : 0;
}
function updateBoard() {
  extra(
    '#board',
    'board',
    (list) =>
      list.map((v, i) => row(i + 1 + '. ' + esc(v.name), num(v.score))).join('') ||
      p(tr('Chưa có thành viên ghi danh.')),
  );
}
content.addEventListener('submit', (e) => {
  e.preventDefault();
  const el = e.target,
    f = new FormData(el);
  if (el.id === 'edit') send('edit', { name: f.get('name'), news: f.get('news') });
  if (el.classList.contains('office'))
    send('office', {
      uid: Number(el.dataset.uid),
      index: Number(f.get('role')),
      guardian: f.has('guardian'),
    });
});
content.onchange = (e) => {
  if (e.target.id === 'sky0') look = Number(e.target.value);
  if (e.target.id === 'sky1') sky = Number(e.target.value);
  scene.weather(look, sky);
};
root.addEventListener('pointerdown', () => audio.begin(), { passive: true });
root.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn || !me) return;
  const { action: a, go: target, do: act, index: key } = btn.dataset,
    i = Number(key);
  audio.tap();
  if (target !== undefined) return go(isNaN(+target) ? target : +target);
  if (act) return send(act, act === 'share' ? { yes: !me.listed } : { index: i });
  switch (a) {
    case 'scout':
      sheet.close();
      scene.restore();
      scout(i);
      return;
    case 'return':
      scout(0);
      return;
    case 'back':
      sheet.close();
      return;
    case 'skip':
      scene.skip();
      return;
    case 'fit':
      scene.fit();
      return;
    case 'in':
    case 'out':
      scene.zoom(a === 'in' ? 1.22 : 1 / 1.22);
      return;
    case 'full':
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await root.requestFullscreen();
        render(true);
      } catch {
        say(tr('Trình duyệt đã từ chối chế độ toàn màn hình.'));
      }
      return;
    case 'private':
      view = 5;
      personal = true;
      choose(me.pet);
      break;
    case 'mode':
      personal = !!i;
      choose(personal ? me.pet : w.keeper);
      break;
    case 'petView':
      choose(i);
      break;
    case 'preview':
      preview = i;
      break;
    case 'quote':
      quote = (quote + 1) % verses.length;
      break;
    case 'check':
      return send('check');
    case 'skill':
      audio.cry(i);
      return present({ kind: 'skill', id: i, form: preview, personal });
    case 'replay':
      return present({ kind: 'rank', id: i });
    case 'festival':
    case 'ward':
      return present({ kind: a });
    case 'pref':
      return send('prefs', { key, yes: !me[key] });
    case 'plant':
      return send('plant', { index: Math.floor(i / 3), seed: i % 3 });
    case 'kiln':
      if (busy) return;
      busy = true;
      try {
        const reply = await request('/api/clock-appearance', {
          face: 'kiln',
          kiln: key,
          account: me.account,
        });
        me.kiln = reply.kiln;
        me.face = reply.face;
        say(tr('Đã chọn mẫu ') + designs[key] + '.');
      } catch (e) {
        say(e.message);
      } finally {
        busy = false;
      }
      break;
    default:
      return;
  }
  render(['preview', 'quote', 'kiln'].includes(a));
});
window.addEventListener('keydown', (e) => {
  if (sheet.open) return;
  if (e.key === 'Escape') {
    scene.skip();
    if (!$('#scout').hidden) scout(0);
  }
  if (!$('#scout').hidden) return;
  if (e.key.toLowerCase() === 'm') go('map');
  if (e.key === '+' || e.key === '-') scene.zoom(e.key === '+' ? 1.2 : 1 / 1.2);
});
const refresh = () => {
  if (!document.hidden) send('visit', {}, true);
};
window.addEventListener('pageshow', (e) => {
  if (e.persisted) refresh();
});
document.addEventListener('visibilitychange', refresh);
setInterval(refresh, 15000);
send();
