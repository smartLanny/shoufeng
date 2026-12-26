// Ming, after the design sheet in art/out/li: a small round head, a bell of navy cloth, white machine limbs, hair like surf
'use strict';
{
const{B,M,L,X3,nz,sub,cr,spl,clump,plate,HT,over,lock,hipY,chY,GD,FACE,loft,headY}=G.GK;
const N0=0x242c66,ND=0x1a2150,W=0xf8fafd,WS=0xccd4ea,BL=0x2e66dc,CY=0x12dcf4,LT=0xa4eefc,H=0x3566d4,HD=0x2348ac,HL=0x5c98f6,HT2=0xa2ecfd;
const mix=(a,b,t)=>{const A=hex(a),C=hex(b);return A.map((v,i)=>lerp(v,C[i],t))};
// a surface from a function (u,v)->point, facing `o`
const sheet=(K,nu,nv,f,col,o,{mat=M.cloth,T=0}={})=>{const b=K.single,s0=b.n,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const at=(i,j)=>P[clamp(j,0,nv)*(nu+1)+clamp(i,0,nu)];let sg=0;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=at(i,j),du=sub(at(i+1,j),at(i-1,j)),dv=sub(at(i,j+1),at(i,j-1));let n=nz(X3(du,dv));const O=typeof o==='function'?o(p):o,d=n[0]*O[0]+n[1]*O[1]+n[2]*O[2];if(d<0)n=n.map(v=>-v);sg+=d;const c=typeof col==='function'?col(i/nu,j/nv):hex(col);const v=b.v(...p,...n,...c,mat,0);b.l[v*4]=i/nu*255;b.l[v*4+1]=(1-j/nv)*255;b.l[v*4+2]=T}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const v=s0+j*(nu+1)+i,w=v+nu+1;sg>0?b.ix.push(v,v+1,w+1,v,w+1,w):b.ix.push(v,w+1,v+1,v,w,w+1)}};
// gathered cloth along a path: E out along the cloth, Nn away from it
const frill=(K,P,E,Nn,h,{n=60,wv=9,amp=.012,c=W,c2=WS,ph=0,taper=0}={})=>{const Q=spl(P,n),e=(t,p)=>typeof E==='function'?E(t,p):E,m=(t,p)=>typeof Nn==='function'?Nn(t,p):Nn;sheet(K,n,3,(u,v)=>{const p=Q[Math.round(u*n)],s=Math.sin(u*wv*TAU+ph),a=e(u,p),b=m(u,p),k=v*(taper?Math.min(1,Math.sin(PI*clamp(.06+u*.88))*2):1);return[0,1,2].map(i=>p[i]+a[i]*h*k*(1+.08*s)+b[i]*(.004+amp*s*v*k))},(u,v)=>mix(c,c2,v>0?smooth(.1,.9,-Math.sin(u*wv*TAU+ph))*(.35+.65*v):.5),p=>m(0,p))};
// round machine interface: ring, dark seat, lamp. o = which way it looks
const port=(K,x,y,z,r,o,{lamp=CY,seat=N0,rim=W,d=.022}={})=>{const b=K.single,n0=b.n,O=nz(o),U=Math.abs(O[1])>.9?[1,0,0]:nz(X3([0,1,0],O)),V=X3(O,U);K.lathe(0,0,0,[[r*.96,0],[r,d*.3],[r*.95,d*.8],[r*.7,d]],20,rim,M.bone,{cap:false,j:0});K.lathe(0,d*.7,0,[[r*.72,0],[r*.6,.001]],18,seat,M.bone,{cap:true,j:0});K.lathe(0,d*.72,0,[[r*.5,0],[r*.48,.004],[r*.001,.008]],16,lamp,M.stone,{cap:false,j:0});
  for(let i=n0;i<b.n;i++){const p=[b.p[i*3],b.p[i*3+1],b.p[i*3+2]],q=[b.nr[i*4],b.nr[i*4+1],b.nr[i*4+2]];for(let k=0;k<3;k++){b.p[i*3+k]=[x,y,z][k]+U[k]*p[0]+O[k]*p[1]-V[k]*p[2]*-1;b.nr[i*4+k]=U[k]*q[0]+O[k]*q[1]+V[k]*q[2]}}
  // the turn above mirrors one axis, so turn the faces too
  };
