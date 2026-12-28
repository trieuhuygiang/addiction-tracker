import { sunStrength } from './daylight.js?v=25.0.0';
// Vân Hải. The painting itself becomes a relief scene: every plate has a map that
// stores depth, water, foliage and mist. Smoke is computed at a low resolution, then
// hidden by the full-resolution depth, so it passes behind a pagoda and over the lake.
// Nothing here is required. Without WebGL 2 the original canvas scene is used.
import { relief, toneFor, reliefKey } from './relief.js?v=25.0.0';
import { gather, paint, cells, reach } from './vista.js?v=16.0.0';
import { createGrand, spread } from './grand.js?v=16.0.0';
const { min, max, sin, exp, floor } = Math;
const smooth = (x) => {
  const u = min(1, max(0, x));
  return u * u * (3 - 2 * u);
};
const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;
`;
// Seamless octaves, evaluated once on the graphics card and then only sampled.
const NOISE = `${HEAD}
out vec4 o;
float hash(ivec2 p,int s){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(s)*2246822519u;h=(h^(h>>13))*1274126177u;return float((h^(h>>16))&0xffffffu)/16777215.;}
vec2 dir(ivec2 p,int s){float a=6.2831853*hash(p,s);return vec2(cos(a),sin(a));}
float cell(vec2 p,int n,int s){ivec2 i=ivec2(floor(p));vec2 f=fract(p),w=f*f*f*(f*(f*6.-15.)+10.);
 ivec2 a=((i%n)+n)%n,b=(a+1)%n;
 return .5+.72*mix(mix(dot(dir(a,s),f),dot(dir(ivec2(b.x,a.y),s),f-vec2(1,0)),w.x),mix(dot(dir(ivec2(a.x,b.y),s),f-vec2(0,1)),dot(dir(b,s),f-1.),w.x),w.y);}
