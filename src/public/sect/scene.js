import { tr } from '/js/language.js';
// The map uses world coordinates. Only labels and atmospherics use screen pixels.
export const climates = [
  tr('Trời quang'),
  tr('Mưa'),
  tr('Tuyết'),
  tr('Lôi vũ'),
  tr('Mưa sao băng'),
  tr('Nhật thực'),
  tr('Nguyệt thực'),
  tr('Linh khí bạo phát'),
];
const sites = [
  [958, 910, 211],
  [960, 478, 343],
  [664, 280, 179],
  [635, 598, 219],
  [1350, 467, 200],
  [407, 468, 227],
  [371, 750, 236],
  [1530, 712, 201],
  [154, 545, 190],
  [361, 247, 170],
  [665, 854, 192],
  [1230, 838, 208],
  [1733, 500, 196],
  [947, 727, 194],
  [1268, 238, 183],
  [1212, 624, 173],
  [1548, 275, 188],
];
const order = sites.map((_, i) => i).sort((a, b) => sites[a][1] - sites[b][1]);
const paths = [
  [0, 13],
  [1, 13],
  [3, 1],
  [15, 1],
  [4, 1],
  [1, 2],
  [7, 4],
  [5, 3],
  [6, 10],
  [0, 11],
  [0, 10],
  [11, 7],
  [4, 12],
  [9, 5],
  [9, 2],
  [8, 5],
  [8, 6],
  [14, 1],
  [16, 4],
  [16, 14],
  [13, 11],
  [13, 10],
  [15, 4],
];
const colors = [
  '#fece73',
  '#ffdb80',
  '#86ffec',
  '#ff9951',
  '#fff2b0',
  '#90eeff',
  '#ff9ddf',
  '#ff9764',
  '#ffdd6e',
  '#8bcfff',
  '#ff8463',
  '#ffd373',
  '#a999ff',
  '#5cfdea',
  '#cf8cff',
  '#ffbdde',
  '#f8e595',
];
const { sin, cos, PI, max, min, abs, hypot, floor } = Math,
  TAU = PI * 2;