// a fin in two colours with a hard edge between them, ribs drawn on the pale part
const fin=(K,top,bot,th,o,{split=.46,ca=N0,cb=LT,ribs=6,rc=0x3f74d0,edge=BL,n=18}={})=>{const b=K.single,A=spl(top,n),Z=spl(bot,n),G0=[0,.07,.08,.25,split-.004,split+.004,.62,.8,1],m=G0.length-1;
  for(const side of[1,-1]){const s0=b.n;for(let i=0;i<=n;i++)for(let e=0;e<=m;e++){const g=G0[e],t=i/n,sp=g,q=[0,1,2].map(k=>lerp(A[i][k],Z[i][k],sp)),h=th*Math.sin(PI*clamp(g*.94+.03))*Math.sin(PI*clamp(.14+t*.84));const nn=nz([0,1,2].map(k=>o[k]*side+(Z[i][k]-A[i][k])*(g-.5)*1.8));b.v(...q.map((v,k)=>v+o[k]*side*h),...nn,...hex(e<2?edge:e<5?ca:cb),M.cloth,0)}
    for(let i=0;i<n;i++)for(let e=0;e<m;e++){const v=s0+i*(m+1)+e,w=v+m+1;const p=k=>[b.p[k*3],b.p[k*3+1],b.p[k*3+2]],f=X3(sub(p(v+1),p(v)),sub(p(w),p(v))),d=(f[0]*o[0]+f[1]*o[1]+f[2]*o[2])*side;d>0?b.ix.push(v,v+1,w+1,v,w+1,w):b.ix.push(v,w+1,v+1,v,w,w+1)}
    for(let i=0;i<ribs;i++){const t=.1+i/ribs*.8,a=cr(A,t),z=cr(Z,Math.min(1,t+.04)),h=th*Math.sin(PI*clamp(.14+t*.84)),P=[split+.03,.7,.95].map(g=>[0,1,2].map(k=>lerp(a[k],z[k],g)+o[k]*side*h*Math.sin(PI*clamp(g*.94+.03))));clump(K,P,()=>.0035,.5,rc,rc,o.map(v=>v*side),{mat:0})}}};
const HM=[[0,.004,.076,.052],[.005,.018,.084,.036],[.016,.034,.0885,.018],[.036,.056,.091,-.008],[.06,.073,.0925,-.036],[.09,.0835,.093,-.062],[.115,.088,.0935,-.08],[.145,.09,.096,-.094],[.175,.0895,.097,-.1],[.205,.083,.093,-.097],[.235,.066,.078,-.082],[.257,.04,.05,-.055],[.268,.004,.004,-.012]];
const wide=(K,fx,fn)=>{const b=K.single,n0=b.n;fn();for(let i=n0;i<b.n;i++)b.p[i*3]*=fx};
const faceHead=(K,y,r,skin)=>{const b=K.single,n0=b.n;loft(K,spl(HM,32).map(h=>[y+h[0]*r,0,(h[2]+h[3])/2*r,Math.max(.002,h[1])*r,Math.max(.003,(h[2]-h[3])/2)*r,2.12]),48,skin,M.face,{j:0});
   for(let i=n0;i<b.n;i++){const X=b.p[i*3]/r,h=(b.p[i*3+1]-y)/r;if(b.p[i*3+2]<.03*r)continue;const ga=(a,c)=>Math.exp(-a*a/(2*c*c));b.p[i*3+2]+=(.009*ga(X,.006)*ga(h-.058,.007)+.003*ga(X,.015)*ga(h-.034,.008)-.005*ga(Math.abs(X)-.045,.02)*ga(h-.095,.02))*r}};
