// Living clock faces. One WebGL canvas serves the whole page: it moves to the gallery
// preview while that is open and returns to the dashboard afterwards. Without WebGL, or when
// the visitor asks for calm, the still picture underneath stays.
import { rings, RIM } from './living-scenes.js?v=15.0.1';
import { paintings } from './living-paintings.js?v=15.0.1';
import { pieces } from './living-pieces.js?v=15.0.1';
import {
  VIEW, quadVertex, energyFragment, rimFragment, dialFragment, paintingFragment, airFragment,
  moteVertex, moteFragment, silkVertex, silkFragment,
} from './living-shaders.js?v=15.0.1';

const { min, max, exp, round } = Math;
const mix = (a, b, u) => a + (b - a) * u;
const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
const MOTES = 56;
let gl, canvas, sources, programs;
const art = new Map();
const own = (list, id) => Object.hasOwn(list, id);

function build(vertex, fragment) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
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
    energy: [quadVertex, energyFragment],
    rim: [quadVertex, rimFragment],
    dial: [quadVertex, dialFragment],
    painting: [quadVertex, paintingFragment],
    air: [quadVertex, airFragment],
    mote: [moteVertex, moteFragment],
    silk: [silkVertex, silkFragment],
  };
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return true;
}
function upload(image, premultiply = true) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, premultiply ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premultiply ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  t.side = image.naturalWidth;
  if (premultiply) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}
// Pictures are decoded away from the main thread. The last three faces stay in memory.
async function load(id) {
  const known = art.get(id);
  if (known) {
    art.delete(id);
    art.set(id, known);
    return known;
  }
  const get = async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  };
  const files = own(rings, id)
    ? ['/art/living/' + rings[id].art + '-vanh.webp?v=15.0.1']
    : ['/art/' + id + '-clock.webp?v=8.4.0', '/art/living/' + id + '-net.webp?v=15.0.1'];
  if (own(pieces, id)) files.push('/art/living/' + id + '-treo.webp?v=15.0.1');
  const images = await Promise.all(files.map(get));
  if (!gl) throw new Error('context');
  const textures = images.map((image, k) => upload(image, k !== 1));
  art.set(id, textures);
  if (art.size > 3) {
    const [old, gone] = art.entries().next().value;
    gone.forEach((t) => gl.deleteTexture(t));
    art.delete(old);
  }
  return textures;
}

const stage = { host: null, id: '', since: 0, surge: 0, ready: false, dial: [0, 0, RIM] };
let frameRequest = 0,
  last = 0,
  clock = 0,
  visible = true,
  quality = 1,
  slow = 0;

