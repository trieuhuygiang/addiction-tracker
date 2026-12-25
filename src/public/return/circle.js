import { forms, tr } from './places.js?v=15.0.1';

// One ordered formation. Position zero remains the legacy single guardian.
export function roster(lead, form, others = []) {
  return lead < 0 ? [] : [[lead, form], ...others.map(([i, f]) => [i, f])];
}
export function editorMarkup() {
  return (
    '<div class="spiritEditor"><div class="teamHeading"><strong>' +
    tr('Đội hộ sơn|Guardians') +
    '</strong><span data-total aria-live="polite"></span></div><div class="formation"></div><div class="teamActions"><button type="button" data-add>' +
    tr('Thêm thần thú|Add guardian') +
    '</button><button type="button" data-drop>' +
    tr('Rút về|Remove') +
    '</button></div></div>'
  );
}
export function drawRoster(root, names, party, slot, onEdit, readOnly = false) {
  const row = root.querySelector('.formation'),
    add = root.querySelector('[data-add]'),
    drop = root.querySelector('[data-drop]');
  root.querySelector('[data-total]').textContent = party.length + ' / 4';
  const insert = () => {
    const next = names.findIndex((_, i) => !party.some((pair) => pair[0] === i));
    if (next < 0 || party.length >= 4) return;
    onEdit([...party, [next, 1]], party.length);
  };
  add.disabled = readOnly || party.length === 4;
  add.onclick = insert;
  drop.disabled = readOnly || party.length <= 1;
  drop.onclick = () =>
    onEdit(
      party.filter((_, j) => j !== slot),
      Math.max(0, slot - 1),
    );
  row.replaceChildren();
  for (let j = 0; j < 4; j++) {
    const node = document.createElement('button'),
      caption = document.createElement('span');
    node.type = 'button';
    node.dataset.slot = j;
    node.disabled = readOnly || j > party.length;
    node.setAttribute('aria-pressed', String(!readOnly && j === slot));
    const pair = party[j];
    if (pair) {
      const [i, f] = pair,
        img = new Image();
      img.alt = '';
      img.src = '/return/art/beast' + i + '-' + f + '.webp?v=15.0.1';
      node.append(img);
      caption.textContent = names[i];
      node.title = names[i] + ' · ' + tr(forms[f]);
      node.setAttribute('aria-label', node.title);
      node.onclick = () => onEdit(party, j);
    } else {
      const empty = document.createElement('b');
      empty.textContent = ['I', 'II', 'III', 'IV'][j];
      node.append(empty);
      caption.textContent = tr('Còn trống|Empty');
      node.setAttribute('aria-label', tr('Thêm vào vị trí |Add to slot ') + (j + 1));
      node.onclick = insert;
    }
    node.append(caption);
    row.append(node);
  }
}
// Selecting an occupied species swaps slots, so neither form gets lost.
export function replaceMember(party, slot, i, f) {
  const next = party.slice(),
    found = party.findIndex((p) => p[0] === i);
  if (found >= 0 && found !== slot) {
    next[found] = party[slot];
    next[slot] = party[found];
  } else next[slot] = [i, f];
  return next;
}
