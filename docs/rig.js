// Characters: flat-bone rig solved with IK, procedural poses, verlet cloth, weapon trails
'use strict';
{
const T=THREE,Q=()=>new T.Quaternion(),E=new T.Euler();
const B=G.B={hip:0,ch:1,hd:2,uL:3,fL:4,hL:5,uR:6,fR:7,hR:8,tL:9,sL:10,oL:11,tR:12,sR:13,oR:14,w:15,x1:16,x2:17};const NB=G.NB=44;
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
  hang(c,fn){return this.p((x,y)=>{/* above its root the hair lies on the skull and goes with it */const[bu,bd]=c.blend||[.115,.055];if(c.root&&y>c.at[1]-bd)return[c.b,c.base,smooth(c.at[1]+bu,c.at[1]-bd,y)];const t=clamp((c.at[1]-y)/c.seg-.5,0,c.n-1),i=Math.min(c.n-2,Math.floor(t));return[c.base+i,c.base+i+1,t-i]},fn)}
  chain(o){this.ch=this.ch||[];const base=18+this.ch.reduce((a,c)=>a+c.n,0),c={...o,base,seg:o.len/o.n};this.ch.push(c);return c}
  mesh(){const g=this.k.single.geo();const n=this.bp.length,ab=new Float32Array(n*4);for(let i=0;i<n;i++){ab[i*4]=this.b[i*3];ab[i*4+1]=this.b[i*3+1];ab[i*4+2]=this.b[i*3+2];ab[i*4+3]=this.bp[i]}g.setAttribute('aB',new T.BufferAttribute(ab,4));G.smoothN(g);coarse(g,this.face);const m=G.skinMat(NB,this.wear);const me=new T.Mesh(g,m.m);const h=new T.Mesh(g,m.h);h.frustumCulled=false;h.castShadow=false;me.add(h);me.customDepthMaterial=m.d;
    const hip=this.d.hip,u=g.userData,exposed=v=>Math.fround(v)>=1.5,open=()=>m.own.uBk.value.some(exposed);
    const far=()=>g.setDrawRange(u.full,open()?u.lod:u.outer),near=()=>g.setDrawRange(0,u.full);
    let level=0,ink=0,broken=false;
    const pick=k=>{const q=u.levels[k-1];if(q)g.setDrawRange(broken?q.broken:q.start,broken?q.all:q.count);else near()};
    me.onBeforeShadow=far;me.onAfterShadow=near;
    me.onBeforeRender=()=>{if(G.inMirror)return far();if(!me.userData.fig)return near();
      // Project one bind-pose unit at the pelvis, with a dead band at each boundary.
      const b=m.own.uB.value,h=hip,e=G.cam.matrixWorldInverse.elements;
      const z=-((b[0].w+b[0].y*h)*e[2]+(b[1].w+b[1].y*h)*e[6]+(b[2].w+b[2].y*h)*e[10]+e[14]);
      const scale=Math.hypot(b[0].x,b[0].y,b[0].z),px=G.r.domElement.height*G.cam.projectionMatrix.elements[5]*.5*scale/Math.max(z,.01);
      level=px>(level===0?615:670)?0:px<(level===2?310:275)?2:1;
      ink=px>(ink===0?795:860)?0:px<(ink===2?485:425)?2:1;
      broken=open();pick(level)};
    h.onBeforeRender=()=>{if(G.inMirror)g.setDrawRange(0,0);else pick(ink)};
    // Keep the empty ink draws out of the mirror's render list.
    me.addEventListener('added',()=>G.noMirror&&G.noMirror.push(h));
    me.addEventListener('removed',()=>{const i=G.noMirror?.indexOf(h);if(i>=0)G.noMirror.splice(i,1)});
    me.castShadow=me.receiveShadow=true;me.frustumCulled=false;me.userData=m.own;return me}}
