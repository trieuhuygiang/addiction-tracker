import { strikes } from './ether.js?v=10.1.0';
// Audio is synthesized locally after the first user gesture.
export function createSound() {
  let ctx,
    river,
    water,
    music,
    fx,
    noise,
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
    const cutoff = p.door
      ? 420
      : p.climate === 5
        ? 3500
        : p.climate === 1
          ? 2450
          : p.climate === 3
            ? 530
            : 950;
    water.frequency.setTargetAtTime(cutoff, ctx.currentTime, 0.7);
    for (const [node, amount] of [
      [music, p.music ? 0.62 : 0],
      [fx, p.sound ? 0.65 : 0],
      [
        river,
        p.nature ? (p.door ? 0.009 : p.climate === 1 || p.climate === 5 ? 0.105 : p.near ? 0.057 : 0.02) : 0,
      ],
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
    river.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const arr = noise.getChannelData(0);
    for (let i = 0; i < arr.length; i++) arr[i] = 2 * Math.random() - 1;
    const src = ctx.createBufferSource();
    water = ctx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    water.type = 'lowpass';
    water.frequency.value = 950;
    src.connect(water).connect(river);
    src.start();
    prefs(pref);
    document.addEventListener('visibilitychange', () => (document.hidden ? ctx.suspend() : ctx.resume()));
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
      if (pref.nature && hour === 0 && Math.random() < 0.15) {
        note(river, 1890, 2990, 0.22, 0.028);
        note(river, 2450, 1850, 0.38, 0.024, 'sine', 0.19);
      }
    }, 760);
  }
  function cry(i) {
    if (!pref.sound || !ctx) return;
    const hz = [94, 68, 960, 51, 490, 1140, 150, 520, 650, 111, 400, 191, 482, 75, 1136, 238][i];
    if (i === 15) {
      for (const f of [229, 458, 687]) {
        note(fx, f, f * 1.48, 0.8, 0.052, 'sine');
        note(fx, f * 1.46, f * 0.86, 1.63, 0.04, 'sine', 0.43);
      }
      return;
    }
    if (i === 13) gust(262, 74, 1.41, 0.39, 0.08, 'lowpass');
    const bird = [2, 5, 7, 14].includes(i);
    for (let j = 0; j < 4; j++) {
      const start = hz * (1 + j * 0.016),
        high = start * (bird ? 1.72 : 1.28);
      note(fx, start, high, 0.46, 0.07, bird ? 'sine' : 'triangle', j * 0.039);
      note(fx, high, start * (0.52 + i * 0.024), 1.3, 0.065, 'triangle', 0.28 + j * 0.05);
    }
  }
  // Crossed cues survive dropped frames. No timers to leak into the next scene.
  function gust(hz, end, duration, strength, attack = 0.026, type = 'bandpass') {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = ctx.createGain();
    const at = ctx.currentTime;
    src.buffer = noise;
    src.loop = true;
    filter.type = type;
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(hz, at);
    filter.frequency.exponentialRampToValueAtTime(end, at + duration);
    amp.gain.setValueAtTime(0.00001, at);
    amp.gain.linearRampToValueAtTime(strength, at + attack);
    amp.gain.exponentialRampToValueAtTime(0.00001, at + duration);
    src.connect(filter).connect(amp).connect(fx);
    src.start(at, Math.random());
    src.stop(at + duration + 0.01);
  }
  function cue(kind, previous, u, calm) {
    if (!ctx || !pref.sound || ctx.state !== 'running') return;
    const at = (f) => previous < f && u >= f;
    if (calm) {
      if (at(0) && ['fire', 'storm', 'vision1', 'sword', 'temper'].includes(kind))
        gust(270, 100, 1.8, 0.24, 0.29);
      return;
    }
    if (kind === 'storm') {
      if (at(0)) gust(390, 75, 2.8, 0.26, 0.72, 'lowpass');
      for (const z of strikes) {
        if (at(z + 0.015)) {
          if (!pref.quiet) gust(3050, 150, 0.46, 0.21, 0.008, 'lowpass');
          gust(290, 49, 2.5, 0.91, 0.08, 'lowpass');
          note(fx, 78, 34, 1.6, 0.123);
        }
        if (at(z + 0.067)) gust(139, 56, 1.48, 0.59, 0.12, 'lowpass');
      }
    } else if (kind === 'fire') {
      for (let i = 0; i < 8; i++) if (at(i * 0.113)) gust(410, 128, 1.54, 0.3, 0.23, 'lowpass');
      for (let i = 1; i < 23; i++)
        if (at(i * 0.036)) gust(1900 + 1100 * Math.sin(i * 31), 315, 0.082, 0.07, 0.004);
      if (at(0.55))
        for (const [idx, f] of [440, 880, 1322, 2217].entries())
          note(fx, f * 1.017, f, 2.46, 0.068 / (idx + 1));
    } else if (kind === 'vision1' || kind === 'sword') {
      for (const z of kind === 'sword'
        ? [0.048, 0.45, 0.77]
        : [0.072, 0.175, 0.231, 0.32, 0.431, 0.51, 0.603, 0.675]) {
        if (!at(z)) continue;
        gust(2400, 240, 1.15, 0.142, 0.182);
        for (const h of [1, 1.98, 3.21]) note(fx, 1110 * h, 790 * h, 1.03, 0.022 / h, 'sine', 0.127);
      }
      if (kind === 'vision1' && at(0.765)) {
        gust(570, 98, 1.66, 0.32, 0.04, 'lowpass');
        for (const [idx, f] of [147, 294, 589, 877, 1459].entries())
          note(fx, f * 1.01, f, 2.31, 0.102 / (1 + idx));
      }
    } else if (kind === 'temper' && at(0)) gust(4700, 691, 2.8, 0.17, 0.088);
  }
  return {
    cue,
    bell(gain = 1) {
      if (!pref.sound) return;
      [0, 0.73, 1.52, 2.4].forEach((d, i) =>
        [98, 197, 290, 512, 785].forEach((f, j) =>
          note(fx, f * (1 + 0.012 * i), f, 5.6 - j, (0.12 * gain) / (1 + j + i), 'sine', d),
        ),
      );
    },
    pluck(i = 0) {
      const f = [146.83, 164.81, 196, 220, 246.94, 293.66, 329.63][i % 7];
      if (pref.sound)
        for (let j = 1; j < 6; j++)
          note(fx, f * j, f * j * 0.997, 2.4 / j, 0.18 / (j * j), 'triangle', 0.014 * j);
    },
    strike(i) {
      if (pref.sound)
        [1, 1.71, 2.43, 3.82].forEach((ratio, k) =>
          note(
            fx,
            [277, 370, 494][i % 3] * ratio,
            [276, 369, 492][i % 3] * ratio,
            0.7 / (1 + k),
            0.11 / (1 + k),
          ),
        );
    },
    water() {
      if (pref.sound)
        for (let i = 0; i < 17; i++)
          note(fx, 390 + ((i * 137) % 230), 570 + i * 31, 0.075, 0.03, 'sine', i * 0.045);
    },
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
        [196, 294, 392, 494, 587, 784, 988].forEach((f, i) => note(fx, f, f, 1.95, 0.094, 'sine', i * 0.14));
    },
  };
}
