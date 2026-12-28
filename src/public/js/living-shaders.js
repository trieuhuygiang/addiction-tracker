// Shaders of the living clock faces.
// One rule holds everywhere: a painted picture is never displaced, smeared or washed with moving noise.
// It stands still and sharp. Whatever moves is an object of its own (living-world.js): a flame, a drop,
// a cloud, a petal, a lantern on its cord. Lamps and fires light the painting around them.
export const VIEW = 1.12;
const head = `#version 300 es
precision highp float;precision highp int;
const float PI=3.14159265;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float edge(vec2 p){vec2 q=smoothstep(1.115,1.0,abs(p));return q.x*q.y;}
`;
export const quadVertex = `#version 300 es
uniform vec4 box;out vec2 at;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;at=q*box.zw+box.xy;gl_Position=vec4(at/1.12,0,1);}`;

// Dark polished glass under the digits. It does not move; it only picks up the light of the fire below.
export const glassFragment = head + `
in vec2 at;out vec4 color;uniform vec3 dial,mid,glow;uniform float light;
void main(){vec2 q=(at-dial.xy)/dial.z;float r=length(q),d=smoothstep(1.02,.985,r);
 vec3 c=mix(vec3(.016,.026,.055),vec3(.004,.007,.018),smoothstep(-.1,1.,r))+mid*.045*smoothstep(.62,1.,r);
 c+=glow*light*(.20*smoothstep(-.30,-1.05,q.y)*smoothstep(.2,1.,r)+.16*pow(smoothstep(.70,1.,r),3.));
 float shine=smoothstep(.93,.90,r)*smoothstep(.0,.03,length(q-vec2(.10,-.16))-.90);c+=vec3(.55,.68,.85)*shine*.055;
 color=vec4(c*d,d);}`;

