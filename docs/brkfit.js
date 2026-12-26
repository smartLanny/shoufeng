// Breakable parts for bodies whose model does not name its own: SEL picks the triangles, FR builds the frame underneath.
// A model that calls s.part / s.core itself is left alone. The cracking and the flying pieces are parts.js.
'use strict';
{
const B=G.B,S=G.Skin,NB=G.NB,{M}=G.GK;
// ---------------- which triangles are which part. b = bone, x y z in the bind pose, i = which loose chain (-1 = none), d = joint heights
const J=s=>{const d=s.d,hy=d.hip,Yc=hy+d.wst;return{hy,Yc,hd:Yc+d.nk-.06,ky:hy-.03-d.tl,sy:Yc+d.sh-.18,ey:Yc+d.sh-.18-d.ul,wy:Yc+d.sh-.18-d.ul-d.fl,ank:d.ank,d}};
const armR=(b)=>b===B.fR,armL=b=>b===B.fL,shin=k=>b=>b===k;
const SEL=G.PARTSEL={
 shan:{gauR:armR,skirt:(b,x,y,z,i,j)=>(b===B.hip||b===B.tL||b===B.tR)&&y<j.hy-.1&&z>.03,halo:(b,x,y,z,i,j)=>b===2&&hyp(x,y-j.hd-.13)>.2&&x<.06},
 sang:{gauL:armL,knee:shin(B.sR),lamp:(b,x,y,z,i,j)=>b===2&&y>j.hd+.2},
 pan:{gauR:armR,knee:shin(B.sL),horn:(b,x,y,z,i,j)=>b===2&&x>.13&&y>j.hd+.08},
 yan:{wingR:(b,x,y,z)=>x<-.13&&z<-.05&&b!==B.fR&&b!==B.hR,wingL:(b,x,y,z)=>x>.13&&z<-.05&&b!==B.fL&&b!==B.hL,antenna:(b,x,y,z,i,j)=>b===2&&y>j.hd+.22},
 kong:{gauR:armR,knee:shin(B.sL),helm:(b,x,y,z,i,j)=>b===2&&y>j.hd+.2}};
// ---------------- what shows underneath
const LAMP=G.LAMPC={li:0x7fe8ff,lix:0xbfe6ff,liq:0x7fe8ff,tao:0xff7a38,gen:0xff4a5c,shan:0xffb040,sang:0xffc060,pan:0xff8a30,yan:0x70e0ff,kong:0xff5040,nuo:0xff8a3a,mu:0xff9ac0,qi:0xb0a0ff,shuo:0xc8d0ff,shen:0x8fc0ff,shang:0xff9ae0,long:0xa0ecff,long2:0xa0ecff};
const DK=0x23222b,MD=0x6c7079;
const bone=G.frameBone=(K,a,b,r,lamp,side=1)=>{const u=t=>[0,1,2].map(i=>lerp(a[i],b[i],t)),L=hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2]);K.tube([a,u(.5),b],r*.42,8,DK,M.metal,{cap:1});
 for(const[ox,oz]of[[r*.72*side,.2*r],[-.5*r*side,-.6*r]]){const o=(p)=>[p[0]+ox,p[1],p[2]+oz];K.tube([o(u(.06)),o(u(.5))],r*.24,7,MD,M.metal);K.tube([o(u(.45)),o(u(.94))],r*.14,6,0xb8bcc4,M.metal)}
 for(const t of[.05,.5,.95]){const p=u(t);K.tube([[p[0],p[1]+r*.16,p[2]],[p[0],p[1]-r*.16,p[2]]],r*.95,12,t===.5?MD:DK,M.metal,{cap:1})}
 for(const t of[.28,.72]){const p=u(t);K.tube([[p[0],p[1]+r*.1,p[2]],[p[0],p[1]-r*.1,p[2]]],r*.6,10,lamp,M.glow)}
 // cut lines hanging out
 for(let i=0;i<3;i++){const q=i*2.1+.6,p=u(.12+i*.07),o=[Math.cos(q)*r,0,Math.sin(q)*r];K.tube([[p[0]+o[0]*.4,p[1],p[2]+o[2]*.4],[p[0]+o[0]*1.5,p[1]-L*.08,p[2]+o[2]*1.5],[p[0]+o[0]*1.9,p[1]-L*.24,p[2]+o[2]*1.7]],r*.13,5,i%2?0xc23a2e:DK,M.cloth)}};
