// Living clock faces: a carved frame, an immortal weapon and the guardian that owns it.
// One WebGL canvas serves the whole page. It moves to the gallery preview while that is
// open and returns to the dashboard afterwards. Without it the painted face stays.
import { spirit, texture } from '/return/spirit.js?v=12.0.0';
import { behavior } from '/return/life.js?v=12.0.0';
import { scenes } from './living-scenes.js?v=12.0.0';
import {
  VIEW, quadVertex, fieldFragment, layerFragment, moteVertex, moteFragment,
} from './living-shaders.js?v=12.0.0';

const { sin, cos, min, max, abs, PI, exp, atan2, hypot, floor } = Math;
const smooth = (u) => ((u = min(1, max(0, u))), u * u * (3 - 2 * u));
const mix = (a, b, u) => a + (b - a) * u;
const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
const STRIKE = {
  none: 0, slash: 1, flare: 2, wave: 3, bolt: 4, toll: 5, bless: 6, arrow: 7, beam: 8, vortex: 9, song: 10,
};
const LENGTH = 1.9; // seconds that one use of the weapon lasts
const ROOM = 1.5; // a cell leaves space for wings and tails
const MOTES = 64;

let gl, canvas, programs, layers, sheet, pen, sheetTexture;
const art = new Map();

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
function newTexture() {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}
function upload(t, source) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
}
// Start the graphics once. False means that this device keeps the painted faces.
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
  try {
    programs = {
      field: build(quadVertex, fieldFragment),
      layer: build(quadVertex, layerFragment),
      mote: build(moteVertex, moteFragment),
    };
  } catch (error) {
    console.warn('living face', error.message);
    gl = null;
    return false;
  }
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  sheet = document.createElement('canvas');
  pen = sheet.getContext('2d');
  sheetTexture = newTexture();
  return true;
}
// Frames and weapons are decoded away from the main thread. Keep the last three faces.
async function load(id) {
  if (art.has(id)) {
    const entry = art.get(id);
    art.delete(id);
    art.set(id, entry);
    return entry;
  }
  const { art: name } = scenes[id];
  const get = async (part) => {
    const image = new Image();
    image.src = '/art/living/' + name + '-' + part + '.webp?v=12.0.0';
    await image.decode();
    return image;
  };
  const [ring, weapon] = await Promise.all([get('khung'), get('khi')]);
  if (!gl) throw new Error('context');
  const entry = { ring: newTexture(), weapon: newTexture() };
  upload(entry.ring, ring);
  upload(entry.weapon, weapon);
  art.set(id, entry);
  if (art.size > 3) {
    const [old, textures] = art.entries().next().value;
    gl.deleteTexture(textures.ring);
    gl.deleteTexture(textures.weapon);
    art.delete(old);
  }
  return entry;
}

const stage = { host: null, id: '', since: 0, strikeAt: -9, greetAt: -9, look: null, ready: false, turn: 0 };
let frameRequest = 0,
  last = 0,
  clock = 0,
  visible = true,
  quality = 1,
  slow = 0,
  still = false;

