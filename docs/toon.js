// The look: flat colour cut in two or three tones, ink lines, painted faces and cloth
'use strict';
{
const T=THREE,U=G.U;
Object.assign(U,{uKey:{value:V3(.3,.6,.7)},uShC:{value:V3(.5,.5,.68)},uLtC:{value:V3(1,1,1)},uPx:{value:.002},uInkK:{value:1},uAt:{value:null},uNm:{value:null},uNk:{value:.55},uPk:{value:0},uBl:{value:1},uHt:{value:new T.Vector4(1,1,1,0)},uHe:{value:new T.Vector4(1,1,1,0)},uHc:{value:-1},uTR:{value:Array.from({length:24},()=>new T.Vector4(0,0,0,0))},uTP:{value:Array.from({length:24},()=>new T.Vector4(1,1,0,0))}});
const PRE=`
attribute vec4 aN; attribute vec4 aC; attribute vec4 aL;
#ifdef SKIN
attribute vec4 aB; uniform vec4 uB[NB*3]; uniform vec3 uCam; uniform vec4 uFR; uniform float uMo; // uMo: (-1 the small one, whose round cheeks must not fold over) a mouth that stands open cuts into the profile
// from the side a drawn head is not a box: eyes, temple locks and ornaments sit further back and the cheek shows its width. Only when a head is seen from the side, its front is swept back with the distance from the nose
void side(inout vec3 p,float m){ if(int(aB.x+.5)!=2||uFR.x<-8.) return; float r=uFR.w/.236; vec3 h=normalize(vec3(uB[6].x,uB[7].x,uB[8].x)),o=vec3(dot(uB[6],vec4(p,1.)),dot(uB[7],vec4(p,1.)),dot(uB[8],vec4(p,1.)));
  float k=smoothstep(.74,.96,abs(dot(normalize(uCam-o),h)))*(1.-aB.z*step(2.5,aB.y)),y=(p.y-uFR.y)/uFR.w; bool f=m>10.5&&m<11.5;
  p.z-=k*.62*min(abs(p.x),.13*r)*(f?smoothstep(0.,(uMo<0.?.15:.04)*r,p.z)*smoothstep(.04,.22,y):max(smoothstep(-.17*r,-.01*r,p.z),smoothstep(.115*r,.135*r,abs(p.x))*(m>11.5&&m<12.5?0.:1.)));
  if(f&&p.z>0.) p.z-=k*max(uMo,0.)*.021*r*exp(-pow((y-.212)/.030,2.))*smoothstep(.034*r,.012*r,abs(p.x)); }
uniform float uKeen; uniform float uBk[14]; varying float vBk;
#define GONE { float bk=aB.w>.5||aB.w<-.5?uBk[int(abs(aB.w)+.5)]:0.; vBk=aB.w>.5?bk:aB.w<-.5||int(aB.x+.5)==15?-1.:0.; if(aB.w>.5?bk>1.5:(aB.w<-.5&&bk<1.5)) gl_Position=vec4(2.,2.,1e5,1.); }
#define KW .009
// Hair is not one sheet: every lock trails the head by its own spring, some quick and some slow, and stirs a little when she stands. uLag: how far the quick and the slow one hang behind (world), w = her size; uAir: her right hand side, w = time
attribute vec4 aH; uniform vec4 uLag[2]; uniform vec4 uAir;
void hair(inout vec3 p){ if(aH.x<=0.||uLag[0].w<=0.) return; float w=aH.x,f=aH.y,g=fract(f*7.31),s=uLag[0].w; vec3 d=mix(uLag[0].xyz,uLag[1].xyz,f)*(.65+.7*g);
  float t=uAir.w,a=sin(t*(1.15+.5*g)+f*6.2832-w*1.7)+.45*sin(t*2.3+g*6.2832-w*2.6); d+=uAir.xyz*(a*(.011+uLag[1].w*.022)+(f-.5)*uLag[1].w*.05)*s; d*=w; d.y+=min(dot(d,d)/(.5*s),.06*s); p+=d; }
void sk(inout vec3 p,inout vec3 n){ int i=int(aB.x+.5)*3; vec4 a=uB[i],b=uB[i+1],c=uB[i+2]; if(aB.z>0.){ int j=int(aB.y+.5)*3; a=mix(a,uB[j],aB.z);b=mix(b,uB[j+1],aB.z);c=mix(c,uB[j+2],aB.z); } vec4 q=vec4(p,1.); p=vec3(dot(a,q),dot(b,q),dot(c,q)); n=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n))); hair(p); }
#else
void sk(inout vec3 p,inout vec3 n){}
#endif
`;
const VS=`
#include <common>
#include <shadowmap_pars_vertex>
`+PRE+`
varying vec3 vW,vP,vN; varying vec4 vC; varying float vM; varying vec2 vU; varying float vT;
#ifdef SKIN
varying vec4 vDm; uniform highp int uDb[8]; // which bones a burn may reach, 24 a word
float dmOn(int k,int b){ return float((uDb[k*2+b/24]>>(b%24))&1); }
varying float vE; varying vec4 vL; // vE: how far to her left the eye stands. vL: the normal in her own space, and how squarely this spot faces the eye
#endif
void main(){
  vec3 p=position,n=aN.xyz;
  #ifdef SKIN
  { int bx=int(aB.x+.5),by=int(aB.y+.5); for(int k=0;k<4;k++) vDm[k]=mix(dmOn(k,bx),dmOn(k,by),aB.z); }
  vL=vec4(n,0.); vE=0.; { float mm=floor(aC.a*255./16.+.1); if(mm>10.5&&mm<11.5){ vec3 a=p,b=n; sk(a,b); vL.w=dot(b,normalize(uCam-a)); vec3 hx=vec3(uB[6].x,uB[7].x,uB[8].x); vE=dot(normalize(hx),normalize(uCam-a)); } }
  #endif
  vP=position; vM=floor(aC.a*255./16.+.1); vC=vec4(aC.rgb*aC.rgb,aN.w);
  if(vM>10.5&&vM<11.5) n=normalize(vec3(n.x*.55,n.y*.18+.06,max(n.z,.35)));
  
  #ifdef SKIN
  if(vM>13.5&&vM<14.5) p+=n*min(uKeen,1.)*KW;
  #endif
  #ifdef SKIN
  side(p,vM);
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
${G.pcf}
uniform vec4 uHt,uHe,uHs; uniform float uHf; uniform vec3 uHd; uniform float uHc; uniform sampler2D uN,uAt,uNm; uniform float uNk,uPk,uBl; uniform vec4 uTR[24]; uniform vec4 uTP[24]; uniform float uT,uFogK,uFogS,uGlow; uniform vec3 uCam,uKey,uShC,uLtC,uSunC,uFogC,uFogD;
uniform int uLights; uniform vec4 uLP[6]; uniform vec3 uLC[6];
varying vec3 vW,vP,vN; varying vec4 vC; varying float vM; varying vec2 vU; varying float vT;
#ifdef SKIN
uniform vec4 uFlash; uniform vec4 uHeat; uniform float uKeen; uniform vec3 uRim; uniform float uDis,uLit,uTone; uniform sampler2D uFace; uniform vec4 uFR; uniform float uBu; uniform vec2 uFC,uFM; uniform float uWr; varying float vE; varying vec4 vL; uniform sampler2D uFS; uniform vec3 uSk; uniform vec3 uSs; uniform float uGy; // uFS: the shadow the hair throws on the face, uSk: her skin's own balance. uWr: from this depth on the drawing goes round the side of a very round head

#endif
#ifdef SKIN
varying float vBk; uniform vec3 uBkC; uniform vec4 uDm[4]; varying vec4 vDm; // uDm: where a part was torn off (bind pose) and how far the burn reaches
// cracks: edges of broken cells, spreading as k grows. x: how deep in the crack, y: its glowing heart
vec2 crack(vec3 p,float k){ vec2 q=vec2(p.x+p.z*.8,p.y)*15.,g=floor(q),f=q-g; float a=9.,b=9.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 o=vec2(float(i),float(j)),h=g+o; vec2 r=fract(sin(vec2(dot(h,vec2(127.1,311.7)),dot(h,vec2(269.5,183.3))))*43758.5453); float d=length(o+r-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } float e=b-a,m=texture2D(uN,p.xy*1.3+p.z).r; float w=.13*k*smoothstep(1.-k*.95-.12,1.-k*.95+.12,m+.2); w=max(w,min(length(fwidth(q))*.9,.22)*smoothstep(.004,.03,w)); /* never thinner than a pixel, or it turns to dots */ return vec2(1.-smoothstep(w*.75,w,e),1.-smoothstep(w*.22,w*.45,e)); }
#endif
#ifdef SKIN
#define uFRy uFR.y
#else
#define uFRy 99.
#endif
float st(float e,float x,float w){ return smoothstep(e-w,e+w,x); }
void main(){
  float m=vM; vec3 V=uCam-vW; float D=length(V); V/=D; vec3 N=normalize(vN); bool back=dot(N,V)<0.; 
  if(!(m>10.5&&m<11.5)) if(back) N=-N;
  if(m>11.5&&m<12.5){ N.y*=mix(1.,.06,smoothstep(.16,-.02,vP.y-uFR.y)); N=normalize(N); } // hanging hair takes its light from the side: where it falls over the shoulders it would turn white in one line
  #ifdef DISSOLVE
  float nn=texture2D(uN,vP.xy*.6+vP.z*.4).r; if(uDis>0.&&nn<uDis*1.15-.05) discard;
  #endif
  vec3 alb=vC.rgb; float br=texture2D(uN,vec2(vP.x+vP.z,vP.y)*1.7).r; float br2=texture2D(uN,vec2(vP.x*1.3-vP.z,vP.y*.35)*2.3).b;
  float fa=0.; float glowT=0.,sd=.5; vec2 nm=vec2(0.);
  if(vT>.5){ int t=int(vT+.5); vec4 R=uTR[t]; vec4 rp=uTP[t]; vec2 q=vU*rp.xy; vec2 dx=dFdx(q)*R.zw,dy=dFdy(q)*R.zw,uv=R.xy+clamp(fract(q),.0008,.9992)*R.zw; vec4 c=textureGrad(uAt,uv,dx,dy); if(uNk!=0.||uPk!=0.){vec3 nt=textureGrad(uNm,uv,dx,dy).rgb; nm=(nt.rg-.502)*2.*uNk*(1.+uPk*.6); sd=mix(.5,nt.b,uPk);} vec3 ca=c.rgb*c.rgb; { float bl=clamp((ca.b-max(ca.r,ca.g))*2.2,0.,1.); ca=mix(ca,vec3(dot(ca,vec3(.32,.5,.18))),bl*.82*uPk*uBl*(1.-rp.w)); } if(m>11.5&&m<12.5) { { vec4 h=abs(vT-uHf)<.5||abs(vT-uHc)<.5?uHt:uHs; ca=clamp(ca*h.rgb+h.a,0.,1.); } ca=mix(ca,uHe.rgb*(.55+.9*dot(c.rgb,vec3(.333))),uHe.a*max(smoothstep(.52,.02,vU.y)*(uWr>0.?.5:1.)*max(smoothstep(-.02,.03,vP.z),smoothstep(.04,-.24,vP.y-uFR.y)),(uWr>0.?smoothstep(.16,-.26,vP.y-uFR.y)*step(vP.z,.02):.8*smoothstep(-.02,-.60,vP.y-uFR.y)))*step(.5,abs(vT-uHc))); } alb=mix(alb,ca,c.a); glowT=c.a*rp.z; }
  #ifdef SKIN
  if(m>10.5&&m<11.5){ vec2 q=(vP.xy+vec2(sign(vP.x)*max(0.,uWr-vP.z)*.36,0.)-uFR.xy)/uFR.zw; alb*=uSk; if(uWr<0.){ float ex=abs(q.x-.5)-.248,W=.105,k=.30*smoothstep(.62,.97,abs(vE)); q.x+=sign(q.x-.5)*ex*k*(1.-smoothstep(0.,W,abs(ex)))*smoothstep(.36,.42,q.y)*smoothstep(.68,.62,q.y); } if(vP.z>(uWr<0.?-.03:-.12)&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 c=texture2D(uFace,(q+(q.y<.3?uFM:uFC))*.5,-.8); c.a*=smoothstep(.000,.020,vP.z/uFR.w*.236+step(0.,uWr)); fa=c.a; alb=mix(alb,pow(c.rgb,vec3(2.55,2.62,2.42))*(1.+.16*smoothstep(.80,.92,min(c.r,c.g))*step(.36,q.y))*(q.y<.30?vec3(1.0,.74,.79):vec3(1.05)),c.a); } }
  #endif
  float sh=1.;
  #if NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow){ sh=sunShade(); }
  #endif
  vec3 K=normalize(uKey); float d=dot(N,K)*.5+.5;
  // folds and seams only push the edge between light and shade
  if(uNk!=0.){ vec3 px=dFdx(vW),py=dFdy(vW); vec2 ux=dFdx(vU),uy=dFdy(vU); float dt=sign(ux.x*uy.y-uy.x*ux.y); vec3 Tn=(px*uy.y-py*ux.y)*dt,Bn=(py*ux.x-px*uy.x)*dt; float lt=dot(Tn,Tn),lb=dot(Bn,Bn); if(lt>0.&&lb>0.) d+=nm.x*dot(Tn,K)*inversesqrt(lt)+nm.y*dot(Bn,K)*inversesqrt(lb); } d+=min(0.,sd-.48)*1.15; d*=mix(.62,1.,vC.a); if(m>11.5&&m<12.5) sh=mix(sh,1.,mix(.88,.95,smoothstep(-.05,.05,vP.y-uFRy))); d=min(d,mix(.40,1.,sh)); if(m>10.5&&m<11.5) d=max(d,.64); if(uWr>0.&&m>11.5&&m<12.5) { d=max(d,.64*smoothstep(.72,.84,vC.a)); if(vP.z<0.) alb*=1.-.20*exp(-pow((vP.y-uFR.y-.27)/.10,2.)); } /* the small one's hair is flat colour, dark only in the gaps */ float aw=fwidth(d)*.8+.006;
  float thr=.5+(br-.5)*.06+(br2-.5)*.05; if(m>9.5&&m<11.5) thr=.47; if(m>11.5&&m<12.5) thr=.46; 
  float lit=st(thr,d,aw), deep=1.-st(thr-.2,d,aw);
  // the shadow is the colour's own darker neighbour, not grey
  #ifdef SKIN
  if(m>9.5&&m<10.5&&uFR.x>-8.){ float hr=uFR.w/.236; vec2 q=vec2(abs(vP.x),vP.y-uFR.y)/hr; alb*=mix(vec3(1.),vec3(.90,.74,.79)*uSk,smoothstep(-.17,-.03,q.y)*smoothstep(.02,.0,q.y-.03)*smoothstep(.075,.05,q.x)); }
  #endif
  float l0=dot(alb,vec3(.3,.59,.11)); vec3 sat=max(vec3(0.),mix(vec3(l0),alb,1.08)); vec3 shd=sat*uShC; if(m>9.5&&m<11.5) shd=alb*mix(uSs,vec3(.70,.72,.77),smoothstep(-.07,.0,alb.b-alb.r))*mix(vec3(1.),uShC*1.7,.45);
  if(m>11.5&&m<12.5) shd=mix(shd,alb*uHd,.88); // hair in shade keeps its colour
  { float yl=clamp((min(alb.r,alb.g)-alb.b)*2.2,0.,1.); if(m<11.5||m>12.5) shd*=mix(vec3(1.),vec3(1.42,1.12,.78),yl); } vec3 col=mix(shd,alb*uLtC,lit); col=mix(col,m>11.5&&m<12.5?alb*vec3(.44,.42,.41):shd*mix(vec3(1.),uShC,.75),deep*(m>9.5&&m<11.5?.35:.8));
  if(back&&!(m>10.5&&m<11.5)) col*=.62;
  #ifdef SKIN
  if(m>10.5&&m<11.5){ // the face is modelled like the head sheets: soft turns of the form in the head's own space, the same in every arena
    float hr=uFR.w/.236,x=vP.x/hr,ax=abs(x),h=(vP.y-uFR.y)/hr-.006; vec3 n=normalize(vec3(vL.x,vL.y*.30,max(vL.z,-.2))); float skin=1.-fa*.75;
    #define BL(cx,cy,sx,sy) exp(-((cx)*(cx))/((sx)*(sx))-((cy)*(cy))/((sy)*(sy)))
    float nz=max(n.z,vL.w*1.02), z=vP.z/hr, jw=h-.056*clamp((.080-z)/.112,0.,1.); float t1=1.-smoothstep(.45,.95,nz), t2=(1.-smoothstep(-.05,.40,nz))*.85;
    t1=max(t1,smoothstep(.040,-.020,z)); t2=max(t2,smoothstep(.026,-.004,jw)*smoothstep(.070,.025,z)); // in front of the ear and along the jaw
    t2=max(t2,smoothstep(.014,-.002,h)*.5);                    // under the jaw
    t1=max(t1,BL(ax-.030,h-.139,.020,.011)*.75*skin);                                  // hollow between brow and lid
    t1=max(t1,BL(ax-.0125,h-.118,.007,.020)*.60*skin);                                 // beside the bridge of the nose
    t1=max(t1,BL(x+.0095,h-.076,.0050,.0120)*.85*skin);                                // the nose's shaded side
    t1=max(t1,BL(x,h-.0615,.0085,.0042)*.95*skin); t1=max(t1,BL(x,h-.0285,.013,.0045)*.70*skin); // under the nose, under the lip
    vec3 k=mix(vec3(1.),vec3(.965,.815,.850),t1); k=mix(k,vec3(.80,.52,.58),t2);
    float bl=BL(ax-.058,h-.084,.027,.019)*(1.0+uBu); k*=mix(vec3(1.),vec3(1.,.70,.76),min(bl*1.7/(1.+bl*.7),1.)*skin);
    vec2 q=(vP.xy-uFR.xy)/uFR.zw; float fs=texture2D(uFS,q).r*smoothstep(.010,.055,z); k*=mix(vec3(1.),vec3(.72,.43,.52),fs*mix(1.,.55,fa));
    k+=vec3(.05,.075,.075)*(BL(x,h-.030+.012,.014,.008)+BL(ax-.040,h-.098,.016,.006)*.6+BL(x-.002,h-.105,.003,.022))*skin*(1.-fs);  // chin, top of the cheek, ridge of the nose
    k+=vec3(1.)*BL(x,h-.0745,.0016,.0052)*(1.-fs)*(1.-smoothstep(.55,.85,abs(vE)));  // the light on the tip of the nose
    { float sd1=-sign(vE), tn=smoothstep(.30,.55,abs(vE))*(1.-smoothstep(.80,.95,abs(vE))), u=(h-.071)/.020, xl=sd1*mix(.0062,.0030,u); k*=mix(vec3(1.),vec3(.52,.26,.25),tn*exp(-pow((x-xl)/.00125,2.))*smoothstep(0.,.2,u)*smoothstep(1.,.45,u)*.8); k*=mix(vec3(1.),vec3(.50,.25,.25),tn*BL(x-sd1*.0040,h-.0665,.0022,.0011)*.8); } // turned away, the bridge of the nose draws a short line on its far side
    if(uGy>0.) k=mix(k,vec3(dot(k,vec3(.4,.5,.1)))*vec3(1.02,.99,1.),uGy*(1.-fa)); // a face without blood turns grey, not pink
    col=alb*k*mix(vec3(1.),uLtC,.45); }
  #endif
  vec3 R=reflect(-V,N); float nv=max(0.,dot(N,V));
  if(m>5.5&&m<6.5){ float b=st(.34,R.y+(br2-.5)*.1,.03+fwidth(R.y)); float b2=st(.72,dot(R,K),.02+fwidth(R.y)); col=mix(alb*uShC*.75,alb*1.05*uLtC,b); col+=b2*(alb*.7+.22)*uLtC; col=mix(col,alb*uShC*.42,(1.-st(-.25,R.y,.04))*.7); }
  else if(m>8.5&&m<9.5){ float g=st(.955,dot(N,normalize(K+V)),.006+fwidth(nv)*.5); col+=g*.3*uLtC*mix(vec3(1.),alb/max(.2,max(alb.r,max(alb.g,alb.b))),.75); /* the shine on gold is gold */ float s=st(.8,br2*.6+br*.4,.03)*.0; col*=1.-s; }
  else if(m>11.5&&m<12.5&&vT>.5){ float s1=smoothstep(.70,.92,sd)*.24*(.35+.65*lit);
    #ifdef SKIN
    // the crown carries one soft ring of light, broken up along the strands; below it hair sinks into its own shade towards the nape
    float hr=uFR.w/.236; vec3 o=vec3(vP.x,vP.y-uFR.y-.13*hr,vP.z+.010*hr)/(.12*hr); float R=length(o); o/=max(R,.01);
    float u=vU.x*3.1+vT*.37, a=texture2D(uN,vec2(u,.31)).r-.5, b=texture2D(uN,vec2(u*1.9,.77)).r-.5; float e=o.y+a*.26+b*.12;
    float ring=smoothstep(.60,.72,e)*smoothstep(.90,.77,e)*smoothstep(1.75,1.45,R)*smoothstep(-.25,.15,o.z+.35*abs(o.x)); ring*=smoothstep(.0,.13,b+a*.5);
    s1=max(s1,ring*(.62+.38*lit)); 
    #endif
    col=mix(col,min(vec3(1.),alb*1.5+mix(vec3(.16,.165,.18),alb/max(.12,dot(alb,vec3(.3,.59,.11)))*.17,.6))*uLtC,s1); }
  else if(m>11.5&&m<12.5){ // hair: a jagged band of light, and strands
    float a=vU.x*3.+vP.x*30.; float jag=abs(fract(a)-.5)*2.; float b=dot(N,normalize(V*.55+vec3(0.,.8,0.)+K*.25)); float r1=st(.90+.045*jag,b,.008)*(1.-st(.975-.02*jag,b,.008)); col=mix(col,min(vec3(1.),alb*1.5+.12)*uLtC,r1*.85*step(.02,lit+.3)); 
    float sx=abs(fract(vU.x*4.+.5)-.5); float fw=fwidth(vU.x)*4.; float ln=(1.-smoothstep(.02,.05+fw,sx))*clamp(1.4-fw*3.,0.,1.)*smoothstep(.04,.2,vU.x)*smoothstep(.96,.8,vU.x)*smoothstep(.02,.35,vU.y); col*=1.-.38*ln; }
  #ifdef SKIN
  else if(m>13.5&&m<14.5){ float b=st(.1,R.y+dot(R,K)*.5,.05+fwidth(R.y)); col=mix(alb*uShC,alb*1.15*uLtC,b)+.1; col+=vec3(.75,.9,1.)*min(uKeen,1.)*st(.7,1.-nv,.05)*.5; float hot=clamp(uKeen-1.,0.,1.); col=mix(col,mix(vec3(1.7,.95,.3),vec3(1.9,.22,.1),clamp(uKeen-2.,0.,1.))*(b>.5?1.:.62),hot); col+=uHeat.rgb*uHeat.a*.35; }
  else if(m>14.5){ float hv=.45+1.1*smoothstep(.3,.72,br); col=col*(1.-min(.45,uHeat.a*.3))+uHeat.rgb*uHeat.a*hv*mix(.1,.55,smoothstep(.45,.75,br))*.8; }
  #endif
  // lamps: also in flat steps
  vec3 pl=vec3(0.); for(int i=0;i<uLights;i++){ vec3 q=uLP[i].xyz-vW; float dd=dot(q,q),r=uLP[i].w; float at=max(0.,1.-dd/(r*r)); at*=at; if(at>0.){ q*=inversesqrt(dd+.0001); pl+=uLC[i]*at*(.16+.84*st(.42,dot(N,q)*.5+.5-.08,aw+.02)); } } col+=alb*pl/(1.+max(pl.r,max(pl.g,pl.b))*.9)*.62;
  #ifdef SKIN
  float w2=fwidth(nv)+.01; vec3 Ls=normalize((vec4(directionalLights[0].direction,0.)*viewMatrix).xyz); float rs=st(.12,dot(N,Ls),.05)*sh; float rim=1.-st(m>9.5&&m<11.5?.22:.3,nv,w2); if(!back) col+=rim*rs*(alb*.55+.07)*uSunC*.62;
  col=mix(col,uFlash.rgb,min(1.,uFlash.a*(.03+.8*rim))); col*=uTone;
  #ifdef DISSOLVE
  if(uDis>0.) col+=vec3(1.,.62,.3)*1.8*smoothstep(.12,.0,nn-(uDis*1.15-.05));
  #endif
  if(vBk>.02&&vBk<1.5){ vec2 c=crack(vP,vBk); col=mix(col,vec3(.012,.012,.02),c.x); col+=uBkC*c.y*(.75+.25*sin(uT*9.+vP.y*20.)); }
  // round a broken part her shell is burnt open: soot, an ember edge, and the dark machine inside with its lines lit
  if(vBk>-.5&&!(m>10.5&&m<12.5)) for(int i=0;i<4;i++){ vec4 q=uDm[i]; if(q.w<.01) continue; float e=1.-distance(vP,q.xyz)/q.w-(1.-vDm[i])*1.7; if(e<-.6) continue;
    float n0=texture2D(uN,vec2(vP.x+vP.z*.7,vP.y)*1.1).r-.5,n1=texture2D(uN,vec2(vP.x-vP.z*.7,vP.y)*3.7).b-.5; e+=n0*1.0+n1*.12;
    float aw2=fwidth(e)+.004,in1=smoothstep(.40-aw2,.40+aw2,e); col*=1.-.62*smoothstep(-.02,.36,e);
    float rib=smoothstep(.30,.38,abs(fract(vP.y*9.+n0*.5)-.5)); vec3 mt=mix(vec3(.030,.030,.042),vec3(.105,.108,.13),lit)*(1.-.35*rib);
    float ln=smoothstep(.10,.05,abs(fract(vP.y*6.5+n0*.8)-.5))*step(.5,fract((vP.x-vP.z)*3.1+floor(vP.y*6.5)*.37)); mt+=uBkC*ln*(.42+.24*sin(uT*5.+vP.y*30.));
    col=mix(col,mt,in1); col+=uBkC*(1.-smoothstep(.004,.022+aw2*.5,abs(e-.40)))*(.42+.14*sin(uT*7.+n1*30.)); }
  if(m>7.5&&m<8.5) col=alb*mix(.25,1.9,uLit);
  col+=alb*glowT*uLit*1.6;
  #endif
  float df=1.-exp(-max(0.,D-uFogS)*uFogK); col=mix(col,mix(uFogC,uFogD,smoothstep(-1.,38.,vW.y)),clamp(df,0.,.9)*.7);
  gl_FragColor=vec4(col,m>9.5&&m<11.5?.97:1.);
}`;
// ink: the same body pushed outwards, seen from inside
const HV=`uniform float uPx,uInkK; varying vec3 c; varying float z; attribute vec3 aS;`+PRE.replace('attribute vec4 aN;','attribute vec4 aN;')+`
#ifdef SKIN
varying vec3 vP;
#endif

#ifdef SKIN
uniform vec3 uHk; uniform float uGy;
#endif
void main(){ vec3 p=position;
  #ifdef SKIN
  vec3 n=aS; vP=position;
  #else
  vec3 n=aN.xyz;
  #endif
  
  #ifdef SKIN
  { float bm=floor(aC.a*255./16.+.1); if(bm>13.5&&bm<14.5) p+=n*min(uKeen,1.)*KW; side(p,bm); }
  #endif
  sk(p,n); vec4 q=viewMatrix*vec4(p,1.); float d=-q.z; vec3 vn=mat3(viewMatrix)*n; float w=clamp(d*uPx*INK*uInkK,.0012,.03)*(1.-aL.a)*mix(1.,.62,smoothstep(2.6,5.2,d));
  #ifdef SKIN
  { float hs=floor(aC.a*255./16.+.1); if(hs>9.5&&hs<11.5) w*=.55; }
  #endif
  q.xy+=normalize(vn.xy+1e-5)*w*min(1.,length(vn.xy)*1.6);
  #ifdef SKIN
  { float hs=floor(aC.a*255./16.+.1); q.z-=hs>11.5&&hs<12.5?max(w*1.2,.012):w*1.2; } // strands lie closer together than the line is deep: without this it breaks through in rows of dots
  #else
  q.z-=w*1.2;
  #endif
  gl_Position=projectionMatrix*q; if(aL.a>.998) gl_Position=vec4(2.,2.,1e5,1.); /* no ink at all, not a shell of no thickness */ vec3 a=aC.rgb*aC.rgb; c=a*.05+vec3(.004,.004,.010); z=d;
  #ifdef SKIN
  { float hm=floor(aC.a*255./16.+.1); if(hm>11.5&&hm<12.5) c=uHk; if(hm>9.5&&hm<11.5) c=a*mix(vec3(.30,.13,.13),vec3(.10,.09,.13),step(.5,uGy)); }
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
  #ifdef DISSOLVE
  float nn=texture2D(uN,vP.xy*.6+vP.z*.4).r; if(uDis>0.&&nn<uDis*1.15-.05) discard;
  #endif
  float df=1.-exp(-max(0.,z-uFogS)*uFogK); gl_FragColor=vec4(mix(c,uFogC,clamp(df,0.,.9)*.7),1.); }`;
const lightU=()=>T.UniformsUtils.clone(T.UniformsLib.lights);
const old=G.skinMat;
G.skinMat=(NB,wear)=>{const o=old(NB),own=o.own;Object.assign(own,wear?G.wear(wear):null,{uFace:{value:null},uFS:{value:G.noShade||(G.noShade=(()=>{const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return t})())},uGy:{value:wear==='lix'?.85:0},uSs:{value:new T.Vector3(...({shuo:[.84,.67,.72],long:[.84,.64,.67],shen:[.84,.64,.69],shang:[.84,.64,.69],qi:[.84,.62,.64],li:[.80,.58,.60],lix:[.70,.72,.80]}[wear]||[.84,.56,.56]))},uSk:{value:new T.Vector3(...(G.SKIN&&G.SKIN[wear]||[1.11,.95,1.13]))},uBu:{value:G.HEADS&&G.HEADS[wear]&&wear!=='lix'?G.HEADS[wear].bu??.42:0},uWr:{value:wear==='liq'?.11:-9},uMo:{value:wear==='gen'||wear==='nuo'?1:wear==='liq'?-1:0},uFR:{value:new T.Vector4(-9,-9,.001,.001)},uFC:{value:new T.Vector2(0,1)},uFM:{value:new T.Vector2(0,1)}});
  o.m.dispose();const skin=G.skinOf(own,NB),d=o.d;skin.m.addEventListener('dispose',()=>d.dispose());return{...skin,d,own}};
// a second body in the same clothes: used for the pieces that fly off
// Keep early depth rejection until a fighter starts dissolving.
function dissolve(){if(this.uniforms.uDis.value>0&&!this.defines.DISSOLVE){this.defines.DISSOLVE=1;this.needsUpdate=true}}
G.skinOf=(own,NB)=>{const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:Object.assign(lightU(),U,own),lights:true,defines:{SKIN:1,NB},side:T.DoubleSide}),h=new T.ShaderMaterial({vertexShader:HV,fragmentShader:HF,uniforms:Object.assign({},U,own),defines:{SKIN:1,NB,INK:'2.7'},side:T.BackSide});m.onBeforeRender=h.onBeforeRender=dissolve;return{m,h}};
// what hangs before the face throws a soft shadow on it: hair and ornaments drawn flat from the front, a little lower than they are. Only hair and what sits on the head bone: a spear held upright in the resting pose must not leave its mark
G.faceShade=(g,F)=>{const n=160,m=new Float32Array(n*n),[X,Y,W,H]=F,r=H/.236,p=g.attributes.position.array,c=g.attributes.aC,B=g.attributes.aB.array,ix=g.index.array,end=g.userData&&g.userData.full||ix.length,M=i=>Math.floor((c.normalized?c.getW(i)*255:c.array[i*4+3])/16+.1),px=i=>(p[i*3]+.0035*r-X)/W*n,py=i=>(p[i*3+1]-.0175*r-Y)/H*n;
 for(let i=0;i<end;i+=3){const a=ix[i],b=ix[i+1],d=ix[i+2],k=M(a);if(k===6||k===10||k===11||k!==12&&B[a*4]!==2||p[a*3+2]<.035*r||p[a*3+1]<Y||p[a*3+1]>Y+H*1.3||Math.abs(p[a*3])>.13*r)continue;const x0=px(a),y0=py(a),x1=px(b),y1=py(b),x2=px(d),y2=py(d),A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(A)<1e-6)continue;
  for(let y=Math.max(0,Math.floor(Math.min(y0,y1,y2)));y<=Math.min(n-1,Math.max(y0,y1,y2));y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1,x2)));x<=Math.min(n-1,Math.max(x0,x1,x2));x++){const u=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/A,v=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/A;if(u>-.05&&v>-.05&&u+v<1.05)m[y*n+x]=1}}
 let s=m;for(let k=0;k<2;k++)for(const e of[1,n]){const o=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let t=0,w=0;for(let j=-1;j<=1;j++){const q=e===1?x+j:y+j;if(q<0||q>=n)continue;t+=s[y*n+x+j*e]*(j?1:2);w+=j?1:2}o[y*n+x]=t/w}s=o}
 const d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++)d[i*4]=d[i*4+1]=d[i*4+2]=s[i]*255,d[i*4+3]=255;const t=new T.DataTexture(d,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t};
