// node turn.js 输出目录 id,id: 头部近照，每个人六个角度，镜头都一样，方便放在一起比
const{start,TMP}=require('./lib');const fs=require('fs');const out=process.argv[2]||TMP+'/turn';fs.mkdirSync(out,{recursive:true});
(async()=>{const r=await start({save:{},w:900,h:1200});const meta={};
const save=async(f,d)=>fs.writeFileSync(out+'/'+f,Buffer.from(d.split(',')[1],'base64'));
for(const id of (process.argv[3]||'li,tao,gen,sang,yan,pan,kong,shan').split(',')){
  const v=await r.ev(async id=>{await G.needArt(id);G.setDoll(true,id);const d=G.doll,s=d.s;for(let i=0;i<20;i++)d.draw(1/30,d.def?d.def.idle:undefined,20);
    // modelling pose: every bone at rest
    d.mesh.traverse(o=>o.receiveShadow=false);
    const T=THREE,S=G.scene,vis=[];d.mesh.updateMatrixWorld(true);const keep=new Set();d.mesh.traverse(o=>keep.add(o));for(let p=d.mesh.parent;p;p=p.parent)keep.add(p);S.traverse(o=>{if(o.isMesh&&!keep.has(o)){vis.push([o,o.visible]);o.visible=false}});
    const R=G.r,W=1024,H=1536,rt=new T.WebGLRenderTarget(W,H,{samples:4,colorSpace:T.SRGBColorSpace});const pos=d.mesh.geometry.attributes.position;let y1=0;for(let i=0;i<pos.count;i++)y1=Math.max(y1,pos.getY(i));
    console.log(id,'tris',d.mesh.geometry.index.count/3|0);const h=y1*1.08,cam=new T.OrthographicCamera(-h/3,h/3,h*.97,-h*.03,.01,50);const res={h,views:{}};G.toonLight();const U=G.U;U.uFogK.value=0;U.uShC.value.set(.72,.72,.8);U.uLtC.value.set(1,1,1);U.uKey.value.set(.25,.55,.8);U.uPx.value=.0022;U.uInkK.value=.16;
    const shot=(cam,W,H)=>{const rt=new T.WebGLRenderTarget(W,H,{samples:4});const bg=S.background;S.background=null;R.setRenderTarget(rt);R.setClearColor(0xd8d8d8,1);R.clear();R.render(S,cam);const b=new Uint8Array(W*H*4);R.readRenderTargetPixels(rt,0,0,W,H,b);R.setRenderTarget(null);S.background=bg;rt.dispose();const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=((H-1-y)*W+x)*4,k=(y*W+x)*4;for(let q=0;q<3;q++)im.data[k+q]=Math.pow(b[a+q]/255,1/2.0)*255;im.data[k+3]=255}g.putImageData(im,0,0);return c.toDataURL('image/png')};
    d.own.uFC.value.set(0,1);d.own.uFM.value.set(0,1);const u=d.own.uB.value,fr=d.own.uFR.value,b=6,mt=new T.Matrix4();for(const w of[15,16,17])for(let k=0;k<3;k++)u[w*3+k].set(0,0,0,k===1?.6:0);mt.set(...u[b].toArray(),...u[b+1].toArray(),...u[b+2].toArray(),0,0,0,1).premultiply(d.mesh.matrixWorld);
// the camera sits in the head's own frame, so that every girl is seen from exactly the same sides
const C=new T.Vector3(0,fr.y+fr.w*.42,0).applyMatrix4(mt),V=(x,y,z)=>new T.Vector3(x,y,z).transformDirection(mt),hw=id==='liq'?.62:.27,hc=new T.OrthographicCamera(-hw,hw,hw*1.05,-hw*.95,.01,50);hc.up.copy(V(0,1,0));U.uPx.value=.0011;for(const[n,a]of[['a0',0],['a35',.61],['a65',1.13],['a90',Math.PI/2],['a145',2.53],['a180',Math.PI]]){hc.position.copy(C).addScaledVector(V(Math.sin(a),0,Math.cos(a)),8);hc.lookAt(C);hc.updateMatrixWorld();G.U.uCam.value.copy(hc.position);res.views[n]=shot(hc,900,900)}res.scale=hw*2/900;
for(const[o,b]of vis)o.visible=b;return res},id);
  for(const n in v.views)await save(`${id}-${n}.png`,v.views[n])}
await r.b.close()})()
