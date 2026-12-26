// Rendering: one lit surface shader for everything, fog sea, sky, bloom and grade
'use strict';
{
const T=THREE;
const MAT=G.MAT={plain:0,ashlar:1,pave:2,rock:3,wood:4,tile:5,metal:6,cloth:7,glow:8,bone:9,skin:10,earth:11,cobble:12,tile2:13,plate:14};

// tileable noise: r fbm, g blotches, b fine grain, a streaks
function noiseTex(){
  const N=256,d=new Uint8Array(N*N*4);
  const per=(x,y,f,s)=>{const X=x*f,Y=y*f,xi=Math.floor(X),yi=Math.floor(Y);let u=X-xi,v=Y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);
    const h=(a,b)=>hash2(((a%f)+f)%f+s*57,((b%f)+f)%f+s*131);
    return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N,k=(j*N+i)*4;
    let f=0,a=.5;for(let o=0,q=4;o<6;o++,q*=2){f+=per(x,y,q,o)*a;a*=.55}
    d[k]=clamp((f-.25)*1.7)*255;
    let g=per(x,y,5,9)*.6+per(x,y,11,10)*.4;d[k+1]=smooth(.25,.75,g)*255;
    d[k+2]=(per(x,y,64,11)*.6+per(x,y,128,12)*.4)*255;
    const X=x*32,xi=Math.floor(X);let u=X-xi;d[k+3]=clamp(lerp(hash2(xi,77),hash2((xi+1)%32,77),u)*.6+per(x,y,8,13)*.5-.05)*255;}
  const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

const NL=6;
const U=G.U={uN:{value:null},uT:{value:0},uSunC:{value:V3(1.75,1.12,.66)},uSky:{value:V3(.12,.17,.29)},uGnd:{value:V3(.075,.11,.12)},
  uFogC:{value:V3(.15,.215,.225)},uFogD:{value:V3(.05,.072,.12)},uFogY:{value:-1.4},uFogK:{value:.0065},uPl:{value:V3()},uCam:{value:V3()},uCut:{value:1},uNear:{value:0},uTg:{value:new THREE.Vector4()},uLow:{value:1.1},
  uLights:{value:0},uLP:{value:Array.from({length:NL},()=>new T.Vector4(0,-99,0,1))},uLC:{value:Array.from({length:NL},()=>V3())},uGlow:{value:1},uWind:{value:1},uPipe:{value:0},uFogS:{value:14},uSunD:{value:V3(-.6,.5,-.5)},uSkyT:{value:V3(.1,.14,.25)},uDisc:{value:1},uStar:{value:0},uCloud:{value:.6},uClC:{value:V3(.5,.3,.2)}};

// one definition of the Hush colour, shared by the sea plane and everything sinking into it
const HUSH=`vec3 hush(vec2 xz,float D,vec3 F,vec3 S,float t,sampler2D n){float a=texture2D(n,xz*.012+vec2(t*.006,-t*.003)).r,b=texture2D(n,xz*.031+a*.12-vec2(t*.007,t*.002)).r;float h=a*.62+b*.38;vec3 c=mix(F*.66,F*1.12+S*.035,smoothstep(.25,.72,h));return mix(c,F,1.-exp(-max(0.,D-40.)*.012));}`;
const VS=`
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 aN; attribute vec4 aC; attribute vec4 aL;
varying vec3 vW,vP,vNr; varying vec4 vC; varying vec4 vL; varying float vM;
uniform float uT,uWind;
#ifdef SKIN
uniform float uTelM; varying float vTl;
attribute vec4 aB; uniform vec4 uB[NB*3];
void bone(int i,float w,inout vec4 a,inout vec4 b,inout vec4 c){a+=uB[i*3]*w;b+=uB[i*3+1]*w;c+=uB[i*3+2]*w;}
#endif
void main(){
  vec3 p=position, n=aN.xyz; vP=position;
  #ifdef SKIN
    vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.); int i0=int(aB.x+.5),i1=int(aB.y+.5); bone(i0,1.-aB.z,a,b,c); bone(i1,aB.z,a,b,c);
    vTl=uTelM<.5?(i0==15?1.:(i0==8||i0==5)?.42:(i0==7||i0==4)?.07:0.):((i0==2||i0==16)?.85:(i0==1)?.15:0.);
    vec4 q=vec4(p,1.); p=vec3(dot(a,q),dot(b,q),dot(c,q)); n=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));
    #ifdef SWAY
    p.xz+=vec2(sin(uT*2.1+p.y*3.),cos(uT*1.7+p.y*2.))*aL.a*.07;
    #endif
  #else
    float s=aL.a; if(s>0.){ float ph=p.x*.7+p.z*.9; p.z+=s*uWind*(sin(uT*1.5+ph+p.y*.8)*.22+sin(uT*3.7+ph*2.+p.y*1.7)*.07); p.x+=s*uWind*sin(uT*1.1+ph)*.12; }
  #endif
  vec4 worldPosition=modelMatrix*vec4(p,1.); vec3 transformedNormal=normalize(normalMatrix*n);
  vW=worldPosition.xyz; vNr=normalize(mat3(modelMatrix)*n); vC=aC; vL=vec4(aL.rgb*aL.rgb*4.,aN.w); vM=floor(aC.a*255./16.+.1);
  #ifndef SKIN
  vP=vW;
  #endif
  gl_Position=projectionMatrix*viewMatrix*worldPosition;
  #include <shadowmap_vertex>
}`;
// Pair adjacent texels in a separable kernel with the depth comparator.
const PCF=G.pcf=`
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform highp sampler2DShadow uShade;
float sunShade(){
  vec3 p=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
  p.z+=directionalLightShadows[0].shadowBias;
  if(any(lessThan(p.xy,vec2(0.)))||any(greaterThan(p,vec3(1.))))return 1.;
  vec2 size=directionalLightShadows[0].shadowMapSize;
  // The two axes use the binomial weights 1, 4, 6, 4, 1.
  vec2 t=p.xy*size-.5,f=fract(t),o=floor(t)+.5;
  vec2 a=5.-4.*f,c=1.+4.*f;
  vec2 x=(o-2.+(4.-3.*f)/a)/size,y=(o+.4+.2*f)/size,z=(o+2.+f/c)/size;
  return (a.y*(a.x*texture(uShade,vec3(x,p.z))+10.*texture(uShade,vec3(y.x,x.y,p.z))+c.x*texture(uShade,vec3(z.x,x.y,p.z)))
         +10.*(a.x*texture(uShade,vec3(x.x,y.y,p.z))+10.*texture(uShade,vec3(y,p.z))+c.x*texture(uShade,vec3(z.x,y.y,p.z)))
         +c.y*(a.x*texture(uShade,vec3(x.x,z.y,p.z))+10.*texture(uShade,vec3(y.x,z.y,p.z))+c.x*texture(uShade,vec3(z,p.z))))/256.;
}
#endif
`;
const FS=HUSH+`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
${PCF}
#ifdef FADE
uniform float uFade;
#endif
uniform sampler2D uN; uniform float uFogS,uBottom; uniform float uT,uFogY,uFogK,uCut,uGlow,uPipe,uLow,uNear; uniform vec3 uSunC,uSky,uGnd,uFogC,uFogD,uPl,uCam; uniform vec4 uTg;
uniform int uLights; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
varying vec3 vW,vP,vNr; varying vec4 vC; varying vec4 vL; varying float vM;
#ifdef SKIN
uniform vec4 uFlash; uniform vec4 uHeat; uniform float uKeen; uniform vec3 uRim; uniform float uDis,uTone,uTel,uLit; uniform vec3 uTelC; varying float vTl;
#endif
#ifdef SKIN
#define BUMP .5
#else
#define BUMP 1.05
#endif
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// running-bond blocks: x=mortar mask, y=id, z=bevel
vec3 blocks(vec2 uv,vec2 s,float g,float fw){ float r=floor(uv.y/s.y); float o=h1(vec2(r,3.7)); uv.x+=o*s.x*1.7; float c=floor(uv.x/s.x);
  float split=step(.72,h1(vec2(c,r+9.))); vec2 f=vec2(fract(uv.x/s.x),fract(uv.y/s.y)); float w=s.x; if(split>.5){float hf=step(.5,f.x);c+=hf*.5;f.x=fract(f.x*2.);w*=.5;}
  vec2 d=min(f,1.-f)*vec2(w,s.y); float e=min(d.x,d.y); 
  float m=1.-smoothstep(g,g+max(.016,fw*1.1),e); m*=clamp(1.5-fw*11.,0.,1.); return vec3(m,h1(vec2(c*1.3,r)),smoothstep(g,g+.09,e)); }
void main(){
  vec3 V=uCam-vW; float D=length(V); V/=D; float cov=1.;
  #if defined(CUT)&&(!defined(CAPE)||defined(CLOTH))
  #ifdef CLOTH
  float lowY=.3;
  #else
  float lowY=uLow;
  #endif
  if(uNear>0.&&vW.y>.10) cov=min(cov,smoothstep(2.6,3.2,D)); /* a staged finish: nothing of the place stands between the camera and them */
  if(uCut>0. && vW.y>uPl.y+lowY){ vec3 L=uCam-uPl; float l=length(L); L/=l; vec3 q=vW-uPl; float t=dot(q,L); if(t>.7&&t<l){ float r=length(q-L*t); cov=smoothstep(.55,1.5,r); } if(D<2.4) cov=min(cov,smoothstep(.9,2.2,D));
    if(uTg.w>.1){ vec3 M=uCam-uTg.xyz; float m=length(M); M/=m; vec3 g=vW-uTg.xyz; float u=dot(g,M); if(u>uTg.w*.8&&u<m) cov=min(cov,smoothstep(uTg.w*.6,uTg.w*1.15,length(g-M*u))); }
    if(cov<.99){ cov+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.16; if(cov<.06) discard; } }
  #elif defined(FADE)
  cov=mix(1.,uFade,smoothstep(.45,.9,vW.y-uPl.y)); cov+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.16*step(cov,.99); if(cov<.06) discard;
  #elif defined(SKIN)
  if(uDis>0.){ float nn=texture2D(uN,vP.xy*.6+vP.z*.4).r; if(nn<uDis*1.15-.05) discard; }
  #endif
  vec3 N=normalize(vNr); vec3 a=abs(N); vec3 P=vP; vec2 uv=a.y>.6?P.xz:(a.x>a.z?P.zy:P.xy);
  vec3 fwP=fwidth(P); float FW=max(fwP.x,max(fwP.y,fwP.z)); float m=vM; vec3 alb=vC.rgb*vC.rgb; float spec=.04,gl=24.,h=0.,metal=0.; vec3 emi=vec3(0.); float ao=vL.a;
  #ifdef SKIN
  float inn=1.; if(dot(N,V)<0.){ N=-N; ao*=.4; inn=.15; }
  #endif
  #ifdef SKIN
  float us=2.2;
  #else
  float us=1.;
  #endif
  #ifdef SKIN
  vec4 t1=texture2D(uN,(P.xy+P.zz*.7)*.24), t2=texture2D(uN,(P.xy+P.zz*.7)*1.03+.37);
  #else
  vec4 t1=texture2D(uN,uv*.11), t2=texture2D(uN,uv*.47+.37);
  #endif
  if(m<.5){ alb*=.72+t1.r*.5; alb=mix(alb,alb*vec3(.62,.68,.66),smoothstep(.55,.9,t1.g)*.6); h=t2.r*.02; }
  else if(m<1.5){ vec3 b=blocks(uv+(t2.rg-.5)*.035+(t1.rg-.5)*.06,vec2(.86,.4),.007,FW); alb*=(.74+.42*b.y)*(.7+t1.r*.62); alb=mix(alb,alb*.38,b.x*.85); alb*=.9+.16*b.z; h=b.z*.03+t2.r*.022; alb=mix(alb,vec3(.085,.115,.08),smoothstep(.62,.95,t1.g+.35*(1.-ao)+N.y*.25)*.5);
     float streak=texture2D(uN,vec2(uv.x*.2,uv.y*.02)).a; alb*=.78+.3*streak; }
  else if(m<2.5){ vec3 b=blocks(uv+(t1.gr-.5)*.1+(t2.gr-.5)*.035,vec2(.92,.62),.009,FW); alb*=(.84+.24*b.y)*(.72+t1.r*.54); alb=mix(alb,alb*.5,b.x*.62); alb*=1.+.12*(1.-b.z)*(1.-b.x); h=b.z*.03+t2.r*.02;
     float wet=smoothstep(.6,.82,t1.g); spec=mix(.05,.5,wet); gl=mix(20.,90.,wet); alb*=mix(1.,.62,wet); h*=1.-wet*.8; }
  else if(m<3.5){ float r=t1.r*.7+t2.r*.3; float st=abs(fract(P.y*.42+t1.r*1.1)-.5); alb*=.45+r*.95; alb*=.82+.36*smoothstep(.0,.3,st); h=r*.16+st*.05; alb=mix(alb,vec3(.075,.1,.066),smoothstep(.55,.95,N.y*.7+t1.g*.5)*.65); }
  else if(m<4.5){ float w=.24; float c=floor(uv.x/w); float f=fract(uv.x/w); float e=min(f,1.-f)*w; float fw=FW; float gp=(1.-smoothstep(.006,.022+fw,e))*clamp(1.5-fw*14.,0.,1.); float g=texture2D(uN,vec2(uv.x*1.9+c*.37,uv.y*.09+c*.71)).r; alb*=(.74+.4*g)*(.84+.3*h1(vec2(c,2.))); alb*=1.-gp*.7; h=(1.-gp)*.02+g*.01; }
  else if(m<5.5){ vec2 q=uv/vec2(.27,.31); float r=floor(q.y); q.x+=mod(r,2.)*.5; float c=floor(q.x); vec2 f=fract(q)-vec2(.5,0.); float rd=length(vec2(f.x,max(0.,.42-f.y))); float fw=FW*3.; float ed=smoothstep(.36,.52,rd)*clamp(1.6-fw*2.4,0.,1.); alb*=(.7+.55*h1(vec2(c,r)))*(.72+t1.r*.5); alb*=1.-ed*.62; h=(1.-f.y)*.05-ed*.03; spec=.12; gl=30.; alb=mix(alb,vec3(.09,.12,.075),smoothstep(.68,.95,t1.g)*.55); }
  else if(m<6.5){ float s=texture2D(uN,vec2((P.x+P.z)*.5,P.y*.045)*us).a; float v=smoothstep(.42,.78,t1.r*.6+s*.5); alb=mix(alb,alb*vec3(.45,.95,.85)+vec3(.0,.035,.03),v*.6); alb*=.7+.5*s; metal=1.-v*.6; spec=.9-.5*v; gl=mix(60.,18.,v);
  #ifdef SKIN
  spec*=.4; metal*=.8;
  #endif
  h=t2.r*.006; }
  else if(m<7.5){ vec2 q=(P.xy+P.zz)*38.; float wv=(sin(q.x)*sin(q.y))*clamp(1.4-FW*27.,0.,1.); alb*=.8+t1.r*.42+wv*.07; h=t1.r*.03; spec=.02; float tr=max(0.,dot(-N,directionalLights[0].direction)); }
  else if(m<8.5){ float fl=.86+.14*sin(uT*2.3+P.x*3.+P.z*5.)*sin(uT*3.1+P.y); emi=alb*(alb.r>alb.b*1.5?5.:.62)*uGlow*fl; alb*=.2;
  #ifdef SKIN
  emi*=uLit; alb*=mix(2.2,1.,uLit);
  #endif
  }
  else if(m<9.5){ float ck=smoothstep(.485,.5,t2.r)-smoothstep(.5,.515,t2.r); alb*=.86+t1.r*.24; alb*=1.-ck*.35; spec=.35; gl=42.; }
  else if(m<10.5){ alb*=.75+t1.r*.45; spec=.1; }
  else if(m<11.5) { alb*=.55+t1.r*.8; h=t1.r*.06+t2.r*.03; }
  #ifdef SKIN
  else if(m<14.5){ float s=texture2D(uN,vec2((P.x+P.z)*1.1,P.y*.09)).a; metal=.82; alb*=.85+.25*s; spec=1.1; gl=70.; ao=max(ao,.8); emi=uHeat.rgb*uHeat.a*.5+vec3(.75,.9,1.)*uKeen*pow(1.-abs(dot(N,V)),2.)*.6; }
  else { float s1=t2.r*.6+t2.b*.4; alb*=.55+s1*.8; alb=mix(alb,alb*1.5,step(.72,t2.b)); spec=.34; gl=38.; ao=max(ao,.6); float hv=.55+.9*smoothstep(.35,.7,t2.r); emi=uHeat.rgb*uHeat.a*hv*(.5+.5*smoothstep(0.,.7,P.y)); }
  #endif
  #ifndef SKIN
  else if(m<12.5){ vec2 q=uv+(t2.rg-.5)*.05; vec2 s=vec2(.42,.3); float r=floor(q.y/s.y); q.x+=h1(vec2(r,1.7))*s.x; float c=floor(q.x/s.x); vec2 f=(vec2(fract(q.x/s.x),fract(q.y/s.y))-.5)*2.; float rd=dot(f*f,f*f); float fd=clamp(1.5-FW*17.,0.,1.); float e=smoothstep(.5,1.15,rd)*fd; float id=h1(vec2(c,r));
     alb*=(.66+.52*mix(.5,id,fd))*(.66+t1.r*.62); alb*=1.-e*.5; h=(1.-min(1.,rd)*.8)*.034*fd+t2.r*.012; float wet=smoothstep(.46,.78,t1.g*.75+t2.g*.2+(1.-ao)*.25); float pd=smoothstep(.55,.85,t1.g*.8+t2.g*.18); spec=mix(.08,.4,wet); gl=mix(20.,70.,wet); alb*=mix(1.,.55,wet); h*=1.-pd; spec=mix(spec,.42,pd); gl=mix(gl,90.,pd); alb*=1.-pd*.35; }
  else if(m<13.5){ vec2 q=vec2(uv.x+uv.y,uv.x-uv.y)*.86+(t2.rg-.5)*.012; vec2 c=floor(q),f=fract(q); float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); vec2 cw=fwidth(q)*1.1+.002,ci=2.*(abs(fract((q-.5*cw)*.5)-.5)-abs(fract((q+.5*cw)*.5)-.5))/cw; float ck=clamp(.5-.5*ci.x*ci.y,0.,1.); float id=h1(c+3.); float g=(1.-smoothstep(.012,.03+FW*1.3,e))*clamp(1.5-FW*12.,0.,1.); float br=step(.93,id); alb*=mix(.92,.5,ck)*(.86+.22*id)*(.62+t1.r*.66); float vein=smoothstep(.035,.0,abs(t2.r-.5+(t1.r-.5)*.5)); alb=mix(alb,alb*1.6+.01,vein*.35); alb*=1.-g*.65; h=(1.-g)*.006-br*.012+t2.r*.004; spec=mix(.34,.1,smoothstep(.45,.7,t1.g))*(1.-g); gl=80.; }
  else if(m>14.5){ float r=t1.r*.6+t2.r*.4; alb*=.8+.3*r; h=t1.r*.1+t2.r*.014; float gs=step(.985,h1(floor(P.xz*42.)))*clamp(1.6-FW*40.,0.,1.); spec=.12+gs*2.; gl=20.; alb=mix(alb,alb*vec3(.72,.82,1.),smoothstep(.55,.3,r)*.6); }
  else { vec2 s=vec2(1.5,1.1); float r=floor(uv.y/s.y); vec2 q=vec2(uv.x+mod(r,2.)*.75,uv.y); vec2 c=floor(q/s),f=fract(q/s)*s; vec2 d2=min(f,s-f); float e=min(d2.x,d2.y); float g=1.-smoothstep(.01,.028+FW,e); float rv=1.-smoothstep(.028,.046+FW,length(d2-.11)); float dm=smoothstep(.55,.8,sin((uv.x+uv.y)*21.)*sin((uv.x-uv.y)*21.))*clamp(1.4-FW*26.,0.,1.); float ru=smoothstep(.42,.75,t1.r*.7+t2.r*.4); alb*=.72+.42*h1(c); alb=mix(alb,vec3(.16,.062,.028),ru*.75); alb*=1.-g*.8; alb*=1.+rv*.5; h=dm*.002*(1.-g)+rv*.012-g*.02; metal=.6*(1.-ru); spec=mix(.75,.12,ru)*(1.-g); gl=34.; }
  #endif
  #if !defined(SKIN)&&!defined(RIG)
  if((m<7.5||m>8.5)&&m<14.5) { float lm=dot(alb,vec3(.3,.59,.11)); alb=mix(vec3(lm),alb,m>6.5&&m<7.5?.6:.66)*(m>6.5&&m<7.5?.6:.68); }
  #endif
  #ifdef SKIN
  alb*=uTone*mix(.5,1.,smoothstep(.02,.75,vP.y+(t1.r-.5)*.5));
  #endif
  // bump from height
  #ifndef LOW
  vec3 dpx=dFdx(vW),dpy=dFdy(vW); vec3 r1=cross(dpy,N),r2=cross(N,dpx); float det=dot(dpx,r1); float bs=clamp(1.4-D*.025,0.,1.); vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*bs*BUMP; vec3 Nb=normalize(abs(det)*N-gr); if(dot(Nb,Nb)>.5) N=normalize(mix(N,Nb,.85));
  #endif
  vec3 L=normalize((vec4(directionalLights[0].direction,0.)*viewMatrix).xyz);
  float sh=1.;
  #if NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow){ sh=sunShade(); sh=mix(sh,1.,smoothstep(3.2,4.6,vW.y)); }
  #endif
  float cl=texture2D(uN,vW.xz*.006+vec2(uT*.004,uT*.0022)).r; sh*=mix(.84,1.,smoothstep(.25,.7,cl));
  // cut in flat tones, like a block print: lit, shaded, and the corners darker still
  float bn=(t2.r-.5); float back=(m>6.5&&m<7.5)?max(0.,dot(-N,L))*.7:0.; float nl=smoothstep(.10,.15+FW*.5,max(dot(normalize(vNr),L),back)-bn*.06)*smoothstep(.36,.58,sh+bn*.25);
  float aq=mix(.6,1.,smoothstep(.46,.53,ao+bn*.12))*mix(.72,1.,smoothstep(.22,.28,ao+bn*.1));
  if(m<7.5||m>8.5) alb=mix(vC.rgb*vC.rgb*.74,alb,.62);
  vec3 amb=mix(uGnd,uSky,smoothstep(-.35,.35,normalize(vNr).y)*.8+.1)*aq; amb=mix(vec3(dot(amb,vec3(.3,.59,.11))),amb,1.15);
  #if defined(CAPE)
  amb*=1.35;
  #endif
  vec3 vl=vL.rgb; float vm=max(vl.r,max(vl.g,vl.b))+1e-4; vl*=mix(1.,floor(vm*4.+.5+bn*1.2)/(vm*4.),.75);
  vec3 lit=uSunC*nl*mix(.8,1.,aq)*.95+amb*1.12+vl*(1.-metal*.4)*uGlow;
  vec3 H=normalize(L+V); float sp=smoothstep(.45,.6,pow(max(0.,dot(N,H)),gl)); 
  vec3 S=uSunC*sp*spec*.3*nl;
  vec3 pl=vec3(0.); for(int i=0;i<uLights;i++){ vec3 d=uLP[i].xyz-vW; float dd=dot(d,d); float r=uLP[i].w; float at=max(0.,1.-dd/(r*r)); at*=at; at=mix(at,floor(at*5.+.5+bn)/5.,.7); if(at>0.){ d*=inversesqrt(dd+.0001); float n2=(max(0.,dot(N,d))*.8+.2)*(1.-.6*smoothstep(.7,.95,N.y))/* the ground takes less of a flash than the bodies do */; pl+=uLC[i]*at*n2; S+=uLC[i]*at*spec*smoothstep(.4,.6,pow(max(0.,dot(N,normalize(d+V))),gl))*(.6-metal*.75); } }
  lit+=pl/(1.+max(pl.r,max(pl.g,pl.b))*.55);
  vec3 col=alb*lit*(1.-metal*.35);
  vec3 R=reflect(-V,N); vec3 env=mix(uGnd*.6,uSky*1.7+uSunC*.12,smoothstep(-.3,.7,R.y)); env+=uSunC*.5*pow(max(0.,dot(R,L)),6.)*sh;
  col+=env*mix(vec3(1.),alb*3.2,metal)*spec*(.12+metal*.5+.6*pow(1.-max(0.,dot(N,V)),4.))*ao+S*mix(vec3(1.),alb*4.,metal);
  #if defined(SKIN)||defined(RIG)
  { float q=max(col.r,max(col.g,col.b)); if(q>.6) col*=(.6+(q-.6)/(1.+(q-.6)*1.7))/q; }
  #endif
  #ifdef SKIN
  float rim=pow(1.-max(0.,dot(N,V)),3.)*inn; col+=uRim*rim*(.4+.6*max(0.,N.y+.3))*(m>6.5&&m<7.5?.4:.65); col=mix(col,uFlash.rgb,min(1.,uFlash.a*(.12+1.05*rim+.12*max(0.,N.y)))); col+=uTelC*uTel*vTl*(.38+.9*rim);
  if(uDis>0.){ float nn=texture2D(uN,vP.xy*.6+vP.z*.4).r; col+=vec3(1.,.62,.3)*1.8*smoothstep(.12,.0,nn-(uDis*1.15-.05)); }
  #endif
  col+=emi;
  // the Hush: a pale sea below, thin haze with distance
  float nz=texture2D(uN,vW.xz*.018+vec2(uT*.006,-uT*.004)).r;
  float df=1.-exp(-max(0.,D-uFogS)*uFogK*(1.+.5*nz)); vec3 fc=mix(uFogC,uFogD,smoothstep(-1.,38.,vW.y));
  float d8=df*9.+(nz-.5)*.9; d8=(floor(d8)+smoothstep(.42,.58,fract(d8)))/9.; df=mix(df,d8,.8); col=mix(col,fc*(1.+.35*max(0.,dot(-V,L))),clamp(df,0.,.94));
  // Beyond the top of the noise-displaced fog, only distance haze remains.
  if(uBottom<uFogY+5.71){ float hf=smoothstep(uFogY+4.4,uFogY-.7,vW.y+(nz-.5)*2.6); hf*=hf*(3.-2.*hf)*.35+.65;
  float sub=smoothstep(-.6,1.2,uFogY-1.2-uPl.y+.6)*uCut; hf*=1.-.86*sub*(1.-smoothstep(2.5,11.,distance(vW,uPl)));
  #ifdef SKIN
  hf*=.62;
  #endif
  float lap=1.-smoothstep(.0,.55,abs(vW.y-(uFogY-1.02)+(nz-.5)*.5)); lap*=(1.-smoothstep(30.,60.,D))*(1.-.8*sub);
  col=mix(col,hush(vW.xz,D,uFogC,uSunC,uT,uN),hf); col+=(uFogC*1.1+vec3(.03,.05,.05))*lap*.55;}
  gl_FragColor=vec4(col,cov);
}`;
const lightU=()=>T.UniformsUtils.clone(T.UniformsLib.lights);
G.worldMat=()=>{const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:Object.assign(lightU(),U,{uBottom:{value:-1e6}}),lights:true,side:T.FrontSide});m.shadowSide=T.FrontSide;m.cut=on=>{if(on===!!m.defines.CUT)return;if(on){m.a2c=m.alphaToCoverage;m.defines.CUT=1;m.alphaToCoverage=true}else{delete m.defines.CUT;m.alphaToCoverage=m.a2c}m.needsUpdate=true};
  // what stands before the camera makes way only while a shot asks for it. Both programs stay with the material (G.warmCut), so the change costs nothing
  m.onBeforeRender=()=>m.cut(U.uCut.value>0||U.uNear.value>0);return m};