G.Skin=Skin;
// a second, coarse set of triangles over the same points, kept behind the first: points of one small cell, bone, tile and side fall together
const gripBone=bone=>bone===B.hL||bone===B.hR||bone===B.w||bone===B.x2;
const coarse=(g,face,cell=.03)=>{const A=g.attributes,p=A.position.array,n=A.aN.array,b=A.aB.array,l=A.aL.array,L=l instanceof Uint16Array?257:1,N=p.length/3,keys=new Float64Array(N),tab=new Uint32Array(2**Math.ceil(Math.log2(2*N||1))),mask=tab.length-1,to=new Uint32Array(N),q=v=>clamp(Math.round(v)+256,0,511);
 // Use half cells at the front of the head so bangs stay clear of the face.
 const step=i=>face&&b[i*4]===B.hd&&p[i*3+2]>=cell*1.5?cell*.5:cell;
 for(let i=0;i<N;i++){if(face&&gripBone(b[i*4])){to[i]=i;continue}
  const s=step(i);let k=q(p[i*3]/s)*512+q(p[i*3+1]/s);k=k*512+q(p[i*3+2]/s);k=k*2+(n[i*4+2]>0?1:0);k=k*32+(Math.round(l[i*4+2]/L)&31);k=k*2+(l[i*4]>127.5*L?1:0);k=k*64+(b[i*4]&63);k=k*3+Math.round(clamp(b[i*4+2])*2);k=k*64+(b[i*4+3]+32&63);k=k*16+(A.aC.array[i*4+3]>>4);
  let h=(Math.imul(k,0x9e3779b1)^Math.imul(Math.floor(k/65536),0x85ebca6b)^k/4294967296)&mask;
  // Keep the other bone and the V seam separate without exceeding 53 bits.
  while(tab[h]){const j=tab[h]-1;if(keys[j]===k&&b[j*4+1]===b[i*4+1]&&(l[j*4+1]>127.5*L)===(l[i*4+1]>127.5*L))break;h=(h+1)&mask}
  if(!tab[h]){tab[h]=i+1;keys[i]=k}to[i]=tab[h]-1}
 // Reuse the hash keys to pick the vertex nearest each cell center.
 const best=new Uint32Array(keys.buffer,0,N),cost=new Float32Array(keys.buffer,N*4,N);
 for(let i=0;i<N;i++){const r=to[i],j=i*3,s=step(i),x=p[j]/s,y=p[j+1]/s,z=p[j+2]/s;
  const d=(x-Math.round(x))**2+(y-Math.round(y))**2+(z-Math.round(z))**2;
  if(i===r||d<cost[r]){cost[r]=d;best[r]=i}}
 for(let i=0;i<N;i++)to[i]=best[to[i]];
 // Write hidden core triangles from the other end, then restore their order.
 const ix=g.index.array,out=new ix.constructor(ix.length);let count=0,end=ix.length;
 for(let i=0;i<ix.length;i+=3){const a=to[ix[i]],c=to[ix[i+1]],d=to[ix[i+2]];if(a===c||c===d||a===d)continue;
   if(b[a*4+3]<-.5&&b[c*4+3]<-.5&&b[d*4+3]<-.5){out[--end]=d;out[--end]=c;out[--end]=a}
   else{out[count++]=a;out[count++]=c;out[count++]=d}}
 const u=g.userData;u.full=ix.length;u.outer=count;u.lod=count+ix.length-end;
 const all=detail(g,ix,out.subarray(0,count),out.subarray(end),face);g.setIndex(new T.BufferAttribute(all,1));g.setDrawRange(0,ix.length)};
