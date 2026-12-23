// Separate transparent layer. All coordinates follow the actual art, including its portrait edition.
export function landscape(canvas) {
  const c = canvas.getContext('2d');
  let raf = 0,
    last = -100,
    vertical = false,
    guardian = true;
  const cloud = document.createElement('canvas');
  cloud.width = 480;
  cloud.height = 110;
  const brush = cloud.getContext('2d');
  for (let i = 0; i < 55; i++) {
    const a = ((i * 31) % 55) / 55,
      b = Math.sin(a * Math.PI),
      x = 60 + a * 360,
      y = 56 + Math.sin(i * 47) * 12;
    const g = brush.createRadialGradient(x, y, 0, x, y, 22 + 18 * b);
    g.addColorStop(0, 'rgba(255,255,255,' + b * 0.22 + ')');
    g.addColorStop(1, 'rgba(220,240,255,0)');
    brush.fillStyle = g;
    brush.fillRect(x - 42, y - 42, 84, 84);
  }
  function frame(timestamp) {
    raf = requestAnimationFrame(frame);
    if (timestamp - last < 48) return;
    last = timestamp;
    const t = timestamp / 1000,
      W = canvas.width,
      H = canvas.height;
    c.clearRect(0, 0, W, H);
    c.save();
    c.scale(W / 1600, H / 900);
    const fog = (x, y, w, h, a) => {
      c.globalAlpha = a * 0.42;
      c.drawImage(cloud, x, y, w, h);
    };
    fog((vertical ? 20 : 180) + 95 * Math.sin(0.055 * t), vertical ? 370 : 380, 580, 104, 0.54);
    fog(550 + 160 * Math.cos(0.045 * t), vertical ? 595 : 665, 910, 120, 0.64);
    fog(960 + 40 * Math.cos(0.091 * t), vertical ? 333 : 530, 560, 150, 0.32);
    // The shadow travels behind a bank of mist before fading into the mountain.
    let u = ((t + 14) % 82) / 18;
    if (guardian && u < 1) {
      c.save();
      c.translate(180 + u * 640, vertical ? 410 - u * 88 : 295 - 114 * u + 13 * Math.sin(u * 7));
      c.scale(1, vertical ? 0.48 : 1);
      c.globalAlpha = 0.4 * Math.sin(u * Math.PI);
      c.fillStyle = '#33526b';
      const wing = 27 * Math.sin(u * 21);
      c.beginPath();
      c.moveTo(-16, 0);
      c.quadraticCurveTo(-32, wing * 0.96, -67, wing);
      c.quadraticCurveTo(-32, wing * 0.5, -16, 5);
      c.quadraticCurveTo(-42, 11, -73, 8);
      c.quadraticCurveTo(-26, 17, 1, 7);
      c.quadraticCurveTo(18, 2, 24, 3);
      c.lineTo(15, 0);
      c.quadraticCurveTo(10, -5, 0, -1);
      c.quadraticCurveTo(-9, -10 + wing * 0.6, -26, wing * 0.85 - 5);
      c.lineTo(-8, 0);
      c.fill();
      c.restore();
    }
    fog(240 + Math.sin(0.034 * t) * 255, vertical ? 304 : 352, 750, 98, 0.5);
    // Ripples from a petal and reflected lanterns.
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.29 + i * 0.25) % 1;
      c.strokeStyle = '#fff6bb';
      c.lineWidth = 1.5;
      c.globalAlpha = (1 - p) * 0.66;
      c.beginPath();
      c.ellipse(vertical ? 806 : 333, vertical ? 829 : 818, 4 + 75 * p, 1 + 10 * p, 0, 0, Math.PI * 2);
      c.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const a = (t * (0.036 + i * 0.0007) + i * 0.618) % 1;
      const x = vertical ? 50 + i * 64 : 22 + i * 29;
      c.globalAlpha = Math.sin(a * Math.PI) * 0.88;
      c.fillStyle = '#ffdbdc';
      c.beginPath();
      c.ellipse(
        x + 40 * Math.sin(a * 7 + i) + a * 85,
        (vertical ? 508 : 357) + (vertical ? 342 : 430) * a,
        4,
        1.9,
        a * 13 + i,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    if (!vertical)
      for (const [x, y] of [
        [413, 762],
        [496, 794],
        [589, 817],
      ]) {
        for (let j = 0; j < 6; j++) {
          c.globalAlpha = 0.24 + 0.2 * Math.sin(t * 3 + j);
          c.fillStyle = '#fff1ae';
          c.fillRect(x + Math.sin(t * 2 + j) * 4 - 7, y + j * 3.5, 12 + Math.cos(t * 4 + j) * 6, 1.6);
        }
      }
    c.restore();
  }
  return {
    set(active, portrait, shadow) {
      guardian = shadow;
      vertical = portrait;
      if (!active) {
        cancelAnimationFrame(raf);
        raf = 0;
        c.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (canvas.width !== (portrait ? 790 : 1600)) {
        canvas.width = portrait ? 790 : 1600;
        canvas.height = portrait ? 1668 : 900;
      }
      if (!raf) raf = requestAnimationFrame(frame);
    },
  };
}

// Synthesized wind, filtered stream and sparse chimes. No playback before opt-in.
export function ambience() {
  let ac, master, filter, chime, scene;
  function bell() {
    if (ac.state !== 'running') return;
    const now = ac.currentTime;
    for (const f of [523.25, 1052, 1592]) {
      const tone = ac.createOscillator(),
        envelope = ac.createGain();
      tone.frequency.value = f;
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime((0.027 * 523) / f, now + 0.05);
      envelope.gain.exponentialRampToValueAtTime(0.00001, now + 5);
      tone.connect(envelope).connect(master);
      tone.start(now);
      tone.stop(now + 5.1);
    }
  }
  function init() {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0.48;
    master.connect(ac.destination);
    const buf = ac.createBuffer(1, ac.sampleRate * 7, ac.sampleRate),
      data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
    const noise = ac.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = -3;
    const level = ac.createGain();
    level.gain.value = 0.13;
    const swell = ac.createOscillator(),
      depth = ac.createGain();
    swell.frequency.value = 0.084;
    depth.gain.value = 0.032;
    swell.connect(depth).connect(level.gain);
    swell.start();
    noise.connect(filter).connect(level).connect(master);
    noise.start();
  }
  return {
    set(on, id) {
      if (!on) {
        clearInterval(chime);
        chime = null;
        if (ac && ac.state !== 'suspended') ac.suspend();
        return;
      }
      if (!ac) init();
      if (ac.state === 'suspended') ac.resume();
      scene = id;
      const rain = [7, 9, 19, 28].includes(id),
        stream = [0, 6, 8, 12, 13, 16, 22, 30].includes(id);
      filter.frequency.setTargetAtTime(rain ? 2950 : stream ? 1180 : 350, ac.currentTime, 0.6);
      if (!chime)
        chime = setInterval(() => {
          if ([0, 1, 2, 5, 10, 11, 12, 17, 18].includes(scene)) bell();
        }, 23000);
    },
  };
}
