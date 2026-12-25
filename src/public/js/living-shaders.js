// Shaders of the living clock faces. Two families share them:
// a carved rim wrapped in moving energy, and a painting whose own brushwork moves.
const head = `#version 300 es
precision highp float;precision highp int;
uniform float T;
const float PI=3.14159265;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;a*=.5;}return s;}
// Noise around a circle: a is an angle, n the number of cells, so there is no seam.
float pn(float a,float n,float y){float x=(a/6.2831853+.5)*n,i=floor(x),f=x-i,j=floor(y),g=y-j;f=f*f*(3.-2.*f);g=g*g*(3.-2.*g);
 float A=mod(i,n),B=mod(i+1.,n);return mix(mix(h2(vec2(A,j)),h2(vec2(B,j)),f),mix(h2(vec2(A,j+1.)),h2(vec2(B,j+1.)),f),g);}
float pf(float a,float n,float y){return .5*pn(a,n,y)+.25*pn(a+1.3,n*2.,y*2.03+5.)+.14*pn(a+2.1,n*4.,y*4.1+9.)+.07*pn(a+.7,n*8.,y*8.2+2.);}
float edge(vec2 p){vec2 q=smoothstep(1.115,.97,abs(p));return q.x*q.y*smoothstep(1.26,.92,length(p));}
vec4 finish(vec3 c,float k){float m=max(c.r,max(c.g,c.b));c=min(mix(c,c/max(1.,m),.75),vec3(1));return vec4(c,clamp(max(k,max(c.r,max(c.g,c.b))),0.,1.));}
`;
export const VIEW = 1.12;
export const quadVertex = `#version 300 es
uniform vec4 box;out vec2 uv,at;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q*.5+.5;at=q*box.zw+box.xy;gl_Position=vec4(at/1.12,0,1);}`;

