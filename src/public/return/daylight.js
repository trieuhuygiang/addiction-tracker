// The original map was painted at sunrise. Each other painting has its
// own shadows, water, wet stone, window lights and sky in both orientations.
const weatherPlates = { 1: 'rain', 3: 'snow', 5: 'storm' };
export function skyArt(tall, hour, climate) {
  const plate = weatherPlates[climate] || ['', '', 'day', 'dusk', 'night'][hour];
  return '/return/summits/' + (tall ? 'vertical' : 'valley') + (plate ? '-' + plate : '') + '.webp';
}

// Coordinates on the original paintings, independent of camera zoom.
// An opening may contain several windows. The box frames the visible sky
// (e.g. the round window above the worktop), not the entire painting.
const openings = {
  1: ['M128 32H294L321 43V174H72V125L133 124L121 42Z', 126,33,194,138],
  4: ['M223 84a77 77 0 1 0 154 0a77 77 0 1 0 -154 0Z', 226,19,147,151],
  5: ['M362 77L380 71L385 88H394V158L362 155ZM165 28Q191 13 221 27L225 37Q195 51 161 37Z', 361,75,34,79],
  6: ['M17 32L139 0H264L369 28V128L304 158H79L17 134Z', 85,0,223,151],
  7: ['M198 72a21 22 0 1 0 42 0a21 22 0 1 0 -42 0ZM117 38L141 8H291L312 34L258 43L223 28L181 46Z', 198,55,42,41],
  8: ['M221 56L388 14V64L340 82L325 82V109L222 94Z', 239,44,140,79],
  9: ['M85 41L312 28V163L153 159V124H85ZM0 24L64 32V118H0ZM337 38H394V133H337Z', 92,40,213,132],
  10: ['M23 24L81 0H318L380 29V126L156 128L143 96Q170 45 119 22Q57 14 52 69L73 110H23Z', 146,31,210,137],
  11: ['M15 25L74 60V141L15 165ZM116 109a54 54 0 1 0 108 0a54 54 0 1 0 -108 0ZM141 138H200V161H141Z', 118,63,105,112],
  12: ['M140 70L182 26L177 0H394V222H225L184 173L183 144L140 119Z', 170,1,223,191],
  13: ['M312 67Q325 28 375 27L388 54L367 114L325 105L312 93Z', 319,41,64,75],
  16: ['M0 11H241L281 21V121H0Z', 29,7,244,141],
  17: ['M0 0H394V149H310L274 90L257 43L191 16L123 43L100 112L0 152ZM164 83H229V139H164Z', 0,0,394,170],
  18: ['M155 5H239L232 23H161ZM39 64L52 70V99H39ZM342 69L355 62V99H342Z', 155,5,84,47],
  19: ['M27 0H304L337 62L314 148H27Z', 49,0,252,159],
  21: ['M0 42L90 0H311L394 38V161L250 188H148L0 161Z', 49,1,301,196],
  22: ['M15 74H26V111H15ZM53 70H71V105H53ZM78 72H93V106H78ZM102 71H123V107H102ZM142 70H166V84H142ZM282 68H309V117H282ZM319 66H342V112H319ZM206 1H282Q252 32 206 1Z', 284,69,59,53],
  portrait: ['M1 28H67L73 42V86L84 89L73 130H1Z', 3,30,66,105],
};
// The upper skyline occludes stars and arcs, but rain still falls in
// front of the buildings on outdoor stairs and bridges.
const ridges = {
  2: 'M0 0H394V62L359 42L321 58L270 31L254 18L213 13L197 0L176 12L137 17L95 42L54 52L27 37L0 58Z',
  3: 'M119 0H394V104L314 99L268 76L229 100L126 100L164 71L213 63L154 31Z',
  14:'M0 0H394V75L301 78L253 34L225 7L199 32L143 74L0 69Z',
  15:'M0 0H394V70L320 52L256 22L177 66L80 43L0 34Z',
  20:'M0 0H394V43L333 54L291 45L247 27L206 7L161 28L99 48L49 23L0 52Z',
};
const frames = new Map();
export function roomFrame(S) {
  const key = S.scene === 16 && S.narrow ? 'portrait' : S.scene;
  if (frames.has(key)) return frames.get(key);
  const [outline, x, y, w, h] = openings[key] || [null, 0,0,394,222];
  const sx = key === 'portrait' ? 446/104 : 1672/394, sy = 941/222;
  const left = key === 'portrait' ? 613 : 0;
  const scalePath = d => {
    if (!d || typeof Path2D === 'undefined') return null;
    const path = new Path2D();
    path.addPath(new Path2D(d), new DOMMatrix([sx,0,0,sy,left,0]));
    return path;
  };
  const frame = { path:scalePath(outline), ridge:scalePath(ridges[key]),
    x:left+x*sx, y:y*sy, w:w*sx, h:h*sy, left, sx, sy };
  frames.set(key, frame);
  return frame;
}

