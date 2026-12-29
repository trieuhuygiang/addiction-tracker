import { mountainSky } from './panorama.js?v=26.0.0';
import { bounds, onPaper, surveyMap } from './summits.js?v=26.0.0';
import { mist, dot, texture } from './spirit.js?v=16.0.0';
import { ferry, sail } from './ferry.js?v=27.0.0';
import { plume } from './ether.js?v=16.0.0';

const { sin, cos, PI, abs } = Math;
const tau = PI * 2;
const rnd = n => abs(sin(n * 174.51 + .4) * 47819.23) % 1;
const charts = [false,true].map(tall => surveyMap(bounds(tall),tall));

// Everything that moves is pinned to a feature of the painting itself. The marks are pixels
// of the two originals, [wide, tall], and are turned into map space only when drawn.
const plates = [[1672,941],[856,1838]];
const pin = (tall, box) => {
  const [w,h] = plates[tall];
  return [(x,y) => [box.x + x*box.w/w, box.y + y*box.h/h], box.w/w];
};
const marks = [{
  ring: { 22:[838,102,96], 14:[418,683,88] },
  sphere: [1497,338,44],
  storm: [1489,245,190],
  fires: [[124,650,16],[232,659,13],[171,641,7]],
  stacks: [[169,544],[227,545],[257,557]],
  steam: [435,580],
  embers: { 8:[170,640,130], 4:[435,590,60], 13:[1215,440,70], 7:[1467,505,150], 17:[1207,285,150] },
  wishes: [1533,640,180],
  lamps: [[1533,642,50],[838,378,60],[501,180,26],[838,120,44],[468,447,30],[420,565,44],[180,430,60],[1207,262,30],[1467,505,54],
    [1130,585,40],[1250,555,34],[1497,412,30],[195,602,44],[1270,688,30],[338,873,22],[1328,873,22],[578,854,14],[1087,854,14],
    [666,840,12],[1007,840,12],[548,655,26],[1126,655,26]],
  crystal: [1215,440,52],
  walks: [[[[838,930],[838,874],[838,836],[838,738]],7,2.3,.5,64],[[[838,592],[838,556]],3,.7,.6,26],
    [[[917,540],[906,500],[892,468],[878,432],[867,402]],3,.6,.34,58],[[[760,540],[771,500],[785,468],[799,432],[810,402]],3,.6,.34,64],
    [[[500,350],[548,325],[492,298],[545,275],[498,250],[540,228],[497,205]],5,.6,.46,92]],
},{
  ring: { 22:[450,140,112], 14:[105,1368,94] },
  sphere: [713,600,50],
  storm: [725,440,200],
  fires: [[93,1278,15],[188,1277,12],[140,1262,7]],
  stacks: [[139,1173],[187,1173],[214,1186]],
  steam: [132,1066],
  embers: { 8:[140,1265,130], 4:[132,1080,60], 13:[760,880,90], 7:[745,1030,160], 17:[435,480,170] },
  wishes: [748,1375,200],
  lamps: [[748,1368,48],[432,845,80],[162,590,30],[450,170,46],[484,690,34],[124,1035,44],[110,850,70],[435,455,34],[715,690,40],
    [745,1010,60],[340,1055,50],[520,1030,50],[720,1240,40],[140,1235,50],[155,1622,24],[697,1622,24],[227,1594,18],[631,1594,18],
    [275,1574,14],[587,1574,14],[306,1559,11],[554,1559,11],[236,1366,28],[612,1366,28]],
  crystal: [762,880,58],
  walks: [[[[428,1830],[428,1700],[428,1605],[428,1540],[428,1450]],7,1.7,.34,72],[[[430,1290],[431,1202]],4,.8,.52,34],
    [[[432,1140],[432,1062]],3,.46,.36,30],[[[432,1014],[432,974]],2,.32,.28,24],
    [[[378,960],[391,925],[404,890],[414,862]],3,.34,.24,46],[[[486,960],[473,925],[460,890],[450,862]],3,.34,.24,52],
    [[[200,752],[140,722],[205,695],[148,665],[205,642],[155,620]],5,.42,.33,88]],
}];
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
function ascent(c, sites, t, night, paper) {
  c.save();
  if (!paper) c.globalCompositeOperation = 'lighter';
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
        c.globalAlpha = f*(1-i/22)**2*(night ? .82 : paper ? .4 : .63);
        dot(c,x,y,span*.007,side>0?(paper?'#a8752c':'#ffc773'):paper?'#2f6f77':'#83ecff',1.7);
        if (!i && !paper) mist(c,x,y,span*.058,side>0?'#ff9c36':'#56ffec',.88,1);
      }
    }
  }
  c.restore();
}
// Ribbons accelerate down the cliff and break into spray at its foot: from, to, width.
const falls = [
  [[484,82,484,150,10],[1198,84,1202,180,12],[745,222,750,283,26],[918,224,916,283,24],[1157,340,1138,392,40],
   [590,432,592,515,50],[1096,437,1090,518,46],[1332,389,1350,438,34]],
  [[118,180,119,243,8],[244,138,246,212,7],[672,132,675,222,10],[444,317,437,385,80],[350,305,357,380,24],[545,306,540,380,26],
   [410,533,388,568,44],[450,533,452,551,28],[254,882,248,924,28],[648,883,640,934,38]],
];
// Rapids and the open lake, as ellipses of moving light.
const channels = [
  [[700,585,80,10],[970,585,58,10],[1330,608,110,6],[1530,722,70,13]],
  [[330,1145,50,30],[545,1085,60,16],[330,1270,42,22],[600,1296,70,14],[740,1438,60,14]],
];
// Open water, clear of roofs and shores. Projected reflections broaden toward the
// camera and break up into short facets in the crosswind.
const pools = [
  [[660,590,40,14],[740,582,36,9],[935,582,40,11],[1010,590,24,13],[1290,610,60,7],[1390,606,50,6],[1525,724,64,15]],
  [[330,1145,52,32],[560,1088,50,14],[325,1272,40,22],[560,1262,30,16],[610,1300,60,10],[300,1009,50,7],[740,1438,60,14]],
];
export function lakeWeather(c,S,t,box) {
  const {climate:cl,hour} = S;
  const wet = cl===1 || cl===5;
  const few = S.prefs.light || S.distantLite;
  const tall = S.mapTall ? 1 : 0;
  const width = box.w, height = box.h, unit = width/(tall ? 1250 : 2700);
  const gold = hour===4 || hour===3 || cl===11;
  c.save();
  c.translate(box.x,box.y);
  c.lineCap='round';
  const [pw,ph] = plates[tall];
  for (const [j,pool] of pools[tall].entries()) {
    const cx=pool[0]/pw, cy=pool[1]/ph, rx=pool[2]/pw, ry=pool[3]/ph;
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
      } else if (!S.flowing) {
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
  const w = box.w, h = box.h, [pw,ph] = plates[tall];
  c.globalCompositeOperation = 'screen';
  c.lineCap = 'round';
  for (const fall of S.flowing ? [] : falls[tall]) {
    const ax = fall[0]/pw, ay = fall[1]/ph, x = fall[2]/pw*w, y = fall[3]/ph*h, size = fall[4]/pw*w;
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
  }
  // Spray hangs at the foot of every fall, whichever way the water is drawn.
  c.globalAlpha = 1;
  for (const [,,x,y,size] of falls[tall])
    mist(c,x/pw*w,y/ph*h,size/pw*w*2.1,S.hour===4 ? '#9fc0e0' : '#e6f6fa',.34+.07*sin(t*1.7+x),.42);
  for (const flow of S.flowing ? [] : channels[tall]) {
    const cx=flow[0]/pw, cy=flow[1]/ph, rx=flow[2]/pw, ry=flow[3]/ph;
    for (let i=0;i<(few?8:37);i++) {
      const u = (rnd(i+21)+t*(.058+.078*rnd(i)))%1;
      const x = w*(cx+rx*(2*u-1)), y = h*(cy+ry*(2*rnd(i+11)-1)) + w*.0007*sin(t*2+i);
      c.globalAlpha = sin(u*PI)*(.5+.5*cos(i+t*2.4))**2*.65;
      dot(c,x,y,w*(tall ? 1.6 : 1)*(.0008+.0032*rnd(i+1)),'#daffff',.12);
    }
  }
  c.restore();
}

function river(c, S, t, ripple) {
  ferry(c,S,t,sail(S,t));
  if (S.pond && !S.calm) {
    const age = t - S.pond.at;
    if (age > 2) S.pond = null;
    else for (let i=0;i<3;i++) {
      const u = (age - i*.2) / 1.6;
      if (u>0 && u<1) ripple(c,S.pond.x,S.pond.y,(S.mapTall ? 17 : 52)*u,(1-u)**2);
    }
  }
}

export function summitLife(c, S, t, { flame, cloud, procession, ripple }) {
  const tall = +S.mapTall, sites = charts[tall], m = marks[tall];
  const box = bounds(S.mapTall), [at,u] = pin(tall, box);
  const night = S.hour === 4 || S.climate === 11, paper = onPaper(S);
  const dim = night ? 1 : S.hour === 3 || [1,3,5].includes(S.climate) ? .62 : 0;
  const few = S.prefs.light || S.distantLite;
  // Draw in fractions of `size` pixels around a mark, if it is on the screen.
  const near = (x, y, size, draw, mode = 'lighter') => {
    const [wx,wy] = at(x,y), r = size*u, X = S.x + (S.kx ?? S.k)*wx, Y = S.y + S.k*wy, e = r*S.k*1.2;
    if (X < -e || X > innerWidth+e || Y < -e || Y > innerHeight+e) return;
    c.save();
    c.translate(wx,wy);
    c.scale(r,r);
    c.globalCompositeOperation = mode;
    draw();
    c.restore();
  };
  mountainSky(c,S,t,box);
  currents(c,S,S.climate===3 ? t*.23 : t,ripple);
  lakeWeather(c,S,t,box);
  river(c,S,t,ripple);
  const haze = [1,0,.48,1.65][S.prefs.haze] ?? 1;
  if (!few && haze) for (const id of [3,6,15,17,22]) {
    const {x,y,w} = sites[id];
    c.save();
    c.globalAlpha = Math.min(1, haze * (night ? .2 : .42));
    cloud(c,x+.4*w*sin(t*.13+id),y+w*.36,w*1.48,.74);
    c.restore();
  }
  // Smoke of the forge and steam of the cauldron, rising from the painted chimneys.
  if (!S.calm) {
    const storm = S.climate===5 ? 2.1 : 1, last = m.stacks.length;
    for (const [n,[x,y]] of [...m.stacks, m.steam].entries())
      for (let j=0;j<(few ? 5 : 14);j++) {
        const v = (t*(n===last ? .15 : .1)+j/(few ? 5 : 14)+n*.37)%1, g = n===last ? .5 : 1;
        const [X,Y] = at(x + g*storm*((17+9*n)*v*v + (2+5*v)*sin(v*(5+n)+t*.7+n*2.4)), y - g*(48+13*((n*2)%3))*v);
        plume(c,X,Y,u*g*(6+31*v),u*g*(6+24*v),n===last ? (paper ? '#a4abad' : '#eef2ee') : night ? '#9aa6bf' : paper ? '#666f75' : '#e3e6e7',sin(v*PI)*(n===last ? .8 : paper ? .6 : .88)*(1-.6*v),-.3);
      }
  }
  if (S.prefs.pilgrims !== false)
    for (const [path,n,s0,s1,lap] of m.walks)
      procession(c,t,path.map(p => at(...p)),few ? Math.ceil(n/2) : n,s0,s1,lap);
  if (!few && !S.calm) ascent(c,sites,t,night,paper);
  if (dim) {
    for (const [j,[x,y,r]] of m.lamps.entries())
      near(x,y,r,() => mist(c,0,0,1,'#ffb347',dim*(.36+.07*sin(2*t+j)+.04*sin(5.3*t+j*2)),.8));
  }
  {
    const [x,y,r] = m.crystal;
    near(x,y,r,() => mist(c,0,0,1,'#2f9dff',.34+.16*sin(t*1.1),.9));
  }
  for (const [x,y,r] of m.fires)
    // The hearths are painted burning, so only their light moves.
    near(x,y-r*.5,r*2.2,() => {
      const beat = .5+.2*sin(t*9.1+x)+.16*sin(t*14.7+x*2)+.14*sin(t*5.3-x);
      mist(c,0,.12,.62,'#ffb648',.26+.42*beat,1);
      mist(c,0,.1,1,'#ff6a16',.18+.30*beat,.8);
    });
  for (const [key,[x,y,r]] of Object.entries(m.embers)) {
    const id = +key, fire = id===8 || id===4;
    near(x,y,r,() => sparks(c,fire ? t : t*.67,
      fire ? '#ffb142' : id===13 ? '#52faff' : id===7 ? '#c9ff8a' : '#ffacd2',fire ? .8 : 1,few ? 6 : fire ? 22 : 18));
  }
  for (const [key,[x,y,r]] of Object.entries(m.ring)) {
    const id = +key;
    near(x,y,r,() => {
      c.globalAlpha = .8;
      orbit(c, t*.36, .92, .24, '#ffcd52', 5);
      orbit(c,-t*.22, 1.06, .26, id===14?'#82ffde':'#ffe6a6', 3);
      if (!few) sparks(c,t,'#ffe59a',1.7,22);
    });
  }
  {
    const [x,y,r] = m.sphere;
    near(x,y,r*2,() => { c.rotate(t*.29); orbit(c,t*.51,.62,.5,'#ffc367',3); });
  }
  if (!S.calm && !S.prefs.quiet) near(...m.storm,() => altar(c,t));
  const [wx,wy,wr] = m.wishes;
  near(wx,wy,wr,() => {
    for (let i=0;i<(few?4:11);i++) {
      const v = (rnd(i)+t*.06)%1, px = (rnd(i+4)-.5)*.9+.05*sin(i+5*v), py=-v*.95;
      c.globalAlpha = sin(v*PI);
      mist(c,px,py,.052,'#ff7023',.9,1);
      dot(c,px,py,.011,'#ffb134',1.36);
    }
  });
}
