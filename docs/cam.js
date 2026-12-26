// The duel's camera: a steady view over her right shoulder that takes every blow, and shots cut in for the big moments
'use strict';
{
const CS=G.CS={cp:V3(),ct:V3(),tp:V3(),tt:V3(),fov:50,cut:true,sh:0,roll:0};const{cp,ct,tp,tt}=CS,tm2=V3(),a1=V3();
G.cutCam=()=>{CS.cut=true};G.shake=k=>{CS.sh=Math.min(.9,Math.max(CS.sh,k))};
// a blow pushes the camera like a body: x along the cut on screen, z toward the clash, r tilt. Springs bring it back in a quarter of a second
const S={x:0,vx:0,z:0,vz:0,r:0,vr:0,f:0};
G.camHit=(side,z=0,r=0)=>{S.vx+=side*2.1*Math.min(1.3,Math.abs(z)||.5);S.vz+=z*2.6;S.vr+=(side||1)*r*.62};
const spring=dt=>{const n=dt>.02?2:1,h=dt/n;for(let i=0;i<n;i++)for(const[a,v,k,c]of[['x','vx',260,24],['z','vz',230,23],['r','vr',240,21]]){S[v]+=(-S[a]*k-S[v]*c)*h;S[a]+=S[v]*h}};
G.camReset=()=>{for(const k in S)S[k]=0;CS.sh=0};
G.camDuel=function(dt,slow,frozen){const D=G.D,p=D.p,f=D.f,land=innerWidth>innerHeight*1.05,gi=f.def.giant,[dx,dz]=D.dir(),g=D.gap,rx=-dz,rz=dx,sd=dt*Math.max(slow,.35);let k=7,kt=10,roll=0,fixed=false;const h=p.shy/1.45;const al=D.st&&D.all||null;
  G.U.uNear.value=D.show&&(D.finSh===D.show||D.turnSh===D.show)?1:0;const sh=D.show&&D.show.shot();
  if(sh){const L=sh;tp.copy(L.eye);tt.copy(L.at);CS.fov=land?L.fov*.68:L.fov;roll=L.roll||0;fixed=true;if(L.cut)CS.cut=true}
  else if(al){tp.set(f.x-dx*al.e[0]+rx*al.e[1],al.e[2],f.z-dz*al.e[0]+rz*al.e[1]);tt.set(f.x-dx*(al.l[0]||0)+rx*(al.l[1]||0),al.l[2],f.z-dz*(al.l[0]||0)+rz*(al.l[1]||0));CS.fov=damp(CS.fov,(land?.7:1)*(al.fov-al.n*1.2),9,Math.max(dt,.001));roll=al.roll;k=14;kt=14;if(al.cut){al.cut=0;CS.cut=true;CS.roll=roll;S.x=S.z=0}}
  else if(D.bind){const b=D.bind,q=b.q;if(q&&b.n>1){const L=tm2.copy(f.b).sub(f.a).normalize(),sd2=1,r=(gi?4.5:land?3:clamp((hyp(p.x-f.x,p.z-f.z)*.5+.16)/.214,3.5,6.6)/* both of them stay in the narrow picture */);if(!b.cut||hyp(q.x-b.lx,q.z-b.lz)>.8){b.cut=1;CS.cut=true}b.lx=q.x;b.lz=q.z;if(!gi)tm2.set(lerp(q.x,(p.x+f.x)/2,.92),q.y,lerp(q.z,(p.z+f.z)/2,.92));else tm2.copy(q);const fx=land?.35:gi?.5:.52,sx=land||gi?.84:.95;tp.set(tm2.x+rx*sd2*r*sx+dx*r*fx,Math.max(.8,q.y+.1),tm2.z+rz*sd2*r*sx+dz*r*fx);const o=gi?-.55:.1;tt.set(tm2.x+dx*o,(land?1.2:1.1)*lerp(1,h,.6),tm2.z+dz*o);CS.fov=land?42:53-4*b.p;
   // the point where the edges meet stays in the middle of the picture, however far it slides
   {let ux=-(tt.z-tp.z),uz=tt.x-tp.x;const l=hyp(ux,uz)||1;ux/=l;uz/=l;const w=l*Math.tan(CS.fov*PI/360)*innerWidth/innerHeight*(land?.5:.58),a=(q.x-tt.x)*ux+(q.z-tt.z)*uz,m=a-clamp(a,-w,w);tp.x+=ux*m;tp.z+=uz*m;tt.x+=ux*m;tt.z+=uz*m}k=land?9:20;kt=land?12:20}else base()}
  else if(D.over==='win'){const t=D.overT;if(t<4.6||f.id==='long2'){const dr=f.id==='long2',a=(dr?1.02:p.id==='liq'?1.0:.55)+Math.min(t,9)*.06,r=dr?(land?8.6:10.6)+smooth(3.2,6,t)*1.4:gi?(land?8:10):(land?2.9:3.5)*f.s,H=dr?2.5:gi?3.6:1.0*f.s,fx=Math.sin(f.yaw),fz=Math.cos(f.yaw),c=Math.cos(a),s=Math.sin(a);tp.set(f.x+(fx*c+fz*s)*r,H*.8+t*.04,f.z+(fz*c-fx*s)*r);const ah=dr?1.7+smooth(3.2,6,t)*1.25:.15;tp.x+=fx*(ah-.15);tp.z+=fz*(ah-.15);tt.set(f.x+fx*ah,H*(land?.85:.78),f.z+fz*ah);CS.fov=land?38:44;k=2.6;kt=3}
    else{if(!D.cut2){D.cut2=1;CS.cut=true}const u=t-4.6;if(gi){const r=4.1-Math.min(.5,u*.05);tp.set(p.x+dx*r+rx*(1.1-u*.03),1.35,p.z+dz*r+rz*(1.1-u*.03));tt.set(p.x+rx*.45*(land?-.4:1),land?1.2:1.0,p.z+rz*.45*(land?-.4:1))}
      else{const r=3.35-Math.min(.4,u*.04);tp.set(p.x+dx*r*.62+rx*r*.8,1.5*h,p.z+dz*r*.62+rz*r*.8);tt.set(p.x+rx*(land?-.6:.1),(land?1.2:1.0)*h,p.z+rz*(land?-.6:.1))}CS.fov=land?38:45;k=3;kt=3}}
  else base();
  function base(){const PR=f.state==='str'&&!f.done&&f.H&&G.PERIL&&G.PERIL[f.H[0]]||0;CS.pr=damp(CS.pr||0,PR?1:0,PR?9:4,Math.max(sd,.001));const near=smooth(2.2,5,g),op=f.state==='open'?1:0,ch=Math.min(1,p.chain/8);
    // the longer the clashes run on, the closer it creeps
    let back=(land?2.45:3.15)+(1-clamp(h))*(land?.7:1.0)+near*.4+(gi?1.5:0)-op*.45-ch*.25+CS.pr*.35,off=((land?2.2:1.62)+(gi?.4:0)+op*.35+CS.pr*(land?.25:.6))*lerp(.95,1,clamp(h)),hy=((land?1.5:1.72)+(gi?.1:.08*(f.s-1)))*lerp(1,h,.75)-op*.35;if(D.over==='lose'){back+=.5;hy+=.6}
    tp.set(p.x-dx*back+rx*off,hy+p.y*.3,p.z-dz*back+rz*off);if(p.id==='liq'){const o=land?.16:.46,b=land?.25:.55;tp.x+=rx*o-dx*b;tp.z+=rz*o-dz*b;tp.y+=land?.26:.50}else if(!land){tp.x+=rx*.34;tp.z+=rz*.34;tp.y+=.16}
    const u=gi?.62:.56;const tx=(land?-.1:.2)*clamp(h*1.4-.4,-.2,1);tt.set(lerp(p.x,f.x,u)+rx*tx,gi?(land?2.5:2.25):(land?1.12:.98+.16*(f.s-1))*lerp(1,h,.35),lerp(p.z,f.z,u)+rz*tx);
    CS.fov=damp(CS.fov,(land?44:gi?64:57)+(p.heat>=5?-1:0)-op*5,6,Math.max(sd,.001));}
  if(!D.over&&!D.bind&&(p.state==='ev'||p.state==='hurt'||p.state==='broken')){k=15;kt=15}
  if(fixed){cp.copy(tp);ct.copy(tt);CS.cut=false;CS.was=1}
  else{if(CS.was){CS.was=0;if(!CS.soft)CS.cut=true;CS.soft=0}if(CS.cut){cp.copy(tp);ct.copy(tt);CS.cut=false;if(!D.bind&&D.over!=='win')CS.fov=land?44:gi?64:57}else{cp.lerp(tp,1-Math.exp(-k*sd));ct.lerp(tt,1-Math.exp(-kt*sd))}}
  // the blow travels through the camera while the bodies are still held
  spring(Math.min(dt,.04));const c=G.cam;c.position.copy(cp);a1.copy(ct).sub(cp);const L=a1.length()||1;a1.divideScalar(L);const w=fixed?.55:1;c.position.addScaledVector(a1,S.z*1.0*w);c.position.x+=rx*S.x*w;c.position.z+=rz*S.x*w;c.fov=CS.fov-S.z*9*w;
  if(CS.sh>.002){const q=CS.sh*CS.sh*.15,t=G.time*46;c.position.x+=Math.sin(t*1.1)*q;c.position.y+=Math.sin(t*1.37+1)*q;c.position.z+=Math.sin(t*.93+2)*q}CS.sh=Math.max(0,CS.sh-G.rdt*2.6);
  c.lookAt(ct);CS.roll=fixed?roll:damp(CS.roll,roll,8,dt);c.rotateZ(CS.roll+S.r*w)};
}