// A picture with mipmaps is always read at a level that the page works out (uniform `level`).
// Inside a branch the graphics card cannot work it out itself: Apple's then picks the smallest
// level along the edge of the branch, which draws brown dotted outlines over the painting.
// ---------------------------------------------------------------- energy around a rim
// kind: 0 fire, 1 water, 2 cloud, 3 storm, 4 ice, 5 stardust, 6 corona, 7 wind, 8 petals and vines
export const energyFragment = head + `
in vec2 at;out vec4 color;
uniform int kind,blend;uniform float R,surge,spin;uniform vec3 deep,mid,hot,deep2,mid2,hot2;
vec3 A,B,C;
vec3 ramp(float v){return mix(mix(A,B,smoothstep(0.,.45,v)),mix(C,vec3(1),smoothstep(.82,1.15,v)*.75),smoothstep(.38,.88,v));}
void main(){
 vec2 p=at;float r=length(p),a=atan(p.y,p.x),o=R+.075,x=r-o;
 float side=0.;
 if(blend==1)side=smoothstep(-.16,.16,p.x+.05*sin(p.y*9.+T*.8));
 if(blend==2)side=smoothstep(-.35,.35,sin(a*3.+x*9.-T*.75));
 if(blend==3)side=smoothstep(-.5,.5,sin(a*2.-T*.32+x*3.));
 A=mix(deep,deep2,side);B=mix(mid,mid2,side);C=mix(hot,hot2,side);
 float inside=smoothstep(-.085,-.02,x),t=T,go=1.+surge*.55;vec3 c=vec3(0);float k=0.;
 // Everything floats in a soft light that breathes.
 float breath=.86+.14*sin(T*.8);
 float glow=exp(-max(0.,x)*7.)*breath*(1.+surge*.8);
 c+=B*glow*.30;k+=glow*.16;
 float rays=2.2*pow(pn(a+T*.02,47.,T*.11)*pn(a-T*.013,113.,3.+T*.08),1.6)*exp(-max(0.,x)*3.2);
 c+=mix(C,vec3(1.,.86,.55),.4)*rays*.62*go;
 if(kind==0){
  // Fire: three sheets of flame that lean upward and shed tongues.
  vec2 f=p;f.y-=.085*smoothstep(0.,.5,x+.1);float fr=length(f),fa=atan(f.y,f.x),y=fr-o;
  float up=.78+.42*smoothstep(-.7,.9,f.y);
  for(int i=0;i<3;i++){float s=float(i);
   float w=pf(fa+s*1.7,13.+s*5.,fr*2.6-t*(.9+s*.25)+s*9.);
   float n=pf(fa+(w-.5)*.42+sin(t*.7+fr*6.+s)*.035,22.+s*13.,fr*(4.2+s*1.6)-t*(1.55+s*.45)+s*4.);
   float body=n*1.55-y*(2.35+s*.75)/(up*go)-.18-s*.06;
   float v=smoothstep(.0,.85,body),q=smoothstep(.0,.16,body);
   vec3 e=ramp(v*(1.15-s*.12));c=mix(c,e,q*(.88-s*.18));k=mix(k,1.,q*(.60-s*.12));}
 }else if(kind==1){
  // Water: breakers chase each other round the rim, streaked along the current.
  float w=pf(a-t*.05,7.,t*.15),w2=pf(a+t*.04,19.,t*.3+4.);
  float al=a+x*1.9,s0=(a/6.2831853+.5)*8.+x*2.6+t*.30+(w-.5)*1.3,id=0.;
  float saw=pow(.5+.5*sin(6.2831853*s0),1.7);float saw2=pow(.5+.5*sin(6.2831853*(s0*2.+.3)-t*.8),2.);
  float crest=.115+.125*saw*(.5+w)+.035*saw2+.11*(w2-.45)+.06*surge+.022*(pf(al-t*.12,61.,t*.8)-.5);
  float body=smoothstep(crest,crest-.022,x),u=clamp(x/crest,0.,1.);
  float sp=a+.9*x-t*.10,v2=u*2.6;float n=pf(sp,8.,v2*1.4-w*3.),m=pf(sp+(n-.5)*.22,16.,v2*3.2+n*3.);
  float crease=pow(1.-abs(2.*m-.95),7.),fine=pow(1.-abs(2.*pf(sp*1.+n*.1,31.,v2*7.+n*4.)-.95),6.);
  float slope=pf(sp+(n-.5)*.22+.02,16.,v2*3.2+.28+n*3.)-m;
  vec3 e=mix(A*.75,B,clamp(.10+n*.75+saw*u*.45+slope*2.4,0.,1.));e+=C*crease*(.16+.40*u)+C*fine*.07;
  e=mix(e,C,smoothstep(.45,1.,u*saw)*.42);
  float foam=smoothstep(.46,.74,pf(sp,59.,v2*4.5-t*.4)*.75+.50*smoothstep(.55,1.,u)*(.35+.65*saw)-.06);
  e=mix(e,mix(C,vec3(1),.85),foam*smoothstep(.30,.9,u));
  c=mix(c,e,body);k=mix(k,.96,body);
  float spray=smoothstep(.16,.0,x-crest)*(1.-body)*saw;float dr=smoothstep(.56,.74,pf(a-t*.09,120.,r*26.-t*1.6))*spray*.8+smoothstep(.50,.85,pf(a-t*.1,29.,r*12.-t*1.1))*spray*.55;
  c+=mix(C,vec3(1),.6)*dr*.75;
 }else if(kind==2){
  // Cloud: long rolling banks, lit from the upper left so that they have volume.
  vec3 sum=vec3(0);float cover=0.;vec2 L=vec2(-.55,.83);
  for(int i=0;i<3;i++){float s=float(i),dirn=i==1?-1.:1.,z=t*(.045+.016*s)*dirn;
   float sp=a+z+x*(1.5-.5*s)*dirn+s*2.;float b=pf(sp,5.+s*2.,x*3.-t*.05+s*7.);
   #define DEN(da,dr) (pf(sp+(da)+(b-.5)*.40,10.+s*6.,(x+(dr))*(5.5+s*2.)-t*.07+s*3.+b*1.1))
   vec2 rad=p/max(r,.2),tan2=vec2(-rad.y,rad.x);float d=DEN(0.,0.),l=DEN(.075*dot(L,tan2)/max(r,.3),.050*dot(L,rad));
   float reach=.62-.12*s+.06*surge;float q=smoothstep(.36,.70,d+.30*smoothstep(.24,-.02,x)-.55*smoothstep(.25,1.05,x/reach));
   float lit=clamp((d-l)*2.7+.50+.25*(d-.45),0.,1.);
   vec3 e=mix(A,B,smoothstep(.02,.55,lit));e=mix(e,C,smoothstep(.42,.98,lit));
   e+=C*.10*q*(1.-q)*4.;float al=q*(.94-.20*s);sum=mix(sum,e,al);cover=cover+(1.-cover)*al;}
  c=mix(c,sum,min(1.,cover));k=mix(k,.95,cover);
  float vein=pow(1.-abs(2.*pf(a-t*.09+x*2.,15.,x*16.-t*.1)-.95),9.)*smoothstep(.34,.0,x);c+=vec3(1.,.84,.48)*vein*.40;
 }else if(kind==3){
  // Storm: thin dark cloud, lit from inside by bolts that run along the rim.
  float b=pf(a+t*.03,9.,r*3.-t*.08),d=pf(a-t*.05+(b-.5)*.5,19.,r*6.-t*.16);
  float q=smoothstep(.40,.72,d+.22-x*1.25)*smoothstep(.42,.22,x);
  float fl=0.;for(int i=0;i<3;i++){float g=floor(t*3.3+float(i)*.37);float ph=fract(t*3.3+float(i)*.37);float at0=h1(g+float(i)*17.)*6.283;fl+=exp(-3.5*(1.-cos(a-at0)))*exp(-ph*4.5)*step(.35,h1(g*1.7+float(i)));}
  vec3 e=mix(A,B,d*.7)+B*fl*.8*d;c=mix(c,e,q*.86);k=mix(k,.88,q);
  for(int i=0;i<5;i++){float s=float(i),rate=9.+2.*s,g=floor(t*rate+s*.31),ph=fract(t*rate+s*.31);
   float st=h1(g*.37+floor(t*(1.1+s*.23))+s*31.)*6.283,len=1.1+1.6*h1(floor(t*(1.1+s*.23))+s*5.);
   float along=mod(a-floor(h1(floor(t*(1.1+s*.23))+s*5.7)*6.)*1.047+PI,6.2831853)-PI;
   float win=smoothstep(len*.5,len*.3,abs(along))*step(.30-surge*.3,h1(floor(t*(1.1+s*.23))+s*3.3));
   float j=(pf(a,18.,g*1.37+s*5.)-.47)*.34+(pn(a,150.,g*2.1+s)-.5)*.040;
   float d2=abs(x-.095-.035*s-j);float thin=smoothstep(.0085,.0,d2),halo2=.0042/(d2+.0085);
   c+=(vec3(1)*thin*1.1+mix(B,C,.6)*halo2)*win*(.55+.45*(1.-ph));}
 }else if(kind==4){
  // Ice: needles with two facets, a frozen mist and a slow aurora.
  float v=pf(a+t*.02,11.,t*.10);float veil=smoothstep(.40,.0,abs(x-.18-.10*v))*(.35+.65*pow(pn(a+t*.03,90.,r*1.5),1.5));
  veil*=smoothstep(.50,.22,x);c+=mix(B,C,v)*veil*.42;
  for(int i=2;i>=0;i--){float s=float(i),N=34.+s*19.,u=(a/6.2831853+.5)*N+s*.37+(h1(s+3.)-.5),id=floor(u),f2=fract(u)-.5;
   id=mod(id,N);float hh=h1(id+s*47.),L=(.10+.25*pow(hh,1.6))*(1.+.25*s*.4)+.03*surge,lean=(h1(id*1.3+s)-.5)*.7;
   float y=x/L,wid=(.44-.10*h1(id*2.1))*(y<.62?1.:max(0.,(1.-y)/.38));float dx=f2-lean*y*.35;
   float q=smoothstep(wid,wid-.10,abs(dx))*step(y,1.)*inside;
   float facet=dx<.05*sin(id*9.)?1.:.38;vec3 e=mix(mix(A,B,.35+.65*y),C,facet*.62);
   e+=vec3(1)*smoothstep(.055,.0,abs(dx-.05*sin(id*9.)))*.42;e+=C*pow(max(0.,sin(t*.8+id*2.4)),14.)*.8*facet;e*=.62+.38*y+.15*facet;
   c=mix(c,e,q*(.93-.18*s));k=mix(k,.95,q*(.95-.2*s));}
 }else if(kind==5){
  // Stardust: spiral filaments that carry thousands of grains.
  float sp=a+log(r+.05)*1.6-t*.10*spin;float w=pf(sp,8.,r*4.),n=pf(sp+(w-.5)*.5,21.,r*8.-w*2.);
  float band2=smoothstep(.46,.05,x)*smoothstep(-.09,.02,x);
  float f3=pow(1.-abs(2.*n-.95),5.),dust=smoothstep(.34,.72,n+.10-x*.4);
  vec3 e=mix(A,B,dust)+C*f3*.75;float q=band2*clamp(dust*.85+f3*.7,0.,1.);
  c=mix(c,e,q);k=mix(k,.86,q);
  for(int i=0;i<2;i++){float s=float(i),N=150.+s*110.;vec2 g=vec2((a-t*(.10+.05*s)*spin)/6.2831853*N,r*(24.+s*17.));vec2 id=vec2(mod(floor(g.x),N),floor(g.y));vec2 e2=fract(g)-.5;
   float l=h2(id+s*9.);vec2 off=vec2(h2(id+3.),h2(id+5.))*.5-.25;float st=smoothstep(.24,.0,length((e2-off)*vec2(1.,1.)))*step(.62,l)*(.35+.65*pow(max(0.,sin(t*(1.+l*2.)+l*90.)),3.));
   c+=mix(C,vec3(1),.5)*st*band2*1.15;}
 }else if(kind==6){
  // Corona: long silken rays and loops of plasma close to the rim.
  float w=pf(a+t*.015,8.,t*.12);float n=pf(a+(w-.5)*.22,62.,r*1.6-t*.35),m=pf(a+(w-.5)*.3,29.,r*3.2-t*.55+4.);
  float reach=.20+.26*w+.06*surge;float fall=exp(-x/reach*2.1);
  float v=(n*.9+m*.75)*fall*1.45*go;float q=smoothstep(.16,.62,v)*inside;c=mix(c,ramp(v*1.15),q);k=mix(k,.95,q*q);
  float loop=pow(1.-abs(2.*pf(a-t*.03,17.,x*12.-t*.5)-.95),10.)*exp(-x*9.);c+=C*loop*.7*inside;
 }else if(kind==7){
  // Wind: sheets of air with sharp leading edges.
  for(int i=0;i<4;i++){float s=float(i),z=t*(.55+.17*s);float w=pf(a+z*.3+s,6.,s*3.+t*.1);
   float n=pf(a+z,5.+s*2.,(x*(5.+s)+w*1.4)+s*5.-a*0.),m=pf(a+z*1.12,23.+s*8.,x*26.+w*4.+s*2.);
   float arc=x-(.03+.085*s)-.075*(w-.4)*2.;float sheet=smoothstep(.085,.0,abs(arc))*smoothstep(.36,.68,n);
   float line=pow(1.-abs(2.*m-.95),6.);vec3 e=mix(B,C,line);
   c+=e*sheet*(.16+line*.95)*go*inside;k=max(k,sheet*(.22+line*.5));}
  float d=pf(a+t*.12,15.,r*5.-t*.1);float haze=smoothstep(.42,.75,d)*exp(-max(0.,x)*5.);c=mix(c,mix(A,B,d),haze*.55*inside);k=max(k,haze*.5);
 }
 c=c*mix(1.,inside,.85)*smoothstep(-.10,-.04,x);k*=smoothstep(-.10,-.04,x);
 // One wave of force runs outward when the ring is touched.
 if(surge>0.){float e=smoothstep(.07,.0,abs(x-(1.-surge)*.52))*surge;c+=mix(B,C,.6)*e*(.35+.8*pf(a,30.,r*8.-t));}
 float e=edge(p);color=finish(c,k)*e;
}`;

