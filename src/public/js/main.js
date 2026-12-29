const isEnglish = document.documentElement.lang === 'en';
const find = (s) => document.querySelector(s);
const all = (s) => document.querySelectorAll(s);
// A language switch reloads the page. Give the author a chance to save an unfinished entry.
const entryForm = find('form[action="/entries"]');
if (entryForm) {
  const snapshot = () => new URLSearchParams(new FormData(entryForm)).toString();
  const initial = snapshot();
  find('.account .language-switch').addEventListener('submit', (event) => {
    if (
      snapshot() !== initial &&
      !confirm(
        isEnglish
          ? 'Switch language and discard your unsaved journal changes?'
          : 'Đổi ngôn ngữ và bỏ các thay đổi chưa lưu trong nhật ký?',
      )
    )
      event.preventDefault();
  });
}
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
if (zone && !window.localJourney) {
  const encoded = encodeURIComponent(zone);
  const old = document.cookie.split('; ').find((s) => s.startsWith('timezone='));
  if (old !== 'timezone=' + encoded) {
    document.cookie = 'timezone=' + encoded + ';path=/;max-age=31536000;SameSite=Lax';
    if (
      document.cookie.includes('timezone=' + encoded) &&
      document.body.dataset.signedIn === 'true'
    )
      location.reload();
  }
}
const menu = find('#menuBtn');
function toggle(open) {
  menu.setAttribute('aria-expanded', open);
  find('#menu').classList.toggle('open', open);
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggle(false);
});
for (const btn of all('[data-open]'))
  btn.onclick = () => document.getElementById(btn.dataset.open).showModal();
for (const btn of all('.close')) btn.onclick = () => btn.closest('dialog').close();
for (const form of all('[data-confirm]')) form.onsubmit = () => confirm(form.dataset.confirm);
for (const picker of all('[data-day]'))
  picker.onchange = () => {
    if (picker.value && picker.validity.valid) {
      const path = '/entries/' + picker.value;
      location.href = window.localJourney?.url(path) ?? path;
    }
  };