const stub=G.frameStub=(K,p,o,r,lamp)=>{const n=hyp(...o)||1,O=o.map(v=>v/n),q=k=>[0,1,2].map(i=>p[i]+O[i]*k);K.tube([q(-r*.4),q(r*.5)],r*.62,9,DK,M.metal,{cap:1});K.tube([q(r*.5),q(r*.62)],r*.5,9,lamp,M.glow,{cap:1});for(let i=0;i<3;i++){const a=i*2.09+.4,e=[Math.cos(a)*r*.55,Math.sin(a)*r*.55,0];K.tube([q(0).map((v,k)=>v+e[k]),q(r*(1.1+.5*i)).map((v,k)=>v+e[k]*1.6)],r*.16,6,i?MD:0xb8bcc4,M.metal,{cap:1})}for(let i=0;i<2;i++){const a=i*3+.9,e=[Math.cos(a)*r*.4,Math.sin(a)*r*.4,0];K.tube([q(r*.3).map((v,k)=>v+e[k]),q(r*1.2).map((v,k)=>v+e[k]*2-(k===1?r*.5:0)),q(r*1.5).map((v,k)=>v+e[k]*2.4-(k===1?r*1.6:0))],r*.1,5,i?0xc23a2e:DK,M.cloth)}};
const fA=(q,r=.03)=>(s,j,l)=>{const x=q*j.d.shw;s.p(q>0?B.fL:B.fR,K=>bone(K,[x,j.ey+.01,0],[x,j.wy+.01,0],r,l,q))};
const fS=(q,r=.036)=>(s,j,l)=>{const x=q*j.d.hw;s.p(q>0?B.sL:B.sR,K=>bone(K,[x,j.ky,0],[x,j.ank+.02,0],r,l,q))};
const fH=(P,O,r=.022)=>(s,j,l)=>s.p(B.hd,K=>{for(const p of P)stub(K,[p[0],j.hd+p[1],p[2]],O||[p[0]*4,.4,-.2],r,l)});
const ribs=(x0,x1,z,r=.012)=>(s,j,l)=>s.p(B.hip,K=>{for(let i=0;i<4;i++){const x=lerp(x0,x1,i/3);K.tube([[x*.6,j.hy-.06,z*.6],[x,j.hy-.2,z],[x*1.12,j.hy-.3-.05*(i%2),z*1.05]],r,7,i%2?DK:MD,M.metal,{cap:1})}K.tube([[x0*.95,j.hy-.17,z*.98],[(x0+x1)/2,j.hy-.17,z*1.12],[x1*.95,j.hy-.17,z*.98]],r*.8,6,l,M.glow)});
const FR={shan:{gauR:fA(-1,.05),skirt:ribs(-.24,.24,.16,.016),halo:fH([[-.17,.12,-.06],[-.12,.28,-.06],[0,.34,-.06]],null,.028)},
 sang:{gauL:fA(1),knee:fS(-1),lamp:fH([[0,.22,0]],[0,1,0],.05)},pan:{gauR:fA(-1,.06),knee:fS(1,.06),horn:fH([[.13,.13,.02]],[1,.4,0],.04)},
 yan:{wingR:(s,j,l)=>s.p(B.ch,K=>{for(let i=0;i<3;i++)stub(K,[-.12,j.sy-.04*i,-.07],[-1,.2-.4*i,-.5],.024,l)}),wingL:(s,j,l)=>s.p(B.ch,K=>{for(let i=0;i<3;i++)stub(K,[.12,j.sy-.04*i,-.07],[1,.2-.4*i,-.5],.024,l)}),antenna:fH([[.03,.22,.02],[-.03,.22,.02]],[0,1,.2],.016)},
 kong:{gauR:fA(-1,.036),knee:fS(1,.04),helm:fH([[0,.2,-.02]],[0,1,-.3],.04)}};
G.PARTFRAME=FR;Object.assign(G.GK,{fA,fS,fH,ribs,J});
// ---------------- building
G.buildBody=id=>{const C=G.CAST[id],pk=C.pack||id,s=new S(C.dim,G.PACK&&G.PACK[pk]?pk:null),wh=C.mk(s),hw_=G.headFit(s,id),wi=G.WP[C.wp](s,C.wpo||{}),b=s.k.single,n1=b.n,j=J(s),sel=C.parts||SEL[id],fr=C.frames||FR[id]||{};
 if(sel){const cb=new Int8Array(NB).fill(-1);(s.ch||[]).forEach((c,i)=>{for(let k=0;k<c.n;k++)cb[c.base+k]=i});
  for(const n in sel){const f=sel[n],k=s.parts[n]=s.parts[n]||Object.keys(s.parts).length+1,hit=new Uint8Array(n1);for(let i=0;i<n1;i++){if(s.bp[i])continue;const b0=s.b[i*3];if(f(b0,b.p[i*3],b.p[i*3+1],b.p[i*3+2],cb[b0],j))hit[i]=1}
   // whole triangles only, so that no edge is left hanging between a part and the rest
   const ix=b.ix,no=new Uint8Array(n1);for(let r=0;r<2;r++)for(let i=0;i<ix.length;i+=3){const a=ix[i],c=ix[i+1],d=ix[i+2];if(hit[a]+hit[c]+hit[d]!==3)no[a]=no[c]=no[d]=1}for(let i=0;i<n1;i++)if(hit[i]&&!no[i])s.bp[i]=k}}
 const l=G.LAMPC[id]||0xffb060;for(const n in fr)s.core(n,()=>fr[n](s,j,l));if(!C.lampC)C.lampC=hex(l).map(v=>v*2.2);
 const mesh=s.mesh();return{mesh,wi,wh,C,ch:s.ch||[],face:s.face,parts:s.parts}};
}
