import { tr } from '/js/language.js';
// The digits' font and colour: preview on a copy of the clock, then save both to the account.
const clock = document.querySelector('.sanctum .timer');
const dialog = document.getElementById('digits');
const preview = document.getElementById('digit-preview');
const apply = document.getElementById('apply-digits');
const error = document.getElementById('digit-error');
const board = document.getElementById('digit-tints').parentElement;
const fonts = [...dialog.querySelectorAll('.digit-tile:not([data-realm])')];
const tints = [...dialog.querySelectorAll('.digit-tile[data-realm]')];
let font, tint;
let saving = false;

function mark() {
  for (const tile of fonts) tile.setAttribute('aria-pressed', tile.dataset.font === font);
  for (const tile of tints) tile.setAttribute('aria-pressed', tile.dataset.tint === tint);
  const copy = preview.firstElementChild;
  if (copy) Object.assign(copy.dataset, { font, tint });
  const same = font === clock.dataset.font && tint === clock.dataset.tint;
  apply.disabled = saving || same;
  apply.textContent = saving ? tr('Đang lưu…') : same ? tr('Đang dùng') : tr('Áp dụng');
}
// "Theo mặt đồng hồ" shows the colours of the face in use.
const chooser = document.getElementById('choose-digits');
const sample = chooser.querySelector('.digit-sample');
function follow() {
  for (const own of [tints.find((tile) => tile.dataset.tint === 'ancient'), sample]) {
    if (clock.dataset.style === 'kiln') own.dataset.kiln = clock.dataset.kiln;
    else delete own.dataset.kiln;
  }
  Object.assign(sample.dataset, { font: clock.dataset.font, tint: clock.dataset.tint });
}
// The clock may have changed since the page was drawn, here or on another device.
document.querySelector('[data-open="clock"]').addEventListener('click', follow);
chooser.onclick = () => {
  const copy = clock.cloneNode(true);
  copy.removeAttribute('role');
  copy.classList.remove('alive');
  copy.querySelector('.living')?.remove();
  preview.replaceChildren(copy);
  ({ font, tint } = clock.dataset);
  error.hidden = true;
  follow();
  mark();
  dialog.showModal();
  dialog.scrollTop = 0;
};
dialog.addEventListener('close', () => {
  preview.replaceChildren();
  follow(); // back in "Chỉnh bộ đếm", which is still open behind
});
board.addEventListener('click', ({ target }) => {
  const tile = target.closest('.digit-tile');
  if (!tile || tile.disabled || saving) return;
  if (tile.dataset.realm) tint = tile.dataset.tint;
  else font = tile.dataset.font;
  error.hidden = true;
  mark();
});
apply.onclick = async () => {
  if (saving) return;
  saving = true;
  mark();
  window.dispatchEvent(new Event('appearance:write'));
  try {
    const response = await fetch('/api/clock-digits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // An unchanged colour is left out: it may stand in for one that is locked for now.
      body: JSON.stringify({
        account: clock.dataset.account,
        font,
        theme: tint === clock.dataset.tint ? undefined : tint,
      }),
      signal: window.AbortSignal?.timeout?.(15000),
    });
    if (response.redirected || response.status === 409) return location.reload();
    if (!response.ok) throw new Error();
    const saved = await response.json();
    Object.assign(clock.dataset, { font: saved.font, tint: saved.color });
    dialog.close();
  } catch {
    error.textContent = tr('Chưa xác nhận được thay đổi. Hãy thử lại.');
    error.hidden = false;
  } finally {
    window.dispatchEvent(new Event('appearance:write'));
    saving = false;
    mark();
  }
};
// Changes made on another device.
window.addEventListener('appearance:read', ({ detail }) => {
  if (saving) return;
  for (const tile of tints) tile.disabled = Number(tile.dataset.realm) > detail.tier;
  if (detail.color) clock.dataset.tint = detail.color;
  if (detail.font) clock.dataset.font = detail.font;
  if (!dialog.open) return;
  if (tints.find((tile) => tile.dataset.tint === tint)?.disabled) tint = clock.dataset.tint;
  mark();
});
