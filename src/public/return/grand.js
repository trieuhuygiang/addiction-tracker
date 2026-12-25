// Cửu Trùng Thiên. The sect no longer ends at the edge of its painting: a nine-storey palace,
// cliff cities, ranges and a sea of cloud stand around it on planes of different depth.
// World units are those of the original 1672 x 941 panorama. A plane with depth f moves f
// times as much as the lake when the camera moves, so a journey through it feels vast.
const { sin, cos, min, max, exp, PI } = Math;
export const bounds = (tall) => (tall ? { x: 546, y: -1430, w: 580, h: 2830 } : { x: -800, y: -600, w: 3272, h: 1840 });
const A = 'uniform vec4 uR,uG,uB;'; // colour of the hour, learned from the six paintings
const VERT = `#version 300 es
uniform vec4 uBox;uniform vec3 uTurn;uniform vec2 uView;out vec2 u;out vec2 s;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=q;vec2 h=(q-.5)*uBox.zw;
 h=mat2(uTurn.x,uTurn.y,-uTurn.y,uTurn.x)*h;vec2 p=uBox.xy+uBox.zw*.5+h;s=p/uView;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0,1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;
in vec2 u;in vec2 s;out vec4 o;uniform float uT;uniform sampler2D uNoise;uniform vec2 uPx;
// uPx: the share of the plane under one screen pixel. The level of detail is worked out from it,
// because a card cannot work it out inside a branch (see realm.js).
vec4 noise(vec2 q,vec2 k){k*=uPx*512.;return textureLod(uNoise,q,log2(max(k.x,k.y)));}
`;
const LAYER = `${HEAD}${A}
uniform sampler2D uTex;uniform vec4 uLook;uniform vec3 uHaze,uShade,uLit,uLamp;uniform vec2 uSize;
uniform vec4 uFall[6];uniform int uFalls;uniform float uFlip,uSeed,uMotion,uNight,uSway,uCrisp,uTexW;
// uLook: kind (0 painting, 1 cloud), haze, opacity, churn
vec4 pick(vec2 p){vec2 q=vec2(uFlip>0.?1.-p.x:p.x,p.y);vec2 e=step(vec2(0),q)*step(q,vec2(1));return textureLod(uTex,q,log2(uTexW*uPx.x))*e.x*e.y;}
void main(){
 vec2 p=u;
 if(uLook.w>0.&&uMotion>0.){vec2 a=noise(p*vec2(.62,.40)+vec2(uSeed-uT*.0060,uT*.0042),vec2(.62,.40)).rg-.5,b=noise(p*vec2(1.7,1.2)+vec2(uSeed+uT*.0096,-uT*.0078),vec2(1.7,1.2)).gr-.5;p+=(a*.055+b*.020)*uLook.w;}
 vec4 c=pick(p);
 if(c.a<.004)discard;
 if(uLook.x>1.5){o=vec4(c.rgb*uLook.z*uNight*(.90+.10*sin(uT*2.3+p.x*61.)*sin(uT*1.7+p.y*47.)),0.);return;}
 vec3 k=c.rgb/c.a;
 if(uLook.x<.5){
  // An enlarged picture gets back the edge that the enlargement took from it.
  if(uCrisp>0.&&c.a>.9){vec2 q=vec2(uFlip>0.?1.-p.x:p.x,p.y);vec4 z=textureLod(uTex,q,1.6);if(z.a>.8)k=clamp(k+(k-z.rgb/z.a)*uCrisp,0.,1.);}
  if(uMotion>0.){
   // Leaves and blossom give way to the wind. Stone and timber stay.
   float leaf=smoothstep(.03,.16,max(k.g-k.r,(k.r-k.g)*step(k.g,k.b)))*smoothstep(.02,.10,k.g-k.b+.12)*uSway;
   if(leaf>.02){float g=noise(p*.35-vec2(uT*.03,0),vec2(.35)).a;vec2 w=vec2(sin(uT*1.3+p.x*37.+p.y*21.),.5*sin(uT*1.7+p.x*29.))*(.4+g)*leaf*1.6/uSize;vec4 z=pick(p+w);if(z.a>.4)k=mix(k,z.rgb/z.a,leaf);}
   for(int i=0;i<uFalls;i++){vec4 f=uFall[i];vec2 h=(p-f.xy)/f.zw;if(abs(h.x)>1.||abs(h.y)>1.)continue;
    float white=smoothstep(.42,.70,min(k.r,min(k.g,k.b)))*smoothstep(.34,.18,max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)));
    float m=white*smoothstep(1.,.72,abs(h.x))*smoothstep(1.,.86,abs(h.y));if(m<.02)continue;
    float a=fract(uT*.62+uSeed),b=fract(a+.5);float v=30./uSize.y;
    vec4 A=pick(p-vec2(0,v*(a-.5))),B=pick(p-vec2(0,v*(b-.5)));vec3 w=mix(A.rgb/max(A.a,.2),B.rgb/max(B.a,.2),abs(2.*a-1.));
    float str=noise(vec2(p.x*uSize.x*.014,p.y*uSize.y*.0017-uT*.20),uSize*vec2(.014,.0017)).b*noise(vec2(p.x*uSize.x*.031+.3,p.y*uSize.y*.0033-uT*.29),uSize*vec2(.031,.0033)).r;
    k=mix(k,w+(str-.20)*.75*vec3(.92,1.,1.06),m);}
  }
  float warm=smoothstep(.22,.58,k.r-k.b)*smoothstep(.62,.92,k.r);
  vec4 q=vec4(k,1);vec3 g=vec3(dot(uR,q),dot(uG,q),dot(uB,q));
  float fl=.86+.14*noise(p*3.+vec2(uT*.07,uT*.11),vec2(3.)).r;
  g=mix(g,k*vec3(1.08,.92,.72)*fl,warm*uNight);
  // Gold leaf catches a slow gleam.
  float gilt=smoothstep(.20,.46,k.r-k.b)*smoothstep(.52,.82,k.r);float band=pow(.5+.5*sin((p.x*uSize.x*.62+p.y*uSize.y)*.0085-uT*.55),16.)*uMotion;
  g+=gilt*band*vec3(1.,.86,.55)*.42;
  float sunk=smoothstep(.55,1.,p.y)*.35;
  k=mix(g,uHaze,clamp(uLook.y+sunk*uLook.y*1.6,0.,1.));
 }else{
  float l=clamp((dot(k,vec3(.3,.5,.2))-.60)*2.35,0.,1.);l=l*l*(3.-2.*l);
  k=mix(uShade,uLit,l);k=mix(k,uHaze,uLook.y);
  // A bank of cloud never ends at the edge of its picture.
  vec2 e=smoothstep(0.,.07,u)*smoothstep(0.,.07,1.-u);c.a*=e.x*e.y;
 }
 o=vec4(k,1)*c.a*uLook.z;
}`;
const SKY = `${HEAD}${A}
uniform sampler2D uTex,uOld;uniform vec2 uView;uniform vec4 uCam,uHalo,uSun;uniform vec3 uHaze,uGold,uHigh;uniform float uMix,uStars,uMotion,uFlash,uPower;
// uCam: world position of the top left corner, world units across, and down.
void main(){
 vec2 W=uCam.xy+s*uCam.zw;vec2 q=(W-vec2(836.,uSun.y))/vec2(uSun.z,uSun.w);q.x+=.5;
 vec2 d=vec2(0);if(uMotion>0.){vec2 a=textureLod(uNoise,q*vec2(.5,.42)+vec2(-uT*.0021,uT*.0012),0.).rg-.5;d=a*vec2(.030,.022)*(1.-uStars*.75);}
 vec2 r=vec2(q.x+d.x,q.y+d.y);r.x=abs(fract(r.x*.5+.5)*2.-1.);r.x=1.-r.x;r.x=clamp(q.x+d.x,.002,.998);
 float lod=log2(1536.*uCam.z*uPx.x/uSun.z);vec3 c=textureLod(uTex,clamp(r,.002,.998),lod).rgb;if(uMix>0.)c=mix(c,textureLod(uOld,clamp(r,.002,.998),lod).rgb,uMix);
 c=mix(c,uHigh,smoothstep(.10,-.12,q.y)*.55);
 c=mix(c,uHaze,smoothstep(.60,1.02,q.y));
 if(uStars>0.&&uMotion>0.){vec2 g=W*.030;vec2 id=floor(g),f=fract(g);float a=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),b=fract(a*91.7);vec2 e=(f-vec2(.2+.6*a,.2+.6*b))/.030;
  float tw=pow(.5+.5*sin(uT*(.8+b*2.)+a*40.),4.);float st=exp(-dot(e,e)*.55)+.35*exp(-abs(e.x)*1.4-abs(e.y)*9.)+.35*exp(-abs(e.y)*1.4-abs(e.x)*9.);c+=vec3(.85,.92,1.)*st*tw*step(.70,a)*uStars*(1.-smoothstep(.45,.85,q.y));
  float n=floor(uT/9.),z=fract(uT/9.)*9.;if(z<1.1){vec2 S0=vec2(836.+(fract(sin(n*7.1)*91.)-.5)*1900.,uSun.y+140.+fract(sin(n*3.7)*37.)*260.),D=normalize(vec2(-1.,.42));vec2 e2=W-(S0+D*z*620.);float along=dot(e2,-D),off=abs(dot(e2,vec2(D.y,-D.x)));c+=vec3(1.,.95,.82)*exp(-off*.55)*smoothstep(0.,8.,along)*exp(-along*.011)*sin(z/1.1*3.1416)*uStars;}}
 // The light of the sect rises behind the highest roof.
 vec2 p=(W-uHalo.xy)/uHalo.z;float l=length(p),th=atan(p.y,p.x)/6.2831853;
 float n1=textureLod(uNoise,vec2(th*2.+uT*.0016,.31+uT*.0014),0.).r,n2=textureLod(uNoise,vec2(th*5.-uT*.0021,.72+uT*.0011),0.).g,n3=textureLod(uNoise,vec2(th*13.+uT*.0013,.13),0.).r;
 float beam=smoothstep(.40,.68,n1*.58+n2*.46)*exp(-l*l/(.5+3.2*n2))*smoothstep(.0,.3,l),fine=smoothstep(.5,.86,n3)*exp(-l*1.4)*smoothstep(.05,.3,l);
 float a=min((exp(-l*l*7.)*.85+exp(-l*l*1.6)*.30+beam*.72+fine*.36)*uHalo.w*uPower,1.);
 vec3 deep=uGold*vec3(1.,.66,.26),gold=mix(deep,uGold,smoothstep(.10,.9,a));
 vec3 warm=mix(uGold*vec3(1.,.90,.70),vec3(1.,.97,.84),smoothstep(.35,1.,a));c=mix(c,max(c*vec3(1.,1.,.8),warm),min(a*1.1,1.));c+=gold*a*a*.16;
 c+=uFlash*vec3(.42,.5,.85)*.6;
 o=vec4(min(c,vec3(1)),1);
}`;
// Procedural vapour and shafts of light, painted between the planes.
const AIR = `${HEAD}
uniform int uKind;uniform vec3 uShade,uLit,uGold;uniform vec4 uMistK;uniform vec2 uSize;uniform float uMotion;
void main(){
 if(uKind==0){
  vec2 P=u*uSize;vec2 K=uSize*vec2(.00105,.0019)*uMistK.y;vec2 a=noise(P*.00060+vec2(uMistK.x-uT*.0032,uT*.0021),uSize*.0006).rg-.5;vec2 q=P*vec2(.00105,.0019)*uMistK.y+a*.11+vec2(uMistK.x-uT*.0098*uMistK.z,uT*.0014);
  vec2 b=(noise(P*.0031+vec2(uT*.004,-uT*.006),uSize*.0031).gr-.5)*.030;
  float big=noise(q,K).r,mid=noise(q*2.3+b,K*2.3).g,fine=noise(q*5.1+b*2.+vec2(-uT*.004,0),K*5.1).r,tiny=noise(q*11.+b*3.,K*11.).g;
  float n=big*.46+mid*.28+fine*.17+tiny*.09;vec2 up=vec2(-.012,-.026);
  float m=noise(q+up,K).r*.46+noise(q*2.3+b+up,K*2.3).g*.28+noise(q*5.1+b*2.+up*.8+vec2(-uT*.004,0),K*5.1).r*.17+tiny*.09;
  vec2 e=(u-.5)*2.;float fall=smoothstep(1.,.10,abs(e.x))*smoothstep(1.,.05,abs(e.y));
  float v=smoothstep(.52,.90,n*.80+fall*.48)*smoothstep(0.,.35,fall)*uMistK.w;
  float l=clamp(.70+(m-n)*1.9+(fine-.5)*.22-e.y*.14,0.,1.);o=vec4(mix(uShade,uLit,l),1)*v;
 }else{
  vec2 p=vec2((u.x-.5)*uSize.x,(u.y+.04)*uSize.y)/uSize.y;float th=atan(p.x,p.y),l=length(p);
  float n=textureLod(uNoise,vec2(th*.62+uT*.0032,uT*.0045),0.).r*.62+textureLod(uNoise,vec2(th*1.9-uT*.0040,.4+uT*.003),0.).g*.46;
  float b=smoothstep(.47,.74,n)*smoothstep(1.25,.85,abs(th))*smoothstep(.04,.26,l)*exp(-l*1.15)*smoothstep(1.,.62,l);
  vec2 P=u*uSize;vec2 g=P*vec2(.022,.016)+vec2(.3*sin(uT*.3+P.y*.01),uT*.17);vec2 id=floor(g),f=fract(g);float r1=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),r2=fract(r1*91.7);vec2 d=(f-vec2(.2+.6*r1,.2+.6*r2))/vec2(.022,.016);
  float mote=exp(-dot(d,d)/(1.4+5.*r2))*step(.62,r1)*pow(.5+.5*sin(uT*(1.+r2*1.6)+r1*40.),2.)*smoothstep(1.,.3,l)*smoothstep(.04,.2,l)*uMotion;
  vec3 c=uGold*(b*.62+mote*1.2)*uMistK.w;o=vec4(c,0.);
 }}`;
