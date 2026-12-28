// The original map was painted at sunrise. Each other painting has its
// own shadows, water, wet stone, window lights and sky in both orientations.
const weatherPlates = { 1: 'rain', 3: 'snow', 5: 'storm' };
export function skyArt(tall, hour, climate) {
  const plate = weatherPlates[climate] || ['', '', 'day', 'dusk', 'night'][hour];
  return '/return/summits/' + (tall ? 'vertical' : 'valley') + (plate ? '-' + plate : '') + '.webp';
}

// Only regenerate the lighting texture when the sun, season effect or room
// changes. Camera movement and the water shader reuse the same surface.
const sheltered = new Set([5,10,12,13,15,18,22]);
export function sunStrength(S) {
  if (sheltered.has(S.scene)) return 1;
  if (S.hour === 4 || weatherPlates[S.climate]) return 0;
  if (S.climate === 2) return .16;
  return S.climate === 6 ? 1 : .64;
}

export function lightingKey(scene, hour, climate) {
  if (!scene && (climate === 4 || climate === 7)) return 'canopy-' + climate;
  if (!scene) return weatherPlates[climate] && hour !== 2 ? 'wet-' + hour : '';
  if (scene === 16 && hour === 4) return '';
  if (sheltered.has(scene)) return '';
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
  // In the pharmacy and forge only the view beyond the opening is exposed.
  const window = S.scene === 4 ? [1271,351,323,320] : S.scene === 8 ? [1140,280,225,134] : null;
  const solarX = dusk || window ? .83 : .16;
  const wash = new Float32Array(w);
  for (let x=0; x<w; x++) wash[x] = Math.exp(-7*(x/w-solarX)**2);
  // Keep the red and gold light of candles and furnaces distinct from
  // indirect blue skylight. Snow settles on upward-facing edges, not walls.
  for (let y=0, i=0; y<h; y++) {
    const height = y/h;
    const horizon = Math.exp(-9*(height-.1)**2);
    const sun = (dusk ? 1 : .64) * horizon * (overcast ? .57 : 1);
    const dy = window ? Math.abs((height*941-window[1])/window[3]) : 0;
    for (let x=0; x<w; x++,i+=4) {
      if (window) {
        const dx = Math.abs((x/w*1672-window[0])/window[2]);
        if (S.scene===4 ? dx*dx+dy*dy > 1 : dx>1 || dy>1) continue;
      }
      let r=p[i],g=p[i+1],b=p[i+2];
      const l = (r+2*g+b)*.25;
      if (!S.scene && (S.climate === 4 || S.climate === 7)) {
        // Keep cool water and blue shadows intact. Only sunlit leaves and the
        // maple boughs framing the bottom of the painting change colour.
        const green = clamp((g-r+8)/21)*clamp((g-b-5)/28);
        const branch = height > .69 && (x < w*.31 || x > w*.69)
          ? clamp((r-g-23)/58)*clamp((r-b-22)/38) : 0;
        const amount = Math.max(green*.92,branch);
        const pink = S.climate === 4;
        const bloom = (night ? 46 : 98)*Math.min(1,l/75);
        p[i] += ((pink ? l+bloom : l*1.65+21)-r)*amount;
        p[i+1] += ((pink ? l*.81+bloom*.31 : l*.63)-g)*amount;
        p[i+2] += ((pink ? l*.92+bloom*.58 : l*.26)-b)*amount;
        continue;
      }
      const lamp = (window && height<.42 ? 0 : 1) * clamp((r-b-38)/100) * clamp((r-154)/80);
      const facing = clamp((l-36)/170);
      if (snow && S.scene && y<h-2) {
        const ledge = clamp((g-p[i+8*w+1]-14)/54) * facing * (1-lamp);
        r += (215-r)*ledge; g += (235-g)*ledge; b += (255-b)*ledge;
      }
      if (night) {
        const silk = (wet ? .48 : .24) + facing*facing*.42;
        const blue = (g+b)*.5;
        const moon = wash[x]*horizon*facing;
        p[i]   = (r*.32+blue*.24)*silk + 19*moon + lamp*214;
        p[i+1] = (g*.56+blue*.37)*silk + 42*moon + lamp*108;
        p[i+2] = (b*.72+l*.53)*silk + 13 + 52*moon + lamp*14;
      } else if (daylight) {
        const shadow = S.climate===5 ? .56 : 1;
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