// The carved rim itself, with light that travels over the metal.
export const rimFragment = head + `
in vec2 uv,at;out vec4 color;uniform sampler2D tex;uniform float R,surge,level;uniform vec3 mid,hot;
void main(){vec2 u=vec2(uv.x,1.-uv.y);float r=length(at),a=atan(at.y,at.x);vec4 c=textureLod(tex,u,level);
 vec2 k=vec2(.0032,0);float hx=dot(textureLod(tex,u+k.xy,level+.5).rgb-textureLod(tex,u-k.xy,level+.5).rgb,vec3(.3,.55,.15)),hy=dot(textureLod(tex,u+k.yx,level+.5).rgb-textureLod(tex,u-k.yx,level+.5).rgb,vec3(.3,.55,.15));
 vec3 n=normalize(vec3(-hx*2.4,hy*2.4,1.)),L=normalize(vec3(cos(T*.55)*.85,.35+.65*sin(T*.55),.75));float spec=pow(max(0.,dot(n,normalize(L+vec3(0,0,1)))),30.);
 c.rgb*=1.+(dot(n,L)-.62)*.5;c.rgb+=c.a*spec*vec3(1.,.92,.70)*smoothstep(.10,.6,dot(c.rgb,vec3(.3,.55,.15)))*.55;
 float sh=textureLod(tex,u+vec2(.006,-.012),3.6).a*.55;
 float lum=dot(c.rgb,vec3(.3,.55,.15));
 float s=pow(max(0.,cos(a-T*.5)),26.)+.6*pow(max(0.,cos(a-T*.5+2.4)),40.);c.rgb+=vec3(1.,.93,.78)*c.a*s*(lum*.8+.02);
 float band=smoothstep(R+.014,R+.026,r)*smoothstep(R+.062,R+.050,r);
 float f=smoothstep(.42,.9,pn(a-T*.16,22.,2.)*.7+.3*pn(a-T*.09,90.,7.));c.rgb+=mix(mid,hot,.35)*band*c.a*(f*.85+surge*.5);
 // the energy outside is mirrored on the outer lip
 c.rgb+=mid*c.a*smoothstep(R+.045,R+.088,r)*(.22+.18*sin(T*1.1+a*3.));
 c.rgb=min(c.rgb,vec3(1));color=vec4(c.rgb,c.a+sh*(1.-c.a));}`;

