// Fill the viewport at minimum zoom. Allow a little cropping in the sky,
// water and side foliage, keeping the outermost landmarks in the frame.
export function overview(box, width, height, top, bottom, tall) {
  const sx = width / box.w, sy = height / box.h;
  const cover = Math.max(sx, sy);
  const k = Math.min(cover, sy * (tall ? 1.035 : 1.14));
  const kx = Math.min(cover, sx * (tall ? 1.08 : 1.055));
  const extra = box.h * k - height;
  const margin = Math.max(0, (tall ? .101 : .155) * box.h * k - top - (tall ? 51 : 38));
  const crop = Math.min(margin, extra, (extra + bottom + (height <= 850 ? 72 : 0)) / 2);
  return { k, kx, cx: box.x + box.w / 2, cy: box.y + (height / 2 + crop) / k };
}

// At the zoom limit, always return to the same composition, even after
// a pinch near a corner. Release the pan smoothly as the user zooms in.
export function mapOffset(origin, span, viewport, scale, centre, homeScale, homeCentre) {
  const offset = viewport / 2 - (centre - origin) * scale;
  const start = viewport / 2 - (homeCentre - origin) * homeScale;
  const blend = Math.min(1, Math.max(0, (scale / homeScale - 1) * 8));
  const limit = start * (1 - blend);
  const lower = limit + (viewport - span * scale) * blend;
  return Math.max(lower, Math.min(limit, offset)) - origin * scale;
}
