// The body of a guardian. Each painting was taken apart into head, wings, limbs, tail and trunk, with the
// paint hidden behind them filled in. Here the pieces turn about their real joints; brushwork is never stretched.
import { gait, foreleg, hindleg, wingbeat, ease, TAU } from './gait.js?v=16.0.0';
const { sin, cos, PI, min, max, abs, floor, hypot, atan2, ceil } = Math;

// ---- pieces: small binary files beside the atlases ----
const shelves = new Map();
export function pieces(i, f) {
  const key = i + '-' + f;
  let s = shelves.get(key);
  if (!s) {
    s = { data: null, img: null, tries: 0, at: 0 };
    shelves.set(key, s);
    fetchPieces(key, s);
  } else if (s.failed && performance.now() > s.at && s.tries < 3) fetchPieces(key, s);
  return s.data && s.img ? s : null;
}
function fetchPieces(key, s) {
  s.failed = false;
  s.tries++;
  const url = '/return/art/than/' + key;
  const picture = new Image();
  picture.src = url + '.webp?v=16.0.0';
  Promise.all([
    fetch(url + '.bin?v=16.0.0').then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.arrayBuffer();
    }),
    picture.decode(),
  ])
    .then(([buffer]) => {
      s.data = parse(buffer);
      s.img = picture;
    })
    .catch(() => {
      s.failed = true;
      s.at = performance.now() + 1500 * s.tries;
    });
}
export function parse(buffer) {
  const [head, n, m] = new Uint32Array(buffer, 0, 3);
  const info = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 12, head)));
  const place = new Uint16Array(buffer.slice(12 + head, 12 + head + n * 12)),
    bytes = new Uint8Array(place.buffer);
  const D = max(info.w, info.h);
  const rest = new Float32Array(n * 7);
  for (let k = 0; k < n; k++) {
    rest[k * 7] = place[k * 6] / 32 / D;
    rest[k * 7 + 1] = place[k * 6 + 1] / 32 / D;
    rest[k * 7 + 2] = place[k * 6 + 2] / 32 / 1024;
    rest[k * 7 + 3] = place[k * 6 + 3] / 32 / 1024;
    rest[k * 7 + 4] = bytes[k * 12 + 8] / 40;
    rest[k * 7 + 5] = bytes[k * 12 + 9] / 255;
    rest[k * 7 + 6] = bytes[k * 12 + 10] / 30;
  }
  const index = new Uint16Array(buffer.slice(12 + head + n * 12, 12 + head + n * 12 + m * 2));
  return { w: info.w / D, h: info.h / D, parts: info.p, rest, index, n };
}

// ---- small affine matrices [a b c d e f] ----
const still = [1, 0, 0, 1, 0, 0];
const times = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
// Turn about a joint, given in the resting picture, and optionally carry it along.
const turn = (m, x, y, a, dx = 0, dy = 0) => {
  const c = cos(a),
    s = sin(a);
  return times(m, [c, s, -s, c, x - c * x + s * y + dx, y - s * x - c * y + dy]);
};
const blend = (m, n, t) => (t <= 0 ? m : t >= 1 ? n : m.map((v, k) => v + (n[k] - v) * t));
const chainAt = (chain, s) => {
  const k = min(chain.length - 1, max(0, floor(s)));
  return k + 1 < chain.length ? blend(chain[k], chain[k + 1], s - k) : chain[k];
};

