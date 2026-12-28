import { roomFrame } from './daylight.js?v=25.0.0';
import { mountainSky, shower } from './panorama.js?v=25.0.0';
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
  mountainSky(c,S,t,frame);
  if (S.scene === 4 && S.hour === 4 && ![1,3,5].includes(cl)) {
    mist(c,1353,241,112,'#adcbff',.45,.98);
    mist(c,1353,244,36,'#eafcff',.68,1);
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
