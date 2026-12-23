// Rig landmarks are in the local coordinates of each painting. The young animals
// have shorter necks, a proportionally much larger head and, often, two visible eyes.
// Per form: eye u, v, half-width, optional far eye u,v. Per species: shoulder,
// tail root, speed of respiration and tail, and shoulder joint of a wing or fin.
const anatomy = [
  [
    'long',
    [
      [0.181, 0.38, 0.024, 0.1, 0.353],
      [0.152, 0.34, 0.009],
      [0.141, 0.335, 0.009],
    ],
    [0.28, 0.55],
    [0.56, 0.68],
    1.62,
    2.15,
  ],
  [
    'tiger',
    [
      [0.26, 0.307, 0.027, 0.152, 0.278],
      [0.141, 0.327, 0.012],
      [0.116, 0.29, 0.011],
    ],
    [0.35, 0.53],
    [0.67, 0.44],
    2.25,
    2.43,
  ],
  [
    'bird',
    [
      [0.111, 0.477, 0.029],
      [0.059, 0.366, 0.009],
      [0.073, 0.289, 0.009],
    ],
    [0.23, 0.57],
    [0.34, 0.69],
    2.84,
    2.74,
    [0.275, 0.596, 0.64],
    5.6,
  ],
  [
    'shell',
    [
      [0.151, 0.257, 0.036],
      [0.093, 0.367, 0.009],
      [0.091, 0.36, 0.01],
    ],
    [0.254, 0.529],
    [0.77, 0.535],
    1.13,
    1.42,
  ],
  [
    'qilin',
    [
      [0.195, 0.337, 0.019],
      [0.15, 0.31, 0.01],
      [0.119, 0.268, 0.009],
    ],
    [0.282, 0.527],
    [0.55, 0.55],
    2.08,
    2.42,
  ],
  [
    'bird',
    [
      [0.112, 0.35, 0.025],
      [0.061, 0.286, 0.007],
      [0.072, 0.287, 0.008],
    ],
    [0.218, 0.504],
    [0.343, 0.691],
    2.21,
    2.07,
    [0.265, 0.526, 0.552],
    4.41,
  ],
  [
    'whale',
    [
      [0.156, 0.44, 0.022],
      [0.16, 0.365, 0.012],
      [0.122, 0.423, 0.009],
    ],
    [0.264, 0.54],
    [0.563, 0.5],
    1.17,
    1.56,
    [0.329, 0.543, 0.52],
    1.64,
  ],
  [
    'bird',
    [
      [0.147, 0.555, 0.023],
      [0.085, 0.447, 0.011],
      [0.083, 0.338, 0.008],
    ],
    [0.259, 0.577],
    [0.368, 0.688],
    2.46,
    2.92,
    [0.305, 0.575, 0.643],
    6.05,
  ],
  [
    'fox',
    [
      [0.16, 0.532, 0.027, 0.054, 0.529],
      [0.105, 0.375, 0.011],
      [0.084, 0.377, 0.009],
    ],
    [0.25, 0.58],
    [0.482, 0.54],
    2.05,
    1.81,
  ],
  [
    'wyrm',
    [
      [0.169, 0.431, 0.022, 0.088, 0.446],
      [0.13, 0.322, 0.009],
      [0.114, 0.336, 0.009],
    ],
    [0.284, 0.569],
    [0.544, 0.635],
    1.41,
    1.92,
    [0.39, 0.529, 0.542],
    3.86,
  ],
  [
    'deer',
    [
      [0.139, 0.415, 0.022, 0.048, 0.39],
      [0.167, 0.377, 0.009],
      [0.115, 0.326, 0.009],
    ],
    [0.268, 0.585],
    [0.555, 0.604],
    1.69,
    2.03,
  ],
  [
    'hound',
    [
      [0.162, 0.419, 0.024, 0.051, 0.441],
      [0.148, 0.336, 0.014],
      [0.137, 0.333, 0.011],
    ],
    [0.284, 0.536],
    [0.592, 0.53],
    1.96,
    2.68,
  ],
];
const { sin, cos, PI, min, max, exp, hypot } = Math;
const ease = (a, b, x) => {
  const r = max(0, min(1, (x - a) / (b - a)));
  return r * r * (3 - 2 * r);
};
const pulse = (x, w) => exp((-x * x) / (w * w));
export function pose(i, f, t, react, focus) {
  const [kind, eyes, neck, hip, respiration, wave, wing, hz] = anatomy[i];
  const young = f === 0,
    fish = kind === 'whale',
    flying = !!wing && !fish,
    fox = kind === 'fox',
    heavy = kind === 'shell';
  const age = [1.18, 1, 0.88][f],
    clock = t * age + i * 0.76;
  const pace = clock * respiration + 0.15 * sin(0.78 * clock),
    breath = sin(pace) + 0.16 * sin(2 * pace - 0.55);
  const sway = clock * wave + 0.28 * sin(clock * 0.8);
  // A burst of strokes is followed by a quiet glide. The wrist trails the shoulder.
  const group = sin(0.96 * clock + 0.21 * sin(clock * 0.66));
  const flapping = fish ? 1 : min(1, 0.13 + 0.87 * ease(-0.72, -0.04, group) + react * 0.77);
  const beat = clock * (hz || 1) + 0.32 * sin(clock * 1.6) + react * 0.9;
  const stroke = (delay) =>
    flapping * (sin(beat - delay) + 0.16 * sin(2 * (beat - delay) - 0.56)) +
    (1 - flapping) * 0.21 * sin(clock * 1.23);
  const lift = stroke(0),
    wrist = stroke(0.53);
  const look = focus?.interest || 0,
    attention = look + (1 - look) * react;
  const glance = (clock + 1.3) % 10.6;
  const alert = pulse(glance - 2.3, 0.62) + 0.64 * pulse(glance - 7.2, 1.02);
  const twitch =
    pulse(glance - 1.66, 0.18) - 0.57 * pulse(glance - 1.94, 0.14) + 0.6 * pulse(glance - 7, 0.16);
  const blTime = (clock + 0.75) % 9.7;
  const blink = max(
    pulse(blTime - 1.28, 0.072),
    pulse(blTime - 5.56, 0.084),
    0.92 * pulse(blTime - 5.89, 0.061),
    0.77 * react * react,
  );
  const dy = focus?.vertical || 0,
    dx = focus?.horizontal || 0;
  const nod =
    (heavy ? 0.52 : 1) *
    (0.039 * sin(pace - 0.54) +
      0.036 * sin(0.83 * clock) +
      0.103 * alert +
      0.12 * attention -
      0.21 * dy +
      0.125 * react * sin(6.3 * react - 0.65));
  const turn = (heavy ? 0.56 : 1) * (0.11 * sin(clock * 0.91) + 0.26 * alert + 0.36 * dx);
  const lean =
    0.007 * breath +
    (flying ? 0.019 * stroke(0.64) : fish ? 0.034 * cos(sway) : 0.011 * sin(sway * 0.56)) +
    react * (heavy ? 0.035 : 0.066);
  const bob =
    (flying ? 0.026 * stroke(1.15) : fish ? 0.026 * sin(sway - 0.9) : heavy ? 0 : 0.007 * sin(pace - 0.5)) -
    0.036 * react;
  let [nx, ny] = neck;
  let [hx, hy] = hip;
  if (young) {
    nx += 0.038;
    ny += 0.038;
    hx += 0.045;
    hy += 0.045;
  }
  if (i === 7 && young) ny += 0.092;
  const wx = wing?.[0] || 0,
    wy = (wing?.[1] || 0) + (young ? (i === 7 ? 0.118 : 0.076) : 0);
  return {
    kind,
    f,
    i,
    eye: eyes[f],
    nx,
    ny,
    hx,
    hy,
    wx,
    wy,
    edge: (wing?.[2] || 0) + (young ? (i === 7 ? 0.113 : 0.063) : 0),
    breath,
    sway,
    clock,
    alert,
    attention,
    twitch,
    blink,
    nod,
    turn,
    lean,
    bob,
    lift,
    wrist,
    react,
    dx,
    dy,
    flying,
    fish,
    heavy,
    fox,
  };
}