// Clouds that close over one place and open above the next.
const VEIL = `${HEAD}uniform sampler2D uMore;uniform vec3 uShade,uLit;
void main(){vec4 m=textureLod(uMore,vec2(s.x,1.-s.y),0.);float r=smoothstep(.1,.95,m.r);o=vec4(mix(uShade*.92+.05,uLit,r),1)*m.b;}`;

// Where the paint lies in each full picture: left, top and width as shares of its width.
const trim = {
  son: [0.0042, 0.0042, 0.9925],
  rua: [0.0143, 0.0149, 0.964],
  dan: [0.0088, 0.0241, 0.9865],
  phong: [0.0, 0.0526, 0.9245],
  ngo: [0.0157, 0.0933, 0.9425],
  tran: [0.0034, 0.009, 0.9873],
  thap: [0.0063, 0.0376, 0.9825],
  vach: [0.0176, 0.0297, 0.9672],
  suon: [0.0136, 0.0051, 0.9593],
  dao: [0.0, 0.0, 1.0],
  tung: [0.0, 0.0, 0.9475],
  da2: [0.0052, 0.019, 0.9747],
  bien: [0.0226, 0.0165, 0.9547],
  may1: [0.0762, 0.0, 0.9159],
  may2: [0.0452, 0.0143, 0.8905],
  may3: [0.0247, 0.0938, 0.9062],
  may4: [0.0304, 0.0372, 0.9307],
  nui1: [0.0215, 0.0323, 0.9677],
  nui2: [0.0038, 0.0308, 0.6327],
  nui3: [0.0936, 0.1315, 0.8984],
  barge: [0, 0, 1],
};
// name, x, y, width, depth, then options. Order is from the horizon to the viewer.
//   haze  air between the plane and the viewer     falls  waterfalls [x, y, half w, half h] in the picture
//   bob   gentle rise of a floating island         sail   crossing of a cloud [from, to, seconds, start]
//   veil  a cloud that gives way when the visitor comes near
// Everything that can be entered stands at depth 1, so its name never drifts away from it.
const falls = {
  vach: [
    [0.218, 0.352, 0.032, 0.155],
    [0.873, 0.247, 0.03, 0.15],
    [0.705, 0.638, 0.045, 0.29],
    [0.355, 0.69, 0.026, 0.15],
    [0.085, 0.49, 0.022, 0.1],
  ],
  suon: [
    [0.34, 0.415, 0.034, 0.085],
    [0.345, 0.735, 0.11, 0.13],
    [0.7, 0.69, 0.04, 0.08],
    [0.725, 0.905, 0.026, 0.09],
  ],
  da2: [
    [0.48, 0.55, 0.06, 0.16],
    [0.36, 0.52, 0.02, 0.09],
  ],
  rua: [
    [0.3, 0.8, 0.052, 0.17],
    [0.17, 0.8, 0.032, 0.14],
    [0.49, 0.58, 0.022, 0.09],
  ],
  nui2: [[0.62, 0.6, 0.1, 0.26]],
  dao: [[0.7, 0.74, 0.085, 0.26]],
};
const wide = {
  back: [
    ['nui1', -620, -330, 900, 0.34, { haze: 0.46 }],
    ['nui1', 1420, -320, 900, 0.34, { haze: 0.46, flip: 1 }],
    ['nui2', 30, -420, 480, 0.44, { haze: 0.3 }],
    ['nui3', 1090, -330, 700, 0.48, { haze: 0.3 }],
    ['nui3', -110, -320, 700, 0.48, { haze: 0.3, flip: 1 }],
    ['may3', -640, -250, 1150, 0.42, { cloud: 1, op: 0.85, sail: [-420, 420, 190, 0.3] }],
    ['may3', 1080, -270, 1150, 0.42, { cloud: 1, op: 0.85, flip: 1, sail: [360, -360, 210, 0.55] }],
    ['dao', 330, -470, 150, 0.5, { bob: 9, haze: 0.16 }],
    ['dao', 1215, -535, 120, 0.46, { bob: 7, haze: 0.22, flip: 1 }],
    ['light'],
    ['thap', 196, -560, 1280, 0.72, { haze: 0.07, night: 1 }],
    ['rays'],
    ['may2', 120, -92, 660, 0.76, { cloud: 1, sail: [-50, 50, 60, 0.1] }],
    ['may2', 850, -72, 660, 0.76, { cloud: 1, flip: 1, sail: [50, -50, 66, 0.4] }],
    ['mist', 836, 20, 1700, 0.8, { h: 310, op: 0.95 }],
    ['may1', 380, 40, 700, 0.84, { cloud: 1, sail: [-24, 24, 70, 0.3] }],
    ['may1', 640, 62, 700, 0.84, { cloud: 1, flip: 1, sail: [24, -24, 76, 0.8] }],
    ['suon', -800, -430, 1240, 0.9, { haze: 0.05, night: 1 }],
    ['vach', 1330, -440, 1190, 1, { haze: 0.05, night: 1 }],
    ['mist', -300, 430, 1000, 0.94, { h: 420, op: 0.75 }],
    ['mist', 2000, 430, 1000, 1, { h: 420, op: 0.75 }],
    ['bien', -1060, 330, 1420, 0.96, { cloud: 1, churn: 0.16, haze: 0.3 }],
    ['bien', 1360, 330, 1420, 0.98, { cloud: 1, churn: 0.16, haze: 0.3, flip: 1 }],
    ['may4', -900, 150, 860, 0.97, { cloud: 1, flip: 1, sail: [-24, 24, 70, 0.2] }],
    ['may4', 1760, 190, 860, 1, { cloud: 1, sail: [24, -24, 76, 0.6] }],
    ['barge', 0, 210, 210, 0.98, { sail: [-1000, 300, 92, 0.12], pass: 1, bob: 7, still: 1, night: 1 }],
    ['may2', -60, 236, 380, 0.98, { cloud: 1, op: 0.95, sail: [-1000, 300, 92, 0.12], pass: 1, bob: 4 }],
    ['rua', -790, 330, 640, 1, { night: 0.6 }],
    ['may1', -820, 545, 760, 1, { cloud: 1, sail: [-14, 14, 52, 0.4] }],
    ['may1', 1780, 640, 900, 1, { cloud: 1, flip: 1, sail: [14, -14, 57, 0.1] }],
  ],
  front: [
    ['mist', 1740, 580, 620, 1, { h: 260, op: 0.8, veil: 1 }],
    ['ngo', -190, 95, 360, 1, { haze: 0.02 }],
    ['mist', -60, 560, 560, 1, { h: 210, op: 0.9, veil: 1 }],
    ['dan', 1560, 190, 700, 1, { night: 0.5 }],
    ['da2', -400, 560, 480, 1, { sway: 1 }],
    ['da2', 1600, 560, 430, 1, { flip: 1, sway: 1 }],
    ['may4', -480, 720, 620, 1.02, { cloud: 1, sail: [-16, 16, 58, 0.35] }],
    ['may4', 1540, 700, 620, 1.02, { cloud: 1, flip: 1, sail: [16, -16, 62, 0.1] }],
    ['dao', -170, 640, 190, 1, { bob: 11, flip: 1 }],
    ['mist', -160, 960, 900, 1.02, { h: 300, op: 0.9 }],
    ['mist', 1850, 980, 900, 1.02, { h: 300, op: 0.9 }],
    ['phong', -800, 560, 560, 1, { sway: 1, night: 0.9 }],
    ['tran', 1690, 790, 640, 1, { sway: 0 }],
    ['may1', -350, 860, 800, 1.04, { cloud: 1, sail: [-18, 18, 50, 0.7] }],
    ['may1', 1230, 860, 800, 1.04, { cloud: 1, flip: 1, sail: [18, -18, 54, 0.2] }],
    ['may1', -840, 1010, 900, 1.06, { cloud: 1, sail: [-20, 20, 46, 0.2] }],
    ['may1', 1560, 1010, 1000, 1.06, { cloud: 1, flip: 1, sail: [20, -20, 49, 0.6] }],
    ['may4', -160, 980, 600, 1.04, { cloud: 1 }],
    ['may4', 1250, 980, 600, 1.04, { cloud: 1, flip: 1 }],
    ['son', 286, 516, 1100, 1, { night: 0, sway: 0.35 }],
    ['son-den', 286, 516, 1100, 1, { like: 'son', glow: 1 }],
    ['mist', 150, 1190, 760, 1.05, { h: 220, op: 0.95 }],
    ['mist', 1522, 1190, 760, 1.05, { h: 220, op: 0.95 }],
    ['barge', 0, 690, 300, 1.06, { sail: [2480, 1560, 118, 0.58], pass: 1, bob: 9, still: 1, flip: 1, night: 1 }],
    ['may2', -70, 712, 470, 1.06, { cloud: 1, op: 0.95, sail: [2480, 1560, 118, 0.58], pass: 1, bob: 5, flip: 1 }],
    ['may2', 0, 260, 900, 1.3, { cloud: 1, op: 0.55, sail: [-1900, 2100, 104, 0.1], pass: 1 }],
    ['may3', 0, -120, 1200, 1.25, { cloud: 1, op: 0.45, sail: [2300, -2100, 138, 0.62], pass: 1 }],
    ['tung', -830, -612, 840, 1.35, { sway: 1, veil: 1 }],
  ],
};
// On an upright screen the sect is a climb: the great gate and the lake at the foot, the golden hall,
// the spirit peaks on a sea of cloud, and the ninth heaven at the very top. One screen shows less than
// half of it, so everything in it can be large. Places are written as they are seen when they stand
// in the middle of the screen; `climb` moves each plane to where its parallax needs it.
const footing = 640;
const climb = ([name, x, y, w, f, o]) => {
  if (f === undefined || f === 1) return [name, x, y, w, f, o];
  const mid = name === 'mist' ? 0 : w * 0.24;
  return [name, x, footing + (y + mid - footing) * f - mid, w, f, o];
};
const tallPlan = {
  back: [
    ['nui1', 440, -1390, 420, 0.7, { haze: 0.42 }],
    ['nui1', 820, -1380, 420, 0.7, { haze: 0.42, flip: 1 }],
    ['nui2', 500, -1300, 250, 0.74, { haze: 0.26 }],
    ['nui2', 930, -1300, 250, 0.74, { haze: 0.26, flip: 1 }],
    ['may3', 480, -1290, 560, 0.72, { cloud: 1, op: 0.85, sail: [-190, 190, 170, 0.3] }],
    ['dao', 1000, -1345, 98, 0.78, { bob: 9, haze: 0.05 }],
    ['dao', 556, -1290, 74, 0.76, { bob: 7, haze: 0.12, flip: 1 }],
    ['light'],
    ['thap', 436, -1270, 800, 0.84, { haze: 0.02, night: 1 }],
    ['rays'],
    ['may2', 470, -945, 380, 0.86, { cloud: 1, sail: [-24, 24, 60, 0.1] }],
    ['may2', 822, -938, 390, 0.86, { cloud: 1, flip: 1, sail: [24, -24, 66, 0.4] }],
    ['mist', 836, -890, 820, 0.88, { h: 130, op: 0.8 }],
    ['suon', 326, -1010, 440, 0.92, { haze: 0.02, night: 1 }],
    ['nui3', 560, -800, 560, 0.7, { haze: 0.34 }],
    ['vach', 836, -900, 440, 1, { haze: 0.01, night: 1 }],
    ['may1', 440, -720, 420, 0.96, { cloud: 1, sail: [-14, 14, 50, 0.2] }],
    ['mist', 690, -690, 680, 0.94, { h: 130, op: 0.7 }],
    ['nui2', 600, -640, 230, 0.8, { haze: 0.26, flip: 1 }],
    ['nui1', 800, -560, 440, 0.7, { haze: 0.44 }],
    ['may3', 560, -560, 640, 0.8, { cloud: 1, op: 0.9, flip: 1, sail: [120, -120, 150, 0.7] }],
    ['rua', 524, -610, 390, 1, { night: 0.6 }],
    ['dao', 730, -355, 84, 0.94, { bob: 8, haze: 0.06 }],
    ['nui2', 930, -270, 260, 0.92, { haze: 0.16 }],
    ['may1', 770, -470, 400, 0.94, { cloud: 1, flip: 1, sail: [16, -16, 54, 0.5] }],
    ['dan', 806, -455, 340, 1, { night: 0.5 }],
    ['may1', 470, -315, 420, 0.97, { cloud: 1, sail: [-14, 14, 57, 0.35] }],
    ['mist', 930, -215, 520, 0.98, { h: 130, op: 0.8 }],
    ['may4', 910, -160, 300, 0.98, { cloud: 1, flip: 1, sail: [10, -10, 47, 0.1] }],
    ['bien', 330, -120, 560, 0.98, { cloud: 1, churn: 0.14, haze: 0.16 }],
    ['bien', 800, -105, 560, 0.98, { cloud: 1, churn: 0.14, haze: 0.16, flip: 1 }],
    ['ngo', 528, -262, 262, 1, { haze: 0.01 }],
    ['mist', 640, 10, 420, 1, { h: 90, op: 0.7 }],
  ],
  front: [
    ['may4', 440, 590, 210, 1.02, { cloud: 1, sail: [-8, 8, 44, 0.1], veil: 1 }],
    ['may4', 1024, 620, 210, 1.02, { cloud: 1, flip: 1, sail: [8, -8, 47, 0.4], veil: 1 }],
    ['da2', 455, 650, 210, 1, { sway: 1 }],
    ['da2', 1008, 640, 210, 1, { flip: 1, sway: 1 }],
    ['may1', 420, 870, 380, 1.02, { cloud: 1, sail: [-10, 10, 46, 0.6] }],
    ['may1', 890, 870, 380, 1.02, { cloud: 1, flip: 1, sail: [10, -10, 49, 0.2] }],
    ['bien', 356, 1010, 960, 1, { cloud: 1, churn: 0.14, haze: 0.1 }],
    ['son', 476, 690, 720, 1, { night: 0, sway: 0.35 }],
    ['son-den', 476, 690, 720, 1, { like: 'son', glow: 1 }],
    ['may4', 420, 1070, 300, 1.02, { cloud: 1 }],
    ['may4', 980, 1080, 300, 1.02, { cloud: 1, flip: 1 }],
    ['phong', 500, 1060, 320, 1, { sway: 1, night: 0.9 }],
    ['tran', 836, 1112, 324, 1, { sway: 0 }],
    ['may1', 440, 1285, 420, 1.03, { cloud: 1, sail: [-12, 12, 46, 0.2] }],
    ['may1', 840, 1290, 420, 1.03, { cloud: 1, flip: 1, sail: [12, -12, 49, 0.6] }],
    ['barge', 0, -215, 190, 1.02, { sail: [330, 1330, 78, 0.3], pass: 1, bob: 5, still: 1, night: 1 }],
    ['may2', -50, -190, 300, 1.02, { cloud: 1, op: 0.95, sail: [330, 1330, 78, 0.3], pass: 1, bob: 3 }],
    ['may2', 836, -760, 480, 1.25, { cloud: 1, op: 0.5, sail: [-900, 700, 80, 0.1], pass: 1 }],
    ['tung', 500, -1420, 300, 1.12, { sway: 1 }],
  ],
};
tallPlan.back = tallPlan.back.map(climb);
tallPlan.front = tallPlan.front.map(climb);
// The box of a site on the map: a point given as shares of its picture becomes a world point.
export const seatOn = (tall, name) => {
  const { back, front } = tall ? tallPlan : wide,
    [, x, y, w, f] = [...front, ...back].find((r) => r[0] === name);
  return { x, y, w, f, at: (u, v) => [x + u * w, y + v * w] };
};
// Where something on the palace plane stands, given the place where it is seen.
export const climbed = (y, f = 0.84) => footing + (y - footing) * f;
export const plans = { wide, tall: tallPlan };
const tones = {
  trua: [
    [0.992, 0.006, -0.001, 0.002],
    [0.006, 0.96, 0.03, 0.004],
    [-0.001, 0.03, 0.966, -0.001],
  ],
  sang: [
    [0.638, -0.102, 0.347, 0.148],
    [-0.173, 0.731, 0.26, 0.08],
    [-0.128, 0.013, 0.946, 0.058],
  ],
  chieu: [
    [0.704, 0.23, -0.085, 0.059],
    [0.033, 0.695, -0.145, -0.016],
    [0.058, -0.012, 0.476, -0.007],
  ],
  dem: [
    [0.617, 0.109, -0.293, 0.012],
    [0.108, 0.606, -0.234, -0.015],
    [0.048, 0.076, 0.439, 0.008],
  ],
  giong: [
    [0.58, 0.14, -0.056, -0.0],
    [0.03, 0.691, 0.034, -0.009],
    [0.026, 0.082, 0.729, -0.001],
  ],
  tuyet: [
    [0.717, 0.156, -0.1, 0.077],
    [0.305, 0.631, -0.047, 0.05],
    [0.278, 0.235, 0.415, 0.09],
  ],
};
const mood = (S) => {
  const c = S.climate;
  return c === 3 ? 'tuyet' : c === 1 || c === 5 ? 'giong' : ['trua', 'sang', 'trua', 'chieu', 'dem'][S.hour];
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// haze at the horizon, zenith, lit lamps, stars, strength of the halo
const airs = {
  trua: { haze: rgb('#dcebf7'), high: rgb('#2f86d2'), night: 0, stars: 0, halo: 0.95 },
  sang: {
    shade: rgb('#a58cc0'),
    lit: rgb('#fff3e6'),
    haze: rgb('#ecd3de'),
    high: rgb('#a78fd0'),
    night: 0.25,
    stars: 0,
    halo: 0.9,
  },
  chieu: {
    shade: rgb('#6a4272'),
    lit: rgb('#ffc58c'),
    haze: rgb('#a9617c'),
    high: rgb('#54336f'),
    night: 0.75,
    stars: 0,
    halo: 0.9,
  },
  dem: {
    own: 0.68,
    shade: rgb('#2c4480'),
    lit: rgb('#a9c3f2'),
    haze: rgb('#4a6ba6'),
    high: rgb('#0b1c4a'),
    night: 1,
    stars: 1,
    halo: 0.8,
  },
  giong: { haze: rgb('#6f7f92'), high: rgb('#2a2c42'), night: 0.8, stars: 0, halo: 0.6 },
  tuyet: { haze: rgb('#dfe5ee'), high: rgb('#a3acbd'), night: 0.45, stars: 0, halo: 0.72 },
};
// How close the visitor has come to the lake. The clouds round it give way.
const near = (S) => {
  const u = max(0, min(1, (S.zoom - max(0.74, S.mapTall ? S.floor * 1.04 : 0)) / 0.34));
  return u * u * (3 - 2 * u);
};
// Clouds take the colour of the omen in the sky, but never lose the colour of the hour.
const tint = (from, to, own = 1) => (to ? from.map((v, i) => v + (to[i] - v) * own) : from);
const names = [...new Set([...wide.back, ...wide.front, ...tallPlan.back, ...tallPlan.front].map((r) => r[0]))].filter(
  (n) => !['mist', 'light', 'rays'].includes(n),
);

// Clouds that only pass by are the first to go.
const passing = (o) => (o.op ?? 1) < 0.7;
// Where a plane stands on the screen. At the home view every plane is where it was painted.
export function planeAt(S, f, lean = { x: 0, y: 0 }) {
  const H = S.home,
    far = f < 1 ? 0.35 + 0.65 * f : 1 + (f - 1) * 0.9,
    k = H.k * (S.k / H.k) ** far,
    cx = H.cx + (S.cx - H.cx) * f - lean.x * (1 - f) * 46,
    cy = H.cy + (S.cy - H.cy) * f - lean.y * (1 - f) * 24;
  return [k, innerWidth / 2 - cx * k, innerHeight / 2 - cy * k];
}
// The painting of the lake runs on past its old frame by this much on either side.
export const spread = (tall) => (tall ? 60 : 260);
export function createGrand(gl, { program, check, U, noise }) {
  let programs = null,
    matte = {},
    state = 'idle',
    air = null,
    airAt = '',
    lean = { x: 0, y: 0 };
  const art = new Map(),
    skies = new Map();
  let sky = null,
    oldSky = null,
    blend = 0;
  const load = async (name) => {
    const img = new Image();
    img.src = '/return/' + (name === 'barge' ? 'art/' : 'vista/') + name + '.webp?v=15.0.1';
    await img.decode();
    return img;
  };
  function texture(img, premultiplied = true) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiplied);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.generateMipmap(gl.TEXTURE_2D);
    return { t, w: img.naturalWidth, h: img.naturalHeight };
  }
  function build() {
    programs = {};
    for (const [k, f] of Object.entries({ layer: LAYER, sky: SKY, air: AIR, veil: VEIL })) {
      programs[k] = program(f, VERT);
      check(programs[k]);
    }
  }
  // When a visitor comes close, the same picture is loaded again at twice the detail.
  // A few of them are kept, and the one that was seen longest ago makes room for the next.
  const fines = new Map();
  let loading = 0;
  const detailed = ['son', 'rua', 'dan', 'phong', 'ngo', 'tran', 'thap', 'vach', 'suon', 'dao', 'tung', 'da2'];
  function closer(name, ratio) {
    const kept = fines.get(name);
    if (kept) {
      if (ratio > 1.1) kept.seen = performance.now();
      return kept.t ? kept : null;
    }
    if (ratio < 1.3 || loading || G.thrift || !detailed.includes(name)) return null;
    loading++;
    const slot = { seen: performance.now() };
    fines.set(name, slot);
    load('net/' + name)
      .then((img) => {
        if (fines.get(name) !== slot || !programs) return;
        const most = min(innerWidth, innerHeight) < 600 ? 3 : 6;
        const full = [...fines].filter(([, f]) => f.t).sort((a, b) => a[1].seen - b[1].seen);
        while (full.length >= most) {
          const [old, f] = full.shift();
          gl.deleteTexture(f.t);
          fines.delete(old);
        }
        Object.assign(slot, texture(img));
      })
      .catch(() => fines.delete(name))
      .finally(() => loading--);
    return null;
  }
  const quad = (p, x, y, w, h, turn = 0) => {
    gl.uniform4f(U(p, 'uBox'), x, y, w, h);
    gl.uniform3f(U(p, 'uTurn'), cos(turn), sin(turn), 0);
    gl.uniform2f(U(p, 'uPx'), innerWidth / (w * gl.drawingBufferWidth), innerHeight / (h * gl.drawingBufferHeight));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const bind = (p, unit, name, t) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(U(p, name), unit);
  };
  function plane(S, f) {
    return planeAt(S, f, lean);
  }
  const G = {
    thrift: 0, // 0 everything, 1 fewer vapours, 2 the plain planes for a tired device
    ready: (tall) => state === 'ready' && !!matte[tall ? 'tall' : 'wide'],
    lost() {
      programs = null;
      matte = {};
      art.clear();
      fines.clear();
      skies.clear();
      sky = oldSky = null;
      state = 'idle';
    },
    mood,
    near,
    matte: (tall) => matte[tall ? 'tall' : 'wide']?.t,
    // Called while the old place is still visible, so the first frame is complete.
    async prepare(S, tall) {
      try {
        if (!programs) build();
        const m = mood(S),
          side = tall ? 'tall' : 'wide',
          plan = tall ? tallPlan : wide,
          need = names.filter((n) => !art.has(n) && [...plan.back, ...plan.front].some((r) => r[0] === n));
        const got = await Promise.all([
          ...need.map((n) => load(n)),
          skies.has(m) ? null : load('troi-' + m),
          matte[side] ? null : load(tall ? 'tall-vien' : 'vien'),
        ]);
        need.forEach((n, i) => art.has(n) || art.set(n, texture(got[i])));
        if (got[need.length] && !skies.has(m)) skies.set(m, texture(got[need.length], false));
        if (got[need.length + 1] && !matte[side]) matte[side] = texture(got[need.length + 1], false);
        state = 'ready';
        return true;
      } catch (error) {
        if (gl.isContextLost()) return false;
        console.warn('Grand vista', error.message);
        state = 'failed';
        return false;
      }
    },
    weather(S, dt, tone) {
      const m = mood(S),
        to = airs[m],
        T = tones[m];
      if (skies.has(m) && sky !== skies.get(m)) {
        oldSky = S.calm ? null : sky;
        sky = skies.get(m);
        blend = oldSky ? 1 : 0;
      }
      blend = max(0, blend - dt / 2.2);
      if (!blend) oldSky = null;
      const k = !air || S.calm ? 1 : 1 - exp(-dt * 1.6),
        go = (a, b) => (Array.isArray(b) ? b.map((v, i) => go(a?.[i] ?? v, v)) : (a ?? b) + (b - (a ?? b)) * k);
      const next = {
        ...to,
        m: T,
        night: S.hour === 4 ? 1 : to.night,
        shade: tint(tone.shade, to.shade, to.own),
        lit: tint(tone.lit, to.lit, to.own),
        gold: tone.aura,
      };
      air = Object.fromEntries(Object.entries(next).map(([key, v]) => [key, go(air?.[key], v)]));
      airAt = m;
    },
    uniforms(p, S, clock) {
      gl.useProgram(p);
      gl.uniform2f(U(p, 'uView'), innerWidth, innerHeight);
      gl.uniform1f(U(p, 'uT'), clock);
      gl.uniform1f(U(p, 'uMotion'), S.calm ? 0 : 1);
      gl.uniform3fv(U(p, 'uShade'), air.shade);
      gl.uniform3fv(U(p, 'uLit'), air.lit);
      gl.uniform3fv(U(p, 'uGold'), air.gold);
      gl.uniform3fv(U(p, 'uHaze'), air.haze);
      gl.uniform4fv(U(p, 'uR'), air.m[0]);
      gl.uniform4fv(U(p, 'uG'), air.m[1]);
      gl.uniform4fv(U(p, 'uB'), air.m[2]);
      bind(p, 0, 'uNoise', noise());
    },
    paint(S, list, clock, part = 0) {
      let current = null;
      const start = (name) => {
        if (current === name) return programs[name];
        current = name;
        G.uniforms(programs[name], S, clock);
        return programs[name];
      };
      const tall = S.mapTall;
      list.forEach(([name, x, y, w, f, o = {}], index) => {
        if (name === 'light') return;
        if (G.thrift && (o.pass ? passing(o) : name === 'mist' && (G.thrift > 1 || index % 2))) return;
        if (name === 'rays') {
          const [k, X, Y] = plane(S, tall ? 0.84 : 0.72),
            p = start('air'),
            W = tall ? 1100 : 1900,
            H = tall ? 800 : 900,
            top = tall ? climbed(-1290) : -520;
          gl.uniform1i(U(p, 'uKind'), 1);
          gl.uniform4f(U(p, 'uMistK'), 0, 1, 1, S.calm ? 0.35 : 0.52 * air.halo * (0.9 + 0.1 * sin(clock * 0.41)));
          gl.uniform2f(U(p, 'uSize'), W, H);
          quad(p, X + (836 - W / 2) * k, Y + top * k, W * k, H * k);
          return;
        }
        const [k, X, Y] = plane(S, f);
        let dx = 0,
          dy = 0,
          op0 = o.op ?? 1,
          op =
            op0 *
            (name === 'tung' && !tall
              ? 1 - near({ zoom: 0.74 + (S.zoom / S.floor - 1.02) * 0.9 })
              : o.veil
                ? 1 - part
                : 1);
        if (op < 0.02) return;
        if (o.sail && !S.calm) {
          const [a, b, lap, at] = o.sail;
          if (o.pass) {
            const z = (clock / lap + at) % 1;
            dx = a + (b - a) * z;
            op *= min(1, 5 * z, 5 * (1 - z));
          } else dx = (a + b) / 2 + ((b - a) / 2) * sin((clock / lap + at) * 2 * PI);
        }
        if (o.bob && !S.calm) dy = o.bob * sin(clock * 0.36 + (o.pass ? o.sail[3] * 9 : index * 1.7));
        if (name === 'mist') {
          const sx = X + (x - w / 2 + dx) * k,
            sy = Y + (y - o.h / 2) * k;
          if (sx > innerWidth || sx + w * k < 0 || sy > innerHeight || sy + o.h * k < 0) return;
          const p = start('air');
          gl.uniform1i(U(p, 'uKind'), 0);
          gl.uniform4f(U(p, 'uMistK'), index * 0.37, tall ? 1.5 : 1, index % 2 ? 1 : -0.8, op);
          gl.uniform2f(U(p, 'uSize'), w, o.h);
          quad(p, sx, sy, w * k, o.h * k);
          return;
        }
        const a = art.get(name);
        if (!a) return;
        // Only the painted part of the picture is stored, so place it by its margins.
        const [tl, tt, tw] = trim[o.like || name];
        x += w * (o.flip ? 1 - tl - tw : tl);
        y += w * tt;
        w *= tw;
        const h = (w * a.h) / a.w,
          sx = X + (x + dx) * k,
          sy = Y + (y + dy) * k;
        if (sx > innerWidth || sx + w * k < 0 || sy > innerHeight || sy + h * k < 0) return;
        const p = start('layer');
        const need = (w * k * gl.drawingBufferWidth) / innerWidth,
          fine = closer(name, need / a.w);
        bind(p, 1, 'uTex', (fine || a).t);
        gl.uniform1f(U(p, 'uTexW'), (fine || a).w);
        gl.uniform4f(U(p, 'uLook'), o.glow ? 2 : o.cloud ? 1 : 0, o.haze || 0, op, o.cloud ? (o.churn ?? 0.45) : 0);
        gl.uniform2f(U(p, 'uSize'), a.w, a.h);
        gl.uniform1f(U(p, 'uCrisp'), max(0, min(0.6, (need / (fine || a).w - 0.9) * 0.7)));
        gl.uniform1f(U(p, 'uFlip'), o.flip ? 1 : 0);
        gl.uniform1f(U(p, 'uSeed'), index * 0.173);
        gl.uniform1f(U(p, 'uNight'), o.glow ? max(0, air.night - 0.12) : air.night * (o.night ?? 0.5));
        gl.uniform1f(U(p, 'uSway'), o.cloud || o.still || G.thrift > 1 ? 0 : (o.sway ?? 0.7));
        const water = falls[name] || [];
        gl.uniform1i(U(p, 'uFalls'), G.thrift > 1 ? 0 : water.length);
        if (water.length) {
          const v = new Float32Array(24);
          water.forEach((r, i) => v.set(o.flip ? [1 - r[0], ...r.slice(1)] : r, i * 4));
          gl.uniform4fv(U(p, 'uFall'), v);
        }
        const turn = o.sway && name === 'tung' && !S.calm ? 0.004 * sin(clock * 0.6) : 0;
        quad(p, sx, sy, w * k, h * k, turn);
      });
    },
    back(S, clock, look, flash) {
      lean = look;
      const p = programs.sky,
        [k, X, Y] = plane(S, 0.2),
        [K, hx, hy] = plane(S, S.mapTall ? 0.84 : 0.72),
        cx = -X / k,
        cy = -Y / k;
      gl.disable(gl.BLEND);
      G.uniforms(p, S, clock);
      bind(p, 1, 'uTex', sky.t);
      bind(p, 2, 'uOld', (oldSky || sky).t);
      gl.uniform1f(U(p, 'uMix'), oldSky ? blend : 0);
      gl.uniform4f(U(p, 'uCam'), cx, cy, innerWidth / k, innerHeight / k);
      // The halo belongs to the palace plane, not to the sky plane.
      const at = S.mapTall ? [836, climbed(-1215), 370] : [836, -390, 540],
        px = hx + at[0] * K,
        py = hy + at[1] * K;
      gl.uniform4f(U(p, 'uHalo'), cx + px / k, cy + py / k, (at[2] * K) / k, air.halo);
      gl.uniform1f(U(p, 'uPower'), 0.92 + 0.08 * sin(clock * 0.41));
      gl.uniform4f(U(p, 'uSun'), 0, S.mapTall ? -230 : -700, S.mapTall ? 2300 : 3300, S.mapTall ? 1150 : 1420);
      gl.uniform3fv(U(p, 'uHigh'), air.high);
      gl.uniform1f(U(p, 'uStars'), air.stars);
      gl.uniform1f(U(p, 'uFlash'), flash);
      quad(p, 0, 0, innerWidth, innerHeight);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      G.paint(S, (S.mapTall ? tallPlan : wide).back, clock);
    },
    front(S, clock, more, veil) {
      G.paint(S, (S.mapTall ? tallPlan : wide).front, clock, near(S));
      if (veil > 0) {
        const p = programs.veil;
        G.uniforms(p, S, clock);
        bind(p, 1, 'uMore', more);
        quad(p, 0, 0, innerWidth, innerHeight);
      }
      gl.disable(gl.BLEND);
    },
  };
  return G;
}