G.warmCut=()=>{const L=new Set();G.scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.cut)L.add(m)});for(const on of[true,false]){for(const m of L)m.cut(on);if(on)G.r.compile(G.scene,G.cam)}};
G.clothMat=()=>{const m=G.worldMat();m.defines={CAPE:1,CLOTH:1};m.side=T.DoubleSide;return m};
G.rigCloth=()=>{const m=G.clothMat();m.defines.RIG=1;return m};
G.fadeMat=()=>{const m=G.worldMat();m.defines={CAPE:1,FADE:1};m.alphaToCoverage=true;m.uniforms.uFade={value:1};return m};
G.skinMat=(NB)=>{const own={uB:{value:Array.from({length:NB*3},()=>new T.Vector4())},uFlash:{value:new T.Vector4(1,1,1,0)},uRim:{value:V3(.25,.32,.36)},uDis:{value:0},uLit:{value:1},uTone:{value:1},uDm:{value:Array.from({length:4},()=>new T.Vector4(0,0,0,0))},uTel:{value:0},uTelC:{value:V3(2.3,.42,.13)},uTelM:{value:0},uHeat:{value:new T.Vector4(2.6,.8,.16,0)},uKeen:{value:0},uBk:{value:new Array(14).fill(0)},uBkC:{value:V3(.4,1.5,1.9)},uDb:{value:new Int32Array(8)},uLag:{value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]},uAir:{value:new T.Vector4(1,0,0,0)}};
  const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:Object.assign(lightU(),U,own),lights:true,defines:{SKIN:1,NB,SWAY:1},side:T.DoubleSide});
  const d=new T.ShaderMaterial({uniforms:own,defines:{NB},side:T.DoubleSide,colorWrite:false,vertexShader:`attribute vec4 aB; uniform vec4 uB[NB*3]; uniform float uBk[14]; void main(){ int i=int(aB.x+.5)*3; vec4 a=uB[i],b=uB[i+1],c=uB[i+2]; if(aB.z>0.){ int j=int(aB.y+.5)*3; a=mix(a,uB[j],aB.z);b=mix(b,uB[j+1],aB.z);c=mix(c,uB[j+2],aB.z); } vec4 q=vec4(position,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(dot(a,q),dot(b,q),dot(c,q),1.); { float bk=aB.w>.5||aB.w<-.5?uBk[int(abs(aB.w)+.5)]:0.; if(aB.w>.5?bk>1.5:(aB.w<-.5&&bk<1.5)) gl_Position=vec4(2.,2.,1e5,1.); } }`,
    fragmentShader:`void main(){gl_FragColor=vec4(1.);}`});
  return{m,d,own}};