// Orthographic skeleton in 3D. Each local frame is attached to the transformed
// joint of its parent. The third coordinate governs projection, depth and light.
const root = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function hinge(parent, x, y, roll = 0, pitch = 0, yaw = 0, width = 1, height = 1, up = 0) {
  const a = cos(roll),
    b = sin(roll),
    c = cos(pitch),
    s = sin(pitch),
    k = cos(yaw),
    l = sin(yaw);
  const m = [
    a * k * width,
    (a * l * s - b * c) * height,
    a * l * c + b * s,
    b * k * width,
    (b * l * s + a * c) * height,
    b * l * c - a * s,
    -l * width,
    k * s * height,
    k * c,
  ];
  const out = [];
  for (let r = 0; r < 12; r += 4) {
    const u = parent[r],
      v = parent[r + 1],
      w = parent[r + 2];
    for (let j = 0; j < 3; j++) out[r + j] = u * m[j] + v * m[j + 3] + w * m[j + 6];
    out[r + 3] = parent[r + 3] + (u - out[r]) * x + (v - out[r + 1]) * y + up * v;
  }
  return out;
}
function joints(p, w, h) {
  const {
    kind,
    nx,
    ny,
    hx,
    hy,
    wx,
    wy,
    breath,
    sway,
    clock,
    attention,
    twitch,
    nod,
    turn,
    lift,
    wrist,
    react,
    fish,
    fox,
    heavy,
    flying,
  } = p;
  const serpent = kind === 'long',
    hound = kind === 'hound',
    cat = kind === 'tiger';
  const b = heavy ? 0.005 : 0.016;
  const rib = hinge(root, nx * w, 0.72 * h, 0, 0, 0, 1 + b * 0.53 * breath, 1 + b * breath, -0.004 * breath);
  const head = hinge(rib, nx * w, ny * h, nod, 0, turn, 1, 1, -0.007 * attention);
  const ear = hinge(
    head,
    (p.eye[0] + 0.029) * w,
    (p.eye[1] - 0.06) * h,
    (hound || fox ? 0.235 : 0.145) * (twitch + react * 0.47),
    0,
    twitch * 0.24,
  );
  const spine = serpent ? 0.042 * sin(sway - 0.38) : fish ? 0.019 * sin(sway) : 0;
  const waist = hinge(
    root,
    0.44 * w,
    0.57 * h,
    serpent ? 0.094 * cos(sway) : 0,
    0,
    0.09 * sin(sway * 0.73),
    1,
    1,
    spine,
  );
  const swing = cat ? 0.265 : heavy ? 0.087 : fish ? 0.193 : serpent ? 0.234 : fox ? 0.11 : 0.144;
  const a = swing * (1 + 0.58 * react + 0.25 * attention);
  const tail = hinge(waist, hx * w, hy * h, a * sin(sway - 0.42), 0.12 * cos(sway), 0.24 * sin(sway - 0.7));
  const tip = hinge(
    tail,
    (hx + (1 - hx) * 0.49) * w,
    hy * h,
    a * 1.08 * sin(sway - 1.36),
    0.19 * sin(sway - 0.76),
    0.26 * cos(sway),
  );
  const plume = hinge(
    tail,
    (hx + 0.05) * w,
    hy * h,
    (fox ? 0.17 : 0.074) * sin(sway - 1.66),
    0.24 * sin(sway - 0.85),
    0.15 * cos(sway),
  );
  const stride = heavy
    ? 0
    : (cat ? 0.117 : 0.076) * sin(clock * (cat ? 2.8 : 1.86)) + (p.f === 0 ? 0.19 : 0.128) * react;
  const paw = hinge(rib, (nx + 0.026) * w, 0.622 * h, stride, 0.27 * sin(sway - 0.68), 0.12 * sin(sway));
  const rear = hinge(waist, hx * w, 0.622 * h, -0.71 * stride, 0.24 * cos(sway), -0.14 * sin(sway));
  // A real downstroke rotates the humerus into depth, then the carpus folds.
  const wing = hinge(
    rib,
    wx * w,
    wy * h,
    fish ? 0.131 * lift : 0.045 * lift,
    fish ? 0.46 * sin(sway) : -0.397 - 0.3 * lift,
    0.09 + 0.085 * lift,
  );
  const pinion = hinge(
    wing,
    (wx + 0.235) * w,
    (wy + (fish ? 0.158 : -0.164)) * h,
    (fish ? 0.105 : 0.056) * wrist,
    fish ? 0.26 * sin(sway - 0.72) : -0.09 - 0.119 * wrist,
    0.093 * wrist,
  );
  return [root, rib, head, ear, waist, tail, tip, plume, paw, rear, wing, pinion];
}
const resolution = 38,
  count = (resolution + 1) ** 2;
