// Moving water for the overview. The painting itself flows: streams and falls carry their own
// painted foam along the current, and the lakes break up the reflections that are already there.
// Only the surveyed boxes are drawn, so the rest of the screen costs nothing.
import { bounds } from './summits.js?v=26.0.0';
import { waters } from './waters.js?v=27.0.0';

const sizes = [[1671,941],[880,1892]];
// Size of the waves in painted pixels, and the far and near shores.
const scale = [[1,476,640],[1.75,1040,1240]];
const VERTEX = `#version 300 es
in vec2 corner;uniform vec4 box,view;out vec2 uv;
void main(){uv=mix(box.xy,box.zw,corner);vec2 p=view.xy+uv*view.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`;
const FRAGMENT = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 uv;out vec4 color;
uniform sampler2D art,map,noise;uniform vec2 size;uniform vec3 reach;uniform vec4 ship;uniform vec3 sky;
uniform float t,level,wind,frost,wake;
vec3 paint(vec2 p){return textureLod(art,p/size,level).rgb;}
vec3 kind(vec2 p){return textureLod(map,p/size*vec2(1.,.5),0.).rgb;}
float grain(vec2 p){return textureLod(noise,p/256.,0.).b;}
vec2 slope(vec2 p){return textureLod(noise,p/256.,0.).rg*2.-1.;}
// One phase of a current. Samples that would leave the water fall back to the still painting.
vec4 carried(vec2 p,vec2 d,float far,float u,vec3 still,float falls){
  vec2 q=p-d*far*(u-.35);vec3 m=kind(q);float wet=smoothstep(.15,.6,mix(m.g,m.b,falls));
  vec3 c=mix(still,paint(q),wet);float s=0.;
  // Foam is drawn out along the current, longest in the falls.
  float pull=(falls>.5?3.6:2.7)*reach.x;
  for(int i=-3;i<=3;i++)s+=grain((q+d*float(i)*pull)*1.7/reach.x);
  return vec4(c,s/7.);
}
void main(){
  vec2 p=uv*size;vec3 m=textureLod(map,uv*vec2(1.,.5),0.).rgb,g=textureLod(map,uv*vec2(1.,.5)+vec2(0.,.5),0.).rgb;
  float still=max(m.r,max(m.g,m.b));if(still<.01)discard;
  vec3 base=paint(p),c=base;
  if(m.r>=max(m.g,m.b)){
    // Rows of waves are flatter and closer together toward the far shore.
    float near=clamp((p.y-reach.y)/(reach.z-reach.y),0.,1.),s=reach.x*mix(.62,1.35,near),edge=smoothstep(.02,.55,g.b);
    vec2 q=vec2(p.x*.50,p.y*1.55)/s;float T=t*(.8+.6*wind);
    vec2 a=slope(q+T*vec2(2.1,1.5)),b=slope(q*2.05+T*vec2(-3.1,3.3)+31.),f=slope(q*3.7+T*vec2(6.3,-4.9)+77.);
    // Breezes darken one part of the lake while another stays a mirror.
    float breeze=mix(.38,1.,smoothstep(.30,.66,grain(vec2(p.x*.42+t*2.6,p.y*1.2-t*.8)/reach.x)));breeze=mix(breeze,1.15,wind);
    vec2 n=a*.6+b*.45+f*.2;
    // The passing boat leaves two diverging lines and a churned stretch between them.
    float trail=0.;
    if(wake>.0){vec2 e=(p-ship.xy)/ship.w;float back=-e.x*ship.z-.40,side=(e.y+.02)*3.6;
      if(back>0.&&back<3.2){float fade=(1.-back/3.2);fade*=fade*wake;float arm=abs(abs(side)-back*.36);
        trail=fade*(exp(-arm*arm*190.)+.45*exp(-side*side*22.)*(.5+.5*sin(back*26.-t*5.)));n.y+=trail*(1.3*f.x+.5);}}
    float power=(1.+1.4*wind)*(1.-.45*frost)*breeze;
    c=paint(p+vec2(n.x*2.4,n.y*3.1)*s*edge*power);
    vec3 stay=kind(p+vec2(n.x*2.4,n.y*3.1)*s*edge*power);c=mix(base,c,smoothstep(.4,.9,stay.r));
    // Faces of the waves turn toward or away from the light.
    float face=a.y*.45+b.y*.55+f.y*.35,light=dot(base,vec3(.3,.55,.15));
    c*=1.+face*.24*power*(.35+.65*edge);
    float spark=smoothstep(.34,.86,b.y*.75+f.y*.6+a.y*.35)*breeze*(1.-.45*wind);
    c+=sky*spark*(.035+.30*light)*(1.-.5*frost)*(.3+.7*edge)*(1.+.6*wind);
    c+=sky*trail*(.10+.30*light);
  }else{
    float falls=step(m.g,m.b);vec2 d=normalize(g.rg*2.-1.+1e-4);
    float far=(falls>.5?17.:15.)*reach.x,rate=(falls>.5?1.45:.95)*(1.-.35*frost)*(1.+.25*wind);
    float shift=grain(p*.55/reach.x)*.55,u=fract(t*rate+shift),v=fract(u+.5),w=abs(2.*u-1.);
    vec4 x=carried(p,d,far,u,base,falls),y=carried(p,d,far,v,base,falls);
    vec4 k=mix(x,y,w);float foam=clamp((k.a-.5)*(falls>.5?3.6:3.4),-.8,.8),light=dot(k.rgb,vec3(.3,.55,.15));
    c=mix(base,k.rgb,.92)*(1.+foam*.34)+sky*max(0.,foam)*light*.30;
  }
  float o=smoothstep(.08,.75,still);color=vec4(clamp(c,0.,1.)*o,o);
}`;

// Seamless noise: two slopes and a height, summed from three octaves of a wrapped lattice.
function grainTile() {
  const N = 256, h = new Float32Array(N*N), data = new Uint8Array(N*N*4);
  const rnd = (x,y,s) => { const v = Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453; return v - Math.floor(v); };
  for (const [cells,amp,s] of [[16,.55,1],[32,.3,2],[64,.15,3]])
    for (let y=0;y<N;y++) for (let x=0;x<N;x++) {
      const u = x*cells/N, v = y*cells/N, i = Math.floor(u), j = Math.floor(v);
      let a = u-i, b = v-j; a = a*a*a*(a*(a*6-15)+10); b = b*b*b*(b*(b*6-15)+10);
      const q = (k,l) => rnd((i+k)%cells,(j+l)%cells,s);
      h[y*N+x] += amp*((q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b);
    }
  const at = (x,y) => h[((y+N)%N)*N+(x+N)%N], byte = v => Math.max(0,Math.min(255,Math.round(v)));
  for (let y=0;y<N;y++) for (let x=0;x<N;x++) {
    const k = (y*N+x)*4;
    data[k] = byte(127.5+(at(x+1,y)-at(x-1,y))*1150);
    data[k+1] = byte(127.5+(at(x,y+1)-at(x,y-1))*1150);
    data[k+2] = byte((at(x,y)-.5)*255*1.9+127.5);
    data[k+3] = 255;
  }
  return { N, data };
}
const skies = { rain:[.72,.82,.88], snow:[.85,.92,1], storm:[.62,.74,.9] };
const hours = [[1,.95,.82],[1,.87,.72],[.92,.98,1],[1,.78,.5],[.74,.86,1]];

export function createWater(canvas) {
  const maps = [null,null], sheets = [null,null];
  let gl, program, at, noise, art, source = null, broken = false, active = false, first = true;
  function start() {
    gl = canvas.getContext('webgl2', { alpha:true, premultipliedAlpha:true, antialias:false, depth:false, stencil:false });
    if (!gl) { broken = true; return false; }
    program = gl.createProgram();
    for (const [type,text] of [[gl.VERTEX_SHADER,VERTEX],[gl.FRAGMENT_SHADER,FRAGMENT]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s,text); gl.compileShader(s); gl.attachShader(program,s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); broken = true; return false; }
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { broken = true; return false; }
    gl.useProgram(program);
    at = {};
    for (let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++) {
      const { name } = gl.getActiveUniform(program,i);
      at[name] = gl.getUniformLocation(program,name);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program,'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
    const tile = grainTile();
    noise = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,noise);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,tile.N,tile.N,0,gl.RGBA,gl.UNSIGNED_BYTE,tile.data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    art = source = null;
    maps.fill(null);
    return true;
  }
  function upload(unit, image, mips) {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
    for (const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  }
  // The survey is also kept on the processor, to know whether a finger touched water.
  function survey(tall) {
    if (sheets[tall]) return sheets[tall].ready ? sheets[tall] : null;
    const image = new Image(), sheet = sheets[tall] = { image, ready:false };
    image.src = '/return/summits/' + (tall ? 'vertical' : 'valley') + '-nuoc.webp?v=27.0.0';
    image.decode().then(() => {
      const w = 440, h = Math.round(w*sizes[tall][1]/sizes[tall][0]), c = document.createElement('canvas');
      c.width = w; c.height = h;
      const pen = c.getContext('2d',{willReadFrequently:true});
      pen.drawImage(image,0,0,image.naturalWidth,image.naturalHeight/2,0,0,w,h);
      Object.assign(sheet,{ w, h, pixels:pen.getImageData(0,0,w,h).data, ready:true });
    }).catch(() => setTimeout(() => (sheets[tall] = null),5000));
    return null;
  }
  function hide() {
    if (active) { canvas.style.visibility = 'hidden'; canvas.style.opacity = '0'; active = false; }
    return false;
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); broken = true; hide(); });
  canvas.addEventListener('webglcontextrestored', () => { broken = false; gl = null; });
  return {
    wet(x, y, tall) {
      const s = survey(+tall), box = bounds(tall);
      if (!s) return false;
      const X = Math.floor((x-box.x)/box.w*s.w), Y = Math.floor((y-box.y)/box.h*s.h), k = (Y*s.w+X)*4;
      return X >= 0 && Y >= 0 && X < s.w && Y < s.h && s.pixels[k]+s.pixels[k+1] > 120;
    },
    // Returns true when the painting is flowing, so the plain brush strokes can rest.
    frame(S, t, plate, ship) {
      if (S.scene || !S.grand || S.prefs.light || S.calm || broken || !plate) return hide();
      if (!gl && !start()) return hide();
      const tall = +S.mapTall, sheet = survey(tall), width = plate.naturalWidth || plate.width;
      if (!sheet || !width || plate.complete === false) return hide();
      maps[tall] ??= upload(1,sheet.image,false);
      const key = plate.currentSrc || plate.src || plate;
      if (source !== key) {
        gl.deleteTexture(art);
        art = upload(0,plate,true);
        // While one sky dissolves into the next, the water waits beneath it.
        if (active) {
          canvas.style.transition = 'none'; canvas.style.opacity = '0';
          void canvas.offsetWidth;
        }
        canvas.style.transition = first ? 'none' : 'opacity .4s .7s';
        source = key; first = false; active = false;
      }
      const ratio = Math.min(devicePixelRatio || 1, S.distantLite ? 1 : 2);
      const W = Math.round(innerWidth*ratio), H = Math.round(innerHeight*ratio);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      if (!active) { canvas.style.visibility = 'visible'; canvas.style.opacity = '1'; active = true; }
      const box = bounds(S.mapTall), kx = S.kx ?? S.k, [w,h] = sizes[tall];
      const view = [(S.x+kx*box.x)/innerWidth,(S.y+S.k*box.y)/innerHeight,kx*box.w/innerWidth,S.k*box.h/innerHeight];
      gl.viewport(0,0,W,H);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,art);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,maps[tall]);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,noise);
      gl.uniform1i(at.art,0); gl.uniform1i(at.map,1); gl.uniform1i(at.noise,2);
      gl.uniform4fv(at.view,view);
      gl.uniform2f(at.size,w,h);
      gl.uniform3fv(at.reach,scale[tall]);
      const climate = S.climate;
      gl.uniform1f(at.t,t%3600);
      gl.uniform1f(at.level,Math.max(0,Math.log2(width/(kx*box.w*ratio))));
      gl.uniform1f(at.wind,climate===5 ? 1 : climate===1 ? .35 : 0);
      gl.uniform1f(at.frost,climate===3 ? 1 : 0);
      gl.uniform3fv(at.sky,skies[{1:'rain',3:'snow',5:'storm'}[climate]] || hours[S.hour] || hours[2]);
      gl.uniform1f(at.wake,ship ? ship.speed : 0);
      gl.uniform4f(at.ship,ship?.x || 0,ship?.y || 0,ship?.way || 1,ship?.w || 1);
      for (const b of waters[tall].boxes) {
        const x0 = view[0]+b[0]*view[2], x1 = view[0]+b[2]*view[2], y0 = view[1]+b[1]*view[3], y1 = view[1]+b[3]*view[3];
        if (x1 < 0 || x0 > 1 || y1 < 0 || y0 > 1) continue;
        gl.uniform4fv(at.box,b);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
      return true;
    },
  };
}
