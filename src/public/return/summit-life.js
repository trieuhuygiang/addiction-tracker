import { surveyMap } from './summits.js?v=17.1.0';
import { bounds } from './grand.js?v=16.0.0';
import { mist, dot, texture } from './spirit.js?v=16.0.0';

const { sin, cos, PI, abs } = Math;
const tau = PI * 2;
const rnd = n => abs(sin(n * 174.51 + .4) * 47819.23) % 1;
const charts = [false,true].map(tall => surveyMap(bounds(tall),tall));

// Effects are expressed in fractions of the building's width, in map space.
function orbit(c, time, radius, height, color, count) {
  c.save();
  c.scale(1, height);
  c.lineWidth = .004;
  c.strokeStyle = color;
  c.beginPath();
  c.ellipse(0, 0, radius, radius, 0, 0, tau);
  c.stroke();
  for (let i = 0; i < count; i++) {
    const a = time + tau * i / count;
    c.lineWidth = .009;
    c.beginPath();
    c.arc(0, 0, radius, a - .19, a);
    c.stroke();
    const x = radius * cos(a), y = radius * sin(a);
    mist(c, x, y, .07, color, .8, 1);
    dot(c, x, y, .009, '#fffadc', 1 / height);
  }
  c.restore();
}
function sparks(c, t, color, span, n) {
  for (let i = 0; i < n; i++) {
    const u = (rnd(i) + t * (.17 + .19 * rnd(i + 14))) % 1;
    const x = (rnd(i + 8) - .5) * span + .043 * sin(i + 8 * u);
    c.globalAlpha = sin(u * PI);
    dot(c, x, -.5 * u, .004 + .006 * rnd(i + 11), color, 1.5);
  }
  c.globalAlpha = 1;
}
function altar(c, t) {
  const phase = t % 6.3;
  if (phase > .78) return;
  c.globalAlpha = sin(PI * phase / .78) ** 2;
  c.strokeStyle = '#e7dcff';
  c.lineWidth = .008;
  c.beginPath();
  c.moveTo(0, .1);
  const seed = Math.floor(t * 8);
  for (let i = 1; i < 15; i++)
    c.lineTo(.11 * sin(i * .5) + .12 * (rnd(seed+i) - .5), .1 - i * .049);
  c.stroke();
  mist(c, 0, 0, .37, '#aa74ff', .85, 1.4);
}
// Thin comet trails follow the climb from the gate to the palace. Distances
// are in world units, so the tail has the same apparent speed on each leg.
function ascent(c, sites, t, night) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [a,b] of [[1,20],[20,2],[2,22]]) {
    const start = sites[a], end = sites[b];
    const reach = Math.abs(end.y-start.y);
    const span = Math.min(start.w,end.w);
    const duration = 3 + reach / 145;
    for (const side of [-1,1]) {
      const u = (t / duration + a*.17 + side*.24 + 1) % 1;
      for (let i=0;i<22;i++) {
        const q = u - i*.035 / duration;
        if (q <= 0) break;
        const f = sin(q*PI);
        const x = start.x + (end.x-start.x)*q + side*span*(.17 + .3*f + .09*sin(q*tau));
        const y = start.y - reach*q;
        c.globalAlpha = f*(1-i/22)**2*(night ? .82 : .63);
        dot(c,x,y,span*.007,side>0?'#ffc773':'#83ecff',1.7);
        if (!i) mist(c,x,y,span*.058,side>0?'#ff9c36':'#56ffec',.88,1);
      }
    }
  }
  c.restore();
}
function river(c, S, t, ripple) {
  const tall = S.mapTall;
  const { x, y, w } = charts[+tall][20];
  const cx = x + (tall ? 0 : .95) * w;
  const cy = y + (tall ? -.73 : .49) * w;
  c.save();
  c.translate(cx, cy);
  c.scale(w, w);
  for (let i = 0; i < (S.prefs.light ? 11 : 54); i++) {
    const angle = i * 2.4, r = Math.sqrt(rnd(i));
    c.globalAlpha = (.5 + .5 * cos(t * 2 + i * 81)) ** 3 * .8;
    dot(c, r * cos(angle) * (tall ? .28 : .46) + .014 * sin(t+i), r * sin(angle) * .115, .016, '#fff6c9', .12);
  }
  c.restore();
  S.vessel = null;
  if (S.prefs.ferry !== false) {
    const ship = texture('barge');
    if (ship) {
      const a = t * .14;
      const X = cx + w * (tall ? .24 : .44) * sin(a), Y = cy + w * .02 * cos(2*a);
      const width = w * (tall ? .32 : .25), h = width * ship.naturalHeight / ship.naturalWidth;
      c.save();
      c.translate(X,Y);
      c.scale(cos(a) < 0 ? -1 : 1, 1);
      ripple(c, 0, h*.29, width*.62, .45);
      c.drawImage(ship, -width/2, -h*.68, width, h);
      c.restore();
      S.vessel = {x:X,y:Y-h*.18,w:width,h};
    }
  }
  if (S.pond && !S.calm) {
    const age = t - S.pond.at;
    if (age > 2) S.pond = null;
    else for (let i=0;i<3;i++) {
      const u = (age - i*.2) / 1.6;
      if (u>0 && u<1) ripple(c,S.pond.x,S.pond.y,w*.26*u,(1-u)**2);
    }
  }
}