G.rigCloth=()=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:Object.assign(lightU(),U),lights:true,side:T.DoubleSide});
G.clothInk=()=>new T.ShaderMaterial({vertexShader:HV,fragmentShader:HF,uniforms:U,defines:{INK:'2.0'},side:T.BackSide});
// average the normals of touching corners so the ink line never splits
G.smoothN=g=>{const A=g.attributes,p=A.position.array,n=A.aN.array,b=A.aB.array,N=p.length/3,o=new Float32Array(N*3);
  // Probe by rounded position, then check all five fields on a collision.
  const tab=new Uint32Array(2**Math.ceil(Math.log2(2*N||1))),mask=tab.length-1,to=new Uint32Array(N),sum=new Int32Array(N*3);let empty=false;
  for(let i=0;i<N;i++){const j=i*3,k=i*4,x=Math.round(p[j]*4000),y=Math.round(p[j+1]*4000),z=Math.round(p[j+2]*4000);let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&mask,r;
    while((r=tab[h]-1)>=0){if(Math.round(p[r*3]*4000)===x&&Math.round(p[r*3+1]*4000)===y&&Math.round(p[r*3+2]*4000)===z&&b[r*4]===b[k]&&b[r*4+3]===b[k+3])break;h=(h+1)&mask}
    if(r<0){tab[h]=i+1;r=i}const a=to[i]=r*3;sum[a]+=n[k];sum[a+1]+=n[k+1];sum[a+2]+=n[k+2];if(!(n[k]|n[k+1]|n[k+2]))empty=true}
  // Pinched tips can have zero normals. Rebuild only those from incident faces.
  if(empty){
    const ix=g.index.array;
    for(let j=0;j<ix.length;j++){const i=ix[j],k=i*4;if(n[k]|n[k+1]|n[k+2])continue;
      const a=i*3,r=j-j%3,t=3*ix[r+(j+1)%3],u=3*ix[r+(j+2)%3];
      const x=p[t]-p[a],y=p[t+1]-p[a+1],z=p[t+2]-p[a+2],h=p[u]-p[a],v=p[u+1]-p[a+1],w=p[u+2]-p[a+2];
      o[a]+=y*w-z*v;o[a+1]+=z*h-x*w;o[a+2]+=x*v-y*h}
    for(let i=0;i<N;i++){const k=i*4;if(n[k]|n[k+1]|n[k+2])continue;
      const j=i*3,x=o[j],y=o[j+1],z=o[j+2],l=Math.hypot(x,y,z);
      if(l)for(let q=0;q<3;q++)n[k+q]=Math.round(o[j+q]*127/l);else n[k+1]=127}}
  for(let i=0;i<N;i++){const a=to[i],x=sum[a],y=sum[a+1],z=sum[a+2],l=Math.sqrt(x*x+y*y+z*z);for(let q=0;q<3;q++)o[i*3+q]=l>.05*127?sum[a+q]/l:n[i*4+q]/127}
  g.setAttribute('aS',new T.BufferAttribute(o,3))};