const skins = new Map();
function skinFor(p) {
  const key = p.i * 3 + p.f;
  if (skins.has(key)) return skins.get(key);
  const { kind, nx, ny, hx, hy, wx, wy, edge, eye, flying, fish, fox, heavy } = p;
  const serpent = kind === 'long',
    feline = kind === 'tiger';
  const mesh = [];
  for (let j = 0; j <= resolution; j++)
    for (let i = 0; i <= resolution; i++) {
      const u = i / resolution,
        v = j / resolution;
      const weight = new Float32Array(12);
      weight[0] = 1;
      function bind(index, amount) {
        if (amount <= 0) return;
        for (let k = 0; k < 12; k++) weight[k] *= 1 - amount;
        weight[index] += amount;
      }
      bind(1, ease(0.67, 0.32, u) * ease(0.9, 0.59, v));
      bind(4, ease(0.28, 0.61, u) * (heavy ? 0.16 : 1));
      if (!fish && !heavy) {
        bind(8, ease(0.61, 0.834, v) * ease(0.52, 0.348, u));
        bind(9, ease(0.62, 0.86, v) * ease(0.42, 0.573, u) * ease(0.843, 0.67, u));
      }
      const plumes = fox || kind === 'qilin' || kind === 'deer' || kind === 'hound' || feline;
      const mask = plumes ? ease(0.86, 0.51, v) + ease(hx + 0.115, hx + 0.26, u) * ease(0.51, 0.86, v) : 1;
      const base = mask * (feline ? ease(0.574, 0.435, v) : 1);
      bind(5, ease(hx - 0.098, hx + 0.11, u) * base);
      bind(6, ease(hx + 0.02, hx + (1 - hx) * 0.73, u) * base);
      if (fox || kind === 'bird' || kind === 'qilin')
        bind(7, ease(hx - 0.08, hx + 0.215, u) * ease(hy - 0.13, hy + 0.225, v));
      const crest = (p.f === 0 ? 0.215 : 0.15) + eye[0];
      const headLimit = max(nx + 0.035, crest) + (ny - v) * (serpent ? 0.35 : 0.14);
      const face = ease(headLimit + 0.065, headLimit - 0.085, u) * ease(ny + 0.085, eye[1] + 0.015, v);
      bind(2, face);
      if (!fish && !heavy)
        bind(3, face * ease(eye[1] - 0.055, eye[1] - 0.225, v) * ease(eye[0] - 0.05, eye[0] + 0.119, u));
      if (flying || fish) {
        const crestLine = p.i === 5 && p.f === 2 ? 0.18 * ease(0.41, 0.18, v) : 0;
        const span = ease(wx - 0.022 + crestLine, wx + 0.153 + crestLine, u);
        const boundary = edge + 0.046 - (kind === 'wyrm' ? 0.4 : 0.55) * (u - wx);
        const region = fish
          ? ease(edge - 0.01, edge + 0.149, v) * ease(0.85, 0.65, u)
          : ease(boundary + 0.069, boundary - 0.052, v);
        const cover = span * region;
        bind(10, cover);
        bind(11, cover * ease(0.16, 0.45, hypot(u - wx, v - wy)));
      }
      const ids = [];
      for (let k = 0; k < 12; k++) if (weight[k] > 0.0001) ids.push(k, weight[k]);
      mesh.push(ids);
    }
  if (skins.size >= 4) skins.delete(skins.keys().next().value);
  skins.set(key, mesh);
  return mesh;
}

