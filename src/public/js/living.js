// Living clock faces. One WebGL canvas serves the whole page: it moves to the gallery
// preview while that is open and returns to the dashboard afterwards. Without WebGL, or when
// the visitor asks for calm, the still picture underneath stays.
import { rings, RIM } from './living-scenes.js?v=16.0.0';
import { paintings } from './living-paintings.js?v=21.0.0';
import { pieces } from './living-pieces.js?v=21.0.0';
import { life } from './living-life.js?v=19.0.0';
import { light } from './living-light.js?v=22.0.0';
import { createWorld } from './living-world.js?v=22.0.0';
import {
  VIEW,
  quadVertex,
  glassFragment,
  plateFragment,
  iceFragment,
  spriteVertex,
  spriteFragment,
} from './living-shaders.js?v=22.0.0';

const { min, max, round } = Math;
const mix = (a, b, u) => a + (b - a) * u;
const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
let gl, canvas, sources, programs, films, plain, crowd, store;
const art = new Map();
const own = (list, id) => Object.hasOwn(list, id);

function build(vertex, fragment) {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  ['a0', 'a1', 'c0', 'c1'].forEach((name, k) => gl.bindAttribLocation(p, k, name));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const log = [gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))];
    throw new Error(log.join('\n'));
  }
  const at = {};
  const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let k = 0; k < count; k++) {
    const { name } = gl.getActiveUniform(p, k);
    at[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
  }
  return { p, at };
}
// Only the programs that a face needs are compiled.
const program = (name) => (programs[name] ??= build(...sources[name]));

function begin() {
  if (canvas) return !!gl;
  canvas = document.createElement('canvas');
  canvas.className = 'living';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = canvas.height = 640;
  gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return false;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    leave();
    gl = null;
  });
  programs = {};
  sources = {
    glass: [quadVertex, glassFragment],
    plate: [quadVertex, plateFragment],
    ice: [quadVertex, iceFragment],
    sprite: [spriteVertex, spriteFragment],
  };
  plain = gl.createVertexArray();
  crowd = gl.createVertexArray();
  store = gl.createBuffer();
  films = hearth = null;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return true;
}
function upload(image, premultiply = true, mipmaps = premultiply, single = false) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premultiply ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
  if (single) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  t.side = image.naturalWidth;
  if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}
const get = async (src) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};
// Fire, smoke and cloud: films baked from a fluid simulation, shared by every face.
async function reels() {
  if (films) return films;
  const images = await Promise.all(
    ['lua', 'khoi', 'may', 'roi'].map((name) => get('/art/living/' + name + '.webp?v=16.0.0')),
  );
  if (!gl) throw new Error('context');
  return (films ??= images.map((image) => upload(image, false, true)));
}
// The wide fire under a kiln is large, so only a kiln asks for it. One channel is enough.
let hearth;
async function stoke() {
  if (hearth) return hearth;
  const image = await get('/art/living/bep.webp?v=22.0.0');
  if (!gl) throw new Error('context');
  return (hearth ??= upload(image, false, true, true));
}
// Pictures are decoded away from the main thread. The last three faces stay in memory.
async function load(id) {
  const known = art.get(id);
  if (known) {
    art.delete(id);
    art.set(id, known);
    return known;
  }
  const files = own(rings, id)
    ? ['/art/living/' + rings[id].art + '-vanh.webp?v=16.0.0']
    : [
        life[id]?.bare ? '/art/living/' + id + '-nen.webp?v=16.0.0' : '/art/' + id + '-clock.webp?v=22.0.0',
        // Free flames and particle effects need no painted clipping mask.
        // They carry a map of what shines by itself instead.
        '/art/living/' + id + (paintings[id].unmasked ? '-sang.webp?v=22.0.0' : '-net.webp?v=16.0.0'),
      ];
  if (own(pieces, id)) files.push('/art/living/' + id + '-treo.webp?v=22.0.0');
  const [images] = await Promise.all([Promise.all(files.map(get)), paintings[id]?.brazier ? stoke() : null]);
  if (!gl) throw new Error('context');
  // A map is read as it is; the loose pieces of a ring-less face always come last.
  const textures = images.map((image, k) => upload(image, k !== 1 || own(rings, id)));
  textures.loose = own(pieces, id) ? textures.at(-1) : null;
  art.set(id, textures);
  if (art.size > 3) {
    const [old, gone] = art.entries().next().value;
    gone.forEach((t) => gl.deleteTexture(t));
    art.delete(old);
  }
  return textures;
}

