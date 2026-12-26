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
 yan:{wingR:(b,x,y,z)=>x<-.13&&z<-.05&&b!==2&&b!==B.fR&&b!==B.hR,wingL:(b,x,y,z)=>x>.13&&z<-.05&&b!==2&&b!==B.fL&&b!==B.hL,antenna:(b,x,y,z,i,j)=>b===2&&y>j.hd+.22},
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
const build=id=>{const C=G.CAST[id],pk=C.pack||id,s=new S(C.dim,G.PACK&&G.PACK[pk]?pk:null),wh=C.mk(s),hw_=G.headFit(s,id),wi=G.WP[C.wp](s,C.wpo||{}),b=s.k.single,n1=b.n,j=J(s),sel=C.parts||SEL[id],fr=C.frames||FR[id]||{};
 if(sel){const cb=new Int8Array(NB).fill(-1);(s.ch||[]).forEach((c,i)=>{for(let k=0;k<c.n;k++)cb[c.base+k]=i});
  for(const n in sel){const f=sel[n],k=s.parts[n]=s.parts[n]||Object.keys(s.parts).length+1,hit=new Uint8Array(n1);for(let i=0;i<n1;i++){if(s.bp[i])continue;const b0=s.b[i*3];if(f(b0,b.p[i*3],b.p[i*3+1],b.p[i*3+2],cb[b0],j))hit[i]=1}
   // whole triangles only, so that no edge is left hanging between a part and the rest
   const ix=b.ix,no=new Uint8Array(n1);for(let i=0;i<ix.length;i+=3){const a=ix[i],c=ix[i+1],d=ix[i+2];if(hit[a]+hit[c]+hit[d]!==3)no[a]=no[c]=no[d]=1}for(let i=0;i<n1;i++)if(hit[i]&&!no[i])s.bp[i]=k}}
 const l=G.LAMPC[id]||0xffb060;for(const n in fr)s.core(n,()=>fr[n](s,j,l));if(!C.lampC)C.lampC=hex(l).map(v=>v*2.2);
 const mesh=s.mesh();return{mesh,wi,wh,C,ch:s.ch||[],face:s.face,parts:s.parts}};
// Transfer one immutable bind pose. Each instance keeps its own uniforms and rig.
const bodies=new Map(),jobs=new Map();
let worker,busy,hinting,nextHint,local=typeof Worker==='undefined';
G.bakeBody=id=>{const b=build(id),{wi,wh,ch,face,parts,C}=b,g=b.mesh.geometry,s=g.boundingSphere;
  const attrs=Object.entries(g.attributes).map(([k,a])=>[k,a.array,a.itemSize,a.normalized]);
  return {data:{wi,wh,ch,face,parts,points:G.partInfo(b)},lamp:C.lampC,shade:face&&G.faceShade?G.faceShade(g,face.rect).image.data:null,attrs,index:g.index.array,meta:g.userData,range:g.drawRange,sphere:[s.center.x,s.center.y,s.center.z,s.radius]}};
G.buildBody=id=>{const d=bodies.get(id);if(!d)return build(id);
  const C=G.CAST[id],pk=C.pack||id,s=new S(C.dim,G.PACK[pk]?pk:null);
  // Let the current rig install its own material, outline and draw callbacks.
  const mesh=s.mesh(),g=mesh.geometry;if(!C.lampC)C.lampC=d.lamp;
  for(const[k,a,n,u]of d.attrs)g.setAttribute(k,new THREE.BufferAttribute(a,n,u));
  g.setIndex(new THREE.BufferAttribute(d.index,1));Object.assign(g.userData,d.meta);g.setDrawRange(d.range.start,d.range.count);
  const[x,y,z,r]=d.sphere;g.boundingSphere=new THREE.Sphere(V3(x,y,z),r);
  if(d.shade){const n=Math.sqrt(d.shade.length/4),t=new THREE.DataTexture(d.shade,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;g.userData.shade=t}
  return {...d.data,mesh,C}};
const closeWorker=()=>{worker?.terminate();worker=null;hinting=false;nextHint=undefined};
const fallback=()=>{closeWorker();local=true;busy=null;for(const j of jobs.values()){j.image?.close();j.done()}jobs.clear()};
const pump=()=>{if(busy||local)return;if(!jobs.size)return;/* it stays for good: a new one would fetch every script again, and maybe a newer version than this page runs */
  busy=jobs.keys().next().value;
  try{if(!worker){const src=Array.from(document.scripts,s=>s.getAttribute('src')||''),at=n=>src.findIndex(u=>u.split('?')[0]===n);worker=new Worker(src[at('main.js')]);worker.onerror=e=>{e.preventDefault();fallback()};worker.onmessageerror=fallback;
      worker.onmessage=({data:{id,body,pixels,hinted}})=>{
        if(hinted){hinting=false;const h=nextHint;nextHint=undefined;if(h!==undefined)G.hintBody(h);return}
        const job=jobs.get(id);
        if(pixels&&!job?.layers){if(job&&!G.IMG['lix-tex'])G.IMG['lix-tex']=pixels;else pixels.close()}
        if(job){if(body)bodies.set(id,body);job.image?.close();jobs.delete(id);job.done(job.layers?pixels:null)}busy=null;pump()};
      const list=src.slice(at('three.js'),at('dragon.js')+1);
      worker.postMessage({list:[...list,src[at('parts.js')]],pack:G.PACK})}
    const {image,layers}=jobs.get(busy);worker.postMessage({id:busy,image,layers},image?[image]:[])}catch{fallback()}};
const enqueue=(id,image,layers)=>{if(local||bodies.has(id)||jobs.has(id)){image?.close();return jobs.get(id)?.promise}
  const j={image,layers};j.promise=new Promise(r=>j.done=r);jobs.set(id,j);pump();return j.promise};
// Reuse the unmounted doll's bind pose instead of baking the same preview again.
let offered,expiry;
const forget=()=>{clearTimeout(expiry);offered=null};
G.offerPose=id=>{forget();const body=bodies.get(id);if(body){offered={id,body};expiry=setTimeout(forget,15000)}};
// Collapse rapid route changes. A real entry can jump ahead of the next preview.
G.hintBody=id=>{if(offered&&offered.id===id)return;forget();if(!worker||busy)return;const hint=id&&!bodies.has(id)?id:null;
  if(hinting){nextHint=hint;return}hinting=!!hint;worker.postMessage({hint})};
G.prepareBodies=ids=>{if(offered&&ids.includes(offered.id))bodies.set(offered.id,offered.body);forget();return Promise.all(ids.map(id=>enqueue(id)))};
// A failed or absent worker leaves the reserve cast to the page, after wardrobe upload.
G.stageReserve=id=>{if(bodies.has(id))return false;bodies.set(id,G.bakeBody(id));return true};
G.prepareNormal=(id,layers)=>!local&&self.createImageBitmap&&self.OffscreenCanvas?enqueue(id,null,layers):null;
G.prepareDye=async()=>{const im=G.IMG['li-tex'];if(local||!im||G.IMG['lix-tex']||!self.createImageBitmap||!self.OffscreenCanvas)return;
  try{await enqueue('dye',await createImageBitmap(im))}catch{}};
G.keepBodies=ids=>{for(const id of bodies.keys())if(!ids.includes(id))bodies.delete(id);
  for(const[id,j]of jobs)if(!j.layers&&!ids.includes(id==='dye'?'lix':id)){jobs.delete(id);j.image?.close();j.done()}};
}