// How the weapon rests in the air, and how it is used. h: 0…1 strength, x: 0…1 progress.
function wield(scene, t, h, x) {
  let px = 0.006 * sin(t * 0.7), py = 0.012 * sin(t * 1.1), turn = 0.012 * sin(t * 0.8), size = 1;
  const kick = sin(PI * smooth(x)) ** 2;
  switch (scene.move) {
    case 'whirl':
      if (h) turn -= 2 * PI * smooth(x * 1.12), (size = 1 - 0.13 * kick);
      break;
    case 'fan':
      turn = 0.045 * sin(t * 0.9) + (h ? 0.16 * sin(x * PI * 5) * (1 - x) : 0);
      size = 1 + 0.035 * kick;
      break;
    case 'guard':
      size = 1 + 0.008 * sin(t * 1.2) + 0.06 * kick;
      turn *= 0.4;
      break;
    case 'draw':
      px += h ? (x < 0.3 ? 0.05 * smooth(x / 0.3) : 0.05 * exp(-(x - 0.3) * 9) * cos((x - 0.3) * 60)) : 0;
      turn *= 0.5;
      break;
    case 'wheel':
      turn = -t * 0.16 - (h ? 2.2 * smooth(x) : 0);
      size = 1 + 0.05 * kick;
      break;
    case 'parasol':
      turn = t * 0.1 + (h ? 1.57 * smooth(x) : 0);
      size = 1 + 0.035 * kick;
      px = py = 0;
      break;
    case 'slam':
      turn += h ? (x < 0.24 ? 0.24 * smooth(x / 0.24) : 0.24 * exp(-(x - 0.24) * 8) * cos((x - 0.24) * 26)) : 0;
      break;
    case 'bell':
      turn = 0.02 * sin(t * 1.4) + (h ? 0.17 * sin(x * PI * 6) * (1 - x) : 0);
      return { x: 0.98 * sin(turn), y: 0.98 * (1 - cos(turn)), turn, size: 1 };
    case 'boil':
      px = h ? 0.008 * sin(t * 47) * (1 - x) : 0;
      py *= 0.4;
      turn = h ? 0.012 * sin(t * 39) * (1 - x) : 0;
      break;
    case 'blades':
      turn = 0.05 * sin(t * 0.6) - (h ? 2 * PI * smooth(x) : 0);
      size = 1 - 0.05 * kick;
      break;
    case 'array':
      turn = 0.05 * sin(t * 0.5) + (h ? (PI / 2) * smooth(x) : 0);
      size = 1 + 0.018 * sin(t * 1.3) + 0.13 * kick;
      break;
    case 'duel':
      size = 1 + 0.045 * (h ? exp(-abs(x - 0.25) * 12) : 0);
      turn = 0.014 * sin(t * 0.9) + (h && x > 0.25 ? 0.02 * sin(x * 70) * (1 - x) : 0);
      break;
    case 'gourd':
      turn = 0.02 * sin(t * 0.9) - 0.06 * kick;
      size = 1 + 0.02 * kick;
      break;
    default:
      py += 0.03 * kick;
      size = 1 + 0.03 * kick;
      turn += 0.05 * kick;
  }
  return { x: px, y: py, turn, size };
}
// Flying beasts leave their perch now and then for a lap around the frame. They pass
// behind it on the lower half, so the digits are never covered.
const flyers = new Set([0, 2, 5, 6, 7, 9, 14]);
const LAP = 31, FLIGHT = 7.4;
function route(scene, b, index, t) {
  const [i, x, y, length, facing] = b;
  const place = { x, y, turn: 0, flip: 1, size: 1, behind: false, travel: 0 };
  if (!flyers.has(i)) return place;
  const local = (t + LAP - 13 - index * 0.2) % LAP;
  if (t < 13 || local > FLIGHT) return place;
  const u = smooth(local / FLIGHT), [cx, cy] = scene.dial;
  const from = atan2(y - cy, x - cx), way = scene.beasts[0][4] > 0 ? 1 : -1;
  const angle = from + way * u * 2 * PI, out = sin(PI * u) ** 0.5;
  const small = min(1, 0.62 / length);
  const radius = mix(hypot(x - cx, y - cy), 0.74, out);
  place.x = cx + radius * cos(angle);
  place.y = cy + radius * sin(angle);
  place.size = mix(1, small * (0.95 + 0.1 * sin(angle)), out);
  // Heading of the flight. The body turns through its narrow side when it changes direction.
  const hx = -sin(angle) * way, hy = cos(angle) * way;
  const side = -hx * facing;
  place.flip = mix(1, max(-1, min(1, side * 3.4)), min(1, out * 1.6));
  if (abs(place.flip) < 0.3) place.flip = place.flip < 0 ? -0.3 : 0.3;
  const pitch = Math.asin(max(-1, min(1, hy))) * 0.72 * out;
  place.turn = -pitch * (hx < 0 ? 1 : -1);
  place.behind = out > 0.35 && sin(angle) < -0.1;
  place.travel = out;
  return place;
}
function paintBeasts(scene, t, react) {
  const n = scene.beasts.length, cols = n > 1 ? 2 : 1, rows = n > 2 ? 2 : 1;
  const cell = n === 1 ? 640 : n === 2 ? 448 : 352;
  if (sheet.width !== cell * cols || sheet.height !== cell * rows) {
    sheet.width = cell * cols;
    sheet.height = cell * rows;
  }
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, sheet.width, sheet.height);
  const list = [];
  scene.beasts.forEach(([i, , , , facing], k) => {
    if (!texture('beast' + i + '-2')) return;
    const time = t + k * 3.7 + 0.4, look = { ...stage.look, greet: react.p };
    const move = behavior(i, 2, time, react.v, look);
    move.vista = true;
    const left = (k % cols) * cell, top = floor(k / cols) * cell, d = cell / ROOM;
    pen.save();
    pen.beginPath();
    pen.rect(left, top, cell, cell);
    pen.clip();
    pen.translate(left + cell / 2, top + cell / 2);
    spirit(pen, i, 2, 0, 0, d, time, react.v, facing, look, false, move);
    pen.restore();
    list.push({ k, move, crop: [(k % cols) / cols, floor(k / cols) / rows, 1 / cols, 1 / rows] });
  });
  upload(sheetTexture, sheet);
  return list;
}