// Deep water inside the dial: dark enough for the digits, never still.
export const dialFragment = head + `
in vec2 at;out vec4 color;uniform vec3 dial,mid,hot;uniform float surge;
void main(){vec2 q=at-dial.xy;float r=length(q),R=dial.z;float d=smoothstep(R+.012,R-.012,r);
 float w=fbm(q*3.2+vec2(T*.05,-T*.07)),s=fbm(q*4.+vec2(w*2.,T*.06));
 vec3 c=mix(vec3(.010,.022,.050),mid*.15+vec3(.008,.016,.040),smoothstep(.3,.8,s)*.8);
 float g=smoothstep(R*.60,R,r);c+=mid*g*g*(.13+.24*s)*(1.+surge*1.6);
 vec2 cell=floor(q*34.);float st=step(.972,h2(cell))*smoothstep(.35,.0,length(fract(q*34.)-.5))*(.4+.6*sin(T*1.3+h2(cell+3.)*40.));
 c+=hot*max(0.,st)*.36;color=vec4(c*d,d);}`;

// ---------------------------------------------------------------- paintings that live
// The painting itself is never bent or smeared: every stroke stays where the painter put it.
// What moves is light over the relief, fire, running water, and whole pieces that hang or float.
// map, left half : r,g = direction of the brushwork, b = how much it flows
// map, right half: r = leaves and petals, g = shines by itself, b = heat
export const paintingFragment = head + `
in vec2 uv,at;out vec4 color;uniform sampler2D tex,map,bits;uniform vec3 dial,mid,hot;
uniform float surge,speed,level,scale;uniform int count;uniform vec4 zone[12],cell[12],pin[12];
vec3 left(vec2 u){vec3 q=textureLod(map,vec2(clamp(u.x,.004,.996)*.5,u.y),0.).rgb;q.b*=1.5;return q;}
vec3 right(vec2 u){return textureLod(map,vec2(.5+clamp(u.x,.004,.996)*.5,u.y),0.).rgb*vec3(2.5,2.,1.5);}
vec4 look(vec2 u,float l){vec2 b=step(vec2(0),u)*step(u,vec2(1));return textureLod(tex,u,l)*b.x*b.y;}
bool within(vec2 u,vec4 z){return u.x>z.x&&u.y>z.y&&u.x<z.x+z.z&&u.y<z.y+z.w;}
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
float frame(vec2 u){vec2 q=smoothstep(0.,.05,u)*smoothstep(0.,.05,1.-u);return q.x*q.y;}
void main(){
 // The medallion turns a few degrees in space, as one solid piece.
 vec2 turn=vec2(.075*sin(T*.47),.060*sin(T*.61+1.3))*(1.+surge*.8);
 float depth=1.+dot(at,turn);vec2 p=at*depth*vec2(1.+.5*turn.x*turn.x,1.+.5*turn.y*turn.y);
 vec2 u=vec2(p.x*.5+.5,.5-p.y*.5);vec4 c=look(u,level);
 // Behind a piece that hangs loose there is painting too.
 for(int i=0;i<count;i++)if(within(u,zone[i]))c=textureLod(bits,cell[i].xy+(u-zone[i].xy)*scale,level);
 vec2 src=u;float loose=0.;
 for(int i=0;i<count;i++){vec4 z=zone[i],h=pin[i];float f=float(i);vec2 d=u-h.xy;
  if(h.w<1.){float g=h.z*(1.15*sin(T*1.32+f*1.9)+.42*sin(T*2.17+f*.7)+surge*2.6*sin(T*7.));d=mat2(cos(g),sin(g),-sin(g),cos(g))*d;}
  else if(h.w<3.){float beat=pow(.5+.5*sin(T*2.6+f*1.7),1.5);d.x/=mix(1.,.42,beat*min(1.,h.z*7.)*(.72+.28*sin(T*.5+f)));d.y-=.010*beat;}
  else{float g=.05*sin(T*.5+f*2.);d-=vec2(sin(T*.6+f*2.1),1.25*sin(T*.83+f*1.7))*h.z*1.25;d=mat2(cos(g),sin(g),-sin(g),cos(g))*d;}
  vec2 v=h.xy+d;
  if(within(v,z)){vec2 q=cell[i].zw+(v-z.xy)*scale;vec4 s=textureLod(bits,q,level);
   // a soft shadow falls on whatever is behind
   c=s+c*(1.-s.a);if(s.a>.5){src=q;loose=1.;}}}
 vec3 w=right(u),q=left(u);vec2 c0=u-dial.xy;float r=length(c0);
 if(c.a<.004&&w.b<.03&&right(u+vec2(0,.05)).b<.03){float halo0=frame(u)*textureLod(tex,u,5.2).a*edge(at)*smoothstep(dial.z,dial.z*1.06,r);vec3 z=hot*halo0*(.13+.07*sin(T*.9)+surge*.35);color=vec4(z,max(z.r,max(z.g,z.b)));return;}
 // Relief: the brightness of the paint is read as height, and a lamp walks slowly round the frame.
 float e=.0028,l2=level+.6;float hx,hy;
 if(loose>.5){vec2 k=vec2(e*scale,0);hx=lum(textureLod(bits,src+k.xy,l2).rgb)-lum(textureLod(bits,src-k.xy,l2).rgb);hy=lum(textureLod(bits,src+k.yx,l2).rgb)-lum(textureLod(bits,src-k.yx,l2).rgb);}
 else{vec2 k=vec2(e,0);hx=lum(look(u+k.xy,l2).rgb)-lum(look(u-k.xy,l2).rgb);hy=lum(look(u+k.yx,l2).rgb)-lum(look(u-k.yx,l2).rgb);}
 vec3 n=normalize(vec3(-hx*2.6+turn.x*2.,hy*2.6+turn.y*2.,1.));float la=T*.55;
 vec3 L=normalize(vec3(cos(la)*.85,.35+.65*sin(la),.75)),H=normalize(L+vec3(0,0,1));
 float bright=lum(c.rgb),hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),sat=(hi-lo)/max(hi,.05);
 float gilt=smoothstep(.10,.34,c.r-c.b)*smoothstep(.0,.18,c.g-c.b)*smoothstep(.22,.55,hi),glaze=smoothstep(.35,.9,bright);
 float dif=dot(n,L)-.62,spec=pow(max(0.,dot(n,H)),34.);
 c.rgb*=1.+dif*.42;c.rgb+=c.a*spec*(vec3(1.,.90,.62)*gilt*.62+mix(hot,vec3(1),.6)*glaze*.16)*(1.+surge);
 // One broad reflection crosses the gold and the jewels every few seconds.
 float sweep=(u.x*.86+u.y*.5)-mod(T*.17,2.1)+.38;float ray=exp(-sweep*sweep*260.)+.45*exp(-pow(sweep-.085,2.)*900.);
 c.rgb+=vec3(1.,.95,.82)*c.a*ray*(gilt*.36+glaze*.16+.04);
 // Jewels, lanterns and moons breathe, each at its own pace.
 float beat=.5+.5*sin(T*1.35+vn(u*5.)*9.);c.rgb*=1.+w.g*(beat*.60-.12+surge*.5);
 // Water and silk: threads of light run along the strokes, the strokes stay.
 float m=q.b,wet=m*(1.-smoothstep(.10,.45,w.b));
 if(wet>.03){vec2 d=normalize(q.rg-.5+1e-4);float s=0.,s2=0.;
  // Two sets of threads take turns, so however long the clock runs they never wind up into rings.
  float ph=T*speed*.62+vn(u*5.)*.8;
  for(int j=0;j<2;j++){float t=fract(ph+.5*float(j)),k=1.-abs(2.*t-1.);vec2 y=u-d*(t-.5)*.105+float(j)*3.7;float z=0.;
   for(int i=-1;i<=1;i++)z+=vn((y+d*float(i)*.0125)*112.);s+=k*z*.3333;s2+=k*vn(y*41.+9.);}
  s=smoothstep(.50,.78,s);s2=smoothstep(.50,.82,s2);
  float bank=.35+.65*smoothstep(.3,.7,vn(u*6.+vec2(T*.11,-T*.16)));
  c.rgb+=(c.rgb*1.15+mix(mid,hot,.7)*.10*c.a)*(s*.62+s2*.42)*bank*wet*(1.+surge);c.rgb*=1.-.10*wet;}
 // Leaves and petals: patches of sun drift across them.
 c.rgb*=1.+w.r*(smoothstep(.45,.75,vn(u*9.+vec2(-T*.35,T*.12)))*.34-.09);
 // Stars on the brightest points.
 vec2 g0=floor(u*13.),e0=fract(u*13.)-vec2(.3+.4*h2(g0+1.),.3+.4*h2(g0+7.));float tw=pow(max(0.,sin(T*1.1+h2(g0)*63.)),18.);
 float st=exp(-abs(e0.x)*40.-abs(e0.y)*6.5)+exp(-abs(e0.y)*40.-abs(e0.x)*6.5)+exp(-dot(e0,e0)*380.);st*=smoothstep(.34,.1,max(abs(e0.x),abs(e0.y)));
 c.rgb+=mix(hot,vec3(1),.5)*c.a*tw*st*smoothstep(.30,.75,bright)*1.25;
 // The dark disc of the painting gives way to the water of the dial.
 float in2=smoothstep(dial.z*.99,dial.z*.93,r)*(1.-smoothstep(.07,.17,hi));c*=1.-in2;
 // A comet of light goes round the edge of the dial.
 float a=atan(-c0.y,c0.x),back=mod(a-T*-.9+PI*8.,2.*PI),edge2=exp(-pow((r-dial.z*1.012)/.0062,2.));
 float comet=edge2*(exp(-back*1.5)+1.4*exp(-back*22.));comet*=smoothstep(0.,.05,back);c.rgb+=mix(hot,vec3(1),.45)*comet*.95;
 // Fire: real tongues climb from the places that burn, over the paint and past its outline.
 float seat2=0.;vec3 ember=vec3(0);float took=0.;if(max(w.b,max(right(u+vec2(0,.040)).b,right(u+vec2(0,.080)).b))>.03)for(int k=0;k<5;k++){float d=float(k)*.020;vec2 y=u+vec2(.010*sin(T*3.+d*70.+u.x*26.)*float(k),d);float z=right(y).b*(1.-float(k)*.17);if(z<.03)continue;vec4 pt=look(y,3.4);z*=left(y).b*pt.a;seat2=max(seat2,z);ember+=pt.rgb*z;took+=pt.a*z;}
 if(seat2>.05){float rise=T*1.05,bend=vn(vec2(u.x*8.,u.y*6.+rise*1.3))-.5;vec2 y=vec2(u.x*21.+bend*3.2,u.y*9.+rise*3.);
  float f=vn(y)*.52+vn(y*2.05+3.)*.30+vn(y*4.2+7.)*.18;float v=clamp((f*1.75-1.02+seat2*.60)*1.9,0.,1.);v*=smoothstep(.05,.42,seat2);
  // The flame takes its colour from the paint it rises from.
  vec3 tint=ember/max(took,.02);tint/=max(.35,max(tint.r,max(tint.g,tint.b)));tint=mix(vec3(dot(tint,vec3(.33))),tint,1.35);tint=max(tint,vec3(0));
  vec3 tone=tint*tint*(.25+1.1*v)+mix(tint,vec3(1.,.96,.80),.55)*smoothstep(.52,1.,v)*.75;
  float k=smoothstep(.02,.45,v)*smoothstep(dial.z*.98,dial.z*1.05,r);c.rgb=c.rgb*(1.-k*.38)+tone*k*(.80+surge*.4);c.a=max(c.a,min(1.,k*1.1)*smoothstep(.0,.3,v));}
 // Light that spills past the outline.
 float halo=frame(u)*textureLod(tex,u,5.2).a*(1.-c.a)*edge(at)*smoothstep(dial.z,dial.z*1.06,r);c.rgb+=hot*halo*(.13+.07*sin(T*.9)+surge*.35);
 c.rgb=min(c.rgb,vec3(1));c.a=max(c.a,max(c.r,max(c.g,c.b)));color=c;
}`;
// Silk made of light. Each band is a strip that winds round the frame on its own tilted circle, so it truly passes
// behind the frame on one side and in front of it on the other.
export const silkVertex = head + `
uniform vec3 dial;uniform float surge,tight;uniform int bands;out vec2 v;out float near,own;
void main(){
 int i=gl_InstanceID;float n=float(i),s=float(gl_VertexID>>1)/63.,side=float(gl_VertexID&1)*2.-1.;own=n;
 float dir=i%2==0?1.:-1.,pace=(.34+.07*h1(n+3.))*dir,len=1.9+.7*h1(n+8.);
 float a=n*2.0944+T*pace-s*len*dir;
 float R=min(1.02,dial.z+tight+.050*n+.02*sin(T*.4+n*2.));float node=n*1.05+T*.045*dir,inc=.50+.09*sin(T*.23+n*1.7);
 float wave=.028*sin(s*9.-T*1.7+n*2.)*s;
 vec2 e=vec2(cos(a),sin(a))*(R+wave);vec3 q=vec3(e.x,e.y*cos(inc),e.y*sin(inc));
 vec2 t2=vec2(-sin(a),cos(a)*cos(inc))*dir;vec2 nn=normalize(vec2(-t2.y,t2.x)+1e-4);
 float twist=.35+.65*abs(cos(s*5.2-T*.9+n)),wid=(.006+.046*pow(sin(PI*pow(s,.62)),1.2)*twist)*(1.+surge*.5);
 vec2 p=q.xy+nn*side*wid;float c=cos(node),k=sin(node);p=mat2(c,k,-k,c)*p;
 near=q.z;v=vec2(s,side);gl_Position=vec4((p*(1.+q.z*.16)+dial.xy)/1.12,0,1);}`;
