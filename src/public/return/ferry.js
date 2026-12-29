// The pleasure boat of the eastern lake. It keeps to open water, shrinks with distance, and passes
// behind the hall, the pines and the reeds. It only turns round where nobody can see it.
import { bounds } from './summits.js?v=26.0.0';
import { waters } from './waters.js?v=27.0.0';
import { texture, mist } from './spirit.js?v=16.0.0';

const sizes = [[1672,941],[856,1838]];
// Waterline of the hull on the painting, and the length of the boat there.
const routes = [
  { path:[[1129,650,56],[1160,639,60],[1200,627,62],[1250,617,62],[1305,612,60],[1360,609,58],[1410,612,58],[1455,618,60],[1505,626,62]], lap:58, rest:6 },
  { path:[[450,1262,62],[500,1291,66],[550,1306,67],[600,1311,67],[655,1312,66],[715,1306,64],[780,1303,64],[840,1305,65],[912,1309,66]], lap:54, rest:6 },
];
const ease = u => u*u*(3-2*u);
export function sail(S, t) {
  if (S.scene || !S.grand || S.prefs.ferry === false) return null;
  const { path, lap, rest } = routes[+S.mapTall], half = lap+rest;
  const time = S.calm ? lap*.42 : t+lap*.30, turn = Math.floor(time/half), u = (time-turn*half)/lap;
  const way = turn%2 ? -1 : 1, right = path[path.length-1][0] > path[0][0] ? 1 : -1;
  const v = u >= 1 ? 1 : u*.82+.18*ease(u), z = (way > 0 ? v : 1-v)*(path.length-1);
  const i = Math.min(path.length-2,Math.floor(z)), f = z-i, p = k => path[Math.max(0,Math.min(path.length-1,k))];
  // A smooth curve through the marks, so the boat never changes course at a corner.
  const [x,y,w] = [0,1,2].map(n => {
    const [a,b,c,d] = [p(i-1)[n],p(i)[n],p(i+1)[n],p(i+2)[n]];
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
  });
  return { x, y, w, way:way*right, speed:S.calm || u >= 1 ? 0 : Math.min(1,u*8,(1-u)*8), hidden:u >= 1 };
}
// The painted barge takes on the light of the hour.
const washes = { 1:['#ffc79a',.10], 2:['#cfe4ee',.05], 3:['#ff9a4d',.08], 4:['#142a55',.12] };
const weather = { 1:['#4c626b',.18], 3:['#c9dbea',.10], 5:['#16283a',.32] };
let deck;
export function ferry(c, S, t, boat) {
  S.vessel = null;
  const ship = texture('barge');
  if (!boat || boat.hidden || !ship) return;
  const tall = +S.mapTall, box = bounds(S.mapTall), [pw,ph] = sizes[tall];
  const ux = box.w/pw, uy = box.h/ph, w = boat.w, h = w*ship.naturalHeight/ship.naturalWidth;
  const X = box.x+boat.x*ux, Y = box.y+boat.y*uy, kx = S.kx ?? S.k;
  const sx = S.x+kx*X, sy = S.y+S.k*Y, reach = w*ux*kx;
  if (sx < -reach || sx > innerWidth+reach || sy < -reach || sy > innerHeight+reach) return;
  // Draw on a small sheet first: light, reflection and the foreground only touch the boat.
  const zoom = Math.min(6,(c.canvas.width/innerWidth)*S.k*uy), W = Math.ceil(w*1.12*zoom), H = Math.ceil(h*2.0*zoom);
  deck ??= document.createElement('canvas');
  if (deck.width < W || deck.height < H) { deck.width = Math.max(deck.width,W); deck.height = Math.max(deck.height,H); }
  const d = deck.getContext('2d');
  d.setTransform(1,0,0,1,0,0);
  d.globalCompositeOperation = 'source-over'; d.globalAlpha = 1;
  d.clearRect(0,0,deck.width,deck.height);
  d.imageSmoothingEnabled = true; d.imageSmoothingQuality = 'high';
  const left = boat.x-w*.56, top = boat.y-h*1.12, bob = S.calm ? 0 : Math.sin(t*1.1)*.012;
  const place = () => { d.setTransform(zoom,0,0,zoom,-left*zoom,-top*zoom); d.translate(boat.x,boat.y); };
  const iw = ship.naturalWidth, ih = ship.naturalHeight, rough = S.climate===5 ? 2.2 : S.climate===1 ? 1.5 : 1;
  // The hull sits a little below the waterline. Its reflection breaks up away from the boat.
  const sunk = .05*h, rows = 16, depth = .78;
  for (let i=0;i<rows;i++) {
    const a = i/rows, b = (i+1)/rows;
    place();
    d.scale(boat.way,1);
    d.globalAlpha = .68*(1-a)**1.25;
    const sway = S.calm ? 0 : rough*w*.012*(.25+a)*Math.sin(t*2.3+i*1.25)+rough*w*.006*Math.sin(t*3.7-i*2.1);
    d.translate(sway,0);
    d.scale(1,-1);
    d.drawImage(ship,0,ih*(.95-b*.95),iw,ih*.95/rows,-w/2,-b*h*depth,w,h*depth/rows+.12);
  }
  place();
  d.globalAlpha = .5;
  d.fillStyle = '#04161b';
  d.beginPath(); d.ellipse(0,.2,w*.42,h*.055,0,0,Math.PI*2); d.fill();
  d.globalAlpha = 1;
  d.save();
  d.beginPath(); d.rect(-w,-h*3,w*2,h*3); d.clip();
  d.scale(boat.way,1);
  d.rotate(bob);
  const y = -h+sunk+(S.calm ? 0 : Math.sin(t*1.7)*.012*h);
  d.drawImage(ship,-w/2,y,w,h);
  // A second, darker pass keeps the carving crisp at this small size.
  d.globalCompositeOperation = 'multiply'; d.globalAlpha = S.hour===4 ? .10 : S.climate===5 ? .15 : .42;
  d.drawImage(ship,-w/2,y,w,h);
  d.restore();
  d.resetTransform();
  d.globalCompositeOperation = 'source-atop';
  const [tone,strength] = weather[S.climate] || washes[S.hour] || washes[2];
  d.fillStyle = tone; d.globalAlpha = strength;
  d.fillRect(0,0,deck.width,deck.height);
  d.globalCompositeOperation = 'source-over';
  const dim = S.hour===4 || S.climate===11 ? 1 : S.hour===3 || weather[S.climate] ? .6 : .10;
  d.save();
  place();
  d.globalCompositeOperation = 'lighter';
  for (const [x,y,r] of [[-.107,-.54,.055],[.188,-.54,.055],[.04,-.47,.10]])
    mist(d,x*w*boat.way,y*h,r*w,'#ff9d38',dim*(.80+.08*Math.sin(t*3+x*40)),1);
  mist(d,.04*w*boat.way,h*.20,.20*w,'#ff9a3a',dim*.34,.30);
  d.restore();
  // Whatever stands in front of the lake stands in front of the boat, to the pixel.
  const cover = texture('/return/summits/'+(tall ? 'vertical' : 'valley')+'-che.webp?v=27.0.0');
  if (cover) {
    const [x0,y0,x1,y1] = waters[tall].front;
    d.setTransform(zoom,0,0,zoom,-left*zoom,-top*zoom);
    d.globalAlpha = 1;
    d.globalCompositeOperation = 'destination-out';
    d.drawImage(cover,x0*pw,y0*ph,(x1-x0)*pw,(y1-y0)*ph);
  } else return;
  c.save();
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.drawImage(deck,0,0,W,H,box.x+left*ux,box.y+top*uy,W/zoom*ux,H/zoom*uy);
  c.restore();
  S.vessel = { x:X, y:Y-h*uy*.45, w:w*ux, h:h*uy };
}
