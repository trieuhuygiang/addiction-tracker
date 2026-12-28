import { tr, en } from '/js/language.js';
import { bindKilnSearch } from './kiln-search.js?v=16.1.0';
(() => {
  const clock = document.querySelector('.sanctum .timer');
  const dialog = document.getElementById('kiln-gallery');
  const open = document.getElementById('choose-kiln');
  const apply = document.getElementById('apply-kiln');
  const preview = document.getElementById('kiln-preview');
  const caption = document.getElementById('kiln-name');
  const switches = document.querySelectorAll('[data-face]');
  const options = new Map(
    [...dialog.querySelectorAll('.kiln-option')].map((el) => [el.dataset.kiln, el]),
  );
  const search = dialog.querySelector('#kiln-search');
  let selected;
  let saving = false;

  const current = () => (clock.dataset.style === 'circle' ? 'circle' : clock.dataset.kiln);
  const filter = bindKilnSearch(
    search,
    dialog.querySelector('.kiln-options'),
    dialog.querySelector('#kiln-empty'),
    () => {
      apply.disabled = saving || selected === current() || !!options.get(selected)?.hidden;
    },
  );
  const status = document.getElementById('appearance-error');
  const modalError = document.getElementById('kiln-error');
  const endpoint = '/api/clock-appearance';
  const name = (id) => options.get(id).querySelector('.design-name').textContent.trim();

  // Every design except the plain round face is drawn live. A device that asks for calm,
  // or lacks the graphics, keeps the still picture.
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = 0;
  async function enliven(pulse = false) {
    const host = dialog.open ? preview.firstElementChild : clock;
    const turn = ++wanted;
    const lively =
      document.body.classList.contains('motion') && !calm.matches && !navigator.connection?.saveData;
    const awake = host && lively && host.dataset.style === 'kiln';
    if (!awake && !clock.dataset.stirred) return;
    try {
      const module = await import('./living.js?v=22.0.0');
      if (turn !== wanted) return;
      clock.dataset.stirred = '1';
      if (awake) {
        await module.enter(host, host.dataset.kiln);
        if (turn === wanted && pulse === true) module.touch();
      }
      else module.leave();
    } catch {
      // The painted face is already in place.
    }
  }
  calm.addEventListener?.('change', enliven);

  function display(element, face, kiln) {
    element.dataset.style = face;
    if (kiln !== element.dataset.kiln) {
      element.dataset.kiln = kiln;
      element.toggleAttribute('data-furnace', options.get(kiln)?.dataset.kind === 'kiln');
      element.toggleAttribute('data-legendary', 'legendary' in (options.get(kiln)?.dataset || {}));
      element.toggleAttribute('data-ring', 'ring' in (options.get(kiln)?.dataset || {}));
      element.querySelector('.kiln').src = '/art/' + kiln + '-clock.webp?v=22.0.0';
    }
  }

  function reflect(data) {
    if (String(data.account) !== clock.dataset.account) {
      location.reload();
      return;
    }
    if (!options.has(data.kiln) || data.kiln === 'circle') throw new Error();
    display(clock, data.face, data.kiln);
    for (const button of switches) {
      button.setAttribute('aria-pressed', button.dataset.face === data.face);
      if (button.dataset.face === 'kiln')
        button.textContent =
          (en || options.get(data.kiln).dataset.kind !== 'kiln' ? '' : tr('Lò ')) + name(data.kiln);
    }
    enliven();
  }

  function choose(id) {
    if (options.get(id).disabled) return;
    selected = id;
    modalError.hidden = true;
    for (const [key, tile] of options) {
      tile.setAttribute('aria-pressed', key === id);
      tile.classList.toggle('in-use', key === current());
    }
    const round = id === 'circle';
    display(preview.firstElementChild, round ? 'circle' : 'kiln', round ? clock.dataset.kiln : id);
    caption.textContent = name(id);
    apply.disabled = id === current();
    apply.textContent = apply.disabled ? tr('Đang dùng') : tr('Áp dụng');
    if (dialog.open) enliven(true);
  }

  function reportError(message) {
    const field = dialog.open ? modalError : status;
    field.textContent = message;
    field.hidden = false;
  }

  async function save(face, kiln) {
    if (saving) return;
    saving = true;
    dialog.setAttribute('aria-busy', 'true');
    window.dispatchEvent(new Event('appearance:write'));
    status.hidden = modalError.hidden = true;
    const controls = [
      open,
      apply,
      search,
      ...dialog.querySelectorAll('[data-filter]'),
      ...switches,
      ...[...options.values()].filter((tile) => !tile.disabled),
    ];
    controls.forEach((el) => (el.disabled = true));
    apply.textContent = tr('Đang lưu…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account: clock.dataset.account, face, kiln }),
        signal: window.AbortSignal?.timeout?.(15000),
      });
      if (response.redirected || response.status === 409) {
        location.reload();
        return;
      }
      if (response.status === 403) {
        reportError(
          en
            ? 'This design requires a higher realm.'
            : 'Bạn cần đạt cảnh giới cao hơn để dùng mẫu này.',
        );
        return;
      }
      if (!response.ok) throw new Error();
      reflect(await response.json());
      if (dialog.open) dialog.close();
    } catch {
      reportError(tr('Chưa xác nhận được thay đổi. Hãy thử lại.'));
    } finally {
      window.dispatchEvent(new Event('appearance:write'));
      saving = false;
      dialog.removeAttribute('aria-busy');
      controls.forEach((el) => (el.disabled = false));
      apply.textContent = tr('Áp dụng');
    }
  }

  open.onclick = () => {
    search.value = '';
    filter('all');
    const copy = clock.cloneNode(true);
    copy.removeAttribute('role');
    copy.classList.remove('alive');
    copy.querySelector('.living')?.remove();
    preview.replaceChildren(copy);
    choose(current());
    dialog.showModal();
    enliven();
    dialog.querySelector('[data-filter="all"]').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  };
  if (location.hash === "#kiln-gallery") open.click();
  dialog.addEventListener('close', () => {
    preview.replaceChildren();
    enliven();
  });
  for (const [key, option] of options) option.onclick = () => choose(key);
  apply.onclick = () => (selected === 'circle' ? save('circle') : save('kiln', selected));
  for (const button of switches) {
    button.onclick = () => {
      if (clock.dataset.style !== button.dataset.face) save(button.dataset.face);
    };
  }

  const colorForm = document.querySelector('#clock select[name=theme]');
  function syncColor(color) {
    if (!colorForm || !Array.from(colorForm.options).some((o) => o.value === color)) return;
    if (!clock.classList.contains(color)) {
      for (const o of colorForm.options) clock.classList.toggle(o.value, o.value === color);
    }
    if (!colorForm.closest('dialog').open || colorForm.selectedOptions[0]?.disabled)
      colorForm.value = color;
  }
  window.addEventListener('appearance:read', ({ detail }) => {
    if (saving) return;
    if (Number.isInteger(detail.tier)) {
      let count = 0;
      for (const tile of options.values()) {
        tile.disabled = Number(tile.dataset.realm) > detail.tier;
        if (!tile.disabled) count++;
      }
      document.getElementById('clock-count').textContent = count;
      for (const option of colorForm.options) {
        const blocked = Number(option.dataset.realm) > detail.tier;
        if (blocked !== option.disabled) {
          option.disabled = blocked;
          option.textContent = option.dataset.name + (blocked ? option.dataset.requirement : '');
        }
      }
    }
    syncColor(detail.color);
    const changed = clock.dataset.style !== detail.face || clock.dataset.kiln !== detail.kiln;
    if (changed) reflect(detail);
    if (dialog.open && options.get(selected)?.disabled) {
      search.value = '';
      filter('all');
      choose(current());
      return;
    }
    if (!changed) return;
    // A remote change must not replace the design being previewed.
    if (dialog.open) {
      for (const [key, tile] of options) tile.classList.toggle('in-use', key === current());
      apply.disabled = selected === current() || options.get(selected).hidden;
      apply.textContent = selected === current() ? tr('Đang dùng') : tr('Áp dụng');
    }
  });
  enliven();
})();
