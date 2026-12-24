// Cửu Trùng Thiên. The sect no longer ends at the edge of its painting: a nine-storey palace,
// cliff cities, ranges and a sea of cloud stand around it on planes of different depth.
// World units are those of the original 1672 x 941 panorama. A plane with depth f moves f
// times as much as the lake when the camera moves, so a journey through it feels vast.
const { sin, cos, min, max, exp, PI } = Math;
export const bounds = (tall) => (tall ? { x: 478, y: -500, w: 716, h: 1550 } : { x: -700, y: -600, w: 3072, h: 1728 });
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
uniform vec4 uFall[6];uniform int uFalls;uniform float uFlip,uSeed,uMotion,uNight,uSway,uCrisp;
// uLook: kind (0 painting, 1 cloud), haze, opacity, churn
vec4 pick(vec2 p){vec2 q=vec2(uFlip>0.?1.-p.x:p.x,p.y);vec2 e=step(vec2(0),q)*step(q,vec2(1));return textureLod(uTex,q,log2(uSize.x*uPx.x))*e.x*e.y;}
void main(){
 vec2 p=u;
 if(uLook.w>0.&&uMotion>0.){vec2 a=noise(p*vec2(.62,.40)+vec2(uSeed-uT*.0060,uT*.0042),vec2(.62,.40)).rg-.5,b=noise(p*vec2(1.7,1.2)+vec2(uSeed+uT*.0096,-uT*.0078),vec2(1.7,1.2)).gr-.5;p+=(a*.055+b*.020)*uLook.w;}
 vec4 c=pick(p);
 if(c.a<.004)discard;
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
 }
 o=vec4(k,1)*c.a*uLook.z;
}`;
const SKY = `${HEAD}${A}
uniform sampler2D uTex,uOld;uniform vec2 uView;uniform vec4 uCam,uHalo,uSun;uniform vec3 uHaze,uGold,uHigh;uniform float uMix,uStars,uMotion,uFlash,uPower;
// uCam: world position of the top left corner, world units across, and down.
void main(){
 vec2 W=uCam.xy+s*uCam.zw;vec2 q=(W-vec2(836.,-700.))/vec2(uSun.z,uSun.w);q.x+=.5;
 vec2 d=vec2(0);if(uMotion>0.){vec2 a=textureLod(uNoise,q*vec2(.5,.42)+vec2(-uT*.0021,uT*.0012),0.).rg-.5;d=a*vec2(.030,.022)*(1.-uStars*.75);}
 vec2 r=vec2(q.x+d.x,q.y+d.y);r.x=abs(fract(r.x*.5+.5)*2.-1.);r.x=1.-r.x;r.x=clamp(q.x+d.x,.002,.998);
 float lod=log2(1536.*uCam.z*uPx.x/uSun.z);vec3 c=textureLod(uTex,clamp(r,.002,.998),lod).rgb;if(uMix>0.)c=mix(c,textureLod(uOld,clamp(r,.002,.998),lod).rgb,uMix);
 c=mix(c,uHigh,smoothstep(.10,-.12,q.y)*.55);
 c=mix(c,uHaze,smoothstep(.60,1.02,q.y));
 if(uStars>0.&&uMotion>0.){vec2 g=W*.030;vec2 id=floor(g),f=fract(g);float a=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),b=fract(a*91.7);vec2 e=(f-vec2(.2+.6*a,.2+.6*b))/.030;
  float tw=pow(.5+.5*sin(uT*(.8+b*2.)+a*40.),4.);float st=exp(-dot(e,e)*.55)+.35*exp(-abs(e.x)*1.4-abs(e.y)*9.)+.35*exp(-abs(e.y)*1.4-abs(e.x)*9.);c+=vec3(.85,.92,1.)*st*tw*step(.70,a)*uStars*(1.-smoothstep(.45,.85,q.y));
  float n=floor(uT/9.),z=fract(uT/9.)*9.;if(z<1.1){vec2 S0=vec2(836.+(fract(sin(n*7.1)*91.)-.5)*1900.,-560.+fract(sin(n*3.7)*37.)*260.),D=normalize(vec2(-1.,.42));vec2 e2=W-(S0+D*z*620.);float along=dot(e2,-D),off=abs(dot(e2,vec2(D.y,-D.x)));c+=vec3(1.,.95,.82)*exp(-off*.55)*smoothstep(0.,8.,along)*exp(-along*.011)*sin(z/1.1*3.1416)*uStars;}}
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

