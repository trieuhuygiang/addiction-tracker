import { mountainSky } from './panorama.js?v=25.0.0';
import { bounds, surveyMap } from './summits.js?v=19.0.0';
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
// Ribbons accelerate down the cliff and break into spray at the waterline.
// Each strip is surveyed against the matching landscape (fractions of the canvas).
const falls = [
  [[.061,.315,.082,.537,.009],[.123,.489,.153,.556,.023],[.939,.195,.922,.41,.017],[.926,.21,.908,.37,.012],[.675,.43,.67,.49,.006],[.528,.163,.54,.22,.005],[.296,.25,.29,.297,.005]],
  [[.057,.305,.076,.38,.014],[.097,.456,.109,.513,.018],[.951,.31,.921,.37,.022],[.841,.43,.831,.469,.009],[.553,.112,.568,.146,.009]],
];
const channels = [
  [[.33,.65,.078,.043],[.66,.776,.105,.05],[.39,.85,.046,.026],[.762,.82,.07,.046],[.18,.84,.04,.03]],
  [[.33,.64,.05,.024],[.67,.64,.05,.022],[.34,.765,.07,.027],[.66,.765,.07,.027],[.5,.9,.19,.024]],
];
// Open-water areas between the islands. Projected reflections broaden
// toward the camera and break up into short facets in the crosswind.
const pools = [
  [[.145,.82,.049,.044],[.349,.622,.045,.059],[.366,.877,.043,.039],
   [.632,.852,.058,.084],[.719,.82,.054,.047],[.895,.636,.04,.047],[.501,.662,.049,.033]],
  [[.31,.637,.056,.036],[.679,.64,.047,.03],[.34,.752,.043,.059],
   [.68,.759,.042,.06],[.494,.905,.142,.028],[.51,.741,.055,.033]],
];
export function lakeWeather(c,S,t,box) {
  const {climate:cl,hour} = S;
  const wet = cl===1 || cl===5;
  const few = S.prefs.light || S.distantLite;
  const tall = S.mapTall ? 1 : 0;
  const width = box.w, height = box.h, unit = width/(tall ? 760 : 1672);
  const gold = hour===4 || hour===3 || cl===11;
  c.save();
  c.translate(box.x,box.y);
  c.lineCap='round';
  for (const [j,[cx,cy,rx,ry]] of pools[tall].entries()) {
    const color = cl===9 ? (j%2 ? '#80ffdc' : '#c79bff') :
      gold && j!==0 ? '#ffb64e' : (hour===1 ? '#ffddaa' : '#b3eeff');
    for (let i=0;i<(few ? 10 : wet ? 30 : 35);i++) {
      const seed = i+73*j;
      const u = (t*(wet ? 1.28 : .45)+rnd(seed))%1;
      const v = rnd(seed+31)*2-1;
      const a = rnd(seed+445)*2-1;
      const focus = Math.sqrt(1-v*v);
      const x = (cx+a*focus*rx)*width, y=(cy+v*ry)*height;
      if (wet) {
        const size = (1+u*10)*unit;
        c.strokeStyle='#c3e7ff';
        c.globalAlpha = .66*(1-u)**2;
        c.lineWidth = unit;
        c.beginPath();
        c.ellipse(x,y,size,size*.31,0,0,tau);
        c.stroke();
        if (u<.2) dot(c,x,y-unit*35*u,unit*1.4,'#e4f6ff');
        if (cl===5 && i%2===0) {
          c.globalAlpha = .42*sin(u*PI);
          dot(c,x-u*unit*27,y,unit*10,'#b4d7e3',.095);
        }
      } else if ((cl===4 || cl===7) && i%4===0) {
        c.globalAlpha = sin(u*PI);
        dot(c,x+u*unit*11,y,unit*(2+rnd(i)*2),cl===4 ? '#ffcde0' : '#fa7731',.49);
      } else {
        const flicker = sin(u*PI)**3;
        const beam = Math.exp(-7*a*a);
        c.globalAlpha = flicker*(.12+beam*.72);
        dot(c,x+unit*3*sin(t+i),y,unit*(1+6*beam+2*v*v),color,.14);
      }
    }
    if (cl===11) {
      const x = width*cx+unit*10*sin(j+t*.34), y = height*cy+unit*sin(j+t*1.65);
      c.globalAlpha=1;
      mist(c,x,y,unit*23,'#ff7616',.68,1.36);
      dot(c,x,y,unit*8,'#ffc865',.42);
      dot(c,x,y-unit*3,unit*3,'#fff9dd',1.68);
      for(let p=0;p<7;p++) {
        c.globalAlpha = (1-p/7)*.84;
        dot(c,x+unit*sin(t*3+p),y+(p*3+5)*unit,unit*(6+sin(t*2+p)*3),'#ffb545',.17);
      }
    }
  }
  c.restore();
}

