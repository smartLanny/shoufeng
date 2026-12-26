// The look: flat colour cut in two or three tones, ink lines, painted faces and cloth
'use strict';
{
const T=THREE,U=G.U;
Object.assign(U,{uKey:{value:V3(.3,.6,.7)},uShC:{value:V3(.5,.5,.68)},uLtC:{value:V3(1,1,1)},uPx:{value:.002},uInkK:{value:1},uAt:{value:null},uNm:{value:null},uNk:{value:.55},uPk:{value:0},uBl:{value:1},uTR:{value:Array.from({length:24},()=>new T.Vector4(0,0,0,0))},uTP:{value:Array.from({length:24},()=>new T.Vector4(1,1,0,0))}});
const PRE=`
attribute vec4 aN; attribute vec4 aC; attribute vec4 aL;
#ifdef SKIN
attribute vec4 aB; uniform vec4 uB[NB*3]; uniform float uKeen; uniform float uBk[14]; varying float vBk;
#define GONE { float bk=aB.w>.5||aB.w<-.5?uBk[int(abs(aB.w)+.5)]:0.; vBk=aB.w>.5?bk:0.; if(aB.w>.5?bk>1.5:(aB.w<-.5&&bk<1.5)) gl_Position=vec4(2.,2.,2.,1.); }
#define KW .009
void sk(inout vec3 p,inout vec3 n){ int i=int(aB.x+.5),j=int(aB.y+.5); float w=aB.z; vec4 a=mix(uB[i*3],uB[j*3],w),b=mix(uB[i*3+1],uB[j*3+1],w),c=mix(uB[i*3+2],uB[j*3+2],w); vec4 q=vec4(p,1.); p=vec3(dot(a,q),dot(b,q),dot(c,q)); n=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n))); }
#else
void sk(inout vec3 p,inout vec3 n){}
#endif
`;
const VS=`
#include <common>
#include <shadowmap_pars_vertex>
`+PRE+`
varying vec3 vW,vP,vN; varying vec4 vC; varying float vM; varying vec2 vU; varying float vT;
void main(){
  vec3 p=position,n=aN.xyz; vP=position; vM=floor(aC.a*255./16.+.1); vC=vec4(aC.rgb*aC.rgb,aN.w);
  if(vM>10.5&&vM<11.5) n=normalize(vec3(n.x*.55,n.y*.18+.06,max(n.z,.35)));
  
  #ifdef SKIN
  if(vM>13.5&&vM<14.5) p+=n*min(uKeen,1.)*KW;
  #endif
  sk(p,n); vec4 worldPosition=vec4(p,1.); vec3 transformedNormal=normalize(normalMatrix*n); vW=p; vN=n; vU=aL.rg; vT=floor(aL.b*255.+.5);
  gl_Position=projectionMatrix*viewMatrix*worldPosition;
  #ifdef SKIN
  GONE
  #endif
  #include <shadowmap_vertex>
}`;
const FS=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform sampler2D uN,uAt,uNm; uniform float uNk,uPk,uBl; uniform vec4 uTR[24]; uniform vec4 uTP[24]; uniform float uT,uFogK,uFogS,uGlow; uniform vec3 uCam,uKey,uShC,uLtC,uSunC,uFogC,uFogD;
uniform vec4 uLP[6]; uniform vec3 uLC[6];
varying vec3 vW,vP,vN; varying vec4 vC; varying float vM; varying vec2 vU; varying float vT;
#ifdef SKIN
uniform vec4 uFlash; uniform vec4 uHeat; uniform float uKeen; uniform vec3 uRim; uniform float uDis,uLit,uTone; uniform sampler2D uFace; uniform vec4 uFR; uniform vec2 uFC,uFM;
#endif
#ifdef SKIN
varying float vBk; uniform vec3 uBkC;
// cracks: edges of broken cells, spreading as k grows. x: how deep in the crack, y: its glowing heart
vec2 crack(vec3 p,float k){ vec2 q=vec2(p.x+p.z*.8,p.y)*15.,g=floor(q),f=q-g; float a=9.,b=9.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 o=vec2(float(i),float(j)),h=g+o; vec2 r=fract(sin(vec2(dot(h,vec2(127.1,311.7)),dot(h,vec2(269.5,183.3))))*43758.5453); float d=length(o+r-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } float e=b-a,m=texture2D(uN,p.xy*1.3+p.z).r; float w=.13*k*smoothstep(1.-k*.95-.12,1.-k*.95+.12,m+.2); w=max(w,min(length(fwidth(q))*.9,.22)*smoothstep(.004,.03,w)); /* never thinner than a pixel, or it turns to dots */ return vec2(1.-smoothstep(w*.75,w,e),1.-smoothstep(w*.22,w*.45,e)); }
#endif
float st(float e,float x,float w){ return smoothstep(e-w,e+w,x); }
void main(){
  float m=vM; vec3 V=uCam-vW; float D=length(V); V/=D; vec3 N=normalize(vN); bool back=dot(N,V)<0.; 
  if(!(m>10.5&&m<11.5)) if(back) N=-N;
  #ifdef SKIN
  if(uDis>0.){ float nn=texture2D(uN,vP.xy*.6+vP.z*.4).r; if(nn<uDis*1.15-.05) discard; }
  #endif
  vec3 alb=vC.rgb; float br=texture2D(uN,vec2(vP.x+vP.z,vP.y)*1.7).r; float br2=texture2D(uN,vec2(vP.x*1.3-vP.z,vP.y*.35)*2.3).b;
  float glowT=0.,sd=.5; vec2 nm=vec2(0.);
  if(vT>.5){ int t=int(vT+.5); vec4 R=uTR[t]; vec4 rp=uTP[t]; vec2 q=vU*rp.xy; vec2 dx=dFdx(q)*R.zw,dy=dFdy(q)*R.zw; vec4 c=textureGrad(uAt,R.xy+clamp(fract(q),.0008,.9992)*R.zw,dx,dy); vec3 nt=textureGrad(uNm,R.xy+clamp(fract(q),.0008,.9992)*R.zw,dx,dy).rgb; nm=(nt.rg-.502)*2.*uNk*(1.+uPk*.6); sd=mix(.5,nt.b,uPk); vec3 ca=c.rgb*c.rgb; { float bl=clamp((ca.b-max(ca.r,ca.g))*2.2,0.,1.); ca=mix(ca,vec3(dot(ca,vec3(.32,.5,.18))),bl*.82*uPk*uBl*(1.-rp.w)); } alb=mix(alb,ca,c.a); glowT=c.a*rp.z; }
  #ifdef SKIN
  if(m>10.5&&m<11.5){ vec2 q=(vP.xy-uFR.xy)/uFR.zw; if(vP.z>.02&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 c=texture2D(uFace,(q+(q.y<.3?uFM:uFC))*.5); alb=mix(alb,c.rgb*c.rgb,c.a); } }
  #endif
  float sh=1.;
  #if NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow){ sh=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]); }
  #endif
  vec3 K=normalize(uKey); float d=dot(N,K)*.5+.5;
  // folds and seams only push the edge between light and shade
  { vec3 px=dFdx(vW),py=dFdy(vW); vec2 ux=dFdx(vU),uy=dFdy(vU); float dt=sign(ux.x*uy.y-uy.x*ux.y); vec3 Tn=(px*uy.y-py*ux.y)*dt,Bn=(py*ux.x-px*uy.x)*dt; float lt=dot(Tn,Tn),lb=dot(Bn,Bn); if(lt>0.&&lb>0.) d+=nm.x*dot(Tn,K)*inversesqrt(lt)+nm.y*dot(Bn,K)*inversesqrt(lb); } d+=min(0.,sd-.48)*1.15; d*=mix(.62,1.,vC.a); d=min(d,mix(.40,1.,sh)); float aw=fwidth(d)*.8+.006;
  float thr=.5+(br-.5)*.06+(br2-.5)*.05; if(m>9.5&&m<11.5) thr=.47+(br-.5)*.04; if(m>11.5&&m<12.5) thr=.46+(br-.5)*.05; 
  float lit=st(thr,d,aw), deep=1.-st(thr-.2,d,aw);
  // the shadow is the colour's own darker neighbour, not grey
  float l0=dot(alb,vec3(.3,.59,.11)); vec3 sat=max(vec3(0.),mix(vec3(l0),alb,1.08)); vec3 shd=sat*uShC; if(m>9.5&&m<11.5) shd=alb*vec3(.84,.56,.56)*mix(vec3(1.),uShC*1.7,.45);
  { float yl=clamp((min(alb.r,alb.g)-alb.b)*2.2,0.,1.); shd*=mix(vec3(1.),vec3(1.42,1.12,.78),yl); } vec3 col=mix(shd,alb*uLtC,lit); col=mix(col,shd*mix(vec3(1.),uShC,.75),deep*(m>9.5&&m<11.5?.35:.8));
  if(back&&!(m>10.5&&m<11.5)) col*=.62;
  vec3 R=reflect(-V,N); float nv=max(0.,dot(N,V));
  if(m>5.5&&m<6.5){ float b=st(.34,R.y+(br2-.5)*.1,.03+fwidth(R.y)); float b2=st(.72,dot(R,K),.02+fwidth(R.y)); col=mix(alb*uShC*.75,alb*1.05*uLtC,b); col+=b2*(alb*.7+.22)*uLtC; col=mix(col,alb*uShC*.42,(1.-st(-.25,R.y,.04))*.7); }
  else if(m>8.5&&m<9.5){ float g=st(.955,dot(N,normalize(K+V)),.006+fwidth(nv)*.5); col+=g*.3*uLtC; float s=st(.8,br2*.6+br*.4,.03)*.0; col*=1.-s; }
  else if(m>11.5&&m<12.5&&vT>.5){ col=mix(col,min(vec3(1.),alb*1.5+vec3(.07,.075,.08))*uLtC,smoothstep(.78,.86,sd)*(.35+.65*lit)); }
  else if(m>11.5&&m<12.5){ // hair: a jagged band of light, and strands
    float a=vU.x*3.+vP.x*30.; float jag=abs(fract(a)-.5)*2.; float b=dot(N,normalize(V*.55+vec3(0.,.8,0.)+K*.25)); float r1=st(.90+.045*jag,b,.008)*(1.-st(.975-.02*jag,b,.008)); col=mix(col,min(vec3(1.),alb*1.5+.12)*uLtC,r1*.85*step(.02,lit+.3)); 
    float sx=abs(fract(vU.x*4.+.5)-.5); float fw=fwidth(vU.x)*4.; float ln=(1.-smoothstep(.02,.05+fw,sx))*clamp(1.4-fw*3.,0.,1.)*smoothstep(.04,.2,vU.x)*smoothstep(.96,.8,vU.x)*smoothstep(.02,.35,vU.y); col*=1.-.38*ln; }
  #ifdef SKIN
  else if(m>13.5&&m<14.5){ float b=st(.1,R.y+dot(R,K)*.5,.05+fwidth(R.y)); col=mix(alb*uShC,alb*1.15*uLtC,b)+.1; col+=vec3(.75,.9,1.)*min(uKeen,1.)*st(.7,1.-nv,.05)*.5; float hot=clamp(uKeen-1.,0.,1.); col=mix(col,mix(vec3(1.7,.95,.3),vec3(1.9,.22,.1),clamp(uKeen-2.,0.,1.))*(b>.5?1.:.62),hot); col+=uHeat.rgb*uHeat.a*.35; }
  else if(m>14.5){ float hv=.45+1.1*smoothstep(.3,.72,br); col=col*(1.-min(.45,uHeat.a*.3))+uHeat.rgb*uHeat.a*hv*mix(.1,.55,smoothstep(.45,.75,br))*.8; }
  #endif
  // lamps: also in flat steps
  vec3 pl=vec3(0.); for(int i=0;i<6;i++){ vec3 q=uLP[i].xyz-vW; float dd=dot(q,q),r=uLP[i].w; float at=max(0.,1.-dd/(r*r)); at*=at; if(at>0.){ q*=inversesqrt(dd+.0001); pl+=uLC[i]*at*(.16+.84*st(.42,dot(N,q)*.5+.5-.08,aw+.02)); } } col+=alb*pl/(1.+max(pl.r,max(pl.g,pl.b))*.9)*.62;
  #ifdef SKIN
  float w2=fwidth(nv)+.01; vec3 Ls=normalize((vec4(directionalLights[0].direction,0.)*viewMatrix).xyz); float rs=st(.12,dot(N,Ls),.05)*sh; float rim=1.-st(m>9.5&&m<11.5?.22:.3,nv,w2); if(!back) col+=rim*rs*(alb*.55+.07)*uSunC*.62;
  col=mix(col,uFlash.rgb,min(1.,uFlash.a*(.03+.8*rim))); col*=uTone;
  if(uDis>0.){ float nn=texture2D(uN,vP.xy*.6+vP.z*.4).r; col+=vec3(1.,.62,.3)*1.8*smoothstep(.12,.0,nn-(uDis*1.15-.05)); }
  if(vBk>.02&&vBk<1.5){ vec2 c=crack(vP,vBk); col=mix(col,vec3(.012,.012,.02),c.x); col+=uBkC*c.y*(.75+.25*sin(uT*9.+vP.y*20.)); }
  if(m>7.5&&m<8.5) col=alb*mix(.25,1.9,uLit);
  col+=alb*glowT*uLit*1.6;
  #endif
  float df=1.-exp(-max(0.,D-uFogS)*uFogK); col=mix(col,mix(uFogC,uFogD,smoothstep(-1.,38.,vW.y)),clamp(df,0.,.9)*.7);
  gl_FragColor=vec4(col,1.);
}`;
// ink: the same body pushed outwards, seen from inside
const HV=`uniform float uPx,uInkK; varying vec3 c; varying float z; attribute vec3 aS;`+PRE.replace('attribute vec4 aN;','attribute vec4 aN;')+`
#ifdef SKIN
varying vec3 vP;
#endif

#ifdef SKIN
uniform vec3 uHk;
#endif
void main(){ vec3 p=position;
  #ifdef SKIN
  vec3 n=aS; vP=position;
  #else
  vec3 n=aN.xyz;
  #endif
  
  #ifdef SKIN
  { float bm=floor(aC.a*255./16.+.1); if(bm>13.5&&bm<14.5) p+=n*min(uKeen,1.)*KW; }
  #endif
  sk(p,n); vec4 q=viewMatrix*vec4(p,1.); float d=-q.z; vec3 vn=mat3(viewMatrix)*n; float w=clamp(d*uPx*INK*uInkK,.0012,.03)*(1.-aL.a)*mix(1.,.62,smoothstep(2.6,5.2,d)); q.xy+=normalize(vn.xy+1e-5)*w*min(1.,length(vn.xy)*1.6); q.z-=w*1.2; gl_Position=projectionMatrix*q; vec3 a=aC.rgb*aC.rgb; c=a*.05+vec3(.004,.004,.010); z=d;
  #ifdef SKIN
  { float hm=floor(aC.a*255./16.+.1); if(hm>11.5&&hm<12.5) c=uHk; }
  #endif
  #ifdef SKIN
  GONE
  #endif
  }`;
const HF=`varying vec3 c; varying float z; uniform vec3 uFogC; uniform float uFogK,uFogS;
#ifdef SKIN
varying vec3 vP; uniform float uDis; uniform sampler2D uN;
#endif
void main(){
  #ifdef SKIN
  if(uDis>0.){ float nn=texture2D(uN,vP.xy*.6+vP.z*.4).r; if(nn<uDis*1.15-.05) discard; }
  #endif
  float df=1.-exp(-max(0.,z-uFogS)*uFogK); gl_FragColor=vec4(mix(c,uFogC,clamp(df,0.,.9)*.7),1.); }`;
const lightU=()=>T.UniformsUtils.clone(T.UniformsLib.lights);
const old=G.skinMat;
G.skinMat=(NB,wear)=>{const o=old(NB),own=o.own;Object.assign(own,wear?G.wear(wear):null,{uFace:{value:null},uFR:{value:new T.Vector4(-9,-9,.001,.001)},uFC:{value:new T.Vector2(0,1)},uFM:{value:new T.Vector2(0,1)}});
  o.m.dispose();return{...G.skinOf(own,NB),d:o.d,own}};
// a second body in the same clothes: used for the pieces that fly off
G.skinOf=(own,NB)=>({m:new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:Object.assign(lightU(),U,own),lights:true,defines:{SKIN:1,NB},side:T.DoubleSide}),h:new T.ShaderMaterial({vertexShader:HV,fragmentShader:HF,uniforms:Object.assign({},U,own),defines:{SKIN:1,NB,INK:'2.7'},side:T.BackSide})});
G.rigCloth=()=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:Object.assign(lightU(),U),lights:true,side:T.DoubleSide});
G.clothInk=()=>new T.ShaderMaterial({vertexShader:HV,fragmentShader:HF,uniforms:U,defines:{INK:'2.0'},side:T.BackSide});
// average the normals of touching corners so the ink line never splits
G.smoothN=g=>{const p=g.attributes.position.array,n=g.attributes.aN.array,b=g.attributes.aB.array,N=p.length/3,M=new Map(),o=new Float32Array(N*3);const key=i=>Math.round(p[i*3]*4000)+','+Math.round(p[i*3+1]*4000)+','+Math.round(p[i*3+2]*4000)+','+b[i*4]+','+b[i*4+3];for(let i=0;i<N;i++){const k=key(i);let a=M.get(k);if(!a)M.set(k,a=[0,0,0]);for(let q=0;q<3;q++)a[q]+=n[i*4+q]/127}for(let i=0;i<N;i++){const a=M.get(key(i)),l=hyp(...a);if(l>.05)for(let q=0;q<3;q++)o[i*3+q]=a[q]/l;else for(let q=0;q<3;q++)o[i*3+q]=n[i*4+q]/127}g.setAttribute('aS',new T.BufferAttribute(o,3))};
// each frame: a studio light that belongs to the fighters, bent towards the sun of the place
const kf=V3(),kr=V3(),ku=V3();
G.toonLight=()=>{const c=G.cam,s=U.uSunC.value,k=U.uSky.value,mx=Math.max(s.x,s.y,s.z,.01),mk=Math.max(k.x,k.y,k.z,.01);c.matrixWorld.extractBasis(kr,ku,kf);U.uKey.value.copy(G.sunDir).multiplyScalar(.75).addScaledVector(kr,-.55).addScaledVector(ku,.55).addScaledVector(kf,.55).normalize();
  const n=G.toonK??1;U.uLtC.value.set(lerp(1,s.x/mx,.28)*n,lerp(1,s.y/mx,.28)*n,lerp(1,s.z/mx,.28)*n);U.uShC.value.set(lerp(.46,k.x/mk*.62,.55)*n,lerp(.44,k.y/mk*.62,.55)*n,lerp(.62,k.z/mk*.62,.55)*n);const f=U.uFogC.value,b=smooth(.5,.7,f.x*.3+f.y*.59+f.z*.11),h=U.uShC.value,m=(h.x*.3+h.y*.59+h.z*.11)*1.32;h.set(lerp(h.x,lerp(h.x*1.32,m,.3),b),lerp(h.y,lerp(h.y*1.32,m,.3),b),lerp(h.z,lerp(h.z*1.32,m,.3),b));U.uPx.value=2*Math.tan(c.fov*PI/360)/Math.min(innerHeight,900)};
}