let beasts = [];
function draw(t) {
  const scene = scenes[stage.id], textures = stage.art;
  const [dx, dy, dr] = scene.dial, tint = rgb(scene.tint), light = rgb(scene.light);
  const x = (t - stage.strikeAt) / LENGTH, hit = x >= 0 && x < 1 ? 1 : 0;
  const force = hit ? smooth(x / 0.12) * smooth((1 - x) / 0.5) : 0;
  const g = (t - stage.greetAt) / 2.4, greeting = g >= 0 && g < 1;
  // The beasts are painted at half the rate of the light around them.
  if (!beasts.length || stage.turn++ % 2 === 0 || still)
    beasts = paintBeasts(scene, t, { p: greeting ? g : -1, v: greeting ? sin(PI * g) : force * 0.5 });
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);

  const shared = (p) => {
    gl.useProgram(p.p);
    gl.uniform1f(p.at.T, t);
    if (p.at.dial) gl.uniform3f(p.at.dial, dx, dy, dr);
    if (p.at.tint) gl.uniform3fv(p.at.tint, tint);
    if (p.at.light) gl.uniform3fv(p.at.light, light);
  };
  const box = (p, bx, by, w, h, turn = 0, flip = 1) => {
    gl.uniform4f(p.at.box, bx, by, w, h);
    gl.uniform4f(p.at.turn, cos(turn), sin(turn), flip, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const places = beasts.map((b) => {
    const spec = scene.beasts[b.k], place = route(scene, spec, b.k, t);
    const rest = 1 - place.travel;
    place.x += rest * spec[3] * 0.09 * b.move.x * -spec[4];
    place.y -= rest * spec[3] * 0.1 * b.move.y;
    place.half = (spec[3] * place.size * ROOM) / 2;
    return place;
  });
  const field = (which, all) => {
    const p = programs.field;
    shared(p);
    gl.uniform1i(p.at.stage, which);
    gl.uniform1i(p.at.aura, scene.aura);
    gl.uniform1i(p.at.strike, STRIKE[scene.strike]);
    gl.uniform1f(p.at.power, 1 + force * 0.9);
    gl.uniform1f(p.at.hit, force);
    gl.uniform1f(p.at.when, min(1, max(0, x)));
    gl.uniform2f(p.at.pearl, 0.74 + 0.02 * sin(t * 1.3), scene.pearl || 0);
    const spots = new Float32Array(16);
    places.forEach((q, k) => {
      const air = flyers.has(scene.beasts[beasts[k].k][0]);
      spots.set([q.x, q.y - q.half * 0.46, q.half * (air ? 0.62 : 0.8), (air ? 0.45 : 0.95) * (1 - q.travel)], k * 4);
    });
    gl.uniform4fv(p.at.spot, spots);
    if (all) box(p, 0, 0, VIEW, VIEW);
    else box(p, dx, dy, dr + 0.04, dr + 0.04);
  };
  const layer = (kind, image, crop, place, alpha = 1) => {
    const p = programs.layer;
    shared(p);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.uniform1i(p.at.kind, kind);
    gl.uniform1f(p.at.flex, scene.flex);
    gl.uniform1f(p.at.hit, force);
    gl.uniform1f(p.at.alpha, alpha);
    gl.uniform4fv(p.at.crop, crop);
    box(p, ...place);
  };
  const whole = [0, 0, 1, 1];
  const beastLayer = (behind) =>
    places.forEach((q, k) => {
      if (q.behind !== behind) return;
      const c = beasts[k].crop;
      layer(4, sheetTexture, c, [q.x + 0.02, q.y - 0.045, q.half, q.half, q.turn, q.flip]);
      layer(3, sheetTexture, c, [q.x, q.y, q.half, q.half, q.turn, q.flip]);
    });

  field(0, true);
  const w = wield(scene, t, hit, hit ? x : 0);
  layer(2, textures.weapon, whole, [w.x, w.y, VIEW * w.size, VIEW * w.size, w.turn]);
  beastLayer(true);
  field(1, false);
  layer(0, textures.ring, whole, [0.012, -0.03, VIEW, VIEW]);
  layer(1, textures.ring, whole, [0, 0, VIEW, VIEW]);
  beastLayer(false);
  field(2, true);
  const m = programs.mote;
  shared(m);
  gl.uniform1i(m.at.motes, scene.motes);
  gl.uniform1f(m.at.burst, force);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, MOTES);
}

