// Pieces of a body that can crack, tear off and stay on the floor. The shards are the real model: same drawing, same ink
'use strict';
{
const T=THREE,NB=G.NB,men=new Set(),heaps=[],m4=new T.Matrix4(),q0=new T.Quaternion(),q1=new T.Quaternion(),va=V3(),vb=V3();
// where a vertex of the bind pose is right now
const at=(u,b,i,x,y,z,o,w=1)=>{const p=b[i*4],q=b[i*4+1],t=b[i*4+2];for(let k=0;k<3;k++){const A=u[p*3+k],B=u[q*3+k];o[k]=(A.x*x+A.y*y+A.z*z+A.w*w)*(1-t)+(B.x*x+B.y*y+B.z*z+B.w*w)*t}return o};
// cut a part into chunks and let them fly. dir: which way the blow went
const shatter=(M,id,power,dir,n)=>{const g=M.mesh.geometry,A=g.attributes,ab=A.aB.array,ix=g.index.array,P=A.position.array,u=M.own.uB.value,tri=[];for(let i=0;i<ix.length;i+=3)if(ab[ix[i]*4+3]===id)tri.push(i);if(!tri.length)return null;
  const W=new Map(),wp=i=>{let w=W.get(i);if(!w)W.set(i,w=at(u,ab,i,P[i*3],P[i*3+1],P[i*3+2],[0,0,0]));return w},C=tri.map(t=>{const a=wp(ix[t]),b=wp(ix[t+1]),c=wp(ix[t+2]);return[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3]});
  // seeds as far apart as they go, so that no chunk is a sliver
  const mid=[0,1,2].map(k=>C.reduce((a,c)=>a+c[k],0)/C.length),S=[C[Math.random()*C.length|0]],D=C.map(()=>1e9);while(S.length<Math.min(n,NB)){const s=S[S.length-1];let bi=0,bd=-1;for(let i=0;i<C.length;i++){const d=hyp(C[i][0]-s[0],C[i][1]-s[1],C[i][2]-s[2]);if(d<D[i])D[i]=d;const v=D[i]*(.6+.4*hash2(i,7));if(v>bd){bd=v;bi=i}}S.push(C[bi])}
  const key=new Map(),src=[],ck=[],I=[];tri.forEach((t,k)=>{let b=0,bd=1e9;S.forEach((s,j)=>{const d=hyp(C[k][0]-s[0],C[k][1]-s[1],C[k][2]-s[2]);if(d<bd){bd=d;b=j}});for(let e=0;e<3;e++){const v=ix[t+e],q=v*64+b;let i=key.get(q);if(i===undefined){i=src.length;key.set(q,i);src.push(v);ck.push(b)}I.push(i)}});
  const cc=S.map(()=>[0,0,0,0]);src.forEach((v,i)=>{const w=wp(v),c=cc[ck[i]];for(let k=0;k<3;k++)c[k]+=w[k];c[3]++});cc.forEach(c=>{for(let k=0;k<3;k++)c[k]/=c[3]||1});
  const N=src.length,p=new Float32Array(N*3),an=new Int8Array(N*4),as=new Float32Array(N*3),b=new Float32Array(N*4),R=S.map(()=>0),t3=[0,0,0],copy=(a,m)=>{const o=new a.array.constructor(N*m);src.forEach((v,i)=>{for(let k=0;k<m;k++)o[i*m+k]=a.array[v*m+k]});return new T.BufferAttribute(o,m,a.normalized)};
  src.forEach((v,i)=>{const w=wp(v),c=cc[ck[i]];for(let k=0;k<3;k++)p[i*3+k]=w[k]-c[k];R[ck[i]]=Math.max(R[ck[i]],hyp(p[i*3],p[i*3+1],p[i*3+2]));for(const[a,o,m,K]of[[A.aN.array,an,4,127],[A.aS.array,as,3,1]]){at(u,ab,v,a[v*m]/K,a[v*m+1]/K,a[v*m+2]/K,t3,0);const l=hyp(...t3)||1;for(let k=0;k<3;k++)o[i*m+k]=t3[k]/l*K}an[i*4+3]=A.aN.array[v*4+3];b[i*4]=b[i*4+1]=ck[i]});
  const G2=new T.BufferGeometry();G2.setAttribute('position',new T.BufferAttribute(p,3));G2.setAttribute('aN',new T.BufferAttribute(an,4,true));G2.setAttribute('aS',new T.BufferAttribute(as,3));G2.setAttribute('aB',new T.BufferAttribute(b,4));G2.setAttribute('aC',copy(A.aC,4));G2.setAttribute('aL',copy(A.aL,4));G2.setIndex(I);
  const own={...M.own,uB:{value:Array.from({length:NB*3},()=>new T.Vector4())},uFlash:{value:new T.Vector4(1,1,1,0)},uBk:{value:new Array(14).fill(0)},uDis:{value:0}},K=G.skinOf(own,NB),me=new T.Mesh(G2,K.m),h=new T.Mesh(G2,K.h);me.frustumCulled=h.frustumCulled=false;me.receiveShadow=true;me.add(h);G.scene.add(me);
  const s=M.s,dl=hyp(...dir)||1,H={me,own,M,t:0,on:true,c:S.map((_,j)=>{const c=cc[j],o=[c[0]-mid[0],c[1]-mid[1],c[2]-mid[2]],ol=hyp(...o)||1,r=()=>Math.random()*2-1,v=power*(1.5+Math.random()*1.9);return{x:c[0],y:c[1],z:c[2],vx:dir[0]/dl*v+o[0]/ol*1.5+r()*.5,vy:1.5+Math.random()*2.3*power+o[1]/ol*.9,vz:dir[2]/dl*v+o[2]/ol*1.5+r()*.5,q:new T.Quaternion(),w:[r()*11,r()*11,r()*11],r:R[j]*.4,b:0}})};put(H);heaps.push(H);while(heaps.length>9)drop(heaps[0]);return{mid,own}};
const put=H=>{const u=H.own.uB.value;H.c.forEach((c,j)=>{m4.makeRotationFromQuaternion(c.q);const e=m4.elements;u[j*3].set(e[0],e[4],e[8],c.x);u[j*3+1].set(e[1],e[5],e[9],c.y);u[j*3+2].set(e[2],e[6],e[10],c.z)})};
const drop=H=>{const i=heaps.indexOf(H);if(i>=0)heaps.splice(i,1);G.scene.remove(H.me);H.me.geometry.dispose();H.me.material.dispose();H.me.children[0].material.dispose()};
const tick=dt=>{for(const H of heaps){if(!H.on)continue;H.t+=dt;let live=false;for(const c of H.c){if(c.b>8)continue;live=true;c.vy-=9.8*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;const w=hyp(...c.w);if(w>.01){q1.setFromAxisAngle(va.set(...c.w).multiplyScalar(1/w),w*dt);c.q.premultiply(q1)}
     if(c.y<c.r){c.y=c.r;const hit=-c.vy;if(hit>.35){c.vy=hit*.34;c.b++;if(c.b===1&&G.dust&&Math.random()<.6)G.dust(c.x,0,c.z,1,.35,.3*H.M.s,null,.16);if(c.b<3&&G.mirror&&G.mirror.on)G.mirror.ripple(c.x,c.z,.35)}else c.vy=0;const k=Math.exp(-(hit>.35?4:14)*dt*4);c.vx*=k;c.vz*=k;for(let i=0;i<3;i++)c.w[i]*=k;
       // come to rest lying flat
       if(!c.vy){c.r=damp(c.r,.02,9,dt);if(hyp(c.vx,c.vz)<.03&&c.r<.025)c.b=9}}}
    put(H);if(!live)H.on=false}
  for(const M of men)for(const n in M.pt){const p=M.pt[n];if(p.v<1.5||!p.o)continue;p.sp-=dt;if(p.sp<0&&G.sparks){p.sp=.35+Math.random()*1.6;const w=M.partAt(n,vb);G.sparks(w.x,w.y,w.z,2+Math.random()*4|0,1.6,[0,.1,0],Math.random()<.5?undefined:M.own.uBkC.value.toArray().map(v=>v*2.2),.8)}}};
// the colours a part is really painted in: the brightest, the middle and the darkest of a handful of samples
const hues=(M,id)=>{const A=M.mesh.geometry.attributes,b=A.aB.array,c=A.aC.array,L=[];for(let i=0;i<b.length/4;i++)if(b[i*4+3]===id)L.push(i);if(!L.length)return[0x9aa0ac];const S=Array.from({length:15},(_,i)=>L[(i+.5)/15*L.length|0]).map(i=>[c[i*4],c[i*4+1],c[i*4+2]]).sort((p,q)=>q[0]+q[1]+q[2]-p[0]-p[1]-p[2]);return[S[0],S[4],S[8]].map(([r,g,l])=>{const k=Math.max(1,90/Math.max(r,g,l,1));return(Math.min(255,r*k)<<16)|(Math.min(255,g*k)<<8)|Math.min(255,l*k)})};
const init=G.initFx;G.initFx=function(){init.apply(this,arguments);const f=G.fxTick;G.fxTick=dt=>{f(dt);tick(dt)}};
// gives a fighter its breakable parts. M.parts: names still whole
G.armParts=(M,b)=>{const uk=M.own.uBk.value,g=M.mesh.geometry,ab=g.attributes.aB.array,P=g.attributes.position.array;M.pt={};for(const n in b.parts){const id=b.parts[n];let c=[0,0,0],k=0,core=0;for(const want of[-id,id]){for(let i=0;i<ab.length/4;i++)if(ab[i*4+3]===want){for(let q=0;q<3;q++)c[q]+=P[i*3+q];k++}if(k){core=want<0;break}}if(!k)continue;c=c.map(v=>v/k);let bi=0,bd=1e9;for(let i=0;i<ab.length/4;i++)if(Math.abs(ab[i*4+3])===id){const d=hyp(P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]);if(d<bd){bd=d;bi=i}}M.pt[n]={id,v:0,c,i:bi,o:core,sp:1}}
  const list=()=>M.parts=Object.keys(M.pt).filter(n=>M.pt[n].v<1.5);list();if(b.C.lampC)M.own.uBkC.value.set(...b.C.lampC);
  M.partAt=(n,o=V3())=>{const p=M.pt[n];if(!p)return o.set(M.x,M.y+1.2*M.s,M.z);const w=at(M.own.uB.value,ab,p.i,...p.c,[0,0,0]);return o.set(...w)};
  M.crackPart=(n,k)=>{const p=M.pt[n];if(p&&p.v<1.5)uk[p.id]=p.v=clamp(k)};
  M.breakPart=(n,power=1,dir)=>{const p=M.pt[n];if(!p||p.v>1.5)return false;const w=M.partAt(n,V3());dir=dir?(dir.toArray?dir.toArray():dir):[w.x-M.x+Math.sin(M.yaw)*.3,.2,w.z-M.z+Math.cos(M.yaw)*.3];shatter(M,p.id,power,dir,p.n||(b.C.shards&&b.C.shards[n])||9);uk[p.id]=p.v=2;p.sp=.05;list();if(G.fxDebris)G.fxDebris(w,V3(...dir),b.C.shardC||hues(M,p.id),12);else{G.sparks&&G.sparks(w.x,w.y,w.z,34,5.5,[dir[0]*.3,.25,dir[2]*.3]);G.dust&&G.dust(w.x,w.y-.1,w.z,4,.9,.5*M.s,null,.3)}return true};
  M.mendAll=()=>{for(const n in M.pt){M.pt[n].v=0;uk[M.pt[n].id]=0}list();for(const H of[...heaps])if(H.M===M)drop(H)};
  men.add(M);const free=M.free;M.free=function(){men.delete(M);for(const H of[...heaps])if(H.M===M)drop(H);free.call(M)}};
}