// Collapse only interior edges of regular quad strips. Leave borders and irregular fans alone.
function detail(g,ix,far,inner,face){const start=ix.length+far.length+inner.length;
  const A=g.attributes,p=A.position.array,n=A.aN.array,s=A.aS.array,b=A.aB.array,c=A.aC.array,l=A.aL.array,N=p.length/3,uv=l.BYTES_PER_ELEMENT===2?1:0;
  const step=new Int32Array(N),corners=new Uint8Array(N),wrap=new Uint8Array(N),bend=new Float32Array(N),dx=new Float32Array(N),dy=new Float32Array(N);
  // A shared transform keeps the patch intact even when a joint folds back.
  // A clipped ink vertex changes the projection of the entire triangle.
  const edge=uv?32767:127,off=.998*(uv?65535:255);
  const same=(i,j)=>b[i]===b[j]&&b[i+1]===b[j+1]&&b[i+2]===b[j+2]&&b[i+3]===b[j+3]&&l[i+2]===l[j+2]&&(l[i+3]>off)===(l[j+3]>off)&&c[i+3]===c[j+3]&&Math.abs(l[i]-l[j])<=edge&&Math.abs(l[i+1]-l[j+1])<=edge;
  const corner=(i,d,k)=>{if(step[i]&&step[i]!==d||corners[i]&k)corners[i]=16;else{step[i]=d;corners[i]|=k}};
  for(let j=0;j<ix.length;){const sw=ix[j]===ix[j+3]?0:1,a=ix[j+sw],f=ix[j+1-sw],h=ix[j+2],rev=f===ix[j+5],r=rev?h:f,t=rev?ix[j+4-sw]:ix[j+5],w=rev?f:h,d=t-a;
    if(a===ix[j+3+sw]&&(rev||h===ix[j+4-sw])&&d>1&&w===r+d&&(r===a+1||r===a+1-d)){
      if(r<a)wrap[a]=wrap[r]=wrap[t]=wrap[w]=1;
      if(!same(a*4,r*4)||!same(a*4,t*4)||!same(r*4,w*4)||!same(t*4,w*4))corners[a]=corners[r]=corners[t]=corners[w]=16;
      // A skew quad can move the drawing even on a straight edge.
      let err=0;for(let k=0;k<3;k++){const v=p[3*a+k]+p[3*w+k]-p[3*r+k]-p[3*t+k];err+=v*v}
      if(err>bend[a])bend[a]=err;if(err>bend[r])bend[r]=err;if(err>bend[t])bend[t]=err;if(err>bend[w])bend[w]=err;
      corner(a,d,1);corner(r,d,2);corner(t,d,4);corner(w,d,8);j+=6
    }else{corners[a]=corners[f]=corners[h]=16;j+=3}}
  const mid=(i,d)=>{
    const j=i*4,k=d*4,u=j-k,v=j+k,a=i*3,t=d*3;
    if(Math.abs(l[u]+l[v]-2*l[j])>4*uv||Math.abs(l[u+1]+l[v+1]-2*l[j+1])>4*uv||Math.abs(l[u+3]+l[v+3]-2*l[j+3])>128*uv)return 1;
    let e=0,ns=0,hs=0,span=0;
    for(let q=0;q<3;q++){
      if(Math.abs(c[u+q]+c[v+q]-2*c[j+q])>6)return 1;
      const x=p[a+q-t]+p[a+q+t]-2*p[a+q],y=n[u+q]+n[v+q]-2*n[j+q],z=s[a+q-t]+s[a+q+t]-2*s[a+q];e+=x*x;ns+=y*y;hs+=z*z;const r=p[a+q-t]-p[a+q+t];span+=r*r}
    if(Math.abs(n[u+3]+n[v+3]-2*n[j+3])>6||ns>900||hs>.09)return 1;
    return Math.max(1e-15,e*.25,ns*2e-9,hs*2e-5,bend[i]*.04,span*.000055)*(c[j+3]>>4===6?2:1)};
  // side() bends the head after reduction, including hair and ornaments.
  for(let i=0;i<N;i++)if(corners[i]===15){
    const k=i*4,m=c[k+3]>>4,d=step[i];if(m===10||m===11||m===14||face&&b[k]===B.hd||gripBone(b[k])||b[k+2]>0&&gripBone(b[k+1]))continue;
    if(!wrap[i])dx[i]=mid(i,1);
    dy[i]=mid(i,d)}
  // Check the surviving triangles against both their original winding and UV orientation.
  const head=new Uint32Array(N),next=new Uint32Array(ix.length);
  for(let j=0;j<ix.length;j++){const i=ix[j];if(dx[i]||dy[i]){next[j]=head[i];head[i]=j+1}}
  const uvArea=(a,b,c)=>(l[b*4]-l[a*4])*(l[c*4+1]-l[a*4+1])-(l[b*4+1]-l[a*4+1])*(l[c*4]-l[a*4]);
  const normal=(a,b,c,v)=>{a*=3;b*=3;c*=3;
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],r=p[c]-p[a],s=p[c+1]-p[a+1],t=p[c+2]-p[a+2];
    v.set(y*t-z*s,z*r-x*t,x*s-y*r)};
  const n0=V3(),n1=V3();
  const safe=(i,to)=>{for(let h=head[i];h;h=next[h-1]){
    const j=h-1-(h-1)%3,a=ix[j],b=ix[j+1],c=ix[j+2],r=to[a],s=to[b],t=to[c];
    if(r===s||r===t||s===t)continue;
    if(Math.sign(uvArea(a,b,c))!==Math.sign(uvArea(r,s,t)))return false;
    normal(a,b,c,n0);normal(r,s,t,n1);const d=n0.dot(n1);
    if(d<=0||d*d<.94*n0.lengthSq()*n1.lengthSq())return false}
    return true};
  const make=limit=>{const e=limit*limit,to=new Int32Array(N),locked=new Uint8Array(N);
    for(let i=0;i<N;i++)to[i]=i;
    for(let i=0;i<N;i++){
      if(locked[i]||corners[i]!==15)continue;
      const d=step[i],h=dx[i],v=dy[i],x=h>0&&h<=e&&to[i-1]===i-1,y=v>0&&v<=e&&to[i-d]===i-d;
      if(!x&&!y)continue;
      const k=x&&(!y||h<=v)?1:d;to[i]=i-k;
      if(safe(i,to))locked[i+k]=1;else to[i]=i}
    return to};
  // Share identical faces. The cores sit on the two outer ends of the ranges.
  const fine=make(.0006),rough=make(.001),sizes=new Uint32Array(5),groups=new Uint8Array(ix.length/3);
  for(let i=0;i<ix.length;i+=3){const a=ix[i],v=ix[i+1],w=ix[i+2],core=b[a*4+3]<-.5&&b[v*4+3]<-.5&&b[w*4+3]<-.5;
    const x=fine[a],y=fine[v],z=fine[w],r=rough[a],t=rough[v],u=rough[w],one=x!==y&&x!==z&&y!==z,two=r!==t&&r!==u&&t!==u;
    let g=0;if(!core&&one&&x===r&&y===t&&z===u){g=4;sizes[2]+=3}
    else{if(one){g=core?1:2;sizes[core?0:1]+=3}if(two){g|=core?16:8;sizes[core?4:3]+=3}}
    groups[i/3]=g}
  const at=[start];for(let i=0;i<5;i++)at.push(at[i]+sizes[i]);
  const levels=[{start:at[1],count:at[3]-at[1],broken:at[0],all:at[3]-at[0]},{start:at[2],count:at[4]-at[2],broken:at[2],all:at[5]-at[2]}];
  const all=new ix.constructor(at[5]);all.set(ix);all.set(far,ix.length);
  for(let i=0,j=start;i<inner.length;i+=3){j-=3;all[j]=inner[i];all[j+1]=inner[i+1];all[j+2]=inner[i+2]}
  for(let i=0;i<ix.length;i+=3){const g=groups[i/3];
    if(g&7){const k=g&1?0:g&2?1:2;let j=at[k];all[j++]=fine[ix[i]];all[j++]=fine[ix[i+1]];all[j++]=fine[ix[i+2]];at[k]=j}
    if(g&24){const k=g&8?3:4;let j=at[k];all[j++]=rough[ix[i]];all[j++]=rough[ix[i+1]];all[j++]=rough[ix[i+2]];at[k]=j}}
  g.userData.levels=levels;return all
}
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
    if(d.dual)this.bind[17]=[0,0,0];for(let i=18;i<NB;i++)this.bind[i]=[0,0,0];this.ch=[];this.sc=Array.from({length:NB},()=>[1,1,1]);this.feet=[{x:0,y:0,z:0,t:1,sx:0,sy:0,sz:0,ex:0,ey:0,ez:0,on:0},{x:0,y:0,z:0,t:1,sx:0,sy:0,sz:0,ex:0,ey:0,ez:0,on:0}];this.ph=0;this.cur=JSON.parse(JSON.stringify(G.POSE0));this.tipW=v();this.midW=v();this.reach=2;this.step=null;this.gait=0;this.breath=Math.random()*9;this.ldq=Q();this.hl=v();this.gf=[null,null];this.tw=[0,0];this.eye=null;this.gk=1;this.gs=-.3;this.gw=[v(),v()];this.fist=0;/* 1 right, 2 left: hands that close round what they hold */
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
      eul(q[2],c.hd[0]-c.c[0]*.28-(this.up||0),c.hd[1],c.hd[2]);q[2].premultiply(tQ.copy(q[1]).slerp(ID,.74));if(this.small){/* a head this big hardly tips over, or it covers its own hair */smU.set(0,1,0).applyQuaternion(q[2]);smV.copy(smU).lerp(smY,.92).normalize();q[2].premultiply(tQ.setFromUnitVectors(smU,smV))}pos[2].set(0,d.nk-.06,.0).applyQuaternion(q[1]).add(pos[1])}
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
      if(this.fist&1)this.grasp(6,-1,wp,q[15],1,dt);else this.arm(6,-1,wp);
      const gr=tD.set(0,this.grip2??-.42,0).applyQuaternion(q[15]).add(wp);if(c.lhw>.01&&c.lh){tA.set((c.lh[0]*cy+c.lh[2]*sy)*ps,c.lh[1]*ps+d.sh-.18,(-c.lh[0]*sy+c.lh[2]*cy)*ps).add(pos[1]);if(this.noGrip)gr.copy(tA);else gr.lerp(tA,c.lhw)}else if(this.shArm){gr.set(d.shw+.07,d.sh-.5,.25).applyQuaternion(q[1]).add(pos[1])}else if(this.noGrip){const sw=Math.sin(this.ph*TAU)*.28*G0*run;gr.set(d.shw+.1,d.sh-.18-(d.ul+d.fl)*.86,.1+sw).applyQuaternion(q[1]).add(pos[1])}
      const lk=this.noGrip||this.shArm?0:c.lhw>.01&&c.lh?smooth(.55,.05,c.lhw):1;if(!(this.fist&2))this.arm(3,1,gr);if(c.ld){tB.set(c.ld[0]*cy+c.ld[2]*sy,c.ld[1],-c.ld[0]*sy+c.ld[2]*cy).normalize();Y.copy(tB);Z.set(0,0,1).addScaledVector(Y,-Y.z);if(Z.lengthSq()<.02)Z.set(0,1,0).addScaledVector(Y,-Y.y);Z.normalize();X.crossVectors(Y,Z);m4.makeBasis(X,Y,Z);this.ldq.setFromRotationMatrix(m4)}if(this.fist&2){/* too far for her arm: the lower hand slides up the hilt */if(lk>.9&&!c.ld){const sj=gC.set(d.shw,d.sh-.18,0).applyQuaternion(q[1]).add(pos[1]),R=(d.ul+d.fl)*1.0,g2=this.grip2??-.42;let g=g2;for(let i=0;i<12&&g<-.11;i++){gr.set(0,g,0).applyQuaternion(q[15]).add(wp);if(gr.distanceTo(sj)<=R)break;g=Math.min(-.105,g+(-.105-g2)/11)}this.gs=dt>0?this.gs+clamp(g-this.gs,-dt*3,dt*5):this.gs;if(this.gs<g2)this.gs=g2;gr.set(0,this.gs,0).applyQuaternion(q[15]).add(wp)}/* a free hand does not pass before the face either: it goes round, outwards and down */if(this.eye&&this.gk<1){const O=vO.set(0,.06,.09).applyQuaternion(q[2]).add(pos[2]),D=vD.copy(O).sub(this.eye),L=D.length();D.divideScalar(L);const w=vW.copy(gr).sub(this.eye),e=w.dot(D),R=.155*(1-this.gk)*smooth(L+.02,L-.06,e);w.addScaledVector(D,-e);const m=w.length();if(m<R){w.x+=.05;w.y-=.03;w.addScaledVector(D,-w.dot(D)).normalize();gr.addScaledVector(w,R-m)}}this.hl.copy(gr);this.grasp(3,1,gr,c.ld?this.ldq:q[15],c.ld?1:lk,dt)}}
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
    else{pos[16].set(0,.2,0).applyQuaternion(q[1]).add(pos[1]);q[16].copy(q[1]);if(c.ld){pos[17].copy(this.fist&2?this.hl:pos[5]);q[17].copy(this.ldq)}else{pos[17].copy(pos[16]);q[17].copy(q[1])}if(this.extra)this.extra(this,dt)}
    if(o.tum!=null){this.tumble(o.tum,o.tz||0,0);let lo=9;for(let i=0;i<GR.length;i++){const y=pos[GR[i]].y-GRr[i];if(y<lo)lo=y}const k=o.gr??1;for(let i=0;i<NB;i++)pos[i].y-=lo*k}else if(o.tilt){const R=tumQ.setFromEuler(tEu.set(o.tilt[0],0,o.tilt[1])),y=.25*d.hip;for(let i=0;i<NB;i++){const p=pos[i];p.y-=y;p.applyQuaternion(R);p.y+=y;q[i].premultiply(R)}if(this.small){smU.set(0,1,0).applyQuaternion(q[2]);smV.copy(smU).lerp(smY,.85).normalize();q[2].premultiply(tQ.setFromUnitVectors(smU,smV))}}else if(o.roll){const k=Math.abs(o.roll);this.tumble(1.42*o.roll,0,(pos[0].y-.15)*k,1)}else if(o.lie>0)this.tumble(-1.46*o.lie,.08,(pos[0].y-.17)*o.lie);
    if(dt>0)this.drop=damp(this.drop,Math.min(need,.45*ls),45,dt);this.rx=wx;this.rz=wz;
    // a blade that has left the hand keeps its own place in the world
    if(this.fly){const F=this.fly,X0=F.p.x-wx,Z0=F.p.z-wz;pos[15].set((X0*cY-Z0*sY)/s,(F.p.y-wy)/s,(X0*sY+Z0*cY)/s);q[15].copy(tQ.setFromAxisAngle(tumA.set(0,1,0),-yaw)).multiply(F.q)}
    this.wx=wx;this.wy=wy;this.wz=wz;this.yaw=yaw;for(const c of this.ch)c.step(dt);this.locks(dt);this.upload()}
  // two springs tied to the back of the head, a quick and a slow one: the single locks follow somewhere between them (hair() in toon.js)
  locks(dt){const L=this.own.uLag;if(!L)return;const s=this.s*clamp(this.d.hip*1.1,.42,1)/* the small one has short hair */,W=this.world(2,0,-.30,-.14,cA),q=this.lk||(this.lk={t:Math.random()*20,a:[W.x,W.y,W.z,0,0,0],b:[W.x,W.y,W.z,0,0,0]}),g=[W.x,W.y,W.z];q.t+=dt;
    if(hyp(q.b[0]-g[0],q.b[1]-g[1],q.b[2]-g[2])>1.6*s)for(const e of[q.a,q.b])for(let i=0;i<3;i++){e[i]=g[i];e[i+3]=0}
    if(dt>0){const m=Math.max(1,Math.ceil(dt/.009)),h=dt/m;[[q.a,13,.42],[q.b,7.5,.34]].forEach(([e,w,z])=>{for(let k=0;k<m;k++)for(let i=0;i<3;i++){e[i+3]+=((g[i]-e[i])*w*w-2*z*w*e[i+3])*h;e[i]+=e[i+3]*h}})}
    const sy=Math.sin(this.yaw),cy=Math.cos(this.yaw);let far=0;[q.a,q.b].forEach((e,k)=>{let x=e[0]-g[0],y=(e[1]-g[1])*.5,z=e[2]-g[2];const f=x*sy+z*cy,mx=.006*s;if(f>0){const d=f-mx*(1-Math.exp(-f/mx));x-=sy*d;z-=cy*d}/* never forward into the back */const l=hyp(x,y,z)||1e-5,M=.17*s,r=M*(1-Math.exp(-l/M))/l;far=l/s;L.value[k].set(x*r,y*r,z*r,k?Math.min(1,l*r/M):s)});this.own.uAir.value.set(cy,0,-sy,q.t)}
  // turn the whole body about its hips: a roll, or a fall onto the back
  tumble(a,tz,drop,side){const R=tumQ.setFromAxisAngle(side?tumA.set(0,0,1):tumA.set(1,tz*.5,tz).normalize(),a),C=tumC.copy(this.pos[0]);C.y+=drop?0:.08;C.z+=drop?0:.1;for(let i=0;i<NB;i++){const p=this.pos[i];p.sub(C).applyQuaternion(R).add(C);p.y-=drop;this.q[i].premultiply(R)}}
  // a closed hand: the hilt lies along `ax` through the fist at `t`, the wrist sits behind it and bends, and the forearm follows
  // it turns round the hilt no faster than a wrist can: where the forearm runs along the blade there is no best side, and it stays on the one it had
  grasp(b,sd,t,W,k,dt){gA.set(0,1,0).applyQuaternion(W);gX.set(1,0,0).applyQuaternion(W);gZ.set(0,0,1).applyQuaternion(W);gT.copy(t);const i=b===6?0:1;if(i&&dt!==0){const e=(dt||.016)*7;k=this.gk=clamp(k,this.gk-e,this.gk+e)}let f=this.gf[i];const f0=f;
    for(let n=0;n<4;n++){if(n)gW.set(-sd*.031,-.078,0).applyQuaternion(gQ).multiplyScalar(-k).add(gT);else gW.copy(f0==null?gT:tE.copy(this.gw[i]).applyQuaternion(W).multiplyScalar(k).add(gT));this.arm(b,sd,gW,this.tw[i]);if(n===3){if(this.eye)this.clear(i,b,dt);break}gF.set(0,-1,0).applyQuaternion(this.q[b+1]);const c=gF.dot(gA),x=gF.dot(gX),z=gF.dot(gZ),m=Math.hypot(x,z);
      if(f0==null)f=Math.atan2(x,z);else{let d=Math.atan2(x,z)-f0;d-=TAU*Math.round(d/TAU);const L=Math.min(dt||0,.05)*(14*smooth(.10,.35,m)+44*smooth(.35,.75,m));f=f0+clamp(d,-L,L)}
      const a=Math.min(Math.asin(Math.min(1,Math.abs(c))),.42)*Math.sign(c),ca=Math.cos(a),sa=Math.sin(a),X=Math.sin(f)*ca,Zc=Math.cos(f)*ca;
      gY.set(0,0,0).addScaledVector(gX,-X).addScaledVector(gZ,-Zc).addScaledVector(gA,-sa).normalize();gB.copy(gA).addScaledVector(gY,-gA.dot(gY)).normalize();gC.crossVectors(gY,gB);m4.makeBasis(gC,gY,gB);gQ.setFromRotationMatrix(m4)}
    this.gf[i]=f;this.gw[i].set(sd*.031,.078,0).applyQuaternion(gQ).applyQuaternion(gR.copy(W).invert());this.q[b+2].slerp(gQ,k)}
  // from where the fight is seen no elbow may stand before the face: turned about the line from shoulder to wrist, it drops or swings out until the view is free
  clear(i,b,dt){const A=this.pos[b],E=this.pos[b+1],W=this.pos[b+2],s0=this.tw[i],O=vO.set(0,.06,.09).applyQuaternion(this.q[2]).add(this.pos[2]),D=vD.copy(O).sub(this.eye),L=D.length();D.divideScalar(L);const u=vU.copy(W).sub(A).normalize(),C=vC.copy(u).multiplyScalar(vP.copy(E).sub(A).dot(u)).add(A),p=vP.copy(E).sub(C),r=vR.crossVectors(u,p);
    const R=this.armR||.135,cost=th=>{vE.copy(C).addScaledVector(p,Math.cos(th-s0)).addScaledVector(r,Math.sin(th-s0));let h=0;for(let j=0;j<2;j++)for(let n=j?0:3;n<=9;n++){vW.copy(j?vE:A).lerp(j?W:vE,n/9).sub(this.eye);const d=vW.dot(D);if(d<L-.02&&d>0)h+=7*Math.max(0,(j&&n>1?R:.135)-vW.addScaledVector(D,-d).length())}/* nor into the chest */const X=vW.copy(vE).sub(this.pos[1]);return h+Math.abs(th)*.10+(Math.abs(X.x)<.12&&Math.abs(X.z)<.1&&X.y<.36?.5:0)};
    // she keeps the side she chose until another one is clearly better: two answers about as good must not make the elbow jump to and fro
    const g=this.tg||(this.tg=[0,0]),now=cost(g[i]);let best=1e9,to=0;for(let k=-12;k<=12;k++){const c=cost(k*.2);if(c<best){best=c;to=k*.2}}
    if(best<now-(W.y<this.pos[2].y-.02?.02:.3*(1+now)))g[i]=to; /* once the hand is down again the elbow comes home */
    if(dt!==0){const e=clamp((g[i]-s0)*14,-8.5,8.5)*(dt||.016);this.tw[i]=s0+e}}
  arm(b,sd,t,tw=0){const d=this.d,ps=this.ps,sj=this.pos[b].set(sd*d.shw,d.sh-.18,0).applyQuaternion(this.q[1]).add(this.pos[1]);
    // the shoulder goes with a long reach, and the elbow swings out when the hand is high
    tE.copy(t).sub(sj);const L=tE.length()||1,g=clamp((L/(d.ul+d.fl)-.72)*3)*.05*ps;sj.addScaledVector(tE,g/L);const up=smooth(.0,.32,(t.y-sj.y)/ps);tB.set(sd*lerp(.75,1,up),lerp(-.55,-.05,up),lerp(-.7,.1,up)).applyQuaternion(this.q[1]);tA.copy(t);this.two(b,sj,tA,d.ul,d.fl,tB,-1,tw);this.q[b+2].copy(this.q[b+1])}
  two(b,A,Tg,l1,l2,pole,sg,tw=0){const D=tC.copy(Tg).sub(A);let L=D.length();const mx=(l1+l2)*.997;if(L>mx){D.multiplyScalar(mx/L);L=mx}if(L<.05){D.set(0,-.05,0);L=.05}const u=X2.copy(D).divideScalar(L);const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));const p=Y2.copy(pole).addScaledVector(u,-pole.dot(u)).normalize();if(tw)p.applyAxisAngle(u,tw);
    const kx=this.pos[b+1].copy(A).addScaledVector(u,a).addScaledVector(p,h);const e=this.pos[b+2].copy(A).add(D);const fr=Z2.copy(p).multiplyScalar(sg);basis(this.q[b],tE.copy(kx).sub(A).normalize(),fr);basis(this.q[b+1],tE.copy(e).sub(kx).normalize(),fr)}
  upload(){const u=this.own.uB.value,s=this.s,cy=Math.cos(this.yaw),sy=Math.sin(this.yaw);for(let i=0;i<NB;i++){const q=this.q[i],p=this.pos[i],b=this.bind[i],S=this.sc[i];const x=q.x,y=q.y,z=q.z,w=q.w;
      let a00=(1-2*(y*y+z*z))*S[0],a01=2*(x*y-z*w)*S[1],a02=2*(x*z+y*w)*S[2],a10=2*(x*y+z*w)*S[0],a11=(1-2*(x*x+z*z))*S[1],a12=2*(y*z-x*w)*S[2],a20=2*(x*z-y*w)*S[0],a21=2*(y*z+x*w)*S[1],a22=(1-2*(x*x+y*y))*S[2];
      const t0=p.x-(a00*b[0]+a01*b[1]+a02*b[2]),t1=p.y-(a10*b[0]+a11*b[1]+a12*b[2]),t2=p.z-(a20*b[0]+a21*b[1]+a22*b[2]);
      u[i*3].set((a00*cy+a20*sy)*s,(a01*cy+a21*sy)*s,(a02*cy+a22*sy)*s,(t0*cy+t2*sy)*s+this.wx);u[i*3+1].set(a10*s,a11*s,a12*s,t1*s+this.wy);u[i*3+2].set((-a00*sy+a20*cy)*s,(-a01*sy+a21*cy)*s,(-a02*sy+a22*cy)*s,(-t0*sy+t2*cy)*s+this.wz)}}
  // local point on bone (relative to the bone pivot) to world
  world(b,x,y,z,out){out.set(x,y,z).applyQuaternion(this.q[b]).add(this.pos[b]).multiplyScalar(this.s);const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),X0=out.x,Z0=out.z;out.x=X0*cy+Z0*sy+this.wx;out.y+=this.wy;out.z=-X0*sy+Z0*cy+this.wz;return out}
}
const vO=v(),vD=v(),vU=v(),vC=v(),vP=v(),vR=v(),vE=v(),vW=v();
const gA=v(),gB=v(),gC=v(),gR=Q(),gT=v(),gW=v(),gF=v(),gX=v(),gY=v(),gZ=v(),gQ=Q();
const tumQ=Q(),tumA=v(),tumC=v(),tQ=Q(),tEu=new T.Euler(),ID=Q(),X2=v(),Y2=v(),Z2=v(),tE=v();
G.Rig=Rig;
// how far sleeves, guards and bracelets stand off the forearm
G.ARMR={long:.22,nuo:.20,shen:.19,shang:.19,tao:.16};
// whose hands are modelled closed round a hilt: 1 = the right one, 3 = both
G.FIST={li:3,lix:3,tao:3,long:3,nuo:3,qi:3,shuo:1,gen:1,shen:1,shang:1,mu:1};
// ---- a loose chain of bones: hair, tails
const cA=v(),cB=v(),cD=v(),cF=v(),cQ=Q();
const smU=v(),smV=v(),smY=new T.Vector3(0,1,0);
class Chain{constructor(rig,o){Object.assign(this,{k:.12,g:1,follow:.6,drag:.94,sway:.05,keep:1},o);this.r=rig;const n=this.n;this.p=Array.from({length:n+1},v);this.o=Array.from({length:n+1},v);this.T=Array.from({length:n+1},v);this.t=Math.random()*9;this.off=[0,1,2].map(i=>o.at[i]-rig.bind[o.b][i]);for(let i=0;i<n;i++)rig.bind[o.base+i]=[o.at[0],o.at[1]-i*this.seg,o.at[2]];rig.ch.push(this)}
  dir(i,o){const a=this.rest[Math.min(i,this.rest.length-1)],s=Math.sin(this.t*1.9-i*.75)*this.sway*(i+1);o.set(a[0]+s,a[1]+Math.sin(this.t*1.3-i*.6)*this.sway*.5*(i+1),a[2]).normalize();if(this.follow)o.applyQuaternion(cQ.copy(ID).slerp(this.r.q[this.b],this.follow));const r=this.r,cy=Math.cos(r.yaw),sy=Math.sin(r.yaw),x=o.x,z=o.z;o.x=x*cy+z*sy;o.z=-x*sy+z*cy;return o}
  // hair falls over an arm drawn back behind the body, not round it: how far behind the back a point at height y has to stay
  arms(y){let m=9;const r=this.r,A=this.aw;if(!A)return m;for(const k of A){const d=(y-k[1])/r.s,g=smooth(.34,.0,d)*smooth(-.75,-.30,d);if(k[0]<-.03*r.s&&g>0)m=Math.min(m,lerp(0,k[0]-.22*r.s,g))}return m}
  step(dt){const r=this.r,n=this.n,p=this.p,o=this.o,L=this.seg*r.s;if(this.over){const sy=Math.sin(r.yaw),cy=Math.cos(r.yaw);if(this.low){r.world(0,0,this.low[0]-.17-r.d.hip,-.245,cB);const f=(cB.x-r.wx)*sy+(cB.z-r.wz)*cy;r.world(this.b,...this.off,cA);this.bw=[f,cB.y,smooth(.45,.85,((cA.x-r.wx)*sy+(cA.z-r.wz)*cy-f)/Math.max(.1,cA.y-cB.y))]}this.aw=[4,7,5,8].map(b=>{r.world(b,0,0,0,cB);return[Math.max(-.36*r.s,(cB.x-r.wx)*sy+(cB.z-r.wz)*cy),cB.y]})}this.t+=dt;r.world(this.b,...this.off,cA);if(!this.ok||p[0].distanceTo(cA)>2.5*r.s){this.ok=1;p[0].copy(cA);o[0].copy(cA);for(let i=1;i<=n;i++){p[i].copy(p[i-1]).addScaledVector(this.dir(i-1,cD),L);o[i].copy(p[i])}}
    if(dt>0){const m=Math.min(3,Math.max(1,Math.round(dt/.012))),h=dt/m,dr=Math.pow(this.drag,h*60),kk=1-Math.pow(1-this.k,h*60);cB.copy(p[0]);const sy=Math.sin(r.yaw),cy=Math.cos(r.yaw);for(let q=1;q<=m;q++){p[0].lerpVectors(cB,cA,q/m);for(let i=1;i<=n;i++){const a=p[i],b=o[i],x=a.x,y=a.y,z=a.z;this.dir(i-1,cD);const kq=kk*(1-.5*(i-1)/n);a.x+=(x-b.x)*dr;a.y+=(y-b.y)*dr-9*this.g*h*h;a.z+=(z-b.z)*dr;cF.copy(p[i-1]).addScaledVector(cD,L);a.lerp(cF,kq);b.set(x,y,z);
        if(this.keep){const f=(a.x-r.wx)*sy+(a.z-r.wz)*cy;let lm=(this.lim??-.13)*r.s;if(this.low&&a.y<r.wy+(this.low[0]+.10)*r.s)lm=Math.min(lm,lerp(this.low[1],this.lim,smooth(this.low[0],this.low[0]+.10,(a.y-r.wy)/r.s))*r.s);if(this.over)lm=Math.min(lm,this.arms(a.y));if(this.bw){const d=(a.y-this.bw[1])/r.s;if(d>-.2)lm=Math.min(lm,this.bw[0]+Math.max(0,d-.08)*r.s*1.1)} /* and over the great bow */if(this.fwd!=null)lm=Math.min(lm,(p[0].x-r.wx)*sy+(p[0].z-r.wz)*cy+this.fwd*r.s); /* never in under the head it hangs from */if(f>lm){a.x-=sy*(f-lm)*.7;a.z-=cy*(f-lm)*.7}}if(a.y<r.wy+(this.fl||.07))a.y=r.wy+(this.fl||.07);cF.copy(a).sub(p[i-1]);let l=cF.length()||1e-4;let up=this.bw?lerp(this.up,-.55,this.bw[2]):this.up;if(this.aw&&up!=null)up=Math.max(up,lerp(this.up,-.55,smooth(-.03,-.10,Math.min(this.aw[0][0],this.aw[1][0])/r.s)));/* an elbow drawn back lifts it */if(up!=null&&cF.y>up*l){const hz=Math.hypot(cF.x,cF.z)||1e-4,k=Math.sqrt(1-up*up)*l/hz;cF.x*=k;cF.z*=k;cF.y=up*l;b.y=lerp(b.y,y,.5)}a.copy(p[i-1]).addScaledVector(cF,L/l);
        // and never fold back sharply on itself
        if(i>1){cF.copy(p[i-1]).sub(p[i-2]).divideScalar(L);cD.copy(a).sub(p[i-1]).divideScalar(L);const c=cF.dot(cD),mn=this.bend||.72;if(c<mn){cD.addScaledVector(cF,-c).normalize().multiplyScalar(Math.sqrt(1-mn*mn)).addScaledVector(cF,mn);a.copy(p[i-1]).addScaledVector(cD,L)}}}}}
    else p[0].copy(cA);
    // a chain that is an arm can be made to reach: a bowed line from the shoulder, out over its own side, to the point it strikes
    const w=this.reach||0;if(w>.01){const g=this.goal,e=this.bow,q=clamp(w);for(let i=1;i<=n;i++){const u=i/n,v=1-u;cF.copy(p[0]).multiplyScalar(v*v).addScaledVector(e,2*u*v).addScaledVector(g,u*u);p[i].lerp(cF,q);o[i].copy(p[i])}}
    if(this.arm)for(let i=0;i<n;i++)r.sc[this.base+i]=[1,w>.01?clamp(p[i].distanceTo(p[i+1])/L,.7,1.9):1,1];
    const cy=Math.cos(r.yaw),sy=Math.sin(r.yaw);for(let i=0;i<=n;i++){const x=(p[i].x-r.wx)/r.s,y=(p[i].y-r.wy)/r.s,z=(p[i].z-r.wz)/r.s;this.T[i].set(x*cy-z*sy,y,x*sy+z*cy)}
    for(let i=0;i<n;i++){const b=this.base+i;r.pos[b].copy(this.T[i]);cD.copy(this.T[i+1]).sub(this.T[i]).normalize();{/* square to the bone at every angle: past the level it must not flip over */cF.set(0,cD.z,-cD.y);if(cF.lengthSq()<.01)cF.set(0,0,1);if(this.turn){smU.set(0,0,1).applyQuaternion(r.q[this.b]);const h=Math.atan2(smU.x,smU.z)*this.turn,x=cF.x,z=cF.z;cF.x=x*Math.cos(h)+z*Math.sin(h);cF.z=z*Math.cos(h)-x*Math.sin(h)}}if(this.soft&&this.qi>n){cQ.copy(r.q[b]);basis(r.q[b],cD,cF);r.q[b].slerpQuaternions(cQ,r.q[b].clone(),1-Math.pow(1-this.soft,Math.max(dt,0)*60))}else{basis(r.q[b],cD,cF);this.qi=(this.qi||0)+1}}}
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
