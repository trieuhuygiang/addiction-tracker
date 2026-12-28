// The same 1672 x 941 coordinates as the room actions. Props are anchored at their feet.
import { dot, mist, texture } from './spirit.js?v=16.0.0';
import { pillars } from './craft.js?v=20.0.0';

const { sin, cos, PI, abs, min, max } = Math;
const tau = 2 * PI;
const seed = i => abs(sin(i * 441.93 + 2.9) * 31873.8) % 1;
const gold = '#ffcf71', jade = '#79ffe0', ice = '#b8f8ff';
const pair = (key, x, y, height) => [[key, x, y, height], [key, 1672-x, y, height, -1]];
// Object, centre x, floor y, height, direction. Never move a built-in control.
const set = {
  1: pair('lion', 218, 797, 278),
  2: pair('brazier', 278, 791, 202),
  3: [['lantern', 273, 660, 203]],
  4: [['apothecary', 1475, 860, 248]],
  5: [['books', 299, 819, 151]],
  6: [['tiger', 302, 647, 301], ['guardian', 1367, 647, 318]],
  7: [['orchid', 1463, 918, 215]],
  8: [['swords', 1520, 697, 384]],
  9: [['pine', 1521, 876, 239]],
  10: [['telescope', 1468, 814, 357, -1]],
  11: [['scroll', 313, 901, 251]],
  12: [],
  13: [['quartz', 1564, 948, 279], ['quartz', 122, 934, 158, -1]],
  14: pair('obelisk', 167, 675, 284),
  15: pair('spire', 265, 725, 368),
  16: [['maple', 164, 690, 221]],
  17: pair('dragon', 170, 788, 310),
  18: pair('urn', 300, 664, 234),
  19: [['vase', 175, 816, 457]],
  20: pair('lotus-lamp', 230, 888, 253),
  21: pair('crane', 239, 850, 260),
  22: pair('imperial', 147, 757, 466),
};
const path = name => '/return/interiors/' + name + '.webp?v=20.0.0';
export function warmRoom(id) {
  for (const [name] of set[id] || []) texture(path(name));
  if (id === 4) texture(path('jade-pair'));
  if (id === 12) texture(path('silk'));
  if (id === 22) texture(path('lotus'));
}

function place(c, key, x, y, h, dir = 1) {
  const img = texture(path(key));
  if (!img) return;
  const w = h * img.naturalWidth / img.naturalHeight;
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  mist(c, 0, -1, w*.68, '#180e0a', .73, .16);
  mist(c, 0, -h*.024, w*.39, '#100f0c', .85, .12);
  c.drawImage(img, -w/2, -h, w, h);
  c.restore();
}

// A thin plume widens with height. Adjacent particles share the same air current.
function incense(c, t, x, y, height, tint, n) {
  for (let i=0;i<n;i++) {
    const u = (i/n + t*.155)%1;
    const drift = sin(t*1.13-u*5) + .56*cos(t*.83-u*12);
    mist(c, x + u*height*.14*drift, y-u*height, 4+u*height*.13,
      tint, .19*(1-u)**1.6, 1.7);
  }
}

function sparkle(c, x, y, size, color, brightness) {
  if (brightness < .02) return;
  mist(c,x,y,size*4,color,brightness*.44,1);
  c.globalAlpha = brightness;
  dot(c,x,y,size,color,.22);
  dot(c,x,y,size*.2,'#fffbea',6);
  c.globalAlpha = 1;
}

function cascade(c,t,x,y,dx,height,width,n) {
  c.save();
  c.globalCompositeOperation = 'screen';
  c.lineCap = 'round';
  c.strokeStyle = '#caf6ff';
  for (let i=0;i<n;i++) {
    const u = (seed(i+30)+t*(.44+.27*seed(i)))%1;
    const a = u*u, b = max(0,u-.068)**2;
    const offset = width*(seed(i+7)-.5);
    c.globalAlpha = .46*sin(PI*u);
    c.lineWidth = 1+width*.12*seed(i+14);
    c.beginPath();
    c.moveTo(x+dx*b+offset,y+height*b);
    c.lineTo(x+dx*a+offset,y+height*a);
    c.stroke();
  }
  mist(c,x+dx,y+height,width*1.8,'#cdf6ff',.28+.085*sin(4*t),.48);
  c.restore();
}

