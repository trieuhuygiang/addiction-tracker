// One animated guardian shared by the page and the expanded scenery.
// Each posing recipe uses illustration coordinates, expressed as percentages.
(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const sky = get('guardian-sky'),
    space = get('sky-space'),
    tools = get('sky-tools'),
    viewer = get('sky-view');
  const canvas = sky.querySelector('canvas'),
    ctx = canvas.getContext('2d');
  if (!ctx) {
    space.hidden = true;
    return;
  }
  const expand = get('sky-expand'),
    exit = get('sky-exit'),
    pause = get('sky-pause');
  const root = document.documentElement,
    header = document.querySelector('header'),
    english = root.lang === 'en';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI, min, max, abs } = Math;
  const tau = 2 * PI;
  const clamp = (x) => max(0, min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;

  // flight time, beat period, characteristic colours and articulated limbs.
  // wing = shoulder x/y, span, root height on the isolated feather layer
  // train = tail attachment x/y, length, base angle, sweep, number of plumes
  const poses = {
    classic: {
      duration: 18,
      beat: 1.65,
      light: '#ffbe4b',
      core: '#ffedb4',
      wing: [39, 49, 65, 0.9],
      cut: 'M34 51 Q42 46 45 39 L39 43 Q43 39 41 33 L38 31 Q42 29 39 25 L35 26 Q39 21 40 19 L48 10 L52 0 H100 V48 L74 50 Q62 54 54 52 L57 51 Q49 53 46 52 Q41 50 34 51Z',
    },
    dragon: {
      duration: 19,
      beat: 3.8,
      light: '#30f6e1',
      core: '#ebfff6',
      train: [72, 70, 48, 0.45, 0.34, 1],
      foot: [32, 72],
      eye: [15, 33],
    },
    fox: {
      duration: 21,
      beat: 3.7,
      light: '#de78ff',
      core: '#ffe9f7',
      train: [52, 58, 56, 0.73, 0.24, 4],
      foot: [22, 70],
      eye: [9, 37],
    },
    bamboo: {
      duration: 19,
      beat: 2.15,
      light: '#68ffbc',
      core: '#ffffdd',
      wing: [41, 57, 60, 0.8],
      slim: true,
    },
    violet: {
      duration: 20,
      beat: 1.03,
      light: '#c05cff',
      core: '#ffe2ff',
      wing: [10, 71, 89, 0.69],
      slim: true,
    },
    vermilion: {
      duration: 16,
      beat: 1.51,
      light: '#ff5a13',
      core: '#fff09d',
      wing: [28, 51, 70, 0.9],
      cut: 'M17 48 Q23 44 26 39 L21 41 Q26 38 26 32 Q25 28 22 28 L24 25 Q28 24 26 21 L33 15 L39 0 H100 V44 L83 47 Q71 45 63 49 Q58 52 51 51 C35 48 29 45 17 48Z',
      fire: true,
    },
    stars: {
      duration: 24,
      beat: 3.52,
      light: '#78a6ff',
      core: '#d8f5ff',
      fin: [25, 68, 48, 0.34],
      slim: true,
    },
    snow: {
      duration: 17,
      beat: 2.3,
      light: '#85caff',
      core: '#fff9ee',
      train: [79, 47, 42, 0.19, 0.3, 1],
      cut: 'M80 45 C77 37 78 30 78 26 L82 0 H100 V61 L92 60 L79 57 L81 49Z',
      foot: [28, 69],
      eye: [12, 29],
    },
    phoenix: {
      duration: 19,
      beat: 1.8,
      light: '#ff9417',
      core: '#fffac1',
      wing: [30, 50, 67, 0.9],
      cut: 'M21 45 L28 40 L31 36 L39 28 L47 17 L54 13 L64 0 H100 V31 L83 34 L67 42 L59 50 Q54 50 48 48 Q41 48 37 51 Q30 46 21 45Z',
      fire: true,
    },
    jade: {
      duration: 21,
      beat: 1.78,
      light: '#1afbd2',
      core: '#ffec9a',
      wing: [23, 67, 52, 0.8],
      slim: true,
    },
    lights: {
      duration: 20,
      beat: 2.1,
      light: '#ff6915',
      core: '#ffeca8',
      fin: [24, 56, 36, 0.46],
      slim: true,
    },
    kunpeng: {
      duration: 25,
      beat: 3.9,
      light: '#35a7ff',
      core: '#d0faff',
      fin: [32, 58, 46, 0.88],
    },
    peony: {
      duration: 19,
      beat: 2.38,
      light: '#ff86bc',
      core: '#ffffbc',
      train: [64, 54, 41, 0.6, 0.21, 1],
      foot: [21, 66],
      eye: [12, 29],
    },
    sun: {
      duration: 17,
      beat: 1.44,
      light: '#ff7c00',
      core: '#ffdf7e',
      wing: [33, 49, 72, 0.89],
      cut: 'M29 49 Q33 43 38 42 C42 41 41 37 45 35 L40 36 Q44 32 47 27 L41 31 Q43 26 41 23 L49 13 L56 0 H100 V42 L87 44 Q75 47 69 53 Q62 57 57 56 Q48 51 29 49Z',
      fire: true,
    },
    moon: {
      duration: 22,
      beat: 3.6,
      light: '#9cadff',
      core: '#edffff',
      train: [62, 59, 46, 0.72, 0.31, 1],
      foot: [18, 69],
      eye: [13, 32],
    },
    tortoise: {
      duration: 27,
      beat: 4.8,
      light: '#76e7a8',
      core: '#f9e689',
      eye: [11, 33],
      wave: true,
    },
    thunder: {
      duration: 15,
      beat: 2,
      light: '#ad5bff',
      core: '#fce9ff',
      train: [75, 50, 38, 0.41, 0.33, 1],
      foot: [29, 72],
      eye: [10, 34],
    },
  };
  let current,
    serial = 0,
    paused = false,
    raf = 0,
    last = 0,
    time = 0,
    view;
  const still = () => reduce.matches || !document.body.classList.contains('motion');
  const image = async (file) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = '/guardians/' + file + '.webp';
    await img.decode();
    return img;
  };
  function label(button, label) {
    button.title = label;
    button.setAttribute('aria-label', label);
  }
  function setButtons() {
    pause.hidden = still() || !current;
    pause.classList.toggle('paused', paused);
    label(
      pause,
      paused
        ? english
          ? 'Resume flight'
          : 'Tiếp tục bay'
        : english
          ? 'Pause flight'
          : 'Tạm dừng bay',
    );
    expand.hidden = viewer.open;
    exit.hidden = !viewer.open;
    exit.title = exit.getAttribute('aria-label');
  }

  // Pre-cut the joints once. Only the isolated parts rotate around their hinges.
  function layer(body, shape, inverse = false) {
    const tile = document.createElement('canvas');
    tile.width = body.width;
    tile.height = body.height;
    const g = tile.getContext('2d');
    const area = new Path2D(shape);
    if (inverse) area.rect(-1, -1, 102, 102);
    g.scale(tile.width / 100, tile.height / 100);
    g.clip(area, 'evenodd');
    g.drawImage(body, 0, 0, 100, 100);
    return tile;
  }
  function assemble(key, body, part) {
    const style = poses[key],
      h = (body.height / body.width) * 100;
    let base = style.cut ? layer(body, style.cut, true) : body,
      leg;
    if (style.foot) {
      const [x, y] = style.foot;
      const shape =
        'M0 101V' +
        (y + 15) +
        ' L' +
        (x - 11) +
        ' ' +
        (y + 1) +
        ' Q' +
        x +
        ' ' +
        (y - 12) +
        ' ' +
        (x + 7) +
        ' ' +
        (y + 2) +
        'L' +
        (x + 5) +
        ' 101Z';
      leg = layer(base, shape);
      // Leave a short cuff on the shoulder so the joint is covered throughout its arc.
      base = layer(
        base,
        'M0 101V' +
          (y + 16) +
          ' L' +
          (x - 9) +
          ' ' +
          (y + 5) +
          ' Q' +
          x +
          ' ' +
          (y - 5) +
          ' ' +
          (x + 6) +
          ' ' +
          (y + 6) +
          'L' +
          (x + 5) +
          ' 101Z',
        true,
      );
    }
    return { key, h, base, leg, part, ...style };
  }

  // Wing plane projected from shoulder space. The far wing sweeps behind the torso.
  // The wrist trails the downstroke and the chord stays visible at the bottom of a beat.
  function wing(o, phase, far) {
    const [x, y, length, anchor] = o.wing || o.fin;
    const fin = !!o.fin,
      moth = o.key === 'violet';
    const swing = sin(phase),
      drive = cos(phase);
    const lift =
      far && !fin
        ? 0.66 + 0.54 * swing
        : fin
          ? -0.15 + 0.64 * swing
          : (moth ? 0.64 : 0.42) + (moth ? 0.52 : 0.76) * swing;
    const spread = far ? -0.39 : 0.46,
      span = length * (far ? 0.88 : 1);
    const dx = span * (0.52 + 0.14 * cos(lift) + spread * 0.56 - 0.13 * drive);
    const dy = span * (-0.82 * sin(lift) + (far ? -0.08 : 0.075));
    const roll = Math.atan2(dy, dx),
      width = Math.hypot(dx, dy);
    const height = span * (o.part.height / o.part.width);
    // Rotate the authored joint-to-tip vector onto the projected span.
    const natural = Math.atan2(-height * (anchor - 0.09), span * 0.85);
    ctx.save();
    ctx.translate(x, (y * o.h) / 100);
    ctx.rotate(roll);
    ctx.scale(width / span, 0.48 + 0.45 * abs(sin(lift)) + 0.09 * drive);
    ctx.rotate(-natural);
    if (far) ctx.globalAlpha *= 0.82;
    ctx.drawImage(o.part, -span * 0.075, -height * anchor, span, height);
    ctx.restore();
  }
  function drawCreature(o, t, angle) {
    const { key, h, base, part, leg } = o;
    const wave = sin(angle);
    const beat = angle + 0.16 * sin(angle - 0.4);
    if (o.wing || key === 'stars') wing(o, beat - 0.17, true);
    if (o.train) {
      const [x, y, w, tilt, sweep, count] = o.train;
      const height = (w * part.height) / part.width;
      for (let i = count - 1; i >= 0; i--) {
        ctx.save();
        ctx.translate(x, (h * y) / 100);
        ctx.rotate(tilt + (i - (count - 1) / 2) * 0.48 + sweep * sin(angle - i * 0.58));
        ctx.drawImage(part, -0.1 * w, -0.84 * height, w, height);
        ctx.restore();
      }
    }
    if (o.wave) {
      ctx.save();
      ctx.translate(32, h * 0.61);
      ctx.rotate(0.17 + 0.13 * wave);
      ctx.drawImage(part, -4, -19, 85, 58);
      ctx.restore();
    }
    if (leg) {
      const x = o.foot[0],
        y = (h * o.foot[1]) / 100;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.14 * sin(angle + 0.35));
      ctx.drawImage(leg, -x, -y, 100, h);
      ctx.restore();
    }
    ctx.drawImage(base, 0, 0, 100, h);
    if (o.wing || o.fin) wing(o, beat, false);
    if (o.eye) {
      const x = o.eye[0],
        y = (h * o.eye[1]) / 100;
      glow(x, y, 2.25, o.core, 0.52 + 0.27 * sin(t * 2));
    }
  }
  function glow(x, y, r, color, brightness) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + '00');
    ctx.save();
    ctx.globalAlpha *= brightness;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  }
  // Light lingers along the path. Sparks dissipate and scatter as the wake ages.
  function wake(o, t) {
    const { light, core, key } = o;
    const current = key === 'kunpeng' || key === 'lights' || key === 'tortoise';
    const height = (u, layer) =>
      sin(u * 6 - t * 1.7 + layer) * u * 14 +
      cos(u * 8 - t * 2.1 + layer * 2) * 5 +
      (o.fire ? -21 * u : current ? 7 : 0);
    ctx.save();
    glow(-6, 3, 61, '#071322', 0.42);
    ctx.globalCompositeOperation = 'lighter';
    glow(0, 2, 52, light, 0.28);
    for (let i = 0; i < 4; i++) {
      const tint = ctx.createLinearGradient(6, 0, 148, 0);
      tint.addColorStop(0, light + '00');
      tint.addColorStop(0.25, i % 2 ? light + '7c' : core + 'be');
      tint.addColorStop(1, light + '00');
      ctx.strokeStyle = tint;
      ctx.lineWidth = i === 1 ? 1.3 : 0.41;
      ctx.beginPath();
      for (let n = 0; n <= 40; n++) {
        const u = n / 40;
        ctx.lineTo(6 + u * 142, height(u, i) + (i - 1.5) * 5);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 50; i++) {
      const u = (t * (0.22 + (i % 6) * 0.04) + i * 0.618) % 1;
      const x = 7 + u * 134,
        y = height(u, i) + sin(i * 4.97 + u * 0.95) * (13 + u * 20);
      const r = (0.18 + (i % 8) * 0.081) * sin(PI * u);
      ctx.fillStyle = i % 3 ? core : light;
      if (i % 6 === 0) glow(x, y, 5 * r, light, 0.72);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    }
    if (key === 'thunder' || key === 'snow') {
      const flash = max(0, sin(t * 2.7)) ** 14;
      if (flash > 0.02) {
        ctx.globalAlpha *= flash * 0.91;
        ctx.strokeStyle = core;
        ctx.lineWidth = 0.62;
        ctx.beginPath();
        for (let i = 0; i <= 35; i++)
          ctx.lineTo(
            15 + 2.6 * i + sin(5 * i) * 4,
            5 + 15 * sin(i * 0.32 + t) + sin(i * 17 + t * 23) * 5,
          );
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function geometry() {
    const w = sky.clientWidth,
      h = sky.clientHeight;
    const large = viewer.open;
    const band = large ? h : space.offsetHeight;
    if (!w || !band || !current) return;
    const box = large ? min(h * 0.5, w * 0.66, 590) : min(band * 0.94, w * 0.5);
    const size = box * (current.slim ? 1.24 : 1) * (current.key === 'sun' ? 0.92 : 1);
    const cw = size * 2.42,
      ch = size * 1.86;
    const px = min(2.2, max(1.55, devicePixelRatio || 1.0), 1570 / cw);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    canvas.width = Math.round(cw * px);
    canvas.height = Math.round(ch * px);
    ctx.imageSmoothingQuality = 'high';
    view = { w, h, band, size, large, cw, ch, px };
    frame();
  }
  function frame() {
    if (!current || !view) return;
    const { w, h, band, size, large, cw, ch, px } = view;
    const o = current;
    const speed = o.duration * (w < 640 ? 0.68 : 1);
    const lap = time / speed + 0.41;
    const u = lap % 1;
    const face = Math.floor(lap) % 2 ? -1 : 1;
    const approaching = sin(u * PI);
    // Two different arcs meet out in the mist at the edges. Turns take place
    // out of view so no silhouette ever flips in front of the viewer.
    const angle = (time * tau) / o.beat + 1.3;
    const airborne = o.wing || o.fin;
    const depth = 0.6 + 0.42 * approaching;
    const s = size * depth;
    const retreat = large ? 0 : clamp(scrollY / band);
    const X = w / 2 + face * (0.5 - u) * (w + size * 0.65);
    const path = large
      ? 0.5 + face * 0.13 * sin(tau * u + 0.9) + 0.062 * sin(tau * 2 * u)
      : 0.5 + 0.055 * sin(tau * u * 1.5 + 1.4);
    const Y =
      mix(band * path, h * (0.49 + 0.22 * cos(tau * u + 0.6)), retreat) +
      s * ((airborne ? 0.031 : 0.046) * sin(angle - 0.28) + (o.slim ? 0.04 : 0));
    const fog = clamp(approaching * 4);
    const opacity = (0.67 + 0.33 * approaching) * fog * (1 - 0.57 * retreat);
    const origin = face === 1 ? 0.295 : 0.705;
    const left = X - cw * origin,
      top = Y - ch * 0.5;
    canvas.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
    canvas.style.opacity = opacity;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform((px * s * face) / 100, 0, 0, (px * s) / 100, px * cw * origin, px * ch * 0.5);
    ctx.save();
    ctx.rotate(
      0.055 * sin(2 * tau * u + 1.23) +
        0.032 * cos(angle) +
        (o.slim ? 0.068 * sin(angle * 0.54) : 0),
    );
    wake(o, time);
    ctx.translate(-50, -o.h / 2);
    drawCreature(o, time, angle);
    ctx.restore();
  }
  function tick(now) {
    if (!last) last = now;
    const elapsed = now - last;
    if (elapsed >= 1000 / 32) {
      time += min(100, elapsed) / 1000;
      last = now;
      frame();
    }
    raf = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(raf);
    last = 0;
    setButtons();
    if (!current) return;
    if (still()) time = 0;
    frame();
    if (
      !paused &&
      !still() &&
      !document.hidden &&
      !document.querySelector('dialog[open]:not(#sky-view)')
    )
      raf = requestAnimationFrame(tick);
  }
  async function change() {
    const key = root.dataset.world;
    const index = ++serial;
    current = null;
    delete sky.dataset.guardian;
    canvas.style.visibility = 'hidden';
    run();
    if (!Object.hasOwn(poses, key)) return;
    const title = document.querySelector('[data-pick="' + key + '"]').dataset.spirit;
    label(expand, (english ? 'Watch ' : 'Ngắm ') + title);
    viewer.setAttribute('aria-label', title);
    try {
      const [body, part] = await Promise.all([image(key), image(key + '-part')]);
      if (index !== serial) return;
      current = assemble(key, body, part);
      time = 0;
      sky.dataset.guardian = key;

      canvas.style.visibility = 'visible';
      geometry();
      run();
    } catch {
      if (index === serial) {
        delete sky.dataset.guardian;
        pause.hidden = true;
      }
    }
  }
  function resize() {
    document.body.style.setProperty('--mast', header.offsetHeight + 'px');
    geometry();
  }
  pause.onclick = () => {
    paused = !paused;
    run();
  };
  expand.onclick = () => {
    viewer.append(sky, tools);
    viewer.showModal();
    setButtons();
    exit.focus({ preventScroll: true });
    geometry();
    run();
  };
  exit.onclick = () => viewer.close();
  viewer.addEventListener('close', () => {
    space.before(sky);
    space.append(tools);
    setButtons();
    expand.focus({ preventScroll: true });
    geometry();
    run();
  });
  const observer = new ResizeObserver(resize);
  observer.observe(header);
  observer.observe(space);
  const dialogs = new MutationObserver(run);
  document
    .querySelectorAll('dialog')
    .forEach((el) => dialogs.observe(el, { attributes: true, attributeFilter: ['open'] }));
  document.addEventListener('visibilitychange', run);
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
  window.addEventListener('pageshow', run);
  window.addEventListener('resize', resize);
  window.addEventListener('landscapechange', change);
  window.addEventListener('online', () => {
    if (!current) change();
  });
  reduce.addEventListener('change', run);
  resize();
  change();
})();