float fbm(vec2 u,int n,int s,int k){float v=0.,a=.5,w=0.;for(int i=0;i<k;i++){v+=a*cell(u*float(n),n,s+i);w+=a;a*=.52;n*=2;}return v/w;}
void main(){vec2 u=gl_FragCoord.xy/512.;
 float a=fbm(u,5,1,6),b=fbm(u,6,21,5),r=0.,w=.5;int n=5;
 for(int i=0;i<5;i++){r+=w*(1.-min(1.,1.9*abs(2.*cell(u*float(n),n,41+i)-1.)));w*=.5;n*=2;}
 vec3 k=clamp((vec3(a,b,fbm(u,3,61,3))-.5)*vec3(1.75,1.75,2.)+.5,0.,1.);
 o=vec4(k.x,k.y,clamp(r*1.05,0.,1.),k.z);}`;
// Shared camera: frame pixel -> 1672 x 941 world -> pixels of the current plate.
const CAMERA = `
uniform vec4 uCam;uniform vec4 uBox;uniform vec2 uSize;uniform float uT;
uniform sampler2D uNoise;
// The level of detail is always worked out here, never by the card. Inside a branch the card
// has to guess, and Apple's guesses the smallest picture: dotted outlines along every branch.
// LP is the number of picture pixels under one screen pixel, as a power of two.
float LP=0.;
vec4 noise(vec2 q,float k){return textureLod(uNoise,q,LP+9.+log2(k));}
vec2 plate(vec2 frag){vec2 p=vec2(frag.x,uCam.w-frag.y);return (p-uCam.xy)/uCam.z;}
`;
const SMOKE = `${HEAD}${CAMERA}
layout(location=0) out vec4 oBanks;layout(location=1) out vec4 oMore;
uniform float uPx;uniform vec2 uView;
uniform vec4 uBank[4];uniform vec4 uFlow[4];
uniform vec4 uPlume[8];uniform float uPlumeW[8];uniform int uPlumes;
uniform vec4 uSun;uniform float uOpen;uniform vec4 uTrail[8];uniform float uVeil,uWind,uDrift;
uniform sampler2D uImg,uMap;
void main(){
 LP=log2(uPx*uSize.x/(uBox.z*uCam.z));
 vec2 W=plate(gl_FragCoord.xy*uPx),P=(W-uBox.xy)/uBox.zw*uSize;
 vec2 push=vec2(0);float clear=0.;
 for(int i=0;i<8;i++){vec4 q=uTrail[i];if(q.z<=0.)continue;vec2 d=P-q.xy;float g=exp(-dot(d,d)/(q.w*q.w))*q.z;push-=d/(length(d)+18.)*g*q.w*.75;clear+=g;}
 clear=1.-.72*min(clear,1.);
 vec4 dens=vec4(0);float rel=0.,sum=0.;
 for(int i=0;i<4;i++){
  vec4 b=uBank[i],f=uFlow[i];if(b.w<=0.)continue;
  float yy=(P.y-b.x)/b.y;if(abs(yy)>2.6)continue;
  float k=float(i);
  vec2 q=(P+push)*vec2(1.,1.75)*f.x/560.+vec2(k*.37-uDrift*f.y,k*.61);
  float kq=1.75*f.x/560.;
  vec2 a=noise(q*.55+vec2(-uT*.0032,uT*.0021),kq*.55).rg-.5;
  vec2 c=noise(q*1.6+a*.62+vec2(uT*.0043,-uT*.0061),kq*1.6).gr-.5;
  vec2 z=q+a*.5+c*.17;
  float n=noise(z,kq*1.15).r,m=noise(z*2.3+a*.4-vec2(uT*.007,-uT*.0035),kq*2.6).g;
  float mass=noise(vec2(P.x*f.z/1900.-uDrift*f.y*.38+k*.29,k*.23+uT*.0011),f.z/1900.).a;
  yy+=a.y*1.5+c.x*.45;
  float body=exp(-yy*yy*(yy<0.?1.5:.8));
  float side=mix(1.,smoothstep(.02,.34,abs(P.x/uSize.x-.5)),f.w);
  float v=body*(.34+1.0*mass)*side+(n-.5)*.92*body+(m-.5)*.3*body;
  v=smoothstep(.24,.95,v)*b.w*clear;
  dens[i]=v;
  float l=noise(z+vec2(-.018,-.026)*f.x,kq*1.15).r;
  rel+=v*(l-n);sum+=v;
 }
 // Kitchen, kiln and incense smoke. Narrow threads unwind into a soft column.
 float pl=0.;
 for(int i=0;i<uPlumes;i++){
  vec4 e=uPlume[i];float u=(e.y-P.y)/e.z;if(u<0.||u>1.)continue;
  float x0=P.x-e.x+push.x*.6;float reach=uPlumeW[i]*(1.2+u*7.)+e.z*.5*u;if(abs(x0)>reach)continue;
  float s=float(i)*1.7;
  float n=noise(vec2(s*.31+u*.21,u*.6-uT*.055),.6/e.z).r-.5;
  float bend=e.z*(u*u*.26*uWind+.055*u*sin(u*7.5-uT*.9+s)+n*.36*u);
  float wide=uPlumeW[i]*(.55+u*3.4);
  float d=(x0-bend)/wide;
  vec2 w=noise(vec2(d*.12+s,u*.75-uT*.075),max(.12/wide,.75/e.z)).rg-.5;
  float t=noise(vec2(d*.2+s*.7,u*1.25-uT*.13)+w*.28,max(.2/wide,1.25/e.z)).r;
  float col=exp(-d*d*1.25)*smoothstep(.3,.82,t+.24*(1.-u));
  float r1=(x0-bend-wide*.75*sin(u*13.-uT*1.35+s))/(wide*.2+1.2),r2=(x0-bend+wide*.62*sin(u*10.5-uT*1.1+s*2.))/(wide*.17+1.);
  float thread=(exp(-r1*r1)+.8*exp(-r2*r2))*smoothstep(.95,.1,u)*(.5+.8*t);
  pl=max(pl,(col*.75+thread*.55)*smoothstep(0.,.05,u)*pow(1.-u,1.15)*e.w);
 }
 // Light escapes only where the painted sky is open. Roofs therefore cut real shafts.
 float ray=0.;
 if(uSun.z>0.){
  vec2 st=(uSun.xy-P)/float(16);float w=1.,tot=0.;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 p=P+st*j;
  for(int i=0;i<16;i++){vec2 uv=clamp(p/uSize,0.,1.);
   float open=smoothstep(uOpen,uOpen*.3,textureLod(uMap,uv,0.).r);
   vec3 c=textureLod(uImg,uv,3.).rgb;
   ray+=open*smoothstep(.35,1.05,dot(c,vec3(.4,.4,.2)))*w;tot+=w;w*=.965;p+=st;}
  vec2 d=P-uSun.xy;float a=atan(d.y,d.x);
  float far=max(length(d),1.);
  float br=noise(vec2(a*1.9+uT*.004,uT*.008),1.9/far).r*.6+noise(vec2(a*4.7-uT*.006,.4),4.7/far).g*.55;
  ray=ray/tot*(.35+1.15*smoothstep(.35,.85,br))*uSun.z*exp(-length(d)/uSun.w);
 }
 float veil=0.;
 if(uVeil>0.){
  vec2 s=gl_FragCoord.xy*uPx/uView-.5;s.x*=uView.x/uView.y;
  // The veil is fixed to the screen, not to the picture.
  LP=log2(uPx/uView.y);
  vec2 q=s*.5+vec2(uT*.018,0);q-=s*(1.-uVeil)*.4;
  vec2 a=(noise(q*.7+vec2(0,uT*.01),.35).rg-.5)*.22,l=vec2(-.022,-.034);
  float n=noise(q+a,.5).r*.7+noise(q*2.3+a*1.6,1.15).g*.3;
  float h=noise(q+a+l,.5).r*.7+noise(q*2.3+a*1.6+l,1.15).g*.3;
  float e=1.55*uVeil-.28+length(s)*.45*uVeil;
  veil=smoothstep(-.12,.3,e-n*1.02);
  rel+=veil*(h-n)*.62;sum+=veil;
 }
 oBanks=dens;
 oMore=vec4(clamp(.5+rel/max(sum,.12)*1.7,0.,1.),pl,veil,ray);
}`;
const SCENE = `${HEAD}${CAMERA}
out vec4 o;
uniform float uDpr;uniform vec2 uView;
uniform sampler2D uImg,uOld,uFine,uMap,uBanks,uMore,uSprite;
uniform vec2 uGrid;uniform float uTile[8];uniform float uMix,uMotion;
uniform vec4 uBank[4];uniform vec3 uGlow;
uniform vec3 uShade,uLit,uRay;uniform vec4 uAir;uniform vec2 uPar;uniform float uPivot,uFlash;
uniform vec4 uBeast,uBeastB;uniform vec4 uHalo;uniform vec3 uHaloC;uniform vec2 uHorizon;
uniform sampler2D uPets;uniform sampler2D uMatte;uniform float uGrand,uExt;uniform vec4 uPetBox[4],uPetLook[4];uniform vec2 uPetFoot[4];uniform float uPetCols;uniform int uPetN;uniform vec2 uSunAt;
vec3 art(vec2 uv){
 vec3 c=textureLod(uImg,uv,LP).rgb;
 if(uGrid.x>0.){vec2 g=clamp(1.-abs(1.-abs(uv)),0.,.9999)*uGrid;int id=int(g.y)*int(uGrid.x)+int(g.x);float a=uTile[id];if(a>0.)c=mix(c,textureLod(uFine,uv,0.).rgb,a);}
 if(uMix>0.)c=mix(c,textureLod(uOld,uv,LP).rgb,uMix);
 return c;}
vec3 glow(vec2 uv,float l){vec3 c=textureLod(uImg,uv,l).rgb;return uMix>0.?mix(c,textureLod(uOld,uv,l).rgb,uMix):c;}
float falling(float g){return smoothstep(.6,.92,g);}
// Two samples travel along the current half a cycle apart. Each is swapped while invisible.
vec3 stream(vec2 uv,vec2 v,float rate,float seed,float a,int kind,vec3 still){
 float f=fract(uT*rate+seed),g=fract(f+.5);
 vec2 p=uv-v*(f-.5)/uSize,q=uv-v*(g-.5)/uSize;
 vec4 m=textureLod(uMap,p,0.),n=textureLod(uMap,q,0.);
 float wa=kind==0?falling(m.g):smoothstep(.15,.6,m.a),wb=kind==0?falling(n.g):smoothstep(.15,.6,n.a);
 vec3 A=mix(still,art(p),wa),B=mix(still,art(q),wb);
 return mix(still,mix(A,B,abs(2.*f-1.)),a);}