export const silkFragment = head + `
in vec2 v;in float near,own;out vec4 color;uniform vec3 mid,hot;uniform float half2,surge,power;
void main(){float show=half2>0.?smoothstep(-.02,.05,near):smoothstep(.02,-.05,near);if(show<=0.)discard;
 float s=v.x,y=v.y,fade=smoothstep(0.,.03,s)*pow(1.-s,1.35);
 float fold=.5+.5*sin(y*3.2+s*9.-T*1.4+own),thread=pow(.5+.5*sin(y*13.+s*4.+own*2.),6.);
 float body=(1.-y*y)*(.34+.44*fold)+.95*exp(-pow((abs(y)-.88)*9.,2.))+thread*.34*(1.-y*y);
 float head2=exp(-s*26.)*(1.-y*y);vec3 c=mix(mid,hot,.35+.5*fold)*body+vec3(1.,.97,.88)*head2*1.5+hot*thread*.10;
 float run=exp(-pow((fract(T*.23+own*.37)*1.3-.1-s)*13.,2.));c+=mix(hot,vec3(1),.5)*run*(1.-y*y)*.7;
 float k=(body*.75+head2)*fade*show*power*(half2>0.?1.:.72);c*=fade*show*power*(half2>0.?1.:.62)*(1.+surge*.6);
 float m=max(c.r,max(c.g,c.b));color=vec4(min(c,vec3(1)),min(1.,max(k*.62,m*.80)));}`;