function use(name, t, values) {
  const { p, at } = program(name);
  gl.useProgram(p);
  gl.uniform1f(at.T, t);
  for (const key in values) {
    const v = values[key];
    if (!at[key]) continue;
    if (typeof v === 'number') gl.uniform1f(at[key], v);
    else gl['uniform' + v.length + 'fv'](at[key], v);
  }
  return at;
}
function quad(at, box = [0, 0, VIEW, VIEW]) {
  gl.uniform4fv(at.box, box);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function bind(unit, texture, place) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(place, unit);
}
function motes(t, kind, count, values) {
  if (kind < 0) return;
  const at = use('mote', t, values);
  gl.uniform1i(at.motes, kind);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
}
// Three bands of silk: the far half before the frame is painted, the near half after it.
function silk(t, half, values, power, tight) {
  const at = use('silk', t, { ...values, half2: half, power, tight });
  if (!at.dial) return;
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 128, 3);
}
function draw(t) {
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const surge = stage.surge,
    dial = stage.dial;
  if (own(rings, stage.id)) {
    const ring = rings[stage.id],
      tones = ring.tones.map(rgb),
      [deep, mid, hot, deep2 = deep, mid2 = mid, hot2 = hot] = tones;
    let at = use('dial', t, { dial, mid, hot, surge });
    quad(at, [0, 0, RIM + 0.02, RIM + 0.02]);
    at = use('energy', t, { R: RIM, surge, spin: ring.spin || 1, deep, mid, hot, deep2, mid2, hot2 });
    gl.uniform1i(at.kind, ring.kind);
    gl.uniform1i(at.blend, ring.blend || 0);
    quad(at);
    const band = { dial, mid, hot, surge };
    silk(t, -1, band, 0.95, 0.2);
    at = use('rim', t, { R: RIM, surge, mid, hot, level: levelOf(stage.art[0]) });
    bind(0, stage.art[0], at.tex);
    quad(at);
    silk(t, 1, band, 0.95, 0.2);
    motes(t, ring.motes, MOTES, { dial, mid, hot, burst: surge, orbit: ring.orbit || 0 });
    return;
  }
  const face = paintings[stage.id],
    [mid, hot] = face.tones.map(rgb);
  const air = { dial, mid, hot, surge, mist: face.mist ?? 0, smoke: face.smoke ?? 0.4 };
  quad(use('air', t, { ...air, front: 0 }));
  const band = { dial, mid, hot, surge };
  silk(t, -1, band, 1, 0.27);
  let at = use('dial', t, { dial, mid, hot, surge });
  quad(at, [dial[0], dial[1], dial[2] + 0.02, dial[2] + 0.02]);
  const uv = [dial[0] / 2 + 0.5, 0.5 - dial[1] / 2, dial[2] / 2];
  const loose = own(pieces, stage.id) ? pieces[stage.id] : null,
    parts = loose?.list || [];
  at = use('painting', t, {
    dial: uv, mid, hot, surge, speed: face.speed ?? 0.42, scale: loose?.scale || 1, level: levelOf(stage.art[0], VIEW),
  });
  gl.uniform1i(at.count, parts.length);
  if (parts.length) {
    gl.uniform4fv(at.zone, parts.flatMap((p) => p.slice(0, 4)));
    gl.uniform4fv(at.cell, parts.flatMap((p) => p.slice(4, 8)));
    gl.uniform4fv(at.pin, parts.flatMap((p) => p.slice(8, 12)));
  }
  bind(2, stage.art[2] || stage.art[0], at.bits);
  bind(1, stage.art[1], at.map);
  bind(0, stage.art[0], at.tex);
  quad(at);
  silk(t, 1, band, 1, 0.27);
  if (face.mist) quad(use('air', t, { ...air, front: 1 }));
  motes(t, face.motes, 34, { dial, mid, hot, burst: surge, orbit: face.orbit || 0 });
}

// How far the picture shrinks on its way to the canvas, as a mipmap level.
const levelOf = (texture, spread = 1) => max(0, Math.log2((texture.side * spread) / canvas.width));
const measure = (id) => (own(rings, id) ? [0, 0, RIM] : paintings[id].dial);
function resize() {
  const css = stage.host.clientWidth * VIEW,
    ratio = min(window.devicePixelRatio || 1, 2.5),
    limit = own(rings, stage.id) ? 860 : 1072;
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
  clock += dt;
  // A device that cannot keep up gets fewer pixels, then fewer still.
  if (gap < 400) {
    slow = mix(slow, gap > 27 ? 1 : 0, 0.03);
    if (slow > 0.72 && quality > 0.5) {
      quality *= 0.8;
      slow = 0.2;
    }
  }
  stage.surge = stage.surge > 0.004 ? stage.surge * exp(-dt * 1.9) : 0;
  resize();
  draw(clock - stage.since + 3);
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
const touch = () => {
  if (stage.surge < 0.25) stage.surge = 1;
};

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
}
// Bring a face to life inside the given clock. Repeated calls are free.
export async function enter(host, id) {
  if (stage.host === host && stage.id === id) return;
  leave();
  if (!isLiving(id) || !begin()) return;
  Object.assign(stage, { host, id, surge: 0 });
  try {
    const textures = await load(id);
    if (stage.host !== host || stage.id !== id) return;
    stage.art = textures;
    stage.dial = measure(id);
    stage.since = clock;
    resize();
    draw(3); // compiles what is needed before the picture is swapped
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
export async function portrait(id, t, side, surge = 0) {
  begin();
  Object.assign(stage, { id, surge, dial: measure(id) });
  stage.art = await load(id);
  canvas.width = canvas.height = side;
  draw(t);
  return canvas.toDataURL('image/png');
}