// ---- the pose ----
// reach of fore limbs, hind limbs, spine, pitch and leap, for each running species
const build = {
  1: [0.86, 0.82, 0.13, 0.075, 0.075],
  4: [0.9, 0.86, 0.09, 0.075, 0.08],
  8: [0.86, 0.84, 0.13, 0.075, 0.07],
  10: [0.84, 0.82, 0.09, 0.065, 0.07],
  11: [0.78, 0.76, 0.1, 0.06, 0.055],
  12: [0.98, 0.94, 0.08, 0.08, 0.1],
  13: [0.74, 0.74, 0.09, 0.055, 0.05],
  15: [0.92, 0.9, 0.12, 0.07, 0.075],
};
/** Every moving joint for one moment. `mood` carries gaze, greeting and rest from life.js. */
export function stance(data, i, f, t, mood = {}) {
  const g = gait(i, f, t),
    u = g.phase,
    a = u * TAU,
    c = g.clock,
    { kind, glide } = g;
  const { react = 0, dx = 0, dy = 0, greet = 0, relax = 0, curious = 0, listen = 0 } = mood;
  const active = 1 - 0.8 * glide;
  const run = kind === 'run',
    fly = kind === 'bird' || kind === 'wyrm',
    swim = kind === 'whale',
    snake = kind === 'serpent',
    shell = kind === 'shell';
  const trunk = data.parts.find((p) => p.n === 'body').b;
  const small = f === 0 ? 0.82 : 1;
  let pitch = 0,
    rise = 0,
    surge = 0;
  const spine = [];
  if (run) {
    const [, , flex, tip, leap] = build[i];
    const gather = 0.5 - 0.5 * cos(a);
    // Hind feet push the chest up, the fore feet take the weight and the back unrolls again.
    pitch = tip * sin(a - 0.5) * active - 0.07 * sin(PI * glide) * (glide > 0.02 ? 1 : 0) + 0.05 * react;
    rise = -leap * (0.42 * cos(a) + 0.2 * cos(2 * a - 0.7)) * active * 0.55 - 0.05 * glide - 0.02 * react;
    surge = -0.018 * sin(a + 0.6) * active;
    const root = turn(still, trunk[1][0], trunk[1][1], pitch, surge, rise);
    const bend = flex * (gather - 0.16) * active * small + 0.012 * sin(c * 1.7) * glide;
    spine.push(turn(root, trunk[1][0], trunk[1][1], -0.62 * bend), root, turn(root, trunk[1][0], trunk[1][1], bend));
  } else if (fly) {
    // The body sinks as the wings rise and is lifted by each downstroke, a quarter beat behind.
    const lift = sin(a - 0.35);
    rise = (0.038 * lift + 0.01 * sin(2 * a)) * active * small + 0.014 * sin(c * 0.9) - 0.03 * react;
    surge = -0.014 * sin(a - 1.2) * active;
    pitch = 0.05 * sin(a + 0.7) * active + 0.035 * sin(c * 0.61 + i) + 0.04 * glide;
    const root = turn(still, trunk[1][0], trunk[1][1], pitch, surge, rise);
    const bend = 0.05 * sin(a - 0.9) * active + 0.018 * sin(c * 0.8);
    spine.push(turn(root, trunk[1][0], trunk[1][1], -0.5 * bend), root, turn(root, trunk[1][0], trunk[1][1], bend));
  } else if (shell) {
    pitch = 0.035 * sin(a - 0.6) + 0.02 * sin(c * 0.5);
    rise = 0.02 * cos(a) + 0.012 * sin(c * 0.7);
    surge = -0.014 * sin(a);
    const root = turn(still, trunk[1][0], trunk[1][1], pitch, surge, rise);
    spine.push(root, root, root);
  } else {
    // A long body: one travelling wave runs from the neck to the tail.
    const amp = (snake ? 0.04 : 0.02) * (1 - 0.35 * glide),
      lag = snake ? 1.05 : 0.62;
    pitch = (snake ? 0.05 : 0.045) * sin(a - 1.1) * (1 - 0.4 * glide) + 0.03 * sin(c * 0.37);
    rise = 0.022 * sin(a);
    const mid = trunk[3],
      root = turn(still, mid[0], mid[1], pitch, -0.012 * sin(a), rise);
    const last = trunk.length - 1,
      swing = (k) => amp * (0.75 + (snake ? 0.2 : 0.75) * (k / last)) * sin(a - lag * k),
      move = [];
    for (let k = 0; k <= last; k++) {
      const p = trunk[max(0, k - 1)],
        q = trunk[min(last, k + 1)],
        l = hypot(q[0] - p[0], q[1] - p[1]);
      const nx = -(q[1] - p[1]) / l,
        ny = (q[0] - p[0]) / l;
      move.push([nx * swing(k), ny * swing(k)]);
    }
    for (let k = 0; k <= last; k++) {
      const A = max(0, k - 1),
        B = min(last, k + 1),
        p = trunk[A],
        q = trunk[B];
      const before = atan2(q[1] - p[1], q[0] - p[0]),
        after = atan2(q[1] + move[B][1] - p[1] - move[A][1], q[0] + move[B][0] - p[0] - move[A][0]);
      spine.push(turn(root, trunk[k][0], trunk[k][1], after - before, move[k][0], move[k][1]));
    }
  }
  const joints = {};
  for (const p of data.parts) {
    const from = chainAt(spine, p.s),
      b = p.b,
      n = p.n;
    if (n === 'body') continue;
    if (n === 'head') {
      // The head holds its line while the body works beneath it, then looks, nods or greets.
      const steady = run ? -0.72 : fly ? -0.8 : swim ? 0 : snake ? -0.45 : -0.5;
      const calm = steady * pitch + 0.05 * sin(c * 0.83 + i) + 0.028 * sin(c * 1.71) * glide;
      const nod = (q) =>
        calm +
        (run ? 0.085 * sin(a + 1.5 - q) * active : fly ? 0.03 * sin(a + 2.2 - q) * active : 0.04 * sin(a + 0.6 - q)) +
        0.1 * listen -
        0.07 * relax +
        0.05 * curious -
        0.12 * dy +
        0.05 * dx +
        0.16 * react * sin(react * PI) +
        0.12 * greet;
      const [x, y] = b[0],
        base = turn(from, x, y, nod(0) * small, 0.007 * sin(a) * active, 0);
      // The mane trails: it swings about the crown, later than the skull does.
      const crown = b[1],
        flow = 0.05 * sin(a - 1.1) * (0.4 + 0.6 * active) + 0.035 * sin(c * 1.9) + 0.6 * (nod(0.9) - nod(0));
      joints[n] = [base, turn(base, crown[0], crown[1], flow * (fly || shell ? 0.55 : 1))];
    } else if (n === 'fn' || n === 'ff' || n === 'hn' || n === 'hf' || n === 'leg') {
      let upper, lower;
      const far = n[1] === 'f';
      if (run) {
        const hind = n[0] === 'h',
          size = build[i][hind ? 1 : 0] * active * small;
        const [q, r] = hind ? hindleg(u - (far ? 0.085 : 0)) : foreleg(u - (far ? 0.1 : 0) - 0.04);
        upper = q * size * (far ? 0.9 : 1) + 0.03 * sin(c * 1.5 + (far ? 1 : 0)) * glide;
        lower = r * size * 1.25 - 0.05 * glide * sin(c * 1.2 + 1);
      } else if (shell) {
        const s = sin(a + (n === 'fn' || n === 'hf' ? 0 : 2.6)),
          l = cos(a + (n === 'fn' || n === 'hf' ? 0 : 2.6));
        upper = (n[0] === 'f' ? -0.22 : 0.2) * (0.5 + 0.5 * s);
        lower = -0.16 * (0.5 - 0.5 * l);
      } else if (snake) {
        const s = a * 1 + (far ? 2.7 : 0) + (n[0] === 'h' ? 1.7 : 0);
        upper = 0.2 * sin(s);
        lower = 0.24 * sin(s - 1.1);
      } else {
        // Talons trail behind the beat; the winged lion paddles lightly.
        const s = a - 1.1 - (far ? 0.7 : 0) - (n[0] === 'h' ? 0.8 : 0),
          k = kind === 'wyrm' ? 0.17 : 0.085;
        upper = k * sin(s) * (0.35 + 0.65 * active) + 0.02 * sin(c * 1.1);
        lower = 1.3 * k * sin(s - 0.9) * (0.35 + 0.65 * active);
      }
      const hip = turn(from, b[0][0], b[0][1], upper);
      joints[n] = [hip, turn(hip, b[1][0], b[1][1], lower)];
    } else if (n[0] === 't') {
      const fox = i === 8,
        j = n === 'tail' ? 0 : +n[1],
        last = b.length - 1;
      const size = run
        ? fox
          ? 0.062
          : 0.115
        : shell
          ? 0.09
          : snake
            ? 0.085
            : swim
              ? 0.12
              : n === 'tail'
                ? 0.075
                : 0.07;
      const pace = run ? a - 0.9 : a - (snake ? 1.05 : swim ? 0.62 : 0) * (trunk.length - 1),
        wave = snake ? 0.72 : swim ? 0.5 : 0.62;
      const chain = [];
      let m = turn(
        from,
        b[0][0],
        b[0][1],
        (run ? 0.1 * sin(a - 0.6) * active - pitch * 0.5 : 0) +
          (fox ? 0.055 * sin(c * 0.9 + j * 0.75) + (j - 5) * 0.012 * sin(c * 0.55) : 0.03 * sin(c * 0.7 + j)),
      );
      chain.push(m);
      for (let k = 1; k <= last; k++) {
        const grow = 0.55 + (0.75 * k) / last;
        const swing =
          size * grow * (0.55 + 0.45 * active) * sin(pace - wave * k - j * 0.55) +
          size * 0.5 * grow * sin(c * 1.13 - 0.8 * k + j * 1.3);
        m = turn(m, b[k - 1][0], b[k - 1][1], swing);
        chain.push(m);
      }
      joints[n] = chain;
    } else {
      // Wings and great fins.
      const near = n === 'wing';
      joints[n] = wing(p, from, near, kind, g, active, react, c, i);
    }
  }
  return { ...g, spine, joints, pitch, rise, active };
}
const slices = 12;
function wing(p, from, near, kind, g, active, react, c, i) {
  const [root, , , tip] = p.b,
    len = hypot(tip[0] - root[0], tip[1] - root[1]);
  const fin = kind === 'whale';
  // u runs along the back, v out over the span.
  const down = fin ? 1 : -1;
  const lean = fin ? 0.25 : kind === 'bird' ? 0.2 : 0.12;
  const vx = -down * lean * (fin ? -1 : 1) * (fin ? 1 : 1),
    vy = down;
  const l = hypot(vx, vy),
    v = [vx / l, vy / l],
    u = [abs(v[1]), v[1] < 0 ? v[0] : -v[0]];
  const span = abs((tip[0] - root[0]) * v[0] + (tip[1] - root[1]) * v[1]) * 1.12 + 0.02;
  const painted = fin ? 0.9 : 1.02,
    drop = (fin ? 1 : kind === 'wyrm' ? 1.95 : 2.08) * (near ? 1 : 0.96);
  const phase = g.phase - (near ? 0 : 0.02);
  const Y = new Float32Array(slices + 1),
    Z = new Float32Array(slices + 1),
    E = new Float32Array(slices + 1);
  const soar = g.glide * (fin ? 0.1 : 0.24 + 0.05 * sin(c * 1.6));
  for (let k = 0; k <= slices; k++) {
    const s = k / slices;
    // The tip arrives late: the wrist bends up on the downstroke and droops on the way back.
    const beat = wingbeat(phase - (fin ? 0.13 : 0.15) * s ** 1.2) * (fin ? 0.8 : 1);
    E[k] = painted + 0.1 - drop * beat * (0.8 + 0.2 * s) * (1 - 0.96 * g.glide) - soar * (1 - 0.8 * s) + 0.16 * react;
    if (k) {
      const e = (E[k] + E[k - 1]) / 2;
      Y[k] = Y[k - 1] + sin(e) / sin(painted) / slices;
      Z[k] = Z[k - 1] + cos(e) / sin(painted) / slices;
    }
  }
  const q = (phase - 0.06 - floor(phase - 0.06)) * TAU;
  const sweep = (fin ? 0.1 : 0.2) * sin(q) * (1 - g.glide),
    fold = 1 - (fin ? 0.05 : 0.15) * max(0, -sin(q)) * (1 - g.glide);
  const twist = (fin ? 0.12 : 0.26) * sin(q + 0.5) * (1 - g.glide);
  return { wing: true, twist, from, root, u, v, span, Y, Z, E, sweep, fold, near, len };
}
const away = 0.42; // strength of the perspective
function onWing(w, x, y, out) {
  const rx = x - w.root[0],
    ry = y - w.root[1];
  const a = rx * w.u[0] + ry * w.u[1],
    b = rx * w.v[0] + ry * w.v[1];
  let h, z, e;
  // Feathers fan out from the wrist, so the fold across a wing is an arc rather than a crease.
  const arc = (0.42 * a * a) / w.span,
    s = ((b + arc) / w.span) * slices;
  if (s <= 0) {
    h = b;
    z = 0;
    e = w.E[0];
  } else {
    const k = min(slices - 1, floor(s)),
      r = s - k;
    const reached = w.Y[k] + (w.Y[k + 1] - w.Y[k]) * r;
    h = (reached * w.span - arc * min(1, reached / max(0.02, s / slices))) * w.fold;
    z = (w.Z[k] + (w.Z[k + 1] - w.Z[k]) * r) * w.span;
    e = w.E[k] + (w.E[k + 1] - w.E[k]) * r;
  }
  const rest = max(0, b) * 0.61; // depth already present in the painted pose
  const side = w.near ? 1 : -1,
    size = 1 + side * away * (z - rest);
  // Seen a little from above, and the trailing feathers give way to the air.
  const A = (a + w.sweep * max(0, b)) * size,
    B = (h - side * 0.2 * (z - rest) + w.twist * a * min(1, max(0, b) * 6)) * size;
  const X = w.root[0] + A * w.u[0] + B * w.v[0],
    Y = w.root[1] + A * w.u[1] + B * w.v[1],
    m = w.from;
  out[0] = m[0] * X + m[2] * Y + m[4];
  out[1] = m[1] * X + m[3] * Y + m[5];
  out[2] = 1 + (w.near ? 0.13 : 0.08) * sin(1.02 - e) - (e < 0 ? 0.1 * min(1, -e * 2) : 0);
}

