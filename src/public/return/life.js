// Timing in seconds. One excursion has an approach, a push, recovery and a rest.
// Each species sets a different tempo, stride length, clearance and banking angle.
const traits = [
  // cycle, traverse, range, rise, pitch
  [10.1, 3.55, 1.0, 0.28, 0.17], // Azure Dragon
  [7.6, 0.94, 0.94, 0.26, 0.16], // White Tiger
  [7.9, 2.08, 0.93, 0.33, 0.21], // Vermilion Bird
  [13.2, 5.48, 0.4, 0.04, 0.03], // Black Tortoise
  [8.7, 1.74, 0.81, 0.27, 0.13], // Qilin
  [10.8, 3.36, 0.9, 0.35, 0.15], // Phoenix
  [13.1, 4.69, 0.95, 0.39, 0.21], // Kunpeng
  [8.4, 2.27, 0.86, 0.32, 0.24], // Golden Crow
  [7.3, 1.33, 0.78, 0.23, 0.15], // Nine-tailed Fox
  [10.5, 3.22, 1.0, 0.32, 0.18], // Winged Dragon
  [9.6, 2.04, 0.71, 0.21, 0.1], // Baize
  [8.3, 1.53, 0.69, 0.18, 0.14], // Diting
  [8.4, 1.86, 0.94, 0.33, 0.16], // Jade stag
  [9.8, 1.26, 0.84, 0.218, 0.124], // Pixiu
  [9.1, 3.61, 1, 0.34, 0.19], // Crowned crane
  [6.8, 1.32, 1, 0.31, 0.153], // Celestial wolf
];
const { sin, cos, PI, floor, max, min, exp } = Math;
const bell = (x, width) => exp(-(x * x) / (width * width));
const smooth = (x) => {
  const u = min(1, max(0, x));
  return u * u * (3 - 2 * u);
};
const noise = (n) => {
  const x = sin(n * 12.9898 + 3.55) * 43758.5453;
  return x - floor(x);
};

// The motion is sampled from elapsed time, so pausing a tour or a background
// tab never replays missed footfalls. The camera and the hit area use this same pose.
export function behavior(i, f, t, react = 0, focus = null) {
  const [period, duration, reach, rise, angle] = traits[i];
  const age = [1.17, 1, 0.89][f],
    clock = t * age;
  const lap = floor(clock / period),
    local = clock - lap * period;
  const seed = lap * 17 + i * 91 + f * 7;
  const start = 1.22 + noise(seed) * 0.91,
    length = duration * (0.9 + noise(seed + 1) * 0.19);
  const dt = local - start,
    u = dt / length;
  const q = min(1, max(0, u)),
    arc = sin(PI * q),
    pass = arc * arc;
  const landing = dt - length;
  const end = period - start - length;
  const air = [0, 2, 5, 6, 7, 9, 14].includes(i);
  const turtle = i === 3,
    fox = i === 8;
  const ground = !air && !turtle;
  const strength = (0.79 + 0.21 * noise(seed + 2)) * (1 - 0.42 * (focus?.interest || 0));
  // The supporting cloud carries the resting animal to a new takeoff point.
  // The body then springs forward while the cloud stays at foot level.
  const drift = smooth(local / start) * 0.48 - smooth(q) + 0.52 * smooth((landing - 0.26) / (end - 0.4));
  const run = drift * reach * strength;
  const approach = air ? pass : 0.86 * arc;
  const crouch = ground ? bell(dt + 0.146, 0.146) * 0.89 : 0;
  const impact = ground ? bell(landing - 0.064, 0.12) * strength : 0;
  const ready = bell(dt + 0.36, 0.31);
  const spring = ground ? sin(PI * smooth(q)) ** 1.12 : 0;
  const step = sin(2 * PI * q * (turtle ? 3 : fox || i === 15 ? 2 : 1));
  const turn = sin(2 * PI * q);
  const dive = i === 6 || i === 7 || i === 0;
  const rebound = ground ? 0.21 * bell(landing - 0.41, 0.14) : 0;
  const leap = ground ? spring + rebound : 0;
  const flow = air ? sin(clock * 0.91 + i) * 0.042 : 0;
  const height = air ? (dive ? -0.75 : 1) * pass + 0.33 * turn * arc : turtle ? 0.55 * step * pass : leap;
  const tilt =
    angle *
    strength *
    (air ? (dive ? -1 : 1) * turn : ground ? turn + 0.27 * rebound : turtle ? step * pass : 0);
  const p = focus?.greet ?? -1;
  const greet = p < 0 ? 0 : bell(p - 0.34, 0.137);
  const affection = p < 0 ? 0 : bell(p - 0.64, 0.154);
  const nuzzle = p < 0 ? 0 : bell(p - 0.135, 0.064);
  const look = focus?.interest || 0;
  // A quiet pause, then a different cue each time: ears, nose, head or tail.
  const rest = smooth((landing - 0.51) / 0.58) * smooth((period - local) / 0.74);
  const sniff = rest * bell(landing - end * 0.53, 0.67);
  const curious = sniff * (0.5 + 0.5 * cos(landing * (fox || i === 11 ? 10 : 6.9)));
  const listen = rest * bell(landing - end * 0.73, 0.39);
  const relax = rest * bell(landing - end * 0.34, 0.77) * (1 - look) * (1 - react);
  const waver = sin(clock * 0.73 + i * 0.91) + 0.45 * sin(clock * 1.31 + i);
  // The centre of mass continues moving between jumps. A short secondary
  // recoil follows an impact. Flyers bank and climb before the next glide.
  const glide = 0.066 * sin(0.61 * clock + i * 0.8) + 0.027 * sin(1.21 * clock + i);
  const idle = air
    ? 0.103 * cos(0.79 * clock + i) + 0.021 * sin(1.42 * clock)
    : turtle
      ? 0.041 * cos(0.66 * clock)
      : 0.016 * sin(1.74 * clock + i) + 0.019 * relax;
  const x = run + flow + (air ? 1.26 : 0.53) * glide + 0.09 * (focus?.horizontal || 0) - 0.15 * greet;
  const y =
    idle -
    rise * strength * height +
    0.05 * (crouch + impact) +
    0.04 * nuzzle -
    (turtle ? 0.026 : 0.105) * greet;
  const bank =
    tilt +
    (air ? 0.041 * cos(0.77 * clock + i) : 0) +
    0.053 * waver * (air ? 1 : 0.24) -
    0.073 * crouch +
    0.052 * impact -
    0.05 * nuzzle +
    0.09 * greet;
  const zoom =
    1 +
    (air ? 0.044 : 0.016) * cos(0.91 * clock + i) -
    0.13 * max(0, drift) +
    0.067 * approach +
    0.07 * greet +
    0.027 * look;
  const blinkAt = 1.04 + noise(seed + 13) * 0.96;
  const blink = max(
    bell(local - blinkAt, 0.078),
    bell(landing - end * 0.44, 0.096),
    noise(seed + 5) > 0.47 ? 0.91 * bell(landing - end * 0.44 - 0.315, 0.074) : 0,
  );
  const fan = (fox ? 0.33 : 0.15) * listen + 0.48 * greet + 0.29 * ready;
  return {
    air,
    ground,
    x,
    y,
    zoom,
    bank,
    waver,
    step,
    crouch,
    impact,
    leap,
    ready,
    relax,
    curious,
    listen,
    blink,
    fan,
    affection,
    nuzzle,
    greet,
    turn,
    pass,
    landing,
  };
}
