// Paint light on a separate transparent surface. Keep the original art and its alt text intact.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('#painting');
  const visible = new Set();
  const surfaces = new Map();
  const colors = [
    '43eeda',
    '58eaff',
    '40efbd',
    'b998ff',
    'ff7251',
    '80dbff',
    'be81ff',
    'ffbb51',
    'ffe391',
    '55ebc1',
    '84eed2',
    '54f2c0',
    'ffc44c',
    'ffe480',
    'ff9938',
    'd680ff',
    'eeaaff',
    'cf80ff',
    '8ccaff',
    '7efae5',
    '87dfff',
    'a479ff',
    '5fbeff',
    'ffd989',
    'b680ff',
    'ff6462',
    'ffcf74',
    'ffda80',
    'ffbd54',
  ];
  const tau = 2 * Math.PI;
  const { sin, cos, exp } = Math;

  // Tileable, layered value noise. The banks drift independently without a visible seam.
  let fog;
  function clouds() {
    const tile = document.createElement('canvas');
    tile.width = 512;
    tile.height = 128;
    const ctx = tile.getContext('2d');
    const pixels = ctx.createImageData(tile.width, tile.height);
    const field = new Float32Array(512 * 128);
    const smooth = (x) => x * x * (3 - 2 * x);
    for (let cells = 8; cells <= 256; cells *= 2) {
      const grid = Float32Array.from({ length: cells * cells }, () => Math.random() - 0.5);
      const get = (x, y) => grid[(y % cells) * cells + (x % cells)];
      for (let y = 0; y < 128; y++) {
        const v = (y * cells) / 128,
          j = Math.floor(v),
          b = smooth(v - j);
        for (let x = 0; x < 512; x++) {
          const u = (x * cells) / 512,
            i = Math.floor(u),
            a = smooth(u - i);
          const row = (k) => get(i, k) * (1 - a) + get(i + 1, k) * a;
          field[y * 512 + x] += (row(j) * (1 - b) + row(j + 1) * b) * Math.pow(8 / cells, 0.66);
        }
      }
    }
    field.forEach((v, i) => {
      const x = (i % 512) / 512,
        y = Math.floor(i / 512) / 128;
      const ridge = y - 0.5 + 0.12 * sin(tau * x * 2) + 0.07 * sin(tau * x * 5 + v);
      pixels.data.fill(255, i * 4, i * 4 + 3);
      pixels.data[4 * i + 3] = 255 * exp(-ridge * ridge * 23) * (0.42 + v) * sin(Math.PI * y);
    });
    ctx.putImageData(pixels, 0, 0);
    return tile;
  }

  function paint({ ctx, canvas, rank, small }, time) {
    const w = canvas.width,
      h = canvas.height;
    const color = '#' + colors[rank - 1];
    const fire = rank === 5 || (rank >= 13 && rank <= 16) || (rank >= 25 && rank <= 27);
    const t = time * (fire ? 1.25 : 1) + rank * 5.47;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    fog ??= clouds();
    for (let i = 0; i < 3; i++) {
      const width = 1.55 * w;
      const phase = i * 0.32 + ((i === 1 ? -1 : 1) * t) / (27 + i * 12);
      const x = -width * (phase - Math.floor(phase));
      const y = h * (0.55 - i * 0.26 + 0.048 * sin(t * 0.59 + i));
      ctx.globalAlpha = i === 2 ? 0.32 : 0.56;
      for (let k = 0; k < 2; k++) ctx.drawImage(fog, x + k * width, y, width, 0.57 * h);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const r = Math.min(w, h) * (0.32 + 0.04 * sin(t * 1.5));
    const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, r);
    glow.addColorStop(0, color + '40');
    glow.addColorStop(1, color + '00');
    ctx.fillStyle = glow;
    ctx.globalAlpha = 0.53 + 0.36 * sin(t * 1.5);
    ctx.fillRect(0, 0, w, h);

    // Fine threads of light follow two undulating currents.
    for (let i = 0; i < 2; i++) {
      const phase = t * (i ? -0.79 : 0.67);
      const ribbon = ctx.createLinearGradient(0, 0, w, 0);
      ribbon.addColorStop(0, color + '00');
      ribbon.addColorStop(0.5 + 0.32 * sin(phase), i ? '#fff4ce' : color);
      ribbon.addColorStop(1, color + '00');
      ctx.strokeStyle = ribbon;
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        for (let k = 0; k <= 48; k++) {
          const x = k / 48;
          const y =
            (i ? 0.24 : 0.78) +
            (0.085 + j * 0.009) * sin(6 * x + phase + j * 0.13) +
            0.037 * sin(12 * x - phase + rank);
          ctx.lineTo(w * x, h * y);
        }
        ctx.lineWidth = Math.max(0.6, h * (j === 0 ? 0.002 : 0.009 * j));
        ctx.globalAlpha = j === 0 ? 0.52 : 0.08 / j;
        ctx.stroke();
      }
    }

    for (let i = 0; i < (small ? 19 : 46); i++) {
      const a = i * 2.4 + rank;
      const f = (i * 0.618 + t * (fire ? 0.15 : 0.067) * (1 + 0.36 * sin(a))) % 1;
      const x = w * (0.5 + 0.43 * sin(a) + 0.055 * cos(f * 6 + a + t * 0.46));
      const y = h * (1 - f);
      const size = Math.max(0.8, h * 0.0036) * (1 + 0.5 * cos(a));
      ctx.globalAlpha = sin(Math.PI * f) * (0.68 + 0.32 * cos(t * 2 + a));
      ctx.fillStyle = i % 3 ? color : '#fff2bf';
      ctx.beginPath();
      ctx.arc(x, y, size, 0, tau);
      ctx.fill();
      ctx.globalAlpha *= 0.15;
      ctx.beginPath();
      ctx.arc(x, y, size * 3, 0, tau);
      ctx.fill();
    }
  }

  function fit(img) {
    const s = surfaces.get(img);
    if (!s) return;
    const large = img.parentElement === dialog;
    let w = img.clientWidth,
      h = img.clientHeight;
    if (!w || !h) return;
    if (large) {
      w = Math.min(w, h * 1.5);
      h = Math.min(h, w / 1.5);
    }
    const scale = Math.min(devicePixelRatio, (s.small ? 390 : 900) / w);
    Object.assign(s.canvas.style, {
      left: img.offsetLeft + (img.clientWidth - w) / 2 + 'px',
      top: img.offsetTop + (img.clientHeight - h) / 2 + 'px',
      width: w + 'px',
      height: h + 'px',
    });
    s.canvas.width = Math.round(w * scale);
    s.canvas.height = Math.round(h * scale);
  }
  const resize = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));
  let frame = 0,
    last = 0;
  function draw(now) {
    if (now - last >= 1000 / (dialog?.open || !dialog ? 30 : 18) - 1) {
      last = now;
      for (const s of surfaces.values()) paint(s, now / 1000);
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    for (const [img, s] of surfaces) {
      if (
        !visible.has(img) ||
        reduced.matches ||
        document.hidden ||
        !!dialog?.open !== (img.parentElement === dialog)
      ) {
        resize.unobserve(img);
        s.canvas.remove();
        surfaces.delete(img);
      }
    }
    if (!reduced.matches && !document.hidden)
      for (const img of visible) {
        if (!!dialog?.open !== (img.parentElement === dialog) || !img.naturalWidth) continue;
        const rank = Number(img.src.match(/canh-gioi\/(\d+)/)?.[1]);
        if (!colors[rank - 1]) continue;
        if (surfaces.has(img)) {
          surfaces.get(img).rank = rank;
          continue;
        }
        const canvas = document.createElement('canvas');
        canvas.className = 'realm-air';
        canvas.setAttribute('aria-hidden', 'true');
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        img.after(canvas);
        surfaces.set(img, { canvas, ctx, rank, small: img.parentElement.matches('.realm') });
        resize.observe(img);
        fit(img);
      }
    if (!surfaces.size) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries)
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    sync();
  });
  document.querySelectorAll('.realm-art,.realm > img,#painting > img').forEach((img) => {
    img.addEventListener('load', sync);
    observer.observe(img);
  });
  if (dialog)
    new MutationObserver(sync).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();