// A picture with mipmaps is always read at a level that the page works out (uniform \`level\`).
// Inside a branch the graphics card cannot work it out itself: Apple's then picks the smallest
// level along the edge of the branch, which draws brown dotted outlines over the painting.
// The painting, or the carved rim of a ring. map: right half, blue = where fire is painted.
export const plateFragment = head + `
in vec2 at;out vec4 color;uniform sampler2D tex,map,bits;uniform vec3 dial;
uniform float span,level,scale,gleam,hearth,flash,alive,beat,ember,clock;uniform vec3 fire;uniform int count,lamps;
uniform vec4 zone[12],cell[12],pin[12],lamp[8];uniform vec3 tint[8];uniform vec3 pose[12];
vec2 grey(vec2 u){vec4 t=textureLod(tex,u,level+.5);return vec2(dot(t.rgb,vec3(.35,.5,.15))/max(t.a,.05),t.a);}
bool within(vec2 u,vec4 z){return u.x>z.x&&u.y>z.y&&u.x<z.x+z.z&&u.y<z.y+z.w;}
void main(){
 vec2 u=vec2(at.x,-at.y)/span*.5+.5;vec2 b=step(vec2(0),u)*step(u,vec2(1));vec4 c=textureLod(tex,u,level)*b.x*b.y;
 // Pieces that hang loose were cut out. Behind each of them there is painting too.
 for(int i=0;i<count;i++)if(within(u,zone[i]+vec4(.002,.002,-.004,-.004)))c=textureLod(bits,cell[i].xy+(u-zone[i].xy)*scale,level);
 // Every piece is one rigid thing: pose = angle, or width of a wingbeat, or drift.
 for(int i=0;i<count;i++){vec4 z=zone[i];vec2 h=pin[i].xy,d=u-h;vec3 m=pose[i];
  d-=m.yz;float g=m.x;if(pin[i].w>1.&&pin[i].w<3.){d.x/=max(.12,g);g=0.;}
  float s=sin(g),k=cos(g);d=mat2(k,s,-s,k)*d;vec2 v=h+d;
  if(within(v,z)){vec4 p=textureLod(bits,cell[i].zw+(v-z.xy)*scale,level);c=p+c*(1.-p.a);}}
 float r=length(at-dial.xy),hi=max(c.r,max(c.g,c.b));
 // The dark disc of the painting gives way to the glass of the dial.
 c*=1.-smoothstep(dial.z*.99,dial.z*.93,r)*(1.-smoothstep(.07,.17,hi));
 // Painted fire steps back where real fire burns.
 if(hearth>0.)c.rgb*=1.-hearth*.86*smoothstep(.25,.75,textureLod(map,vec2(.5+clamp(u.x,.004,.996)*.5,u.y),0.).b*1.5);
 // Light of lamps and fires on everything near them.
 vec3 lit=vec3(0);
 if(alive>0.){ // The carving is read from the picture, so light from below and above falls on its real edges.
  float s=2.2/float(textureSize(tex,0).x);vec2 g0=grey(u-vec2(s,0.)),g1=grey(u+vec2(s,0.)),g2=grey(u+vec2(0.,s)),g3=grey(u-vec2(0.,s));
  vec2 n=vec2(g0.x-g1.x,g2.x-g3.x)*1.9*smoothstep(.90,1.,min(min(g0.y,g1.y),min(g2.y,g3.y)));
  float low=smoothstep(.05,-.95,at.y)*c.a;vec2 up=normalize(vec2(1.15*sin(clock*.37),1.35)-at),dn=normalize(vec2(.10*sin(clock*5.1),-1.25)-at);
  float hiL=dot(n,up),loL=dot(n,dn);
  c.rgb+=c.a*(fire*(max(0.,loL)*(1.25+.9*ember)*low+.10*low*low*ember*hi));
  c.rgb+=c.rgb*min(.45,max(0.,hiL)*.9)*(1.-low*.6);}
for(int i=0;i<lamps;i++){vec2 d=(at-lamp[i].xy)/lamp[i].z;lit+=tint[i]*lamp[i].w/(1.+dot(d,d)*2.2);}
 c.rgb*=1.+lit+flash;
 // Now and then one clean reflection crosses the gold.
 float gilt=smoothstep(.10,.34,c.r-c.b)*smoothstep(.0,.18,c.g-c.b)*smoothstep(.25,.6,hi);
 float s=dot(at,vec2(.86,-.5))-gleam;c.rgb+=vec3(1.,.93,.74)*c.a*gilt*(exp(-s*s*90.)*.34+exp(-s*s*1400.)*.22);
 if(alive>0.){ // Jewels, molten veins and painted fire shine by themselves; their light spills past the outline.
  vec2 w=clamp(u,.004,.996);float e=textureLod(map,vec2(.5+w.x*.5,w.y),0.).g*b.x*b.y;vec3 g=textureLod(map,vec2(w.x*.5,w.y),0.).rgb*smoothstep(1.11,.88,max(abs(at.x),abs(at.y)));
  g*=smoothstep(dial.z*.97,dial.z*1.10,r);c.rgb*=1.+e*(.10+.42*beat);vec3 k=g*(.40+.55*beat)*alive;c=vec4(c.rgb+k*(1.-.45*min(vec3(1.),c.rgb)),max(c.a,max(k.r,max(k.g,k.b))));}
 color=vec4(min(c.rgb,vec3(c.a)),c.a);}`;

// Needles of ice round a rim. They stand still; only light glints on them (as sprites).
export const iceFragment = head + `
in vec2 at;out vec4 color;uniform float R;uniform vec3 deep,mid,hot;
void main(){float r=length(at),a=atan(at.y,at.x),x=r-R-.075;vec3 c=vec3(0);float k=0.,inside=smoothstep(-.085,-.02,x);
 for(int i=2;i>=0;i--){float s=float(i),N=34.+s*19.,u=(a/6.2831853+.5)*N+s*.37+(h1(s+3.)-.5),id=mod(floor(u),N),f=fract(u)-.5;
  float hh=h1(id+s*47.),L=(.10+.25*pow(hh,1.6))*(1.+.1*s),lean=(h1(id*1.3+s)-.5)*.7,y=x/L;
  float wid=(.44-.10*h1(id*2.1))*(y<.62?1.:max(0.,(1.-y)/.38)),dx=f-lean*y*.35,rib=dx-.05*sin(id*9.);
  float q=smoothstep(wid,wid-.10,abs(dx))*step(y,1.)*inside,facet=rib<0.?1.:.38;
  vec3 e=mix(mix(deep,mid,.35+.65*y),hot,facet*.62)+vec3(1)*smoothstep(.055,.0,abs(rib))*.42;e*=.62+.38*y+.15*facet;
  c=mix(c,e,q*(.93-.18*s));k=mix(k,.95,q*(.95-.2*s));}
 c+=mid*exp(-max(0.,x)*8.)*.22*inside;k=max(k,exp(-max(0.,x)*8.)*.14*inside);
 float e=edge(at)*smoothstep(-.10,-.04,x);color=vec4(min(c,vec3(1)),max(k,max(c.r,max(c.g,c.b))*.9))*e;color.rgb=min(color.rgb,vec3(color.a));}`;