const vertices = new Float32Array(count * 5),
  indices = new Uint16Array(resolution * resolution * 6);
for (let j = 0, n = 0; j <= resolution; j++)
  for (let i = 0; i <= resolution; i++, n++) {
    vertices[n * 5 + 3] = i / resolution;
    vertices[n * 5 + 4] = j / resolution;
    if (i < resolution && j < resolution) {
      const b = n + resolution + 1;
      indices.set([n, b, n + 1, n + 1, b, b + 1], (j * resolution + i) * 6);
    }
  }
function project(p, w, h) {
  const frames = joints(p, w, h),
    skin = skinFor(p);
  for (let k = 0; k < count; k++) {
    const o = k * 5,
      x = vertices[o + 3] * w,
      y = vertices[o + 4] * h;
    let a = 0,
      b = 0,
      z = 0;
    const joints = skin[k];
    for (let j = 0; j < joints.length; j += 2) {
      const m = frames[joints[j]],
        weight = joints[j + 1];
      a += (x * m[0] + y * m[1] + m[3]) * weight;
      b += (x * m[4] + y * m[5] + m[7]) * weight;
      z += (x * m[8] + y * m[9] + m[11]) * weight;
    }
    vertices[o] = a - w * 0.5;
    vertices[o + 1] = b - h * 0.5;
    vertices[o + 2] = z;
  }
  return frames[2];
}
// Share one depth buffer between the valley, the den and the selection panel.
// Textures follow the image cache and are discarded when switching guardians.
const side = 832,
  box = 1.4;