const scenery = find('.scenery');
if (scenery) {
  const slides = all('[data-slide]');
  let requested;
  for (const btn of slides) {
    btn.onclick = async () => {
      requested = btn;
      if (btn.getAttribute('aria-pressed') === 'true') return;
      // Keep the current painting visible until the requested panorama is ready.
      const image = new Image();
      image.src = btn.dataset.image;
      try {
        await image.decode();
      } catch {
        return;
      }
      if (requested !== btn) return;
      scenery.style.backgroundImage = 'url("' + btn.dataset.image + '")';
      scenery.classList.toggle('other', btn.dataset.slide !== '0');
      for (const slide of slides) slide.setAttribute('aria-pressed', slide === btn);
    };
  }
}
if (find('.motion .motes') && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  for (let i = 0; i < 34; i++) {
    const speck = document.createElement('i');
    speck.style.cssText =
      'left:' +
      Math.random() * 100 +
      '%;top:' +
      Math.random() * 100 +
      '%;animation-delay:-' +
      Math.random() * 12 +
      's;animation-duration:' +
      (6 + Math.random() * 6) +
      's';
    find('.motes').append(speck);
  }
}
const timer = find('.timer');
if (timer) {
  const ranks = JSON.parse(find('#rank-data').textContent);
  const start = Number(timer.dataset.start);
  const offset = Number(timer.dataset.server) - Date.now();
  const day = 86400;
  const units = timer.querySelectorAll('.unit b');
  const bar = find('.stage-track progress');
  let lastRank = -1;
  const seal = find('#rank-crest');
  const details = find('#crest-dialog');
  function describe(rank) {
    details.querySelector('img').src = rank.crest;
    find('#crest-name').textContent = rank.sigil;
    find('#crest-rank').textContent = rank.title;
    find('#crest-lore').textContent = rank.lore;
    find('#crest-link').href = '/canh-gioi#bac-' + (lastRank + 1);
  }
  seal.onclick = () => {
    describe(ranks[lastRank]);
    details.showModal();
  };
  function refreshRank(index) {
    const rank = ranks[index],
      next = ranks[index + 1];
    const img = find('.realm-art');
    const path = '/art/' + rank.art + '.webp';
    if (img.getAttribute('src') !== path) {
      img.src = path;
      img.alt = rank.alt;
    }
    find('#rank-title').textContent = rank.title;
    if (lastRank !== -1) window.dispatchEvent(new Event('realmchange'));
    lastRank = index;
    seal.querySelector('img').src = rank.crest;
    seal.title = rank.sigil;
    seal.setAttribute(
      'aria-label',
      (isEnglish ? 'View insignia · ' : 'Xem huy hiệu · ') + rank.sigil,
    );
    if (details.open) describe(rank);
    const target = find('#target');
    if (next) {
      const icon = new Image();
      icon.className = 'crest';
      icon.alt = '';
      icon.src = next.crest;
      const label = document.createElement('span');
      label.textContent = next.title;
      target.replaceChildren(isEnglish ? 'Next · ' : 'Tiếp theo · ', icon, label);
    } else target.textContent = isEnglish ? 'Highest realm' : 'Cảnh giới tối thượng';
    const link = find('#rank-link');
    link.querySelector('span').textContent = index + 1 + ' / ' + ranks.length + ' ›';
    link.href = find('.stage-track').href = '/canh-gioi#bac-' + (index + 1);
    bar.max = next ? (next.days - rank.days) * day : 1;
  }
  function drawTime(clock, parts) {
    clock.querySelectorAll('.unit b').forEach((node, i) => {
      const digits = i === 0 ? String(parts[i]) : String(parts[i]).padStart(2, '0');
      if (node.textContent !== digits) node.textContent = digits;
      if (node.dataset.length !== String(digits.length)) node.dataset.length = digits.length;
    });
    clock.querySelector('.seconds-arc').setAttribute('stroke-dashoffset', 60 - parts[3]);
    clock
      .querySelector('.seconds-hand')
      .setAttribute('transform', 'rotate(' + parts[3] * 6 + ' 150 150)');
  }
  function tick() {
    const elapsed = start ? Math.max(0, Math.floor((Date.now() + offset - start) / 1000)) : 0;
    const parts = [
      Math.floor(elapsed / day),
      Math.floor(elapsed / 3600) % 24,
      Math.floor(elapsed / 60) % 60,
      elapsed % 60,
    ];
    drawTime(timer, parts);
    const preview = find('#kiln-gallery[open] .timer');
    if (preview) drawTime(preview, parts);
    const index = ranks.findLastIndex((r) => parts[0] >= r.days);
    if (lastRank !== index) refreshRank(index);
    const next = ranks[index + 1];
    bar.value = next ? elapsed - ranks[index].days * day : 1;
    const left = bar.max - bar.value;
    const tenths = Math.floor((bar.value * 1000) / bar.max);
    let percent = bar.value > 0 && !tenths ? '< 0,1%' : String(tenths / 10).replace('.', ',') + '%';
    if (isEnglish) percent = percent.replace(',', '.');
    if (find('#percent').textContent !== percent) find('#percent').textContent = percent;
    let remaining = isEnglish ? 'Immortal Emperor reached' : 'Đã đạt Tiên Đế';
    if (next) {
      const d = Math.floor(left / day),
        h = Math.floor((left % day) / 3600),
        m = Math.floor((left % 3600) / 60);
      remaining = isEnglish
        ? (d
            ? d + 'd' + (h ? ' ' + h + 'h' : '')
            : h
              ? h + 'h ' + m + 'm'
              : m
                ? m + 'm ' + (left % 60) + 's'
                : left + 's') + ' left'
        : 'Còn ' +
          (d
            ? d + ' ngày' + (h ? ' ' + h + ' giờ' : '')
            : h
              ? h + ' giờ ' + m + ' phút'
              : m
                ? m + ' phút ' + (left % 60) + ' giây'
                : left + ' giây');
    }
    if (find('#remaining').textContent !== remaining) find('#remaining').textContent = remaining;
  }
  tick();
  if (start) {
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    find('[data-open="clock"]').addEventListener('click', () => {
      tick();
      all('#clock input[type=number]').forEach(
        (field, i) => (field.value = Number(units[i].textContent)),
      );
    });
  }
}
const painting = find('#painting');
if (painting) {
  const cards = all('.realm');
  let index = 0;
  function show(k) {
    index = (k + cards.length) % cards.length;
    const card = cards[index],
      source = card.querySelector(':scope > img'),
      large = painting.querySelector(':scope > img');
    large.src = source.src;
    large.alt = source.alt;
    const title = card.querySelector('.realm-title');
    const crest = title.querySelector('.crest').cloneNode();
    crest.loading = 'eager';
    find('#painting-title').replaceChildren(crest, title.querySelector('span').cloneNode(true));
    find('.painting-lore strong').textContent = title.dataset.sigil;
    find('.painting-lore span').textContent = title.dataset.lore;
    painting.querySelector('small').textContent =
      card.querySelector('.realm-tag').textContent + ' · ' + source.alt;
    const rewards = card.querySelector('.realm-rewards');
    if (rewards) find('#painting-rewards').replaceChildren(rewards.cloneNode(true));
    if (!painting.open) painting.showModal();
  }
  cards.forEach((card, i) => (card.onclick = () => show(i)));
  find('#before-art').onclick = () => show(index - 1);
  find('#after-art').onclick = () => show(index + 1);
  painting.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
}
if (find('#another')) {
  let list = [],
    index = 0;
  find('#another').onclick = async () => {
    if (!list.length)
      list = await (await fetch(isEnglish ? '/js/quotes.en.json' : '/js/quotes.json')).json();
    find('#quote').textContent = list[index++ % list.length];
  };
}