const hand=(K,x,q,wy,a,c)=>{loft(K,[[wy-.075,x-q*.002,.004,.0155,.027,2.3],[wy-.045,x,.002,.019,.032,2.3],[wy-.0,x,0,.019,.023,2]],16,a,M.bone,{cap:2,j:0});clump(K,spl([[x+q*.017,wy-.004,0],[x+q*.021,wy-.04,.002],[x+q*.014,wy-.072,.003]],5),t=>.022+.005*Math.sin(t*PI),.3,c,c,[q,0,0],{mat:M.bone});for(let i=0;i<4;i++)clump(K,spl([[x,wy-.066,(i-1.5)*.0145],[x-q*.006,wy-.1,(i-1.5)*.0145],[x-q*.022,wy-.108,(i-1.5)*.014],[x-q*.028,wy-.085,(i-1.5)*.0135]],7),()=>.0076,.95,c,c,[q,0,0],{mat:M.bone});clump(K,spl([[x-q*.006,wy-.02,.024],[x-q*.02,wy-.055,.036],[x-q*.03,wy-.082,.026]],5),()=>.0086,.9,c,c,[0,0,1],{mat:M.bone})};
Object.assign(G.GK,{mix,sheet,frill,port,fin,wide,faceHead,hand,HM});
const ming=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=1.13,fx=1.13;
 // ---------- legs: navy tights, a white ring at the knee, boots cut from white plate
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,k=h+1,x=q*d.hw,ty=hy-.03,ky=ty-d.tl,A=d.ank;
  s.p((X,V)=>V<ky+.05?[h,k,smooth(ky+.05,ky-.045,V)]:[h,h,0],K=>loft(K,[[A,x,-.006,.028,.033,2],[A+d.sl*.22,x,-.008,.032,.038,2],[A+d.sl*.62,x+q*.003,-.018,.046,.055,2],[A+d.sl*.8,x+q*.002,-.013,.045,.052,2],[ky-.03,x,.0,.041,.045,2],[ky+.01,x,.006,.043,.047,2],[ky+.05,x,.005,.046,.051,2],[ky+d.tl*.5,x+q*.004,.004,.061,.069,2],[ty-.06,x+q*.004,-.002,.071,.079,2],[ty+.05,x,-.004,.071,.08,2]],20,N0,M.skin,{j:0}));
  s.p(h,K=>{loft(K,[[ky+.028,x,.005,.05,.055,2],[ky+.034,x,.005,.055,.06,2],[ky+.056,x,.005,.056,.061,2],[ky+.062,x,.005,.051,.056,2]],20,W,M.bone,{j:0});port(K,x,ky+.045,.058,.036,[0,0,1],{lamp:BL})});
  s.p(k,K=>{const Yt=A+.35;loft(K,[[A+.045,x,-.003,.037,.044,2.1],[A+.1,x,-.003,.039,.046,2.2],[A+.22,x,-.01,.05,.06,2.3],[A+.31,x,-.013,.058,.068,2.4],[Yt,x,-.012,.063,.072,2.5]],22,W,M.bone,{j:0});
    // two peaks over the shin, a seam and a lamp
    for(const e of[1,-1])clump(K,spl([[x+e*.012,A+.2,.052],[x+e*.026,A+.3,.062],[x+e*.047,Yt+.045,.05]],8),t=>.013+.018*t*(1-t*.35),.4,W,W,[e*.35,0,1],{mat:M.bone});
    clump(K,spl([[x,A+.02,.044],[x,A+.09,.05],[x,A+.2,.058],[x,A+.31,.062]],8),t=>.018+.016*t,.3,W,W,[0,0,1],{mat:M.bone});
    K.box(x,A+.135,.066,.0135,.115,.008,CY,M.stone,{j:0});K.box(x,A+.128,.0655,.021,.129,.006,ND,M.bone,{j:0});
    loft(K,[[A+.012,x,-.002,.038,.044,2],[A+.018,x,-.002,.045,.051,2],[A+.044,x,-.002,.045,.051,2],[A+.05,x,-.002,.038,.044,2]],20,BL,M.bone,{j:0});
    fin(K,[[x+q*.03,A+.045,-.035],[x+q*.062,A+.03,-.075],[x+q*.085,A-.03,-.098]],[[x+q*.03,A-.04,-.035],[x+q*.05,A-.035,-.058],[x+q*.085,A-.033,-.098]],.008,nz([.7,0,-q*.7]),{split:.97,ca:BL,cb:BL,ribs:0,n:8})});
  s.p(k+1,K=>{loft(K,[[.0,x,.036,.044,.098,2.5],[.02,x,.036,.045,.099,2.5]],24,N0,M.bone,{cap:2,j:0});loft(K,[[.02,x,.036,.0425,.095,2.4],[.045,x,.032,.042,.088,2.3],[.072,x,.012,.038,.062,2.1],[.11,x,-.003,.036,.045,2]],24,W,M.bone,{cap:2,j:0});
    loft(K,[[.02,x,.086,.0415,.049,2.2],[.04,x,.08,.0415,.05,2.1],[.058,x,.07,.036,.044,2],[.068,x,.058,.022,.03,2]],22,BL,M.bone,{cap:2,j:0})});}
 // ---------- body
 const sk=(X,V)=>{const w=smooth(hy+.02,hy-.24,V)*.66*smooth(0,.12,Math.abs(X));return[B.hip,X>0?B.tL:B.tR,w]};
 const RW=[[.70,.335,.305],[.78,.306,.276],[.88,.262,.234],[.98,.21,.182],[hy+.04,.158,.13],[hy+.1,.122,.092],[Y+.03,.1,.075]],RX=yy=>{let i=0;while(i<RW.length-2&&RW[i+1][0]<yy)i++;const t=clamp((yy-RW[i][0])/(RW[i+1][0]-RW[i][0]));return[lerp(RW[i][1],RW[i+1][1],t),lerp(RW[i][2],RW[i+1][2],t)]};
 const on=(a,yy,o=0)=>{const[A,C]=RX(yy);return[Math.sin(a)*(A+o),yy,Math.cos(a)*(C+o)-.008]},nn=a=>nz([Math.sin(a),.35,Math.cos(a)]);
 s.p(B.hip,K=>loft(K,[[hy-.12,0,-.008,.06,.066,2.2],[hy-.05,0,-.01,.14,.1,2.2],[hy+.015,0,-.008,.143,.101,2.1],[hy+.09,0,0,.112,.08,2],[Y,0,.002,.094,.07,2]],26,N0,M.cloth,{j:0}));
 s.p(sk,K=>{K.T=L().hem;loft(K,RW.map(q=>[q[0],0,-.008,q[1],q[2],2]),72,N0,M.cloth,{j:0,f:(t,g)=>1+(1-g)*(1-g)*.022*Math.sin(t*22)});K.T=0;
  // petticoat: one deep gathered ruffle
  const R=Array.from({length:49},(_,i)=>{const a=i/48*TAU;return on(a,.712,-.012)});frill(K,R,(t)=>{const a=t*TAU;return nz([Math.sin(a)*.22,-1,Math.cos(a)*.22])},t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.07,{n:144,wv:24,amp:.013});
  // apron: narrow at the belt, round at the foot, gathered all the way round
  const yT=Y+.03,yB=.905,aw=yy=>lerp(.62,.5,smooth(Y,yB,yy)),pt=(u,v,o=.014)=>{const x=u*2-1,yy=lerp(yT,yB,v)+.055*Math.pow(Math.abs(x),4)*v*v;return on(x*aw(yy),yy,o)};
  sheet(K,22,16,pt,W,[0,.2,1],{T:L().apron});
  const E=[];for(let i=0;i<=10;i++)E.push(pt(0,.12+i/10*.88));for(let i=1;i<=14;i++)E.push(pt(i/14,1));for(let i=1;i<=10;i++)E.push(pt(1,1-i/10*.88));
  const ang=p=>Math.atan2(p[0]/RX(p[1])[0],(p[2]+.008)/RX(p[1])[1]);frill(K,E,(t,p)=>{const g=t*34,c=g<10?0:g>24?1:(g-10)/14,th=(c-.5)*PI*1.0,a=ang(p);const dn=Math.cos(th),si=Math.sin(th);return nz([Math.cos(a)*si+Math.sin(a)*dn*.33,-dn,-Math.sin(a)*si+Math.cos(a)*dn*.33])},(t,p)=>nn(ang(p)),.05,{n:114,wv:19,amp:.011,taper:1})});
 // chest: navy bodice, white bib, straps that cross behind
 s.p((X,V)=>[B.ch,B.hip,smooth(Y+.05,Y-.06,V)*.6],K=>{const S=[[Y-.06,0,.002,.097,.072,2],[Y,0,.003,.0915,.0695,2],[Y+.05,0,.006,.098,.0735,2.05],[Y+.1,0,.012,.109,.0825,2.1],[Y+.15,0,.022,.119,.0945,2.15],[Y+.19,0,.028,.125,.099,2.2],[Y+.225,0,.025,.127,.095,2.2],[Y+.26,0,.014,.128,.083,2.25],[Y+.3,0,.002,.126,.07,2.3],[Y+.335,0,-.006,.104,.058,2.2],[Y+.365,0,-.008,.06,.048,2]];loft(K,S,32,N0,M.cloth,{j:0});
  loft(K,[[Y+.35,0,-.008,.04,.042,2],[Y+.42,0,.0,.034,.036,2],[Y+.5,0,.008,.035,.039,2]],16,0xf0bba9,M.skin,{j:0});
  loft(K,[[Y+.34,0,-.007,.052,.052,2],[Y+.392,0,-.004,.044,.046,2]],22,N0,M.cloth,{j:0});loft(K,[[Y+.386,0,-.004,.0475,.0495,2],[Y+.4,0,-.003,.0465,.0485,2]],22,W,M.cloth,{j:0});
  const bibR=v=>cr(S,(v*.62+.1)*1),fr=(a,yy,o)=>{let i=0;while(i<S.length-2&&S[i+1][0]<yy)i++;const t=clamp((yy-S[i][0])/(S[i+1][0]-S[i][0])),q=S[i].map((v,k)=>lerp(v,S[i+1][k],t));return[Math.sin(a)*(q[3]+o),yy,q[2]+Math.cos(a)*(q[4]+o)]};
  const bw=yy=>lerp(.42,.66,smooth(Y,Y+.24,yy));sheet(K,16,12,(u,v)=>{const yy=lerp(Y+.245,Y+.0,v),x=u*2-1;return fr(x*bw(yy),yy,.007)},(u)=>mix(W,WS,Math.abs(u-.5)>.24&&Math.abs(u-.5)<.27?1:0),[0,0,1]);
  for(const q of[1,-1]){const P=[];for(let i=0;i<=8;i++){const yy=lerp(Y+.02,Y+.245,i/8);P.push(fr(q*bw(yy),yy,.008))}frill(K,P,(t,p)=>nz([q,.1,-.35]),nz([q*.45,0,.9]),.026,{n:48,wv:8,amp:.007});
   // shoulder strap and its wing of ruffle
   const T=[[q*.078,Y+.225,.108],[q*.094,Y+.3,.07],[q*.096,Y+.352,.0],[q*.088,Y+.3,-.074],[q*.06,Y+.19,-.092]];clump(K,spl(T,14),()=>.019,.3,W,W,(t,p)=>nz([q*.25,p[1]-(Y+.2),p[2]]),{mat:M.cloth});
   frill(K,spl(T.slice(0,4),12).map(p=>[p[0]+q*.012,p[1],p[2]]),(t)=>nz([q*1,.75-Math.abs(t-.5)*.9,(.5-t)*.5]),(t)=>nz([-q*.45,.6,(.5-t)*2.2]),.1,{n:72,wv:7,amp:.013,taper:1});
   // the cross at the back
   clump(K,spl([[q*.06,Y+.2,-.088],[0,Y+.115,-.082],[-q*.055,Y+.03,-.074]],8),()=>.0145,.3,W,W,[0,0,-1],{mat:M.cloth})}
  // blue ribbon, a cut stone set in white
  for(const q of[1,-1]){clump(K,spl([[0,Y+.31,.088],[q*.04,Y+.335,.1],[q*.094,Y+.318,.088]],7),t=>.012+.03*t,.4,BL,BL,[0,.15,1],{mat:M.cloth});clump(K,spl([[q*.006,Y+.31,.092],[q*.026,Y+.255,.118],[q*.05,Y+.2,.127]],7),t=>.014+.016*t,.25,BL,0x2453c0,[0,.1,1],{mat:M.cloth})}
  const dia=(R,z,c,m)=>{const v=[[0,Y+.312+R*1.15,z],[R,Y+.312,z],[0,Y+.312-R*1.15,z],[-R,Y+.312,z]],o=[0,Y+.312,z+.012];for(let i=0;i<4;i++)K.quad(o,v[i],v[(i+1)%4],o,hex(c),m)};dia(.03,.108,W,M.bone);dia(.0175,.114,CY,M.stone)});
 s.p(B.hip,K=>{ // belt
  loft(K,[[Y-.012,0,.002,.101,.078,2.05],[Y-.006,0,.002,.107,.084,2.05],[Y+.026,0,.003,.107,.084,2.05],[Y+.032,0,.003,.101,.078,2.05]],30,W,M.bone,{j:0});K.box(0,Y-.02,.088,.074,.06,.014,W,M.bone,{j:0});K.box(0,Y-.003,.0945,.044,.026,.006,ND,M.bone,{j:0});K.box(0,Y+.0,.097,.034,.02,.005,CY,M.stone,{j:0});for(const q of[1,-1])K.box(q*.066,Y+.003,.073,.008,.012,.006,WS,M.bone,{j:0});
  // the great bow
  const z=-.105,yb=Y-.005;for(const q of[1,-1]){sheet(K,8,8,(u,v)=>{const w=u*.17,hh=(.022+.052*smooth(0,.7,u))*(1-.12*smooth(.8,1,u));return[q*(.012+w),yb+.012*u+(1-2*v)*hh,z-.02-.034*Math.sin(PI*v)*Math.sin(PI*(.15+u*.8))]},(u,v)=>mix(W,WS,Math.abs(v-.5)<.09&&u<.62?1:0),[0,0,-1]);sheet(K,8,8,(u,v)=>{const w=u*.17,hh=(.022+.052*smooth(0,.7,u))*(1-.12*smooth(.8,1,u));return[q*(.012+w),yb+.012*u+(1-2*v)*hh,z+.004]},()=>hex(WS),[0,0,1]);
   sheet(K,4,8,(u,v)=>[q*(.012+v*.1+(u-.5)*(.032+.05*v)),yb-.02-v*.2-(u-.5)*q*-.02*v,z-.02-.03*v-.012*Math.sin(u*PI)],(u)=>mix(W,WS,u<.18?.8:0),[0,0,-1])}
  port(K,0,yb,z-.028,.036,[0,0,-1],{lamp:CY,rim:W,seat:WS})});
 // ---------- arms
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl;
  s.p((X,V)=>[h,f,smooth(ey+.045,ey-.04,V)],K=>loft(K,[[ey-.03,x,0,.03,.032,2],[ey+.02,x,0,.03,.032,2],[sy-.1,x,0,.036,.039,2],[sy,x-q*.006,0,.04,.045,2]],16,0xfee0d4,M.skin,{cap:1,j:0}));
  s.p(h,K=>{loft(K,[[sy-.135,x+q*.004,0,.046,.052,2],[sy-.12,x+q*.01,0,.066,.073,2.1],[sy-.08,x+q*.017,0,.08,.086,2.2],[sy-.03,x+q*.014,0,.078,.086,2.2],[sy+.02,x,0,.062,.073,2.1],[sy+.055,x-q*.022,-.002,.028,.038,2]],36,N0,M.cloth,{cap:1,j:0,f:(t,g)=>1+.035*Math.sin(t*12)*(1-g)});loft(K,[[sy-.158,x+q*.004,0,.047,.053,2],[sy-.153,x+q*.004,0,.053,.059,2],[sy-.125,x+q*.004,0,.053,.059,2],[sy-.12,x+q*.004,0,.046,.052,2]],24,W,M.cloth,{j:0});
   loft(K,[[ey+.028,x,0,.034,.036,2],[ey+.033,x,0,.041,.043,2],[ey+.055,x,0,.041,.043,2],[ey+.06,x,0,.034,.036,2]],20,W,M.bone,{j:0});loft(K,[[ey-.02,x,0,.026,.028,2],[ey+.03,x,0,.03,.032,2]],14,N0,M.metal,{j:0});port(K,x+q*.03,ey+.012,0,.037,[q,0,0],{lamp:N0,seat:W})});
  s.p(f,K=>{ // forearm: wide at the elbow, a keel, a lamp, a fin
   loft(K,[[wy+.045,x,0,.031,.035,2.4],[wy+.06,x,0,.036,.041,2.5],[wy+.17,x+q*.004,-.002,.051,.057,2.6],[wy+.215,x+q*.004,-.002,.049,.054,2.5],[wy+.24,x+q*.002,0,.034,.037,2.2]],20,W,M.bone,{cap:2,j:0});clump(K,spl([[x+q*.035,wy+.055,.006],[x+q*.053,wy+.15,.008],[x+q*.044,wy+.255,.002]],8),t=>.02+.018*Math.sin(t*PI),.3,W,W,[q,0,.12],{mat:M.bone});
   const lx=x+q*.0625;K.box(lx,wy+.1,.012,.006,.088,.0125,CY,M.stone,{j:0});K.box(lx-q*.001,wy+.094,.012,.005,.1,.02,ND,M.bone,{j:0});
   loft(K,[[wy+.0,x,0,.023,.027,2],[wy+.05,x,0,.024,.028,2]],16,N0,M.metal,{j:0});loft(K,[[wy+.008,x,0,.03,.033,2.1],[wy+.013,x,0,.038,.041,2.1],[wy+.032,x,0,.038,.041,2.1],[wy+.037,x,0,.031,.034,2.1]],20,W,M.bone,{j:0});
   const fo=nz([.7,0,q*.7]);fin(K,[[x+q*.03,wy+.2,-.035],[x+q*.07,wy+.16,-.085],[x+q*.1,wy+.05,-.115]],[[x+q*.03,wy+.08,-.035],[x+q*.055,wy+.075,-.07],[x+q*.1,wy+.047,-.115]],.01,fo,{split:.97,ca:BL,cb:BL,ribs:0,n:10})});
  // hand: navy palm, white knuckle plates and fingers
  s.p(n,K=>hand(K,x,q,wy,N0,W));}
 // ---------- head: rounder than the others', a short chin
 const FR=.236;s.face={p:FACE.li,rect:[-FR/2*r,y-.006*r,FR*r,FR*r]};
 s.p(B.hd,K=>{const b=K.single;wide(K,fx,()=>{faceHead(K,y,r,0xffe6da);
   // the cap of hair, close round the skull, lit band near the crown
   const cap=(sec,o)=>loft(K,sec,36,o.c,M.hair,{j:0,c2:o.c2,a0:o.a0,a1:o.a1});
   cap([[y+.06*r,0,-.034*r,.097*r,.08*r,2],[y+.11*r,0,-.024*r,.107*r,.1*r,2.05],[y+.16*r,0,-.015*r,.1085*r,.109*r,2.05],[y+.205*r,0,-.01*r,.1*r,.1075*r,2],[y+.25*r,0,-.009*r,.075*r,.084*r,2],[y+.277*r,0,-.01*r,.04*r,.047*r,2],[y+.287*r,0,-.01*r,.004*r,.005*r,2]],{c:HD,c2:H,a0:.86*PI,a1:2.14*PI});cap([[y+.198*r,0,-.007*r,.103*r,.1115*r,2],[y+.25*r,0,-.008*r,.077*r,.0885*r,2],[y+.279*r,0,-.01*r,.04*r,.048*r,2],[y+.289*r,0,-.01*r,.004*r,.005*r,2]],{c:H});
   for(let i=0;i<8;i++){const a=PI+(i-3.5)*.34;lock(K,y,r,{a0:a,p0:.3,p1:1.7,len:.07,w:.046,out:1.09,c:H,c2:HD,sw:(i-3.5)*.012,k0:.5})}
   // fringe: a long point between the eyes, two sweeps, cheek pieces that flick out
   for(const[a0,a1,p1,l,w,sw,o]of[[-.55,-1.18,1.5,.11,.034,-.045,1.12],[.55,1.18,1.5,.11,.034,.045,1.12],[-.42,-.92,1.36,.07,.036,-.006,1.135],[.42,.92,1.36,.07,.036,.006,1.135],[-.3,-.6,1.12,.062,.035,-.02,1.15],[.28,.62,1.12,.058,.034,.018,1.15],[-.12,-.3,1.1,.07,.03,.014,1.165],[.16,.3,1.06,.056,.028,-.022,1.165],[.0,.02,1.16,.09,.034,.02,1.18]])lock(K,y,r,{a0,a1,p1,len:l,w,sw,out:o,c:H,c2:HL,k0:.75,n:14})});
  // two slim streams in front of the shoulders
  for(const q of[1,-1]){clump(K,spl([[q*.112*r,y+.13*r,.045*r],[q*.122*r,y+.02*r,.06*r],[q*.108*r,y-.12*r,.078*r],[q*.085*r,y-.26*r,.112*r],[q*.112*r,y-.4*r,.118*r],[q*.072*r,y-.52*r,.122*r]],24),t=>.022*r*Math.min(1,.5+t*3)*Math.pow(1-t,.6)*(1+.5*t)+.0004,.4,H,HT2,[q*.7,0,.8],{k0:.12});clump(K,spl([[q*.118*r,y+.12*r,.0],[q*.145*r,y+.0*r,.0],[q*.165*r,y-.07*r,.0],[q*.215*r,y-.082*r,-.005]],12),t=>.03*r*Math.pow(1-t,.6)+.0005,.4,H,HL,[q*.8,.2,.5],{k0:.6})}
  // the spout: two thick curls
  for(const q of[1,-1])clump(K,spl([[q*.02*r,y+.275*r,-.02*r],[q*.035*r,y+.325*r,-.015*r],[q*.075*r,y+.36*r,-.005*r],[q*.122*r,y+.352*r,.005*r],[q*.138*r,y+.312*r,.012*r],[q*.112*r,y+.29*r,.014*r],[q*.1*r,y+.305*r,.014*r]],22),t=>r*(.006+.0165*Math.sin(PI*Math.pow(clamp(.04+t*.93),.8))),.7,BL,HT2,[0,.12,1],{k0:-.2});
  // the band
  const bd=Array.from({length:25},(_,i)=>{const a=(i-12)/12*1.62;return[Math.sin(a)*.122*r,y+.125*r+Math.cos(a)*.17*r,(.004-.004*Math.abs(a))*r]});K.tube(bd,.0085*r,7,W,M.cloth);frill(K,bd,(t)=>{const a=(t*2-1)*1.62;return nz([Math.sin(a),Math.cos(a),0])},[0,.1,1],.05*r,{n:90,wv:15,amp:.011*r,ph:1});
  // fins on a hinge
  for(const q of[1,-1]){const F=(a,b,c)=>[q*a*r,y+b*r,c*r],o=nz([q*.42,.3,.86]);fin(K,[F(.118,.155,-.01),F(.19,.165,-.03),F(.265,.125,-.07),F(.33,.05,-.105),F(.35,-.02,-.12)],[F(.118,.1,-.0),F(.165,.05,-.02),F(.225,.008,-.055),F(.29,-.018,-.095),F(.35,-.023,-.12)],.014*r,o,{ribs:6});
   for(let i=0;i<3;i++){const p=[.225+i*.022,.118-i*.0165,-.049-i*.0125];for(const sd of[1,-1])K.lathe(q*p[0]*r+o[0]*sd*.0125,y+p[1]*r+o[1]*sd*.0125,p[2]*r+o[2]*sd*.0125,[-1,-.8,-.4,0,.4,.8,1].map(v=>[(.0095-.002*i)*Math.sqrt(1.001-v*v),(.0095-.002*i)*v]),12,W,M.bone,{cap:false,j:0})}
   port(K,q*.116*r,y+.128*r,.0,.034*r,[q*.92,0,.4],{lamp:CY,seat:WS})}});
 // ---------- hair: two heavy falls parted over the nape, each lock an S that ends turned out
 for(const g of[1,-1]){const at=[g*.05*r,y+.14*r,-.08*r],c=s.chain({b:B.hd,at,n:6,len:.84,k:g>0?.1:.115,g:1,follow:.35,drag:.9,bend:.84,sway:.02,lim:-.13,up:-.36,rest:[[g*.1,-1,-.42],[g*.1,-1,-.32],[g*.08,-1,-.2],[g*.04,-1,-.12],[0,-1,-.08],[0,-1,-.06]]});
  const y0=at[1]+.03;s.hang(c,K=>{for(const[P,z,w,c1,c2,k0]of[
    // under layer, darkest at the root, longest
    [[[.0,0],[.045,-.16],[.085,-.32],[.075,-.48],[.09,-.62],[.16,-.73],[.12,-.86]],-.035,.1,HD,HT2,.42],
    [[[.03,0],[.1,-.15],[.165,-.32],[.17,-.48],[.2,-.6],[.29,-.7],[.27,-.82]],-.025,.105,HD,HT2,.4],
    [[[.06,0],[.14,-.13],[.23,-.28],[.27,-.42],[.29,-.53],[.37,-.61],[.4,-.72]],-.01,.092,HD,HT2,.34],
    // over layer: broad sweeps that hook back in at the end
    [[[.0,.0],[.02,-.13],[.055,-.27],[.115,-.4],[.165,-.49],[.17,-.57],[.09,-.63]],-.1,.088,H,HT2,.48],
    [[[.035,0],[.075,-.12],[.13,-.25],[.21,-.36],[.27,-.45],[.265,-.55],[.17,-.6]],-.085,.09,H,HT2,.44],
    [[[.065,0],[.12,-.1],[.185,-.21],[.27,-.31],[.345,-.41],[.35,-.51],[.27,-.57]],-.05,.074,H,HT2,.42],
    // slips that break the outline
    [[[.09,-.04],[.15,-.15],[.24,-.25],[.32,-.33],[.36,-.42],[.33,-.5]],.0,.038,H,HT2,.5],
    [[[.05,-.3],[.12,-.44],[.21,-.54],[.32,-.61],[.42,-.6]],-.03,.036,HL,HT2,.2],
    [[[.03,-.34],[.05,-.5],[.04,-.64],[.09,-.76],[.19,-.8]],-.05,.036,HL,HT2,.2]]){const n=20,Q=spl(P,n).map((p,i)=>[g*(p[0]*.68+.042*smooth(.3,.8,i/n))*r*.9,y0+p[1],(-.082*r+z*.8-.05*Math.sin(i/n*PI)-.02*i/n)]);const n1=K.single.n;clump(K,Q,t=>w*.84*r*Math.min(1,.42+t*2.2)*Math.pow(1-t,.8)*(1+.85*t)+.0003,.24,c1,c2,(t)=>nz([g*(.25+.5*t),.1,-1]),{k0:k0-.1});for(let v=n1;v<K.single.n;v++)K.single.l[v*4+3]=255*.85*smooth(.72,1,(v-n1>>3)/n)}})}
 // ---------- tail: three white collars, navy back, pale ringed belly, the fluke in two colours
 const yt=hy-.02,zt=-.085,t=s.chain({b:B.hip,at:[0,yt,zt],n:5,len:1.0,k:.3,g:.2,follow:.75,drag:.84,sway:.045,lim:-.1,fl:.1,bend:.7,soft:.22,rest:[[0,-.75,-.8],[0,-.5,-1],[0,-.12,-1],[0,.35,-1],[0,.75,-.8]]});
 s.hang(t,K=>{const at=(u,rx,rz)=>[yt+.04-u,0,zt,rx,rz,2],S=[at(.95,.026,.018),at(.86,.028,.022),at(.7,.04,.034),at(.5,.056,.05),at(.3,.068,.062),at(.12,.072,.066),at(0,.066,.06)];loft(K,S,26,N0,M.bone,{j:0,cap:1,a0:.96*PI,a1:2.04*PI});K.T=L().groove;loft(K,S,18,LT,M.bone,{j:0,a0:.04*PI,a1:.96*PI});K.T=0;
  for(let i=0;i<3;i++){const u=.1+i*.085,w=.077+.003*i;loft(K,[[yt+.04-u-.017,0,zt,w-.006,w-.012,2],[yt+.04-u-.011,0,zt,w+.004,w-.002,2],[yt+.04-u+.011,0,zt,w+.004,w-.002,2],[yt+.04-u+.017,0,zt,w-.006,w-.012,2]],22,W,M.bone,{j:0})}
  const e=yt+.04-.93,z=zt;for(const q of[1,-1])fin(K,[[0,e+.09,z],[q*.05,e+.045,z],[q*.16,e+.02,z-.01],[q*.28,e-.06,z-.025],[q*.35,e-.18,z-.035]],[[0,e-.04,z],[q*.05,e-.1,z],[q*.14,e-.135,z-.01],[q*.25,e-.15,z-.025],[q*.35,e-.185,z-.035]],.018,[0,0,1],{ribs:6})})};
G.CAST.li=Object.assign(G.CAST.li,{dim:{...GD,hip:1.035,tl:.505,sl:.47},mk:ming});
}
