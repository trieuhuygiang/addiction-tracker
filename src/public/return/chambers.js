import { roomFrame } from './daylight.js?v=25.0.0';
import { mountainSky, shower } from './panorama.js?v=26.0.0';
import { mist } from './spirit.js?v=16.0.0';
import { lights } from './places.js?v=25.0.0';

// Centre of the source, falloff radius, optional reflection height and colour.
// Reflections follow the floor, tabletop or water, independently of the flame.
const lamps = {
  1: [[157,150,15,172],[238,150,15,172],[227,58,20]],
  2: [[65,151,31,194],[329,151,31,194],[197,76,35],[136,71,13],[156,71,12],[236,71,12],[257,71,13]],
  3: [[64,128,26,158],[58,86,15],[296,106,12]],
  4: [[23,55,18],[51,95,22],[108,105,28],[110,170,38,185,'#ff5623']],
  5: [[77,81,42,178],[65,131,16],[105,94,14],[138,141,17,160],[244,141,17,160],[279,86,18],[307,91,19]],
  6: [[30,114,25,178],[353,114,25,178],[64,90,12],[344,90,12]],
  7: [[172,103,16],[331,80,19],[218,61,22,0,'#7cffe5']],
  8: [[48,85,49,151,'#ff6023'],[229,92,17],[246,93,14],[317,107,15]],
  9: [[279,67,18],[251,85,12]],
  10: [[369,38,26],[121,126,13,148],[296,144,12],[101,57,31,178,'#90dfff']],
  11: [[61,43,32],[254,76,25,169],[265,93,14,160],[277,102,11,154]],
  12: [[49,46,48,145],[86,61,35,140],[103,84,21],[117,81,18],[313,64,27,153],[193,89,17,140]],
  13: [[28,119,15],[140,59,13],[206,57,13],[241,158,23],[220,119,14,137],[161,83,33,0,'#54e8ff']],
  14: [[226,44,32,0,'#73ffcb'],[20,138,21],[375,138,21]],
  15: [[191,89,24,136,'#be85ff'],[63,102,32,0,'#a687ff'],[331,102,32,0,'#a687ff']],
  16: [[310,41,42,141],[226,56,17]],
  17: [[81,159,16,182],[313,159,16,182],[112,146,10],[282,146,10]],
  18: [[54,39,36,138],[92,55,27,108],[303,55,27,108],[339,39,36,138],[196,105,24,144]],
  19: [[156,68,19,110],[60,89,16,115],[272,83,17,114]],
  20: [[109,132,23,166],[282,134,23,166],[82,78,14],[333,79,14],[54,162,21],[340,162,21]],
  21: [[61,177,19],[333,177,19],[209,80,17],[112,108,13,133],[333,102,15,132]],
  22: [[86,41,41,175],[333,74,29,150],[117,72,23,119],[148,79,14],[226,116,38,164]],
  portrait: [[81,52,29,142]],
};
const water = {
  9: [160,143,146,17], 10: [139,142,121,37], 12: [235,124,157,84],
  13: [259,125,121,39], 19: [109,111,196,33], 20: [4,148,89,31], 21: [249,118,90,26],
};

// Light enters through the opening and grazes a second surface (a desk,
// a floor or the water). Only the light travels beyond the frame.
const spill = {
  1:[218,60,186,199,96], 4:[316,57,243,194,75], 5:[192,30,186,170,66],
  7:[202,15,129,158,93], 8:[311,49,214,142,69], 9:[228,43,188,202,113],
  10:[287,42,222,179,85], 11:[37,69,152,202,90], 12:[228,38,140,182,71],
  13:[355,58,277,146,54], 16:[91,35,139,170,112], 18:[198,15,195,121,83],
  19:[132,21,191,194,124], 22:[232,11,229,155,93], portrait:[32,44,57,151,41],
};
function windowLight(c,S,t) {
  const ray = spill[S.narrow ? 'portrait' : S.scene];
  if (!ray || (S.scene === 16 && S.prefs.door)) return;
  const [x,y,tx,ty,r] = ray;
  const cl = S.climate, night = S.hour === 4;
  const cold = [1,2,3,5].includes(cl);
  const color = cl === 9 ? '#54ffcb' : cl === 11 ? '#ff984a' : night ? '#8dbaff'
    : cold ? '#c3e4ff' : S.hour === 3 ? '#ff8d45' : '#ffe6ac';
  const strength = cl === 6 ? .47 : cl === 9 || cl === 11 ? .31 :
    cl === 5 || cl === 1 ? .05 : night ? .12 : S.hour === 3 ? .28 : .17;
  mist(c,tx,ty,r,color,strength,.21);
  if (cl === 5 && !S.calm && !S.prefs.quiet) {
    const flash = Math.exp(-(((t+6.15)%7.4-.31)**2)*23);
    if (flash > .015) mist(c,x,y,2*r,'#b5ccff',flash*.51,1.15);
  }
  if (cold || (night && cl !== 9)) return;
  const beam = c.createLinearGradient(x,y,tx,ty);
  beam.addColorStop(0,color+'60');
  beam.addColorStop(.82,color+'19');
  beam.addColorStop(1,color+'00');
  c.save();
  c.fillStyle = beam;
  for (let i=-3;i<=3;i++) {
    const start = x+i*r*.057;
    const end = tx+r*(i*.28+.04*Math.sin(t*.41+i));
    c.globalAlpha = strength*(1+.45*Math.sin(i*3+t*.62));
    c.beginPath();
    c.moveTo(start-1,y);
    c.lineTo(start+1,y);
    c.lineTo(end+r*.19,ty);
    c.lineTo(end-r*.2,ty);
    c.fill();
  }
  c.restore();
}