// Rasterise the same silhouette used for falling particles once per change
// of light. Furniture and walls receive reflected light, never direct sky.
function outsideMask(S,w,h) {
  const { path, left } = roomFrame(S);
  if (!path) return null;
  const mask = document.createElement('canvas');
  mask.width = w; mask.height = h;
  const c = mask.getContext('2d');
  c.scale(w/(1672-left*2),h/941);
  c.translate(-left,0);
  c.fill(path);
  return c.getImageData(0,0,w,h).data;
}

export function sunStrength(S) {
  if (S.hour === 4 || weatherPlates[S.climate]) return 0;
  if (S.climate === 2) return .16;
  return S.climate === 6 ? 1 : .64;
}

// Reuse the texture during camera movement and water animation.
export function lightingKey(scene, hour, climate) {
  if (!scene && (climate === 4 || climate === 7)) return 'canopy-' + climate;
  if (!scene) return weatherPlates[climate] && hour !== 2 ? 'wet-' + hour : '';
  if (scene === 16 && hour === 4 && climate !== 3) return '';
  if ([2,4,7,9].includes(climate)) return 'air-' + climate + '-' + hour;
  const weather = weatherPlates[climate] || 'clear';
  return hour === 2 && weather === 'clear' ? '' : weather + '-' + hour;
}