// name, x, y, width, depth, then options. Order is from the horizon to the viewer.
//   haze  air between the plane and the viewer     falls  waterfalls [x, y, half w, half h] in the picture
//   bob   gentle rise of a floating island         sail   crossing of a cloud [from, to, seconds, start]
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
  da: [
    [0.48, 0.55, 0.06, 0.16],
    [0.36, 0.52, 0.02, 0.09],
    [0.86, 0.86, 0.045, 0.14],
  ],
  nui2: [[0.62, 0.6, 0.1, 0.26]],
  dao: [[0.7, 0.74, 0.085, 0.26]],
};
const wide = {
  back: [
    ['nui1', -560, -300, 900, 0.34, { haze: 0.46 }],
    ['nui1', 1330, -290, 900, 0.34, { haze: 0.46, flip: 1 }],
    ['nui2', -30, -430, 520, 0.44, { haze: 0.34 }],
    ['nui2', 1190, -420, 500, 0.44, { haze: 0.34, flip: 1 }],
    ['nui3', 1090, -330, 700, 0.48, { haze: 0.32 }],
    ['nui3', -110, -320, 700, 0.48, { haze: 0.32, flip: 1 }],
    ['may3', -640, -250, 1150, 0.42, { cloud: 1, op: 0.85, sail: [-420, 420, 190, 0.3] }],
    ['may3', 1080, -270, 1150, 0.42, { cloud: 1, op: 0.85, flip: 1, sail: [360, -360, 210, 0.55] }],
    ['dao', 330, -470, 150, 0.5, { bob: 9, haze: 0.2 }],
    ['dao', 1215, -535, 120, 0.46, { bob: 7, haze: 0.28, flip: 1 }],
    ['light'],
    ['thap', 836 - 640, -560, 1280, 0.62, { haze: 0.1, night: 1 }],
    ['rays'],
    ['may2', 250, -70, 620, 0.7, { cloud: 1, sail: [-60, 60, 60, 0.1] }],
    ['may2', 800, -62, 640, 0.7, { cloud: 1, flip: 1, sail: [60, -60, 66, 0.4] }],
    ['mist', 836, 20, 1700, 0.74, { h: 330, op: 0.95 }],
    ['nui2', -740, 60, 560, 0.82, { haze: 0.2 }],
    ['nui2', 1900, 90, 560, 0.82, { haze: 0.2, flip: 1 }],
    ['suon', -760, -400, 1290, 0.86, { haze: 0.07, night: 1 }],
    ['vach', 1310, -395, 1190, 0.86, { haze: 0.07, night: 1 }],
    ['dao', -330, -560, 210, 0.8, { bob: 13, haze: 0.06, flip: 1 }],
    ['dao', 1090, -300, 170, 0.78, { bob: 11, haze: 0.1 }],
    ['mist', 60, 250, 1100, 0.9, { h: 420, op: 0.75 }],
    ['mist', 1640, 270, 1100, 0.9, { h: 420, op: 0.75 }],
    ['bien', -960, 330, 1500, 0.92, { cloud: 1, churn: 0.16, haze: 0.3 }],
    ['bien', 1140, 330, 1500, 0.92, { cloud: 1, churn: 0.16, haze: 0.3, flip: 1 }],
    ['may4', -900, 190, 860, 0.92, { cloud: 1, flip: 1, sail: [-24, 24, 70, 0.2] }],
    ['may4', 1720, 230, 860, 0.92, { cloud: 1, sail: [24, -24, 76, 0.6] }],
    ['barge', 0, 330, 250, 0.94, { sail: [-1000, 420, 92, 0.12], pass: 1, bob: 7, still: 1, night: 1 }],
    ['may2', -60, 350, 420, 0.94, { cloud: 1, op: 0.95, sail: [-1000, 420, 92, 0.12], pass: 1, bob: 4 }],
    ['nui2', -560, 420, 430, 0.95, { haze: 0.12, flip: 1 }],
    ['nui2', 1800, 410, 430, 0.95, { haze: 0.12 }],
    ['may1', -640, 520, 900, 0.96, { cloud: 1 }],
    ['may1', 1420, 520, 900, 0.96, { cloud: 1, flip: 1 }],
  ],
  front: [
    ['mist', -30, 470, 560, 1.03, { h: 1000, op: 0.9 }],
    ['mist', 1700, 470, 560, 1.03, { h: 1000, op: 0.9 }],
    ['them', 0, 933, 1672, 1, { night: 0.6 }],
    ['may1', -300, 330, 560, 1.03, { cloud: 1, op: 0.95, sail: [-18, 18, 58, 0.35] }],
    ['may1', 1400, 350, 560, 1.03, { cloud: 1, op: 0.95, flip: 1, sail: [18, -18, 62, 0.1] }],
    ['may4', -420, 640, 760, 1.05, { cloud: 1 }],
    ['may4', 1340, 650, 760, 1.05, { cloud: 1, flip: 1 }],
    ['da', -720, 690, 900, 1.12, { sway: 1 }],
    ['da', 1500, 700, 900, 1.12, { flip: 1, sway: 1 }],
    ['mist', 330, 1010, 1100, 1.1, { h: 300, op: 0.9 }],
    ['mist', 1345, 1010, 1100, 1.1, { h: 300, op: 0.9 }],
    ['may1', -900, 860, 1100, 1.18, { cloud: 1, op: 0.96, sail: [-40, 60, 48, 0.2] }],
    ['may1', 1480, 870, 1100, 1.18, { cloud: 1, op: 0.96, flip: 1, sail: [50, -50, 52, 0.7] }],
    ['may2', 0, 260, 900, 1.3, { cloud: 1, op: 0.62, sail: [-1900, 1900, 96, 0.1], pass: 1 }],
    ['may3', 0, -120, 1200, 1.25, { cloud: 1, op: 0.55, sail: [2100, -2100, 128, 0.62], pass: 1 }],
    ['barge', 0, 560, 380, 1.15, { sail: [2320, 1480, 118, 0.58], pass: 1, bob: 9, still: 1, flip: 1, night: 1 }],
    ['may2', -90, 588, 600, 1.15, { cloud: 1, op: 0.95, sail: [2320, 1480, 118, 0.58], pass: 1, bob: 5, flip: 1 }],
    ['tung', -715, -612, 940, 1.35, { sway: 1 }],
  ],
};
const tallPlan = {
  back: [
    ['nui1', 330, -300, 560, 0.34, { haze: 0.46 }],
    ['nui1', 800, -290, 560, 0.34, { haze: 0.46, flip: 1 }],
    ['nui2', 420, -240, 300, 0.46, { haze: 0.3 }],
    ['nui2', 950, -240, 300, 0.46, { haze: 0.3, flip: 1 }],
    ['may3', 330, -260, 700, 0.42, { cloud: 1, op: 0.85, sail: [-240, 240, 190, 0.3] }],
    ['dao', 566, -372, 116, 0.5, { bob: 8, haze: 0.14 }],
    ['light'],
    ['thap', 836 - 410, -290, 820, 0.62, { haze: 0.07, night: 1 }],
    ['rays'],
    ['may2', 440, 62, 420, 0.7, { cloud: 1, sail: [-40, 40, 60, 0.1] }],
    ['may2', 820, 66, 430, 0.7, { cloud: 1, flip: 1, sail: [40, -40, 66, 0.4] }],
    ['mist', 836, 128, 1000, 0.74, { h: 210, op: 0.92 }],
    ['suon', 230, -110, 620, 0.86, { haze: 0.06, night: 1 }],
    ['vach', 930, -90, 560, 0.86, { haze: 0.06, night: 1 }],
    ['nui2', 430, 240, 230, 0.9, { haze: 0.12, flip: 1 }],
    ['nui2', 1020, 250, 230, 0.9, { haze: 0.12 }],
    ['may4', 330, 330, 440, 0.92, { cloud: 1, sail: [-14, 14, 50, 0.2] }],
    ['may4', 910, 340, 440, 0.92, { cloud: 1, flip: 1, sail: [14, -14, 54, 0.5] }],
    ['bien', 240, 470, 560, 0.94, { cloud: 1, churn: 0.14, haze: 0.3 }],
    ['bien', 880, 470, 560, 0.94, { cloud: 1, churn: 0.14, haze: 0.3, flip: 1 }],
    ['nui2', 440, 480, 190, 0.96, { haze: 0.05 }],
    ['nui2', 1050, 470, 190, 0.96, { haze: 0.05, flip: 1 }],
  ],
  front: [
    ['mist', 540, 420, 250, 1.03, { h: 700, op: 0.72 }],
    ['mist', 1132, 420, 250, 1.03, { h: 700, op: 0.72 }],
    ['them', 836 - 546, 934, 1087, 1, { night: 0.6 }],
    ['da', 425, 700, 330, 1.05, { sway: 1 }],
    ['da', 917, 700, 330, 1.05, { flip: 1, sway: 1 }],
    ['may4', 330, 730, 340, 1.07, { cloud: 1, op: 0.95, sail: [-10, 10, 44, 0.1] }],
    ['may4', 1002, 740, 340, 1.07, { cloud: 1, op: 0.95, flip: 1, sail: [10, -10, 47, 0.4] }],
    ['mist', 540, 1000, 420, 1.1, { h: 220, op: 0.85 }],
    ['mist', 1132, 1000, 420, 1.1, { h: 220, op: 0.85 }],
    ['may1', 340, 862, 440, 1.16, { cloud: 1, op: 0.95 }],
    ['may1', 890, 868, 440, 1.16, { cloud: 1, op: 0.95, flip: 1 }],
    ['barge', 0, 170, 150, 1.02, { sail: [330, 1250, 84, 0.3], pass: 1, bob: 5, still: 1, night: 1 }],
    ['may2', -40, 196, 240, 1.02, { cloud: 1, op: 0.95, sail: [330, 1250, 84, 0.3], pass: 1, bob: 3 }],
    ['tung', 462, -508, 400, 1.3, { sway: 1 }],
  ],
};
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
  const u = max(0, min(1, (S.zoom - 0.74) / 0.34));
  return u * u * (3 - 2 * u);
};
// Clouds take the colour of the omen in the sky, but never lose the colour of the hour.
const tint = (from, to, own = 1) => (to ? from.map((v, i) => v + (to[i] - v) * own) : from);
const names = [...new Set([...wide.back, ...wide.front, ...tallPlan.back, ...tallPlan.front].map((r) => r[0]))].filter(
  (n) => !['mist', 'light', 'rays'].includes(n),
);

