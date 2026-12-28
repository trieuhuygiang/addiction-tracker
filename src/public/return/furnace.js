import { mist, dot } from './spirit.js?v=16.0.0';
import { rand, sat, ease, pulse, surface, noise, shine, plume, sparks, wash, wave } from './ether.js?v=16.0.0';
const { sin, cos, PI, abs, floor } = Math;
// Advect a turbulent temperature field. The two taps meet at the loop seam.
// Build only the frames that are used, capped at 48.
const frames = [];
function sheet(t) {
  const tick = floor(t * 25) % 48;
  if (frames[tick]) return frames[tick];
  const w = 128,
    h = 144,
    el = surface(w, h),
    c = el.getContext('2d'),
    data = c.createImageData(w, h);
  const phase = tick / 48;
  function field(x, y, rate) {
    return noise(x, y - rate * phase) * (1 - phase) + noise(x, y + rate * (1 - phase)) * phase;
  }
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k += 4) {
      const y = 1 - j / h,
        x = (i / w) * 2 - 1;
      const drift = (field(x * 2 + 17, y * 2, 5) - 0.5) * 0.71,
        edge = abs(x + 0.44 * drift * y),
        a = x + drift * (0.35 + 1.34 * y) + 0.23 * y * field(y * 3, 8, 5);
      const turbulence =
        field(3.4 * a + 8, y * 3.5, 6) * 0.59 +
        field(a * 10, y * 6, 11) * 0.26 +
        field(20 * a, y * 15, 22) * 0.11 +
        field(46 * a, y * 31, 37) * 0.04;
      const heat = sat(0.88 - y * 0.96 - edge * 0.52 + (turbulence - 0.52) * 1.38);
      data.data[k] = 255 * sat(heat * 4.1);
      data.data[k + 1] = 255 * sat(heat * 1.55 - 0.16);
      data.data[k + 2] = 255 * sat(heat * 1.8 - 0.82);
      data.data[k + 3] = 255 * sat(heat * 3.1) * ease(1, 0.76, edge) * ease(1, 0.8, y) * ease(0, 0.061, y);
    }
  c.putImageData(data, 0, 0);
  frames[tick] = el;
  return el;
}
function burn(c, x, y, w, h, t, opacity) {
  if (opacity < 0.01) return;
  c.save();
  c.globalAlpha *= sat(opacity);
  c.drawImage(sheet(t), x - w / 2, y - h, w, h);
  c.restore();
}
function embers(c, x, y, r, h, t, n, alpha) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const speed = 0.38 + 0.48 * rand(i),
      z = (t * speed + rand(5 * i)) % 1;
    const a = x + (rand(i + 9) - 0.5) * r * (1 + z) + sin(7 * z + i) * 21 * z,
      b = y - z * h * (0.5 + rand(i + 44) * 0.5);
    c.globalAlpha = sat(alpha * sin(z * PI));
    c.lineWidth = 0.7 + rand(i + 3) * 1.78;
    c.strokeStyle = i % 3 ? '#ffb735' : '#fff3a3';
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(a - 1.5 * cos(7 * z + i), b + speed * 5);
    c.stroke();
    if (i % 3 === 1) mist(c, a, b, 9, '#ff7708', 0.86, 1);
  }
  c.restore();
}
function pellet(c, u, t) {
  const q = ease(0.37, 0.76, u),
    v = pulse(u, 0.4, 0.64, 0.81, 0.987);
  if (!v) return;
  const x = 463 + 7 * sin(t * 2),
    y = 406 - 187 * q + 6 * sin(t * 3);
  shine(c, x, y, 185, '#ffbc51', v, 0.053);
  c.save();
  c.translate(x, y);
  c.globalAlpha = v;
  c.scale(0.4 + v * 0.6, 0.4 + v * 0.6);
  mist(c, 0, 0, 78, '#ffcb38', 0.89, 1);
  const gold = c.createRadialGradient(-6, -9, 1, 0, 0, 19);
  ['#ffffec', '#ffe981', '#ffad20', '#cb5808', '#7c250c', '#e98513', '#fff9bd'].forEach((color, i) =>
    gold.addColorStop(i / 6, color),
  );
  dot(c, 0, 0, 18.5, gold);
  dot(c, -6, -8, 2.6, 'white');
  c.save();
  c.beginPath();
  c.arc(0, 0, 18, 0, 2 * PI);
  c.clip();
  c.rotate(t * 0.6);
  c.strokeStyle = '#fff1acaa';
  c.lineWidth = 1.15;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(-18, 4 * i);
    c.bezierCurveTo(-5, 18 + 4 * i, 8, -17 + 4 * i, 20, i * 4);
    c.stroke();
  }
  c.restore();
  for (let j = 0; j < 33; j++) {
    const a = j * 2.4 + t * 2.4,
      z = (t * 0.48 + rand(j)) % 1,
      r = 34 + 47 * z;
    c.globalAlpha = v * sin(z * PI);
    dot(c, r * sin(a), r * 0.26 * cos(a) - 56 * z + 27, 0.7 + rand(j) * 1.4, '#fff6a2');
  }
  c.restore();
}
// Geometry measured on the actual lid, vents, rim and feet of painting 4.
const legs = new Path2D('M408 700Q436 706 460 705L457 732L461 751H405Z M493 704L536 699L543 751H488L495 728Z');
const openings = new Path2D(
  'M375 475L409 461L401 473Z M405 474Q416 460 430 468L417 475Z M428 474Q437 462 456 470L451 475Z M450 458L463 454L478 457L474 460Z M466 472Q474 463 487 469L481 475Z M491 475L497 466Q513 462 519 474Z M527 475L521 466L545 475Z',
);
const rim = new Path2D('M361 486 Q449 481 566 486 M356 501 Q458 498 583 502 M345 529 Q454 523 576 527');
const cap = new Path2D('M0 0H1672V941H0Z M432 451L443 430Q431 411 461 401Q491 411 477 430L488 451Z');
export function kiln(c, S, t) {
  const u = S.fx === 'fire' ? S.u : 0,
    heat = pulse(u, 0, 0.17, 0.64, 0.982),
    surge = pulse(u, 0.12, 0.31, 0.42, 0.72),
    light = S.prefs.light;
  const k = heat * (S.prefs.quiet ? 1 : 0.91 + 0.055 * sin(t * 11) + 0.034 * cos(t * 17));
  wash(c, '#1c1017', heat * 0.34);
  for (let j = 0; j < (light ? 4 : 9); j++) {
    const z = (t * 0.27 + j / 9) % 1;
    plume(
      c,
      419 + z * (59 * sin(z * 9 + t * 0.78) + 51),
      458 - z * 294,
      18 + 86 * z,
      31 + 73 * z,
      '#d3e4ae',
      sin(z * PI) * (0.097 + 0.24 * heat),
      0.62 * sin(6 * z + t),
    );
  }
  c.save();
  c.clip(legs);
  burn(c, 433, 751, 75, 68, t + .72, .93);
  burn(c, 515, 751, 75, 61, t + 1.52, .92);
  c.restore();
  mist(c, 472, 743, 98, '#ff7914', .23 + .05 * sin(8*t), .22);
  if (!heat) return;
  mist(c, 456, 488, 414, '#ff872b', 0.24 * k, 0.79);
  shine(c, 458, 467, 206, '#ff7c14', k * 0.42, 0.18);
  c.save();
  c.clip(cap, 'evenodd');
  for (const [x, w, offset] of [
    [426, 122, 0],
    [498, 111, 0.64],
    [458, 94, 1.32],
  ])
    burn(c, x, 474, w, (63 + 138 * surge) * (1 + 0.05 * sin(t * 7 + offset * 4)), t + offset, k);
  c.restore();
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = k * 0.71;
  c.fillStyle = '#ffb528';
  c.fill(openings);
  c.strokeStyle = '#ffad39';
  c.lineWidth = 1.2;
  c.stroke(rim);
  c.clip(openings);
  c.drawImage(sheet(t), 370, 433, 186, 46);
  c.restore();
  for (const a of [388, 418, 443, 478, 506, 535]) shine(c, a, 472, 25, '#ff830d', k * 0.68, 0.37);
  mist(c, 455, 503, 162, '#ff8a30', k * 0.19, 0.24);
  c.save();
  c.clip(legs);
  burn(c, 473, 745, 174, 85, t + 0.72, k * 0.89);
  c.restore();
  c.save();
  c.globalCompositeOperation = 'lighter';
  mist(c, 470, 732, 126, '#ff740a', 0.39 * k, 0.36);
  mist(c, 466, 762, 154, '#ff9420', 0.18 * k, 0.28);
  c.restore();
  for (let i = 0; i < 18; i++)
    mist(c, 327 + rand(i) * 268, 745 + rand(i + 66) * 82, 10 + rand(i + 30) * 43, '#ffa133', k * 0.24, 0.064);
  embers(c, 462, 466, 153, 355, t, light ? 22 : 69, k);
  pellet(c, u, t);
}
export function forge(c, S, t) {
  const u = S.u,
    v = sin(PI * u),
    low = S.prefs.light;
  burn(c, 210, 395, 117, 85, t, 0.63);
  shine(c, 215, 372, 133, '#ff750c', 0.46 + 0.05 * sin(8 * t));
  embers(c, 201, 397, 74, 128, t, low ? 8 : 20, 0.65);
  if (S.fx === 'hammer' && S.u >= 0.5) {
    const u = (S.u - 0.5) * 2;
    sparks(c, 409, 437, u, low ? 28 : 112, 1.2);
    shine(c, 409, 437, 276, '#ff8c26', (1 - u) ** 3 * (S.prefs.quiet ? 0.29 : 1));
    shine(c, 418, 715, 155, '#ff891b', (1 - u) ** 2 * 0.7, 0.14);
  }
  if (S.fx === 'temper' && S.u > 0.45) {
    const u = (S.u - 0.45) / 0.55;
    for (let j = 0; j < (low ? 6 : 19); j++) {
      const z = sat((u - rand(j) * 0.31) * 1.4);
      plume(
        c,
        843 + (rand(j + 7) - 0.5) * (98 + 172 * z) + 54 * sin(z * 3 + j) * z,
        587 - z * 286,
        34 + 119 * z,
        36 + 69 * z,
        '#d6fdff',
        0.7 * sin(z * PI),
        0.72 * cos(j + z * 3),
      );
    }
    for (let i = 0; i < 3; i++) {
      const z = sat((u - i * 0.11) * 1.4);
      wave(c, 842, 589, z * 226, 0.17, '#cff7ff', (1 - z) * v, t + i);
    }
    shine(c, 833, 586, 156, '#fff4e1', (1 - u) * 0.58);
  }
}
