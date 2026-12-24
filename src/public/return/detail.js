// The low-resolution painting remains underneath. Evict images as their tiles leave the viewport.
export function tilePlan({ x, y, k, mapTall }, width, height) {
  const cols = mapTall ? 2 : 4,
    rows = 8 / cols,
    span = mapTall ? (941 * 941) / 1672 : 1672;
  const tw = span / cols,
    th = 941 / rows,
    edge = (1672 - span) / 2,
    plan = [];
  for (let r = 0; r < rows; r++)
    for (let col = 0; col < cols; col++) {
      const left = col * tw + edge,
        top = r * th;
      if (
        x + (left + tw) * k < -8 ||
        y + (top + th) * k < -8 ||
        x + left * k > width + 8 ||
        y + top * k > height + 8
      )
        continue;
      plan.push({ id: r * cols + col, left, top, width: tw, height: th });
    }
  return plan;
}
export function detailLayer(paint, land, onTile = () => {}) {
  const entries = new Map();
  let key = '',
    timer = 0;
  function remove(id) {
    const im = entries.get(id);
    if (im) {
      im.remove();
      im.removeAttribute('src');
      entries.delete(id);
    }
  }
  return function update(s) {
    const url = land.getAttribute('src') || '',
      m = url.match(/\/art\/((?:tall-)?(?:map|noon|night|dawn|storm|snow))\.webp/);
    const active = !!(
      m &&
      !s.scene &&
      m[1].startsWith('tall-') === s.mapTall &&
      !s.prefs.light &&
      s.zoom >= 1.38
    );
    const next = active ? m[1] : '';
    clearTimeout(timer);
    if (key !== next) {
      for (const id of entries.keys()) remove(id);
      key = next;
    }
    if (!active) return;
    const visible = tilePlan(s, innerWidth, innerHeight);
    for (const id of entries.keys()) if (!visible.some((t) => t.id === id)) remove(id);
    // Do not block a pan with decodes. A paused view sharpens after the gesture.
    timer = setTimeout(() => {
      for (const tile of visible) {
        if (entries.has(tile.id)) continue;
        const im = new Image();
        entries.set(tile.id, im);
        im.className = 'fine';
        im.alt = '';
        im.decoding = 'async';
        im.style.cssText =
          'left:' +
          tile.left +
          'px;top:' +
          tile.top +
          'px;width:' +
          (tile.width + 0.08) +
          'px;height:' +
          (tile.height + 0.08) +
          'px';
        im.src = '/return/art/tiles/' + next + '-' + tile.id + '.webp?v=12.0.0';
        im.decode()
          .then(() => {
            if (entries.get(tile.id) !== im || land.getAttribute('src') !== url) return;
            land.after(im);
            onTile(next, tile.id, im);
            if (!s.calm) im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 190 });
          })
          .catch(() => {
            if (entries.get(tile.id) === im) remove(tile.id);
          });
      }
    }, 95);
  };
}
