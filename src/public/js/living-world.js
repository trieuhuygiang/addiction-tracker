// The living things of a clock face, each an object of its own with weight, wind and light.
// Coordinates run from -1 to 1 over the picture, upwards. Nothing here ever touches the painting itself.
const { sin, cos, PI, min, max, abs, sqrt, floor, hypot, atan2, exp } = Math;
const TAU = PI * 2;
const FLAME = 0,
  SMOKE = 1,
  CLOUD = 2,
  GLOW = 3,
  FALL = 4,
  DROP = 5,
  PETAL = 6,
  LEAF = 7,
  MAPLE = 8,
  FEATHER = 9,
  SNOW = 10,
  BUBBLE = 11,
  GLINT = 12,
  SPARK = 13,
  BOLT = 14,
  WIND = 15,
  HEARTH = 16,
  RADIANCE = 17,
  HAZE = 18;
const clip = 0.5; // added to a kind: only where fire is painted
const mix = (a, b, u) => a + (b - a) * u;
const ease = (a, b, x) => {
  const u = min(1, max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const bytes = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
const shade = (c, k) => c.map((v) => min(255, v * k));
const blend = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const WHITE = [255, 255, 255];

// A list of sprites, written straight into the memory that the graphics card reads.
function sheet(size) {
  const memory = new ArrayBuffer(size * 40),
    f = new Float32Array(memory),
    b = new Uint8Array(memory);
  return {
    memory,
    count: 0,
    put(kind, x, y, w, h, turn, frame, alpha, mid, hot) {
      if (this.count >= size || alpha < 0.004) return;
      const o = this.count * 10,
        p = o * 4 + 32;
      f[o] = x;
      f[o + 1] = y;
      f[o + 2] = w;
      f[o + 3] = h;
      f[o + 4] = turn;
      f[o + 5] = frame;
      f[o + 6] = alpha;
      f[o + 7] = kind;
      b[p] = mid[0];
      b[p + 1] = mid[1];
      b[p + 2] = mid[2];
      b[p + 4] = hot[0];
      b[p + 5] = hot[1];
      b[p + 6] = hot[2];
      this.count++;
    },
  };
}

/** Builds one face. `ring` or `face` comes from the lists, `life` holds the places marked on the painting. */
export function createWorld({ ring, face, life = {}, pieces = [], light: shine = null, dial, seed = 1 }) {
  let s = seed * 7919 + 17;
  const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    },
    span = (a, b) => a + (b - a) * rnd();
  const back = sheet(ring ? 2100 : 420),
    front = sheet(ring ? 1100 : 620);
  const at = (x, y) => [x * 2 - 1, 1 - y * 2];
  const [dx, dy, R] = dial;
  let t = 0,
    lastTouch = -10,
    surge = 0,
    flash = 0;
  // A touch launches an elemental burst from the shoulders, leaving the dial clear.
  const reactions = [];
  function respond(kind) {
    const sprite = {
      petals: PETAL, leaves: LEAF, autumn: MAPLE, feathers: FEATHER, frost: SNOW,
      water: BUBBLE, stars: GLINT, blades: WIND, flame: SPARK, thunder: GLINT,
    }[kind];
    const flying = [PETAL, LEAF, MAPLE, FEATHER, SNOW].includes(sprite);
    const rising = sprite === BUBBLE;
    const blade = sprite === WIND;
    const count = blade ? 9 : flying ? 16 : 24;
    const points = Array.from({length: count}, (_, i) => ({
      side: i%2 ? 1 : -1, speed: span(.45, 1.05), drift: span(.03, .3),
      size: span(.66, 1.26), phase: span(0, TAU), delay: span(0, .14),
      angle: (i/(count-1) - .5)*2.2,
    }));
    let start = -10;
    reactions.push(() => { start = t; });
    drawn.push(() => {
      const age = t - start;
      if (age > 2) return;
      for (const p of points) {
        const u = (age - p.delay) / (flying ? 1.65 : rising ? 1.4 : blade ? .64 : .96);
        if (u <= 0 || u >= 1) continue;
        const a = min(1, u*10) * (1-u*u);
        const v = u*(2-u);
        const x = blade ? sin(p.angle)*(.56+.62*v)
          : p.side * (.52 + p.drift + .26*v) + .06*sin(p.phase+u*7);
        const y = blade ? .04+cos(p.angle)*(.52+.59*v)
          : rising ? -.52+1.58*u*p.speed
          : .16+.25*sin(p.phase)+p.speed*(1.54*v-(flying?1.67:.7)*u*u);
        const w = p.size * (blade ? .019 : flying ? .045 : rising ? .034 : sprite===GLINT ? .092 : .028);
        const turn = blade ? -p.angle : p.phase+u*5;
        const frame = sprite===LEAF ? 4.7 : sprite===MAPLE ? 8.7 : .87;
        front.put(sprite, x, y, w, blade ? .19 : sprite===FEATHER ? w*1.9 : w,
          turn, frame, a, mid, hot);
        if (blade) front.put(GLINT, x, y, .085, .085, turn, 0, a, mid, hot);
      }
    });
  }

  const steps = [],
    lamps = [],
    drawn = [];
  // One wind for the whole face: long breaths and the odd gust. Everything light feels the same one.
  const wind = { x: 0, gust: 0, next: 2, until: 0 };
  const breeze = () => {
    if (t > wind.next) {
      wind.until = t + span(0.8, 1.7);
      wind.next = t + span(5, 11);
      wind.side = rnd() < 0.7 ? 1 : -1;
    }
    wind.gust += ((t < wind.until ? wind.side : 0) - wind.gust) * 0.02;
    wind.x = 0.32 * sin(t * 0.31) + 0.2 * sin(t * 0.73 + 1.3) + wind.gust;
  };
  // Light of a burning thing: a quick, uneven tremble around its mean.
  const burn = (k) => {
    const a = t * 5.6 + k * 31.7,
      i = floor(a),
      f = a - i,
      h = (n) => {
        const v = sin(n * 127.1 + k * 11.3) * 43758.5453;
        return v - floor(v);
      };
    return mix(h(i), h(i + 1), f * f * (3 - 2 * f)) * 0.6 + 0.4 * (0.5 + 0.5 * sin(t * 2.3 + k * 5));
  };

  // ---- flames: films of a simulated fire, each started at its own moment ----
  function flame(list, x, y, w, h, turn, tones, { masked = 0, power = 1, rate = 24, wide } = {}) {
    const own = {
      offset: span(0, 64),
      rate: rate * span(0.88, 1.14),
      wide: wide ?? rnd() < 0.45,
      flip: rnd() < 0.5 ? -1 : 1,
      k: rnd() * 9,
    };
    drawn.push(() => {
      const lean = (turn ? 0.35 : 1) * (0.1 * wind.x + 0.05 * sin(t * 1.7 + own.k)),
        grow = (0.93 + 0.14 * burn(own.k)) * (1 + 0.32 * surge),
        H = h * grow;
      const a = turn - lean;
      const f = ((t * own.rate + own.offset) % 63.99) + 0.001;
      list.put(
        FLAME + masked,
        x - sin(a) * H * 0.9,
        y + cos(a) * H * 0.9,
        w * own.flip,
        H,
        a,
        own.wide ? -f : f,
        power,
        tones[0],
        tones[1],
      );
    });
  }
  function lamp(x, y, r, tone, power, trembling, k = rnd() * 9) {
    lamps.push({
      x,
      y,
      r,
      tone,
      get: () => (trembling ? power * (0.68 + 0.5 * burn(k)) : power * (0.5 + 0.5 * sin(t * 0.8 + k))) * (1 + surge),
    });
  }
  // ---- sparks: carried up by the heat, thrown about by eddies, dying as they cool ----
  function embers(n, birth, tones, list = front) {
    const all = Array.from({ length: n }, () => ({ life: 0, age: span(0, 3), born: false }));
    steps.push((dt) => {
      for (const p of all) {
        p.age += dt;
        if (!p.born || p.age > p.life) {
          const [x, y] = birth();
          Object.assign(p, {
            born: true,
            x,
            y,
            vx: span(-0.06, 0.06),
            vy: span(0.1, 0.34),
            life: span(0.9, 2.6),
            size: span(0.0045, 0.0105),
            k: rnd() * 99,
            age: p.born ? 0 : span(0, 1.4),
          });
        }
        p.vx += (0.5 * sin(p.k + t * 3.1 + p.y * 9) + 0.35 * sin(p.k * 2 + t * 5.3) + wind.x * 0.4 - p.vx * 1.8) * dt;
        p.vy += (0.34 + 0.2 * sin(p.k * 3 + t * 4.1) - p.vy * 1.1) * dt * (1 + surge);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    });
    drawn.push(() => {
      for (const p of all) {
        if (!p.born) continue;
        const u = p.age / p.life,
          a = min(1, u * 9) * (1 - u) ** 0.8 * (0.72 + 0.28 * sin(t * 21 + p.k)),
          v = hypot(p.vx, p.vy);
        list.put(SPARK, p.x, p.y, p.size * 1.7, p.size * (1.7 + v * 3), -atan2(p.vx, p.vy), 0, a, tones[0], tones[1]);
      }
    });
  }
  // ---- falling water: streaks that speed up as they drop, and spray where they land ----
  function fall(row, { lava = false, tones }) {
    const pts = [];
    for (let k = 0; k < row.length - 1; k += 2) pts.push(at(row[k], row[k + 1]));
    const width = row[row.length - 1] * 2,
      cut = [0];
    for (let k = 1; k < pts.length; k++)
      cut.push(cut[k - 1] + hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const long = cut.at(-1);
    const along = (d) => {
      let k = 1;
      while (k < pts.length - 1 && cut[k] < d) k++;
      const u = min(1, max(0, (d - cut[k - 1]) / (cut[k] - cut[k - 1]))),
        [a, b] = [pts[k - 1], pts[k]];
      return [mix(a[0], b[0], u), mix(a[1], b[1], u), atan2(b[0] - a[0], -(b[1] - a[1]))];
    };
    const n = Math.round((lava ? 9 : 26) + long * width * (lava ? 220 : 900));
    const all = Array.from({ length: min(70, n) }, () => ({
      d: span(0, long),
      v: span(0.6, 1.4),
      side: span(-1, 1),
      size: span(0.5, 1),
      k: rnd(),
    }));
    steps.push((dt) => {
      for (const p of all) {
        p.v += (lava ? 0.02 : 1.5) * dt;
        p.d += p.v * (lava ? 0.055 : 0.52) * dt;
        if (p.d > long) Object.assign(p, { d: 0, v: span(0.45, 0.8), side: span(-1, 1), size: span(0.5, 1), k: rnd() });
      }
    });
    drawn.push(() => {
      for (const p of all) {
        const [x, y, a] = along(p.d),
          u = p.d / long,
          show = min(1, u * 7) * min(1, (1 - u) * 6);
        const w = width * 0.5 * p.side * (0.86 + 0.14 * u);
        if (lava)
          front.put(
            FALL,
            x + w * cos(a),
            y + w * sin(a),
            0.011 * p.size + 0.006,
            0.05 * p.size + 0.02,
            a,
            0,
            show * 0.6,
            tones[0],
            tones[1],
          );
        else
          front.put(
            FALL,
            x + w * cos(a),
            y + w * sin(a),
            0.0035 + 0.0045 * p.size,
            (0.018 + 0.03 * p.v) * p.size,
            a,
            0,
            show * (0.3 + 0.4 * p.k),
            tones[0],
            WHITE,
          );
      }
    });
    const [ex, ey] = pts.at(-1);
    if (!lava) {
      drops(
        Math.round(6 + width * 90),
        () => [ex + span(-0.5, 0.5) * width, ey, span(-0.16, 0.16), span(0.1, 0.34)],
        tones,
        0.55,
      );
      mist(ex, ey + 0.01, width * 1.5 + 0.05, 3, 0.5, front);
    }
  }
  // ---- drops: thrown up, pulled down ----
  function drops(n, birth, tones, scale = 1) {
    const all = Array.from({ length: n }, () => ({ age: span(0, 1.2), life: 0 }));
    steps.push((dt) => {
      for (const p of all) {
        p.age += dt;
        if (p.age > p.life) {
          const first = !p.life,
            [x, y, vx, vy] = birth();
          Object.assign(p, {
            x,
            y,
            vx,
            vy,
            age: first ? -span(0, 1.2) : -span(0, 0.35),
            life: span(0.5, 1.1),
            size: (rnd() ** 2.2 * 0.011 + 0.0032) * scale,
          });
        }
        if (p.age < 0) continue;
        p.vy -= 0.95 * dt;
        p.vx += (wind.x * 0.2 - p.vx * 0.5) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    });
    drawn.push(() => {
      for (const p of all) {
        if (p.age < 0) continue;
        const u = p.age / p.life,
          v = hypot(p.vx, p.vy);
        front.put(
          DROP,
          p.x,
          p.y,
          p.size,
          p.size * (1 + min(1.2, v * 0.8)),
          -atan2(p.vx, p.vy),
          0,
          min(1, u * 10) * min(1, (1 - u) * 4),
          tones[0],
          WHITE,
        );
      }
    });
  }
  // ---- cloud: a lit, solid body that sails and slowly turns, never boiling ----
  function mist(
    x,
    y,
    size,
    n,
    alpha,
    list,
    tones = [
      [150, 172, 200],
      [250, 252, 255],
    ],
  ) {
    for (let k = 0; k < n; k++) {
      const p = {
        x: min(0.86, max(-0.86, x + span(-0.6, 0.6) * size * 1.6)),
        y: y + span(-0.3, 0.3) * size,
        r: size * span(0.75, 1.2),
        f: floor(rnd() * 8),
        k: rnd() * TAU,
        v: span(0.01, 0.022) * (rnd() < 0.5 ? -1 : 1),
        life: span(13, 22),
        age: rnd(),
      };
      drawn.push(() => {
        const u = (t / p.life + p.age) % 1,
          show = sin(PI * u) ** 0.8;
        list.put(
          CLOUD,
          p.x + p.v * (u - 0.5) * p.life + 0.02 * wind.x,
          p.y + 0.012 * u,
          p.r * (0.92 + 0.16 * u),
          p.r * (0.92 + 0.16 * u),
          0.05 * sin(p.k),
          p.f,
          alpha * show,
          tones[0],
          tones[1],
        );
      });
    }
  }
  function smoke(x, y, h, alpha, list, tones) {
    const own = span(0, 64);
    drawn.push(() => {
      const a = -0.09 * wind.x;
      list.put(SMOKE, x - sin(a) * h, y + cos(a) * h, h * 0.5, h, a, (t * 13 + own) % 63.99, alpha, tones[0], tones[1]);
    });
  }
  function bolts(x0, y0, x1, y1, tones, every, list = front) {
    const b = { next: span(0.2, 1), until: 0, paths: [], power: 0 };
    const strike = (ax, ay, bx, by, bend, w, power) => {
      let pts = [
        [ax, ay],
        [bx, by],
      ];
      for (let r = bend; pts.length < 26; r *= 0.54) {
        const out = [pts[0]];
        for (let k = 1; k < pts.length; k++) {
          const [p, q] = [pts[k - 1], pts[k]],
            l = hypot(q[0] - p[0], q[1] - p[1]) || 1,
            o = span(-r, r);
          out.push([(p[0] + q[0]) / 2 - ((q[1] - p[1]) / l) * o, (p[1] + q[1]) / 2 + ((q[0] - p[0]) / l) * o], q);
        }
        pts = out;
      }
      b.paths.push({ pts, w, power });
      return pts;
    };
    steps.push((dt) => {
      if (t > b.next || (face?.brazier && lastTouch >= t-dt)) {
        b.paths = [];
        const [ax, ay, bx, by] = typeof x0 === 'function' ? x0() : [x0, y0, x1, y1],
          l = hypot(bx - ax, by - ay);
        const main = strike(ax, ay, bx, by, l * 0.13, 0.012, 1);
        for (let k = 0; k < 3; k++) {
          const p = main[2 + floor(rnd() * (main.length - 4))],
            a = atan2(by - ay, bx - ax) + span(-1, 1);
          strike(
            p[0],
            p[1],
            p[0] + cos(a) * l * span(0.15, 0.32),
            p[1] + sin(a) * l * span(0.15, 0.32),
            l * 0.05,
            0.007,
            0.6,
          );
        }
        b.power = 1;
        b.strokes = floor(span(1, 4));
        b.again = t + 0.06;
        b.next = t + span(every * 0.45, every * 1.5) / (1 + 2 * surge);
        flash = max(flash, 0.55);
      }
      if (b.strokes > 0 && t > b.again) {
        b.strokes--;
        b.power = span(0.6, 1);
        b.again = t + span(0.05, 0.11);
        flash = max(flash, 0.35);
      }
      b.power *= exp(-dt * 11);
    });
    drawn.push(() => {
      if (b.power < 0.02) return;
      for (const { pts, w, power } of b.paths)
        for (let k = 1; k < pts.length; k++) {
          const [p, q] = [pts[k - 1], pts[k]],
            l = hypot(q[0] - p[0], q[1] - p[1]);
          list.put(
            BOLT,
            (p[0] + q[0]) / 2,
            (p[1] + q[1]) / 2,
            w * 5,
            l * 0.56,
            -atan2(q[0] - p[0], q[1] - p[1]),
            0,
            b.power * power,
            tones[0],
            tones[1],
          );
        }
    });
  }
  function glints(list) {
    if (!list.length) return;
    const all = [];
    let next = 0.4;
    steps.push(() => {
      if (t < next) return;
      next = t + span(0.35, 1.1);
      const [x, y] = list[floor(rnd() * list.length)];
      all.push({ x, y, at: t, r: span(0.035, 0.075), life: span(0.5, 0.9) });
      if (all.length > 8) all.shift();
    });
    drawn.push(() => {
      for (const p of all) {
        const u = (t - p.at) / p.life;
        if (u < 1) front.put(GLINT, p.x, p.y, p.r * sin(PI * u), p.r * sin(PI * u), 0, 0, sin(PI * u), WHITE, hot);
      }
    });
  }
  // ---- light things in the wind: they tumble, stall and slide as real ones do ----
  function flutter(kind, n, tones, { orbit = 0, big = 1 } = {}) {
    const which = { [PETAL]: 0, [LEAF]: 4, [MAPLE]: 8 }[kind] || 0;
    const heavy = kind === SNOW ? 0.55 : kind === FEATHER ? 0.5 : kind === PETAL ? 0.8 : 1;
    const born = (p, first) => {
      const far = rnd();
      Object.assign(p, {
        far,
        x: dx + span(-1.05, 1.05),
        y: first ? span(-1.05, 1.05) : span(0.85, 1.12),
        vx: 0,
        vy: 0,
        size: mix(0.03, kind === MAPLE ? 0.095 : 0.074, far * far) * big * (kind === SNOW ? 0.33 : 1),
        which: which + floor(rnd() * (kind === MAPLE ? 6 : 4)),
        spin: span(-1, 1),
        a: rnd() * TAU,
        roll: rnd() * TAU,
        rate: span(1.4, 2.8),
        tone: rnd(),
        age: first ? 1 : 0,
        r: R + mix(0.1, 0.44, rnd()),
        o: rnd() * TAU,
        level: rnd() * TAU,
      });
    };
    const all = Array.from({ length: n }, () => {
      const p = {};
      born(p, true);
      return p;
    });
    steps.push((dt) => {
      for (const p of all) {
        p.age += dt;
        p.roll += p.rate * dt * (1 + abs(wind.x));
        // Edge-on it drops, flat it glides sideways: the zigzag of a falling petal.
        const flat = abs(cos(p.roll)),
          slide = sin(p.roll) * cos(p.roll);
        if (orbit) {
          p.o += dt * orbit * (1.4 - p.r) * (1 + 0.5 * wind.x) * 1.6;
          p.x = dx + cos(p.o) * p.r;
          p.y = dy + sin(p.o) * p.r + 0.03 * sin(t * 0.9 + p.level);
          p.a += p.spin * dt;
          continue;
        }
        p.vx += (wind.x * 0.34 + slide * (kind === SNOW ? 0.08 : 0.42) - p.vx * 2.2) * dt;
        p.vy += (-0.42 * heavy * (1.15 - 0.65 * flat) - p.vy * 2.4) * dt;
        p.x += p.vx * dt * (0.6 + 0.8 * p.far);
        p.y += p.vy * dt * (0.6 + 0.8 * p.far);
        p.a += (p.spin + slide * 1.8) * dt;
        if (p.y < -1.14 || abs(p.x) > 1.2) born(p, false);
      }
    });
    drawn.push(() => {
      for (const p of all) {
        const list = p.far < 0.42 ? back : front,
          turn = cos(p.roll),
          light = 0.5 + 0.49 * turn,
          show = min(1, p.age * 2) * mix(0.72, 1, p.far);
        if (kind === SNOW) list.put(kind, p.x, p.y, p.size, p.size, p.a, p.far > 0.55 ? 1 : 0, show, WHITE, WHITE);
        else if (kind === FEATHER)
          list.put(
            kind,
            p.x,
            p.y,
            p.size * 1.7 * (0.3 + 0.7 * abs(turn)),
            p.size * 1.7,
            p.a,
            light,
            show,
            blend(tones[0], tones[1], p.tone * 0.35),
            tones[1],
          );
        else
          list.put(
            kind,
            p.x,
            p.y,
            p.size * (0.2 + 0.8 * abs(turn)) * (turn < 0 ? -1 : 1),
            p.size,
            p.a,
            p.which + light,
            show,
            tones[0],
            tones[1],
          );
      }
    });
  }
  function bubbles(n, tones) {
    const all = Array.from({ length: n }, () => ({
      y: span(-1.1, 1),
      x: span(-1, 1),
      r: span(0.008, 0.026),
      k: rnd() * TAU,
    }));
    steps.push((dt) => {
      for (const p of all) {
        p.y += dt * (0.07 + p.r * 5.5);
        p.x += dt * 0.05 * sin(t * 2.2 + p.k);
        if (p.y > 1.13) Object.assign(p, { y: -1.12, x: span(-1, 1) });
      }
    });
    drawn.push(() =>
      all.forEach((p, i) =>
        (i % 3 ? front : back).put(
          BUBBLE,
          p.x,
          p.y,
          p.r,
          p.r * (1 + 0.05 * sin(t * 7 + p.k)),
          0,
          0,
          0.85,
          tones[0],
          tones[1],
        ),
      ),
    );
  }
  function dust(n, tones, list = front) {
    const all = Array.from({ length: n }, () => ({
      x: span(-1, 1),
      y: span(-1, 1),
      vx: 0,
      vy: 0,
      k: rnd() * TAU,
      size: span(0.005, 0.013),
      rate: span(0.5, 1.4),
    }));
    steps.push((dt) => {
      for (const p of all) {
        p.vx += (wind.x * 0.12 + 0.07 * sin(t * 0.7 + p.k) - p.vx) * dt;
        p.vy += (0.035 + 0.06 * sin(t * 0.53 + p.k * 2) - p.vy) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > 1.1 || abs(p.x) > 1.12) Object.assign(p, { x: span(-1, 1), y: -1.05 });
      }
    });
    drawn.push(() =>
      all.forEach((p) =>
        list.put(
          SPARK,
          p.x,
          p.y,
          p.size * 1.6,
          p.size * 1.6,
          0,
          0,
          0.25 + 0.75 * max(0, sin(t * p.rate + p.k)) ** 3,
          tones[0],
          tones[1],
        ),
      ),
    );
  }
  // Fireflies wander in curves and light up by turns.
  function fireflies(n) {
    const all = Array.from({ length: n }, () => ({
      x: span(-0.95, 0.95),
      y: span(-0.95, 0.95),
      a: rnd() * TAU,
      k: rnd() * 40,
      rate: span(0.55, 0.95),
    }));
    const tones = [
      [150, 215, 30],
      [250, 255, 150],
    ];
    steps.push((dt) => {
      for (const p of all) {
        p.a += (sin(t * 0.8 + p.k) * 1.7 + sin(t * 1.9 + p.k * 3) * 1.2) * dt;
        const inward = atan2(dy - p.y, dx - p.x),
          far = hypot(p.x - dx, p.y - dy);
        if (far > 1.02) p.a += sin(inward - p.a) * 3 * dt;
        if (far < R + 0.12) p.a -= sin(inward - p.a) * 5 * dt;
        p.x += cos(p.a) * 0.085 * dt;
        p.y += sin(p.a) * 0.085 * dt;
      }
    });
    drawn.push(() => {
      for (const p of all) {
        const on = max(0, sin(t * p.rate + p.k)) ** 2.2;
        front.put(GLOW, p.x, p.y, 0.062, 0.062, 0, 0, on * 0.6, tones[0], tones[1]);
        front.put(SPARK, p.x, p.y, 0.015, 0.015, 0, 0, 0.15 + on, tones[0], tones[1]);
      }
    });
  }

  // ---- pieces on cords: true pendulums, pushed by the wind; long ones swing slowly ----
  const hung = pieces.map((p) => {
    const amount = min(0.2, p[10]),
      way = p[11];
    return {
      way,
      amount,
      pin: p[8], length: p[3],
      a: 0,
      v: 0,
      rate: 5.2 / sqrt(max(0.05, p[3]) * 2.1),
      k: rnd() * TAU,
      beat: rnd() * TAU,
      brisk: 0,
      next: span(0, 4),
      out: [0, 0, 0],
    };
  });
  steps.push((dt) => {
    for (const q of hung) {
      if (q.way === 2) {
        // A butterfly rests with slow wings, then beats them a few times.
        if (t > q.next) {
          q.until = t + span(0.7, 1.6);
          q.next = t + span(2.5, 6);
        }
        q.brisk += ((t < q.until ? 1 : 0) - q.brisk) * dt * 5;
        q.beat += dt * mix(1.1, 12, q.brisk + surge * 0.7);
      } else if (q.way === 0) {
        const pull = -q.rate * q.rate * sin(q.a - wind.x * q.amount * 0.7),
          kick = (sin(t * 2.7 + q.k) + sin(t * 4.3 + q.k * 2)) * q.amount * 2.2 * (0.3 + abs(wind.x));
        q.v += (pull + kick - q.v * (face?.brazier ? 1.94 : .55)) * dt;
        q.a += q.v * dt;
      }
    }
  });

  // ================================================================ paintings
  let mid, hot;
  const pulse = () => (0.5 + 0.5 * sin(t * 0.9 + seed)) ** 1.4;
  if (face) {
    [mid, hot] = face.tones.map(bytes);
    if (face.brazier) {
      if (face.response) respond(face.response);
      const core = blend(hot, WHITE, .2);
      // Low haze drifts about the feet.
      const pale = [blend(mid, [70, 90, 125], .55), blend(hot, mid, .30)];
      for (const [side, far] of [[-1, 0], [1, 40]])
        drawn.push(() => back.put(HAZE, side * .66 + .03 * wind.x, -.80, .46, .26, 0, side * t * .8 + far, .42, pale[0], pale[1]));
      // Radiance stands behind everything: broad, quiet, a little brighter with each breath of the fire.
      drawn.push(() => back.put(RADIANCE, dx, dy, 1.1, 1.1, 0, t, .82 + .10 * sin(t * .7) + .3 * surge, mid, hot));
      drawn.push(() => back.put(GLOW, 0, -.80, .96, .44, 0, 0, .36 + burn(3) * .22, mid, core));
      // The painted feet stand before the fire. Two beds of flame, never at the same moment of the film.
      for (const [w, h, start, rate, flip, power, tones] of [
        [.80, .43, span(0, 48), 21, -1, .40, [blend(mid, [0, 0, 0], .12), mid]],
        [.66, .40, span(0, 48), 25, 1, 1, [mid, core]],
      ])
        drawn.push(() => {
          const H = h * (.95 + .10 * burn(rate)) * (1 + .22 * surge);
          back.put(HEARTH, .012 * wind.x, -.965 + H, w * flip, H, -.05 * wind.x, (t * rate + start) % 47.999, power, tones[0], tones[1]);
        });
      lamp(0, -.72, .50, mid, .50, true);
      embers(22, () => [span(-.42, .42), span(-.93, -.80)], [mid, core], back);
      embers(7, () => [(rnd() < .5 ? -1 : 1) * span(.30, .78), -.95], [mid, core], front);
      drawn.push(() => front.put(HAZE, .04 * wind.x, -1.0, 1.08, .10, 0, 90 + t * .7, .30, pale[0], pale[1]));
      // The jewel on the lid: a halo that swells slowly, and a star at its brightest moment.
      if (shine?.gem) {
        const [x, y, r] = shine.gem;
        lamp(x, y, r * 2.6, blend(mid, WHITE, .3), .16, false, 2);
        drawn.push(() => {
          const u = pulse();
          front.put(GLOW, x, y, r * 2.9, r * 2.9, 0, 0, .10 + .20 * u + .2 * surge, mid, hot);
          front.put(GLINT, x, y + r * .25, r * (1.0 + .9 * u), r * (1.0 + .9 * u), 0, 0, .10 + .55 * u ** 3, mid, hot);
        });
      }
    }
    const fire = (life.pal || face.tones).map(bytes);
    if (life.hearth) {
      const [x, y, w, h] = life.hearth,
        n = Math.round(3 + w * 9);
      for (let layer = 0; layer < 2; layer++)
        for (let k = 0; k < n; k++) {
          const u = (k + 0.5 + span(-0.25, 0.25)) / n,
            tall = h * (layer ? 1.35 : 2.0) * (0.75 + 0.5 * sin(PI * u)),
            [px, py] = at(x + w * u, y + h * (1.12 - 0.1 * layer));
          flame(front, px, py, (w / n) * 2.3 + 0.02, tall, 0, fire, {
            masked: clip,
            power: layer ? 1 : 0.8,
            rate: 27,
            wide: false,
          });
        }
      const [cx, cy] = at(x + w / 2, y + h / 2);
      lamp(cx, cy, w * 1.15, fire[0], 0.42, true, 1);
      drawn.push(() =>
        front.put(GLOW, cx, cy, w * 1.9, h * 5.2, 0, 0, 0.12 + 0.13 * burn(1) + 0.2 * surge, fire[0], fire[1]),
      );
      embers(12, () => at(x + w * span(0.1, 0.9), y + h * 0.35), fire);
      // What the kiln brews leaves by the lid, behind its shoulders.
      const [lx, ly] = at(0.5, 0.2);
      for (const side of [-1, 1])
        smoke(lx + side * 0.2, ly - 0.02, 0.36, 0.4, back, [
          shade(blend(mid, WHITE, 0.35), 0.6),
          blend(hot, WHITE, 0.55),
        ]);
    }
    if (life.fire) {
      const tones = (life.firepal || life.pal || face.tones).map(bytes);
      for (const [x, y, w, h] of life.fire) {
        const [px, py] = at(x, y);
        if (face.brazier) {
          const start = span(0, 48), k = rnd() * 9;
          drawn.push(() => {
            const H = h * 1.12 * (.93 + .14 * burn(k)) * (1 + .25 * surge);
            front.put(HEARTH + clip, px, py + H * .78, w * 1.45 * (k > 4 ? 1 : -1), H, -.10 * wind.x, (t * 25 + start) % 47.999, .72, tones[0], blend(tones[0], tones[1], .62));
          });
          lamp(px, py + h * 0.6, w * 1.7, tones[0], 0.3, true);
          continue;
        }
        flame(front, px, py, w * 1.3, h * 1.15, 0, tones, { power: 0.92 });
        flame(front, px + span(-0.3, 0.3) * w, py, w * 0.95, h * 0.85, 0, tones, { power: 0.85 });
        lamp(px, py + h * 0.6, w * 1.7, tones[0], 0.3, true);
      }
      embers(
        6 + life.fire.length * 3,
        () => {
          const [x, y, w, h] = life.fire[floor(rnd() * life.fire.length)];
          return at(x + span(-0.3, 0.3) * w, y - span(0.2, 0.8) * h);
        },
        tones,
      );
    }
    if (life.sun) {
      const [x, y, r, from, to, n] = life.sun,
        [cx, cy] = at(x, y);
      for (let layer = 0; layer < 2; layer++)
        for (let k = 0; k < n; k++) {
          const a = (-(from + ((to - from) * (k + 0.5 + span(-0.2, 0.2))) / n) * PI) / 180,
            q = r * 2 + 0.01,
            big = (layer ? 0.7 : 1) * (0.7 + 0.5 * sin(((k + 0.5) / n) * PI)) * span(0.85, 1.15);
          // A star's fire leaves its surface and is drawn upwards.
          const vx = cos(a),
            vy = sin(a) + 0.35;
          // On a kiln they burn behind the painted moon or sun, which stays clear.
          flame(face.brazier ? back : front, cx + cos(a) * q, cy + sin(a) * q, 0.12 * big + 0.03, 0.19 * big, -atan2(vx, vy), fire, {
            power: 0.68,
          });
        }
      lamp(cx + r * 1.5, cy + r * 1.5, 0.7, fire[0], 0.26, true);
      embers(
        20,
        () => {
          const a = (span(-to, -from) * PI) / 180;
          return [cx + cos(a) * r * 2.2, cy + sin(a) * r * 2.2];
        },
        fire,
      );
    }
    const water = [blend(mid, WHITE, 0.45), WHITE];
    for (const row of life.falls || []) fall(row, { tones: water });
    for (const row of life.lava || []) fall(row, { lava: true, tones: [fire[0], [255, 236, 150]] });
    for (const [x, y, lean, force = 1] of life.spray || []) {
      const [px, py] = at(x, y);
      drops(
        force > 1 ? 22 : 9,
        () => [
          px + span(-0.05, 0.05) / force,
          py + span(-0.03, 0.03),
          lean * span(0.3, 1) + span(-0.1, 0.1),
          span(0.18, 0.5) * sqrt(force),
        ],
        water,
        force > 1 ? 1.1 : 1.25,
      );
    }
    // Before a kiln the clouds are torn haze, so its carving is never hidden.
    if (face.brazier)
      for (const [x, y, size] of life.mist || []) {
        const [px, py] = at(x, y), own = span(0, 60), way = px < 0 ? -1 : 1;
        for (const [list, power] of [[back, .36], [front, .08]])
          drawn.push(() => list.put(HAZE, px + way * .12 + .03 * wind.x, py + .03, size * 2.3, size * 1.5, 0,
            own + way * t * .8, power, blend(mid, [150, 170, 200], .5), blend(hot, [225, 234, 248], .6)));
      }
    else for (const [x, y, size, n] of life.mist || [])
      mist(...at(x, y), size * 1.35, n + 1, 0.6, front, [blend(mid, [220, 227, 240], 0.85), blend(hot, WHITE, 0.85)]);
    for (const [x, y, h] of life.smoke || [])
      smoke(...at(x, y), h, 0.4, back, [
        [60, 44, 44],
        [170, 140, 130],
      ]);
    for (const [x0, y0, x1, y1] of life.bolt || []) bolts(...at(x0, y0), ...at(x1, y1), [mid, hot], 1.2);
    (life.lamp || []).filter(([, , , still]) => !(face.brazier && still)).forEach(([x, y, r, still], k) => {
      const [px, py] = at(x, y),
        warm = still ? mid : [255, 150, 50];
      lamp(px, py, r * 2.4, still ? blend(mid, WHITE, 0.4) : warm, still ? 0.2 : 0.38, !still, k * 3 + 2);
      drawn.push(() => {
        const a = still ? 0.05 + 0.09 * (0.5 + 0.5 * sin(t * 0.8 + k * 3 + 2)) : 0.1 + 0.16 * burn(k * 3 + 2);
        front.put(GLOW, px, py, r * 4.2, r * 4.2, 0, 0, a + 0.2 * surge, still ? mid : warm, hot);
      });
    });
    // A moving highlight follows each engraved edge, sword or falling star.
    for (const [x0, y0, x1, y1, period, delay, width = .025] of life.streaks || []) {
      const [ax, ay] = at(x0, y0), [bx, by] = at(x1, y1);
      const angle = atan2(ax - bx, by - ay);
      drawn.push(() => {
        const u = (t / period + delay) % 1;
        const light = sin(PI * u) ** 2;
        const x = mix(ax, bx, u), y = mix(ay, by, u);
        front.put(WIND, x, y, width, .16, angle, 0, light, mid, hot);
        front.put(GLINT, x, y, .08, .08, angle, 0, light, mid, hot);
      });
    }
    if (life.butterflies) {
      for (let i = 0; i < life.butterflies; i++) {
        const side = i % 2 ? 1 : -1;
        drawn.push(() => {
          const phase = t * (1.1 + .12 * i) + i * 2;
          const x = side * (.8 + .16 * sin(phase)), y = .24 + .49 * cos(phase * .73);
          const spread = .012 + .041 * abs(sin(t * 9 + i));
          for (const wing of [-1, 1]) {
            front.put(PETAL, x + wing * spread, y + .028, spread, .064, -wing * .74, 0, .95, mid, hot);
            front.put(PETAL, x + wing * spread * .67, y - .031, spread * .73, .04, wing * .6, 0, .9, mid, hot);
          }
          front.put(SPARK, x, y, .032, .042, 0, 0, .85, mid, hot);
        });
      }
    }
    if (life.chime) {
      drawn.push(() => {
        const u = (t / 2.8) % 1;
        for (const side of [-1, 1]) {
          for (let j = 0; j < 9; j++) {
            const a = (j - 4) * .16;
            const radius = .1 + u * .56;
            front.put(WIND, side * (.58 + radius * cos(a)), -.13 + radius * sin(a),
              .012, radius * .19, side * a, 0, (1 - u) ** 2, mid, hot);
          }
        }
      });
    }
    if (life.fly) fireflies(life.fly);
    glints((shine?.glint || life.glint || []).map(([x, y]) => at(x, y)));
    const PINK = [
      [226, 62, 122],
      [255, 226, 238],
    ];
    const many = (n) => life.motes || n,
      kind = face.motes,
      set = [mid, hot],
      orbit = face.orbit || 0;
    if (kind === 1) flutter(PETAL, many(24), life.petal ? life.petal.map(bytes) : PINK, { orbit });
    else if (kind === 2) flutter(SNOW, 40, [WHITE, WHITE]);
    else if (kind === 3) {
      if (life.maple) flutter(MAPLE, many(16), set);
      else flutter(LEAF, many(15), set);
    } else if (kind === 4) bubbles(15, [blend(mid, WHITE, 0.4), WHITE]);
    else if (kind === 6) flutter(FEATHER, 9, [mid, hot], { orbit });
    else if (kind === 5 || kind === 8) dust(26, set);
    else if (kind === 7) dust(30, [blend(mid, WHITE, 0.3), WHITE]);
  }

  // ================================================================ rings
  if (ring) {
    const tones = ring.tones.map(bytes),
      A = tones.slice(0, 3),
      B = tones.length > 3 ? tones.slice(3) : A;
    [, mid, hot] = A;
    const pick = (a) =>
      ring.blend === 1
        ? cos(a) < 0
          ? A
          : B
        : ring.blend === 2
          ? sin(a * 3) > 0
            ? A
            : B
          : ring.blend === 3
            ? sin(a * 2) > 0
              ? A
              : B
            : A;
    const rim = R + 0.07;
    drawn.push(() => {
      const breath = 0.3 + 0.03 * sin(t * 0.8) + 0.2 * surge;
      back.put(GLOW, dx, dy, 1.12, 1.12, 0, 0, breath, mid, hot);
    });
    const kind = ring.kind;
    // A body that runs round the rim: broad strokes make its mass, fine ones the threads of its current.
    const stream = (n, { r0, r1, wide, long, speed, alpha, colours, list = back, lead = 1, pull = 1.2, dense = 1 }) => {
      const all = Array.from({ length: n }, () => {
        const q = rnd() ** dense;
        return {
          a: rnd() * TAU,
          q,
          r: mix(r0, r1, q),
          w: span(wide[0], wide[1]),
          l: span(long[0], long[1]),
          v: span(speed[0], speed[1]),
          c: rnd(),
          k: rnd() * TAU,
          life: span(3, 6),
          age: rnd(),
        };
      });
      const gone = all.map(() => 0);
      steps.push((dt) => all.forEach((p, i) => (gone[i] += dt * p.v * (rim / p.r) ** pull * (1 + 0.8 * surge))));
      drawn.push(() => {
        all.forEach((p, i) => {
          const u = (t / p.life + p.age) % 1,
            a = p.a + gone[i],
            r = p.r + lead * 0.05 * (u - 0.5) * (r1 - r0) * 4,
            [m, h] = colours(p, a),
            show = sin(PI * u) ** 0.7 * alpha;
          for (let k = -1; k <= 1; k++) {
            const b = a + (k * p.l) / r;
            list.put(
              WIND,
              dx + cos(b) * r,
              dy + sin(b) * r,
              p.w * (1 - 0.2 * abs(k)),
              p.l * 0.95,
              b,
              0,
              show * (k ? 0.62 : 0.9),
              m,
              h,
            );
          }
        });
      });
    };
    if (kind === 0 || kind === 6) {
      // A crown of real flames. Fire leans upwards; a corona streams straight out.
      const crown = kind === 6;
      for (let layer = 0; layer < 3; layer++) {
        const n = crown ? 30 : 27;
        for (let k = 0; k < n; k++) {
          const a = ((k + layer * 0.37 + span(-0.25, 0.25)) / n) * TAU,
            up = crown ? 0.12 : 0.62,
            vx = cos(a),
            vy = sin(a) + up;
          const lift = crown ? 1 : 0.72 + 0.42 * ease(-0.8, 0.9, sin(a)),
            size = [1, 0.8, 0.58][layer] * span(0.82, 1.2) * lift,
            set = pick(a);
          flame(
            back,
            dx + cos(a) * (rim - 0.05),
            dy + sin(a) * (rim - 0.05),
            (crown ? 0.125 : 0.17) * size,
            (crown ? 0.31 : 0.3) * size,
            -atan2(vx, vy),
            [layer ? set[1] : blend(set[0], set[1], 0.55), set[2]],
            { power: [0.8, 0.95, 1][layer], rate: crown ? 21 : 25 },
          );
        }
      }
      embers(
        crown ? 24 : 34,
        () => {
          const a = rnd() * TAU;
          return [dx + cos(a) * (rim + 0.05), dy + sin(a) * (rim + 0.05)];
        },
        [mid, hot],
      );
      for (let k = 0; k < 6; k++)
        lamp(dx + cos((k * TAU) / 6) * rim, dy + sin((k * TAU) / 6) * rim, 0.3, pick((k * TAU) / 6)[1], 0.36, true);
    }
    if (kind === 2 || kind === 3) {
      // Banks of cloud sail round the rim. Their light always comes from above, as it should.
      const storm = kind === 3;
      const set = storm
        ? [shade(tones[0], 0.9), shade(blend(tones[1], [112, 118, 140], 0.72), 0.92)]
        : [blend(tones[0], tones[1], 0.62), blend(tones[2], WHITE, 0.4)];
      // Three rows deep: far billows first, dimmer; the near ones hug the rim and catch the light.
      const all = [];
      [
        [0.84, 17, 0.24, 0.1],
        [0.76, 17, 0.27, 0.55],
        [0.67, 15, 0.24, 1],
      ].forEach(([r, n, size, near], row) => {
        for (let k = 0; k < n; k++)
          all.push({
            a: ((k + row * 0.4 + span(-0.3, 0.3)) / n) * TAU,
            r: r + span(-0.035, 0.045),
            size: size * span(0.8, 1.25),
            f: floor(rnd() * 8),
            v: mix(0.026, 0.04, near) * (storm ? 1.6 : 1),
            near,
            k: rnd() * TAU,
            flip: rnd() < 0.5 ? -1 : 1,
          });
      });
      const veil = [blend(set[0], set[1], 0.35), set[1]];
      drawn.push(() => {
        const lit = storm ? 1 + flash * 1.9 : 1;
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * TAU + t * 0.03;
          back.put(GLOW, dx + cos(a) * 0.72, dy + sin(a) * 0.72, 0.3, 0.3, 0, 0, storm ? 0.1 : 0.2, veil[0], veil[1]);
        }
        for (const p of all) {
          const a = p.a + t * p.v,
            y = sin(a),
            // The sky lights the upper billows more than the ones underneath.
            day = lit * mix(0.55, 1.04, p.near) * mix(0.86, 1.06, 0.5 + 0.5 * y);
          back.put(
            CLOUD,
            dx + cos(a) * p.r,
            dy + y * p.r + 0.006 * sin(t * 0.5 + p.k),
            p.size * p.flip,
            p.size * 0.92,
            0,
            p.f,
            mix(0.8, 1, p.near),
            shade(set[0], day),
            shade(set[1], day),
          );
        }
      });
      if (storm)
        for (let k = 0; k < 2; k++)
          bolts(
            () => {
              const a = rnd() * TAU,
                b = a + span(0.5, 1.1),
                r = span(0.68, 0.86);
              return [dx + cos(a) * r, dy + sin(a) * r, dx + cos(b) * r, dy + sin(b) * r];
            },
            0,
            0,
            0,
            [mid, hot],
            1.5,
          );
    }
    if (kind === 1) {
      // A whirl of rushing water: a deep body, bright threads on it, foam at the crest, drops flung off.
      const deep = tones[0],
        blue = tones[1],
        pale = tones[2];
      stream(230, {
        r0: rim - 0.03,
        r1: rim + 0.25,
        wide: [0.016, 0.034],
        long: [0.09, 0.17],
        speed: [0.55, 0.75],
        alpha: 0.85,
        dense: 1.25,
        colours: (p) => [blend(deep, blue, 0.25 + 0.6 * p.c), blend(blue, pale, 0.12 + 0.4 * p.q)],
      });
      stream(150, {
        r0: rim - 0.02,
        r1: rim + 0.29,
        wide: [0.0022, 0.006],
        long: [0.04, 0.12],
        speed: [0.62, 0.9],
        alpha: 0.95,
        colours: () => [pale, WHITE],
      });
      // Foam gathers in patches along the crest.
      const foam = Array.from({ length: 620 }, () => {
        const patch = floor(rnd() * 9);
        return {
          a: ((patch + rnd() ** 1.6 * 0.95) / 9) * TAU,
          r: rim + 0.25 + (rnd() + rnd() - 1) * 0.06,
          size: rnd() ** 2.5 * 0.013 + 0.004,
          k: rnd(),
        };
      });
      const flung = Array.from({ length: 150 }, () => ({ age: 9, life: span(0, 1) }));
      steps.push((dt) => {
        for (const p of flung) {
          p.age += dt;
          if (p.age > p.life) {
            const a = rnd() * TAU,
              r = rim + span(0.2, 0.3),
              v = span(0.22, 0.42);
            Object.assign(p, {
              x: dx + cos(a) * r,
              y: dy + sin(a) * r,
              vx: -sin(a) * v + cos(a) * v * 0.45,
              vy: cos(a) * v + sin(a) * v * 0.45,
              age: 0,
              life: span(0.5, 1.1),
              size: rnd() ** 2.4 * 0.017 + 0.0045,
            });
          }
          p.vy -= 0.5 * dt;
          p.x += p.vx * dt * (1 + surge);
          p.y += p.vy * dt * (1 + surge);
        }
      });
      drawn.push(() => {
        for (const p of foam) {
          const a = p.a + t * 0.42;
          back.put(SNOW, dx + cos(a) * p.r, dy + sin(a) * p.r, p.size, p.size, a, 0, 0.35 + 0.6 * p.k, WHITE, WHITE);
        }
        for (const p of flung) {
          if (p.size === undefined) continue;
          const u = p.age / p.life;
          back.put(
            DROP,
            p.x,
            p.y,
            p.size,
            p.size * (1 + 1.4 * hypot(p.vx, p.vy)),
            -atan2(p.vx, p.vy),
            0,
            min(1, u * 9) * min(1, (1 - u) * 4),
            blend(blue, pale, 0.5),
            WHITE,
          );
        }
      });
      bubbles(9, [tones[2], WHITE]);
    }
    if (kind === 4) {
      mist(dx - 0.62, dy - 0.5, 0.2, 3, 0.5, back);
      mist(dx + 0.62, dy + 0.45, 0.2, 3, 0.5, back);
      const spots = Array.from({ length: 40 }, () => {
        const a = rnd() * TAU,
          r = rim + 0.02 + 0.24 * rnd();
        return [dx + cos(a) * r, dy + sin(a) * r];
      });
      glints(spots);
      glints(spots.slice(0, 20));
    }
    if (kind === 5) {
      // A tilted disc of dust and stones around the rim, like the rings of a planet.
      const tilt = 0,
        set = [blend(tones[0], tones[1], 0.8), tones[1], tones[2]];
      const all = Array.from({ length: 1150 }, () => {
        const band = rnd() < 0.62 ? 0 : 1;
        return {
          a: rnd() * TAU,
          r: rim + 0.02 + (band ? 0.25 + 0.1 * rnd() : 0.19 * rnd() ** 0.8),
          size: rnd() ** 6 * 0.012 + 0.0032,
          c: rnd(),
          k: rnd() * TAU,
          z: span(-0.012, 0.012),
        };
      });
      const spin = ring.spin || 1;
      stream(170, {
        r0: rim - 0.01,
        r1: rim + 0.19,
        wide: [0.01, 0.026],
        long: [0.12, 0.22],
        speed: [0.2, 0.24],
        alpha: 0.3,
        lead: 0,
        pull: 1.5,
        colours: (p) => [blend(tones[0], tones[1], 0.5 + 0.4 * p.c), blend(tones[1], tones[2], 0.4)],
      });
      stream(80, {
        r0: rim + 0.24,
        r1: rim + 0.33,
        wide: [0.008, 0.02],
        long: [0.12, 0.22],
        speed: [0.2, 0.24],
        alpha: 0.24,
        lead: 0,
        pull: 1.5,
        colours: (p) => [blend(tones[0], tones[1], 0.4 + 0.4 * p.c), tones[1]],
      });
      drawn.push(() => {
        for (const p of all) {
          const a = p.a + t * 0.24 * spin * (rim / p.r) ** 1.5 * (1 + surge),
            x = cos(a) * p.r,
            y0 = sin(a) * p.r;
          const y = y0 * cos(tilt) + p.z,
            near = y0 < 0,
            u = 0.5 + 0.5 * sin(t * (1 + p.c) + p.k);
          const X = x,
            Y = y;
          const m = p.c < 0.6 ? set[0] : p.c < 0.9 ? set[1] : set[2];
          back.put(
            SPARK,
            dx + X,
            dy + Y,
            p.size * 2.5,
            p.size * 2.5,
            0,
            0,
            (p.size > 0.007 ? 0.6 + 0.4 * u : 0.75) * 1,
            m,
            blend(set[2], WHITE, 0.3),
          );
        }
      });
      glints(
        Array.from({ length: 16 }, () => {
          const a = rnd() * TAU;
          return [dx + cos(a) * (rim + 0.1), dy + sin(a) * (rim + 0.1)];
        }),
      );
    }
    if (kind === 7) {
      // Streaks of air race round the rim at different heights and speeds; the light things follow them.
      const hue = (p, a) => {
        const set = pick(a);
        return [set[1], blend(set[2], WHITE, 0.3)];
      };
      stream(110, {
        r0: rim,
        r1: rim + 0.3,
        wide: [0.018, 0.045],
        long: [0.14, 0.26],
        speed: [0.5, 0.7],
        alpha: 0.34,
        colours: hue,
      });
      stream(190, {
        r0: rim,
        r1: rim + 0.36,
        wide: [0.003, 0.011],
        long: [0.08, 0.2],
        speed: [0.55, 1.05],
        alpha: 1,
        dense: 1.2,
        colours: hue,
      });
    }
    const m = ring.motes,
      orbit = ring.orbit || 0;
    if (m === 1)
      flutter(
        PETAL,
        28,
        [
          [226, 62, 122],
          [255, 226, 238],
        ],
        { orbit },
      );
    else if (m === 2) flutter(SNOW, 40, [WHITE, WHITE], { orbit: kind === 4 ? 0 : orbit });
    else if (m === 3)
      flutter(
        LEAF,
        18,
        [
          [52, 128, 30],
          [206, 236, 110],
        ],
        { orbit },
      );
    else if (m === 6) flutter(FEATHER, 11, [mid, hot], { orbit });
    else if (m === 5 && kind !== 5) dust(26, [mid, hot]);
    else if (m === 7 && kind !== 5) dust(26, [blend(mid, WHITE, 0.4), WHITE]);
  }

  const light = new Float32Array(32),
    tint = new Float32Array(24),
    pose = new Float32Array(36);
  return {
    back,
    front,
    lamps: { count: min(8, lamps.length), light, tint },
    pose,
    hearth: life.hearth ? 1 : 0,
    glow: life.hearth || face?.brazier ? (life.pal || face.tones).map(bytes)[0].map((v) => v / 255) : [0, 0, 0],
    get time() {
      return t;
    },
    get flash() {
      return flash * 0.6;
    },
    /** Brightness of the fire below the dial. */
    get heat() {
      return life.hearth || face?.brazier ? 0.6 + 0.8 * burn(1) + surge : 0;
    },
    /** How strongly jewels and molten veins shine: a slow breath, never a blink. */
    get beat() {
      return min(1.4, pulse() + 0.7 * surge);
    },
    /** Where the one reflection on the gold stands; it is out of sight most of the time. */
    get gleam() {
      return ((t % 8.5) / 1.5) * 3 - 1.6;
    },
    /** A touch: the wind jumps, fires flare, hanging things are struck. */
    poke() {
      if (face?.brazier) {
        if (t - lastTouch < .16) return;
        lastTouch = t;
        for (const react of reactions) react();
        for (const q of hung) {
          // Mirror the impulse, so both pendants swing outward on the first beat.
          const side = q.pin < .5 ? -1 : 1;
          const kick = q.rate * (q.length < .13 ? .39 : .48);
          q.v = q.v*.15 + side*kick;
        }
      } else {
        if (surge > .25) return;
        for (const q of hung) if (q.way === 0)
          q.v += (rnd() < .5 ? -1 : 1) * q.rate * min(.22, q.amount*2.4+.05);
      }
      surge = 1;
    },
    step(dt) {
      // Fixed small steps: the same world on a slow phone and a fast one.
      const n = max(1, Math.ceil(dt / 0.0168));
      for (let k = 0; k < n; k++) {
        t += dt / n;
        surge = surge > 0.004 ? surge * exp((-dt / n) * 1.8) : 0;
        flash *= exp((-dt / n) * 9);
        breeze();
        for (const f of steps) f(dt / n);
      }
    },
    emit() {
      back.count = front.count = 0;
      for (const f of drawn) f();
      lamps.slice(0, 8).forEach((l, k) => {
        light.set([l.x, l.y, l.r, l.get()], k * 4);
        tint.set(
          l.tone.map((v) => v / 255),
          k * 3,
        );
      });
      hung.forEach((q, k) => {
        let x = q.a,
          y = 0,
          z = 0;
        if (q.way === 2) x = mix(1, 0.34, (0.5 - 0.5 * cos(q.beat)) * mix(0.35, 1, q.brisk));
        else if (q.way === 4) {
          x = 0.045 * sin(t * 0.41 + q.k);
          y = q.amount * 0.9 * sin(t * 0.47 + q.k) + 0.004 * wind.x;
          z = q.amount * 1.15 * sin(t * 0.62 + q.k * 2);
        }
        pose.set([x, y, z], k * 3);
      });
    },
  };
}