const memberFilter = find('#member-filter');
if (memberFilter) {
  const rows = all('[data-member]');
  const views = all('[data-log-view]');
  for (const tab of views) {
    tab.onclick = () => {
      for (const button of views) {
        button.setAttribute('aria-pressed', button === tab);
        document.getElementById(button.dataset.logView).hidden = button !== tab;
      }
    };
  }
  memberFilter.oninput = () => {
    const term = memberFilter.value.trim().toLocaleLowerCase('vi');
    let count = 0;
    for (const row of rows) {
      row.hidden = !row.dataset.member.toLocaleLowerCase('vi').includes(term);
      if (!row.hidden) count++;
    }
    find('#member-count').textContent = isEnglish
      ? count
        ? count + (count === 1 ? ' account' : ' accounts')
        : 'No accounts found'
      : count
        ? count + ' tài khoản'
        : 'Không tìm thấy tài khoản';
  };
}

// The one-minute practice lives with the personal reminders. No server rewards.
const minuteButton = find('#minute');
if (minuteButton) {
  const output = find('#still-time');
  let interval;
  function finishMinute(done) {
    clearInterval(interval);
    minuteButton.disabled = false;
    output.textContent = done ? (isEnglish ? 'Complete' : 'Hoàn tất') : '';
  }
  find('#peace').addEventListener('close', () => finishMinute(false));
  minuteButton.onclick = () => {
    minuteButton.disabled = true;
    const end = performance.now() + 60000;
    function tick() {
      const s = Math.ceil((end - performance.now()) / 1000);
      if (s <= 0) return finishMinute(true);
      output.textContent = s === 60 ? '01:00' : '00:' + String(s).padStart(2, '0');
    }
    tick();
    interval = setInterval(tick, 250);
  };
}