// Everything that moves. The page decides where each thing is; this only paints it.
//   0 flame  1 smoke  2 cloud  3 soft light  4 falling water  5 drop  6 petal  7 leaf  8 maple leaf
//   9 feather  10 snow  11 bubble  12 glint  13 spark  14 lightning  15 streak of wind
//   16 hearth fire  17 radiance behind the kiln  18 low haze
export const spriteVertex = `#version 300 es
in vec4 a0,a1;in vec4 c0,c1;uniform float px;out vec2 e,at;flat out vec4 k;flat out float lod;out vec3 mid,hot;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;e=q;k=a1;mid=c0.rgb;hot=c1.rgb;
 float s=sin(a1.x),c=cos(a1.x);at=a0.xy+mat2(c,s,-s,c)*(q*a0.zw);
 float kind=floor(a1.w+.01),cell=kind<.5?96.:kind<1.5?128.:kind<2.5?112.:kind>5.5&&kind<8.5?48.:kind>15.5&&kind<16.5?432.:1.;
 lod=max(0.,log2(cell/max(1.,max(abs(a0.z),abs(a0.w))*px)));gl_Position=vec4(at/1.12,0,1);}`;
export const spriteFragment = head + `
in vec2 e,at;flat in vec4 k;flat in float lod;in vec3 mid,hot;out vec4 color;
uniform sampler2D fire,smoke,cloud,leaves,map,hearth;uniform vec3 dial;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ray(float a,float n,float s){a=(a/6.2831853+.5)*n;float i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(h2(vec2(mod(i,n),s)),h2(vec2(mod(i+1.,n),s)),f);}
vec2 film(sampler2D t,float f,vec2 uv,vec2 grid,float shift){ // two neighbouring frames of a film
 uv=clamp(uv,.012,.988);float i=mod(floor(f),64.),j=mod(i+1.,64.);vec2 A=vec2(mod(i,8.),floor(i/8.)),B=vec2(mod(j,8.),floor(j/8.));
 vec2 o=vec2(shift,0.);return vec2(mix(textureLod(t,(A+o+uv)/grid,lod).r,textureLod(t,(B+o+uv)/grid,lod).r,fract(f)),0.);}
vec4 over(vec3 c,float a){return vec4(c*a,a);}
vec4 screen(vec3 c){c=min(c,vec3(1));return vec4(c,max(c.r,max(c.g,c.b)));}
void main(){
 float kind=floor(k.w+.01),part=fract(k.w+.01),f=k.y,A=k.z,d=length(e);vec4 o=vec4(0);
 if(kind<.5){ // flame: the film stores heat; colour follows heat
  vec2 uv=e*vec2(.5,-.5)+.5;float v=film(fire,abs(f),uv,vec2(16.,8.),f<0.?8.:0.).x*smoothstep(-1.,-.62,e.y+.10*sin(e.x*7.));
  // Fire is light, not paint: thin parts let the picture through, crossing tongues grow hotter.
  float b=smoothstep(.03,.62,v);vec3 c=mid*mix(vec3(1.),mid,.45*(1.-b))*b*sqrt(b)+(hot-mid*.55)*smoothstep(.40,.86,v)*.85+vec3(.30,.28,.22)*smoothstep(.74,1.,v);
  o=screen(max(c,vec3(0.)));
  if(part>.3){vec2 u=vec2(at.x,-at.y)*.5+.5;o*=smoothstep(.10,.62,textureLod(map,vec2(.5+clamp(u.x,.004,.996)*.5,u.y),0.).b*1.5);}
 }else if(kind<1.5){float v=film(smoke,f,e*vec2(.5,-.5)+.5,vec2(8.,8.),0.).x;o=over(mix(mid,hot,smoothstep(.0,.8,v)),1.-exp(-v*1.7));}
 else if(kind<2.5){float i=mod(f,8.);vec2 uv=clamp(e*vec2(.5,-.5)+.5,.01,.99);vec4 t=textureLod(cloud,(vec2(mod(i,4.),floor(i/4.))+uv)/vec2(4.,2.),lod);
  float l=t.r;o=over(mix(mid,hot,smoothstep(.12,.92,l)),t.a);}
 else if(kind<3.5){float g=max(0.,1.-d);o=screen(mid*(g*g*.75+pow(g,5.)*.6));}
 else if(kind<4.5){float x=1.-e.x*e.x,y=max(0.,1.-e.y*e.y);float a=x*x*y*(.55-.45*e.y);o=over(mix(mid,hot,a),a);}
 else if(kind<5.5){ // a drop of water: a lens, dark above, bright below, one sharp highlight
  if(d<1.){vec3 n=vec3(e,sqrt(1.-d*d));float rim=pow(1.-n.z,2.2),low=smoothstep(.35,-.95,e.y+.25*e.x);float sp=smoothstep(.30,.12,length(e-vec2(-.36,.42)));
   vec3 c=mix(mid*.55,hot,low*.8)+hot*rim*.55+vec3(1)*sp;float a=smoothstep(1.,.86,d)*(.34+.40*low+.45*rim+sp);o=over(min(c,vec3(1)),min(a,1.));}}
 else if(kind<8.5){ // petal, leaf, maple leaf: real ones, taken from the paintings; f = which one + light on it
  float i=floor(f);vec2 uv=clamp(e*vec2(.5,-.5)+.5,.02,.98);vec4 p=textureLod(leaves,(vec2(mod(i,8.),floor(i/8.))+uv)/vec2(8.,2.),lod);
  vec3 c=kind<6.5?mix(mid,hot,smoothstep(.0,.85,p.r)):p.rgb;c*=.62+.52*fract(f);o=over(min(c,vec3(1)),p.a);}
 else if(kind<9.5){float v=e.y*.5+.5,x=e.x-.20*(v-.5)*(v-.5)*4.+.1,w=.27*pow(sin(PI*clamp(v*.92+.05,0.,1.)),.6);float barb=.5+.5*sin((v*46.+abs(x)*34.));
  float a=smoothstep(w,w-.13,abs(x)+.05*barb*h1(floor(v*17.)))*(.80+.20*barb);float q=smoothstep(.022,.0,abs(x))*step(.02,v);vec3 c=mix(vec3(1),hot,.35)*(x>0.?1.:.86)*(.74+.34*f);c=mix(c,mid,.30*(1.-v));o=over(min(mix(c,vec3(1),q*.5),vec3(1)),max(a*.94,q));}
 else if(kind<10.5){if(f>.5){float t=mod(atan(e.y,e.x)+PI/6.,PI/3.)-PI/6.;vec2 q=d*vec2(cos(t),abs(sin(t)));float a=smoothstep(.055,.02,q.y)*step(q.x,.94);
   for(int i=0;i<3;i++){float p=.34+.22*float(i);vec2 z=q-vec2(p,0.);float l=dot(z,vec2(.5,.866));a=max(a,smoothstep(.05,.015,abs(dot(z,vec2(-.866,.5))))*step(0.,l)*step(l,.30-.06*float(i)));}o=over(vec3(.95,.985,1.),a*.95);}
  else o=over(vec3(.95,.98,1.),exp(-d*d*3.6)*step(d,1.)*.9);}
 else if(kind<11.5){float ring=smoothstep(.16,.0,abs(d-.86)),sp=smoothstep(.20,.05,length(e-vec2(-.42,.44)))+.5*smoothstep(.16,.04,length(e-vec2(.40,-.46)));o=over(mix(hot,vec3(1),.5),min(1.,ring*.55+sp+.07*step(d,.9)));}
 else if(kind<12.5){float g=max(0.,1.-d);float s=exp(-abs(e.x)*26.-abs(e.y)*3.2)+exp(-abs(e.y)*26.-abs(e.x)*3.2)+exp(-d*d*60.);o=screen(mix(hot,vec3(1),.7)*s*g);}
 else if(kind<13.5){float g=exp(-d*d*4.5)*step(d,1.);o=screen(mid*g+hot*exp(-d*d*16.)+vec3(1)*exp(-d*d*44.));}
 else if(kind<14.5){float x=abs(e.x),y=smoothstep(1.,.94,abs(e.y));o=screen((vec3(1)*smoothstep(.10,.03,x)*1.2+hot*exp(-x*9.)*.8+mid*exp(-x*3.6)*(1.-x)*.75)*y);}
 else if(kind<15.5){float x=1.-e.x*e.x,y=max(0.,1.-e.y*e.y);float a=x*x*y*(.62+.38*e.y);o=over(mix(mid,hot,a),a);}
 else if(kind<16.5){ // the fire under the kiln: a wide film, sharp to the tip of every tongue
  vec2 uv=clamp(e*vec2(.5,-.5)+.5,.006,.994),g=vec2(8.,6.);float F=abs(f),i=mod(floor(F),48.),j=mod(i+1.,48.);
  float v=mix(textureLod(hearth,(vec2(mod(i,8.),floor(i/8.))+uv)/g,lod).r,textureLod(hearth,(vec2(mod(j,8.),floor(j/8.))+uv)/g,lod).r,fract(F));
  v*=smoothstep(-1.,-.80+.10*e.x*e.x,e.y+.05*sin(e.x*11.));
  if(part>.3)v*=smoothstep(1.,.30,abs(e.x)/(.10+.90*smoothstep(-1.,-.30,e.y)))*smoothstep(-1.,-.45,e.y); // a single flame springs from one point
  float b=smoothstep(.02,.55,v),w=smoothstep(.40,.84,v);
  vec3 c=mid*mix(vec3(1.),mid,.55*(1.-b))*pow(b,1.3)+max(hot-mid*.35,vec3(0.))*w*.85+vec3(.24)*smoothstep(.80,1.,v);o=screen(c);}
 else if(kind<17.5){ // radiance: long soft shafts that turn against each other, never a wave
  float a=atan(e.y,e.x),q=ray(a+f*.021,37.,1.)*ray(a-f*.016,23.,2.)+.7*ray(a+f*.034,61.,3.)*ray(a-f*.012,31.,4.);
  float fall=smoothstep(1.,.50,d),core=exp(-d*d*3.4);o=screen(mix(mid,hot,.25+core*.4)*(fall*q*.40+core*.42+fall*.06));}
 else{ // haze: thin, torn by the wind, thickest near the ground
  vec2 q=vec2(e.x*1.05+f*.06,e.y*1.25-f*.025);vec2 z=vec2(soft(q*1.6+f*.03),soft(q*1.6+17.-f*.025))-.5;
  // Each finer layer is turned, so no grid can show through.
  const mat2 T=mat2(.8,.6,-.6,.8);vec2 g=q*1.9+z*.75;float n=0.,m=.52;for(int i=0;i<5;i++){n+=m*soft(g);g=T*g*2.03+z*.25+7.3;m*=.5;}
  float shape=exp(-e.x*e.x*3.2)*smoothstep(1.,.80,abs(e.x))*smoothstep(1.,-.40,e.y)*smoothstep(-1.,-.45,e.y);
  o=over(mix(mid,hot,smoothstep(.35,.70,n)),pow(smoothstep(.22,.90,n),1.3)*shape*1.35);}
 // Nothing passes over the digits.
 float r=length(at-dial.xy);color=o*A*edge(at)*smoothstep(dial.z-.03,dial.z+.05,r);}`;
