// Ming, after the design sheet in art/out/li. Shapes are plain; the drawing on them (tools/skins.js, art/out/li/tex) carries pleats, seams and strands
'use strict';
{
const{B,M,X3,nz,sub,cr,spl,clump,lock,SK,over,hipY,chY,GD,FACE,loft,headY}=G.GK;
const N0=0x242c66,ND=0x1a2150,W=0xf8fafd,WS=0xccd4ea,BL=0x2e66dc,CY=0x12dcf4;
const mix=(a,b,t)=>{const A=hex(a),C=hex(b);return A.map((v,i)=>lerp(v,C[i],t))};
// A surface (u,v)->point that faces o(p). T: skin id; U,V: which part of the skin; wrap: closed round u; occ(u,v): 0 deep in shade .. 1 open
const surf=(K,nu,nv,f,o,{T=0,U=[0,1],V=[0,1],wrap,mat=M.cloth,col=0xffffff,occ,ink,noBack}={})=>{const b=K.single,s0=b.n,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const at=(i,j)=>P[clamp(j,0,nv)*(nu+1)+(wrap?(i+nu)%nu:clamp(i,0,nu))];let sg=0;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=P[j*(nu+1)+i],du=sub(at(i+1,j),at(i-1,j)),dv=sub(at(i,j+1),at(i,j-1));let n=nz(X3(du,dv));const O=typeof o==='function'?o(p,i/nu,j/nv):o,d=n[0]*O[0]+n[1]*O[1]+n[2]*O[2];if(d<0)n=n.map(v=>-v);if(Math.abs(d)<1e-6)n=nz(O);sg+=d;const c=typeof col==='function'?col(i/nu,j/nv):Array.isArray(col)?col:hex(col);const v=b.v(...p,...n,...c,mat,ink?ink(i/nu,j/nv):0);b.l[v*4]=lerp(U[0],U[1],i/nu)*255;b.l[v*4+1]=(1-lerp(V[0],V[1],j/nv))*255;b.l[v*4+2]=T;if(occ)b.nr[v*4+3]=clamp(occ(i/nu,j/nv))*127}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const v=s0+j*(nu+1)+i,w=v+nu+1;sg>0?b.ix.push(v,v+1,w+1,v,w+1,w):b.ix.push(v,w+1,v+1,v,w,w+1)}};
// a closed skin over oval rings [y,cx,cz,rx,rz], top ring first; u = .5 in front, v runs down. g(a,v) scales, y(a,v) moves the height
const tube=(K,S,nu,nv,T,o={})=>{const sm=o.spl===0?null:spl(S,nv),cx=o.cx??S[0][1];surf(K,nu,nv,(u,v)=>{const q=sm?sm[Math.round(v*nv)]:S[Math.round(v*(S.length-1))],a=(u-.5)*TAU*(o.mir?-1:1)+(o.rot||0),k=o.g?o.g(a,v):1;return[q[1]+Math.sin(a)*(q[3]*k+(o.add?o.add(a,v):0)),q[0]+(o.y?o.y(a,v):0),q[2]+Math.cos(a)*(q[4]*k+(o.add?o.add(a,v):0))]},p=>[p[0]-cx,.05,p[2]-S[S.length>>1][2]],{T,wrap:1,...o})};
// A tress: arched in front, flat behind, cut from a strip U of a hair skin; O(t,p) = outward
const tress=(K,P,W,O,{T,U=[0,1],V=[0,1],th=.3,occ,curl=0,mat=M.hair,tip=1,loose}={})=>{const b=K.single,n=P.length-1,m=6,s0=b.n,R=[];for(let e=0;e<=m;e++){const x=e/m*2-1;R.push([x,Math.sqrt(1-x*x*.96)*.9+.06*Math.cos(x*8),e/m,1])}for(let e=2;e>=0;e--){const x=e-1;R.push([x*.999,-.32*(1-x*x),e/2,0])}const c=R.length,A=[0];for(let i=1;i<=n;i++)A.push(A[i-1]+hyp(...sub(P[i],P[i-1])));const free=mat===M.hair?Math.min(1,A[n]/.62):0,ph=((b.locks=(b.locks||0)+1)*.618034)%1; // short locks hardly swing, long ones do, each in its own time
  const F=[];let S0=null;for(let i=0;i<=n;i++){const T0=nz(sub(P[Math.min(n,i+1)],P[Math.max(0,i-1)])),o=typeof O==='function'?O(i/n,P[i]):O;let S=nz(X3(T0,o));if(S0&&S[0]*S0[0]+S[1]*S0[1]+S[2]*S0[2]<0)S=S.map(v=>-v);S0=S;F.push([S,nz(X3(S,T0))])}
  {const Q=F[n>>1][1],o=typeof O==='function'?O(.5,P[n>>1]):O;if(Q[0]*o[0]+Q[1]*o[1]+Q[2]*o[2]<0)for(const f of F)f[1]=f[1].map(v=>-v)}
  for(let i=0;i<=n;i++){const t=i/n,w=W(t),[S,Q]=F[i],oc=occ?occ(t):1;R.forEach((r,e)=>{const h=r[1]*w*th+curl*w*r[0]*r[0];const p=[0,1,2].map(k=>P[i][k]+S[k]*r[0]*w+Q[k]*h),nx=r[3]?r[0]*.85*Math.min(1,th*2.6):r[0]*.4,nq=r[3]?1:-1;const v=b.v(...p,...nz([0,1,2].map(k=>S[k]*nx+Q[k]*nq)),1,1,1,mat,0);b.l[v*4]=lerp(U[0],U[1],r[2])*255;b.l[v*4+1]=(1-(V.call?V(t):lerp(V[0],V[1],t)))*255;b.l[v*4+2]=T;b.nr[v*4+3]=clamp(r[3]?oc:oc*.25)*127;if(free)b.lock(v,(loose?free:free*free)*Math.pow(smooth(b.l0??.12,1.05,A[i]/A[n]),1.2),ph)})}
  // which way round do the faces go
  const g=k=>[b.p[k*3],b.p[k*3+1],b.p[k*3+2]],h=s0+(n>>1)*c+(m>>1),f=X3(sub(g(h+1),g(h)),sub(g(h+c),g(h))),q=F[n>>1][1],pos=f[0]*q[0]+f[1]*q[1]+f[2]*q[2]>0;
  for(let i=0;i<n;i++)for(let e=0;e<c;e++){const v=s0+i*c+e,v2=s0+i*c+(e+1)%c;pos?b.ix.push(v,v2,v2+c,v,v2+c,v+c):b.ix.push(v,v2+c,v2,v,v+c,v2+c)}};
