// Overview keeps the last row of names clear of the toolbar. The painted
// foreground below the gate may continue behind the translucent buttons.
export function overview(box, width, height, top, bottom, tall) {
  const room = Math.max(1, height - top - bottom);
  const usable = bottom ? Math.max(1, room - (tall ? 36 : 32)) / (tall ? .845 : .83) : room;
  const k = Math.min(width / box.w, height / box.h, usable / box.h);
  const h = box.h * k;
  const y = top + Math.max(0, (room - h) / 2);
  return { k, cx: box.x + box.w / 2, cy: box.y + (height / 2 - y) / k, y };
}

export function mapOffset(box, height, k, cy, home) {
  // While the map is shorter than the screen it cannot pan vertically.
  // Interpolate the margin down to zero as the image fills the viewport.
  const gap = height - box.h * k;
  const fullGap = height - box.h * home.k;
  const y = gap >= 0
    ? (fullGap > .001 ? home.y * gap / fullGap : 0)
    : Math.max(gap, Math.min(0, height / 2 - (cy - box.y) * k));
  return y - box.y * k;
}
