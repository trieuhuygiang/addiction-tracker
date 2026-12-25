// How each guardian moves. Everything is sampled from elapsed time, so a paused tab never has to catch up.
// kind, seconds for one stride or wingbeat, how many in a row, seconds of gliding afterwards
const gaits = [
  ['serpent', 2.9, 4, 0.9], // Azure Dragon
  ['run', 0.92, 6, 1.25], // White Tiger
  ['bird', 1.28, 4, 1.5], // Vermilion Bird
  ['shell', 2.7, 5, 0.8], // Black Tortoise
  ['run', 0.9, 6, 1.2], // Qilin
  ['bird', 1.62, 4, 2.1], // Phoenix
  ['whale', 3.6, 4, 0.9], // Kunpeng
  ['bird', 1.16, 5, 1.6], // Golden Crow
  ['run', 0.82, 7, 1.1], // Nine-tailed Fox
  ['wyrm', 1.5, 4, 1.7], // Winged Dragon
  ['run', 0.94, 6, 1.3], // Baize
  ['run', 0.86, 6, 1.1], // Diting
  ['run', 0.96, 5, 1.55], // Jade Stag
  ['run', 0.94, 6, 1.1], // Pixiu
  ['bird', 1.5, 4, 2.3], // Crowned Crane
  ['run', 0.8, 7, 1.15], // Celestial Wolf
];
const { sin, cos, PI, floor, min, max } = Math;
export const TAU = PI * 2;
export const ease = (a, b, x) => {
  const u = min(1, max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
export const kindOf = (i) => gaits[i][0];
// Distance covered when the pace builds up, holds and dies away: flat at both ends, one at the finish.
const ramp = new Float32Array(129);
for (let k = 1; k <= 128; k++) {
  const x = (k - 0.5) / 128;
  ramp[k] = ramp[k - 1] + ease(-0.02, 0.17, x) * ease(1.02, 0.8, x);
}
for (let k = 0; k <= 128; k++) ramp[k] /= ramp[128];
const travelled = (x) => {
  const u = min(1, max(0, x)) * 128,
    k = min(127, floor(u));
  return ramp[k] + (ramp[k + 1] - ramp[k]) * (u - k);
};
// phase: strides since the start (whole numbers are the painted pose, stretched out in mid-air)
// glide: 0 while working, 1 at the height of the floating leap or the soar in between
export function gait(i, f, t) {
  const [kind, beat, count, rest] = gaits[i];
  const age = [1.42, 1.08, 0.94][f],
    clock = t * age + i * 1.37;
  const work = beat * count * 1.22,
    lap = work + rest,
    n = floor(clock / lap),
    local = clock - n * lap;
  const phase = n * count + count * travelled(local / work);
  const q = (local - work + rest * 0.16) / (rest * 1.1);
  const glide = q <= 0 ? ease(rest * 0.18, 0, local) * 0.06 : sin(PI * min(1, q)) ** 2;
  return { kind, phase, glide, clock, pace: beat };
}
// Rotations of upper and lower limb away from the painted stretch, for one point of a gallop.
// u = 0: stretched out in the air. The fore limbs strike and sweep back, the hind limbs gather under the body.
export function foreleg(u) {
  const a = (u - floor(u)) * TAU;
  const back = 0.5 - 0.5 * cos(a - 0.34 * sin(a));
  const fold = max(0, sin(a - PI * 0.93)) ** 1.25;
  return [-back - 0.1 * max(0, sin(a - PI * 1.3)), -fold + 0.16 * max(0, sin(a + 0.2))];
}
export function hindleg(u) {
  const a = (u - floor(u)) * TAU;
  const under = 0.5 - 0.5 * cos(a + 0.4 * sin(a));
  const fold = max(0, sin(a - 0.1)) ** 1.2;
  return [under, -0.78 * fold + 0.24 * max(0, sin(a - PI * 1.1))];
}
// Shoulder angle of a wing. 0 is the painted, raised position; 1 the bottom of the downstroke.
export const wingbeat = (u) => {
  const a = (u - floor(u)) * TAU;
  return 0.5 - 0.5 * cos(a + 0.42 * sin(a));
};