// width of a tress: opens from the root, swells, runs out to a point
const taper=(w,{r=.45,a=.18,fat=.35,e=.62}={})=>t=>w*lerp(r,1,smooth(0,a,t))*(1+fat*Math.sin(Math.PI*Math.min(1,t*1.15)))*Math.pow(Math.max(0,1-Math.pow(t,2.6)),e)+.0004;
// a long tress: slim at the root, fullest near its end, then hooks to a point
const swellW=(w,k=.5)=>t=>w*lerp(k,1.25,smooth(0,.66,t))*Math.pow(Math.max(0,1-Math.pow(t,3.4)),.85)+.0004;
// the way a lock lies on the skull and falls off it
const lockP=(y,r,{a0,a1=a0,p0=.25,p1=1.3,len=.1,out=1.05,sw=0,fw=0,n=14,curl=0})=>{const P=[],m=Math.round(n*.55);for(let i=0;i<=m;i++){const t=i/m;P.push(over(y,r,lerp(a0,a1,t*t*(3-2*t)),lerp(p0,p1,t),out))}const e=P[m],d=nz(sub(P[m],P[m-1])),oa=[Math.sin(a1),0,Math.cos(a1)],sd=[Math.cos(a1),0,-Math.sin(a1)];for(let i=1;i<=n-m;i++){const t=i/(n-m),l=len*r*t;P.push([e[0]+d[0]*l*(1-t*.75)+sd[0]*sw*r*t*t+oa[0]*fw*r*t+sd[0]*Math.sin(t*5)*curl*r,e[1]+lerp(d[1]*l,-l,Math.min(1,t*1.3)),e[2]+d[2]*l*(1-t*.75)+sd[2]*sw*r*t*t+oa[2]*fw*r*t+sd[2]*Math.sin(t*5)*curl*r])}return P};
const onSkull=(y,r)=>(t,q)=>nz([q[0]/(SK.x*SK.x),(q[1]-y-SK.cy*r)/(SK.y*SK.y)*(t<.6?1:.1),(q[2]-SK.cz*r)/(SK.z*SK.z)]);
// fringe and side pieces: rows [a0,a1,p1,len,width,sway,out,u0,u1]
const fringe=(K,y,r,T,rows,o={})=>{for(const[a0,a1,p1,l,w,sw,out,u0,u1]of rows)tress(K,lockP(y,r,{a0,a1,p1,len:l+(Math.abs(a1)<1.15?.018:0),sw,out,n:16}),taper(w*r,{r:.5,a:.3,fat:.15,e:.75}),onSkull(y,r),{T,U:[u0,u1],th:.28,occ:t=>.75+.25*smooth(0,.3,t),...o})};
// the hair on the skull: one shell from the crown to the nape, open over the face
const cap=(K,y,r,T,k=1,small=0,bk=1,ear=0/* 1: cut short above the ears */)=>{const nv=small?16:20,S=(small?[[.289,.004,.005,-.01],[.279,.046,.052,-.01],[.252,.084,.092,-.009],[.205,.106,.1125,-.009],[.16,.1105,.1125,-.013],[.11,.109,.103,-.022],[.055,.099,.083,-.034]]:[[.289,.004,.005,-.01],[.283,.048,.052,-.01],[.260,.086,.094,-.009],[.210,.1070,.1125,-.009],[.16,.1105,.1125,-.013],[.11,.109,.103,-.022],[.055,.099,.083,-.034],[.020,.074,.052,-.040],[-.012,.050,.030,-.042]]).map(q=>[y+q[0]*r,0,q[3]*r,q[1]*r*k,q[2]*r*k]);const s=spl(S,nv);surf(K,48,nv,(u,v)=>{const a=(u-.5)*TAU,f=smooth(1.25,.75,Math.abs(a)),vv=v*lerp(ear?lerp(.585,bk,smooth(1.80,2.15,Math.abs(a))):bk,small?.5-.13*smooth(.42,.0,Math.abs(a)):.375-.0975*smooth(.42,.0,Math.abs(a)),f),x=vv*nv,i=Math.min(nv-1,Math.floor(x)),q=s[i].map((c,j)=>lerp(c,s[i+1][j],x-i));return[Math.sin(a)*q[3],q[0],q[2]+Math.cos(a)*q[4]]},p=>[p[0],p[1]-y-.12*r,p[2]],{T,wrap:1,mat:M.hair,occ:(u,v)=>1-(small?.7:.35)*smooth(.62,.95,v)})};
// gathered edging along a path: E out along the cloth, Nn away from it, wv lobes. The skin holds six lobes
const frill=(K,P,E,Nn,h,{n,wv=9,amp=.012,T,taper:tp=0,nv=4,occ=.0,hh,sc=.07}={})=>{n=n||wv*8;const Q=spl(P,n),e=(t,p)=>typeof E==='function'?E(t,p):E,m=(t,p)=>typeof Nn==='function'?Nn(t,p):Nn;surf(K,n,nv,(u,v)=>{const i=Math.round(u*n),p=Q[i],s=-Math.cos(u*wv*TAU),a=e(u,p),b=m(u,p),k=tp?Math.min(1,Math.sin(PI*clamp(.03+u*.94))*2.4):1,c=Math.pow(v,.8);return[0,1,2].map(i=>p[i]+a[i]*h*(hh?hh(u):1)*k*v*(1+sc*s*v)+b[i]*(.003+amp*s*c*k+amp*.5*v))},(p,u)=>m(u,p),{T,U:[0,wv/6/32],occ:(u,v)=>.72+.28*smooth(0,.5,v)-occ*(1-v)})};
// round machine interface: ring, dark seat, lamp. o = which way it looks
const port=(K,x,y,z,r,o,{lamp=CY,seat=N0,rim=W,d=.022}={})=>{const b=K.single,n0=b.n,O=nz(o),U=Math.abs(O[1])>.9?[1,0,0]:nz(X3([0,1,0],O)),V=X3(O,U);K.lathe(0,0,0,[[r*.96,0],[r,d*.3],[r*.95,d*.8],[r*.72,d]],22,rim,M.bone,{cap:false,j:0});K.lathe(0,d*.5,0,[[r*.74,d*.5],[r*.7,0],[r*.6,.001]],20,seat,M.bone,{cap:true,j:0});K.lathe(0,d*.62,0,[[r*.52,0],[r*.48,.005],[r*.001,.009]],18,lamp,M.stone,{cap:false,j:0});
  for(let i=n0;i<b.n;i++){const p=[b.p[i*3],b.p[i*3+1],b.p[i*3+2]],q=[b.nr[i*4],b.nr[i*4+1],b.nr[i*4+2]];for(let k=0;k<3;k++){b.p[i*3+k]=[x,y,z][k]+U[k]*p[0]+O[k]*p[1]+V[k]*p[2];b.nr[i*4+k]=U[k]*q[0]+O[k]*q[1]+V[k]*q[2]}}};