const clamp = (n, l, h) => max(l, min(n, h));
const rand = (i) => {
  const x = sin(i * 632.82 + 2.1) * 11887;
  return x - floor(x);
};
const cache = new Map();
function texture(key) {
  if (!cache.has(key)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = key.startsWith('/') ? key : '/sect/art/' + key + '.webp';
    cache.set(key, image);
  }
  const img = cache.get(key);
  return img.complete && img.naturalWidth ? img : null;
}
export function createScene(canvas, data, audio, time, go, petClick, stop) {
  const g = canvas.getContext('2d', { alpha: false }),
    status = document.getElementById('atmo');
  const cam = { x: 950, y: 547, z: 1 },
    pointers = new Map();
  let W,
    H,
    D,
    t = 0,
    last = 0,
    phase = -1,
    climate = -1,
    day,
    weather,
    night,
    festival,
    light = false,
    world,
    me,
    land,
    level,
    forcedHour = -1,
    forcedSky = -1;
  let preview = 0,
    aim = { ...cam },
    back = null,
    hover = -1,
    boxes = [],
    drag = null,
    pinch = 0,
    pop = null,
    flash = 0;
  const fitScale = () => min(W / 1910, H / 1110);
  const home = () => ({
    x: 950,
    y: 558,
    z: max(fitScale(), min(H / 1140, W / 573), min(W / 1910, H / 1080)),
  });
  const sx = (x) => (x - cam.x) * cam.z + W / 2,
    sy = (y) => (y - cam.y) * cam.z + H / 2;
  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    D = min(light ? 1 : 1.65, window.devicePixelRatio || 1);
    canvas.width = W * D;
    canvas.height = H * D;
    aim = home();
    Object.assign(cam, aim);
  }
  window.addEventListener('resize', resize);
  resize();
  function bound() {
    aim.z = clamp(aim.z, fitScale() * 0.94, max(2.1, fitScale() * 2.4));
    const dx = max(60, 1100 - W / 2 / aim.z),
      dy = max(60, 699 - H / 2 / aim.z);
    aim.x = clamp(aim.x, 950 - dx, 950 + dx);
    aim.y = clamp(aim.y, 547 - dy, 547 + dy);
  }
  function zoom(step, x = W / 2, y = H / 2) {
    const old = aim.z;
    aim.z *= step;
    bound();
    aim.x += (x - W / 2) * (1 / old - 1 / aim.z);
    aim.y += (y - H / 2) * (1 / old - 1 / aim.z);
    bound();
  }
  function focus(i) {
    if (!back) back = { ...aim };
    const [x, y] = sites[i],
      z = max(aim.z * 1.17, min(1.95, H / 480, (W > 740 ? W - 441 : W) / 382));
    aim = { x: x + (W > 740 ? 226 / z : 0), y: y + (W > 740 ? 0 : (H * 0.18) / z), z };
    hover = i;
  }
  function restore() {
    if (back) {
      aim = back;
      back = null;
    }
    hover = -1;
  }
  function hit(x, y) {
    for (let k = boxes.length - 1; k >= 0; k--) {
      const [i, l, u, r, d] = boxes[k];
      if (x >= l && x <= r && y >= u && y <= d) return i;
    }
    return -1;
  }
  canvas.onwheel = (e) => {
    e.preventDefault();
    if (!pop) zoom(Math.exp(-clamp(e.deltaY, -130, 130) * 0.0017), e.clientX, e.clientY);
  };
  const gap = () => {
    const [a, b] = pointers.values();
    return max(1, hypot(a.x - b.x, a.y - b.y));
  };
  canvas.onpointerdown = (e) => {
    if (pop || !world) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) pinch = gap();
    drag = { x: e.clientX, y: e.clientY, moved: pointers.size > 1 };
    canvas.style.cursor = 'grabbing';
  };
  canvas.onpointermove = (e) => {
    const x = e.clientX,
      y = e.clientY;
    if (!pointers.has(e.pointerId)) {
      const a = hit(x, y);
      if (a !== hover && a !== -1) audio.hover();
      hover = a;
      canvas.style.cursor = a !== -1 ? 'pointer' : 'grab';
      return;
    }
    const prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, { x, y });
    if (pointers.size === 2) {
      const [a, b] = pointers.values(),
        d = gap();
      zoom(d / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = d;
    } else if (drag && (drag.moved || hypot(x - drag.x, y - drag.y) > 5)) {
      drag.moved = true;
      hover = -1;
      aim.x -= (x - prev.x) / aim.z;
      aim.y -= (y - prev.y) / aim.z;
      bound();
    }
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    if (!preview && !pointers.size && drag && !drag.moved && e.type === 'pointerup') {
      const i = hit(e.clientX, e.clientY);
      if (i === 17) {
        audio.cry(world.keeper);
        flash = performance.now() + 1700;
        petClick();
      } else if (i >= 0) {
        audio.tap();
        go(i);
      }
    }
    if (!pointers.size) drag = null;
    canvas.style.cursor = 'grab';
  };
  canvas.onpointerleave = () => (hover = -1);
  canvas.onkeydown = (e) => {
    if (e.key.startsWith('Arrow')) {
      aim.x += (95 / aim.z) * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft'));
      aim.y += (95 / aim.z) * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'));
      bound();
      e.preventDefault();
    }
  };
  function draw(key, x, y, width, height = width, opacity = 1, hot = false) {
    const a = texture(key);
    if (!a) return;
    const sc = min(width / a.width, height / a.height),
      w = a.width * sc,
      h = a.height * sc;
    if (hot) {
      g.shadowBlur = 22 * D;
      g.shadowColor = hot === true ? '#fff3a0' : hot;
    }
    g.globalAlpha = opacity;
    g.drawImage(a, x - w / 2, y - h / 2, w, h);
    g.globalAlpha = 1;
    if (hot) {
      g.shadowBlur = 0;
    }
  }
  function disk(x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, max(0.1, r), 0, TAU);
    g.fill();
  }
  function glow(x, y, r, color, alpha = 0.7) {
    if (r <= 0) return;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + '00');
    g.globalAlpha = alpha;
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalAlpha = 1;
  }
  function path(points, color, width = 1, fill = false) {
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    if (fill) {
      g.closePath();
      g.fillStyle = color;
      g.fill();
    } else {
      g.lineWidth = width;
      g.strokeStyle = color;
      g.stroke();
    }
  }
  // A diffuse halo and drifting crescents. Leave the centre clear for the artwork.
  function aura(x, y, r, speed, tint, flat) {
    const mist = tint + '00';
    const phase = t * speed + r * 0.003;
    const radius = r * (0.94 + 0.015 * sin(t * 0.83 + phase));
    const width = clamp(r * 0.014, 1.2, 3.5);
    g.save();
    g.translate(x, y);
    g.scale(1, flat);
    const halo = g.createRadialGradient(0, 0, radius * 0.78, 0, 0, radius * 1.18);
    halo.addColorStop(0, mist);
    halo.addColorStop(0.38, tint + '24');
    halo.addColorStop(0.55, tint + '70');
    halo.addColorStop(0.68, tint + '28');
    halo.addColorStop(1, mist);
    g.beginPath();
    g.arc(0, 0, radius, 0, TAU);
    g.lineWidth = radius * 0.44;
    g.strokeStyle = halo;
    g.stroke();

    // Fade both ends of each arc, with slightly different orbital speeds.
    const strands = light ? 1 : 3;
    for (let j = 0; j < strands; j++) {
      const angle = phase * (1.4 + j * 0.26) + j * 2.24;
      const orbit = radius * (1 + 0.035 * sin(t * 0.79 + j * 3.7));
      const span = 1.18 - j * 0.18;
      const extent = orbit * sin(span);
      g.save();
      g.rotate(angle);
      const veil = g.createLinearGradient(0, -extent, 0, extent);
      veil.addColorStop(0, mist);
      veil.addColorStop(0.36, tint + '90');
      veil.addColorStop(0.61, '#fffffff2');
      veil.addColorStop(0.76, tint + 'cb');
      veil.addColorStop(1, mist);
      g.strokeStyle = veil;
      g.beginPath();
      g.arc(0, 0, orbit, -span, span);
      if (!light) {
        g.globalAlpha = 0.16;
        g.lineWidth = width * 4;
        g.stroke();
      }
      g.globalAlpha = 0.85 - j * 0.13;
      g.lineWidth = width * (1.15 - j * 0.23);
      g.stroke();
      g.restore();
    }
    g.restore();
  }
  function environment(now) {
    const hour = new Date(now).getHours(),
      s = floor(now / 300000),
      chance = rand(s);
    let a =
      forcedHour !== -1 ? forcedHour : hour < 5 || hour >= 19 ? 3 : hour < 9 ? 0 : hour < 16 ? 1 : 2;
    const b =
      forcedSky !== -1
        ? forcedSky
        : chance < 0.57
          ? 0
          : chance < 0.71
            ? 1
            : chance < 0.78
              ? 2
              : chance < 0.84
                ? 3
                : chance < 0.9
                  ? 4
                  : chance < 0.93
                    ? a === 3
                      ? 6
                      : 5
                    : 7;
    if (b === 6) a = 3;
    if (b === 5 && a === 3) a = 1;
    if (a !== phase || b !== climate || festival !== world.festival > now) {
      phase = a;
      climate = b;
      audio.day(a);
      festival = world.festival > now;
      status.textContent =
        [tr('Bình minh'), tr('Ban ngày'), tr('Hoàng hôn'), tr('Đêm trăng')][a] +
        '  ·  ' +
        (festival ? tr('Tử Khí Đông Lai') : climates[b]);
    }
    day = a;
    weather = b;
    night = a === 3 || b === 5;
  }
  function sky() {
    const bg = texture('land' + land);
    g.fillStyle = '#163749';
    g.fillRect(0, 0, W, H);
    if (bg) {
      const z = max(W / bg.width, H / bg.height) * 1.028 * (1 + max(0, cam.z - home().z) * 0.09);
      const w = bg.width * z,
        h = bg.height * z;
      g.drawImage(
        bg,
        clamp((W - w) / 2 + (950 - cam.x) * 0.21, W - w, 0),
        clamp((H - h) * 0.18 + (547 - cam.y) * 0.09, H - h, 0),
        w,
        h,
      );
    }
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, ['#ffb05735', '#319ffa4d', '#f4632e9c', '#030b32ec'][day]);
    grad.addColorStop(0.55, ['#fff0ce18', '#21bdc00d', '#ff942a33', '#0a1c4bb8'][day]);
    grad.addColorStop(1, night ? '#06213aaf' : '#06294230');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    if (weather === 3 || weather === 5 || festival) {
      g.fillStyle = festival ? '#a743e453' : '#0718378f';
      g.fillRect(0, 0, W, H);
    }
    const x = W * (W < 600 ? 0.77 : 0.674) + (950 - cam.x) * 0.04,
      y = H * (W < 600 ? 0.15 : 0.117);
    if (night || level >= 8 || weather === 4) {
      for (let j = 0; j < (light ? 70 : 450); j++) {
        const u = rand(j),
          v = rand(j + 235);
        g.globalAlpha = 0.55 + 0.38 * sin(t * 1.4 + j);
        disk(
          W * u,
          H * (j % 2 ? v * 0.48 : 0.18 + sin(u * 6 + t * 0.03) * 0.11 + v * v * 0.11),
          0.4 + rand(j + 80) * 1.2,
          '#fff7dd',
        );
      }
      g.globalAlpha = 1;
    }
    if (night || weather === 5) {
      const r = min(W, H) * 0.037;
      glow(x, y, r * 3.8, weather === 6 ? '#ff6747' : '#fff5cc');
      disk(x, y, r + 1, '#ffebb7');
      disk(x, y, r, weather === 6 ? '#ad412d' : weather === 5 ? '#091831' : '#fffff4');
      if (weather === 6) disk(x + r * 0.38, y - r * 0.17, r * 0.91, '#300f28');
    } else {
      glow(x, y, H * 0.16, day === 2 ? '#ff9840' : '#fff3b3', 0.74);
      if (land !== 0) disk(x, y, H * 0.022, '#fff5c7');
    }
    if (level >= 7 || (day === 1 && !night))
      for (let i = 0; i < (level >= 7 ? 13 : 4); i++) {
        const a = (i * 113 + t * 5) % (W * 1.4);
        path(
          [a, 0, a + 12, 0, a - H * 0.37, H * 0.8, a - H * 0.55, H * 0.8],
          level >= 7 ? '#fff6bc28' : '#fff6bc10',
          1,
          true,
        );
      }
  }
  function mist(front) {
    if (light) return;
    const count = front ? 5 : 9;
    for (let i = 0; i < count; i++) {
      const w = W * 0.48 + 150;
      const a =
        ((i * 713 + t * (front ? 8 : 3) + (950 - cam.x) * (front ? 0.58 : 0.2) + 4000 * (W + w)) %
          (W + w)) -
        w / 2;
      draw(
        'leaf0',
        a,
        H * ((front ? 0.74 : 0.21) + rand(i + 93) * (front ? 0.32 : 0.51)) + (547 - cam.y) * 0.08,
        w,
        H * 0.31,
        (night ? 0.085 : day === 0 ? 0.37 : 0.23) * (front ? 0.68 : 1),
      );
    }
  }
  function bridge(i, j) {
    const [ax, ay] = sites[i],
      [bx, by] = sites[j];
    const x = sx(ax),
      y = sy(ay + 26),
      dx = (bx - ax) * cam.z,
      dy = (by - ay) * cam.z;
    if (max(x, x + dx) < 0 || min(x, x + dx) > W) return;
    function point(a) {
      return [x + dx * a, y + dy * a - 25 * cam.z * sin(PI * a)];
    }
    g.save();
    g.lineCap = 'round';
    const pts = [];
    for (let k = 0; k <= 22; k++) pts.push(...point(k / 22));
    const z = cam.z;
    path(pts, '#193b42ad', 17 * z);
    path(pts, '#976f43', 13 * z);
    path(pts, '#e5cc99', 9 * z);
    if (!light) {
      for (let k = 1; k < 22; k++) {
        const [u, v] = point(k / 22);
        path([u - 4 * z, v + 2 * z, u + 4 * z, v - 3 * z], '#65523b93', z);
        if (k % 2 === 0) path([u, v - 3 * z, u, v - 13 * z], '#89522e', 2 * z);
      }
      path(
        pts.map((n, k) => (k % 2 ? n - 12 * z : n)),
        '#ffdfa3',
        1.6 * z,
      );
    }
    if (level >= 4 || night) {
      path(pts, '#9affebcf', 2 * z);
      const [u, v] = point((t * 0.14 + j * 0.31) % 1);
      glow(u, v, 13 * z, '#5dffeb');
      disk(u, v, 2.2 * z, '#e7ffff');
    }
    if (level >= 5) draw('leaf0', x + dx / 2, y + dy / 2, 127 * z, 58 * z, 0.52);
    g.restore();
  }
  function fall(x, y, width, len) {
    const grad = g.createLinearGradient(x, y, x, y + len);
    grad.addColorStop(0, '#e4ffffcc');
    grad.addColorStop(1, '#81f3ff00');
    path(
      [x - width * 0.5, y, x + width * 0.5, y, x + width, y + len, x - width, y + len],
      grad,
      0,
      true,
    );
    if (light) return;
    for (let j = 0; j < 18; j++) {
      const p = (rand(j) + t * (0.7 + rand(j + 35))) % 1,
        h = p * len;
      const xx = x + (rand(j + 776) - 0.5) * width * (1 + p * 0.45);
      path([xx, y + h, xx, y + h + len * 0.13], grad, 1.6);
    }
  }
  function tree(i, x, y, d) {
    g.save();
    g.translate(x, y);
    g.rotate((light ? 0 : 0.025) * sin(t * 1.27 + x));
    draw('leaf' + i, 0, -d * 0.42, d, d, 0.94);
    g.restore();
  }
  function title(s, x, y, hot, accent = false) {
    const fs = clamp(17 * cam.z, innerWidth < 620 ? 12 : 13, 19) + (hot ? 2 : 0);
    g.font = '600 ' + fs + 'px "Be Vietnam Pro",serif';
    const r = g.measureText(s).width / 2 + 14,
      b = fs * 0.88;
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.moveTo(-r - 6, 0);
    g.lineTo(-r + 3, -b);
    g.lineTo(r - 3, -b);
    g.lineTo(r + 6, 0);
    g.lineTo(r - 3, b);
    g.lineTo(-r + 3, b);
    g.closePath();
    g.fillStyle = hot ? '#81401bf5' : accent ? '#154941f5' : '#071e2ae8';
    g.fill();
    g.lineWidth = hot ? 2 : 1;
    g.strokeStyle = hot ? '#fff6be' : accent ? '#aaffdb' : '#d8bb7e';
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = hot ? '#fffef3' : '#ffedbe';
    g.fillText(s, 0, 0.7);
    for (const a of [-r, r]) disk(a, 0, 1.9, '#ffda89');
    g.restore();
    return [x - r - 4, y - b - 5, x + r + 4, y + b + 5];
  }
  function place(i) {
    const [px, py, size] = sites[i],
      z = cam.z;
    const x = sx(px),
      y = sy(py) + (light ? 0 : sin(t * 0.66 + i) * 2 * z);
    const up = world.buildings[i] - 1,
      hot = i === hover;
    const d = size * z * (1 + up * 0.026 + (hot ? 0.08 : 0)) * (level === 1 && i !== 1 ? 0.94 : 1);
    if (x + d < 0 || y + d < 0 || x - d > W || y - d > H) return;
    const key = level === 1 && i === 0 ? 20 : level < 3 && i === 1 ? 21 : i;
    if (level >= 3 && (i === 8 || i === 2 || i === 6)) fall(x, y + d * 0.35, d * 0.1, d * 0.9);
    if (i === 13 || up > 0 || (level > 3 && [0, 1, 14].includes(i)))
      aura(x, y + d * 0.22, d * 0.61, 0.07 + up * 0.01, colors[i], 0.35);
    if (hot || up > 0) glow(x, y, d * 0.78, colors[i], 0.6);
    draw('site' + key, x, y, d, d, 1, hot ? colors[i] : false);
    if (night || up > 0 || i === 3) {
      for (const side of [-1, 1]) {
        const u = x + side * d * 0.195,
          v = y - d * 0.01;
        glow(u, v, d * 0.128, i === 14 ? colors[i] : '#ffac39', 0.88);
        disk(u, v, max(1, d * 0.019), '#ffed9a');
      }
    }
    if (i === 13) aura(x, y - d * 0.072, d * 0.35, -0.18 - 0.01 * world.ward, '#aaffef', 0.34);
    if (!light && i === 14 && t % 6 < 0.36) bolt(x, y - d * 0.04, d * 0.9);
    if (!light)
      for (let j = 0; j < 5 + up; j++) {
        const p = (rand(i + j) + t * (i === 3 ? 0.68 : 0.27)) % 1;
        const u = x + (rand(i * 10 + j + 73) - 0.5) * d * 0.85 + sin(p * 7) * 5,
          v = y - d * (p * 0.6 - 0.15);
        g.globalAlpha = sin(PI * p);
        disk(u, v, 1.3 + rand(i + j), colors[i]);
      }
    g.globalAlpha = 1;
    boxes.push([i, x - d * 0.42, y - d * 0.38, x + d * 0.42, y + d * 0.38]);
    if (hot || z > 0.49 || (i === 1 && z > 0.3))
      boxes.push([
        i,
        ...title(
          data.sites[i] + (hot ? '  ·  ' + (up + 1) : ''),
          x,
          y + d * (i === 1 ? 0.33 : 0.36),
          hot,
          i === 1,
        ),
      ]);
  }
  function terrain() {
    const z = cam.z;
    if (level >= 4)
      for (const [x, y] of [
        [295, 632],
        [1567, 524],
        [695, 154],
      ])
        aura(sx(x), sy(y), 58 * z, 0.22, '#b4ffec', 0.49);
    if (level >= 7)
      for (const sign of [-1, 1]) {
        const x = sx(950 + sign * 358),
          y = sy(510);
        path([x - 32 * z, y, x + 32 * z, y, x + 133 * z, 0, x - 120 * z, 0], '#ffee9945', 1, true);
        draw('site19', x, y, 142 * z);
      }
    if (level === 10)
      for (let b = 0; b < 7; b++) {
        const a = (b * TAU) / 7 + t * 0.08;
        const x = sx(950 + cos(a) * 845),
          y = sy(480 + sin(a) * 399);
        aura(x, y, 106 * z, 0.13, '#efc5ff', 1);
        glow(x, y, 134 * z, '#af71ff', 0.6);
        draw('site17', x, y, 173 * z);
      }
    if (level >= 6)
      for (const [x, y, d, k] of [
        [581, 123, 159, 18],
        [1420, 131, 176, 19],
        [1732, 876, 204, 18],
        [225, 910, 226, 19],
      ])
        draw('site' + k, sx(x), sy(y) + 6 * sin(t * 0.53 + x), d * z);
    if (level >= 8) draw('site17', sx(965), sy(185), 394 * z);
    if (level >= 9) for (let i = 0; i < 5; i++) draw('site18', sx(347 + 288 * i), sy(58), 180 * z);
    if (level === 10) aura(sx(950), sy(508), 938 * z, 0.03, '#ffeca5', 0.53);
    if (level < 3) for (let i of [0, 1]) draw('site22', sx(i ? 1786 : 149), sy(i ? 697 : 320), 188 * z);
    if (level > 1) {
      draw('site23', sx(213), sy(874), 212 * z);
      tree(3, sx(747), sy(991), 188 * z);
    }
    if (level >= 5) draw('site23', sx(1615), sy(888), 243 * z);
    for (const [i, j] of paths)
      if (level >= 5 || (level >= 3 && i % 2 === 0) || [0, 1, 3, 5, 15].includes(i)) bridge(i, j);
    for (const i of order) place(i);
    tree(1, sx(30), sy(1030), 439 * z);
    tree(2, sx(1841), sy(1025), 452 * z);
    for (let i = 0; i < 4; i++)
      tree(i % 2 ? 2 : 3, sx(i % 2 ? 1860 + i * 41 : 35 - i * 42), sy(1090), 279 * z);
  }

  function bolt(x, y, d) {
    const pts = [x, y];
    for (let k = 1; k < 10; k++)
      pts.push(x + (rand(floor(t * 14) + k * 28) - 0.5) * d * 0.25, y - (d * k) / 9);
    path(pts, '#9664ff88', 7);
    path(pts, '#f5f7ff', 2);
  }
  function lotus(x, y, r, a) {
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    for (let j = -3; j <= 3; j++) {
      g.save();
      g.rotate(j * 0.454);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-0.55, -0.48, 0, -1.1);
      g.quadraticCurveTo(0.55, -0.48, 0, 0);
      g.fillStyle = a;
      g.fill();
      g.lineWidth = 0.035;
      g.strokeStyle = '#ffe5cb';
      g.stroke();
      g.restore();
    }
    g.restore();
    glow(x, y, r * 0.64, '#fff6a4');
  }
  function climateFX() {
    if (light) return;
    if (weather === 1 || weather === 2 || weather === 3) {
      const snow = weather === 2;
      for (let n = 0; n < (snow ? 112 : 241); n++) {
        const d = rand(n + 573),
          a = (n * 43 + t * (snow ? 12 : 85)) % (W + 40),
          b = (rand(n + 17) * H + t * (1 + d) * (snow ? 40 : 496)) % (H + 40);
        if (snow) disk(a + sin(t + n) * 9, b, d * 2 + 0.65, '#ffffffba');
        else path([a, b, a - 3, b + 14 + 12 * d], '#d3fbff91', 1);
      }
      if (weather === 3 && t % 5.4 < 0.19) {
        g.fillStyle = '#faf4ff3f';
        g.fillRect(0, 0, W, H);
        bolt(W * rand(floor(t / 5.4)), H * 0.7, H * 0.76);
      }
    }
    if (weather === 4)
      for (let i = 0; i < 9; i++) {
        const a = (t * 0.46 + i * 0.31) % 1;
        const x = W * rand(i + 456) - a * W * 0.51,
          y = a * H;
        path([x, y, x + 58, y - 49], '#fff2aa8c', 1.4);
        glow(x, y, 9, '#ffda8e');
        disk(x, y, 2, 'white');
      }
    if (festival)
      for (let j = 0; j < 18; j++)
        lotus(
          W * rand(j + 36),
          H * (0.35 + rand(j + 17) * 0.6) + sin(t + j) * 6,
          7 + rand(j + 5) * 11,
          '#d762f270',
        );
    const n = weather === 7 ? 210 : level * 7 + (night ? 51 : 18);
    for (let j = 0; j < n; j++) {
      const a = (t * (weather === 7 ? 0.25 : 0.039) + rand(j)) % 1;
      const x = W * rand(j + 70) + sin(j + t * 0.7) * 30,
        y = H * (1 - a);
      const c = weather === 7 ? '#93ffdf' : night ? '#ffff88' : '#fffbd3';
      if (night || j % 2 === 0) glow(x, y, 9, c, 0.4);
      g.globalAlpha = sin(PI * a);
      disk(x, y, 1.3 + rand(j) * 1.3, c);
    }
    g.globalAlpha = 1;
  }
  // Joint positions are normalized to each species' painted silhouette.
  const joints = [
    [0.68, 0.61, 0.38],
    [0.73, 0.54, 0.39],
    [0.39, 0.51, 0.62],
    [0.72, 0.57, 0.32],
    [0.72, 0.51, 0.42],
    [0.34, 0.58, 0.62],
    [0.4, 0.5, 0.56],
    [0.34, 0.58, 0.66],
    [0.46, 0.65, 0.53],
    [0.43, 0.48, 0.56],
    [0.68, 0.58, 0.41],
    [0.67, 0.56, 0.4],
  ];
  const eyes = [
    [0.168, 0.4, 0.133, 0.34, 0.134, 0.36],
    [0.26, 0.29, 0.16, 0.35, 0.16, 0.34],
    [0.14, 0.43, 0.12, 0.41, 0.125, 0.4],
    [0.16, 0.55, 0.13, 0.53, 0.13, 0.55],
    [0.15, 0.37, 0.13, 0.32, 0.14, 0.29],
    [0.13, 0.37, 0.12, 0.36, 0.13, 0.38],
    [0.13, 0.5, 0.14, 0.55, 0.13, 0.52],
    [0.17, 0.52, 0.11, 0.52, 0.13, 0.44],
    [0.16, 0.53, 0.12, 0.44, 0.13, 0.5],
    [0.17, 0.43, 0.14, 0.32, 0.13, 0.37],
    [0.15, 0.43, 0.16, 0.33, 0.14, 0.3],
    [0.16, 0.42, 0.14, 0.37, 0.15, 0.38],
  ];
  function creature(i, f, x, y, d, bow = 0, react = false) {
    const key = 'beast' + i + '-',
      body = texture(key + f),
      wing = texture(key + 3);
    if (!body) return;
    const tint = data.beasts[i].color,
      scale = d / max(body.width, body.height),
      w = body.width * scale,
      h = body.height * scale;
    const flying = [2, 5, 6, 7, 9].includes(i);
    const [px, py, power] = joints[i];
    const breath = light ? 0 : sin(t * (1.6 + i * 0.093)),
      beat = light ? 0 : sin(t * (flying ? 3.4 : 1.62) + i);
    const rise = react && !light ? abs(sin(t * 4)) * 0.036 * d : 0;
    g.save();
    g.translate(x, y - rise);
    glow(0, 0, d * 0.69, tint, 0.48);
    if (f === 2 || react) aura(0, h * 0.38, d * 0.63, 0.19, tint, 0.31);
    if (i === 3 || i === 11 || i === 7) aura(0, 0, d * 0.48, -0.15, tint, 1);
    if (i === 1 && (t % 4 < 0.4 || react) && !light) bolt(d * 0.22, h * 0.35, h);
    if (!light)
      for (let k = 0; k < 15 + f * 9; k++) {
        const z = (rand(k) + t * 0.43) % 1,
          a = k * 0.94 + t;
        const u = cos(a) * d * (0.47 + z * 0.17),
          v = sin(a) * h * 0.45 - z * d * 0.18;
        g.globalAlpha = sin(z * PI);
        disk(u, v, d * (0.004 + 0.005 * z), i === 4 ? colors[k % 17] : tint);
        if ([2, 5, 7].includes(i))
          path([u, v, u + z * d * 0.05, v - d * z * 0.09], k % 2 ? '#ffce57' : '#ff6d20', 2);
      }
    g.globalAlpha = 1;
    g.rotate(-bow * 0.26 + breath * 0.014);
    g.translate(-w / 2, -h / 2);
    // Keep the feet anchored as the shoulders rise. Rotate the free limb about its joint.
    g.translate(0, h);
    g.scale(1, 1 + breath * 0.016);
    g.translate(0, -h);
    function limb() {
      if (!wing) return;
      g.save();
      g.translate(px * w, py * h);
      g.rotate(beat * (flying ? 0.32 : 0.23) + (i === 1 ? 0.53 : i === 8 ? -0.29 : 0));
      const k = (power * d) / max(wing.width, wing.height),
        ww = k * wing.width,
        hh = k * wing.height;
      const lift = flying ? 0.87 + 0.13 * cos(t * 3.4 + i) : 1;
      g.scale(1, lift);
      g.drawImage(wing, -ww * 0.09, -hh * 0.89, ww, hh);
      g.restore();
    }
    if (!flying) limb();
    g.drawImage(body, 0, 0, w, h);
    if (flying) limb();
    const ex = eyes[i][f * 2] * w,
      ey = eyes[i][f * 2 + 1] * h;
    const blink = light ? 1 : clamp(abs(((t + i * 0.37) % 4.33) - 2.6) * 8, 0, 1);
    g.save();
    g.translate(ex, ey);
    g.scale(1, 0.16 + 0.84 * blink);
    glow(0, 0, d * 0.025, tint, 0.78);
    disk(0, 0, d * 0.005, blink < 0.4 ? '#382e24' : '#fff8b0');
    g.restore();
    g.restore();
  }
  function power(i, r, tint) {
    // Separate elemental choreography for each call and skill preview.
    switch (i) {
      case 0:
      case 9:
        for (let j = 0; j < 85; j++) {
          const a = rand(j) * W - W / 2,
            b = ((rand(447 + j) + t * 1.3) % 1) * H - H * 0.5;
          path([a, b, a - 7, b + 33], tint + 'bf', 1.5);
        }
        if (i === 9)
          for (let n = 0; n < 6; n++)
            draw(
              'leaf0',
              sin(t * 1.2 + n) * r * 1.45,
              cos(t * 0.75 + n) * r * 0.85,
              1.05 * r,
              0.7 * r,
              0.42,
            );
        break;
      case 1:
        for (let k = -1; k <= 1; k++) bolt(k * r * 0.7, r, r * 2.9);
        break;
      case 2:
      case 5:
        for (let k = 0; k < 74; k++) {
          const b = (rand(k) + t * 0.55) % 1,
            q = r * (rand(k + 826) - 0.5) * 3;
          const x = q + 0.1 * r * sin(t * 4 + k),
            y = r * (1.3 - b * 2);
          g.globalAlpha = 1 - b;
          path(
            [
              x - r * 0.11,
              y,
              x + r * 0.05,
              y,
              x + r * 0.13,
              y - r * 0.12,
              x,
              y - r * (0.35 + 0.15 * cos(t + k)),
            ],
            k % 2 ? tint : '#ffd272',
            1,
            true,
          );
        }
        g.globalAlpha = 1;
        if (i === 5) glow(0, 0, r * 1.6, '#ffb21a', 0.83);
        break;
      case 3:
        for (let j = 0; j < 4; j++) aura(0, 0, r * (0.75 + j * 0.23), 0.15 * (j % 2 ? -1 : 1), tint, 1);
        break;
      case 4:
        for (let j = 0; j < 7; j++) {
          g.strokeStyle = colors[j + 3];
          g.lineWidth = 5;
          g.beginPath();
          g.arc(0, r * 0.63, r * 1.64 - j * 7, PI, TAU);
          g.stroke();
        }
        break;
      case 6:
        for (let j = 0; j < 7; j++) {
          const points = [];
          for (let k = 0; k <= 60; k++) {
            const x = ((k - 30) * W) / 60;
            points.push(x, 0.64 * r + sin((6 * x) / W + t + j * 0.6) * r * 0.31 + j * 13);
          }
          path(points, tint, 3);
        }
        break;
      case 7:
        glow(0, 0, r * 2.7, '#ff5907');
        disk(0, 0, r, '#ffef999b');
        for (let j = 0; j < 24; j++) {
          g.rotate(TAU / 24);
          path([r, -3, r * 1.6, 0, r, 3], '#ffdd88', 1, true);
        }
        break;
      case 8:
        for (let j = 0; j < 28; j++)
          lotus(
            (rand(j) * 2 - 1) * r * 1.8,
            r * (1.4 - ((t * 0.3 + rand(j + 24)) % 1) * 2.8),
            r * 0.12,
            '#f287ffcf',
          );
        break;
      case 10:
        aura(0, 0, r * 1.56, 0.17, tint, 0.75);
        for (let j = 0; j < 29; j++) {
          const a = rand(j) * TAU + t * (0.21 + rand(j + 35) * 0.13);
          const distance = r * (1.47 + 0.12 * sin(t + j));
          const u = cos(a) * distance,
            v = sin(a) * distance * 0.75;
          glow(u, v, 12 + 5 * sin(t * 1.4 + j), tint);
          disk(u, v, 1.8, '#fff');
        }
        break;
      case 11:
        for (let j = 0; j < 4; j++)
          aura(0, r * 0.4, r * (0.6 + ((t * 0.64 + j * 0.25) % 1) * 2), -0.11, tint, 0.42);
    }
  }
  function guardian() {
    const i = world.keeper,
      f = world.stable[i].form;
    const arc = light ? 0 : clamp(((t % 42) - 26) / 16, 0, 1) * TAU;
    const x = sx(951 + sin(arc) * 589 + sin(t * 0.57) * 22),
      y = sy(184 + (1 - cos(arc)) * 201 + sin(t * 1.66) * 9);
    const d = [233, 305, 399][f] * cam.z * (hover === 17 ? 1.09 : 1);
    if (x + d < 0 || x - d > W || y + d < 0 || y - d > H) return;
    creature(i, f, x, y, d, 0, hover === 17 || flash > performance.now());
    boxes.push([17, x - d * 0.42, y - d * 0.32, x + d * 0.42, y + d * 0.33]);
    if (hover === 17) title(data.beasts[i].name + ' · ' + data.forms[f], x, y + d * 0.39, true);
  }
  function celebrate(event) {
    restore();
    pop = { ...event, start: performance.now() };
    if (event.kind === 'rank' && data.thresholds[event.id] === 8) {
      focus(14);
      aim.x = sites[14][0];
      aim.y = sites[14][1];
    }
  }
  function skip() {
    if (pop) {
      pop = null;
      restore();
      stop();
    }
  }
  function omen(now) {
    const e = pop,
      elapsed = (now - e.start) / 1000;
    if (elapsed > (light ? 3 : 6)) {
      skip();
      return;
    }
    const k =
      e.kind === 'rank' ? data.thresholds[e.id] : e.kind === 'festival' ? 3 : e.kind === 'ward' ? 4 : -1;
    const i = k < 0 ? e.id : world.keeper,
      f = e.form ?? (e.personal ? me.pets : world.stable)[i]?.form ?? 0;
    const tint =
      k < 0
        ? data.beasts[i].color
        : [
            '#85ffe9',
            '#78fcd3',
            '#ffcd5a',
            '#e1a8ff',
            '#c8d4ff',
            '#c987ff',
            '#d2e9ee',
            '#ffe99f',
            '#bb93ff',
            '#ffe36b',
            '#ffc767',
          ][k];
    const x = W * 0.5,
      y = H * 0.397,
      r = min(W * 0.34, H * 0.29),
      a = light ? 1 : min(1, elapsed * 1.55);
    g.save();
    g.fillStyle = 'rgba(2,10,34,' + 0.78 * a + ')';
    g.fillRect(0, 0, W, H);
    g.translate(x, y);
    g.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a);
    glow(0, 0, 2.6 * r, tint, 0.39);
    aura(0, 0, r, 0.22, tint, 1);
    aura(0, r * 0.64, r * 1.5, -0.3, tint, 0.29);
    if (k === 1 || k === 3) {
      for (let j = 0; j < (k === 3 ? 44 : 1); j++) {
        const b = rand(j) * TAU,
          s = j ? r * (0.8 + rand(j + 5) * 2) : 0;
        lotus(cos(b) * s, sin(b) * s + (j ? 0 : r * 0.88), j ? 20 : r * 1.4, tint + '9c');
      }
    }
    if ([2, 7, 9, 10].includes(k))
      for (let j = 0; j < 29; j++) {
        g.rotate(TAU / 29);
        const l = r * (3 + 0.47 * sin(t + j));
        path([0, 0, l, 0, l, l * 0.041], tint + '58', 1, true);
      }
    if (k === 4 || k === 10) {
      aura(0, 0, r * 1.34, -0.18, tint, 1);
      if (!light) {
        for (let j = 0; j < 8; j++) {
          const angle = TAU * rand(j + 4) - t * 0.31;
          const orbit = r * (1.28 + 0.06 * sin(t + j));
          glow(cos(angle) * orbit, sin(angle) * orbit, r * 0.16, tint, 0.46);
        }
      }
    }
    if (k === 5 || k === 8)
      for (let j = 0; j < (k === 5 ? 7 : 3); j++) {
        g.save();
        g.rotate(k === 5 ? (j * TAU) / 7 : (j - 1) * 0.42);
        bolt(0, 0, r * 2.7);
        g.restore();
      }
    if (k === 6) {
      // Two currents descend from the sides and gather in the pearl.
      for (const side of [-1, 1]) {
        const color = side < 0 ? '#55caff' : '#ffd16c';
        const current = (u) => [
          side * r * 2.45 * (1 - u),
          r * (-0.76 * (1 - u) + sin(PI * u) * (0.86 + 0.08 * sin(2 * t + 6 * u))),
        ];
        const points = [];
        for (let j = 0; j <= 40; j++) points.push(...current(j / 40));
        path(points, color + '23', r * 0.09);
        path(points, color + 'a8', r * 0.011);
        if (!light)
          for (let j = 0; j < 10; j++) {
            const u = (j / 10 + elapsed * 0.49) % 1;
            const [px, py] = current(u);
            glow(px, py, r * 0.14, color, 0.8);
            disk(px, py, r * 0.012, '#fff8da');
          }
      }
      glow(0, 0, r * 0.96, '#6fddff', 0.52);
      draw(data.ranks[e.id].crest, 0, 0, r * 1.64);
    }
    if (k === 7) for (const j of [-1, 1]) draw('site17', j * r * a, -r * 0.15, r * 1.6);
    if (e.kind === 'rank' && k !== 6) {
      g.save();
      g.beginPath();
      g.arc(0, 0, r * 0.69, 0, TAU);
      g.clip();
      draw('/art/' + data.ranks[e.id].art + '.webp', 0, 0, r * 1.51, r * 1.51);
      g.restore();
    }
    if (e.kind === 'ward') draw('site13', 0, 0, r * 1.7);
    if (!light)
      for (let j = 0; j < 144; j++) {
        const b = TAU * rand(j) + t * 0.38,
          s = (2.9 - ((rand(j + 17) * 2.5 + t * 0.6) % 2.5)) * r;
        disk(cos(b) * s, sin(b) * s, rand(j + 3) * 2.2 + 0.5, tint);
      }
    if (k < 0 && !light) power(i, r, tint);
    if (k < 0 || e.kind === 'festival') creature(i, f, 0, 0, r * 1.83, 0, true);
    else if (e.kind === 'rank') creature(i, f, r * 0.78, r * 0.49, r * 0.97, k === 10 ? a : 0, true);
    g.restore();
  }
  function paint(now) {
    requestAnimationFrame(paint);
    if (!world || document.hidden || now - last < (light ? 83 : 31)) return;
    const delta = min(0.2, (now - last) / 1000);
    last = now;
    t += light ? 0 : delta;
    const ease = light ? 1 : 1 - Math.exp(-delta * (drag ? 28 : 6.2));
    for (const k of ['x', 'y', 'z']) cam[k] += (aim[k] - cam[k]) * ease;
    g.setTransform(D, 0, 0, D, 0, 0);
    boxes = [];
    environment(time());
    sky();
    mist(false);
    terrain();
    mist(true);
    climateFX();
    if (!pop) guardian();
    else omen(now);
  }
  requestAnimationFrame(paint);
  return {
    set(w, p) {
      world = w;
      me = p;
      level = preview || w.level;
      land = level < 3 ? 0 : level < 6 ? 1 : level < 9 ? 2 : 3;
      const reduce = p.light || !data.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (light !== reduce) {
        light = reduce;
        resize();
      }
    },
    scout(n) {
      preview = n;
      this.set(world, me);
      if (n) this.fit();
    },
    get light() {
      return light;
    },
    get land() {
      return land;
    },
    focus,
    restore,
    celebrate,
    skip,
    zoom,
    fit() {
      aim = { x: 950, y: 547, z: fitScale() };
    },
    weather(h, s) {
      forcedHour = h;
      forcedSky = s;
    },
  };
}
