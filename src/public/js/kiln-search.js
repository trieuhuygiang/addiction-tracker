// Use the same accent-insensitive search for the clock and Luyện Đan Các.
function simplify(text) {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('đ', 'd')
    .trim()
    .replace(/\s+/g, ' ');
}

export function bindKilnSearch(input, grid, empty, onChange = () => {}) {
  const groups = [...input.parentElement.querySelectorAll('[data-filter]')];
  let group = 'all';
  const choices = [...grid.querySelectorAll('button')].map((button) => [
    button,
    simplify(button.querySelector('.design-name')?.textContent || button.textContent),
  ]);
  function filter(next = group) {
    group = next;
    for (const button of groups)
      button.setAttribute('aria-pressed', button.dataset.filter === group);
    const query = simplify(input.value);
    let count = 0;
    for (const [button, label] of choices) {
      const member =
        group === 'all' ||
        (group === 'legendary' && 'legendary' in button.dataset) ||
        (group === 'ring' ? 'ring' in button.dataset : button.dataset.kind === group);
      button.hidden = !member || !label.includes(query);
      if (!button.hidden) count++;
    }
    empty.hidden = count !== 0;
    grid.scrollTop = 0;
    onChange(group);
  }
  for (const button of groups)
    button.onclick = (event) => {
      event.stopPropagation();
      filter(button.dataset.filter);
    };
  input.addEventListener('input', () => filter());
  filter();
  return filter;
}