const stage = { host: null, id: '', world: null, ready: false, dial: [0, 0, RIM] };
let frameRequest = 0,
  last = 0,
  visible = true,
  quality = 1,
  slow = 0;

function use(name, values) {
  const { p, at } = program(name);
  gl.useProgram(p);
  for (const key in values) {
    const v = values[key];
    if (!at[key]) continue;
    if (typeof v === 'number') gl.uniform1f(at[key], v);
    else gl['uniform' + v.length + 'fv'](at[key], v);
  }
  return at;
}
function quad(at, box = [0, 0, VIEW, VIEW]) {
  gl.bindVertexArray(plain);
  gl.uniform4fv(at.box, box);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function bind(unit, texture, place) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(place, unit);
}
function sprites(list) {
  if (!list.count) return;
  const at = use('sprite', { dial: stage.dial, px: canvas.width / 2 / VIEW });
  ['fire', 'smoke', 'cloud', 'leaves'].forEach((name, k) => bind(k, films[k], at[name]));
  bind(4, stage.art[1] || films[0], at.map);
  bind(5, hearth || films[0], at.hearth);
  gl.bindVertexArray(crowd);
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(list.memory, 0, list.count * 40), gl.STREAM_DRAW);
  for (let k = 0; k < 4; k++) {
    gl.enableVertexAttribArray(k);
    gl.vertexAttribDivisor(k, 1);
    if (k < 2) gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 40, k * 16);
    else gl.vertexAttribPointer(k, 4, gl.UNSIGNED_BYTE, true, 40, 32 + (k - 2) * 4);
  }
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.count);
}
function draw() {
  const { world, dial, id, art: textures } = stage,
    ring = own(rings, id) ? rings[id] : null;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  world.emit();
  const tones = (ring || paintings[id]).tones.map(rgb),
    mid = tones[ring ? 1 : 0];
  sprites(world.back);
  if (ring?.kind === 4) quad(use('ice', { R: RIM, deep: tones[0], mid: tones[1], hot: tones[2] }));
  quad(use('glass', { dial, mid, glow: world.glow, light: world.heat }), [
    dial[0],
    dial[1],
    dial[2] * 1.03,
    dial[2] * 1.03,
  ]);
  const loose = textures.loose ? pieces[id] : null,
    list = loose?.list || [];
  const at = use('plate', {
    dial,
    span: ring ? VIEW : 1,
    level: levelOf(textures[0], ring ? 1 : VIEW),
    scale: loose?.scale || 1,
    gleam: world.gleam,
    hearth: ring ? 0 : world.hearth,
    flash: world.flash,
    alive: paintings[id]?.unmasked ? 1 : 0,
    beat: world.beat,
    ember: world.heat,
    clock: world.time,
    fire: world.glow,
  });
  gl.uniform1i(at.count, list.length);
  if (list.length) {
    gl.uniform4fv(
      at.zone,
      list.flatMap((p) => p.slice(0, 4)),
    );
    gl.uniform4fv(
      at.cell,
      list.flatMap((p) => p.slice(4, 8)),
    );
    gl.uniform4fv(
      at.pin,
      list.flatMap((p) => p.slice(8, 12)),
    );
    gl.uniform3fv(at.pose, world.pose);
  }
  gl.uniform1i(at.lamps, world.lamps.count);
  if (world.lamps.count) {
    gl.uniform4fv(at.lamp, world.lamps.light);
    gl.uniform3fv(at.tint, world.lamps.tint);
  }
  bind(2, textures.loose || textures[0], at.bits);
  bind(1, textures[1] || films[0], at.map);
  bind(0, textures[0], at.tex);
  quad(at);
  sprites(world.front);
}
const populate = (id) =>
  createWorld({
    ring: own(rings, id) ? rings[id] : null,
    face: own(rings, id) ? null : paintings[id],
    life: own(life, id) ? life[id] : {},
    pieces: own(pieces, id) ? pieces[id].list : [],
    dial: measure(id),
    light: own(light, id) ? light[id] : null,
    seed: [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973,
  });

// How far the picture shrinks on its way to the canvas, as a mipmap level.
const levelOf = (texture, spread = 1) => max(0, Math.log2((texture.side * spread) / canvas.width));
const measure = (id) => (own(rings, id) ? [0, 0, RIM] : paintings[id].dial);
function resize() {
  const css = stage.host.clientWidth * VIEW,
    ratio = min(window.devicePixelRatio || 1, 3),
    limit = own(rings, stage.id) ? 860 : 1280;
  const side = max(200, min(limit, round((css * ratio * quality) / 16) * 16));
  if (canvas.width !== side) canvas.width = canvas.height = side;
}
function tick(now) {
  frameRequest = 0;
  if (!stage.ready || !stage.host?.isConnected) return leave();
  frameRequest = requestAnimationFrame(tick);
  const gap = now - last;
  if (gap < 14) return; // screens above 60 Hz gain nothing here
  last = now;
  const dt = min(0.06, gap / 1000);
  // A device that cannot keep up gets fewer pixels, then fewer still.
  if (gap < 400) {
    slow = mix(slow, gap > 27 ? 1 : 0, 0.03);
    if (slow > 0.72 && quality > 0.6) {
      quality *= 0.86;
      slow = 0.2;
    }
  }
  resize();
  stage.world.step(dt);
  draw();
  stage.host.classList.add('alive');
}
function run() {
  if (stage.ready && visible && !document.hidden && !frameRequest) {
    last = performance.now();
    frameRequest = requestAnimationFrame(tick);
  }
}
const watcher = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) run();
  else if (frameRequest) frameRequest = cancelAnimationFrame(frameRequest) || 0;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && frameRequest) frameRequest = cancelAnimationFrame(frameRequest) || 0;
  else run();
});
export const touch = () => stage.world?.poke();

