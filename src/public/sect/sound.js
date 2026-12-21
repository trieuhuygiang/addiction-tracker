// Audio is synthesized locally after the first user gesture.
export function createSound() {
  let ctx,
    river,
    music,
    fx,
    pref = {},
    hour = 1,
    index = 0;
  function note(out, hz, end, duration, volume, type = 'sine', delay = 0) {
    if (!ctx || ctx.state !== 'running' || !out) return;
    const osc = ctx.createOscillator(),
      amp = ctx.createGain(),
      now = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(hz, now);
    osc.frequency.exponentialRampToValueAtTime(end, now + duration);
    amp.gain.setValueAtTime(0.00001, now);
    amp.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.065, duration / 4));
    amp.gain.exponentialRampToValueAtTime(0.00001, now + duration);
    osc.connect(amp).connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }
  function prefs(p) {
    pref = p;
    if (!ctx) return;
    for (const [node, amount] of [
      [music, p.music ? 0.62 : 0],
      [fx, p.sound ? 0.65 : 0],
      [river, hour === 0 ? 0.075 : 0.016],
    ])
      node.gain.setTargetAtTime(amount, ctx.currentTime, 0.05);
  }
  function begin() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    if (!window.AudioContext) return;
    ctx = new AudioContext();
    music = ctx.createGain();
    fx = ctx.createGain();
    river = ctx.createGain();
    fx.connect(ctx.destination);
    music.connect(ctx.destination);
    river.connect(fx);
    const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      arr = noise.getChannelData(0);
    for (let i = 0; i < arr.length; i++) arr[i] = 2 * Math.random() - 1;
    const src = ctx.createBufferSource(),
      water = ctx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    water.type = 'lowpass';
    water.frequency.value = 950;
    src.connect(water).connect(river);
    src.start();
    prefs(pref);
    document.addEventListener('visibilitychange', () =>
      document.hidden ? ctx.suspend() : ctx.resume(),
    );
    setInterval(() => {
      if (document.hidden) return;
      if (pref.music) {
        const n = [0, 7, 12, 14, 16, 19, 16, 14, 7, 9, 12, 7, 4, 2, 0, 7, 9, 14, 16, 19, 21, 16, 14, 7][
            index++ % 24
          ],
          f = 196 * 2 ** (n / 12);
        note(music, f, f * 0.999, 2.7, 0.085, 'triangle');
        note(music, f * 2, f * 2, 1, 0.028);
        if (index % 4 === 1) note(music, index % 8 === 1 ? 98 : 147, 98, 4.6, 0.08);
      }
      if (pref.sound && hour === 0 && Math.random() < 0.15) {
        note(fx, 1890, 2990, 0.22, 0.028);
        note(fx, 2450, 1850, 0.38, 0.024, 'sine', 0.19);
      }
    }, 760);
  }
  function cry(i) {
    if (!pref.sound || !ctx) return;
    const hz = [94, 68, 960, 51, 490, 1140, 150, 520, 650, 111, 400, 191][i];
    const bird = [2, 5, 7].includes(i);
    for (let j = 0; j < 4; j++) {
      const start = hz * (1 + j * 0.016),
        high = start * (bird ? 1.72 : 1.28);
      note(fx, start, high, 0.46, 0.07, bird ? 'sine' : 'triangle', j * 0.039);
      note(fx, high, start * (0.52 + i * 0.024), 1.3, 0.065, 'triangle', 0.28 + j * 0.05);
    }
  }
  return {
    begin,
    prefs,
    cry,
    day(h) {
      if (h !== hour) {
        hour = h;
        prefs(pref);
      }
    },
    tap() {
      if (pref.sound) note(fx, 659, 880, 0.36, 0.085);
    },
    hover() {
      if (pref.sound) note(fx, 1174, 1318, 0.17, 0.035);
    },
    chime() {
      if (pref.sound)
        [196, 294, 392, 494, 587, 784, 988].forEach((f, i) =>
          note(fx, f, f, 1.95, 0.094, 'sine', i * 0.14),
        );
    },
  };
}
