// Geometry kit: pushes primitives into merged chunks, records solids in a voxel grid, then bakes AO and lamp light per vertex
'use strict';
{
const T=THREE,CH=24;
class Buf{constructor(fine){this.fine=fine;this.n=0;this.cap=4096;this.p=new Float32Array(this.cap*3);this.nr=new Int8Array(this.cap*4);this.c=new Uint8Array(this.cap*4);this.l=new(fine?Float32Array:Uint8Array)(this.cap*4);this.ix=[];this.h=null}
  // how freely a vertex of a lock of hair swings (0 root, 1 tip of a long one) and which lock it is; see hair() in toon.js
  lock(i,w,ph){if(!this.h||this.h.length<this.cap*4){const a=new Uint8Array(this.cap*4);if(this.h)a.set(this.h);this.h=a}this.h[i*4]=clamp(w)*255;this.h[i*4+1]=ph*255}
  grow(){this.cap*=2;for(const[k,C,m]of[['p',Float32Array,3],['nr',Int8Array,4],['c',Uint8Array,4],['l',this.fine?Float32Array:Uint8Array,4]]){const a=new C(this.cap*m);a.set(this[k]);this[k]=a}}
  v(x,y,z,nx,ny,nz,r,g,b,m,s){if(this.n>=this.cap)this.grow();const i=this.n++;this.p[i*3]=x;this.p[i*3+1]=y;this.p[i*3+2]=z;this.nr[i*4]=nx*127;this.nr[i*4+1]=ny*127;this.nr[i*4+2]=nz*127;this.nr[i*4+3]=127;
    this.c[i*4]=clamp(r)*255;this.c[i*4+1]=clamp(g)*255;this.c[i*4+2]=clamp(b)*255;this.c[i*4+3]=m*16+4;this.l[i*4+3]=clamp(s)*255;return i}
  geo(){const g=new T.BufferGeometry(),n=this.n;let l;if(this.fine){l=new Uint16Array(n*4);for(let i=0;i<l.length;i++)l[i]=clamp(this.l[i]/255)*65535+.5}else l=this.l.slice(0,n*4);
    g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*3),3));g.setAttribute('aN',new T.BufferAttribute(this.nr.slice(0,n*4),4,true));g.setAttribute('aC',new T.BufferAttribute(this.c.slice(0,n*4),4,true));g.setAttribute('aL',new T.BufferAttribute(l,4,true));if(this.h){const h=new Uint8Array(n*4);h.set(this.h.subarray(0,Math.min(n*4,this.h.length)));g.setAttribute('aH',new T.BufferAttribute(h,4,true))}
    g.setIndex(n>65535?new T.BufferAttribute(new Uint32Array(this.ix),1):new T.BufferAttribute(new Uint16Array(this.ix),1));g.computeBoundingSphere();return g}}
G.Buf=Buf;
// voxel occupancy, 0.5 m
const VX={x0:-40,y0:-6,z0:-40,nx:160,ny:72,nz:160,s:.5};VX.d=new Uint8Array(VX.nx*VX.ny*VX.nz);G.VX=VX;
G.solid=(x,y,z)=>{const i=(x-VX.x0)*2|0,j=(y-VX.y0)*2|0,k=(z-VX.z0)*2|0;if(i<0||j<0||k<0||i>=VX.nx||j>=VX.ny||k>=VX.nz)return 0;return VX.d[(j*VX.nz+k)*VX.nx+i]};
G.clearVox=()=>VX.d.fill(0);
const setv=(i,j,k)=>{if(i>=0&&j>=0&&k>=0&&i<VX.nx&&j<VX.ny&&k<VX.nz)VX.d[(j*VX.nz+k)*VX.nx+i]=1};