function reflections(c,t,x,y,w,h,color,n) {
  for (let i=0;i<n;i++) {
    const u = (seed(i+14)+t*.085)%1;
    c.globalAlpha = .62*sin(PI*u)*(.5+.5*sin(i+t*2.6))**2;
    dot(c,x+w*u,y+seed(i)*h+sin(t+i)*2,2+11*seed(i+9),color,.105);
  }
  c.globalAlpha = 1;
}

function glidingLeaves(c,t,x,y,distance,height,color,n) {
  for (let i=0;i<n;i++) {
    const u = (seed(i+34)+t*(.063+.052*seed(i)))%1;
    c.save();
    c.translate(x+distance*(u*.55+seed(i)*.45)+38*sin(9*u+i),y+height*u+15*sin(i+u*15));
    c.rotate(i+u*5+sin(t+i));
    c.globalAlpha = sin(PI*u)**.6;
    dot(c,0,0,3+seed(i)*5,color,.1+.44*abs(sin(i+t*2)));
    c.restore();
  }
}

function butterfly(c,t,x,y,color) {
  c.save();
  c.translate(x+68*cos(t*.89)+12*sin(t*3),y+39*sin(t*1.29)+5*cos(t*5));
  c.rotate(.45*cos(t*.89));
  const spread = 2+6*abs(sin(t*10));
  for (let wing=0;wing<2;wing++) {
    c.scale(-1,1);
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(spread*.85,-4,spread*.75,8,.56,0,tau);
    c.ellipse(spread*.72,3,spread*.67,5,-.43,0,tau);
    c.fill();
    dot(c,spread*1.22,-7,1.5,'#fffeeb');
  }
  dot(c,0,0,1,'#452219',5);
  c.restore();
}

function silk(c,t,x,y,height) {
  const img = texture(path('silk'));
  if (!img) return;
  c.save();
  c.translate(x,y);
  c.rotate(.052*sin(t*1.37+x)+.024*cos(t*2.2));
  const w = height*img.naturalWidth/img.naturalHeight;
  c.drawImage(img,-w/2,0,w,height);
  mist(c,0,height*.35,w*.93,'#ff8c27',.31+.08*sin(t*4+x),1);
  c.restore();
}

// The motes travel along a quadratic curve, brightening only near the crest.
function current(c,t,from,via,to,color,n) {
  for (let i=0;i<n;i++) {
    const u = (t*.26+i/n)%1, v=1-u;
    const x = v*v*from[0]+2*v*u*via[0]+u*u*to[0];
    const y = v*v*from[1]+2*v*u*via[1]+u*u*to[1];
    const a = sin(PI*u)*(.58+.39*sin(i+t*3));
    mist(c,x,y,11,color,.53*a,1);
    c.globalAlpha = a;
    dot(c,x,y,1.9,color,1.3);
  }
  c.globalAlpha = 1;
}