export function roomLights(c,S,t) {
  const frame = roomFrame(S);
  const sources = lamps[S.narrow ? 'portrait' : S.scene];
  if (!sources) return;
  const night = S.hour === 4;
  const level = night ? 1 : S.hour === 3 ? .59 : S.hour === 1 ? .31 : S.climate === 5 ? .36 : .09;
  c.save();
  c.translate(frame.left,0);
  c.scale(frame.sx,frame.sy);
  c.globalCompositeOperation = 'screen';
  windowLight(c,S,t);
  for (const [x,y,r,floor,tint] of sources) {
    if (S.scene === 16 && S.prefs.door && x === 226) continue;
    const candle = S.scene === 16 && x !== 226 ? lights[S.prefs.lamp] : null;
    const colour = tint || candle || '#ff872c';
    // Two slow oscillations make nearby lamps flicker out of step.
    const power = level*(.89+.065*Math.sin(x+t*3.7)+.044*Math.sin(y+t*7.3));
    mist(c,x,y,r,colour,power*.63,1);
    mist(c,x,y,r*.31,tint || '#ffd068',power*.88,1.28);
    mist(c,x,y,r*.115,tint || '#fff6c8',power,1.55);
    if (!floor || level < .25) continue;
    mist(c,x,floor,r*.63,colour,power*.29,.43);
    mist(c,x,floor,r*.12,tint || '#ffbb55',power*.46,3.6);
    if (!water[S.scene] || S.prefs.light) continue;
    for (let j=0;j<13;j++) {
      const shift = Math.sin(3*t+j*4+x);
      mist(c,x+shift*2,floor+(j-6)*1.8,2+Math.abs(shift)*3,colour,power*.52,.21);
    }
  }
  c.restore();
}

function rainRings(c,S,t,frame) {
  const [x,y,w,h] = water[S.scene];
  c.save();
  c.scale(frame.sx,frame.sy);
  c.strokeStyle = '#c8edff';
  c.lineWidth = .32;
  for (let i=0;i<(S.prefs.light ? 13 : 32);i++) {
    const u = (t*(1.3+i%3*.18)+i*.729)%1;
    c.globalAlpha = .74*(1-u);
    c.beginPath();
    c.ellipse(x+w*((i*.618)%1),y+h*((i*.371)%1),u*5,u*1.33,0,0,Math.PI*2);
    c.stroke();
  }
  c.restore();
}

export function roomWeather(c,S,t) {
  const cl = S.climate;
  if (S.scene === 16 && S.prefs.door) return;
  const frame = roomFrame(S);
  c.save();
  if (frame.path) c.clip(frame.path);
  // Hang the map's sky inside the opening. A rainbow or a meteor remains
  // visible even when only a small section of the sky can be seen.
  c.save();
  if (frame.ridge && ![1,2,3,4,5,6,7,11].includes(cl)) c.clip(frame.ridge);
  mountainSky(c,S,t,frame);
  c.restore();
  if (S.scene === 4 && S.hour === 4 && ![1,3,5].includes(cl)) {
    mist(c,1353,241,112,'#adcbff',.45,.98);
    const moon = c.createRadialGradient(1347,233,3,1353,241,27);
    moon.addColorStop(0,'#fffff8');
    moon.addColorStop(.92,'#cee9ff');
    moon.addColorStop(1,'#b6ddff00');
    c.fillStyle = moon;
    c.fillRect(1326,214,54,54);
  }
  if ([1,3,4,5,7].includes(cl)) {
    // Full frame for open terraces. Narrow openings get a denser, more
    // distant layer so a small window never looks empty during snowfall.
    if (frame.w < 760 && ![5,7,11,18,22].includes(S.scene)) {
      const k = Math.max(.34,frame.w/1500,frame.h/930);
      c.translate(frame.x+frame.w/2-836*k,frame.y+frame.h/2-470*k);
      c.scale(k,k);
    }
    shower(c,S,t,cl);
  }
  c.restore();
  if ((cl === 1 || cl === 5) && water[S.scene]) rainRings(c,S,t,frame);
}