// drawn just before the player: shows as a flat ghost wherever something else is in front
G.ghostMat=(own,NB)=>new T.ShaderMaterial({uniforms:{...own,uFl:G.U.uFl||(G.U.uFl={value:0})},defines:{NB},depthFunc:T.GreaterDepth,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.SrcAlphaFactor,vertexShader:`attribute vec4 aB; uniform vec4 uB[NB*3]; varying float vH; void main(){ int i=int(aB.x+.5)*3; vec4 a=uB[i],b=uB[i+1],c=uB[i+2]; if(aB.z>0.){ int j=int(aB.y+.5)*3; a=mix(a,uB[j],aB.z);b=mix(b,uB[j+1],aB.z);c=mix(c,uB[j+2],aB.z); } vec4 q=vec4(position,1.); vec4 p=viewMatrix*vec4(dot(a,q),dot(b,q),dot(c,q),1.); vH=dot(b,q); p.xyz-=normalize(p.xyz)*.45; gl_Position=projectionMatrix*p; }`,fragmentShader:`uniform float uDis,uFl; varying float vH; void main(){ if(uDis>.1||vH<uFl) discard; gl_FragColor=vec4(.05,.075,.075,.5); }`});

const worldDepth=new T.MeshDepthMaterial({colorWrite:false});
// The baked meshes are large. Keep one ordered index range per view.
const views=[0,1,2].map(()=>({f:new T.Frustum(),matrix:new T.Matrix4()})),clipMatrix=new T.Matrix4();
function sliceWorld(o){
  if(!o.isMesh||o.matrixAutoUpdate||o.material!==G.wMat&&o.material!==G.cMat)return;
  o.customDepthMaterial=worldDepth;o.renderOrder=2;
  const g=o.geometry,src=g.index.array,N=src.length,step=3*64;
  const P=g.attributes.position.array,L=g.attributes.aL.array,wind=Math.abs(U.uWind.value),scale=wind/(L.BYTES_PER_ELEMENT===2?65535:255);
  const floor=o.material.uniforms.uBottom;
  let low=floor.value;for(let i=1;i<P.length;i+=3)low=Math.min(low,P[i]);floor.value=low;
  if(N<step*16)return;
  const boxes=[],v=V3();
  for(let i=0;i<N;i+=step){
    const b=new T.Box3(),end=Math.min(N,i+step);let s=0;
    for(let j=i;j<end;j++){const k=src[j];b.expandByPoint(v.fromArray(P,3*k));s=Math.max(s,L[4*k+3])}
    boxes.push(b.expandByVector(v.set(.12*s*scale+.002,.002,.29*s*scale+.002)))}
  const sphere=g.boundingSphere,R=sphere.radius+wind*.32+.005;
  const out=new src.constructor(3*N),attr=new T.BufferAttribute(out,1).setUsage(T.DynamicDrawUsage),ranges=[];
  g.setIndex(attr);
  const select=(c,k)=>{
    const start=k*N,view=views[k],f=view.f;
    clipMatrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(o.matrixWorld);
    if(!view.matrix.equals(clipMatrix))f.setFromProjectionMatrix(view.matrix.copy(clipMatrix));
    let a=ranges[k],dirty=!a;
    // The old padded planes must enclose the new view everywhere on this sphere.
    if(a)for(let i=0;i<6;i++){const p=a.f.planes[i],q=f.planes[i];
      if(p.distanceToPoint(sphere.center)-q.distanceToPoint(sphere.center)<R*p.normal.distanceTo(q.normal)+.001){dirty=true;break}}
    if(dirty){
      if(!a)a=ranges[k]={f:new T.Frustum(),mask:new Uint8Array(boxes.length),count:0};
      a.f.copy(f);for(const p of a.f.planes)p.constant+=1.4;
      let changed=false;
      for(let i=0;i<boxes.length;i++){const vis=+a.f.intersectsBox(boxes[i]);if(a.mask[i]!==vis){a.mask[i]=vis;changed=true}}
      if(changed){
        let pos=start,i=0;
        while(i<boxes.length){if(!a.mask[i]){i++;continue}const lo=i*step;while(i<boxes.length&&a.mask[i])i++;
          const hi=Math.min(i*step,N);out.set(src.subarray(lo,hi),pos);pos+=hi-lo}
        a.count=pos-start;
        if(a.count){attr.clearUpdateRanges();attr.addUpdateRange(start,a.count);attr.needsUpdate=true}}}
    g.setDrawRange(start,a.count)};
  o.onBeforeShadow=(r,s,c,shadow)=>select(shadow,0);
  o.onBeforeRender=(r,s,c)=>select(c,G.inMirror?1:2)
}