export function interiors(c,S,t,{flame,ripple}) {
  const id = S.scene;
  if (!set[id]) return;
  c.save();
  const n = S.prefs.light ? 7 : 19;
  const pulse = S.fx ? sin(PI*S.u) : 0;
  if (id===16 && S.narrow) place(c,'maple',675,650,123);
  else for (const args of set[id]) place(c,...args);

  switch (id) {
    case 1: // Sơn Môn
      silk(c,t,1199,23,248);
      if (S.climate !== 3) glidingLeaves(c,t,434,140,810,647,'#ffc6c8',n);
      for (const x of [218,1454]) sparkle(c,x,626,11,gold,.43+.31*sin(t*1.3)+.22*pulse);
      break;
    case 2: // Tông Chủ Đại Điện
      for (const x of [278,1394]) {
        flame(c,x,646,t+x,'#ff9922',.68);
        incense(c,t+x,x,612,220,'#ffe1b6',n);
      }
      break;
    case 3: { // Tu Luyện Phong
      const breath = .5-.5*cos(t*.91);
      mist(c,552,558,130+100*breath,'#ffebaf',.13+.27*breath,.137);
      for (let i=0;i<n;i++) {
        const a = t*.42+tau*i/n, u = (seed(i)+.11*t)%1;
        dot(c,552+(155-100*u)*cos(a),558+18*sin(a)-119*u,1.7*sin(PI*u),gold,1.7);
      }
      cascade(c,t,1265,567,1,89,21,n);
      cascade(c,t,1156,619,-4,61,18,n);
      break;
    }
    case 4: // Luyện Đan Các
      jadeDrops(c,t,S);
      current(c,t,[456,303],[626,182],[733,404],jade,n);
      for(let i=0;i<3;i++) sparkle(c,1385+i*78,743,12,['#85efbb',gold,ice][i],(.5+.5*sin(t*2+i*2))**3);
      break;
    case 5: // Tàng Kinh Các
      for (let i=0;i<n;i++) {
        const u = (seed(i)+t*.103)%1;
        const x = 824+(i%2?1:-1)*(13+seed(i+11)*206)*(1-.38*u);
        sparkle(c,x+sin(t+i)*13,723-u*206,5+seed(i)*5,gold,.79*sin(PI*u)**2);
      }
      break;
    case 6: // Linh Thú Sơn
      cascade(c,t,478,507,1,112,31,n);
      cascade(c,t,1144,502,-8,119,29,n);
      for (const x of [302,1367]) {
        mist(c,x,467,88,jade,.14+.12*sin(t*1.7)+.45*pulse,1);
        current(c,t,[x,563],[836+(x-836)*.66,362],[841,670],jade,n);
      }
      break;
    case 7: // Linh Dược Viên
      butterfly(c,t,1137,535,'#caffdf');
      butterfly(c,t+21,1330,647,'#ffb45e');
      if (!S.prefs.light) butterfly(c,t*.84+5,618,587,'#c3b5ff');
      break;
    case 8: // Luyện Khí Các
      for (let i=0;i<n;i++) {
        const u = (seed(i)+t*(.24+seed(i+1)*.21))%1;
        const x = 188+u*(298*seed(i+15)-64)+19*sin(u*6+i);
        dot(c,x,398-u*(93+212*seed(i+12)),2.3*sin(u*PI),i%2?gold:'#ff8521',1.8);
      }
      sparkle(c,1520,377+160*((t*.39)%1),14,gold,sin(PI*((t*.39)%1))**4);
      break;
    case 9: // Ngộ Đạo Nhai
      incense(c,t,378,622,113,'#f9f8e4',n);
      if (S.climate !== 3) glidingLeaves(c,t,1472,189,-885,577,'#bfd27b',n);
      cascade(c,t,1122,427,-26,121,49,n);
      break;
    case 10: // Thiên Cơ Các
      if (S.hour === 4 && ![1,3,5,8].includes(S.climate)) for (let j=0;j<3;j++) {
        const u=(t*.26+j*.33)%1;
        c.globalAlpha = sin(PI*u)**5;
        const x=1490-j*176-344*u, y=60+170*u;
        const g=c.createLinearGradient(x,y,x+124,y-61);
        g.addColorStop(0,'#f9fcff'); g.addColorStop(1,'#7dbfff00');
        c.strokeStyle=g; c.lineWidth=2;
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+124,y-61); c.stroke();
        dot(c,x,y,2.4,ice);
      }
      c.globalAlpha = 1;
      reflections(c,t,278,602,784,102,'#ffdb98',n);
      break;
    case 11: // Vân Du Lang
      if (S.climate !== 3) glidingLeaves(c,t,192,82,936,772,'#ffa89e',n);
      current(c,t,[237,606],[414,371],[590,444],gold,n);
      break;
    case 12: // Trường Minh Điện
      silk(c,t,796,0,241);
      for(let i=0;i<5;i++){
        const u=(t*.028+seed(i))%1;
        const x=823+713*u,y=592+seed(i+2)*193+sin(t+i)*3;
        c.globalAlpha=sin(PI*u);
        mist(c,x,y+13,25,'#ff8616',.52,1.7);
        dot(c,x,y,7,'#ffac38',.45);
        flame(c,x,y-5,t+i,'#ffc354',.12);
      }
      c.globalAlpha=1;
      reflections(c,t,951,520,619,286,gold,n);
      break;
    case 13: // Lưu Ly Động
      cascade(c,t,1438,216,2,243,84,n);
      reflections(c,t,996,520,522,201,ice,n);
      for(let i=0;i<5;i++)sparkle(c,1450+i*49,853-122*sin(i*.74),19,ice,(.5+.5*sin(t*1.89+i*2))**4);
      break;
    case 14: // Hộ Sơn Đại Trận
      cascade(c,t,1547,214,-30,186,64,n);
      reflections(c,t,408,456,199,50,gold,n);
      for(let i=0;i<pillars.length;i++){
        const [x,y]=pillars[i];
        const p=(.5+.5*cos(i*tau/pillars.length-t*1.56))**6;
        mist(c,x,y,49,jade,.52*p+.21*pulse,.98);
        sparkle(c,x,y,12,jade,p);
      }
      break;
    case 15: // Độ Kiếp Đài
      if (!S.prefs.quiet && S.fx!=='storm') {
        const charge = (.5+.5*sin(t*1.42))**4;
        mist(c,812,190,279,'#b8a1ff',.26*charge,.51);
        for(const x of [265,1407]) {
          mist(c,x,434,98,'#aa79ff',.23+.3*charge,1.25);
          current(c,t,[x,440],[(x+814)/2,160],[814,191],'#dfbdff',n);
        }
      }
      break;
    case 16: { // Động Phủ
      const x=S.narrow?835:803;
      incense(c,t,x,S.narrow?663:690,91,'#fffcf4',n);
      if (!S.prefs.door && S.climate !== 3) glidingLeaves(c,t,S.narrow?681:269,96,S.narrow?300:602,414,'#ee7946',n);
      break;
    }
    case 17: // Vạn Tiên Đài
      if (S.climate !== 3) glidingLeaves(c,t,30,175,817,649,'#ffd0db',n);
      if (S.climate !== 3) glidingLeaves(c,t+8,1640,71,-710,688,'#ffacbb',n);
      if(!S.fx) for (const x of [170,1502]) current(c,t,[x,569],[836,0],[836,494],gold,n);
      break;
    case 18: // Nội Điện
      for(const x of [300,1372]) incense(c,t+x,x,472,257,'#ffe8ca',n);
      current(c,t,[622,710],[867,514],[1071,618],gold,n);
      break;
    case 19: // Hiên nhà
      if (S.climate !== 3) glidingLeaves(c,t,215,207,681,414,'#ff8149',n);
      incense(c,t,1280,744,104,'#ffefd5',n);
      reflections(c,t,383,506,731,76,'#ffedb8',n);
      break;
    case 20: // Cầu Ngọc
      for(const x of [230,1442]) mist(c,x,684,104,gold,.34+.15*sin(t*2+x),.86);
      reflections(c,t,44,519,525,115,ice,n);
      reflections(c,t,1192,519,442,105,ice,n);
      break;
    case 21: // Vọng Sơn
      cascade(c,t,225,304,18,161,53,n);
      reflections(c,t,391,471,381,115,'#ffedbd',n);
      if (S.climate !== 3) glidingLeaves(c,t,1333,119,-588,477,'#ffd17e',n);
      break;
    case 22: // Cửu Trùng Thiên
      for(let i=0;i<5;i++) {
        const a=t*.14+i*tau/5;
        const img=texture(path('lotus'));
        const x=969+cos(a)*404,y=643+sin(a)*67+3*sin(t*2+i);
        const w=47+14*sin(a);
        if(img) c.drawImage(img,x-w/2,y-w*.67,w,w*.68);
        ripple(c,x,y,w*.64,.37);
      }
      break;
  }
  c.restore();
}

// The pivots lie on the bronze handles. Convert from the 2048px painting to room units.
function jadeDrops(c, t, S) {
  const pair = texture(path('jade-pair'));
  if (!pair) return;
  const seconds = S.fx === 'fire' ? S.u * 6 : 0;
  const kick = .57 * sin(11 * seconds) * Math.exp(-1.45 * seconds);
  c.save();
  c.scale(1672 / 2048, 941 / 1152);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 354 : 779, side < 0 ? 688 : 687);
    if (!S.calm && !S.prefs.quiet) c.rotate(.038 * sin(2.3*t + side) - side * kick);
    c.drawImage(pair, side < 0 ? 0 : 48, 0, 48, 112, -24, 0, 48, 112);
    c.restore();
  }
  c.restore();
}