// each frame: a studio light that belongs to the fighters, bent towards the sun of the place
const kf=V3(),kr=V3(),ku=V3();
G.toonLight=()=>{const c=G.cam,s=U.uSunC.value,k=U.uSky.value,mx=Math.max(s.x,s.y,s.z,.01),mk=Math.max(k.x,k.y,k.z,.01);c.matrixWorld.extractBasis(kr,ku,kf);U.uKey.value.copy(G.sunDir).multiplyScalar(.75).addScaledVector(kr,-.55).addScaledVector(ku,.55).addScaledVector(kf,.55).normalize();
  const n=G.toonK??1;U.uLtC.value.set(lerp(1,s.x/mx,.28)*n,lerp(1,s.y/mx,.28)*n,lerp(1,s.z/mx,.28)*n);U.uShC.value.set(lerp(.46,k.x/mk*.62,.55)*n,lerp(.44,k.y/mk*.62,.55)*n,lerp(.62,k.z/mk*.62,.55)*n);const f=U.uFogC.value,b=smooth(.5,.7,f.x*.3+f.y*.59+f.z*.11),h=U.uShC.value,m=(h.x*.3+h.y*.59+h.z*.11)*1.32;h.set(lerp(h.x,lerp(h.x*1.32,m,.3),b),lerp(h.y,lerp(h.y*1.32,m,.3),b),lerp(h.z,lerp(h.z*1.32,m,.3),b));U.uPx.value=2*Math.tan(c.fov*PI/360)/Math.min(innerHeight,900)};
}