const clamp = x => Math.min(1, Math.max(0, x));
export function illuminate(img, S) {
  if (!lightingKey(S.scene,S.hour,S.climate)) return img;
  const canvas = document.createElement('canvas');
  const ratio = Math.min(1, (S.prefs.light ? 1400 : 2400) / Math.max(img.naturalWidth, img.naturalHeight));
  const w = canvas.width = Math.round(img.naturalWidth * ratio);
  const h = canvas.height = Math.round(img.naturalHeight * ratio);
  const c = canvas.getContext('2d', { willReadFrequently:true });
  c.drawImage(img,0,0,w,h);
  const frame = c.getImageData(0,0,w,h), p = frame.data;
  const night = S.hour === 4, dusk = S.hour === 3, snow = S.climate === 3;
  const wet = S.climate === 1 || S.climate === 5;
  const overcast = wet || snow;
  const daylight = S.hour === 2;
  const mask = S.scene && outsideMask(S,w,h);
  const lowLight = [4,5,8,10,12,13,15,18,22].includes(S.scene);
  const solarX = (dusk && S.scene) || [4,5,8,13].includes(S.scene) ? .83 : .16;
  const wash = new Float32Array(w);
  for (let x=0; x<w; x++) wash[x] = Math.exp(-7*(x/w-solarX)**2);
  // Keep the red and gold light of candles and furnaces distinct from
  // indirect blue skylight.
  for (let y=0, i=0; y<h; y++) {
    const height = y/h;
    const horizon = Math.exp(-9*(height-.1)**2);
    const sun = (dusk ? 1 : .64) * horizon * (overcast ? .57 : 1);
    for (let x=0; x<w; x++,i+=4) {
      let r=p[i],g=p[i+1],b=p[i+2];
      const l = (r+2*g+b)*.25;
      const outside = !mask || mask[i+3] > 127;
      if (outside && (S.climate === 4 || S.climate === 7)) {
        // Keep cool water and blue shadows intact. Only sunlit leaves and the
        // maple boughs framing the bottom of the painting change colour.
        const green = clamp((g-r+8)/21)*clamp((g-b-5)/28);
        const branch = !S.scene && height > .69 && (x < w*.31 || x > w*.69)
          ? clamp((r-g-23)/58)*clamp((r-b-22)/38) : 0;
        const amount = Math.max(green*.92,branch);
        const pink = S.climate === 4;
        const bloom = (night ? 46 : 98)*Math.min(1,l/75);
        p[i] += ((pink ? l+bloom : l*1.65+21)-r)*amount;
        p[i+1] += ((pink ? l*.81+bloom*.31 : l*.63)-g)*amount;
        p[i+2] += ((pink ? l*.92+bloom*.58 : l*.26)-b)*amount;
        if (!S.scene || daylight) continue;
        r=p[i]; g=p[i+1]; b=p[i+2];
      }
      const facing = clamp((l-36)/170);
      const lamp = clamp((r-b-38)/100) * clamp((r-154)/80);
      if (night && S.scene) {
        // Silver snow and sky retain texture. Direct firelight follows the
        // painted highlights, even in the darkest parts of a hall.
        const light = (lowLight && !outside ? .51 : .34) + facing*facing*(snow ? .44 : .37);
        const emissive = lamp * (outside && height < .35 && b > 85 ? .22 : 1);
        const moon = outside ? wash[x]*horizon*facing : 0;
        const aurora = S.climate === 9 && outside ? horizon*facing : 0;
        p[i] = (r*.59+l*.13)*light + moon*13 + emissive*190;
        p[i+1] = (g*.68+l*.31)*light + moon*25 + emissive*89 + aurora*62;
        p[i+2] = (b*.87+l*.46)*light + 10 + moon*42 + emissive*9 + aurora*21;
      } else if (S.scene && !outside) {
        // Preserve amber wood and the lit hearth on overcast days.
        const bounce = (dusk ? .72 : wet ? .81 : .96) + lamp*.14;
        p[i] = r*bounce + (dusk ? 42 : 8)*facing;
        p[i+1] = g*bounce + (snow ? 9 : 0)*facing;
        p[i+2] = b*bounce + (snow ? 22 : wet ? 13 : 4)*facing;
      } else if (S.scene && daylight && S.climate === 2) {
        p[i] = r*.76+48; p[i+1] = g*.81+43; p[i+2] = b*.82+45;
      } else if (night) {
        const silk = (wet ? .48 : .24) + facing*facing*.42;
        const blue = (g+b)*.5;
        const moon = wash[x]*horizon*facing;
        p[i]   = (r*.32+blue*.24)*silk + 19*moon + lamp*214;
        p[i+1] = (g*.56+blue*.37)*silk + 42*moon + lamp*108;
        p[i+2] = (b*.72+l*.53)*silk + 13 + 52*moon + lamp*14;
      } else if (daylight) {
        const shadow = S.climate===5 ? .56 : S.scene && wet ? .82 : 1;
        p[i] = (r*.62 + l*.28)*shadow + lamp*60;
        p[i+1] = (g*.68+l*.34)*shadow + lamp*26;
        p[i+2] = (b*.78+l*.39)*shadow + 12;
      } else {
        const ray = wash[x]*sun*facing;
        const shadow = dusk ? .61 : .88;
        p[i] = r*shadow + facing*57 + ray*132 + lamp*51;
        p[i+1] = g*shadow + ray*42 + lamp*23;
        p[i+2] = b*(dusk ? .78 : .92) + 19 - ray*38;
      }
    }
  }
  c.putImageData(frame,0,0);
  return canvas;
}