// Cool colours give way first, so the light stays golden over a blue sky or a night sky.
vec3 radiance(vec3 c,float a){
 vec3 deep=uHaloC*vec3(1.,.66,.26),gold=mix(deep,uHaloC,smoothstep(.12,.95,a));
 c*=vec3(1.,1.-.2*a,1.-.6*a);
 c=mix(c,gold,a*.34);
 return c+gold*a*.7*max(1.-c*.82,0.);}
void main(){
 LP=log2(uSize.x/(uBox.z*uCam.z*uDpr));
 vec2 frag=gl_FragCoord.xy/uDpr,suv=frag/uView;
 vec2 W=plate(frag),P=(W-uBox.xy)/uBox.zw*uSize,uv=P/uSize;
 vec4 m=textureLod(uMap,uv,0.);
 vec2 shift=uPar*(m.r-uPivot);
 m=textureLod(uMap,uv-shift/uSize,0.);shift=uPar*(m.r-uPivot);
 P-=shift;uv=P/uSize;m=textureLod(uMap,uv,0.);
 float z=m.r,wet=smoothstep(.12,.38,m.g)*(1.-smoothstep(.5,.62,m.g)),fall=falling(m.g),leaf=m.b,far=m.a;
 vec2 d=vec2(0);
 float near=smoothstep(.2,1.,z);
 vec2 wa=vec2(0);
 if(uMotion>0.){
  if(wet>.01){
   float ps=mix(1.9,.8,near);
   wa=noise(P*vec2(.0021,.0125)*ps+vec2(uT*.011,-uT*.021),.0125*ps).rg+noise(P*vec2(.0036,.019)*ps+vec2(-uT*.016,-uT*.014),.019*ps).gr-1.;
   vec2 rip=wa*vec2(9.,5.)*(.3+near)*wet;float land=textureLod(uMap,uv+rip/uSize,0.).g;
   d+=rip*smoothstep(.1,.36,land)*(1.-smoothstep(.5,.62,land));}
  if(leaf>.02){
   float gust=noise(P*.00065-vec2(uT*.03,uT*.004),.00065).a;
   vec2 f=noise(P*.0055-vec2(uT*.045,uT*.018),.0055).rg-.5;
   float sway=sin(uT*1.25+P.x*.017+P.y*.009)+.45*sin(uT*2.35+P.x*.041);
   d+=leaf*(.3+1.25*gust)*(vec2(sway*1.1,.32*sway)+f*vec2(6.,4.2))*mix(.55,2.1,near*near);}
 }
 vec3 col=art(uv+d/uSize);
 if(uMotion>0.){
  if(fall>.01){
   col=stream(uv,vec2(1.5,30.),.78,0.,fall,0,col);
   float s=noise(vec2(P.x*.015,P.y*.0019-uT*.21),.015).b*noise(vec2(P.x*.034+.3,P.y*.0036-uT*.3),.034).r;
   col+=fall*(s-.22)*.62*(.35+dot(glow(uv,3.),vec3(.4)))*vec3(.93,1.,1.05);}
  if(far>.02){float n=noise(P*.0013+vec2(0,uT*.001),.0013).g;
   col=stream(uv,vec2(30.,(n-.5)*20.),.052,n*.7,far*.92,1,col);}
  if(wet>.01){
   float sp=noise(P*vec2(.0105,.052)+vec2(uT*.028,-uT*.06),.052).b*noise(P*vec2(.0077,.036)-vec2(uT*.034,uT*.031),.036).b;
   vec3 lo=glow(uv,4.);
   col+=wet*smoothstep(.42,.7,sp)*(lo*1.25+.09)*uGlow.y;
   col*=1.+wet*(wa.x+wa.y)*.16;}
  float cloud=smoothstep(.42,.75,noise(P*vec2(.00055,.0008)-vec2(uT*.0062,uT*.001),.0008).r);
  col*=1.-cloud*uGlow.z*smoothstep(.06,.16,z);
 }
 if(uMotion>0.){
  float gilt=smoothstep(.16,.42,col.r-col.b)*smoothstep(.5,.8,col.r)*smoothstep(-.06,.06,col.g-col.r*.6);
  float band=.5+.5*sin((P.x*.62+P.y)*.0085-uT*.62);band*=band;band*=band;band*=band;band*=band;
  col+=gilt*band*(.35+noise(P*.013,.013).g)*.3*vec3(1.,.86,.55);
  float lampy=smoothstep(.3,.62,col.r-col.b)*smoothstep(.62,.92,col.r)*uAir.w;
  col*=1.+lampy*(noise(P*.0045+vec2(uT*.09,uT*.13),.0045).r-.5)*.5;
 }
 vec3 amb=glow(uv,6.5);
 col=mix(col,uShade,uAir.x*pow(1.-smoothstep(.0,.5,z),1.6)*(1.-smoothstep(.0,.045,.05-z)));
 // Righteous light. A white-gold heart, broad beams of uneven length and rising motes.
 // It never draws an outline: every edge is a falloff, and roofs stand in front of it.
 float lit1=0.;
 if(uHalo.w>0.){vec2 p=(P-uHalo.xy)/uHalo.z;float l=length(p);if(l<2.6){
  float th=atan(p.y,p.x)/6.2831853;
  float n1=textureLod(uNoise,vec2(th*2.+uT*.0016,.31+uT*.0014),0.).r,n2=textureLod(uNoise,vec2(th*5.-uT*.0021,.72+uT*.0011),0.).g,n3=textureLod(uNoise,vec2(th*11.+uT*.0013,.13),0.).r;
  float beam=smoothstep(.41,.68,n1*.58+n2*.46)*exp(-l*l/(.4+2.6*n2))*smoothstep(.0,.3,l);
  float fine=smoothstep(.5,.86,n3)*exp(-l*1.7)*smoothstep(.05,.3,l);
  float a=exp(-l*l*9.)*.72+exp(-l*l*2.)*.2+beam*.66+fine*.32;
  float open=smoothstep(uHorizon.x,uHorizon.x*.5,z),wrap=.2*exp(-l*l*2.6);
  a=min(a*uHalo.w*max(open,wrap),1.);
  col=radiance(col,a);lit1=a;
  col+=vec3(1.,.97,.86)*exp(-l*l*16.)*.5*uHalo.w*open*max(1.-col*.6,0.);
  if(uMotion>0.){vec2 g=P*vec2(.026,.019)+vec2(.25*sin(uT*.3+P.y*.01),uT*.2);vec2 id=floor(g),f=fract(g);
   float r1=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),r2=fract(r1*91.7);
   vec2 d=(f-vec2(.2+.6*r1,.2+.6*r2))/vec2(.026,.019);
   col+=uHaloC*exp(-dot(d,d)/(.7+2.6*r2))*step(.45,r1)*(.5+.5*sin(uT*(1.2+r2*2.)+r1*40.))*exp(-l*1.1)*1.5*uHalo.w*max(open,.35);}
 }}
 float guest=0.;
 if(uBeastB.x>0.){vec2 q=(P-uBeast.xy)/uBeast.zw;q.x*=uBeastB.y;
  q.y+=uBeastB.w*sin(q.x*4.2-uT*1.35)*(.35+.65*smoothstep(-.4,.5,q.x));q+=.5;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 s=textureLod(uSprite,q,LP+log2(float(textureSize(uSprite,0).x)/uBeast.z));float v=smoothstep(uHorizon.y,uHorizon.y*.65,z)*uBeastB.x;
   vec3 c=s.rgb/max(s.a,.01);c=mix(c,mix(uShade,amb,.4),uAir.y);guest=s.a*v;col=mix(col,c,guest);}}
 vec4 bank=textureLod(uBanks,suv,0.),more=textureLod(uMore,suv,0.);
 float r=smoothstep(.1,.95,more.r),veiled=0.,near1=0.;
 vec3 smoke=mix(uShade,uLit,r);
 float lamp=smoothstep(.12,.75,max(amb.r-amb.b,0.)*1.6);
 vec3 warm=uLit/max(max(uLit.r,uLit.g),uLit.b);
 for(int i=0;i<4;i++){
  for(int j=0;j<uPetN;j++){
   vec4 L=uPetLook[j];if(int(L.y+.5)!=i)continue;vec4 B=uPetBox[j];
   vec2 q=(P-B.xy)/B.z+.5;float open=1.-smoothstep(L.z-.03,L.z+.02,z);
   if(q.x>.004&&q.x<.996&&q.y>.004&&q.y<.996&&open>0.){
    vec2 cell=vec2(mod(float(j),uPetCols),floor(float(j)/uPetCols));
    vec4 s=textureLod(uPets,(cell+q)/uPetCols,0.);
    if(s.a>.004){
     vec2 to=normalize(uSunAt-B.xy);float edge=s.a-textureLod(uPets,(cell+clamp(q+to*.018,0.,1.))/uPetCols,0.).a;
     vec3 c=(s.rgb/s.a-.5)*1.1+.475;
     // The same air lies over the creature and over the peaks beside it.
     c=mix(c,c*warm,.5);c=mix(c,mix(uShade,amb*1.12,.55),B.w);
     c+=uRay*max(edge,0.)*.75;
     col=mix(col,c,s.a*L.x*open);near1=max(near1,s.a*L.x*open);}
   }
   // A drift of cloud under the paws, and a thinner one below the wings.
   vec2 e=(P-vec2(B.x,uPetFoot[j].x))/(B.z*vec2(.42,.085));
   if(abs(e.x)<1.5&&abs(e.y)<2.2&&uPetFoot[j].y>0.){
    float kp=.0098*300./B.z;vec2 k=P*vec2(.0052,.0098)*(300./B.z)+vec2(-uT*.012+float(j)*.3,uT*.003);vec2 k2=noise(k*.6,kp*.6).rg-.5;
    float n=noise(k+k2*.35,kp).r,n2=noise(k+k2*.35+vec2(-.02,-.035),kp).r;
    float a=smoothstep(1.25,.1,length(e)+(n-.5)*1.5)*uPetFoot[j].y*L.x*open;
    col=mix(col,mix(uShade,uLit,clamp(.62+(n2-n)*2.6,0.,1.)),a*.86);}
  }
  float h=uBank[i].z,v=1.-smoothstep(h-.05,h+.035,z);
  float a=clamp(bank[i]*v,0.,1.)*.93;if(i==0)a*=1.-.62*guest;a*=1.-.6*near1;
  vec3 s=mix(smoke,uShade,float(3-i)*.05);
  s=mix(s,s*.62+amb*1.05,uAir.z);s+=lamp*amb*uAir.w;
  col=mix(col,s,a);veiled+=a;}
 // The light also shines through the drifting mist, but never over a guardian.
 col=radiance(col,lit1*min(veiled,1.)*.6*(1.-near1));
 col=mix(col,mix(uLit*.92,amb*1.5+.12,.3),clamp(more.g,0.,.85));
 vec3 shaft=uRay*more.a*(1.-.78*near1)*(.6+.35*min(veiled+more.g,1.));col+=shaft*max(1.-col*.92,0.)*1.15;
 vec3 hi=max(glow(uv,3.6)-.6,0.);col+=hi*hi*uGlow.x*(1.-min(veiled,1.));
 col=mix(col,1.-.18*exp(-(col-.82)/.18),step(.82,col));
 col+=uFlash*vec3(.42,.5,.85)*(.18+veiled*.7+more.b);
 if(more.b>0.&&uGrand<.5)col=mix(col,mix(uShade*.92+.05,uLit,r),more.b);
 col+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 // In the grand vista the painted sky gives way to the planes behind it.
 float A=1.;
 if(uGrand>.5){vec2 e=textureLod(uMatte,vec2((uv.x+uExt)/(1.+2.*uExt),uv.y),0.).rg;A=max(max(e.r,near1),min(veiled,1.)*.8)*e.g;}
 o=vec4(col*A,A);
}`;

export const softHardware = /swiftshader|llvmpipe|software|basic render/i;

export function createRealm(canvas) {
  const off = {
    active: false,
    ready: () => false,
    prepare: async () => false,
    show() {},
    frame: () => false,
    hide() {},
    close() {},
    open() {},
    touch() {},
    tile() {},
    settled: () => true,
    covered: () => 0,
    grand: () => false,
  };
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  if (!gl) return off;
  let programs;
  const uniforms = new Map();
  function program(fragment, vertex = VERT) {
    const p = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    return p;
  }
  function check(p) {
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    const logs = gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s));
    throw Error(gl.getProgramInfoLog(p) + logs.join('\n'));
  }
  const U = (p, name) => {
    let table = uniforms.get(p);
    if (!table) uniforms.set(p, (table = new Map()));
    if (!table.has(name)) table.set(name, gl.getUniformLocation(p, name));
    return table.get(name);
  };
  function surface(w, h, { data = null, mip = false, repeat = false, mirror = false } = {}) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (data instanceof HTMLImageElement || data instanceof HTMLCanvasElement || data instanceof ImageBitmap)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    const edge = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    // The land beyond the frame continues the painting without a seam.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mirror ? gl.MIRRORED_REPEAT : edge);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, edge);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  const vista = createGrand(gl, { program, check, U: (p, name) => U(p, name), noise: () => noise });
  let noise, empty, target, banks, more, fine, pets, petSize;
  let lost = false,
    slowDevice = false;
  function build() {
    uniforms.clear();
    const make = [NOISE, SMOKE, SCENE].map((f) => program(f));
    make.forEach(check);
    programs = { smoke: make[1], scene: make[2] };
    gl.bindVertexArray(gl.createVertexArray());
    noise = surface(512, 512, { repeat: true });
    empty = surface(1, 1, { data: new Uint8Array(4) });
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, noise, 0);
    gl.viewport(0, 0, 512, 512);
    gl.useProgram(make[0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    gl.deleteProgram(make[0]);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    target = gl.createFramebuffer();
    banks = more = fine = pets = null;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    slowDevice = softHardware.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
  }
  try {
    build();
  } catch (err) {
    console.warn('Realm disabled', err.message);
    return off;
  }

  // Painted plates and relief maps. Keep the current pair and one step of history.
  const plates = new Map(),
    maps = new Map(),
    sprites = new Map();
  function forget(cache, limit, keep) {
    for (const [k, t] of cache) {
      if (cache.size <= limit) break;
      if (keep.includes(k)) continue;
      gl.deleteTexture(t.texture ?? t);
      cache.delete(k);
    }
  }
  async function load(url) {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  }
  async function loadMap(key) {
    if (maps.has(key)) return maps.get(key);
    const img = await load('/return/relief/' + key + '.webp?v=20.0.0');
    if (maps.has(key)) return maps.get(key);
    // Four grey sheets are stacked in one file, so no colour compression can mix them.
    const w = img.naturalWidth,
      h = img.naturalHeight / 4,
      el = document.createElement('canvas');
    el.width = w;
    el.height = h * 4;
    const c = el.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, 0, 0);
    const from = c.getImageData(0, 0, w, h * 4).data,
      to = new Uint8Array(w * h * 4),
      sheet = w * h * 4;
    for (let i = 0; i < sheet; i += 4) for (let j = 0; j < 4; j++) to[i + j] = from[i + j * sheet];
    const t = surface(w, h, { data: to, mirror: true });
    maps.set(key, t);
    return t;
  }
  function plateTexture(url, img) {
    if (!plates.has(url)) plates.set(url, surface(0, 0, { data: img, mip: true, mirror: true }));
    const t = plates.get(url);
    plates.delete(url);
    plates.set(url, t);
    return t;
  }
  function sprite(name) {
    const s = sprites.get(name);
    if (s) return s.texture ? s : null;
    sprites.set(name, {});
    load('/return/art/' + name + '.webp?v=16.0.0')
      .then((img) => {
        if (lost) return;
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        const texture = surface(0, 0, { data: img, mip: true });
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        sprites.set(name, { texture, ratio: img.naturalHeight / img.naturalWidth });
      })
      .catch(() => {});
    return null;
  }

  let scene = null, // { url, key, texture, old, blend, conf, size }
    veil = 0,
    veilFrom = 0,
    veilTo = 0,
    veilAt = 0,
    veilFor = 1,
    clock = 0,
    lastMs = 0;
  const trail = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0, r: 90 }));
  let trailAt = 0,
    lastTouch = null;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const tiles = { key: '', cols: 0, on: new Float32Array(8), rising: new Float32Array(8) };

  // Lower internal resolution first. Turn the layer off only as a last resort.
  const levels = [
    [1, 0.5],
    [0.8, 0.42],
    [0.64, 0.34],
    [0.5, 0.26],
  ];
  let level = 0,
    sample = 0,
    frames = 0,
    grace = 0,
    disabled = false;
  function measure(ms) {
    if (!sample || ms - lastMs > 400) {
      sample = ms;
      frames = 0;
      return;
    }
    frames++;
    if (ms - sample < 1100) return;
    const fps = (1000 * frames) / (ms - sample);
    sample = 0;
    if (ms < grace || veil > 0) return;
    if (fps < 26) {
      if (level < levels.length - 1) {
        level++;
        grace = ms + 900;
      } else if (fps < 17) {
        disabled = true;
        hide();
      }
    }
  }
  function hide() {
    canvas.classList.remove('live');
    api.active = false;
    veil = veilTo = 0;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    scene = null;
    hide();
    for (const c of [plates, maps, sprites]) c.clear();
    vista.lost();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    try {
      build();
      lost = false;
    } catch {
      disabled = true;
    }
  });

  function bind(p, unit, name, t) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t || empty);
    gl.uniform1i(U(p, name), unit);
  }
  function camera(p, S) {
    const size = scene.size,
      span = scene.span;
    gl.uniform4f(U(p, 'uCam'), S.x, S.y, S.k, innerHeight);
    gl.uniform4f(U(p, 'uBox'), (1672 - span) / 2, 0, span, 941);
    gl.uniform2f(U(p, 'uSize'), size[0], size[1]);
    gl.uniform1f(U(p, 'uT'), clock);
  }
  let smokeW = 0,
    smokeH = 0;
  function targets(w, h) {
    if (banks && smokeW === w && smokeH === h) return;
    for (const t of [banks, more]) if (t) gl.deleteTexture(t);
    banks = surface(w, h);
    more = surface(w, h);
    smokeW = w;
    smokeH = h;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, banks, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, more, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  }
  const flat = (list, n) => {
    const v = new Float32Array(n * 4);
    list.slice(0, n).forEach((row, i) => v.set(row.slice(0, 4), i * 4));
    return v;
  };
  // The guardians on duty join the painting. Their sheet is a plain canvas.
  function company(S, dt) {
    const conf = scene.conf,
      [w, h] = scene.size;
    if (S.cursor && api.now - S.cursor.at < 4)
      S.vistaCursor = [
        (((S.cursor.x - S.x) / S.k - (1672 - scene.span) / 2) / scene.span) * w,
        ((S.cursor.y - S.y) / S.k / 941) * h,
      ];
    else S.vistaCursor = null;
    const list = gather(S, conf, w, api.now, dt);
    // World boxes let a visitor touch the same animals.
    const k = scene.span / w;
    S.vista = list.map((p) => ({
      slot: p.slot,
      species: p.species,
      x: (1672 - scene.span) / 2 + p.x * k,
      y: p.y * k * (941 / h / k),
      r: p.d * k * 0.46,
    }));
    if (!list.length) return list;
    const sheet = paint(S, list, (S.k * scene.span * (canvas.width / innerWidth)) / w);
    if (sheet) {
      gl.activeTexture(gl.TEXTURE0);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (!pets || petSize !== sheet.width) {
        if (pets) gl.deleteTexture(pets);
        pets = surface(sheet.width, sheet.width);
        petSize = sheet.width;
      }
      gl.bindTexture(gl.TEXTURE_2D, pets);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
    return list;
  }
  // Visitors beyond the palace: a whale of the clouds, then a sky barge.
  function visitor(S) {
    const v = scene.conf.visitor;
    if (!v || S.calm || S.climate === 5) return null;
    const lap = 76,
      n = floor((clock + v.offset) / lap),
      u = ((clock + v.offset) % lap) / 46;
    if (u > 1) return null;
    const whale = n % 2 === 0 && !v.boats && S.species >= 0 && S.species !== 6;
    const s = sprite(whale ? 'beast6-1' : 'barge');
    if (!s) return null;
    const w = v.width * (whale ? 1 : 0.42),
      dir = whale || floor(n / 2) % 2 ? 1 : -1,
      x = dir > 0 ? v.to + (v.from - v.to) * (1 - u) : v.from + (v.to - v.from) * (1 - u);
    return {
      s,
      box: [x, v.y + (whale ? 0 : v.width * 0.05) + sin(clock * 0.42) * v.width * 0.018, w, w * s.ratio],
      look: [smooth(u * 9) * smooth((1 - u) * 9), dir, whale ? 0 : 1, whale ? 0.05 : 0.004],
    };
  }
  // Light and wind change over a few seconds with the painting, not in one frame.
  let drifted = 23,
    mood = null,
    moodPlace = null;
  function blendTone(S, dt) {
    const next = toneFor(S, scene.key);
    if (!mood || moodPlace !== scene.place || S.calm) {
      mood = next;
      moodPlace = scene.place;
      return mood;
    }
    const k = 1 - exp(-dt * 1.9),
      mix = (a, b) =>
        typeof b === 'number' && typeof a === 'number'
          ? a + (b - a) * k
          : Array.isArray(b) && Array.isArray(a)
            ? b.map((v, i) => mix(a[i] ?? v, v))
            : b;
    mood = Object.fromEntries(Object.entries(next).map(([key, v]) => [key, mix(mood[key], v)]));
    return mood;
  }
  function draw(S, dpr, dt) {
    const conf = scene.conf,
      tone = blendTone(S, dt),
      [full, part] = levels[level];
    const W = max(1, Math.round(innerWidth * dpr * full)),
      H = max(1, Math.round(innerHeight * dpr * full));
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const q = min(part, 980 / max(innerWidth, innerHeight));
    targets(max(2, Math.ceil(innerWidth * q)), max(2, Math.ceil(innerHeight * q)));
    const amount = tone.amount * ([1.18, 0, 0.6, 1.6][S.prefs.haze ?? 0] ?? 1.18);
    const rows = conf.banks.map((b, i) => [b[0], b[1], b[2], min(1, b[3] * amount * (i === 2 ? tone.lake : 1))]);
    const bankData = flat(rows, 4);

    const team = company(S, dt);
    const big = !!S.grand && scene.place === 0 && vista.ready(S.mapTall);
    if (big) vista.weather(S, dt, tone);
    let p = programs.smoke;
    gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, smokeW, smokeH);
    camera(p, S);
    gl.uniform1f(U(p, 'uPx'), innerHeight / smokeH);
    gl.uniform2f(U(p, 'uView'), innerWidth, innerHeight);
    gl.uniform4fv(U(p, 'uBank'), bankData);
    gl.uniform4fv(
      U(p, 'uFlow'),
      flat(
        conf.banks.map((b) => b.slice(4)),
        4,
      ),
    );
    const plumes = conf.plumes || [];
    gl.uniform1i(U(p, 'uPlumes'), S.prefs.haze === 1 ? 0 : plumes.length);
    gl.uniform4fv(U(p, 'uPlume'), flat(plumes, 8));
    const wide = new Float32Array(8);
    plumes.forEach((e, i) => (wide[i] = e[4]));
    gl.uniform1fv(U(p, 'uPlumeW'), wide);
    const sun = tone.sun || conf.sun;
    gl.uniform4f(U(p, 'uSun'), ...(sun && !S.calm ? [sun[0], sun[1], sun[2] * tone.ray * sunStrength(S), sun[3]] : [0, 0, 0, 1]));
    gl.uniform1f(U(p, 'uOpen'), sun?.[4] || 0.17);
    gl.uniform4fv(
      U(p, 'uTrail'),
      flat(
        trail.map((o) => [o.x, o.y, o.z, o.r]),
        8,
      ),
    );
    gl.uniform1f(U(p, 'uVeil'), veil);
    gl.uniform1f(U(p, 'uWind'), tone.wind);
    gl.uniform1f(U(p, 'uDrift'), S.calm ? clock : (drifted += dt * tone.wind));
    bind(p, 0, 'uNoise', noise);
    bind(p, 1, 'uImg', scene.texture);
    bind(p, 2, 'uMap', scene.map);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    if (big) {
      vista.thrift = max(0, level - 1);
      vista.back(S, clock, lean, flash(S));
      // The lake shader is the dearest one. It only runs where the lake is.
      const r = W / innerWidth,
        half = scene.span / 2 + spread(S.mapTall),
        x0 = max(0, floor((S.x + (836 - half) * S.k) * r)),
        x1 = min(W, Math.ceil((S.x + (836 + half) * S.k) * r)),
        y0 = max(0, floor(H - (S.y + 941 * S.k) * r)),
        y1 = min(H, Math.ceil(H - S.y * r));
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x0, y0, max(0, x1 - x0), max(0, y1 - y0));
    }
    p = programs.scene;
    gl.useProgram(p);
    gl.uniform1f(U(p, 'uGrand'), big ? 1 : 0);
    gl.uniform1f(U(p, 'uExt'), spread(S.mapTall) / scene.span);
    bind(p, 9, 'uMatte', big ? vista.matte(S.mapTall) : null);
    camera(p, S);
    gl.uniform1f(U(p, 'uDpr'), H / innerHeight);
    gl.uniform2f(U(p, 'uView'), innerWidth, innerHeight);
    bind(p, 0, 'uNoise', noise);
    bind(p, 1, 'uImg', scene.texture);
    bind(p, 2, 'uOld', scene.old);
    const sharp = tiles.key && tiles.key === scene.art && S.zoom >= 1.38;
    bind(p, 3, 'uFine', sharp ? fine : null);
    bind(p, 4, 'uMap', scene.map);
    bind(p, 5, 'uBanks', banks);
    bind(p, 6, 'uMore', more);
    const guest = visitor(S);
    bind(p, 7, 'uSprite', guest?.s.texture);
    gl.uniform2f(U(p, 'uGrid'), sharp ? tiles.cols : 0, sharp ? 8 / tiles.cols : 0);
    gl.uniform1fv(U(p, 'uTile'), tiles.on);
    gl.uniform1f(U(p, 'uMix'), scene.old ? scene.blend : 0);
    gl.uniform1f(U(p, 'uMotion'), S.calm ? 0 : 1);
    gl.uniform4fv(U(p, 'uBank'), bankData);
    gl.uniform3fv(U(p, 'uShade'), tone.shade);
    gl.uniform3fv(U(p, 'uLit'), tone.lit);
    gl.uniform3fv(U(p, 'uRay'), tone.beam);
    gl.uniform4f(U(p, 'uAir'), tone.air, tone.guest, tone.pick, tone.lamp);
    gl.uniform3f(U(p, 'uGlow'), tone.bloom, tone.glint, S.calm ? 0 : tone.cast);
    gl.uniform2f(U(p, 'uPar'), lean.x * conf.depth, lean.y * conf.depth * 0.6);
    gl.uniform1f(U(p, 'uPivot'), conf.pivot);
    gl.uniform1f(U(p, 'uFlash'), flash(S));
    bind(p, 8, 'uPets', team.length ? pets : null);
    gl.uniform1i(U(p, 'uPetN'), team.length);
    gl.uniform1f(U(p, 'uPetCols'), cells(team.length));
    if (team.length) {
      gl.uniform4fv(
        U(p, 'uPetBox'),
        flat(
          team.map((a) => [a.x, a.y, a.d * reach, a.haze]),
          4,
        ),
      );
      gl.uniform4fv(
        U(p, 'uPetLook'),
        flat(
          team.map((a) => [a.alpha, a.order, a.z, 0]),
          4,
        ),
      );
      const feet = new Float32Array(8);
      team.forEach((a, i) => {
        feet[i * 2] = a.y + a.d * a.ratio * (a.air ? 0.52 : 0.43) + a.move.leap * a.d * 0.1;
        feet[i * 2 + 1] = a.air ? 0.42 : 0.95;
      });
      gl.uniform2fv(U(p, 'uPetFoot'), feet);
    }
    gl.uniform2f(U(p, 'uSunAt'), ...(sun ? [sun[0], sun[1]] : [scene.size[0] / 2, -200]));
    gl.uniform4f(U(p, 'uBeast'), ...(guest?.box || [0, 0, 1, 1]));
    gl.uniform4f(U(p, 'uBeastB'), ...(guest?.look || [0, 1, 0, 0]));
    const halo = conf.halo;
    const breath = halo ? sunStrength(S) * tone.halo * (halo[4] ?? 1) * (0.9 + 0.1 * sin(clock * 0.41)) * (big ? 0.24 : 1) : 0;
    gl.uniform4f(U(p, 'uHalo'), ...(halo ? halo.slice(0, 3) : [0, 0, 1]), breath);
    gl.uniform3fv(U(p, 'uHaloC'), tone.aura);
    gl.uniform2f(U(p, 'uHorizon'), halo?.[3] || 0.2, conf.visitor?.depth || 0.17);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (big) {
      gl.disable(gl.SCISSOR_TEST);
      vista.front(S, clock, more, veil);
    }
  }
  // Matches the bolt drawn on the weather canvas, so the clouds light from within.
  function flash(S) {
    if (S.climate !== 5 || S.calm || S.prefs.quiet) return 0;
    if (S.scene) {
      if (S.scene === 16 && S.prefs.door) return 0;
      const strength = [4,5,7,8,13,18,22].includes(S.scene) ? .13 : .33;
      return strength * Math.exp(-(((api.now+6.15)%7.4-.31)**2)*23);
    }
    const z = (api.now + 6) % 12;
    return z > 0.52 ? 0 : 0.42 * sin((z / 0.52) * Math.PI) ** 2;
  }

  const api = {
    active: false,
    now: 0,
    usable: () => !lost && !disabled && !slowDevice,
    ready: (url) => !!scene && scene.url === url,
    grand: (tall) => api.usable() && vista.ready(tall),
    async prepare(key, S) {
      if (!api.usable() || !relief[key]) return false;
      try {
        await Promise.all([loadMap(key), S && key.endsWith('map') ? vista.prepare(S, key === 'tall-map') : 0]);
        return true;
      } catch {
        return false;
      }
    },
    // Accept a decoded painting. The same place in another light dissolves gently.
    async show(img, url, S) {
      const key = reliefKey(S);
      if (!api.usable() || !relief[key]) {
        scene = null;
        hide();
        return false;
      }
      let map;
      try {
        map = maps.get(key) || (await loadMap(key));
      } catch {
        scene = null;
        hide();
        return false;
      }
      if (lost) return false;
      const texture = plateTexture(url, img),
        span = S.mapTall ? (941 * 941) / 1672 : S.narrow ? 446 : 1672,
        same = scene && scene.place === S.scene && scene.span === span && scene.url !== url;
      scene = {
        url,
        key,
        map,
        texture,
        old: same ? scene.texture : null,
        blend: same ? 1 : 0,
        conf: relief[key],
        size: S.mapTall ? [941, 1672] : S.narrow ? [863, 1823] : [1672, 941],
        span,
        place: S.scene,
        art: url.match(/\/art\/((?:tall-)?(?:map|noon|night|dawn|storm|snow))\.webp/)?.[1] || '',
      };
      if (!same) {
        for (const o of trail) o.z = 0;
        lastTouch = null;
      }
      forget(plates, 3, [url]);
      forget(maps, 4, [key]);
      api.active = true;
      grace = performance.now() + 2200;
      return true;
    },
    hide,
    close(seconds = 0.6) {
      if (!api.active) return;
      veilFrom = veil;
      veilTo = 1;
      veilAt = performance.now();
      veilFor = seconds * 1000;
    },
    open(seconds = 1.6, from = veil) {
      veilFrom = from;
      veil = from;
      veilTo = 0;
      veilAt = performance.now();
      veilFor = seconds * 1000;
    },
    covered: () => veil,
    // Sharp tiles arrive separately while zoomed in.
    tile(key, id, img) {
      if (!api.active || lost) return;
      const tall = key.startsWith('tall-'),
        cols = tall ? 2 : 4,
        size = tall ? [1882, 3344] : [3344, 1882];
      if (size.some((n) => n > gl.getParameter(gl.MAX_TEXTURE_SIZE))) return;
      if (tiles.key !== key || !fine) {
        if (fine && tiles.cols !== cols) {
          gl.deleteTexture(fine);
          fine = null;
        }
        fine ??= surface(...size, { mirror: true });
        Object.assign(tiles, { key, cols });
        tiles.on.fill(0);
        tiles.rising.fill(0);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fine);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        (id % cols) * (size[0] / cols),
        floor(id / cols) * (size[1] / (8 / cols)),
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        img,
      );
      tiles.rising[id] = 1;
    },
    // Pointer in screen pixels. Its wake opens the mist and also turns the relief.
    touch(x, y, S) {
      lean.tx = (x / innerWidth) * 2 - 1;
      lean.ty = (y / innerHeight) * 2 - 1;
      if (!scene || S.calm) return;
      const px = (((x - S.x) / S.k - (1672 - scene.span) / 2) / scene.span) * scene.size[0],
        py = ((y - S.y) / S.k / 941) * scene.size[1];
      const dist = lastTouch ? Math.hypot(px - lastTouch[0], py - lastTouch[1]) : 99;
      if (dist < 26) return;
      lastTouch = [px, py];
      const o = trail[trailAt++ % 8];
      o.x = px;
      o.y = py;
      o.z = min(1, 0.45 + dist / 160);
      o.r = 74 / S.zoom ** 0.5;
    },
    settled: () => !api.active || level === levels.length - 1,
    frame(S, now, ms, dpr) {
      const dt = lastMs ? min(0.1, (ms - lastMs) / 1000) : 0;
      if (veilTo !== veil || veilFrom !== veilTo) {
        const u = (performance.now() - veilAt) / veilFor;
        veil = veilFrom + (veilTo - veilFrom) * smooth(u);
        if (u >= 1) veil = veilFrom = veilTo;
      }
      if (!api.active || !scene || lost) {
        lastMs = ms;
        return false;
      }
      // Reduced motion draws rarely on purpose. It says nothing about the device.
      if (S.calm) sample = 0;
      else measure(ms);
      lastMs = ms;
      if (!api.active) return false;
      api.now = now;
      clock = S.calm ? 41 : now + 23;
      for (const o of trail) o.z = max(0, o.z - dt * 0.42);
      const k = 1 - exp(-dt * 2.6);
      const drift = S.calm ? [0, 0] : [0.34 * sin(now * 0.16), 0.3 * sin(now * 0.12 + 1)];
      lean.x += ((S.calm ? 0 : lean.tx * 0.8 + drift[0]) - lean.x) * k;
      lean.y += ((S.calm ? 0 : lean.ty * 0.7 + drift[1]) - lean.y) * k;
      if (scene.old) {
        scene.blend = max(0, scene.blend - dt / 1.9);
        if (!scene.blend) scene.old = null;
      }
      for (let i = 0; i < 8; i++) tiles.on[i] = min(1, tiles.on[i] + tiles.rising[i] * dt * 5);
      draw(S, dpr, dt);
      canvas.classList.add('live');
      return true;
    },
  };
  return api;
}