let renderer;
function makeRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: true,
    depth: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    renderer = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer = undefined;
  });
  const program = gl.createProgram();
  function stage(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  stage(
    gl.VERTEX_SHADER,
    `attribute vec3 position;
    attribute vec2 tex;
    varying vec2 uv;
    varying float light;
    void main(){
      float depth=position.z;
      gl_Position=vec4(position.xy*vec2(1.428571,-1.428571),-depth,1.-.14*depth);
      uv=tex;light=clamp(1.+depth*.38,.76,1.12);
    }`,
  );
  stage(
    gl.FRAGMENT_SHADER,
    `precision mediump float;
    varying vec2 uv;
    varying float light;
    uniform sampler2D skin;
    void main(){
      vec4 c=texture2D(skin,uv);
      if(c.a<.004) discard;
      gl_FragColor=vec4(c.rgb*light,c.a);
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  for (const [key, dim, offset] of [
    ['position', 3, 0],
    ['tex', 2, 12],
  ]) {
    const index = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, dim, gl.FLOAT, false, 20, offset);
  }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.SCISSOR_TEST);
  const loaded = new Map();
  return (ctx, img, d) => {
    if (gl.isContextLost()) return false;
    if (!loaded.has(img)) {
      if (loaded.size >= 4) {
        const oldest = loaded.keys().next().value;
        gl.deleteTexture(loaded.get(oldest));
        loaded.delete(oldest);
      }
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      for (const edge of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, edge, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      loaded.set(img, texture);
    } else gl.bindTexture(gl.TEXTURE_2D, loaded.get(img));
    const m = ctx.getTransform();
    const size = min(side, max(96, Math.ceil(d * box * hypot(m.a, m.b) * 1.12)));
    gl.viewport(0, 0, size, size);
    gl.scissor(0, 0, size, size);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    ctx.drawImage(canvas, 0, side - size, size, size, (-box * d) / 2, (-box * d) / 2, box * d, box * d);
    return true;
  };
}
export function drawRig(ctx, p, body, d, w, h, light) {
  if (light) return null;
  try {
    if (renderer === undefined) renderer = makeRenderer();
    if (renderer) {
      const head = project(p, w / d, h / d);
      if (renderer(ctx, body, d)) return head;
    }
  } catch (error) {
    console.warn('Guardian canvas fallback', error);
    renderer = null;
  }
  return null;
}