// Radiance and smoke behind a painting, a little mist in front of it.
export const airFragment = head + `
in vec2 at;out vec4 color;uniform vec3 dial,mid,hot;uniform float surge,mist,front,smoke;
void main(){vec2 q=at-dial.xy;float r=length(q),a=atan(q.y,q.x);vec3 c=vec3(0);float k=0.;
 if(front<.5){
  float ray=pow(pn(a+T*.02,47.,T*.12)*pn(a-T*.013,113.,3.+T*.09)*(.4+1.2*pn(a,9.,T*.07)),1.7)*4.2;float fall=exp(-1.7*max(0.,r-dial.z));
  c+=mix(hot,vec3(1.,.82,.46),.45)*fall*(.12+ray*.60)*(.86+.14*sin(T*.7))*(1.+surge);
  float w=fbm(vec2(at.x*2.,at.y*1.5-T*.12)),s=fbm(vec2(at.x*2.7+w*1.8-T*.04,at.y*2.2-T*.21+w));
  float m=smoothstep(.42,.80,s+.15*w)*smoothstep(1.18,.62,r)*smoke;c=c*(1.-m*.3)+mix(mid,hot,smoothstep(.45,.85,w)*.6)*m*.55;k=m*.36;
 }else{
  float s=fbm(vec2(at.x*2.3-T*.10,at.y*3.6-T*.03)+fbm(at*2.+T*.05)*1.3);
  float m=smoothstep(-.58,-1.,at.y)*smoothstep(1.08,.4,abs(at.x))*smoothstep(.44,.80,s)*mist;m*=smoothstep(dial.z-.05,dial.z+.1,r);
  c=mix(mid,vec3(1),.6)*m*(.7+.3*s);k=m*.85;}
 color=finish(c,k)*edge(at);}`;

