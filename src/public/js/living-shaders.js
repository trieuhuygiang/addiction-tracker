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
float edge(vec2 p){vec2 q=smoothstep(1.115,.96,abs(p));return q.x*q.y*smoothstep(1.24,.86,length(p));}
`;
export const VIEW = 1.12;
export const quadVertex = `#version 300 es
uniform vec4 box;uniform vec4 turn;out vec2 uv,at;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q*.5+.5;
 vec2 p=q*box.zw;p.x*=turn.z;p=mat2(turn.x,turn.y,-turn.y,turn.x)*p+box.xy;at=p;gl_Position=vec4(p/1.12,0,1);}`;

// Radiance, qi and the dark water of the dial.
export const fieldFragment = head + `
in vec2 at;out vec4 color;
uniform int stage,aura,strike;uniform vec3 dial,tint,light;uniform float power,hit,when;uniform vec4 spot[4];uniform vec2 pearl;
float line(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){
 vec2 p=at,q=p-dial.xy;float r=length(q),a=atan(q.y,q.x),R=dial.z,o=R+.13;vec3 c=vec3(0);float k=0.;
 if(stage==0){
  // Golden light pours from behind the dial.
  float rays=pow(pn(a+T*.022,31.,T*.13)*pn(a-T*.013,79.,3.+T*.09),1.15)*1.9;
  float fall=exp(-2.6*max(0.,r-R));
  c+=mix(light,vec3(1.,.78,.36),.35)*fall*(.40+rays*1.25)*(.85+.15*sin(T*.7))*power;
  k=dot(c,vec3(.33))*.42;
  vec2 u=vec2(p.x*1.5,p.y*1.25);
  float w=fbm(u*1.4+vec2(T*.05,-T*.11));
  float s=fbm(u*2.1+vec2(w*1.7-T*.04,-T*.19+w));
  float body=smoothstep(.40,.82,s+.17*w)*smoothstep(1.16,.62,r);
  vec3 smoke=mix(tint,light,smoothstep(.45,.85,w)*.65);
  float m=body*(aura==0?.60:aura==4?.50:.34);
  c=c*(1.-m*.25)+smoke*m*.66;k=k*(1.-m)+m*.46;
  if(aura==1||aura==4){
   // Flames leave the rim and lean upward.
   vec2 f=q;f.y-=.10*smoothstep(0.,1.,r);float fr=length(f),fa=atan(f.y,f.x),x=fr-o;
   float n=pf(fa+sin(T*.6+fr*5.)*.06,26.,fr*3.4-T*(aura==1?1.25:.7));
   float tongue=smoothstep(0.,.15,n*.80-x*(aura==1?.86:1.4)-.09)*smoothstep(-.12,.02,x);
   vec3 hot=mix(tint,light,smoothstep(.25,.62,n-x));tongue*=aura==1?1.:.45;
   c+=hot*tongue*1.1;k=max(k,tongue*.6);
  }
  if(aura==2){
   float n=pf(a+T*.05,12.,r*5.-T*.35),v=1.-abs(2.*pf(a-T*.06,20.,r*7.+n*2.)-1.);
   float s2=pow(v,7.)*smoothstep(1.1,.7,r)*smoothstep(R,o,r);c+=mix(tint,vec3(1),.45)*s2*.75;k=max(k,s2*.5);
  }
  if(aura==3){
   float n=pn(a,163.,1.)*pn(a,383.,5.);float s2=smoothstep(.05,.0,abs(fract((a/6.2831853+.5)*48.+n)-.5)*r-.02*n)*smoothstep(1.12,.6,r)*(.35+.65*pn(a,56.,T*.4));
   c+=light*s2*.22;
  }
 }else if(stage==1){
  // Deep water inside the rim: dark enough for the digits, never still.
  float d=smoothstep(R+.03,R+.005,r);float w=fbm(q*3.2+vec2(T*.05,-T*.07)),s=fbm(q*4.+vec2(w*2.,T*.06));
  c=mix(vec3(.012,.026,.056),tint*.16+vec3(.01,.02,.045),smoothstep(.3,.8,s)*.8);
  c+=light*.055*smoothstep(R,0.,r);
  float g=smoothstep(R*.62,R,r);c+=tint*g*g*(.16+.24*s)*(1.+hit*2.);
  vec2 cell=floor(q*34.);float star=step(.972,h2(cell))*smoothstep(.35,.0,length(fract(q*34.)-.5))*(.4+.6*sin(T*1.3+h2(cell+3.)*40.));
  c+=light*max(0.,star)*.38;c*=d;k=d;
 }else{
  // Mist in front, a cloud under each guardian and the trace of the weapon.
  float low=smoothstep(-.50,-.92,p.y)*smoothstep(1.05,.45,abs(p.x));
  float s=fbm(vec2(p.x*2.1-T*.10,p.y*3.4-T*.03)+fbm(p*2.+T*.05)*1.3);
  float m=low*smoothstep(.42,.80,s)*.5;vec3 fog=mix(tint,vec3(1),.58);
  for(int i=0;i<4;i++){vec4 b=spot[i];if(b.w<=0.)continue;vec2 e=(p-b.xy)/vec2(b.z,b.z*.28);
   float n=fbm(vec2(p.x*4.6-T*.16+float(i)*3.,p.y*7.5+T*.05));float v=smoothstep(1.15,.1,length(e)+(.55-n)*1.15)*b.w;m=max(m,v*.8);}
  m*=smoothstep(R-.12,R+.06,r);
  c=fog*m*(.72+.28*s);k=m*.86;
  if(pearl.y>0.){vec2 e=p-vec2(0,pearl.x);float d=length(e),f=pf(atan(e.y,e.x),12.,d*9.-T*2.);
   float core=smoothstep(.085,.06,d),fl=smoothstep(.0,.22,.26*f+.085-d+.03*max(0.,e.y*4.));
   c=mix(c+mix(vec3(1,.35,.1),light,f)*fl,mix(vec3(1,.80,.42),vec3(1),smoothstep(.07,0.,length(e-vec2(-.02,.025)))),core);k=max(k,max(core,fl*.7));c+=light*.05/(d*d*22.+.18);}
  float x=when;vec3 add=vec3(0);
  if(hit>0.){
   if(strike==1){float sw=mod(a-(2.36-x*7.6),2.*PI);float tail=exp(-sw*1.25)*smoothstep(0.,.14,sw)*smoothstep(0.,.05,x)*smoothstep(1.,.72,x);
    float arc=smoothstep(.17,.0,abs(r-.88+.05*sin(sw)))*tail;float core=smoothstep(.022,.0,abs(r-.94+.05*sin(sw)))*tail;add+=mix(tint,light,.5)*arc*.65+vec3(1)*core*.8;}
   if(strike==2){float f=pf(a,31.,r*4.-T*4.);float w=smoothstep(.22,0.,abs(r-o-x*.55));add+=mix(tint,light,f)*w*f*1.7*(1.-x);}
   if(strike==3){for(int i=0;i<2;i++){float rr=o+.02+x*.62-float(i)*.13;float n=pf(a+float(i)*2.,38.,r*8.-T);float w=smoothstep(.055,0.,abs(r-rr-(n-.5)*.15));add+=mix(tint,vec3(1),.55)*w*n*1.8*(1.-x);}}
   if(strike==4){for(int i=0;i<3;i++){float fi=float(i),g=floor(T*13.)+fi*7.;if(h1(g)<.36)continue;
     vec2 A=vec2(.72,.74),B=dial.xy+vec2(cos(h1(g+1.)*6.28),sin(h1(g+1.)*6.28))*(o+.14);
     float u=clamp(dot(p-A,B-A)/dot(B-A,B-A),0.,1.);vec2 nrm=normalize(vec2(-(B-A).y,(B-A).x));
     float j=(fbm(vec2(u*9.+g,g))-.5)*.42*sin(PI*u)+(vn(vec2(u*38.,g))-.5)*.05;float d=length(p-(mix(A,B,u)+nrm*j));
     add+=(vec3(1)*smoothstep(.011,.0,d)+tint*.0065/(d+.012))*(1.-x);}
     add+=light*.05*(1.-x)/(length(p-vec2(.72,.74))+.09);}
   if(strike==5){vec2 e=p-vec2(0,.52);float d=length(e);for(int i=0;i<3;i++){float rr=x*1.25-float(i)*.16;if(rr<0.)continue;
     add+=mix(tint,light,.45)*smoothstep(.035,0.,abs(d-rr))*(.35+.65*pn(atan(e.y,e.x),44.,T))*.75*(1.-x);}}
   if(strike==6){float w=smoothstep(.30,.0,abs(r-o-x*.45));float n=pow(pn(a,100.,T*.8),2.);add+=light*w*(.18+.75*n)*(1.-x)*.95;}
   if(strike==7){float s2=mix(-1.,1.5,x*x);float d=abs(p.y);add+=(light*smoothstep(.02,.0,d)+tint*.010/(d+.018))*smoothstep(s2-.95,s2,p.x)*step(p.x,s2);
     add+=light*.02/(length(p-vec2(s2,0.))+.03);}
   if(strike==8){float t2=smoothstep(0.,.35,x)*smoothstep(1.,.6,x);float cone=smoothstep(.20+.28*max(0.,q.y),.0,abs(q.x))*smoothstep(.1,.5,q.y);
     add+=light*cone*t2*(.45+.5*vn(vec2(q.x*22.,T)));}
   if(strike==9){vec2 e=p-vec2(.70,.10);float d=length(e),aa=atan(e.y,e.x);float s2=.5+.5*sin(aa*2.+log(d+.05)*7.+T*9.);
     add+=mix(tint,light,s2)*pow(s2,3.)*exp(-d*2.7)*1.5*sin(PI*x);}
   if(strike==10){for(int i=0;i<4;i++){float fi=float(i);float y=q.x*.84+q.y*.0+(q.y-.05)*-.0;vec2 e=mat2(.766,-.643,.643,.766)*q;
     float v=abs(e.y-.16*fi+.24-.05*sin(e.x*6.-T*5.+fi));add+=mix(tint,light,fi*.3)*smoothstep(.013,0.,v)*smoothstep(1.2,.5,abs(e.x-mix(-1.3,1.3,x)))*.75*(1.-x*.5);}}
   add*=hit*smoothstep(R*.92,R+.05,r);
  }
  c+=add;k=max(k,min(1.,dot(add,vec3(.3))));
 }
 float e=stage==1?1.:edge(p);c=min(mix(c,c/max(1.,max(c.r,max(c.g,c.b))),.8),vec3(1));color=vec4(c,clamp(max(k,max(c.r,max(c.g,c.b))),0.,1.))*e;
}`;

// Carved layers and the painted beasts. Every pixel leaves premultiplied.
export const layerFragment = head + `
in vec2 uv,at;out vec4 color;
uniform sampler2D tex;uniform int kind;uniform vec3 dial,tint,light;uniform float flex,hit,alpha;uniform vec4 crop;
vec4 pick(vec2 u){return texture(tex,crop.xy+u*crop.zw);}
vec4 soft(vec2 u,float l){return textureLod(tex,crop.xy+u*crop.zw,l);}
void main(){
 vec2 u=uv;float R=dial.z;vec2 q=at-dial.xy;float r=length(q),a=atan(q.y,q.x);
 if(kind==1){
  float g=.55+.45*sin(T*.37+a);
  float d=smoothstep(R+.15,R+.5,r)*.011*flex*g;
  u+=vec2(-q.y,q.x)/max(r,.01)*sin(T*1.9+a*8.+r*13.)*d+q/max(r,.01)*sin(T*1.3+a*5.)*d*.4;
 }
 u.y=1.-u.y;
 if(kind==0){color=vec4(0,0,0,soft(u,4.2).a*.55*alpha)*edge(at);return;}
 if(kind==4){color=vec4(0,0,0,smoothstep(.0,.75,soft(u,3.8).a)*.72*alpha);return;}
 vec4 c=pick(u);float lum=dot(c.rgb,vec3(.3,.55,.15));
 if(kind==1){
  float sweep=pow(max(0.,cos(a-T*.55)),20.)+.55*pow(max(0.,cos(a-T*.55+2.6)),34.);
  c.rgb+=light*c.a*sweep*(lum*.62+.03);
  float band=smoothstep(R+.03,R+.045,r)*smoothstep(R+.10,R+.085,r);
  float flow=smoothstep(.45,.9,pn(a-T*.19,28.,2.)*.75+.25*pn(a-T*.1,107.,8.));
  c.rgb+=mix(tint,light,.35)*band*c.a*(flow*.62+hit*.34);
  vec2 cell=floor(at*11.),e=fract(at*11.)-vec2(.3+.4*h2(cell+1.),.3+.4*h2(cell+7.));float tw=pow(max(0.,sin(T*1.15+h2(cell)*63.)),14.);
  float st=exp(-abs(e.x)*46.-abs(e.y)*7.)+exp(-abs(e.y)*46.-abs(e.x)*7.)+exp(-dot(e,e)*420.);st*=smoothstep(.34,.1,max(abs(e.x),abs(e.y)));
  c.rgb+=light*c.a*tw*st*(.35+lum)*1.3;
  c.rgb*=1.+hit*.12;
 }else if(kind==2){
  float s=(at.x+at.y*.55)*.9;float g=pow(max(0.,sin(s*2.4-T*1.05)),22.);
  c.rgb+=light*c.a*g*(lum*.95+.05);
  vec2 b=min(u,1.-u);float halo=soft(u,4.6).a*(1.-c.a)*smoothstep(0.,.09,min(b.x,b.y));c+=vec4(mix(tint,light,.4)*halo*(.42+.16*sin(T*1.6)+hit*.8),halo*.24);
  c.rgb*=1.+hit*.2;c*=smoothstep(1.12,1.06,max(abs(at.x),abs(at.y)));
 }else{
  vec2 b=min(u,1.-u);float halo=soft(u,3.6).a*(1.-c.a)*smoothstep(0.,.08,min(b.x,b.y));c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.35)*1.12;c+=vec4(mix(tint,light,.6)*halo*(.26+hit*.4),halo*.12);c*=smoothstep(1.12,1.05,max(abs(at.x),abs(at.y)));
 }
 c.rgb=min(c.rgb,vec3(1));c.a=max(c.a,max(c.r,max(c.g,c.b)));color=c*alpha;
}`;

// Sparks, petals, snow… all placed from their number and the time.
export const moteVertex = head.replace('uniform float T;', 'uniform float T;\nuniform int motes;uniform vec3 dial;uniform float burst;out vec2 e;out float glow,seed;') + `
void main(){
 float n=float(gl_InstanceID);seed=h1(n+2.);float s2=h1(n*1.7+9.),s3=h1(n*3.1+4.);
 float life=mix(5.,10.,s2);if(motes==0)life*=.55;if(motes==1||motes==3||motes==6)life*=1.25;
 float u=fract(T/life+seed);float a=s3*6.283+floor(T/life+seed)*2.4;
 float rr=dial.z+.10+.42*sqrt(h1(n+31.));vec2 p=dial.xy+vec2(cos(a),sin(a))*rr;float size=mix(.008,.018,s2),spin=T*(s2-.5)*2.4+seed*6.;
 if(motes==0||motes==5||motes==8){p.y+=(u-.35)*(motes==0?.95:.5);p.x+=.06*sin(T*1.4+n)*u;size*=motes==8?2.6:motes==0?.9:.8;}
 else if(motes==4){p.y+=(u-.3)*.7;p.x+=.03*sin(T*2.+n);size*=.95;}
 else if(motes==7){size*=1.6;p+=.02*vec2(sin(T*.3+n),cos(T*.27+n));spin=0.;}
 else{p.y+=(.5-u)*1.15;p.x+=.13*sin(T*.8+n*2.)*u+.10*(u-.5);size*=motes==2?.95:motes==6?2.5:1.75;}
 p+=normalize(p-dial.xy)*burst*.10*s2;
 float fade=sin(PI*u);glow=fade*smoothstep(dial.z-.03,dial.z+.10,length(p-dial.xy))*edge(p)*(1.+burst);
 if(motes==7)glow*=pow(max(0.,sin(T*.9+n*1.9)),6.);
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;e=q;float c=cos(spin),s=sin(spin);
 vec2 flat2=motes==1||motes==3?vec2(1.,.45+.55*abs(sin(T*1.7+n))):vec2(1);
 gl_Position=vec4((p+mat2(c,s,-s,c)*(q*flat2)*size)/1.12,0,1);
}`;
export const moteFragment = head + `
in vec2 e;in float glow,seed;out vec4 color;uniform int motes;uniform vec3 tint,light;
void main(){float d=length(e);vec3 c=light;float k=0.,solid=0.;
 if(motes==1){vec2 q=e;q.x=abs(q.x);k=smoothstep(1.,.82,length(vec2(q.x*1.5,q.y+.12*q.x)))*step(-.92+q.x*.5,-e.y+.12);c=mix(vec3(1.,.93,.95),tint,.35+.5*smoothstep(1.,-.6,e.y)*seed);solid=1.;}
 else if(motes==3){float w=.42*sin(PI*clamp(e.y*.5+.5,0.,1.));k=smoothstep(w,w-.12,abs(e.x));c=mix(tint*.75,light,.25+.45*seed)*(1.-.35*smoothstep(.06,.0,abs(e.x)));solid=1.;}
 else if(motes==6){float v=e.y*.5+.5,w=.30*pow(sin(PI*clamp(v*.94+.03,0.,1.)),.7);float x=e.x-.22*(v-.5)*(v-.5)*4.;k=smoothstep(w,w-.10,abs(x))*(.72+.28*vn(vec2(v*22.+abs(x)*9.,seed*9.)));c=mix(vec3(1),light,.6);c=mix(c,tint,.35*seed);solid=.9;}
 else if(motes==2){float a=atan(e.y,e.x);k=smoothstep(.9,.0,d)*(.45+.55*pow(abs(cos(a*3.)),6.));c=vec3(.93,.98,1.);solid=.5;}
 else if(motes==4){k=smoothstep(.16,.0,abs(d-.78))*.8+smoothstep(.3,0.,length(e-vec2(-.3,.35)));c=mix(tint,vec3(1),.6);}
 else if(motes==7){k=smoothstep(1.,.0,d)*(exp(-abs(e.x)*13.)+exp(-abs(e.y)*13.)+exp(-d*7.));}
 else if(motes==8){vec2 q=e+vec2(.18*sin(e.y*4.+T*5.+seed*9.),.2);k=smoothstep(.55-.35*max(0.,q.y),.0,length(q*vec2(1.,.62)));c=mix(tint,light,smoothstep(.55,.0,length(q)));}
 else{k=exp(-d*d*5.);c=mix(tint,light,.55+.45*exp(-d*6.));c+=exp(-d*d*30.);}
 k*=min(1.,glow);c=min(c*k,vec3(1));color=vec4(c,max(k*solid,max(c.r,max(c.g,c.b))));
}`;
