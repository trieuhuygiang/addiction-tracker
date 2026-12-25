// The temper of a guardian: when it runs, floats, blinks, listens, and where it travels.
// Sampled from elapsed time, so pausing a tour or a background tab never replays missed footfalls.
import { gait, ease } from './gait.js?v=15.0.1';
const { sin, cos, PI, floor, max, exp } = Math;
const bell = (x, width) => exp(-(x * x) / (width * width));
const noise = (n) => {
  const x = sin(n * 12.9898 + 3.55) * 43758.5453;
  return x - floor(x);
};
export function behavior(i, f, t, react = 0, focus = null) {
  const g = gait(i, f, t),
    { kind, phase, glide, clock } = g;
  const ground = kind === 'run',
    air = !ground && kind !== 'shell';
  const look = focus?.interest || 0;
  // Attention comes in short, separate moments: a glance, a flick of the head, a slow blink.
  const lap = floor(clock / 6.1),
    local = clock - lap * 6.1,
    seed = lap * 17 + i * 91 + f * 7;
  const listen = noise(seed + 2) > 0.4 ? bell(local - 1.9 - noise(seed), 0.42) * (1 - look) : 0,
    curious = bell(local - 4.4 + noise(seed + 1), 0.6) * (1 - look),
    relax = 0.6 * glide * (1 - react) * (1 - look);
  const blinkAt = 0.7 + noise(seed + 13) * 1.6;
  const blink = max(
    bell(local - blinkAt, 0.075),
    bell(local - 4.6, 0.09),
    noise(seed + 5) > 0.5 ? 0.92 * bell(local - 4.92, 0.075) : 0,
  );
  const p = focus?.greet ?? -1;
  const greet = p < 0 ? 0 : bell(p - 0.36, 0.17),
    affection = p < 0 ? 0 : bell(p - 0.66, 0.15);
  // Working hard it gains ground; floating, it rises and drifts back a little.
  const x = 0.34 * sin(clock * 0.33 + i) - 0.22 * glide + 0.3 * (1 - glide) * sin(clock * 0.19 + 2 * i) - 0.12 * greet;
  const y = -(ground ? 0.3 : 0.2) * glide + 0.12 * sin(clock * 0.47 + i * 1.7) - 0.05 * greet;
  const u = phase - floor(phase);
  return {
    air,
    ground,
    kind,
    x,
    y,
    zoom: 1 + 0.03 * sin(clock * 0.41 + i) + 0.05 * greet,
    bank: (air ? 0.06 : 0.02) * sin(clock * 0.37 + i * 0.9) + 0.04 * greet,
    // Seconds since feet last struck the cloud, for the spray.
    landing: glide > 0.3 ? 9 : ((u + 0.56) % 1) * g.pace,
    leap: glide,
    pass: 1 - glide,
    glide,
    greet,
    affection,
    listen,
    curious,
    relax,
    blink: max(blink, 0.85 * affection),
  };
}
// Across the open sky a guardian truly travels. It leaves through a bank of cloud and comes back out of it
// facing the other way; nothing ever flips over like a paper cut-out.
export function journey(slot, t, still = false) {
  if (still) return { along: 0, alpha: 1, veil: 0, turned: false, rise: 0 };
  const lap = 27 + slot * 4.3,
    q = t / lap + 0.27 + slot * 0.19,
    n = floor(q),
    u = q - n;
  return {
    along: u * 2 - 1,
    alpha: ease(0, 0.055, u) * ease(1, 0.945, u),
    veil: max(bell(u - 0.028, 0.034), bell(u - 0.972, 0.034)),
    turned: n % 2 !== 0,
    rise: sin(PI * u) + 0.22 * sin(4 * PI * u),
  };
}