function currents(c,S,t,ripple) {
  if (S.calm) return;
  const tall = +S.mapTall, box = bounds(S.mapTall);
  const few = S.prefs.light || S.distantLite;
  c.save();
  c.translate(box.x, box.y);
  const w = box.w, h = box.h;
  c.globalCompositeOperation = 'screen';
  c.lineCap = 'round';
  for (const [ax,ay,bx,by,r] of falls[tall]) {
    const x = bx*w, y = by*h, size = r*w;
    for (let i=0; i<(few?9:32); i++) {
      const u = (t*(.49+.21*rnd(i+22))+rnd(i))%1;
      const z = u*(.28+.72*u);
      const spread = (rnd(i+72)-.5)*size*(1.1+z);
      const tail = Math.max(0,z-.025-.103*u);
      c.strokeStyle = '#dbfbff';
      c.lineWidth = size*(.025+.088*rnd(i+17));
      c.globalAlpha = (.15+.26*rnd(i+14))*sin(PI*u);
      c.beginPath();
      c.moveTo(ax*w+(x-ax*w)*tail+spread,ay*h+(y-ay*h)*tail);
      c.lineTo(ax*w+(x-ax*w)*z+spread,ay*h+(y-ay*h)*z);
      c.stroke();
    }
    c.globalAlpha = 1;
    mist(c,x,y,size*2.6,'#dffbff',.46+.1*sin(t*4),.35);
    if(by>.5) for (let i=0;i<3;i++) {
      const u = (t*.64+i/3)%1;
      ripple(c,x,y,size*(.4+u*2.4),.51*(1-u));
    }
  }
  for (const [cx,cy,rx,ry] of channels[tall]) {
    for (let i=0;i<(few?8:37);i++) {
      const u = (rnd(i+21)+t*(.058+.078*rnd(i)))%1;
      const x = w*(cx+rx*(2*u-1)), y = h*(cy+ry*(2*rnd(i+11)-1)) + w*.0014*sin(t*2+i);
      c.globalAlpha = sin(u*PI)*(.5+.5*cos(i+t*2.4))**2*.65;
      dot(c,x,y,w*(.0019+.0075*rnd(i+1)),'#daffff',.086);
    }
  }
  c.restore();
}

function river(c, S, t, ripple) {
  const tall = S.mapTall;
  const { x, y, w } = charts[+tall][20];
  const cx = x + (tall ? .52 : 1.05) * w;
  const cy = y + (tall ? .38 : .64) * w;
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
      const X = cx + w * (tall ? .22 : .46) * sin(a), Y = cy + w * .02 * cos(2*a);
      const width = w * (tall ? .29 : .24), h = width * ship.naturalHeight / ship.naturalWidth;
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
  const night = S.hour === 4 || S.climate === 11;
  const few = S.prefs.light || S.distantLite;
  const box = bounds(S.mapTall);
  mountainSky(c,S,t,box);
  currents(c,S,S.climate===3 ? t*.23 : t,ripple);
  lakeWeather(c,S,t,box);
  river(c,S,t,ripple);
  if (!few && !S.calm) ascent(c,sites,t,night);
  const haze = [1,0,.48,1.65][S.prefs.haze] ?? 1;
  for (const [key, {x,y,w}] of Object.entries(sites)) {
    const id = +key;
    const X = S.x + (S.kx ?? S.k)*x, Y = S.y + S.k*y, margin = w*S.k;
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