export function summitLife(c, S, t, { flame, cloud, procession, ripple }) {
  const sites = charts[+S.mapTall];
  const night = S.hour === 4;
  const few = S.prefs.light || S.distantLite;
  river(c,S,t,ripple);
  if (!few && !S.calm) ascent(c,sites,t,night);
  const haze = [1,0,.48,1.65][S.prefs.haze] ?? 1;
  for (const [key, {x,y,w}] of Object.entries(sites)) {
    const id = +key;
    const X = S.x + S.k*x, Y = S.y + S.k*y, margin = w*S.k;
    if (X < -margin || X > innerWidth+margin || Y < -margin || Y > innerHeight+margin) continue;
    c.save();
    c.translate(x,y);
    c.scale(w,w);
    c.globalCompositeOperation = 'lighter';
    if (night) {
      for (let j=-1;j<=1;j++) mist(c, j*.19, .042, .12, '#ffb747', .32+.07*sin(2*t+j+id), .64);
      if (id===22 || id===2) mist(c,0,-.085,.5,'#ffc269',.25,.56);
    }
    if (id===22 || id===14) {
      c.translate(0,id===22?-.098:.028);
      orbit(c, t*.36, .4, .26, '#ffcd52', 6);
      orbit(c,-t*.22, .46, .28, id===14?'#82ffde':'#ffe6a6', 3);
      if (!few) sparks(c,t,'#ffe59a',.8,28);
    } else if (id===10) {
      c.translate(-.03,-.04);
      c.rotate(t*.29);
      orbit(c,t*.51,.134,.53,'#ffc367',3);
    } else if (id===15 && !S.calm && !S.prefs.quiet) altar(c,t);
    else if (id===4 || id===8) {
      c.translate(0,.15);
      flame(c,0,0,t,'#ff540b',.0029);
      sparks(c,t,'#ffb142',.25,few?8:27);
    } else if (id===13 || id===7 || id===17) {
      c.translate(0,.14);
      sparks(c,t*.67,id===13?'#52faff':id===7?'#aaff65':'#ffacd2',.73,few?6:21);
    } else if (id===12) {
      for (let i=0;i<(few?4:12);i++) {
        const u = (rnd(i)+t*.08)%1, px = (rnd(i+4)-.5)*.84+.05*sin(i+5*u), py=.1-u*.81;
        c.globalAlpha = sin(u*PI);
        mist(c,px,py,.063,'#ff7023',.9,1);
        dot(c,px,py,.014,'#ffb134',1.36);
      }
    }
    c.restore();
    if (!few && haze && [3,6,15,17,22].includes(id)) {
      c.save();
      c.globalAlpha = Math.min(1, haze * (night ? .27 : .63));
      cloud(c,x+.4*w*sin(t*.13+id),y+w*.31,w*1.48,.74);
      c.restore();
    }
    if (id===2 && S.prefs.pilgrims!==false)
      procession(c,t,[[x,y+w*.29],[x,y+w*.13],[x,y-w*.055]],6,w*.00074,w*.00038,19);
  }
}