// ---------- renderer & post ----------
G.initGfx=function(canvas){
  const r=G.r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});
  r.outputColorSpace=T.LinearSRGBColorSpace;r.autoClear=true;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.info.autoReset=false;
  U.uN.value=noiseTex();
  const sc=G.scene=new T.Scene();G.cam=new T.PerspectiveCamera(40,1,.12,420);
  const sun=G.sun=new T.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);const c=sun.shadow.camera;c.left=c.bottom=-27;c.right=c.top=27;c.near=1;c.far=130;sun.shadow.bias=-.0016;
  const size=sun.shadow.mapSize,depth=new T.DepthTexture(size.x,size.y,T.UnsignedIntType);
  depth.compareFunction=T.LessEqualCompare;depth.minFilter=depth.magFilter=T.LinearFilter;U.uShade={value:depth};
  sun.shadow.map=new T.WebGLRenderTarget(size.x,size.y,{depthTexture:depth,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter});c.updateProjectionMatrix();
  sc.add(sun,sun.target);G.sunDir=V3(-.74,.78,.3).normalize();
  // Link both dissolve programs during loading, before the first hit.
  const fade=G.skinOf({},G.NB);fade.m.defines.DISSOLVE=fade.h.defines.DISSOLVE=1;
  // A spare set nobody wears keeps the body programs linked between fights.
  const hold=G.skinMat(G.NB);
  r.compile(new T.Mesh(new T.BufferGeometry(),[fade.m,fade.h,hold.m,hold.h,hold.d]),G.cam,sc);
  // sky
  const sky=G.sky=new T.Mesh(new T.SphereGeometry(300,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 d;uniform sampler2D uN;uniform float uT,uDisc,uStar,uCloud;uniform vec3 uFogC,uFogD,uSkyT,uSunC,uSunD,uClC;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  void main(){vec3 n=normalize(d);float y=n.y;vec3 L=normalize(uSunD);float sd=max(0.,dot(n,L));vec3 c=mix(uFogC,uFogD,smoothstep(-.02,.16,y));c=mix(c,uSkyT,smoothstep(.08,.62,y));
  c+=uSunC*(.16*pow(sd,6.)+.2*pow(sd,40.));
  float gb=texture2D(uN,n.xz*.9).r-.5; float by=y*7.+gb*.35; float bq=(floor(by)+smoothstep(.35,.65,fract(by)))/7.; c*=1.+(y-bq)*1.6;
  float dc=smoothstep(.9973,.99745,dot(n,L));c=mix(c,uSunC*(.55+.25*uDisc),dc*step(.01,uDisc));
  // clouds cut from flat shapes: pale face, shaded belly, one dark line
  float az=atan(n.x,n.z)/6.2831853;vec2 q1=vec2(az*2.,y*1.77)+vec2(uT*.0011,0.),q2=vec2(az*5.,y*4.68)+vec2(uT*.0016,.3);vec2 gx=vec2(dFdx(n.x)*n.z-dFdx(n.z)*n.x,dFdx(y)),gy=vec2(dFdy(n.x)*n.z-dFdy(n.z)*n.x,dFdy(y));float iz=1./(6.2831853*max(.02,dot(n.xz,n.xz)));gx.x*=iz;gy.x*=iz;float k=textureGrad(uN,q1,gx*vec2(2.,1.77),gy*vec2(2.,1.77)).r*.7+textureGrad(uN,q2,gx*vec2(5.,4.68),gy*vec2(5.,4.68)).r*.3;float th=mix(.66,.5,uCloud);float w=min(fwidth(k)*1.2+.0015,.02);float cl=smoothstep(th-w,th+w,k)*smoothstep(.0,.05,y)*smoothstep(.75,.45,y);float in2=smoothstep(th+.055-w,th+.055+w,k);float ed=smoothstep(th-w,th+w,k)*(1.-smoothstep(th+.012-w,th+.012+w,k));vec3 cc=mix(uClC*1.15+uSunC*.12,uClC*.78,in2);cc=mix(cc,uClC*.42,ed*.65);c=mix(c,cc,cl*.8);
  if(uStar>0.){vec2 g=vec2(atan(n.x,n.z)*60.,y*90.);vec2 i=floor(g);float r=h1(i);vec2 f=fract(g)-.5;c+=uStar*step(.965,r)*smoothstep(.12,.0,length(f))*smoothstep(.1,.35,y)*(1.-cl)*(.5+.5*sin(uT*2.+r*90.));}
  gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=10;sc.add(sky);
  // fog sea surface
  const sea=G.sea=new T.Mesh(new T.PlaneGeometry(700,700,1,1).rotateX(-PI/2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:HUSH+`varying vec3 w;uniform sampler2D uN;uniform float uT;uniform vec3 uFogC,uSunC,uCam,uPl;uniform float uFogY,uCut;void main(){vec3 c=hush(w.xz,distance(uCam,w),uFogC,uSunC,uT,uN);float sub=smoothstep(-.6,1.2,uFogY-1.2-uPl.y+.6)*uCut;vec3 rd=normalize(w-uCam),q=uPl+vec3(0.,.8,0.)-uCam;float r=length(q-rd*dot(q,rd))+(texture2D(uN,w.xz*.05+uT*.01).r-.5)*2.5;float cov=1.-sub*(1.-smoothstep(3.,9.5,r));cov+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.16*step(cov,.99);if(cov<.06)discard;gl_FragColor=vec4(c,cov);}`}));sea.visible=false;
  // post
  const gl=r.getContext();const hf=!!(gl.getExtension('EXT_color_buffer_half_float')||gl.getExtension('EXT_color_buffer_float'));G.hdr=hf;
  // Submit warm-up links before a fast scene change can retire them.
  const compile=r.compile.bind(r);
  r.compile=(...args)=>{const set=compile(...args);gl.flush();return set};
  // Bloom and the reflection never sample destination alpha.
  G.rgbTarget=gl.getExtension('EXT_color_buffer_float')?{format:T.RGBFormat,internalFormat:'R11F_G11F_B10F'}:{};
  const mk=(w,h,o={})=>new T.WebGLRenderTarget(w,h,Object.assign({type:hf?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},o));
  const rt=G.rt={main:mk(4,4,{depthBuffer:true,samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),b:[]};for(let i=0;i<5;i++)rt.b.push(mk(4,4,G.rgbTarget));
  const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;qs.add(q);
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';const pm=(fs,u)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
  const down=pm(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;vec3 f(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));return th>0.?c*smoothstep(th,th+.9,l):c;}void main(){gl_FragColor=vec4((f(vec2(-1.,-1.))+f(vec2(1.,-1.))+f(vec2(-1.,1.))+f(vec2(1.,1.))+f(vec2(0.))*2.)/6.,1.);}`,{t:{value:null},px:{value:new T.Vector2()},th:{value:0}});
  const up=pm(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){
    // Pair the four contributing texels on each axis, including the subpixel phase.
    vec2 p=v/px-.5,f=fract(p),o=floor(p)+.5,L=3.-2.*f,R=1.+2.*f;
    vec2 a=(o-1.+(2.-f)/L)*px,b=(o+1.+f/R)*px;
    vec3 c=L.y*(L.x*texture2D(t,a).rgb+R.x*texture2D(t,vec2(b.x,a.y)).rgb)+R.y*(L.x*texture2D(t,vec2(a.x,b.y)).rgb+R.x*texture2D(t,b).rgb);
    gl_FragColor=vec4(c*(k/16.),1.);}`,{t:{value:null},px:{value:new T.Vector2()},k:{value:1}});up.blending=T.AdditiveBlending;up.transparent=true;
  const fin=G.fin=pm(`varying vec2 v;uniform sampler2D t,b,dt,uN;uniform vec2 px;uniform float ink,uT,desat,hurt,fade,asp,ab;uniform vec3 fadeC,tintS,tintH;uniform float imp,impI,cut,rush;uniform vec3 cutP;uniform float cutZ;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 c=v-.5;vec3 col;vec2 v0=v;float cl=0.;if(cut>0.){vec2 q=(v-cutP.xy)*vec2(asp,1.);vec2 d=vec2(cos(cutP.z),sin(cutP.z));float s=dot(q,vec2(-d.y,d.x)),a=dot(q,d);v0+=d/vec2(asp,1.)*sign(s)*cut*.016;float e=max(0.,1.-abs(a)/.4);v0+=d/vec2(asp,1.)*sign(s)*cut*.016*(e-1.)*.7;s+=a*a*.09;float w=.0105*cut*e*sqrt(e);cl=smoothstep(w+.0012,w,abs(s))*step(.001,e)*step(cutZ,texture2D(dt,v).r);}
  #define v v0
  float iw=0.;vec4 src=texture2D(t,v);
  if(imp<=0.){if(ab>0.){vec2 o=c*dot(c,c)*ab*.3;col=vec3(src.r,texture2D(t,v-o).g,texture2D(t,v-o*2.).b);}else col=src.rgb;}else col=vec3(0.);
  if(ink>0.){ // a line wherever the depth breaks; flat ground at any slant gives none
    vec2 o=px*ink; float c0=texture2D(dt,v).r; float l=texture2D(dt,v-vec2(o.x,0.)).r,r=texture2D(dt,v+vec2(o.x,0.)).r,u=texture2D(dt,v+vec2(0.,o.y)).r,d=texture2D(dt,v-vec2(0.,o.y)).r; float z=1.-c0; float e=max(abs(l+r-2.*c0),abs(u+d-2.*c0))/max(z,1e-6); float near=min(1.,z*110.); float w=smoothstep(.05,.16,e)*smoothstep(.02,.22,near); iw=w;col*=mix(1.,.2,w*mix(.35,.92,smoothstep(.1,.6,near))); }
  float pf=texture2D(uN,v*vec2(asp,1.)*2.3).b*.6+texture2D(uN,v*vec2(asp*.8,1.6)*.9).a*.4;
  float sk=smoothstep(-.986,-.975,-src.a)*smoothstep(.95,.965,src.a);pf=mix(pf,.5,.9*sk); // Keep skin grain low in both passes.
  if(imp<=0.){col+=texture2D(b,v).rgb*.5; vec2 q=c*vec2(mix(1.,asp,.35),1.);float vg=1.-dot(q,q)*.95;col*=mix(.42,1.,smoothstep(0.,.95,vg));
  col=aces(col*.9);float l=dot(col,vec3(.299,.587,.114));col=mix(col,vec3(l),desat);col=mix(col*tintS,col*tintH,smoothstep(.05,.7,l));col+=(tintS-1.)*.03*(1.-l);
  col=pow(max(col,0.),vec3(1./2.2)); col=mix(col,col*col*(3.-2.*col),.32);
  col*=.955+.09*pf; col=mix(col,vec3(.42,.06,.05)*(.4+l),hurt*smoothstep(.28,.8,length(c)*1.25)); float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453);col+=(g-.5)*.02*(1.-.8*sk);}
  #undef v
  if(imp<=0.&&rush>0.){vec2 q=c*vec2(asp,1.);float an=atan(q.y,q.x);float n=texture2D(uN,vec2(an*3.2,floor(uT*24.)*.17)).b,m=texture2D(uN,vec2(an*1.3,floor(uT*24.)*.31)).a;float L=smoothstep(.62,.72,n*.7+m*.4)*smoothstep(.30,.62,length(q)+(m-.5)*.1);col=mix(col,vec3(.93,.96,1.),L*rush*.75);}
  if(imp>0.){ // only the two of them, cut out of paper: bodies in one tone, their inner drawing in the other
    const vec3 K=vec3(.299,.587,.114);vec2 o=px*1.6;vec4 m=src;float g0=sqrt(dot(m.rgb,K)),g1=sqrt(dot(texture2D(t,v0+vec2(o.x,0.)).rgb,K)),g2=sqrt(dot(texture2D(t,v0+vec2(0.,o.y)).rgb,K));float ln=max(iw,smoothstep(.09,.2,abs(g0-g1)+abs(g0-g2)));float L=clamp(m.a,0.,1.)*(1.-ln*.95);L=impI>.5?1.-L:L;col=mix(vec3(.05,.05,.09),vec3(.96,.94,.88),L)*(.97+.06*pf);}
  col=mix(col,imp>0.?vec3(.9,.25,.1):vec3(1.),cl);
  gl_FragColor=vec4(mix(col,fadeC,fade),1.);}`,{t:{value:null},b:{value:null},dt:{value:null},uN:U.uN,px:{value:new T.Vector2()},ink:{value:1},uT:U.uT,desat:{value:.06},hurt:{value:0},fade:{value:0},fadeC:{value:V3()},asp:{value:1},ab:{value:0},imp:{value:0},impI:{value:0},cut:{value:0},cutP:{value:V3(.5,.5,0)},cutZ:{value:0},rush:{value:0},tintS:{value:V3(.93,1,1.08)},tintH:{value:V3(1.03,1,.95)}});
  // edges: the finished picture once more, smoothed only along its own steps, and set to the size of the screen
  const ldr=rt.ldr=mk(4,4,{type:T.UnsignedByteType}),aa=pm(`varying vec2 v;uniform sampler2D t;uniform vec2 px;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
  void main(){vec3 m=texture2D(t,v).rgb;float M=L(m),a=L(texture2D(t,v+px*vec2(-1.,1.)).rgb),b=L(texture2D(t,v+px).rgb),c=L(texture2D(t,v-px).rgb),d=L(texture2D(t,v+px*vec2(1.,-1.)).rgb);float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));
   if(hi-lo<max(.05,hi*.125)){gl_FragColor=vec4(m,1.);return;}
   vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+k),-8.,8.)*px;
   vec3 A=.5*(texture2D(t,v+g*(1./3.-.5)).rgb+texture2D(t,v+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb);float l=L(B);gl_FragColor=vec4(l<lo||l>hi?A:B,1.);}`,{t:{value:null},px:{value:new T.Vector2()}});G.aa=true;
  const pass=(m,to)=>{q.material=m;r.setRenderTarget(to);r.render(qs,qc)};
  G.setSize=function(w,h,dpr,out=dpr){r.setPixelRatio(1);out=G.aa?Math.max(out,dpr):dpr;r.setSize(w*out|0,h*out|0,false);const W=w*dpr|0,H=h*dpr|0;ldr.setSize(G.aa?W:4,G.aa?H:4);aa.uniforms.px.value.set(1/W,1/H);rt.main.setSize(W,H);let a=W,b=H;for(const x of rt.b){a=Math.max(2,a>>1);b=Math.max(2,b>>1);x.setSize(a,b)}G.cam.aspect=w/h;if(G.mirror)G.mirror.size(W,H);fin.uniforms.asp.value=w/h;fin.uniforms.px.value.set(1/W,1/H);fin.uniforms.ink.value=Math.max(.8,dpr*.62);G.W=W;G.H=H};
  // Without implicit resolve, three leaves the multisample draw buffer bound here.
  const explicit=!r.extensions.has('WEBGL_multisampled_render_to_texture'),spent=[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT];
  let arenaMat;
  G.render=function(){
    if(G.wMat!==arenaMat){arenaMat=G.wMat;arenaMat.uniforms.uBottom.value=G.cMat.uniforms.uBottom.value=1e6;sc.traverse(sliceWorld)}
    r.info.reset();U.uCam.value.copy(G.cam.position);if(!U.uAt.value)G.paintSheet();G.toonLight();sea.position.set(Math.round(G.cam.position.x),U.uFogY.value-1.2,Math.round(G.cam.position.z));
    if(G.mirror&&G.mirror.on&&!(fin.uniforms.imp.value>0))G.mirror.draw(r,sc);U.uCam.value.copy(G.cam.position);
    const only=fin.uniforms.imp.value>0,hid=[];if(only){for(const o of sc.children)if(o.visible&&!o.isLight&&!o.userData.fig&&o!==sun.target){o.visible=false;hid.push(o)}r.setClearColor(0,0)}
    r.setRenderTarget(rt.main);r.render(sc,G.cam);
    if(explicit&&rt.main.samples>0)gl.invalidateFramebuffer(gl.DRAW_FRAMEBUFFER,spent);
    if(only){for(const o of hid)o.visible=true;r.setClearColor(0,1)}r.shadowMap.autoUpdate=false;
    if(!only){let src=rt.main;rt.b.forEach((x,i)=>{down.uniforms.t.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);down.uniforms.th.value=i?0:.95;pass(down,x);src=x});
    r.autoClear=false;for(let i=4;i>0;i--){up.uniforms.t.value=rt.b[i].texture;up.uniforms.px.value.set(1/rt.b[i].width,1/rt.b[i].height);up.uniforms.k.value=.8;pass(up,rt.b[i-1])}r.autoClear=true}
    fin.uniforms.t.value=rt.main.texture;fin.uniforms.b.value=only?null:rt.b[0].texture;fin.uniforms.dt.value=rt.main.depthTexture;if(G.aa){pass(fin,ldr);aa.uniforms.t.value=ldr.texture;pass(aa,null)}else pass(fin,null);r.shadowMap.autoUpdate=true;
  };
};
}