class Kit{
  constructor(){this.ch=new Map();this.m=new T.Matrix4();this.st=[];this.rnd=RNG(77);this.lamps=[];this.single=null;this.sub=1.7;this.ry=0;this.o=[0,0,0];this.vox=true}
  buf(x,z,two){if(this.single)return this.single;const k=(Math.floor(x/CH)+50)*1000+Math.floor(z/CH)+50+(two?1e6:0);let b=this.ch.get(k);if(!b){b=new Buf();b.two=two;this.ch.set(k,b)}return b}
  at(x,y,z,ry=0,f){const po=this.o,pr=this.ry,c=Math.cos(pr),s=Math.sin(pr);this.o=[po[0]+x*c+z*s,po[1]+y,po[2]-x*s+z*c];this.ry=pr+ry;f(this);this.o=po;this.ry=pr;return this}
  P(x,y,z){const c=Math.cos(this.ry),s=Math.sin(this.ry);return[this.o[0]+x*c+z*s,this.o[1]+y,this.o[2]-x*s+z*c]}
  D(x,y,z){const c=Math.cos(this.ry),s=Math.sin(this.ry);return[x*c+z*s,y,-x*s+z*c]}
  col(c,j=.08){const h=typeof c==='number'?hex(c):c;const k=1+(this.rnd()-.5)*2*j;return[h[0]*k,h[1]*k,h[2]*k]}
  // quad grid from corner o along u,v (local space); normal = u x v
  face(o,u,v,col,mat,{sub=this.sub,sway,two,c2}={}){
    const O=this.P(...o),U=this.D(...u),W=this.D(...v);let nx=U[1]*W[2]-U[2]*W[1],ny=U[2]*W[0]-U[0]*W[2],nz=U[0]*W[1]-U[1]*W[0];const l=hyp(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const nu=Math.max(1,Math.min(40,Math.ceil(hyp(...U)/sub))),nv=Math.max(1,Math.min(40,Math.ceil(hyp(...W)/sub)));const b=this.buf(O[0]+(U[0]+W[0])/2,O[2]+(U[2]+W[2])/2,two||mat===7);const s=b.n;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,c=j/nv;const q=c2?[lerp(col[0],c2[0],c),lerp(col[1],c2[1],c),lerp(col[2],c2[2],c)]:col;b.v(O[0]+U[0]*a+W[0]*c,O[1]+U[1]*a+W[1]*c,O[2]+U[2]*a+W[2]*c,nx,ny,nz,q[0],q[1],q[2],mat,sway?sway(a,c):0)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s+j*(nu+1)+i;b.ix.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}
  }
  vbox(x,y,z,w,h,d){if(!this.vox||this.single)return;const c=this.P(x,y,z),cs=Math.cos(this.ry),sn=Math.sin(this.ry);const ex=Math.abs(w/2*cs)+Math.abs(d/2*sn),ez=Math.abs(w/2*sn)+Math.abs(d/2*cs);
    const i0=Math.floor((c[0]-ex-VX.x0)*2),i1=Math.ceil((c[0]+ex-VX.x0)*2),k0=Math.floor((c[2]-ez-VX.z0)*2),k1=Math.ceil((c[2]+ez-VX.z0)*2),j0=Math.floor((c[1]-VX.y0)*2+.35),j1=Math.ceil((c[1]+h-VX.y0)*2-.35);
    for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const px=VX.x0+(i+.5)*.5-c[0],pz=VX.z0+(k+.5)*.5-c[2];const lx=px*cs-pz*sn,lz=px*sn+pz*cs;if(Math.abs(lx)<=w/2+.02&&Math.abs(lz)<=d/2+.02)for(let j=j0;j<j1;j++)setv(i,j,k)}}
  box(x,y,z,w,h,d,c,mat,{top,topc,tp=1,bot=false,sub,vox=true,j}={}){ // tp: taper of top
    c=this.col(c,j);const tc=topc!=null?this.col(topc,j):c;const a=w/2,b=d/2,A=a*tp,B=b*tp,o={sub};
    const f=(p0,p1,p2,p3)=>{ // trapezoid as skewed quad when tapered
      if(tp===1)this.face(p0,[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],[p3[0]-p0[0],p3[1]-p0[1],p3[2]-p0[2]],c,mat,o);else this.quad(p0,p1,p2,p3,c,mat)};
    f([x-a,y,z+b],[x+a,y,z+b],[x+A,y+h,z+B],[x-A,y+h,z+B]);f([x+a,y,z-b],[x-a,y,z-b],[x-A,y+h,z-B],[x+A,y+h,z-B]);
    f([x+a,y,z+b],[x+a,y,z-b],[x+A,y+h,z-B],[x+A,y+h,z+B]);f([x-a,y,z-b],[x-a,y,z+b],[x-A,y+h,z+B],[x-A,y+h,z-B]);
    this.face([x-A,y+h,z+B],[2*A,0,0],[0,0,-2*B],tc,top??mat,o);if(bot)this.face([x-a,y,z-b],[w,0,0],[0,0,d],c,mat,o);if(vox)this.vbox(x,y,z,w,h,d);return this}
  quad(p0,p1,p2,p3,c,mat,sway){const P=[p0,p1,p2,p3].map(p=>this.P(...p));let u=[0,1,2].map(i=>P[1][i]-P[0][i]);if(hyp(...u)<1e-4)u=[0,1,2].map(i=>P[2][i]-P[3][i]);const v=[0,1,2].map(i=>P[3][i]-P[0][i]),w=[0,1,2].map(i=>P[2][i]-P[1][i]);const e=hyp(...v)>1e-4?v:w;let n=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];const l=hyp(...n)||1;n=this.nrm||n.map(q=>q/l);
    const nv=Math.max(1,Math.min(24,Math.ceil(Math.max(hyp(...v),hyp(...w))/this.sub))),nu=Math.max(1,Math.min(16,Math.ceil(hyp(...u)/this.sub)));const b=this.buf((P[0][0]+P[2][0])/2,(P[0][2]+P[2][2])/2,mat===7),s=b.n;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=j/nv,q=i/nu;const g=k=>lerp(lerp(P[0][k],P[1][k],q),lerp(P[3][k],P[2][k],q),t);const vi=b.v(g(0),g(1),g(2),n[0],n[1],n[2],c[0],c[1],c[2],mat,sway?sway(q,t):0);if(this.T){b.l[vi*4]=q*255;b.l[vi*4+1]=t*255;b.l[vi*4+2]=this.T}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s+j*(nu+1)+i;b.ix.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}}
  // surface of revolution; prof=[[r,y],...] bottom to top
  lathe(x,y,z,prof,seg,c,mat,{cap=true,a0=0,a1=TAU,vox=false,smooth=true,j,sy=1}={}){c=this.col(c,j);const C=this.P(x,y,z),b=this.buf(C[0],C[2]);const s=b.n,m=prof.length;const flat=!smooth;
    if(flat){for(let i=0;i<m-1;i++){const[r0,y0]=prof[i],[r1,y1]=prof[i+1];for(let k=0;k<seg;k++){const t0=a0+(a1-a0)*k/seg-this.ry,t1=a0+(a1-a0)*(k+1)/seg-this.ry,q=(t0+t1)/2,dl=hyp(r1-r0,y1-y0)||1,ny=(r0-r1)/dl,nr=(y1-y0)/dl,n=[Math.cos(q)*nr,ny,Math.sin(q)*nr];const v0=b.v(C[0]+Math.cos(t0)*r0,C[1]+y0,C[2]+Math.sin(t0)*r0,...n,...c,mat,0);b.v(C[0]+Math.cos(t1)*r0,C[1]+y0,C[2]+Math.sin(t1)*r0,...n,...c,mat,0);b.v(C[0]+Math.cos(t1)*r1,C[1]+y1,C[2]+Math.sin(t1)*r1,...n,...c,mat,0);b.v(C[0]+Math.cos(t0)*r1,C[1]+y1,C[2]+Math.sin(t0)*r1,...n,...c,mat,0);b.ix.push(v0,v0+2,v0+1,v0,v0+3,v0+2)}}}
    else{for(let i=0;i<m;i++){const p=prof[Math.max(0,i-1)],q=prof[Math.min(m-1,i+1)],dr=q[0]-p[0],dy=q[1]-p[1],dl=hyp(dr,dy)||1;for(let k=0;k<=seg;k++){const t=a0+(a1-a0)*k/seg-this.ry,cx=Math.cos(t),cz=Math.sin(t);b.v(C[0]+cx*prof[i][0],C[1]+prof[i][1],C[2]+cz*prof[i][0],cx*dy/dl,-dr/dl,cz*dy/dl,...c,mat,0)}}
      for(let i=0;i<m-1;i++)for(let k=0;k<seg;k++){const a=s+i*(seg+1)+k;b.ix.push(a,a+seg+2,a+1,a,a+seg+1,a+seg+2)}}
    if(cap&&prof[m-1][0]>.01){const cv=b.v(C[0],C[1]+prof[m-1][1],C[2],0,1,0,...c,mat,0);for(let k=0;k<=seg;k++){const t=a0+(a1-a0)*k/seg-this.ry;b.v(C[0]+Math.cos(t)*prof[m-1][0],C[1]+prof[m-1][1],C[2]+Math.sin(t)*prof[m-1][0],0,1,0,...c,mat,0)}for(let k=0;k<seg;k++)b.ix.push(cv,cv+k+2,cv+k+1)}
    if(vox)for(let i=0;i<m-1;i++){const r=(prof[i][0]+prof[i+1][0])/2,h=prof[i+1][1]-prof[i][1];if(h>.2){this.vbox(x,y+prof[i][1],z,r*1.75,h,r*1.2);this.vbox(x,y+prof[i][1],z,r*1.2,h,r*1.75)}}return this}
  cyl(x,y,z,r0,r1,h,seg,c,mat,o={}){const n=o.n||Math.max(1,Math.min(16,Math.ceil(h/2.4)));const p=[];for(let i=0;i<=n;i++)p.push([lerp(r0,r1,i/n),h*i/n]);return this.lathe(x,y,z,p,seg,c,mat,o)}
  // tube through local points
  tube(pts,r,seg,c,mat,{rf,sway,cap}={}){c=this.col(c);const W=pts.map(p=>this.P(...p));const b=this.buf(W[0][0],W[0][2]),s=b.n;let up=[.13,.98,.1];
    W.forEach((p,i)=>{const q=W[Math.max(0,i-1)],e=W[Math.min(W.length-1,i+1)];let t=[e[0]-q[0],e[1]-q[1],e[2]-q[2]];let l=hyp(...t)||1;t=t.map(v=>v/l);let a=[up[1]*t[2]-up[2]*t[1],up[2]*t[0]-up[0]*t[2],up[0]*t[1]-up[1]*t[0]];l=hyp(...a);if(l<.05){a=[1,0,0];l=1}a=a.map(v=>v/l);const d=[t[1]*a[2]-t[2]*a[1],t[2]*a[0]-t[0]*a[2],t[0]*a[1]-t[1]*a[0]];const R=rf?rf(i/(W.length-1))*r:r;
      for(let k=0;k<=seg;k++){const h=k/seg*TAU,x=Math.cos(h),y=Math.sin(h);const n=[0,1,2].map(j=>a[j]*x+d[j]*y);b.v(p[0]+n[0]*R,p[1]+n[1]*R,p[2]+n[2]*R,...n,...c,mat,sway?sway(i/(W.length-1)):0)}});
    for(let i=0;i<W.length-1;i++)for(let k=0;k<seg;k++){const a=s+i*(seg+1)+k;b.ix.push(a,a+1,a+seg+2,a,a+seg+2,a+seg+1)}return this}
  // round or pointed arch slab: opening w x h (h = springing height), thickness d, face block W x H
  arch(x,y,z,w,h,W,H,d,c,mat,{pt=0,seg=10,trim=true,tc}={}){H=Math.max(H,h+w/2*(1+pt)+.75);c=this.col(c);const pts=[];const R=w/2;for(let i=0;i<=seg;i++){const t=PI*i/seg;let px=-Math.cos(t)*R,py=Math.sin(t)*R*(1+pt);pts.push([px,h+py])}
    const f=(s)=>{const zz=z+s*d/2;const q=(a,b,e,g)=>s>0?this.quad(a,b,e,g,c,mat):this.quad(b,a,g,e,c,mat);q([x-W/2,y,zz],[x-R,y,zz],[x-R,y+h,zz],[x-W/2,y+h,zz]);q([x+R,y,zz],[x+W/2,y,zz],[x+W/2,y+h,zz],[x+R,y+h,zz]);
      for(let i=0;i<seg;i++){const a=pts[i],b=pts[i+1];const ax=lerp(-W/2,W/2,i/seg),bx=lerp(-W/2,W/2,(i+1)/seg);q([x+a[0],y+a[1],zz],[x+b[0],y+b[1],zz],[x+bx,y+H,zz],[x+ax,y+H,zz])}
      q([x-W/2,y+h,zz],[x-R,y+h,zz],[x-W/2,y+H,zz],[x-W/2,y+H,zz]);q([x+R,y+h,zz],[x+W/2,y+h,zz],[x+W/2,y+H,zz],[x+W/2,y+H,zz])};f(1);f(-1);
    const all=[[-R,0],...pts,[R,0]];for(let i=0;i<all.length-1;i++){const a=all[i],b=all[i+1];this.quad([x+a[0],y+a[1],z-d/2],[x+b[0],y+b[1],z-d/2],[x+b[0],y+b[1],z+d/2],[x+a[0],y+a[1],z+d/2],c,mat)}
    this.quad([x-W/2,y+H,z+d/2],[x+W/2,y+H,z+d/2],[x+W/2,y+H,z-d/2],[x-W/2,y+H,z-d/2],c,mat);this.quad([x+W/2,y,z+d/2],[x+W/2,y,z-d/2],[x+W/2,y+H,z-d/2],[x+W/2,y+H,z+d/2],c,mat);this.quad([x-W/2,y,z-d/2],[x-W/2,y,z+d/2],[x-W/2,y+H,z+d/2],[x-W/2,y+H,z-d/2],c,mat);
    if(trim){const t2=this.col(tc??c,.04);for(const s of[1,-1]){const zz=z+s*(d/2+.07);for(let i=0;i<seg;i++){const a=pts[i],b=pts[i+1],k=(R+.34)/R;const A=[x+a[0],y+a[1],zz],B=[x+b[0],y+b[1],zz],C=[x+b[0]*k,y+h+(b[1]-h)*k,zz],E=[x+a[0]*k,y+h+(a[1]-h)*k,zz];const cc=t2.map(v=>v*(i%2?.92:1.06));s>0?this.quad(A,B,C,E,cc,mat):this.quad(B,A,E,C,cc,mat);const z2=z+s*d/2;s>0?this.quad([E[0],E[1],zz],[C[0],C[1],zz],[C[0],C[1],z2],[E[0],E[1],z2],cc,mat):this.quad([C[0],C[1],zz],[E[0],E[1],zz],[E[0],E[1],z2],[C[0],C[1],z2],cc,mat)}}}
    this.vbox(x-(W+w)/4,y,z,(W-w)/2,H,d);this.vbox(x+(W+w)/4,y,z,(W-w)/2,H,d);if(H-h-R*(1+pt)>.3)this.vbox(x,y+h+R*(1+pt),z,w,H-h-R*(1+pt),d);return this}
  gable(x,y,z,w,d,h,c,{ov=.35,wall,wm=1,alongX=true}={}){ // ridge along x if alongX
    c=this.col(c);const f=()=>{const W=w/2+ov,D=d/2+ov,e=ov*h/(d/2);const L=[x-W,y-e,z+D],R=[x+W,y-e,z+D],TL=[x-W,y+h,z],TR=[x+W,y+h,z],BL=[x-W,y-e,z-D],BR=[x+W,y-e,z-D];this.quad(L,R,TR,TL,c,5);this.quad(BR,BL,TL,TR,c,5);
      const t=.16,g=c.map(v=>v*.55);this.quad([L[0],L[1]-t,L[2]],[R[0],R[1]-t,R[2]],R,L,g,4);this.quad([BR[0],BR[1]-t,BR[2]],[BL[0],BL[1]-t,BL[2]],BL,BR,g,4);for(const s of[-1,1]){const X=x+s*W;const a=[X,L[1]-t,z+D],b=[X,y+h-t,z],q=[X,L[1]-t,z-D];const a2=[X,L[1],z+D],b2=[X,y+h,z],q2=[X,L[1],z-D];s>0?(this.quad(a,b,b2,a2,g,4),this.quad(b,q,q2,b2,g,4)):(this.quad(b,a,a2,b2,g,4),this.quad(q,b,b2,q2,g,4))}
      if(wall!=null){const wc=this.col(wall,.04);this.quad([x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x+w/2,y+h,z],[x+w/2,y+h,z],wc,wm);this.quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x-w/2,y+h,z],[x-w/2,y+h,z],wc,wm)}
      this.box(x,y+h-.05,z,w+ov*2+.1,.16,.26,c.map(v=>v*.8),5,{vox:false})};
    if(alongX)f();else{this.at(x,y,z,PI/2,()=>{const X=x,Y=y,Z=z,a=w;x=0;y=0;z=0;w=d;d=a;f();x=X;y=Y;z=Z;d=w;w=a})}
    this.vbox(x,y,z,w,h*.5,d);this.vbox(x,y+h*.5,z,alongX?w:w*.5,h*.4,alongX?d*.5:d)}
  // organ flue pipe with foot, mouth and lips; faces +z
  pipe(x,y,z,r,h,c,{seg=14,foot=r*3.2,mat=6,vox=false}={}){c=this.col(c,.05);const m=r*1.25,y1=foot,y2=foot+r*1.5;this.lathe(x,y,z,[[r*.28,0],[r*.98,foot],[r,foot+.01]],seg,c,mat,{cap:false,j:0});
    const n=Math.max(2,Math.min(10,Math.ceil((h-foot)/4)));const p=[];for(let i=0;i<=n;i++)p.push([r,foot+(h-foot)*i/n]);this.lathe(x,y,z,p,seg,c,mat,{cap:false,j:0});this.lathe(x,y+h-r*.24,z,[[r*1.05,0],[r*1.05,r*.24],[r*.82,r*.24],[r*.8,-r*.5]],seg,c.map(v=>v*.92),mat,{cap:false,j:0});this.lathe(x,y+h-r*.6,z,[[r*.8,0]],seg,[.02,.03,.04],0,{j:0});
    const dk=c.map(v=>v*.1);this.box(x,y+y1,z+r*.86,m*.95,r*.55,r*.3,dk,0,{vox:false});this.quad([x-m*.55,y+y1+r*.5,z+r*1.02],[x+m*.55,y+y1+r*.5,z+r*1.02],[x+m*.02,y+y1+r*3.2,z+r*1.015],[x-m*.02,y+y1+r*3.2,z+r*1.015],c.map(v=>v*1.12),mat);this.box(x,y+y1-r*.16,z+r*.9,m*1.1,r*.16,r*.34,c.map(v=>v*1.1),mat,{vox:false});
    if(vox)this.vbox(x,y,z,r*1.7,h,r*1.7);return this}
  lamp(x,y,z,c=0xffb060,i=1,r=9){const p=this.P(x,y,z);this.lamps.push({x:p[0],y:p[1],z:p[2],r,c:lin(c).map(v=>v*i)})}
  bake(prog){ // per-vertex AO + lamps
    const dirs=[];for(let i=0;i<13;i++){const y=1-(i+.5)/13*.93,r=Math.sqrt(1-y*y),t=i*2.39996;dirs.push([Math.cos(t)*r,y,Math.sin(t)*r])}const ds=[.55,1.15,2.1,3.6],ws=[1,.8,.55,.35];const S=G.solid;
    const all=[...this.ch.values()];const lh=new Map();for(const l of this.lamps){for(let a=Math.floor((l.x-l.r)/12);a<=Math.floor((l.x+l.r)/12);a++)for(let b=Math.floor((l.z-l.r)/12);b<=Math.floor((l.z+l.r)/12);b++){const k=a*1000+b;(lh.get(k)||lh.set(k,[]).get(k)).push(l)}}
    const one=(b,start,end)=>{let lao=1,ll=[0,0,0];for(let i=start;i<end;i++){const x=b.p[i*3],y=b.p[i*3+1],z=b.p[i*3+2],nx=b.nr[i*4]/127,ny=b.nr[i*4+1]/127,nz=b.nr[i*4+2]/127;{
        let tx,ty,tz;if(Math.abs(ny)<.9){const l=hyp(nx,nz);tx=nz/l;ty=0;tz=-nx/l}else{tx=1;ty=0;tz=0;const d=tx*nx;tx-=d*nx;ty-=d*ny;tz-=d*nz;const l=hyp(tx,ty,tz);tx/=l;ty/=l;tz/=l}const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;
        const ox=x+nx*.3,oy=y+ny*.3,oz=z+nz*.3;let occ=0;for(const d of dirs){const dx=tx*d[0]+nx*d[1]+bx*d[2],dy=ty*d[0]+ny*d[1]+by*d[2],dz=tz*d[0]+nz*d[1]+bz*d[2];for(let q=0;q<4;q++){const s=ds[q];if(S(ox+dx*s,oy+dy*s,oz+dz*s)){occ+=ws[q];break}}}lao=clamp(1.08-occ/13*1.12,.12,1);
        ll[0]=ll[1]=ll[2]=0;const L=lh.get(Math.floor(x/12)*1000+Math.floor(z/12));if(L)for(const l of L){const dx=l.x-x,dy=l.y-y,dz=l.z-z,dd=dx*dx+dy*dy+dz*dz;if(dd<l.r*l.r){const D=Math.sqrt(dd)+.001;let at=1-dd/(l.r*l.r);at=at*at/(1+dd*.09);const n=Math.max(0,(nx*dx+ny*dy+nz*dz)/D)*.75+.25;let v=1;const st=Math.min(8,D/.6|0);for(let q=1;q<st;q++){const t=q/st*(D-.7);if(t>.5&&S(ox+dx/D*t,oy+dy/D*t,oz+dz/D*t)){v=.12;break}}for(let c=0;c<3;c++)ll[c]+=l.c[c]*at*n*v}}}
        b.nr[i*4+3]=lao*127;for(let c=0;c<3;c++)b.l[i*4+c]=clamp(Math.sqrt(ll[c]/4))*255}};
    // Large chunks can span multiple slices. Keep vertex order and all light samples.
    let i=0,j=0;return{total:all.length,step(){if(i===all.length)return 1;const b=all[i],end=Math.min(j+4096,b.n);one(b,j,end);
      if(end===b.n){i++;j=0;return i/all.length}j=end;return (i+j/b.n)/all.length}}}
  meshes(){const m=G.wMat=G.worldMat(),c=G.cMat=G.clothMat(),out=[];for(const b of this.ch.values()){if(!b.n)continue;const me=new T.Mesh(b.geo(),b.two?c:m);me.castShadow=me.receiveShadow=true;me.matrixAutoUpdate=false;out.push(me)}this.ch.clear();return out}
}
G.Kit=Kit;
}
