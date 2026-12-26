// Characters: flat-bone rig solved with IK, procedural poses, verlet cloth, weapon trails
'use strict';
{
const T=THREE,Q=()=>new T.Quaternion(),E=new T.Euler();
const B=G.B={hip:0,ch:1,hd:2,uL:3,fL:4,hL:5,uR:6,fR:7,hR:8,tL:9,sL:10,oL:11,tR:12,sR:13,oR:14,w:15,x1:16,x2:17};const NB=G.NB=38;
const DIM={hip:.93,wst:.18,sh:.52,shw:.2,nk:.53,ul:.3,fl:.28,tl:.45,sl:.42,hw:.095,ank:.06};
// ---- builder: Kit in single-buffer mode with bone tags
class Skin{constructor(dim,wear){this.wear=wear;this.d=Object.assign({},DIM,dim);this.k=new G.Kit();this.k.single=new G.Buf(1);this.k.vox=false;this.k.sub=9;this.b=[];this.bp=[];this.pn=0;this.parts={}}
  // what is built inside fn belongs to a part that can be knocked off; core: the frame underneath, seen only once it is gone
  part(n,fn){const o=this.pn;this.pn=this.parts[n]=this.parts[n]||Object.keys(this.parts).length+1;fn();this.pn=o;return this}
  core(n,fn){const o=this.pn;this.pn=-(this.parts[n]=this.parts[n]||Object.keys(this.parts).length+1);fn();this.pn=o;return this}
  p(b0,fn,b1=b0,wf){const s=this.k.single.n;fn(this.k);const e=this.k.single.n;for(let i=s;i<e;i++)this.bp.push(this.pn);if(this.noInk)for(let i=s;i<e;i++)this.k.single.l[i*4+3]=255*this.noInk;for(let i=s;i<e;i++){const p=this.k.single.p;if(typeof b0==='function'){const q=b0(p[i*3],p[i*3+1],p[i*3+2]);this.b.push(q[0],q[1],clamp(q[2]));continue}const w=wf?clamp(wf(p[i*3],p[i*3+1],p[i*3+2])):0;this.b.push(b0,b1,w)}return this}
  // limb between two joints with a soft blend at the end joint
  limb(b0,b1,x,y0,y1,z,rad,c,mat,seg=9){const L=y0-y1,n=rad.length;return this.p(b0,k=>k.lathe(x,y1,z,rad.map((r,i)=>[r,L*i/(n-1)]),seg,c,mat,{cap:true,j:0}),b1,(px,py)=>smooth(y1+.09,y1-.01,py)*.5)}
  // geometry hanging from a chain of loose bones; modelled straight down from its root
  hang(c,fn){return this.p((x,y)=>{const t=clamp((c.at[1]-y)/c.seg-.5,0,c.n-1),i=Math.min(c.n-2,Math.floor(t));return[c.base+i,c.base+i+1,t-i]},fn)}
  chain(o){this.ch=this.ch||[];const base=18+this.ch.reduce((a,c)=>a+c.n,0),c={...o,base,seg:o.len/o.n};this.ch.push(c);return c}
  mesh(){const g=this.k.single.geo();const n=this.bp.length,ab=new Float32Array(n*4);for(let i=0;i<n;i++){ab[i*4]=this.b[i*3];ab[i*4+1]=this.b[i*3+1];ab[i*4+2]=this.b[i*3+2];ab[i*4+3]=this.bp[i]}g.setAttribute('aB',new T.BufferAttribute(ab,4));G.smoothN(g);coarse(g);const m=G.skinMat(NB,this.wear);const me=new T.Mesh(g,m.m);const h=new T.Mesh(g,m.h);h.frustumCulled=false;h.castShadow=false;me.add(h);me.customDepthMaterial=m.d;/* shadow and mirror take the coarse triangles */const U0=g.userData,far=()=>g.setDrawRange(U0.full,U0.lod),near=()=>g.setDrawRange(0,U0.full),pick=()=>{G.inMirror?far():near()};me.onBeforeShadow=far;me.onAfterShadow=near;me.onBeforeRender=pick;h.onBeforeRender=()=>g.setDrawRange(0,G.inMirror?0:U0.full);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;me.userData=m.own;return me}}
G.Skin=Skin;
// a second, coarse set of triangles over the same points, kept behind the first: points of one small cell, bone, tile and side fall together
const coarse=(g,cell=.03)=>{const A=g.attributes,p=A.position.array,n=A.aN.array,b=A.aB.array,l=A.aL.array,L=l instanceof Uint16Array?257:1,N=p.length/3,M=new Map(),to=new Uint32Array(N),q=v=>clamp(Math.round(v/cell)+256,0,511);
 for(let i=0;i<N;i++){let k=q(p[i*3])*512+q(p[i*3+1]);k=k*512+q(p[i*3+2]);k=k*2+(n[i*4+2]>0?1:0);k=k*32+(Math.round(l[i*4+2]/L)&31);k=k*2+(l[i*4]/L>127?1:0);k=k*64+(b[i*4]&63);k=k*3+Math.round(clamp(b[i*4+2])*2);k=k*64+(b[i*4+3]+32&63);const r=M.get(k);if(r===undefined){M.set(k,i);to[i]=i}else to[i]=r}
 const ix=g.index.array,out=[];for(let i=0;i<ix.length;i+=3){const a=to[ix[i]],c=to[ix[i+1]],d=to[ix[i+2]];if(a!==c&&c!==d&&a!==d)out.push(a,c,d)}
 const all=new ix.constructor(ix.length+out.length);all.set(ix);all.set(out,ix.length);g.setIndex(new T.BufferAttribute(all,1));g.userData.full=ix.length;g.userData.lod=out.length;g.setDrawRange(0,ix.length)};
// ---- pose helpers
const v=()=>V3();const tA=v(),tB=v(),tC=v(),tD=v(),X=v(),Y=v(),Z=v(),m4=new T.Matrix4();
const basis=(q,dir,front)=>{Y.copy(dir).negate();Z.copy(front).addScaledVector(Y,-front.dot(Y));if(Z.lengthSq()<1e-6)Z.set(.01,.02,1);Z.normalize();X.crossVectors(Y,Z);m4.makeBasis(X,Y,Z);q.setFromRotationMatrix(m4)};
const eul=(q,p,y,r)=>q.setFromEuler(E.set(p,y,r,'YXZ'));
const ZERO=[0,0,0];
G.POSE0={h:ZERO,hr:ZERO,c:ZERO,hd:ZERO,w:[-.2,-.34,.2],d:[.25,.9,.32],ro:0,lh:0,fw:0};
const lerpA=(a,b,t,o)=>{for(let i=0;i<a.length;i++)o[i]=a[i]+(b[i]-a[i])*t;return o};
// what can touch the floor in a roll: hips, chest, head, shoulders, knees, ankles
const GR=[0,1,2,3,6,10,13,11,14],GRr=[.15,.19,.1,.1,.1,.07,.07,.05,.05];
class Rig{
  constructor(mesh,dim,scale=1){this.mesh=mesh;this.own=mesh.userData;this.d=Object.assign({},DIM,dim);this.s=scale;this.pos=Array.from({length:NB},v);this.q=Array.from({length:NB},Q);const d=this.d;
    const hy=d.hip,cy=hy+d.wst;this.bind=[[0,hy,0],[0,cy,0],[0,cy+d.nk-.06,0],[d.shw,cy+d.sh-.18,0],[d.shw,cy+d.sh-.18-d.ul,0],[d.shw,cy+d.sh-.18-d.ul-d.fl,0],[-d.shw,cy+d.sh-.18,0],[-d.shw,cy+d.sh-.18-d.ul,0],[-d.shw,cy+d.sh-.18-d.ul-d.fl,0],[d.hw,hy-.03,0],[d.hw,hy-.03-d.tl,0],[d.hw,d.ank,0],[-d.hw,hy-.03,0],[-d.hw,hy-.03-d.tl,0],[-d.hw,d.ank,0],[0,0,0],[0,cy+.2,0],[0,cy+.2,0]];
    if(d.quad){const z0=-d.len/2,z1=d.len/2;this.bind=[[0,hy,z0],[0,hy,z1],[0,hy+d.nk,z1+.18],[d.shw,hy-.02,z1],[d.shw,hy-.02-d.ul,z1],[d.shw,d.ank,z1],[-d.shw,hy-.02,z1],[-d.shw,hy-.02-d.ul,z1],[-d.shw,d.ank,z1],[d.hw,hy-.02,z0],[d.hw,hy-.02-d.tl,z0],[d.hw,d.ank,z0],[-d.hw,hy-.02,z0],[-d.hw,hy-.02-d.tl,z0],[-d.hw,d.ank,z0],[0,0,0],[0,hy+d.nk,z1+.3],[0,hy,z0-.2]]}
    if(d.dual)this.bind[17]=[0,0,0];for(let i=18;i<NB;i++)this.bind[i]=[0,0,0];this.ch=[];this.sc=Array.from({length:NB},()=>[1,1,1]);this.feet=[{x:0,y:0,z:0,t:1,sx:0,sy:0,sz:0,ex:0,ey:0,ez:0,on:0},{x:0,y:0,z:0,t:1,sx:0,sy:0,sz:0,ex:0,ey:0,ez:0,on:0}];this.ph=0;this.cur=JSON.parse(JSON.stringify(G.POSE0));this.tipW=v();this.midW=v();this.reach=2;this.step=null;this.gait=0;this.breath=Math.random()*9;this.ldq=Q();
    // poses are written for a full-size body; a small one plays the same poses with its own arms and legs
    this.ps=(d.ul+d.fl)/.56;this.ls=(d.tl+d.sl)/.9;this.drop=0;this.hs=[v(),v()]}
  // blend current pose toward P with rate k (large = snap)
  setPose(P,dt,k=18){const a=1-Math.exp(-k*dt),c=this.cur;/* a finished spin is the same as none: do not unwind it */if(Math.abs(c.hr[1])>PI&&Math.abs(P.hr?P.hr[1]:0)<1.7)c.hr=[c.hr[0],c.hr[1]-TAU*Math.round(c.hr[1]/TAU),c.hr[2]];for(const n of['h','hr','c','hd','w'])lerpA(c[n],P[n]||G.POSE0[n],a,c[n]);const d=P.d||G.POSE0.d;tA.set(...c.d).normalize();tB.set(...d).normalize();if(tA.dot(tB)<-.9){tA.x+=.3;tA.z+=.2}tA.lerp(tB,a).normalize();c.d[0]=tA.x;c.d[1]=tA.y;c.d[2]=tA.z;c.ro=lerp(c.ro,P.ro||0,a);const lh=P.lh||0;c.lhw=lerp(c.lhw||0,lh?1:0,a);if(lh){c.lh=c.lh||[...lh];lerpA(c.lh,lh,a,c.lh)}if(P.ld){c.ld=c.ld||[...P.ld];lerpA(c.ld,P.ld,a,c.ld)}c.fw=lerp(c.fw,P.fw||0,a);G.poseX(c,P,a)}
  // optional parts of a pose: feet [left out, left forward, right out, right forward, left lift, right lift], whole-body turn, height
  // wx,wy,wz: world root; yaw; vel: local forward/side speed
  solve(wx,wy,wz,yaw,vf,vs,dt,o={}){const d=this.d,c=this.cur,s=this.s,pos=this.pos,q=this.q;const sp=hyp(vf,vs);this.breath+=dt;const br=Math.sin(this.breath*1.7);
    const run=clamp(sp/(4.2*s));this.gait=damp(this.gait,sp>.35*s&&!o.air&&!o.still?1:0,o.still?40:14,dt);const ps=this.ps,ls=this.ls;
    const Tt=d.quad?.42:lerp(.95,.62,run)*Math.sqrt(s),duty=lerp(.62,.42,run);this.ph=(this.ph+dt/Tt)%1;const G0=this.gait;
    const bob=(-Math.cos(this.ph*TAU*2)*.028-.02)*run*G0+br*.006*(1-G0);const lean=Math.min(run,1)*G0*(o.lean??.16);
    const hp=pos[0].set(c.h[0]*ls+Math.sin(this.ph*TAU)*.018*G0,d.hip+c.h[1]*ls*(d.fat?.45:1)+bob*ls-.03*ls-this.drop,c.h[2]*ls);
    eul(q[0],c.hr[0]+lean*.6*Math.sign(vf||1),c.hr[1]+Math.sin(this.ph*TAU)*.13*G0*run,c.hr[2]+Math.cos(this.ph*TAU)*.03*G0);
    if(d.quad){hp.z-=d.len/2;hp.y+=Math.sin(this.ph*TAU)*.05*G0*run;eul(q[1],c.c[0]-Math.sin(this.ph*TAU)*.09*G0*run,c.c[1],c.c[2]);pos[1].set(0,Math.sin(this.ph*TAU+1.1)*.05*G0*run,d.len).applyQuaternion(q[0]).add(hp);eul(q[2],c.hd[0]+c.c[0]*.5,c.hd[1]+c.c[1],c.hd[2]);pos[2].set(0,d.nk,.18).applyQuaternion(q[1]).add(pos[1])}
    else{eul(q[1],c.c[0]+lean*.7+Math.cos(this.ph*TAU*2)*.045*G0*run,c.c[1]-Math.sin(this.ph*TAU)*.36*G0*run,c.c[2]+Math.sin(this.ph*TAU)*.05*G0*run);q[1].premultiply(tQ.copy(q[0]).slerp(ID,.45));pos[1].set(0,d.wst,0).applyQuaternion(q[0]).add(hp);
      eul(q[2],c.hd[0]-c.c[0]*.28-(this.up||0),c.hd[1],c.hd[2]);q[2].premultiply(tQ.copy(q[1]).slerp(ID,.74));pos[2].set(0,d.nk-.06,.0).applyQuaternion(q[1]).add(pos[1])}
    // weapon
    const cy=Math.cos(c.c[1]+c.hr[1]),sy=Math.sin(c.c[1]+c.hr[1]);const wp=pos[15];if(!d.quad){tA.set(c.w[0]*ps,c.w[1]*ps+d.sh-.18,c.w[2]*ps);if(d.fat){const k=clamp((-c.d[1]-.35)*2.2)*(1-clamp(c.d[2]*1.3-.35));tA.x=lerp(tA.x,Math.min(tA.x,-.36),k)/* a lowered blade hangs beside the belly, not in it */}wp.set(tA.x*cy+tA.z*sy,tA.y+br*.008*(1-G0)+Math.sin(this.ph*TAU*2+.6)*lerp(.02,.05,run)*G0,-tA.x*sy+tA.z*cy).add(pos[1]);const dx=c.d[0]*cy+c.d[2]*sy,dz=-c.d[0]*sy+c.d[2]*cy;tB.set(dx+Math.sin(this.ph*TAU+.5)*.1*G0*run,c.d[1]+Math.sin(this.ph*TAU*2+1.2)*.11*G0*run,dz).normalize();
      const shp=tC.set(-d.shw,d.sh-.18,0).applyQuaternion(q[1]).add(pos[1]);tA.copy(wp).sub(shp);const R=(d.ul+d.fl)*.985+.05*ps;if(tA.length()>R)wp.copy(shp).addScaledVector(tA.normalize(),R);
      // a round belly keeps the hands in front of it
      if(d.fat){tC.set(0,d.fat[1],0).applyQuaternion(q[1]).add(pos[1]);const F=d.fat,ex=(wp.x-tC.x)/F[2],ey=(wp.y-tC.y)/.36,ez=(wp.z-tC.z)/F[3],l=Math.hypot(ex,ey,ez);if(l<1.12&&l>.01){const k=1.12/l;wp.x=tC.x+(wp.x-tC.x)*k;wp.z=tC.z+(wp.z-tC.z)*k;wp.y=tC.y+(wp.y-tC.y)*lerp(1,k,.5)}}
      // a head half as tall as she is: the hands go round it, and the blade still passes where it was meant to
      if(d.fat){const r=d.nk<.24?.335:d.nk<.27?.31:.34;tC.set(0,r*.86,.02).applyQuaternion(q[2]).add(pos[2]);const ex=(wp.x-tC.x)/r,ey=(wp.y-tC.y)/r,ez=(wp.z-tC.z)/r,l=Math.hypot(ex,ey,ez);if(l<1.16){const k=smooth(1.16,.8,l),X0=wp.x,Y0=wp.y,Z0=wp.z;tD.copy(wp).addScaledVector(tB,.6);wp.x=lerp(wp.x,tC.x-r*1.08,k);wp.y=lerp(wp.y,tC.y-r*.38,k);wp.z=lerp(wp.z,tC.z+r*.5,k);tA.copy(wp).sub(shp);if(tA.length()>R)wp.copy(shp).addScaledVector(tA.normalize(),R);tB.copy(tD).sub(wp).normalize()}}
      // no blade goes into the floor: the point slides along it instead
      if(this.wi&&this.wi.tip&&o.tum==null&&!o.lie&&!o.dry){const tl=this.wi.tip,lim=.06-(o.up||0)/s;if(wp.y+tB.y*tl<lim){const ny=clamp((lim-wp.y)/tl,-1,1),k=Math.sqrt(1-ny*ny)/(Math.hypot(tB.x,tB.z)||1e-4);tB.set(tB.x*k,ny,tB.z*k)}}
      Y.copy(tB);Z.set(Math.sin(c.ro)*cy,0,Math.cos(c.ro)).addScaledVector(Y,-(Math.sin(c.ro)*cy*Y.x+Math.cos(c.ro)*Y.z));if(Z.lengthSq()<.02)Z.set(0,1,0).addScaledVector(Y,-Y.y);Z.normalize();X.crossVectors(Y,Z);m4.makeBasis(X,Y,Z);q[15].setFromRotationMatrix(m4);
      this.arm(6,-1,wp);
      const gr=tD.set(0,this.grip2??-.42,0).applyQuaternion(q[15]).add(wp);if(c.lhw>.01&&c.lh){tA.set((c.lh[0]*cy+c.lh[2]*sy)*ps,c.lh[1]*ps+d.sh-.18,(-c.lh[0]*sy+c.lh[2]*cy)*ps).add(pos[1]);if(this.noGrip)gr.copy(tA);else gr.lerp(tA,c.lhw)}else if(this.shArm){gr.set(d.shw+.07,d.sh-.5,.25).applyQuaternion(q[1]).add(pos[1])}else if(this.noGrip){const sw=Math.sin(this.ph*TAU)*.28*G0*run;gr.set(d.shw+.1,d.sh-.18-(d.ul+d.fl)*.86,.1+sw).applyQuaternion(q[1]).add(pos[1])}
      this.arm(3,1,gr);if(c.ld){tB.set(c.ld[0]*cy+c.ld[2]*sy,c.ld[1],-c.ld[0]*sy+c.ld[2]*cy).normalize();Y.copy(tB);Z.set(0,0,1).addScaledVector(Y,-Y.z);if(Z.lengthSq()<.02)Z.set(0,1,0).addScaledVector(Y,-Y.y);Z.normalize();X.crossVectors(Y,Z);m4.makeBasis(X,Y,Z);this.ldq.setFromRotationMatrix(m4)}}
    // feet
    const cY=Math.cos(yaw),sY=Math.sin(yaw);let need=0;
    for(let i=0;i<2;i++){const f=this.feet[i],sd=i?-1:1;const F=c.ft,fz=(F?F[i*2+1]:(i?1:-1)*(.08+c.fw*.24))*ls*(d.fat?.75:1);const hx=sd*(d.hw+(F?F[i*2]:.03+c.fw*.1)*ls),lift=(F?F[4+i]:0)*ls;
      if(o.tuck>0){const k=o.tuck,hy=d.hip+c.h[1];f.lx=sd*(d.hw+.03);f.ly=lerp(d.ank+(i?0:.05),hy-.34,k);f.lz=lerp(i?.34:-.3,i?.34:.26,k);f.pitch=.5*k;f.on=0;f.t=1;f.wx=wx+(f.lx*cY+f.lz*sY)*s;f.wz=wz+(-f.lx*sY+f.lz*cY)*s}
      else if(o.hop!=null){ // push off, both feet clear of the floor, then the front foot brakes
        const u=o.hop,S=o.sd||[0,1],a=smooth(0,.14,u),fl=Math.sin(clamp((u-.13)/.5)*PI),ld=smooth(.5,.72,u),rs=smooth(.78,1,u);const lead=S[0]*sd>.35?1:S[0]*sd<-.35?0:i;const fr=lead?lerp(lerp(.12,.5,a),.34,ld)*(1-rs*.5):lerp(lerp(-.1,-.62,a),-.26,ld)*(1-rs*.4);
        f.lx=sd*(d.hw+.04)+S[0]*fr*.85;f.lz=S[1]*fr+(1-Math.abs(S[1]))*(i?.1:-.1);f.ly=d.ank+fl*(lead?.17:.3)+(lead?0:.05*a*(1-ld));f.pitch=(lead?-.35*fl:.95*fl+.4*a*(1-ld))*(S[1]<-.2?-.6:1);f.on=0;f.wx=wx+(f.lx*cY+f.lz*sY)*s;f.wz=wz+(-f.lx*sY+f.lz*cY)*s}
      else if(o.slide!=null){const k=o.slide,S=o.sd||[0,1],fr=i?lerp(.3,.5,k):lerp(-.36,-.72,k);f.lx=sd*(d.hw+.04)+S[0]*fr*.8;f.lz=S[1]*fr+(1-Math.abs(S[1]))*(i?.12:-.12);f.ly=d.ank+(i?0:.1*k);f.pitch=i?0:.7*k*S[1];f.on=0;f.wx=wx+(f.lx*cY+f.lz*sY)*s;f.wz=wz+(-f.lx*sY+f.lz*cY)*s}
      else if(o.hang!=null){f.lx=sd*(d.hw+.03);f.ly=d.ank+(i?.03:.09);f.lz=(i?.02:-.1)-o.hang*(i?.9:1.1);f.on=0;f.pitch=.85;f.wx=wx+(f.lx*cY+f.lz*sY)*s;f.wz=wz+(-f.lx*sY+f.lz*cY)*s}
      else if(o.air){const k=o.air;f.lx=sd*(d.hw+.02);f.ly=d.ank+(.26+(i?.22:0)+c.h[1])*ls;f.lz=(i?.2:-.28)*ls;f.on=0;f.pitch=.5}
      else if(G0>.5){const ph=(this.ph+(i?.5:0))%1,S=sp/s*Tt*duty;const ux=sp>.01?vs/sp:0,uz=sp>.01?vf/sp:1;let k,ly=0,pt=0;if(ph<duty){k=.5-ph/duty}else{const u=(ph-duty)/(1-duty);k=-.5+u*u*(3-2*u);ly=Math.sin(u*PI)*lerp(.09,.24,run);pt=Math.sin(u*PI)*.9*run-.35*smooth(.7,1,u)*run}
        f.lx=hx+ux*S*k*1;f.lz=uz*S*k+.02;f.ly=d.ank+ly;f.pitch=pt;f.on=0;f.wx=wx+(f.lx*cY+f.lz*sY)*s;f.wz=wz+(-f.lx*sY+f.lz*cY)*s}
      else{const tx=wx+(hx*cY+fz*sY)*s,tz=wz+(-hx*sY+fz*cY)*s;if(!f.on){f.on=1;f.x=f.wx??tx;f.z=f.wz??tz;f.t=1;if(hyp(f.x-tx,f.z-tz)>1.2*s){f.x=tx;f.z=tz}}
        // pushed back: the soles stay down and scrape along with her
        if(o.slide2&&this.rx!=null){const k=1-Math.exp(-9*dt);f.x+=wx-this.rx;f.z+=wz-this.rz;f.sx+=wx-this.rx;f.sz+=wz-this.rz;f.x=lerp(f.x,tx,k);f.z=lerp(f.z,tz,k)}
        const dd=hyp(tx-f.x,tz-f.z),ot=this.feet[1-i],lim=(o.qk?.1:.17)*s*Math.max(.6,ls);if(f.t>=1&&dd>lim&&(ot.t>=(o.qk?.35:.6)||dd>.6*s*ls)){f.t=0;f.sx=f.x;f.sz=f.z;if(this.step&&dd>.3*s)this.step(1)}if(f.t<1){f.t=Math.min(1,f.t+dt/((o.qk?.09:.17)*Math.sqrt(s)));const u=f.t*f.t*(3-2*f.t);f.x=lerp(f.sx,tx,u);f.z=lerp(f.sz,tz,u)}
        const rx=(f.x-wx)/s,rz=(f.z-wz)/s;f.lx=rx*cY-rz*sY;f.lz=rx*sY+rz*cY;const up=Math.sin(clamp(f.t)*PI);f.ly=d.ank+up*(o.qk?.07:.1)*ls+lift;
        // a foot far behind the hips stands on its toes
        const bk=clamp((-(f.lz-hp.z)/ls-.28)*2.2);f.ly+=bk*.075*ls;f.pitch=bk*.75+lift*2.2;f.wx=f.x;f.wz=f.z}
      if(this.step&&G0>.5&&!o.air){const ph=(this.ph+(i?.5:0))%1;const dn=ph<duty;if(dn&&!f.dn)this.step(run);f.dn=dn}
      const b=i?12:9;const hj=pos[b].set(sd*d.hw,d.quad?-.02:-.03,0).applyQuaternion(q[0]).add(hp);if(d.quad){tA.set(sd*d.hw,f.ly,f.lz-d.len/2)}else {tA.set(f.lx,f.ly,f.lz);if(!o.tuck&&!o.lie&&o.tum==null){const L2=(d.tl+d.sl)*.99,dh2=(f.lx-hj.x)**2+(f.lz-hj.z)**2,mxY=f.ly+Math.sqrt(Math.max(.02,L2*L2-dh2));need=Math.max(need,hj.y+this.drop-mxY)}}
      tB.set(sd*.12,0,d.quad?-1:1);this.two(b,hj,tA,d.tl,d.sl,tB,1);eul(q[b+2],f.pitch,sd*.1,0);
      if(d.quad){const fb=i?6:3;const sj=pos[fb].set(sd*d.shw,-.02,0).applyQuaternion(q[1]).add(pos[1]);let lz,ly;if(o.air){lz=.35;ly=d.ank+.25+c.h[1]}else if(G0>.5){const ph=(this.ph+.55+(i?.12:0))%1,S=sp/s*Tt*duty;if(ph<duty){lz=S*(.5-ph/duty);ly=d.ank}else{const u=(ph-duty)/(1-duty);lz=S*(-.5+u);ly=d.ank+Math.sin(u*PI)*.2}}else{lz=0;ly=d.ank}tA.set(sd*d.shw,ly,d.len/2+lz+(c.w[2]||0)*(i?1:.6));tB.set(0,0,1);this.two(fb,sj,tA,d.ul,d.fl,tB,1);eul(q[fb+2],0,0,0)}}
    if(d.quad){pos[16].copy(pos[2]).add(tA.set(0,0,.12).applyQuaternion(q[2]));q[16].copy(q[2]).multiply(eul(tQ,c.w[1]+.34,0,0));pos[17].set(0,0,-.2).applyQuaternion(q[0]).add(hp);eul(q[17],.3+Math.sin(this.breath*3)*.1,Math.sin(this.breath*4)*.3,0)}
    else{pos[16].set(0,.2,0).applyQuaternion(q[1]).add(pos[1]);q[16].copy(q[1]);if(c.ld){pos[17].copy(pos[5]);q[17].copy(this.ldq)}else{pos[17].copy(pos[16]);q[17].copy(q[1])}if(this.extra)this.extra(this,dt)}
    if(o.tum!=null){this.tumble(o.tum,o.tz||0,0);let lo=9;for(let i=0;i<GR.length;i++){const y=pos[GR[i]].y-GRr[i];if(y<lo)lo=y}const k=o.gr??1;for(let i=0;i<NB;i++)pos[i].y-=lo*k}else if(o.tilt){const R=tumQ.setFromEuler(tEu.set(o.tilt[0],0,o.tilt[1])),y=.25*d.hip;for(let i=0;i<NB;i++){const p=pos[i];p.y-=y;p.applyQuaternion(R);p.y+=y;q[i].premultiply(R)}}else if(o.roll){const k=Math.abs(o.roll);this.tumble(1.42*o.roll,0,(pos[0].y-.15)*k,1)}else if(o.lie>0)this.tumble(-1.46*o.lie,.08,(pos[0].y-.17)*o.lie);
    if(dt>0)this.drop=damp(this.drop,Math.min(need,.45*ls),45,dt);this.rx=wx;this.rz=wz;
    // a blade that has left the hand keeps its own place in the world
    if(this.fly){const F=this.fly,X0=F.p.x-wx,Z0=F.p.z-wz;pos[15].set((X0*cY-Z0*sY)/s,(F.p.y-wy)/s,(X0*sY+Z0*cY)/s);q[15].copy(tQ.setFromAxisAngle(tumA.set(0,1,0),-yaw)).multiply(F.q)}
    this.wx=wx;this.wy=wy;this.wz=wz;this.yaw=yaw;for(const c of this.ch)c.step(dt);this.upload()}
  // turn the whole body about its hips: a roll, or a fall onto the back
  tumble(a,tz,drop,side){const R=tumQ.setFromAxisAngle(side?tumA.set(0,0,1):tumA.set(1,tz*.5,tz).normalize(),a),C=tumC.copy(this.pos[0]);C.y+=drop?0:.08;C.z+=drop?0:.1;for(let i=0;i<NB;i++){const p=this.pos[i];p.sub(C).applyQuaternion(R).add(C);p.y-=drop;this.q[i].premultiply(R)}}
  arm(b,sd,t){const d=this.d,ps=this.ps,sj=this.pos[b].set(sd*d.shw,d.sh-.18,0).applyQuaternion(this.q[1]).add(this.pos[1]);
    // the shoulder goes with a long reach, and the elbow swings out when the hand is high
    tE.copy(t).sub(sj);const L=tE.length()||1,g=clamp((L/(d.ul+d.fl)-.72)*3)*.05*ps;sj.addScaledVector(tE,g/L);const up=smooth(.0,.32,(t.y-sj.y)/ps);tB.set(sd*lerp(.75,1,up),lerp(-.55,-.05,up),lerp(-.7,.1,up)).applyQuaternion(this.q[1]);tA.copy(t);this.two(b,sj,tA,d.ul,d.fl,tB,-1);this.q[b+2].copy(this.q[b+1])}
  two(b,A,Tg,l1,l2,pole,sg){const D=tC.copy(Tg).sub(A);let L=D.length();const mx=(l1+l2)*.997;if(L>mx){D.multiplyScalar(mx/L);L=mx}if(L<.05){D.set(0,-.05,0);L=.05}const u=X2.copy(D).divideScalar(L);const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));const p=Y2.copy(pole).addScaledVector(u,-pole.dot(u)).normalize();
    const kx=this.pos[b+1].copy(A).addScaledVector(u,a).addScaledVector(p,h);const e=this.pos[b+2].copy(A).add(D);const fr=Z2.copy(p).multiplyScalar(sg);basis(this.q[b],tE.copy(kx).sub(A).normalize(),fr);basis(this.q[b+1],tE.copy(e).sub(kx).normalize(),fr)}
  upload(){const u=this.own.uB.value,s=this.s,cy=Math.cos(this.yaw),sy=Math.sin(this.yaw);for(let i=0;i<NB;i++){const q=this.q[i],p=this.pos[i],b=this.bind[i],S=this.sc[i];const x=q.x,y=q.y,z=q.z,w=q.w;
      let a00=(1-2*(y*y+z*z))*S[0],a01=2*(x*y-z*w)*S[1],a02=2*(x*z+y*w)*S[2],a10=2*(x*y+z*w)*S[0],a11=(1-2*(x*x+z*z))*S[1],a12=2*(y*z-x*w)*S[2],a20=2*(x*z-y*w)*S[0],a21=2*(y*z+x*w)*S[1],a22=(1-2*(x*x+y*y))*S[2];
      const t0=p.x-(a00*b[0]+a01*b[1]+a02*b[2]),t1=p.y-(a10*b[0]+a11*b[1]+a12*b[2]),t2=p.z-(a20*b[0]+a21*b[1]+a22*b[2]);
      u[i*3].set((a00*cy+a20*sy)*s,(a01*cy+a21*sy)*s,(a02*cy+a22*sy)*s,(t0*cy+t2*sy)*s+this.wx);u[i*3+1].set(a10*s,a11*s,a12*s,t1*s+this.wy);u[i*3+2].set((-a00*sy+a20*cy)*s,(-a01*sy+a21*cy)*s,(-a02*sy+a22*cy)*s,(-t0*sy+t2*cy)*s+this.wz)}}
  // local point on bone (relative to the bone pivot) to world
  world(b,x,y,z,out){out.set(x,y,z).applyQuaternion(this.q[b]).add(this.pos[b]).multiplyScalar(this.s);const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),X0=out.x,Z0=out.z;out.x=X0*cy+Z0*sy+this.wx;out.y+=this.wy;out.z=-X0*sy+Z0*cy+this.wz;return out}
}
const tumQ=Q(),tumA=v(),tumC=v(),tQ=Q(),tEu=new T.Euler(),ID=Q(),X2=v(),Y2=v(),Z2=v(),tE=v();
G.Rig=Rig;
// ---- a loose chain of bones: hair, tails
const cA=v(),cB=v(),cD=v(),cF=v(),cQ=Q();
class Chain{constructor(rig,o){Object.assign(this,{k:.12,g:1,follow:.6,drag:.94,sway:.05,keep:1},o);this.r=rig;const n=this.n;this.p=Array.from({length:n+1},v);this.o=Array.from({length:n+1},v);this.T=Array.from({length:n+1},v);this.t=Math.random()*9;this.off=[0,1,2].map(i=>o.at[i]-rig.bind[o.b][i]);for(let i=0;i<n;i++)rig.bind[o.base+i]=[o.at[0],o.at[1]-i*this.seg,o.at[2]];rig.ch.push(this)}
  dir(i,o){const a=this.rest[Math.min(i,this.rest.length-1)],s=Math.sin(this.t*1.9-i*.75)*this.sway*(i+1);o.set(a[0]+s,a[1]+Math.sin(this.t*1.3-i*.6)*this.sway*.5*(i+1),a[2]).normalize();if(this.follow)o.applyQuaternion(cQ.copy(ID).slerp(this.r.q[this.b],this.follow));const r=this.r,cy=Math.cos(r.yaw),sy=Math.sin(r.yaw),x=o.x,z=o.z;o.x=x*cy+z*sy;o.z=-x*sy+z*cy;return o}
  step(dt){const r=this.r,n=this.n,p=this.p,o=this.o,L=this.seg*r.s;this.t+=dt;r.world(this.b,...this.off,cA);if(!this.ok||p[0].distanceTo(cA)>2.5*r.s){this.ok=1;p[0].copy(cA);o[0].copy(cA);for(let i=1;i<=n;i++){p[i].copy(p[i-1]).addScaledVector(this.dir(i-1,cD),L);o[i].copy(p[i])}}
    if(dt>0){const m=Math.min(3,Math.max(1,Math.round(dt/.012))),h=dt/m,dr=Math.pow(this.drag,h*60),kk=1-Math.pow(1-this.k,h*60);cB.copy(p[0]);const sy=Math.sin(r.yaw),cy=Math.cos(r.yaw);for(let q=1;q<=m;q++){p[0].lerpVectors(cB,cA,q/m);for(let i=1;i<=n;i++){const a=p[i],b=o[i],x=a.x,y=a.y,z=a.z;this.dir(i-1,cD);const kq=kk*(1-.5*(i-1)/n);a.x+=(x-b.x)*dr;a.y+=(y-b.y)*dr-9*this.g*h*h;a.z+=(z-b.z)*dr;cF.copy(p[i-1]).addScaledVector(cD,L);a.lerp(cF,kq);b.set(x,y,z);
        if(this.keep){const f=(a.x-r.wx)*sy+(a.z-r.wz)*cy,lm=(this.lim??-.13)*r.s;if(f>lm){a.x-=sy*(f-lm)*.7;a.z-=cy*(f-lm)*.7}}if(a.y<r.wy+(this.fl||.07))a.y=r.wy+(this.fl||.07);cF.copy(a).sub(p[i-1]);let l=cF.length()||1e-4;if(this.up!=null&&cF.y>this.up*l){const hz=Math.hypot(cF.x,cF.z)||1e-4,k=Math.sqrt(1-this.up*this.up)*l/hz;cF.x*=k;cF.z*=k;cF.y=this.up*l;b.y=lerp(b.y,y,.5)}a.copy(p[i-1]).addScaledVector(cF,L/l);
        // and never fold back sharply on itself
        if(i>1){cF.copy(p[i-1]).sub(p[i-2]).divideScalar(L);cD.copy(a).sub(p[i-1]).divideScalar(L);const c=cF.dot(cD),mn=this.bend||.72;if(c<mn){cD.addScaledVector(cF,-c).normalize().multiplyScalar(Math.sqrt(1-mn*mn)).addScaledVector(cF,mn);a.copy(p[i-1]).addScaledVector(cD,L)}}}}}
    else p[0].copy(cA);
    // a chain that is an arm can be made to reach: a bowed line from the shoulder, out over its own side, to the point it strikes
    const w=this.reach||0;if(w>.01){const g=this.goal,e=this.bow,q=clamp(w);for(let i=1;i<=n;i++){const u=i/n,v=1-u;cF.copy(p[0]).multiplyScalar(v*v).addScaledVector(e,2*u*v).addScaledVector(g,u*u);p[i].lerp(cF,q);o[i].copy(p[i])}}
    if(this.arm)for(let i=0;i<n;i++)r.sc[this.base+i]=[1,w>.01?clamp(p[i].distanceTo(p[i+1])/L,.7,1.9):1,1];
    const cy=Math.cos(r.yaw),sy=Math.sin(r.yaw);for(let i=0;i<=n;i++){const x=(p[i].x-r.wx)/r.s,y=(p[i].y-r.wy)/r.s,z=(p[i].z-r.wz)/r.s;this.T[i].set(x*cy-z*sy,y,x*sy+z*cy)}
    for(let i=0;i<n;i++){const b=this.base+i;r.pos[b].copy(this.T[i]);cD.copy(this.T[i+1]).sub(this.T[i]).normalize();{const h=Math.hypot(cD.x,cD.z),az=cD.z>.2?1:-1,q=-az*Math.max(.0,h);cF.set(cD.x*.0,-Math.abs(q),-cD.y);if(cF.lengthSq()<.01)cF.set(0,0,1)}if(this.soft&&this.qi>n){cQ.copy(r.q[b]);basis(r.q[b],cD,cF);r.q[b].slerpQuaternions(cQ,r.q[b].clone(),1-Math.pow(1-this.soft,Math.max(dt,0)*60))}else{basis(r.q[b],cD,cF);this.qi=(this.qi||0)+1}}}
}
G.Chain=Chain;
// ---- verlet cape
const HD=v();
class Cape{constructor(rig,{w=.62,h=1.15,c=RED,c2,cols=7,rows=9,flare=1.7,b=1,top=[0,.34,-.13],arc=.55,mat=7}={}){this.r=rig;this.C=cols;this.R=rows;this.w=w;this.h=h;this.fl=flare;this.b=b;this.top=top;this.arc=arc;const n=cols*rows;this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);this.init=false;const g=this.g=new T.BufferGeometry();this.pa=new T.BufferAttribute(this.p,3);this.pa.setUsage(T.DynamicDrawUsage);g.setAttribute('position',this.pa);this.na=new T.BufferAttribute(new Float32Array(n*4),4);g.setAttribute('aN',this.na);
    const col=new Uint8Array(n*4),l=new Uint8Array(n*4),A=hex(c),B2=hex(c2??c);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=(j*cols+i)*4,t=j/(rows-1);const e=(j===rows-1||i===0||i===cols-1)?.72:1;for(let q=0;q<3;q++)col[k+q]=lerp(A[q],B2[q],t)*255*e;col[k+3]=mat*16+4}g.setAttribute('aC',new T.BufferAttribute(col,4,true));g.setAttribute('aL',new T.BufferAttribute(l,4,true));const ix=[];for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=j*cols+i;ix.push(a,a+cols,a+1,a+1,a+cols,a+cols+1)}g.setIndex(ix);
    this.mesh=new T.Mesh(g,G.capeMat||(G.capeMat=G.rigCloth()));this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;const ik=new T.Mesh(g,G.capeInk||(G.capeInk=G.clothInk()));ik.frustumCulled=false;this.mesh.add(ik);this.t=Math.random()*9;this.V=v()}
  step(dt){const{C,R,p,o,r}=this,s=r.s;const V=this.V;this.t+=dt;const pin=i=>{const u=i/(C-1)-.5;r.world(this.b,this.top[0]+u*this.w,this.top[1]-Math.abs(u)*.07,this.top[2]+Math.abs(u)*Math.abs(u)*this.arc,V)};
    if(!this.init||hyp(p[0]-r.wx,p[2]-r.wz)>6*s){this.init=true;this.bx=r.wx;this.bz=r.wz;this.vx=this.vz=0;for(let j=0;j<R;j++)for(let i=0;i<C;i++){pin(i);const k=(j*C+i)*3,q=j/(R-1)*.16*s;p[k]=o[k]=V.x-Math.sin(r.yaw)*q;p[k+1]=o[k+1]=V.y-j/(R-1)*this.h*s;p[k+2]=o[k+2]=V.z-Math.cos(r.yaw)*q}}
    const n=Math.min(3,Math.max(1,Math.round(dt/.012))),h=dt/n,dr=Math.pow(.965,h*60),wx=Math.sin(this.t*1.3)*1.2,wz=Math.cos(this.t*.9)*1.1;const vL=this.h*s/(R-1);const bvx=clamp((r.wx-(this.bx??r.wx))/Math.max(dt,.004),-14,14),bvz=clamp((r.wz-(this.bz??r.wz))/Math.max(dt,.004),-14,14);this.bx=r.wx;this.bz=r.wz;const kv=1-Math.exp(-dt*9);if(hyp(bvx,bvz)<hyp(this.vx||0,this.vz||0)*.6)for(let q=C*3;q<o.length;q++)o[q]=lerp(o[q],p[q],.3);this.vx=(this.vx||0)+(bvx-(this.vx||0))*kv;this.vz=(this.vz||0)+(bvz-(this.vz||0))*kv;const bsp=Math.min(1,hyp(this.vx,this.vz)/5),ax=-this.vx*1.5,az=-this.vz*1.5,fl=1+bsp*3.4;
    for(let it=0;it<n;it++){for(let j=1;j<R;j++)for(let i=0;i<C;i++){const k=(j*C+i)*3;const x=p[k],y=p[k+1],z=p[k+2];const w=Math.sin(this.t*4+i*.8+j*.6)*1.4;p[k]+=(x-o[k])*dr+(wx+w*.5*fl+ax)*h*h;p[k+1]+=(y-o[k+1])*dr-(13-bsp*2.5+(y>p[i*3+1]?24:0))*h*h+w*bsp*1.6*h*h;p[k+2]+=(z-o[k+2])*dr+(wz+w*fl+az)*h*h;o[k]=x;o[k+1]=y;o[k+2]=z}
      for(let i=0;i<C;i++){pin(i);const k=i*3;p[k]=V.x;p[k+1]=V.y;p[k+2]=V.z}
      if(this.hat)r.world(2,0,.12,0,HD);r.world(0,0,0,0,V);const bx=V.x,bz=V.z,rad=.23*s,cx=Math.cos(r.yaw),sx=Math.sin(r.yaw);
      for(let q=0;q<3;q++){for(let j=1;j<R;j++)for(let i=0;i<C;i++){this.con((j*C+i)*3,((j-1)*C+i)*3,vL,j===1);if(i)this.con((j*C+i)*3,(j*C+i-1)*3,this.w*s/(C-1)*lerp(1,this.fl,j/(R-1)),false)}
        for(let j=1;j<R;j++)for(let i=0;i<C;i++){const k=(j*C+i)*3;let dx=p[k]-bx,dz=p[k+2]-bz;if(j<4&&this.hat){const hx=p[k]-HD.x,hz=p[k+2]-HD.z,hy=p[k+1]-HD.y,hl=hyp(hx,hz);if(hy>-.12*s&&hl<this.hat*s){p[k+1]=HD.y-.12*s;o[k+1]=p[k+1]}}const fd=dx*sx+dz*cx;const lim=-(.13+(.13+.2*bsp)*Math.min(1,j/R*1.5))*s;if(fd>lim){const a=sx*(fd-lim)*.85,b=cx*(fd-lim)*.85;p[k]-=a;p[k+2]-=b;o[k]-=a*.9;o[k+2]-=b*.9}if(p[k+1]<r.wy+.05)p[k+1]=r.wy+.05}}
      // no row may drift further from the one above than the cloth allows, whatever the speed
      for(let j=1;j<R;j++)for(let i=0;i<C;i++){const a=(j*C+i)*3,b=((j-1)*C+i)*3,dx=p[a]-p[b],dy=p[a+1]-p[b+1],dz=p[a+2]-p[b+2],l=hyp(dx,dy,dz),m=vL*1.12;if(l>m){const q=m/l;p[a]=p[b]+dx*q;p[a+1]=p[b+1]+dy*q;p[a+2]=p[b+2]+dz*q}}
      // and no sharp folds: each length may turn only so far from the one above it
      const lim=this.b===2?.3:.42,cl=Math.cos(lim),sl=Math.sin(lim);for(let i=0;i<C;i++){let px=-Math.sin(r.yaw)*.25,py=-.97,pz=-Math.cos(r.yaw)*.25;for(let j=1;j<R;j++){const a=(j*C+i)*3,b=((j-1)*C+i)*3;let dx=p[a]-p[b],dy=p[a+1]-p[b+1],dz=p[a+2]-p[b+2];const l=hyp(dx,dy,dz)||1e-4;dx/=l;dy/=l;dz/=l;const c=dx*px+dy*py+dz*pz;if(j>1||c<.2){const cc=j>1?cl:.2,ss=j>1?sl:.98;if(c<cc){let ex=dx-px*c,ey=dy-py*c,ez=dz-pz*c;const e=hyp(ex,ey,ez)||1e-4;dx=px*cc+ex/e*ss;dy=py*cc+ey/e*ss;dz=pz*cc+ez/e*ss}}
        const L=clamp(l,vL*.92,vL*1.1),X=p[b]+dx*L,Y=p[b+1]+dy*L,Z=p[b+2]+dz*L;o[a]+=(X-p[a])*.96;o[a+1]+=(Y-p[a+1])*.96;o[a+2]+=(Z-p[a+2])*.96;p[a]=X;p[a+1]=Y;p[a+2]=Z;px=dx*.86;py=dy*.86-.14;pz=dz*.86;const n2=hyp(px,py,pz)||1;px/=n2;py/=n2;pz/=n2}}}
    const N=this.na.array;for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=(j*C+Math.min(C-1,i+1))*3,b=(j*C+Math.max(0,i-1))*3,c=(Math.min(R-1,j+1)*C+i)*3,d=(Math.max(0,j-1)*C+i)*3;const ux=p[a]-p[b],uy=p[a+1]-p[b+1],uz=p[a+2]-p[b+2],vx=p[c]-p[d],vy=p[c+1]-p[d+1],vz=p[c+2]-p[d+2];let nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux;const l=hyp(nx,ny,nz)||1,k=(j*C+i)*4;N[k]=nx/l;N[k+1]=ny/l;N[k+2]=nz/l;N[k+3]=.85}
    this.pa.needsUpdate=this.na.needsUpdate=true}
  con(a,b,L,pin){const p=this.p,dx=p[a]-p[b],dy=p[a+1]-p[b+1],dz=p[a+2]-p[b+2],l=hyp(dx,dy,dz)||1e-5,k=(l-L)/l;if(pin){p[a]-=dx*k;p[a+1]-=dy*k;p[a+2]-=dz*k}else{const h=k*.5;p[a]-=dx*h;p[a+1]-=dy*h;p[a+2]-=dz*h;p[b]+=dx*h;p[b+1]+=dy*h;p[b+2]+=dz*h}}
}
const RED=0xb3271f;G.Cape=Cape;
}