// a fin between two edges, the skin runs root to tip across and edge to edge down
const fin=(K,top,bot,th,o,T,{n=18,V=[0,1]}={})=>{const A=spl(top,n),Z=spl(bot,n);for(const q of[1,-1])surf(K,n,8,(u,v)=>{const i=Math.round(u*n),h=th*Math.sin(PI*clamp(v*.94+.03))*Math.sin(PI*clamp(.14+u*.84));return[0,1,2].map(k=>lerp(A[i][k],Z[i][k],v)+o[k]*q*h)},o.map(v=>v*q),{T,V})};
// ribbon loop: a pillow of two sheets out from the knot. D along, H up, O out
const loop=(K,p,D,H,O,len,h0,h1,th,T,o={})=>{for(const q of[1,-1])surf(K,10,8,(u,v)=>{const hh=lerp(h0,h1,smooth(0,.8,u))*(1-.62*Math.pow(smooth(.66,1,u),2)),y=(1-2*v)*hh,z=q*th*Math.sin(PI*clamp(.04+v*.92))*Math.sin(PI*(.1+u*.85))+(q>0?.002:0);return[0,1,2].map(k=>p[k]+D[k]*(u*len)+H[k]*(y+(o.up||0)*u)+O[k]*(z+(o.bend||0)*u*u))},O.map(v=>v*q),{...(T>64?{col:T}:{T}),occ:()=>q>0?1:.2})};
// ribbon end: a strip along a path
const band=(K,P,w,O,T,{n=12,m=3,U=[0,1],V=[0,1],wave=.004,cut=0}={})=>{const Q=spl(P,n),W=typeof w==='function'?w:()=>w;surf(K,m*2,n,(u,v)=>{const i=Math.round(v*n),t=nz(sub(Q[Math.min(n,i+1)],Q[Math.max(0,i-1)])),S=nz(X3(O,t)),x=(u*2-1)*W(v);return[0,1,2].map(k=>Q[i][k]+S[k]*x+O[k]*wave*Math.cos(u*TAU)*v+(cut?t[k]*cut*(u-.5)*smooth(.85,1,v):0))},O,{...(T>64?{col:T}:{T}),U,V})};
const HM=[[0,.004,.069,.050],[.005,.017,.0785,.034],[.016,.0320,.0852,.016],[.036,.0560,.0885,-.012],[.06,.0738,.090,-.038],[.09,.0838,.0903,-.064],[.115,.0860,.091,-.08],[.145,.0878,.0945,-.094],[.175,.0868,.0962,-.1],[.205,.081,.093,-.097],[.235,.065,.078,-.082],[.257,.04,.05,-.055],[.268,.004,.004,-.012]];
const wide=(K,fx,fn)=>{const b=K.single,n0=b.n;fn();for(let i=n0;i<b.n;i++)b.p[i*3]*=fx};
// The face, read off the approved head sheets (front, three-quarter, profile), in head radii above the chin:
// PR = the line of the profile without the nose, WD = half width of the round and of the slim jaw, BK = where the jaw and the skull end behind
const PR=[[0,.066],[.004,.072],[.0143,.078],[.0286,.082],[.0365,.0885],[.043,.0890],[.052,.0940],[.061,.0928],[.085,.0880],[.107,.0872],[.130,.0890],[.160,.0905],[.190,.0880],[.220,.079],[.250,.056],[.268,.012]];
const WD=[[0,.004,.003],[.003,.0125,.009],[.0066,.0195,.0145],[.0165,.0372,.0285],[.0365,.0600,.0500],[.066,.0768,.0718],[.107,.0895,.0880],[.145,.0930,.0925],[.175,.0915,.0910],[.205,.084,.083],[.235,.065,.065],[.257,.040,.040],[.268,.004,.004]];
const BK=[[0,.064],[.004,.054],[.0165,.038],[.0365,.010],[.06,-.032],[.09,-.072],[.115,-.092],[.145,-.100],[.205,-.100],[.235,-.082],[.257,-.055],[.268,-.012]];
const line=(T,h,c=1)=>{let i=0;while(i<T.length-2&&T[i+1][0]<h)i++;const a=T[Math.max(0,i-1)],b=T[i],d=T[i+1],e=T[Math.min(T.length-1,i+2)],w=d[0]-b[0],t=clamp((h-b[0])/w),m0=i?(d[c]-a[c])/(d[0]-a[0])*w:(d[c]-b[c]),m1=(e[c]-b[c])/(e[0]-b[0])*w,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[c]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*d[c]+(t3-t2)*m1};
const faceHead=(K,y,r,skin,jaw=1)=>{const ga=(a,c)=>Math.exp(-a*a/(2*c*c)),N=64,V=52;surf(K,N,V,(u,v)=>{const h=.268*(1-Math.pow(v,1.0))*(v>.999?0:1)+(v<.001?-.0:0),a=(u-.5)*TAU,w=lerp(line(WD,h,2),line(WD,h,1),jaw),f=line(PR,h),b=line(BK,h),zc=lerp(b,f,.5)*smooth(0,.05,h)+lerp(b,f,.5)*(1-smooth(0,.05,h)),n=2+.55*smooth(.03,.09,h)*smooth(.27,.2,h)+1.6*smooth(.045,.085,h)*smooth(.175,.135,h),front=Math.cos(a)>0,e=front?2/n:1,sg=v=>Math.sign(v)*Math.pow(Math.abs(v),e);
   const X=w*sg(Math.sin(a)),c=Math.cos(a);let z=zc+(front?f-zc:zc-b)*sg(c);
   if(front){const q=Math.abs(X);z+=.0205*ga(X,h>.0750?.0058:.0074)*(h>.0750?ga(h-.0750,.0115):ga(h-.0750,.0045))+.0042*ga(X,.0062)*ga(h-.092,.013)-.0022*ga(q-.045,.016)*ga(h-.106,.016)+.0016*ga(q-.050,.018)*ga(h-.073,.013)-.0012*ga(q-.024,.006)*ga(h-.045,.010)}
   return[X*r,y+h*r,z*r]},p=>[p[0],(p[1]-y-.11*r)*.6,p[2]-.0],{wrap:1,mat:M.face,col:skin})};