// Sparks, petals, snow… all placed from their number and the time.
export const moteVertex = head.replace('uniform float T;', 'uniform float T;\nuniform int motes;uniform vec3 dial;uniform float burst,orbit;out vec2 e;out float glow,seed;') + `
void main(){
 float n=float(gl_InstanceID);seed=h1(n+2.);float s2=h1(n*1.7+9.),s3=h1(n*3.1+4.);
 float life=mix(5.,10.,s2);if(motes==0)life*=.55;if(motes==1||motes==3||motes==6)life*=1.25;
 float u=fract(T/life+seed);float a=s3*6.283+floor(T/life+seed)*2.4;
 float rr=dial.z+.10+.42*sqrt(h1(n+31.));if(orbit>0.){a+=T*orbit*(.5+s2);rr=dial.z+.09+.38*pow(h1(n+31.),1.3)+.06*sin(T*.6+n);}
 vec2 p=dial.xy+vec2(cos(a),sin(a))*rr;float size=mix(.007,.016,s2),spin=T*(s2-.5)*2.4+seed*6.,go=orbit>0.?.25:1.;
 if(motes==0||motes==5||motes==8){p.y+=go*(u-.35)*(motes==0?.95:.5);p.x+=.06*sin(T*1.4+n)*u;size*=motes==8?2.4:.85;}
 else if(motes==4){p.y+=go*(u-.3)*.7;p.x+=.03*sin(T*2.+n);}
 else if(motes==7){size*=1.5;spin=0.;}
 else{p.y+=go*(.5-u)*1.15;p.x+=go*(.13*sin(T*.8+n*2.)*u+.10*(u-.5));size*=motes==2?.95:motes==6?2.3:1.75;}
 p+=normalize(p-dial.xy)*burst*.08*s2;
 float fade=sin(PI*u);glow=fade*smoothstep(dial.z-.02,dial.z+.09,length(p-dial.xy))*edge(p)*(1.+burst);
 if(motes==7)glow*=pow(max(0.,sin(T*.9+n*1.9)),6.);
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;e=q;float c=cos(spin),s=sin(spin);
 vec2 flat2=motes==1||motes==3?vec2(1.,.45+.55*abs(sin(T*1.7+n))):vec2(1);
 gl_Position=vec4((p+mat2(c,s,-s,c)*(q*flat2)*size)/1.12,0,1);
}`;
export const moteFragment = head + `
in vec2 e;in float glow,seed;out vec4 color;uniform int motes;uniform vec3 mid,hot;
void main(){float d=length(e);vec3 c=hot;float k=0.,solid=0.;
 if(motes==1){vec2 q=e;q.x=abs(q.x);k=smoothstep(1.,.82,length(vec2(q.x*1.5,q.y+.12*q.x)))*step(-.92+q.x*.5,-e.y+.12);c=mix(vec3(1.,.93,.95),mid,.35+.5*smoothstep(1.,-.6,e.y)*seed);solid=1.;}
 else if(motes==3){float w=.42*sin(PI*clamp(e.y*.5+.5,0.,1.));k=smoothstep(w,w-.12,abs(e.x));c=mix(mid*.75,hot,.25+.45*seed)*(1.-.35*smoothstep(.06,.0,abs(e.x)));solid=1.;}
 else if(motes==6){float v=e.y*.5+.5,w=.30*pow(sin(PI*clamp(v*.94+.03,0.,1.)),.7);float x=e.x-.22*(v-.5)*(v-.5)*4.;k=smoothstep(w,w-.10,abs(x))*(.72+.28*vn(vec2(v*22.+abs(x)*9.,seed*9.)));c=mix(vec3(1),hot,.6);c=mix(c,mid,.35*seed);solid=.9;}
 else if(motes==2){float a=atan(e.y,e.x);k=smoothstep(.9,.0,d)*(.45+.55*pow(abs(cos(a*3.)),6.));c=vec3(.93,.98,1.);solid=.5;}
 else if(motes==4){k=smoothstep(.16,.0,abs(d-.78))*.8+smoothstep(.3,0.,length(e-vec2(-.3,.35)));c=mix(mid,vec3(1),.6);}
 else if(motes==7){k=smoothstep(1.,.0,d)*(exp(-abs(e.x)*13.)+exp(-abs(e.y)*13.)+exp(-d*7.));}
 else if(motes==8){vec2 q=e+vec2(.18*sin(e.y*4.+T*5.+seed*9.),.2);k=smoothstep(.55-.35*max(0.,q.y),.0,length(q*vec2(1.,.62)));c=mix(mid,hot,smoothstep(.55,.0,length(q)));}
 else{k=exp(-d*d*5.);c=mix(mid,hot,.55+.45*exp(-d*6.));c+=exp(-d*d*30.);}
 k*=min(1.,glow);c=min(c*k,vec3(1));color=vec4(c,max(k*solid,max(c.r,max(c.g,c.b))));
}`;