export const isLiving = (id) => own(rings, id) || own(paintings, id);
export function leave() {
  if (frameRequest) cancelAnimationFrame(frameRequest);
  frameRequest = 0;
  if (stage.host) {
    stage.host.classList.remove('alive');
    stage.host.removeEventListener('pointerdown', touch);
    watcher.unobserve(stage.host);
  }
  canvas?.remove();
  stage.host = null;
  stage.ready = false;
  stage.id = '';
  stage.world = null;
}
// Bring a face to life inside the given clock. Repeated calls are free.
export async function enter(host, id) {
  if (stage.host === host && stage.id === id) return;
  leave();
  if (!isLiving(id) || !begin()) return;
  Object.assign(stage, { host, id });
  try {
    const [textures] = await Promise.all([load(id), reels()]);
    if (stage.host !== host || stage.id !== id) return;
    stage.art = textures;
    stage.dial = measure(id);
    stage.world = populate(id);
    stage.world.step(3); // things are already under way
    resize();
    draw(); // compiles what is needed before the picture is swapped
  } catch (error) {
    if (stage.host === host && stage.id === id) leave();
    if (!/decode|context/i.test(error.message)) console.warn('living face', error.message);
    return;
  }
  stage.ready = true;
  host.querySelector('.kiln').after(canvas);
  host.addEventListener('pointerdown', touch);
  visible = true;
  watcher.observe(host);
  run();
}
// Paints one moment, used for the still pictures and for checking.
export async function portrait(id, t, side, poke = 0) {
  begin();
  if (stage.id !== id || !stage.world || stage.world.time > t) {
    Object.assign(stage, { id, dial: measure(id) });
    [stage.art] = await Promise.all([load(id), reels()]);
    stage.world = populate(id);
  }
  if (poke) stage.world.poke();
  if (t > stage.world.time) stage.world.step(t - stage.world.time);
  canvas.width = canvas.height = side;
  draw();
  return canvas.toDataURL('image/png');
}
