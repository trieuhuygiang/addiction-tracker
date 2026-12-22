(() => {
  const root = document.documentElement;
  const en = root.lang === 'en';
  const get = (id) => document.getElementById(id);
  const picker = get('world-picker');
  const trial = get('world-trial');
  const choices = [...picker.querySelectorAll('[data-pick]')];
  const buttons = [...document.querySelectorAll('[data-world-open]')];
  const caption = document.querySelector('.landscape-caption');
  const weather = document.querySelector('.world-weather');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const account = picker.dataset.account;
  let saved = root.dataset.world,
    selected = saved,
    saving = false,
    noticeTimer;
  let launcher;
  const choice = (key) => choices.find((b) => b.dataset.pick === key);
  const name = (b) => b.querySelector('.world-label').textContent;
  function animate() {
    weather.replaceChildren();
    const type = choice(selected).dataset.weather;
    if (type === 'none' || reduce.matches || !document.body.classList.contains('motion')) return;
    weather.dataset.kind = type;
    for (let i = 0; i < (type === 'mist' ? 3 : 18); i++) {
      const part = document.createElement('i');
      part.style.setProperty('--x', ((i * 38.19) % 100) + '%');
      part.style.setProperty('--t', 11 + ((i * 7) % 13) + 's');
      part.style.setProperty('--delay', -i * 2.38 + 's');
      part.style.setProperty('--drift', Math.sin(i * 4.8) * 95 + 'px');
      part.style.setProperty('--size', 0.5 + ((i * 0.136) % 0.67));
      weather.append(part);
    }
  }
  function display(key) {
    const b = choice(key);
    selected = key;
    root.dataset.world = key;
    if (caption) {
      caption.querySelector('.landscape-name').textContent = name(b);
      caption.querySelector('p').textContent = b.dataset.verse;
    }
    get('trial-name').textContent = name(b);
    get('world-error').textContent = '';
    get('world-notice').textContent = '';
    animate();
  }
  function preview(b) {
    if (saving) return;
    if (picker.open) picker.close();
    display(b.dataset.pick);
    const first = trial.hidden;
    trial.hidden = false;
    if (first) get('trial-name').focus({ preventScroll: true });
  }
  function step(delta) {
    const index = choices.indexOf(choice(selected));
    preview(choices[(index + choices.length + delta) % choices.length]);
  }
  for (const b of buttons)
    b.addEventListener('click', () => {
      if (saving) return;
      if (!trial.contains(b)) launcher = b;
      for (const img of picker.querySelectorAll('[data-src]')) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      }
      picker.showModal();
      choice(selected).focus({ preventScroll: true });
      if (selected === 'classic') picker.scrollTop = 0;
      else choice(selected).scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  for (const b of choices) b.addEventListener('click', () => preview(b));
  get('world-prev').onclick = () => step(-1);
  get('world-next').onclick = () => step(1);
  function finish() {
    trial.hidden = true;
    if (launcher?.offsetWidth) launcher.focus({ preventScroll: true });
    else get('menuBtn').focus({ preventScroll: true });
  }
  function cancel() {
    if (saving) return;
    display(saved);
    finish();
  }
  get('world-cancel').onclick = cancel;
  document.addEventListener('keydown', (e) => {
    if (trial.hidden || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') cancel();
    if (trial.contains(e.target)) {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    }
  });
  get('world-save').onclick = async () => {
    if (saving) return;
    saving = true;
    get('world-error').textContent = '';
    for (const btn of trial.querySelectorAll('button')) btn.disabled = true;
    try {
      const res = await fetch('/api/site-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: selected, account }),
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.account !== account || data.theme !== selected) throw new Error();
      saved = selected;
      for (const b of choices) b.setAttribute('aria-pressed', b.dataset.pick === saved);
      finish();
      const note = get('world-notice');
      note.textContent = (en ? 'Theme saved · ' : 'Đã lưu giao diện · ') + name(choice(saved));
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => (note.textContent = ''), 3000);
    } catch {
      get('world-error').textContent = en
        ? 'Could not confirm the save. Check your connection and sign-in, then try again.'
        : 'Chưa xác nhận được thay đổi. Hãy kiểm tra kết nối và tài khoản rồi thử lại.';
    } finally {
      saving = false;
      for (const btn of trial.querySelectorAll('button')) btn.disabled = false;
    }
  };
  reduce.addEventListener('change', animate);
  animate();
})();