// Clouds that only pass by are the first to go.
const passing = (o) => (o.op ?? 1) < 0.7;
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
    img.src = '/return/' + (name === 'barge' ? 'art/' : 'vista/') + name + '.webp?v=13.0.1';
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
  // Where a plane stands on the screen. At the home view every plane is where it was painted.
  function plane(S, f) {
    const H = S.home,
      far = f < 1 ? 0.35 + 0.65 * f : 1 + (f - 1) * 0.9,
      k = H.k * (S.k / H.k) ** far,
      cx = H.cx + (S.cx - H.cx) * f - lean.x * (1 - f) * 46,
      cy = H.cy + (S.cy - H.cy) * f - lean.y * (1 - f) * 24;
    return [k, innerWidth / 2 - cx * k, innerHeight / 2 - cy * k];
  }
  const G = {
    thrift: 0, // 0 everything, 1 fewer vapours, 2 the plain planes for a tired device
    ready: (tall) => state === 'ready' && !!matte[tall ? 'tall' : 'wide'],
    lost() {
      programs = null;
      matte = {};
      art.clear();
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
          const [k, X, Y] = plane(S, 0.62),
            p = start('air'),
            W = tall ? 900 : 1900,
            H = tall ? 620 : 900,
            top = tall ? -280 : -520;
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
          op = op0 * ((o.pass && passing(o)) || ['them', 'tung'].includes(name) ? 1 : 1 - part);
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
        const h = (w * a.h) / a.w,
          sx = X + (x + dx) * k,
          sy = Y + (y + dy) * k;
        if (sx > innerWidth || sx + w * k < 0 || sy > innerHeight || sy + h * k < 0) return;
        const p = start('layer');
        bind(p, 1, 'uTex', a.t);
        gl.uniform4f(U(p, 'uLook'), o.cloud ? 1 : 0, o.haze || 0, op, o.cloud ? (o.churn ?? 0.45) : 0);
        gl.uniform2f(U(p, 'uSize'), a.w, a.h);
        gl.uniform1f(
          U(p, 'uCrisp'),
          max(0, min(0.75, ((w * k * gl.drawingBufferWidth) / innerWidth / a.w - 0.9) * 0.8)),
        );
        gl.uniform1f(U(p, 'uFlip'), o.flip ? 1 : 0);
        gl.uniform1f(U(p, 'uSeed'), index * 0.173);
        gl.uniform1f(U(p, 'uNight'), air.night * (o.night ?? 0.5));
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
        [K, hx, hy] = plane(S, 0.62),
        cx = -X / k,
        cy = -Y / k;
      gl.disable(gl.BLEND);
      G.uniforms(p, S, clock);
      bind(p, 1, 'uTex', sky.t);
      bind(p, 2, 'uOld', (oldSky || sky).t);
      gl.uniform1f(U(p, 'uMix'), oldSky ? blend : 0);
      gl.uniform4f(U(p, 'uCam'), cx, cy, innerWidth / k, innerHeight / k);
      // The halo belongs to the palace plane, not to the sky plane.
      const at = S.mapTall ? [836, -215, 330] : [836, -390, 540],
        px = hx + at[0] * K,
        py = hy + at[1] * K;
      gl.uniform4f(U(p, 'uHalo'), cx + px / k, cy + py / k, (at[2] * K) / k, air.halo);
      gl.uniform1f(U(p, 'uPower'), 0.92 + 0.08 * sin(clock * 0.41));
      gl.uniform4f(U(p, 'uSun'), 0, 0, S.mapTall ? 2300 : 3300, S.mapTall ? 1150 : 1420);
      gl.uniform3fv(U(p, 'uHigh'), air.high);
      gl.uniform1f(U(p, 'uStars'), air.stars);
      gl.uniform1f(U(p, 'uFlash'), flash);
      quad(p, 0, 0, innerWidth, innerHeight);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      G.paint(S, (S.mapTall ? tallPlan : wide).back, clock);
    },
    front(S, clock, more, veil) {
      G.paint(S, (S.mapTall ? tallPlan : wide).front, clock, near(S) * 0.94);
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