// a jointed hand: a slim palm, a plate on its back, fingers in three pieces with dark joints. m = M.skin gives a plain human hand without plate and joints
const hand=(K,x,q,wy,a,c,kn,m=M.bone,hold=0)=>{const b=K.single,n0=b.n,bare=m===M.skin;/* hold: fingers closed round a hilt that lies along z at x-.031q, wy-.078 */const RD=(a,z)=>[x-q*.031+q*.0262*Math.cos(a),wy-.078-.0262*Math.sin(a),z];
  loft(K,[[wy-.076,x-q*.003,.002,.0095,.0225,2.6],[wy-.066,x-q*.001,.002,.0120,.0255,2.6],[wy-.044,x,.002,.0148,.0262,2.5],[wy-.018,x,.001,.0150,.0205,2.2],[wy+.004,x,0,.0150,.0178,2]],20,a,m,{cap:2,j:0});
  if(!bare)clump(K,spl([[x+q*.0135,wy-.010,0],[x+q*.0170,wy-.040,.002],[x+q*.0120,wy-.072,.002]],6),t=>.0150+.0085*Math.sin(t*PI*.9),.26,c,c,[q,0,0],{mat:m});
  for(let i=0;i<4;i++){const z=.002+(i-1.5)*.0124,sp=1+(i-1.5)*(i-1.5)*.012,l=[.88,1.03,1,.80][i],y0=wy-.071-[.002,0,.001,.005][i]*-1,j=[[x-q*.001,y0,z],[x-q*.007,y0-.034*l,z*sp],[x-q*.021,y0-.050*l,z*sp],[x-q*.034,y0-.040*l,z]];if(hold){const e=l*.5+.5;j[0]=[x-q*.003,wy-.073,z];j[1]=RD(1.25*e,z);j[2]=RD(2.55*e,z);j[3]=RD(3.75*e,z)}const r0=.0071-.0005*(i===3?1:0);
    for(let k=0;k<3;k++){const A=j[k],Z=j[k+1],p=t=>A.map((v,n)=>lerp(v,Z[n],t)),r1=r0-.0008*k;clump(K,[.0,.10,.5,.80,.93,1.02].map(p),t=>r1*(t<.04?.82:t>.99?(k===2?.30:.7):t>.9?(k===2?.68:.86):1-.06*t),.96,c,c,nz([q,.2,0]),{mat:m});if(!bare)K.lathe(A[0],A[1]-.0030,A[2],[[.0034,0],[.0058,.002],[.0058,.004],[.0034,.006]],8,kn??a,M.bone,{cap:false,j:0})}}
  const t0=[[x-q*.004,wy-.016,.018],[x-q*.012,wy-.043,.0315],[x-q*.024,wy-.066,.030],[x-q*.032,wy-.081,.022]];if(hold){t0[1]=[x-q*.017,wy-.038,.0315];t0[2]=[x-q*.042,wy-.052,.0335];t0[3]=[x-q*.058,wy-.076,.029]}for(let k=0;k<3;k++){const A=t0[k],Z=t0[k+1];clump(K,[.0,.12,.5,.82,.94,1.02].map(t=>A.map((v,n)=>lerp(v,Z[n],t))),t=>[.0092,.0078,.0070][k]*(t<.04?.8:t>.99?(k===2?.32:.7):t>.9?(k===2?.7:.86):1),.95,c,c,[q*.3,0,1],{mat:m})}
  // fine lines, or the ink between the fingers runs together
  for(let i=n0;i<b.n;i++)b.l[i*4+3]=Math.max(b.l[i*4+3],150)};