function resize() {
  const css = stage.host.clientWidth * VIEW, ratio = min(window.devicePixelRatio || 1, 2.5);
  const side = max(200, min(1008, Math.round((css * ratio * quality) / 16) * 16));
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
  const t = clock - stage.since;
  if (t - stage.strikeAt > 12.5) stage.strikeAt = t;
  const look = stage.look, ease = 1 - exp(-dt * 4);
  look.interest = mix(look.interest, look.goal[2], ease);
  look.horizontal = mix(look.horizontal, look.goal[0], ease);
  look.vertical = mix(look.vertical, look.goal[1], ease);
  resize();
  draw(t);
  if (!stage.host.classList.contains('alive') && beasts.length === scenes[stage.id].beasts.length)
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
addEventListener('pointermove', (event) => {
  if (!stage.ready || !stage.look) return;
  const r = stage.host.getBoundingClientRect(), [, bx, by, , facing] = scenes[stage.id].beasts[0];
  const x = (event.clientX - r.left) / r.width * 2 - 1 - bx, y = 1 - ((event.clientY - r.top) / r.height) * 2 - by;
  const near = min(1, max(0, 1.9 - hypot(x, y)));
  stage.look.goal = [max(-1, min(1, x * facing)) * near, max(-1, min(1, -y)) * near, near * 0.8];
}, { passive: true });
function touch() {
  const t = clock - stage.since;
  if (t - stage.strikeAt > LENGTH) stage.strikeAt = t;
  if (t - stage.greetAt > 2.4) stage.greetAt = t + 0.15;
}

export const isLiving = (id) => Object.hasOwn(scenes, id);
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
  Object.assign(stage, {
    host, id, strikeAt: -9, greetAt: -9, turn: 0,
    look: { horizontal: 0, vertical: 0, interest: 0, goal: [0, 0, 0] },
  });
  beasts = [];
  for (const [i] of scenes[id].beasts) texture('beast' + i + '-2');
  try {
    const textures = await load(id);
    if (stage.host !== host || stage.id !== id) return;
    stage.art = textures;
  } catch {
    if (stage.host === host && stage.id === id) leave();
    return;
  }
  stage.since = clock;
  stage.ready = true;
  host.querySelector('.kiln').after(canvas);
  host.addEventListener('pointerdown', touch);
  visible = true;
  watcher.observe(host);
  run();
}
// Used to paint the still faces from exactly the same picture.
export async function portrait(id, t, side, strike = -1) {
  begin();
  still = true;
  Object.assign(stage, { id, strikeAt: strike < 0 ? -9 : t - strike * LENGTH, greetAt: -9, look: { horizontal: 0, vertical: 0, interest: 0 } });
  stage.art = await load(id);
  beasts = [];
  for (let k = 0; k < 200 && !scenes[id].beasts.every(([i]) => texture('beast' + i + '-2')); k++)
    await new Promise((r) => setTimeout(r, 50));
  canvas.width = canvas.height = side;
  draw(t);
  draw(t);
  return canvas.toDataURL('image/png');
}