// ---- skinning ----
const spot = [0, 0, 1];
let mesh = new Float32Array(4000 * 5);
/** Places every vertex: x, y in body lengths from the middle of the painting, atlas position, light. */
export function skin(data, pose, i) {
  const { rest, parts, w, h } = data;
  let total = data.n;
  const hasFar = parts.some((p) => p.n === 'wing2');
  const copy = !hasFar && (pose.kind === 'bird' || pose.kind === 'wyrm') ? parts.find((p) => p.n === 'wing') : null;
  if (copy) total += copy.v[1] - copy.v[0];
  if (mesh.length < total * 5) mesh = new Float32Array(total * 5 + 2000);
  let x0 = 9,
    y0 = 9,
    x1 = -9,
    y1 = -9;
  const put = (k, x, y, a, b, light) => {
    x -= w / 2;
    y -= h / 2;
    const o = k * 5;
    mesh[o] = x;
    mesh[o + 1] = y;
    mesh[o + 2] = a;
    mesh[o + 3] = b;
    mesh[o + 4] = light;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  };
  const { spine } = pose,
    last = spine.length - 1;
  for (const p of parts) {
    const j = pose.joints[p.n],
      dim = p.n === 'ff' || p.n === 'hf' || p.n === 'wing2' ? 0.86 : 1;
    for (let k = p.v[0]; k < p.v[1]; k++) {
      const o = k * 7,
        x = rest[o],
        y = rest[o + 1],
        s = min(last, rest[o + 4]),
        W = rest[o + 5];
      const q = min(last - 1, floor(s)),
        r = s - q,
        A = spine[q],
        B = spine[q + 1];
      let X = 0,
        Y = 0,
        light = 1;
      if (W < 1) {
        const ax = A[0] * x + A[2] * y + A[4],
          ay = A[1] * x + A[3] * y + A[5];
        X = ax + (B[0] * x + B[2] * y + B[4] - ax) * r;
        Y = ay + (B[1] * x + B[3] * y + B[5] - ay) * r;
      }
      if (W > 0 && j) {
        let bx, by;
        if (j.wing) {
          onWing(j, x, y, spot);
          bx = spot[0];
          by = spot[1];
          light = 1 + (spot[2] - 1) * W;
        } else {
          const z = min(j.length - 1, rest[o + 6]),
            e = min(j.length - 2, floor(z)),
            v = z - e,
            M = j[e],
            N = j[e + 1];
          bx = M[0] * x + M[2] * y + M[4];
          by = M[1] * x + M[3] * y + M[5];
          if (v > 0) {
            bx += (N[0] * x + N[2] * y + N[4] - bx) * v;
            by += (N[1] * x + N[3] * y + N[5] - by) * v;
          }
        }
        X += (bx - X) * W;
        Y += (by - Y) * W;
      }
      put(k, X, Y, rest[o + 2], rest[o + 3], light * (1 - (1 - dim) * W));
    }
  }
  if (copy) {
    // The wing on the far side is the same wing seen across the back.
    const near = pose.joints.wing,
      far = wing({ ...copy }, near.from, false, pose.kind, pose, pose.active, 0, pose.clock, i);
    for (let k = copy.v[0], n = data.n; k < copy.v[1]; k++, n++) {
      const o = k * 7;
      onWing(far, rest[o], rest[o + 1], spot);
      const a = rest[o] - far.root[0],
        b = max(0, far.root[1] - rest[o + 1]);
      put(n, spot[0] - 0.045 - 0.1 * b - 0.12 * a, spot[1] - 0.012, rest[o + 2], rest[o + 3], 0.7 * spot[2]);
    }
  }
  return { mesh, total, copy, box: [x0, y0, x1, y1] };
}