// a surface from a function (u,v)->point, facing `o`
const sheet=(K,nu,nv,f,col,o,{mat=M.cloth,T=0}={})=>{const b=K.single,s0=b.n,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const at=(i,j)=>P[clamp(j,0,nv)*(nu+1)+clamp(i,0,nu)];let sg=0;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=at(i,j),du=sub(at(i+1,j),at(i-1,j)),dv=sub(at(i,j+1),at(i,j-1));let n=nz(X3(du,dv));const O=typeof o==='function'?o(p):o,d=n[0]*O[0]+n[1]*O[1]+n[2]*O[2];if(d<0)n=n.map(v=>-v);sg+=d;const c=typeof col==='function'?col(i/nu,j/nv):hex(col);const v=b.v(...p,...n,...c,mat,0);b.l[v*4]=i/nu*255;b.l[v*4+1]=(1-j/nv)*255;b.l[v*4+2]=T}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const v=s0+j*(nu+1)+i,w=v+nu+1;sg>0?b.ix.push(v,v+1,w+1,v,w+1,w):b.ix.push(v,w+1,v+1,v,w,w+1)}};
// gathered cloth along a path: E out along the cloth, Nn away from it
const frill0=(K,P,E,Nn,h,{n=60,wv=9,amp=.012,c=W,c2=WS,ph=0,taper=0}={})=>{const Q=spl(P,n),e=(t,p)=>typeof E==='function'?E(t,p):E,m=(t,p)=>typeof Nn==='function'?Nn(t,p):Nn;sheet(K,n,3,(u,v)=>{const p=Q[Math.round(u*n)],s=Math.sin(u*wv*TAU+ph),a=e(u,p),b=m(u,p),k=v*(taper?Math.min(1,Math.sin(PI*clamp(.06+u*.88))*2):1);return[0,1,2].map(i=>p[i]+a[i]*h*k*(1+.08*s)+b[i]*(.004+amp*s*v*k))},(u,v)=>mix(c,c2,v>0?smooth(.1,.9,-Math.sin(u*wv*TAU+ph))*(.35+.65*v):.5),p=>m(0,p))};
// a hanging lock that swings from side to side on its way down
const wavy=(P,a,ph=0)=>P.map((p,i)=>{const t=i/(P.length-1);return[p[0]+a*smooth(.12,.4,t)*Math.sin(t*15+ph),p[1],p[2]+Math.abs(a)*.4*smooth(.12,.4,t)*Math.cos(t*15+ph)]});
// how far back the long hair lies: over the round of the skull first, then free. t along the strand, L its length in head radii, from .268 over the chin
const nape=(t,L,z,r)=>{const h=.268-t*L,k=Math.sqrt(Math.max(0,1-Math.pow(clamp((h-.15)/.142),2)));return lerp(-(.010+.119*k)*r,z,smooth(.20,-.02,h))};
Object.assign(G.GK,{line,wavy,nape,sheet,frill0,mix,surf,tube,tress,taper,swellW,lockP,onSkull,fringe,cap,frill,port,fin,loop,band,wide,faceHead,hand,HM});
const ringY=(K,x,z,y,h,rx,rz,c,seg=24)=>loft(K,[[y-h*.5,x,z,rx*.88,rz*.88,2],[y-h*.34,x,z,rx,rz,2],[y+h*.34,x,z,rx,rz,2],[y+h*.5,x,z,rx*.88,rz*.88,2]],seg,c,M.bone,{j:0});
G.GK.ringY=ringY;
const ming=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=1.02,fx=1.0,I=G.wearIds('li');
 const W=0xf3edf0,WS=0xcbc2d6,NV=0x393d80,ND=0x292c64,LN=0x5d5678,BL=0x3750b8,CY=0x1fd0f2,GO=0xd2a860,GY=0x6c6a7a,GD2=0x45434f,SKN=0xffe9df;
 // an accordion of dark rubber between two shells
 const bellows=(K,x,z,y0,y1,rx,rz,n)=>{const P=[];for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,h=(y1-y0)/n;P.push([a,x,z,rx*.86,rz*.86,2],[a+h*.3,x,z,rx,rz,2],[a+h*.7,x,z,rx,rz,2])}loft(K,P,20,GD2,M.bone,{j:0})};
 // ---------- legs: navy tights, a grey joint between two white cups, white greaves, heeled shoes
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,k=h+1,x=q*d.hw,ty=hy-.03,ky=ty-d.tl,A=d.ank;
  s.p((X,V)=>V<ky+.05?[h,k,smooth(ky+.05,ky-.045,V)]:[h,h,0],K=>{loft(K,[[ky+.03,x,.004,.043,.047,2],[ky+.08,x,.005,.050,.055,2],[ky+d.tl*.5,x+q*.004,.004,.061,.069,2],[ty-.06,x+q*.004,-.002,.071,.079,2],[ty+.05,x,-.004,.071,.08,2]],22,NV,M.cloth,{j:0});bellows(K,x,-.004,ky-.055,ky+.05,.039,.041,6)});
  s.p(h,K=>{surf(K,30,3,(u,v)=>{const a=(u-.5)*TAU,f=smooth(.9,.2,Math.abs(Math.abs(a)-.62));return[x+Math.sin(a)*(.0525+.002*v),lerp(ky+.085+.028*f,ky+.045+.02*smooth(1.2,.0,Math.abs(a)),v),.004+Math.cos(a)*(.0575+.002*v)]},p=>[p[0]-x,0,p[2]],{col:W,wrap:1,mat:M.bone});port(K,x,ky+.022,.047,.031,[0,.0,1],{lamp:0xa9a7b6,rim:GD2,seat:GY,d:.022})});
  s.p(k,K=>{const Yt=A+d.sl-.052;tube(K,[[Yt,x,-.008,.0475,.052],[Yt-.05,x,-.010,.0525,.062],[Yt-.11,x,-.012,.054,.066],[Yt-.2,x,-.009,.046,.056],[A+.11,x,-.004,.0345,.0405],[A+.075,x,-.003,.0335,.0385]],44,20,I.boot,{mat:M.bone,y:(a,v)=>(1-v)*(1-v)*(.035*Math.exp(-Math.pow((Math.abs(a)-.55)/.32,2))-.012*Math.exp(-a*a*14)),add:(a,v)=>.004*smooth(.9,.7,Math.abs(a))*smooth(1,.9,v)});
   bellows(K,x,-.004,A+.035,A+.085,.03,.034,4);ringY(K,x,-.003,A+.034,.03,.0445,.0505,BL)});
  s.p(k+1,K=>{const up=.034;loft(K,[[.0,x,.066,.040,.074,2.6],[.018,x,.064,.0405,.076,2.6]],26,BL,M.bone,{cap:2,j:0});loft(K,[[.0,x,-.046,.034,.034,3],[.05,x,-.044,.036,.038,3]],20,BL,M.bone,{cap:2,j:0});
    loft(K,[[.018,x,.062,.039,.073,2.4],[.036,x,.05,.040,.076,2.3],[.05,x,.02,.039,.07,2.2],[.07,x,.004,.037,.056,2.1],[.1,x,-.002,.034,.044,2],[A+.055,x,-.003,.034,.040,2]],28,W,M.bone,{cap:2,j:0});
    loft(K,[[.02,x,.100,.0385,.040,2.2],[.036,x,.098,.039,.0405,2.1],[.052,x,.086,.034,.038,2],[.062,x,.07,.022,.028,2]],22,W,M.bone,{cap:2,j:0});for(const P of[[[x-.038,.03,.09],[x-.02,.062,.066],[x,.072,.07],[x+.02,.062,.066],[x+.038,.03,.09]],[[x-.037,.052,.034],[x,.094,.036],[x+.037,.052,.034]]])clump(K,spl(P,12),()=>.0017,.8,LN,LN,[0,.8,.5],{mat:0});
    // gold-edged cuff that opens over the instep
    surf(K,30,3,(u,v)=>{const a=(u-.5)*TAU,f=smooth(1.1,.0,Math.abs(a));return[x+Math.sin(a)*(.0365+.010*v),A+.052-v*(.026+.034*f),-.003+Math.cos(a)*(.043+.016*v)]},p=>[p[0]-x,.3,p[2]],{col:(u,v)=>hex(v>.9?GO:W),wrap:1,mat:M.bone});clump(K,spl([[x,.112,-.046],[x,.075,-.064],[x,.03,-.056]],8),t=>.012*Math.sin(PI*(.1+t*.85)),.5,BL,BL,[0,0,-1],{mat:M.bone})})}
 // ---------- skirts: short in front, long behind; surf along the hem
 const bk=a=>Math.pow((1-Math.cos(a))/2,1.5),yh=a=>.655-.235*bk(a),y0=Y-.035,RX=v=>lerp(.108,.372,Math.pow(v,.74)),RZ=v=>lerp(.086,.292,Math.pow(v,.74)),fold=(a,v)=>v*v*(.021*Math.sin(a*11+.7)+.010*Math.sin(a*23+2));
 const on=(a,v,o=0)=>[Math.sin(a)*(RX(v)+o),lerp(y0,yh(a),v)-.012*Math.sin(a*11+.7)*v*v*v,-.004-.05*v*v+Math.cos(a)*(RZ(v)+o)],at=(a,yy,o=0)=>on(a,clamp((y0-yy)/(y0-yh(a))),o),nn=a=>nz([Math.sin(a),.3,Math.cos(a)]);
 const sk=(X,V)=>{const w=smooth(hy+.0,hy-.24,V)*.62*smooth(0,.12,Math.abs(X));return[B.hip,X>0?B.tL:B.tR,w]};
 s.p(B.hip,K=>loft(K,[[hy-.12,0,-.008,.06,.066,2.2],[hy-.05,0,-.01,.135,.1,2.2],[hy+.015,0,-.008,.138,.1,2.1],[hy+.09,0,0,.108,.08,2],[Y,0,.002,.088,.068,2]],24,NV,M.cloth,{j:0}));
 s.p(sk,K=>{surf(K,132,20,(u,v)=>{const a=(u-.5)*TAU;return on(a,v,fold(a,v)+.002)},p=>[p[0],.15,p[2]+.02],{T:I.skirt,wrap:1});surf(K,96,10,(u,v)=>{const a=(u-.5)*TAU;return on(a,.3+.69*v,fold(a,.3+.69*v)-.006)},p=>[-p[0],-.1,-p[2]],{col:0x4a4c70,wrap:1,occ:()=>.28});
  // two gathered layers under the hem
  for(const[dv,o,h,wv]of[[.965,-.018,.062,26],[1.03,-.045,.062,24]]){const R=Array.from({length:97},(_,i)=>{const a=(i/96-.5)*TAU;return on(a,dv,o+fold(a,.95))});frill(K,R,t=>{const a=(t-.5)*TAU;return nz([Math.sin(a)*.22,-1,Math.cos(a)*.22])},t=>[Math.sin((t-.5)*TAU),0,Math.cos((t-.5)*TAU)],h,{wv,amp:.013,T:I.frill,occ:.45})}});
 // ---------- apron, its ruffle, white falls at the sides, gold chains
 const aw=v=>v<.12?lerp(.36,.66,v/.12):lerp(.66,.60,v),pt=(u,v,o=.017)=>{const x=u*2-1,yy=lerp(Y-.045,Y-.40,v)+.07*Math.pow(Math.abs(x),3)*v*v,a=x*aw(v)*(1-.5*smooth(.72,1,v)*Math.abs(x)*0);return at(a,yy,o+.004*Math.cos(x*8)*v)};
 s.p(sk,K=>{surf(K,26,20,pt,p=>nn(p[0]*2.4),{T:I.apron});const E=[];for(let i=0;i<=12;i++)E.push(pt(0,.10+i/12*.90));for(let i=1;i<=16;i++)E.push(pt(i/16,1));for(let i=1;i<=12;i++)E.push(pt(1,1-i/12*.90));
  const ang=p=>Math.atan2(p[0],p[2]+.03);frill(K,E,(t,p)=>{const g=t*40,c=g<11?0:g>29?1:(g-11)/18,th=(c-.5)*PI,a=ang(p),dn=Math.cos(th),si=Math.sin(th);return nz([Math.cos(a)*si+Math.sin(a)*dn*.33,-dn,-Math.sin(a)*si+Math.cos(a)*dn*.33])},(t,p)=>nn(ang(p)),.052,{wv:24,amp:.011,taper:1,T:I.frill,hh:t=>1+.55*Math.exp(-Math.pow((Math.min(t,1-t)-.06)/.07,2))});
  // falls: cascades that drop towards the back
  for(const q of[1,-1])for(const[a0,a1,yb0,yb1,o,zg]of[[.80,1.95,Y-.26,Y-.50,.030,2.5]]){const P=(u,v,e)=>{const a=lerp(a0,a1,u),tri=Math.abs(((u*zg)%1)*2-1),yb=lerp(yb0,yb1,u)-.05*tri;return at(q*a,lerp(Y-.06-.02*u,yb,v),o+v*(.02+.022*Math.sin(u*zg*TAU+.8))+e)};
    surf(K,34,14,(u,v)=>P(u,v,.002),p=>[p[0],.1,p[2]],{T:I.drape});surf(K,34,14,(u,v)=>P(u,v,-.003),p=>[-p[0],-.1,-p[2]],{col:WS,occ:()=>.35})}
  for(const q of[1,-1]){const link=(P,n)=>{const Q=spl(P,n);K.tube(Q,.0028,5,GO,M.metal);for(let i=1;i<n;i+=2)K.lathe(Q[i][0],Q[i][1]-.004,Q[i][2],[[.001,0],[.0056,.004],[.001,.008]],7,GO,M.metal,{cap:false,j:0})},drop=p=>K.lathe(p[0],p[1]-.075,p[2],[[.001,0],[.0085,.018],[.0055,.045],[.003,.055],[.007,.062],[.007,.068],[.001,.075]],9,GO,M.metal,{cap:false,j:0});
   link([at(q*.62,Y-.07,.03),at(q*.80,Y-.17,.05),at(q*.98,Y-.20,.05),at(q*1.2,Y-.12,.045)],18);link([at(q*.80,Y-.17,.05),at(q*.80,Y-.27,.055)],7);drop(at(q*.80,Y-.27,.055));link([at(q*1.2,Y-.12,.045),at(q*1.22,Y-.32,.075)],12);drop(at(q*1.22,Y-.32,.075))}});
 // ---------- chest: navy dress, painted blouse front, a corset over it
 const S=[[Y-.06,0,.002,.090,.069],[Y,0,.003,.0845,.0665],[Y+.05,0,.006,.092,.071],[Y+.1,0,.012,.106,.082],[Y+.15,0,.022,.118,.0945],[Y+.19,0,.028,.124,.0985],[Y+.225,0,.025,.126,.0945],[Y+.26,0,.014,.127,.083],[Y+.3,0,.002,.125,.07],[Y+.335,0,-.006,.104,.058],[Y+.365,0,-.008,.06,.048]];
 const fr=(a,yy,o)=>{let i=0;while(i<S.length-2&&S[i+1][0]<yy)i++;const t=clamp((yy-S[i][0])/(S[i+1][0]-S[i][0])),q=S[i].map((v,k)=>lerp(v,S[i+1][k],t));return[Math.sin(a)*(q[3]+o),yy,q[2]+Math.cos(a)*(q[4]+o)]};
 s.p((X,V)=>[B.ch,B.hip,smooth(Y+.05,Y-.06,V)*.6],K=>{tube(K,[...S].reverse(),44,20,I.bodice,{cx:0});
  loft(K,[[Y+.35,0,-.008,.04,.042,2],[Y+.42,0,.0,.031,.033,2],[Y+.5,0,.008,.032,.036,2]],18,0xf6d2c4,M.skin,{j:0});
  // corset: dips to a point in front
  const dip=a=>Math.pow(Math.max(0,Math.cos(a)),5);surf(K,56,10,(u,v)=>{const a=(u-.5)*TAU,t=Y+.118-.03*dip(a),b=Y-.045-.045*dip(a),yy=lerp(t,b,v),p=fr(a,Math.max(yy,Y-.055),.006+.008*smooth(Y,Y-.09,yy));return[p[0],yy,p[2]]},p=>[p[0],0,p[2]],{T:I.corset,wrap:1});
  // the front, straight off the sheet: blouse, buttons, corset clasp
  const pw=.0735;surf(K,16,26,(u,v)=>{const yy=lerp(Y+.335,Y-.095,v),x=(u*2-1)*pw,o=.0095+.007*smooth(Y+.0,Y-.09,yy);let k=fr(0,Math.max(yy,Y-.055),o),e=fr(PI/2,Math.max(yy,Y-.055),o)[0],z0=fr(PI/2,Math.max(yy,Y-.055),o)[2];return[x,yy,z0+(k[2]-z0)*Math.sqrt(Math.max(.02,1-(x/e)*(x/e)))]},[0,0,1],{T:I.panel});
  // stand collar, white and gold at the rim, open in front
  surf(K,36,3,(u,v)=>{const a=(u-.5)*TAU,f=smooth(.5,.0,Math.abs(a));return[Math.sin(a)*lerp(.0455,.053,v),lerp(Y+.408-.03*f,Y+.338,v),-.005+Math.cos(a)*lerp(.0465,.053,v)]},p=>[p[0],0,p[2]],{col:NV,wrap:1});for(const[o,dy,rr,c]of[[0,.004,.0042,W],[.0012,-.006,.0018,GO]])K.tube(Array.from({length:45},(_,i)=>{const a=(i/44-.5)*(TAU-.08)+PI,b=((a+PI)%TAU)-PI,f=smooth(.5,.0,Math.abs(b));return[Math.sin(a)*(.0465+o),Y+.405+dy-.03*f,-.005+Math.cos(a)*(.0475+o)]}),rr,6,c,M.cloth);
  // lace that frames the blouse, and two rows of ruffle over each shoulder
  for(const q of[1,-1]){const P=[];for(let i=0;i<=10;i++){const yy=lerp(Y+.10,Y+.262,i/10);P.push(fr(q*lerp(.60,.74,smooth(0,.6,i/10)),yy,.010))}frill(K,P,(t,p)=>nz([q,.05,-.15]),nz([q*.35,0,.9]),.03,{wv:9,amp:.006,T:I.frill});
   const Q=[[q*.074,Y+.235,.108],[q*.088,Y+.30,.076],[q*.092,Y+.354,.0],[q*.085,Y+.3,-.078],[q*.056,Y+.19,-.096]];clump(K,spl(Q,16),()=>.0165,.3,W,W,(t,p)=>nz([q*.25,p[1]-(Y+.2),p[2]]),{mat:M.cloth});
   for(const[h,out,up,k,sd]of[[.082,1,-.18,0,0],[.056,1,.22,.004,.4]])frill(K,spl(Q,18).map(p=>[p[0]+q*(.004-k),p[1]+(.012+k)*smooth(Y+.2,Y+.3,p[1]),p[2]*1.04]),(t,p)=>nz([q*out,(up+.12*Math.sin(PI*t))*1,p[2]*3.2]),(t,p)=>nz([q*-.35,smooth(Y+.24,Y+.34,p[1])*1,p[2]*7]),h,{wv:8,amp:.0062,taper:1,T:I.frill,nv:6,n:128,sc:.16})
   band(K,[[q*.062,Y+.21,-.092],[0,Y+.125,-.090],[-q*.055,Y+.055,-.084]],.0135,[0,0,-1],I['bow-w'],{U:[.85,1],V:[0,.2]})}
  // ribbon and stone at the throat
  const kn=[0,Y+.318,.098];for(const q of[1,-1]){loop(K,kn,nz([q,.10,-.12]),[0,1,0],nz([q*.12,.1,1]),.064,.009,.025,.014,I.bow);band(K,[[q*.006,Y+.306,.102],[q*.028,Y+.255,.126],[q*.05,Y+.2,.139]],t=>.009+.012*t,nz([q*.1,.1,1]),I.bow,{cut:q*.018,U:[0,1],V:[.3,.9]})}
  const dia=(R,z,c,m)=>{const v=[[0,kn[1]+R*1.2,z],[-R,kn[1],z],[0,kn[1]-R*1.2,z],[R,kn[1],z]];for(let i=0;i<4;i++)K.quad([0,kn[1],z+.010],v[i],v[(i+1)%4],[0,kn[1],z+.010],mix(c,0xffffff,m===M.stone?[0,.25,0,.6][i]:[0,0,.1,.3][i]),m)};dia(.027,.119,0x7a5a2c,M.bone);dia(.0245,.1205,GO,M.bone);dia(.0155,.126,CY,M.stone)});
 // ---------- the great bow behind and its two long ends
 s.p(sk,K=>{const z=-.105,yb=Y+.0;for(const q of[1,-1]){loop(K,[0,yb,z-.012],nz([q,.12,-.05]),[0,1,0],[0,0,-1],.165,.022,.07,.036,I['bow-w'],{up:.012});
   const P=(u,v,e)=>{const a=PI-q*lerp(.05,.62,Math.pow(u,1))*(.55+.45*v),tri=Math.abs(((u*2.2+.1)%1)*2-1),yb2=lerp(Y-.60,Y-.40,u)-.045*tri;return at(a,lerp(Y-.03,yb2,v),.040+.03*v+.018*v*Math.sin(u*14)+e)};surf(K,24,16,(u,v)=>P(u,v,.002),p=>[p[0]*.6,.1,-1],{T:I.drape});surf(K,24,16,(u,v)=>P(u,v,-.003),p=>[-p[0]*.6,-.1,1],{col:WS,occ:()=>.35})}
  loft(K,[[yb-.032,0,z-.034,.022,.02,2.4],[yb,0,z-.04,.027,.024,2.4],[yb+.032,0,z-.034,.022,.02,2.4]],18,W,M.cloth,{cap:2,j:0})});
 // ---------- arms: puffed sleeve, white cuff, white shells round a grey elbow
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl,gp='gau'+(q>0?'L':'R');
  s.p(h,K=>{tube(K,[[sy+.058,x-q*.022,-.002,.018,.026],[sy+.040,x-q*.013,-.001,.040,.050],[sy+.0,x-q*.001,0,.053,.063],[sy-.05,x+q*.005,0,.061,.069],[sy-.10,x+q*.006,0,.063,.071],[sy-.137,x+q*.003,0,.053,.059],[sy-.150,x+q*.001,0,.042,.047]],48,16,I.sleeve,{cx:x,occ:(u,v)=>1-.5*smooth(.86,1,v),g:(a,v)=>1+.03*Math.sin(a*14)*Math.pow(Math.abs(v-.45)*2,2)});ringY(K,x+q*.001,0,sy-.164,.032,.0445,.049,W);K.lathe(x+q*.045,sy-.17,.012,[[.001,0],[.006,.003],[.006,.008],[.001,.011]],9,GO,M.metal,{cap:false,j:0});
   tube(K,[[sy-.17,x,0,.036,.039],[ey+.075,x,0,.0355,.0385],[ey+.045,x,0,.0385,.042],[ey+.032,x,0,.036,.039]],30,8,I.arm,{mat:M.bone,cx:x,mir:q<0});loft(K,[[ey-.03,x,0,.026,.028,2],[ey+.05,x,0,.029,.031,2]],16,GD2,M.metal,{j:0});port(K,x+q*.024,ey+.004,0,.0335,[q,0,0],{lamp:0xa9a7b6,rim:GD2,seat:GY,d:.022});port(K,x-q*.024,ey+.004,0,.028,[-q,0,0],{lamp:GY,rim:GD2,seat:GD2,d:.014})});
  s.p(f,K=>{loft(K,[[wy+.0,x,0,.021,.025,2],[wy+.05,x,0,.024,.028,2]],16,GD2,M.metal,{j:0});ringY(K,x,0,wy+.002,.014,.0275,.0305,BL)});
  s.core(gp,()=>s.p(f,K=>G.INN.limb(K,[x,ey-.012,0],[x,wy+.03,0],.028,CY,3+q)));
  s.part(gp,()=>s.p(f,K=>{const sh=a=>smooth(1.0,.8,Math.abs(a-PI/2));tube(K,[[wy+.243,x+q*.002,0,.034,.038],[wy+.226,x+q*.003,-.001,.0445,.050],[wy+.18,x+q*.003,-.002,.0465,.053],[wy+.12,x+q*.001,-.001,.040,.046],[wy+.06,x,0,.031,.036],[wy+.034,x,0,.029,.033]],44,18,I.gaunt,{mat:M.bone,cx:x,mir:q<0,add:(a,v)=>.005*sh(a)*smooth(.75,.6,v)*smooth(0,.05,v),y:(a,v)=>(1-v)*(1-v)*.02*sh(a)});ringY(K,x,0,wy+.03,.034,.0365,.040,W);
    fin(K,[[x+q*.03,wy+.2,-.036],[x+q*.055,wy+.18,-.075],[x+q*.075,wy+.10,-.105]],[[x+q*.03,wy+.12,-.036],[x+q*.046,wy+.108,-.062],[x+q*.075,wy+.097,-.105]],.007,nz([.7,0,q*.7]),I.fin,{V:[0,.1],n:12})}));
  s.p(n,K=>hand(K,x,q,wy,GD2,W,GD2,M.bone,1))}
 // ---------- head
 const FR=.236,FX=.209;s.face={p:FACE.li,rect:[-FX/2*r,y-.006*r,FX*r,FR*r]};const hf=I['hair-fringe'],la=I['hair-long-a'],lb=I['hair-long-b'];
 s.p(B.hd,K=>{wide(K,fx,()=>{faceHead(K,y,r,SKN,1);cap(K,y,r,I['hair-cap']);
      G.GK.bangs(K,y,r,hf,{id:'li'})});
  // the spout: one thin curl
  G.GK.tuft(K,[[.003,.276],[.010,.306],[.005,.336],[-.017,.360],[-.046,.369],[-.080,.361],[-.103,.341],[-.111,.322],[-.105,.309],[-.094,.308]],y,r,.0064,{T:la,U:[.62,.86],V:[.05,.4],th:.8});
  // the band and its ruffle
  const bd=Array.from({length:25},(_,i)=>{const a=(i-12)/12*1.62;return[Math.sin(a)*.119*r,y+.13*r+Math.cos(a)*.167*r,(.0-.006*Math.abs(a))*r]});K.tube(bd,.0075*r,8,W,M.cloth);for(const z of[1,-1])frill(K,bd,t=>{const a=(t*2-1)*1.62;return nz([Math.sin(a),Math.cos(a),z*.10])},[0,.1,z],.044*r,{wv:12,amp:.011*r,T:I.frill})});
 // ---------- fins on round ports, a ribbon under the left one
 for(const q of[1,-1]){const fp='fin'+(q>0?'L':'R');s.p(B.hd,K=>{const F=nz([q*.50,.05,.86]),si=nz([-F[2],0,F[0]]),e=[q*.137*r,y+.196*r,.022*r];
   // a bright bow, under it a white oval with a drop of light
   for(const g of[1,-1]){loop(K,e,nz([si[0]*g,.10,si[2]*g]),[0,1,0],F,.050*r,.010*r,.021*r,.013*r,0x3f7cec);band(K,[[e[0],e[1]-.004,e[2]],[e[0]-si[0]*q*(.012+.006*g)*r*q,e[1]-.022*r,e[2]-.004*r],[e[0]+q*(.030+.013*g)*r,e[1]-(.036-.008*g)*r,e[2]-.012*r]],t=>r*(.007+.009*t),F,0x2f66d8,{cut:g*.008})}
   {const p=e.map((v,k)=>v+F[k]*.008*r);clump(K,[-1,-.5,0,.5,1].map(t=>[p[0],p[1]+t*.011*r,p[2]]),t=>.0085*r*(1-.3*Math.abs(t*2-1)),.8,0x2f66d8,0x2f66d8,F,{mat:M.cloth})}
   const o=[q*.134*r,y+.158*r,.032*r],e1=nz(X3([0,1,0],F)),ov=(R,h,z,c,m)=>surf(K,24,5,(u,v)=>{const a=u*TAU,k=Math.sin(v*PI/2);return[0,1,2].map(j=>o[j]+e1[j]*Math.sin(a)*R*k*r+(j===1?Math.cos(a)*h*k*r:0)+F[j]*r*(z+.008*Math.cos(v*PI/2)))},F,{col:c,wrap:1,mat:m});ov(.0165,.0240,0,W,M.bone);ov(.0070,.0110,.0055,CY,M.stone)});
  s.part(fp,()=>s.p(B.hd,K=>{const F=(a,b,c)=>[q*a*r,y+b*r,c*r],o=nz([q*.30,.36,.88]);fin(K,[F(.112,.166,-.006),F(.160,.150,-.018),F(.212,.118,-.040),F(.254,.076,-.066),F(.280,.030,-.090)],[F(.122,.078,-.002),F(.158,.058,-.016),F(.196,.046,-.040),F(.236,.050,-.066),F(.280,.026,-.090)],.013*r,o,I.fin,{n:28})}));
  s.core(fp,()=>s.p(B.hd,K=>G.INN.stump(K,[q*.125*r,y+.128*r,-.002*r],[q*.9,.25,-.3],.026*r,CY,{seed:5+q,wires:4})))}
 // ---------- hair: a cloud of waves, wide at the ends, every strand rolling up
 G.GK.slips(s,y,r,la,{len:.64,fw:[.16,.20,.20,.16],o:[[0,.0120,0],[.014,.0066,.07]]});
 G.GK.cloud(s,I,{y,r,links:5,n:9,flat:1,low:[Y+.17,-.165],len:[.96,.26,.16],reach:.30,wave:.034,w0:.070,w1:.066,seed:[31,87],waves:7});
 // ---------- tail: long and slim, it leaves under the bow and swings out over the skirt
 const yt=Y-.055,zt=-.125,t=s.chain({b:B.hip,at:[0,yt,zt],n:5,len:1.08,k:.3,g:.3,follow:.7,drag:.84,sway:.045,lim:-.12,fl:.16,bend:.72,soft:.22,rest:[[.05,-.8,-.75],[.22,-.8,-.6],[.35,-1,-.2],[.28,-1,-.3],[.55,-.6,-.7]]});
 s.part('tail',()=>s.hang(t,K=>{const X=(u,rx,rz)=>[yt+.03-u,0,zt,rx,rz];tube(K,[X(-.02,.03,.03),X(.02,.052,.05),X(.2,.056,.053),X(.45,.050,.046),X(.7,.038,.034),X(.9,.026,.022),X(1.02,.022,.016)],28,28,I.tail,{cx:0,mat:M.bone,rot:PI});
  const e=yt+.03-1.0,z=zt;for(const q of[1,-1])fin(K,[[0,e+.10,z],[q*.03,e+.05,z],[q*.09,e+.015,z],[q*.16,e-.04,z-.012],[q*.215,e-.15,z-.025]],[[0,e-.045,z],[q*.04,e-.115,z],[q*.09,e-.15,z],[q*.15,e-.165,z-.012],[q*.215,e-.155,z-.025]],.015,[0,0,1],I.fin,{n:24})}));
 s.core('tail',()=>s.hang(t,K=>{ringY(K,0,zt,yt-.0,.03,.056,.054,GD2,24);G.INN.limb(K,[0,yt-.01,zt],[0,yt-.28,zt],.04,CY,9);G.INN.stump(K,[0,yt-.27,zt],[0,-1,0],.036,CY,{seed:4,wires:6,h:.9})}))};
G.CAST.li=Object.assign(G.CAST.li,{dim:{...GD,hip:1.0,wst:.18,sh:.49,shw:.150,nk:.475,ul:.295,fl:.265,tl:.465,sl:.445,hw:.08},scale:1.03,mk:ming,shardC:[0xf0ecf4,0x3a4696,0x8fc4ee]});
}
