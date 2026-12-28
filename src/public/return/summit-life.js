import { mountainSky } from './panorama.js?v=26.0.0';
import { bounds, surveyMap } from './summits.js?v=26.0.0';
import { mist, dot, texture } from './spirit.js?v=16.0.0';
import { plume } from './ether.js?v=16.0.0';

const { sin, cos, PI, abs } = Math;
const tau = PI * 2;
const rnd = n => abs(sin(n * 174.51 + .4) * 47819.23) % 1;
const charts = [false,true].map(tall => surveyMap(bounds(tall),tall));

// Everything that moves is pinned to a feature of the painting itself. The marks are pixels
// of the two originals, [wide, tall], and are turned into map space only when drawn.
const plates = [[1671,941],[880,1892]];
const pin = (tall, box) => {
  const [w,h] = plates[tall];
  return [(x,y) => [box.x + x*box.w/w, box.y + y*box.h/h], box.w/w];
};
const marks = [{
  ring: { 22:[836,92,96], 14:[543,672,84] },
  sphere: [1427,274,27],
  storm: [1437,170,190],
  fires: [[101,617,15],[186,623,9],[229,615,16],[458,575,10]],
  stacks: [[146,484],[175,513]],
  steam: [458,542],
  embers: { 8:[165,600,120], 4:[458,560,60], 13:[1136,392,70], 7:[1300,455,150], 17:[1147,215,170] },
  wishes: [1462,630,190],
  lamps: [[1459,613,34],[836,335,90],[256,180,26],[835,95,44],[540,380,24],[458,560,40],[243,375,34],[1147,185,30],
    [1437,170,26],[1427,325,34],[1302,470,46],[1170,570,40],[1540,475,36],[565,871,26],[1117,871,26],[695,836,14],[980,836,14],[840,680,46],[543,640,18]],
  crystal: [1135,382,34],
  walks: [[[[843,936],[843,852],[843,800],[839,705]],7,2.9,1.15,64],[[[835,606],[835,528]],4,.92,.62,34],[[[790,446],[812,345]],3,.56,.38,40],[[[882,446],[862,345]],3,.56,.38,46]],
  barge: [1375,552,70,9,46],
  shine: [1390,545,150,14],
},{
  ring: { 22:[453,160,96], 14:[153,1432,112] },
  sphere: [712,513,31],
  storm: [718,322,210],
  fires: [[59,1246,13],[130,1248,8],[165,1243,14],[133,1008,10]],
  stacks: [[93,1111],[117,1140]],
  steam: [133,968],
  embers: { 8:[115,1235,110], 4:[133,995,60], 13:[787,786,80], 7:[755,985,170], 17:[440,400,190] },
  wishes: [745,1420,210],
  lamps: [[746,1405,40],[440,790,90],[165,335,26],[453,165,44],[478,580,30],[133,985,46],[118,795,36],[440,365,30],
    [718,330,28],[712,570,36],[755,980,50],[440,1085,60],[735,1225,40],[200,1708,26],[686,1708,26],[302,1668,16],[580,1668,16],[440,1530,50],[153,1390,22]],
  crystal: [787,775,38],
  walks: [[[[440,1885],[440,1700],[440,1640],[440,1545]],7,1.5,.52,64],[[[440,1408],[440,1290]],4,.46,.31,34],[[[440,1190],[440,1112]],2,.27,.2,30],[[[390,955],[412,822]],3,.29,.19,40],[[[492,955],[468,822]],3,.29,.19,46]],
  barge: [600,1150,52,7,66],
  shine: [610,1150,80,20],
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
// Ribbons accelerate down the cliff and break into spray at its foot: from, to, width.
const falls = [
  [[723,118,717,172,11],[832,103,819,147,11],[846,122,853,147,16],[856,160,859,187,28],[863,190,873,222,22],
   [734,192,737,233,11],[751,208,752,230,6],[645,155,636,191,7],[671,157,661,198,8]],
  [[446,182,436,221,10],[467,193,470,221,11],[472,235,477,263,22],[481,268,493,302,20],[350,198,341,258,11],
   [298,232,290,298,8],[722,738,707,818,12]],
];
// Rapids and the open lake, as ellipses of moving light.
const channels = [
  [[655,578,92,8],[972,580,45,8],[295,512,88,16],[575,506,30,8],[1060,520,78,15],[1420,536,95,10],[1335,575,30,18],[1238,607,34,9]],
  [[270,1353,64,17],[592,1356,50,16],[555,1203,26,14],[262,1150,66,34],[165,1080,44,13],[600,1142,64,26],[765,1085,84,24]],
];
// Open water, clear of roofs and shores. Projected reflections broaden toward the
// camera and break up into short facets in the crosswind.
const pools = [
  [[270,522,56,20],[335,502,42,10],[1055,520,70,15],[1118,528,24,9],[1420,536,88,9],[1335,575,28,18],[1238,607,32,8]],
  [[258,1142,58,26],[312,1196,56,15],[165,1080,40,12],[602,1140,60,24],[765,1085,80,22],[555,1165,34,10]],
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
  const w = box.w, h = box.h, [pw,ph] = plates[tall];
  c.globalCompositeOperation = 'screen';
  c.lineCap = 'round';
  for (const fall of falls[tall]) {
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
    c.globalAlpha = 1;
    mist(c,x,y,size*2.6,'#dffbff',.46+.1*sin(t*4),.35);
  }
  for (const flow of channels[tall]) {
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
  const m = marks[+S.mapTall], [at,u] = pin(+S.mapTall, bounds(S.mapTall));
  const [gx,gy,grx,gry] = m.shine;
  for (let i = 0; i < (S.prefs.light ? 11 : 54); i++) {
    const angle = i * 2.4, r = Math.sqrt(rnd(i));
    const [X,Y] = at(gx + grx*r*cos(angle) + 3*sin(t+i), gy + gry*r*sin(angle));
    c.globalAlpha = (.5 + .5 * cos(t * 2 + i * 81)) ** 3 * .7;
    dot(c, X, Y, 2.6*u, '#fff6c9', .14);
  }
  c.globalAlpha = 1;
  S.vessel = null;
  if (S.prefs.ferry !== false) {
    const ship = texture('barge');
    if (ship) {
      const [bx,by,reach,dip,size] = m.barge, a = t * .09;
      const [X,Y] = at(bx + reach*sin(a), by + dip*cos(2*a)*.5);
      const width = size*u*(1 + .07*cos(2*a)), h = width * ship.naturalHeight / ship.naturalWidth;
      c.save();
      c.translate(X,Y);
      c.scale(cos(a) < 0 ? -1 : 1, 1);
      ripple(c, 0, h*.29, width*.56, .4);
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
      if (u>0 && u<1) ripple(c,S.pond.x,S.pond.y,(S.mapTall ? 40 : 85)*u,(1-u)**2);
    }
  }
}

export function summitLife(c, S, t, { flame, cloud, procession, ripple }) {
  const tall = +S.mapTall, sites = charts[tall], m = marks[tall];
  const box = bounds(S.mapTall), [at,u] = pin(tall, box);
  const night = S.hour === 4 || S.climate === 11;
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
    const storm = S.climate===5 ? 2.1 : 1;
    for (const [n,[x,y]] of [...m.stacks, m.steam].entries())
      for (let j=0;j<(few ? 4 : 9);j++) {
        const v = (t*(n===2 ? .15 : .1)+j/(few ? 4 : 9)+n*.37)%1, g = n===2 ? .5 : 1;
        const [X,Y] = at(x + g*storm*(26*v*v + 3*sin(v*7+t*.8+n)), y - g*62*v);
        plume(c,X,Y,u*g*(5+24*v),u*g*(5+13*v),n===2 ? '#eef2ee' : night ? '#8791a8' : '#d5d8da',sin(v*PI)*(n===2 ? .34 : .4),-.3);
      }
  }
  if (S.prefs.pilgrims !== false)
    for (const [path,n,s0,s1,lap] of m.walks)
      procession(c,t,path.map(p => at(...p)),few ? Math.ceil(n/2) : n,s0,s1,lap);
  if (!few && !S.calm) ascent(c,sites,t,night);
  if (dim) {
    for (const [j,[x,y,r]] of m.lamps.entries())
      near(x,y,r,() => mist(c,0,0,1,'#ffb347',dim*(.36+.07*sin(2*t+j)+.04*sin(5.3*t+j*2)),.8));
  }
  {
    const [x,y,r] = m.crystal;
    near(x,y,r,() => mist(c,0,0,1,'#2f9dff',.34+.16*sin(t*1.1),.9));
  }
  for (const [x,y,r] of m.fires)
    near(x,y,r,() => flame(c,0,0,t+x,'#ff6a16',.036));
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