// ---- drawing: one hidden WebGL canvas shared by every guardian on the page ----
const side = 1280;
let renderer;
function makeRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, depth: false, premultipliedAlpha: true });
  if (!gl) return null;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    renderer = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer = undefined;
  });
  const program = gl.createProgram();
  for (const [type, source] of [
    [
      gl.VERTEX_SHADER,
      `attribute vec2 place;attribute vec2 tex;attribute float shade;
      uniform vec4 frame;varying vec2 uv;varying float light;
      void main(){gl_Position=vec4((place-frame.xy)*frame.zw*vec2(2.,-2.)-vec2(1.,-1.),0.,1.);uv=tex;light=shade;}`,
    ],
    [
      gl.FRAGMENT_SHADER,
      `precision mediump float;varying vec2 uv;varying float light;uniform sampler2D skin;uniform vec3 shadow;uniform float ink;
      void main(){vec4 c=texture2D(skin,uv);vec3 k=light<1.?pow(vec3(light),shadow):vec3(light);vec3 p=min(c.rgb*k,c.a);
      // On the ink painting the coat becomes a thin wash and its shadows turn to ink.
      float g=dot(p,vec3(.3,.59,.11))/max(c.a,.001),w=smoothstep(.10,.86,g);vec3 wash=mix(vec3(.08,.11,.13),vec3(.90,.89,.85),w)*c.a;
      gl_FragColor=vec4(mix(p,mix(p,wash,.46),ink),c.a);}`,
    ],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const points = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  for (const [name, size, offset] of [
    ['place', 2, 0],
    ['tex', 2, 8],
    ['shade', 1, 16],
  ]) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 20, offset);
  }
  const frame = gl.getUniformLocation(program, 'frame'),
    shadow = gl.getUniformLocation(program, 'shadow'),
    ink = gl.getUniformLocation(program, 'ink');
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.SCISSOR_TEST);
  const ready = new Map(),
    refused = new WeakSet();
  const probe = document.createElement('canvas');
  probe.width = probe.height = 16;
  const sample = probe.getContext('2d', { willReadFrequently: true });
  // Some drivers draw an incomplete texture as black or as nothing. Look at the first frame before trusting it.
  function painted(vw, vh) {
    sample.clearRect(0, 0, 16, 16);
    sample.drawImage(canvas, 0, side - vh, vw, vh, 0, 0, 16, 16);
    const p = sample.getImageData(0, 0, 16, 16).data;
    for (let k = 0; k < p.length; k += 4) if (p[k + 3] > 48 && p[k] + p[k + 1] + p[k + 2] > 96) return true;
    return false;
  }
  function load(s, copy) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.img);
    gl.generateMipmap(gl.TEXTURE_2D);
    // Painter's order: the copied far wing goes underneath everything else.
    const list = [];
    if (copy) for (let k = copy.i[0]; k < copy.i[1]; k++) list.push(s.data.index[k] - copy.v[0] + s.data.n);
    for (const v of s.data.index) list.push(v);
    const order = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(list), gl.STATIC_DRAW);
    return { texture, order, count: list.length };
  }
  return (ctx, s, body, d, warm) => {
    if (gl.isContextLost() || refused.has(s)) return false;
    let r = ready.get(s);
    const fresh = !r;
    if (fresh) {
      if (ready.size >= 8) {
        const [old, o] = ready.entries().next().value;
        gl.deleteTexture(o.texture);
        gl.deleteBuffer(o.order);
        ready.delete(old);
      }
      r = load(s, body.copy);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, r.texture);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, r.order);
      ready.delete(s);
    }
    ready.set(s, r);
    const m = ctx.getTransform(),
      [x0, y0, x1, y1] = body.box,
      bw = x1 - x0 + 0.01,
      bh = y1 - y0 + 0.01;
    const dots = min(d * hypot(m.a, m.b) * 1.05, side / bw, side / bh),
      vw = max(8, ceil(bw * dots)),
      vh = max(8, ceil(bh * dots));
    gl.viewport(0, 0, vw, vh);
    gl.scissor(0, 0, vw + 4, vh + 4);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // Gold in shade turns to amber. Darkening all three colours alike would make it olive.
    gl.uniform3f(shadow, 1, warm ? 1.45 : 1, warm ? 1.9 : 1);
    gl.uniform1f(ink, inked ? 1 : 0);
    gl.uniform4f(frame, x0 - 0.005, y0 - 0.005, 1 / bw, 1 / bh);
    gl.bufferData(gl.ARRAY_BUFFER, body.mesh.subarray(0, body.total * 5), gl.STREAM_DRAW);
    gl.drawElements(gl.TRIANGLES, r.count, gl.UNSIGNED_SHORT, 0);
    if (fresh && (gl.getError() !== gl.NO_ERROR || !painted(vw, vh))) {
      refused.add(s);
      ready.delete(s);
      return false;
    }
    ctx.drawImage(canvas, 0, side - vh, vw, vh, (x0 - 0.005) * d, (y0 - 0.005) * d, bw * d, bh * d);
    return true;
  };
}
let inked = false;
export const paintInInk = on => (inked = on);
export const inInk = () => inked;
/** Draws the living body centred on the origin. Returns the pose, or null when only the still painting can be shown. */
export function drawBody(ctx, i, f, t, d, mood) {
  const s = pieces(i, f);
  if (!s) return null;
  try {
    if (renderer === undefined) renderer = makeRenderer();
    if (!renderer) return null;
    const pose = stance(s.data, i, f, t, mood),
      body = skin(s.data, pose, i);
    if (!renderer(ctx, s, body, d, [5, 7, 9].includes(i))) return null;
    pose.w = s.data.w;
    pose.h = s.data.h;
    pose.box = body.box;
    return pose;
  } catch (error) {
    console.warn('Guardian canvas fallback', error);
    renderer = null;
    return null;
  }
}
