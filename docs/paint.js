// Painted things: faces (four expressions each) and the pattern sheet for cloth, armour and signs
'use strict';
{
const T=THREE;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex=(c,rep)=>{const t=new T.CanvasTexture(c);t.flipY=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.colorSpace=T.NoColorSpace;return t};
const rgb=t=>{t.format=T.RGBFormat;t.internalFormat='RGB8';return t};
// A plain VP8 chunk has no alpha. Keep RGBA for all other encodings.
const opaque=u=>u?.startsWith('data:image/webp;base64,')&&atob(u.slice(23,47)).slice(12,16)==='VP8 ';
const copy=(im,cpu=false)=>{const c=cv(im.width,im.height);c.getContext('2d',{willReadFrequently:cpu}).drawImage(im,0,0);return c};
const once=c=>{const t=tex(c);t.onUpdate=()=>{t.onUpdate=null;t.image=null;c.width=c.height=0};return t};
// ---------- faces. Units: 1 = a hundredth of the head size; x to the right, y up from the chin
const S=25.6,EY=9.7,EX=4.15;
const eye=(g,q,p,ex)=>{ // drawn as the eye on the right of the picture, mirrored for the other
  const st=p.eyeS||{},o=st.open??1,tl=st.tilt||0,sq=ex===2?.8:ex===3?.72:1,H=2.35*o*sq,W=st.w||2.45;
  g.save();g.translate(EX,EY);g.rotate((tl)*.12);
  const line=p.line||'#1c1420';
  if(ex===1||(ex===3&&q<0)){ // closed
    g.lineCap='round';g.strokeStyle=line;g.lineWidth=.62;g.beginPath();if(ex===3){g.moveTo(-W*.75,1.0);g.lineTo(W*.75,-.1);g.lineTo(-W*.6,-1.15)}else{g.moveTo(-W,-.35);g.quadraticCurveTo(0,-1.9,W*1.02,-.15)}g.stroke();if(ex===1){g.lineWidth=.42;for(const[a,b,c,d]of[[W*.75,-.65,W*1.2,-1.15],[W*1.0,-.2,W*1.5,-.5]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}}g.restore();return}
  const top=t=>[lerp(-W,W,t),0],flat=st.flat||0; // eye opening
  const path=()=>{g.beginPath();g.moveTo(-W*.98,-.35);g.bezierCurveTo(-W*.8,H*(.95-flat*.35),-W*.25,H*(1.12-flat*.42),W*.2,H*(1.06-flat*.36));g.bezierCurveTo(W*.72,H*(.98-flat*.3),W*.98,H*.55,W,.25);g.bezierCurveTo(W*.92,-H*.55,W*.5,-H*.93,W*.05,-H*.95);g.bezierCurveTo(-W*.45,-H*.95,-W*.8,-H*.6,-W*.98,-.35);g.closePath()};
  g.save();path();g.fillStyle=p.sclera||'#fbf7f7';g.fill();path();g.clip();
  g.fillStyle='rgba(120,120,170,.42)';g.beginPath();g.ellipse(0,H*1.35,W*1.3,H*.85,0,0,TAU);g.fill();
  const ix=-.08,iy=st.iy??.02,rx=(st.rx||1.72)*(ex===3?.86:1),ry=(st.ry||2.24)*(ex===3?.86:1);
  let gr=g.createLinearGradient(0,iy+ry,0,iy-ry);const c=p.iris;gr.addColorStop(0,c[0]);gr.addColorStop(.42,c[1]);gr.addColorStop(.78,c[2]);gr.addColorStop(1,c[3]);g.fillStyle=c[0];g.beginPath();g.ellipse(ix,iy,rx,ry,0,0,TAU);g.fill();g.fillStyle=gr;g.beginPath();g.ellipse(ix,iy,rx*.88,ry*.9,0,0,TAU);g.fill();
  // rays or ring inside, one idea for each of them
  if(p.pupil==='burst'){g.save();g.translate(ix,iy);g.scale(rx,ry);g.strokeStyle=c[4];g.lineWidth=.1;g.lineCap='round';for(let i=0;i<11;i++){const a=i/11*TAU+.2,l=[.74,.6,.8][i%3];g.beginPath();g.moveTo(Math.cos(a)*.3,Math.sin(a)*.3);g.lineTo(Math.cos(a)*l,Math.sin(a)*l);g.stroke()}g.fillStyle=c[5];g.beginPath();g.arc(0,0,.25,0,TAU);g.fill();g.restore()}
  else if(p.pupil==='ring'){g.save();g.translate(ix,iy+.1);g.fillStyle='#07060a';g.beginPath();g.ellipse(0,0,rx*.46,ry*.44,0,0,TAU);g.fill();g.rotate(-.5);g.strokeStyle=c[4];g.lineWidth=.24;g.beginPath();g.ellipse(0,0,rx*.8,ry*.27,0,0,TAU);g.stroke();g.restore()}
  else{g.fillStyle=c[5];g.beginPath();g.ellipse(ix,iy+.12,rx*.4,ry*.45,0,0,TAU);g.fill();g.fillStyle=c[4];g.globalAlpha=.85;for(let i=0;i<3;i++){g.beginPath();g.ellipse(ix,iy-ry*(.42+.17*i),rx*(.62-.14*i),.1+.05*(2-i),0,0,TAU);g.fill()}g.globalAlpha=1}
  g.fillStyle='rgba(18,10,40,.36)';g.beginPath();g.ellipse(0,H*1.32,W*1.2,H*.72,0,0,TAU);g.fill();
  g.fillStyle='#fff';g.beginPath();g.ellipse(ix-q*.62,iy+ry*.46,.5,.66,q*.35,0,TAU);g.fill();g.globalAlpha=.9;g.beginPath();g.ellipse(ix+q*.6,iy-ry*.42,.25,.32,0,0,TAU);g.fill();g.globalAlpha=1;g.restore();
  // lash line: thick, cut like a brush stroke, with a wing
  g.fillStyle=line;g.beginPath();g.moveTo(-W*1.08,-.5);g.bezierCurveTo(-W*.86,H*(1.0-flat*.34),-W*.28,H*(1.28-flat*.42),W*.2,H*(1.24-flat*.36));g.bezierCurveTo(W*.78,H*(1.16-flat*.3),W*1.08,H*.72,W*1.12,.38);g.lineTo(W*1.62,(st.wing??.55)+.35);g.lineTo(W*1.2,-.12);g.lineTo(W*1.42,-.38);g.lineTo(W*1.02,-.42);g.bezierCurveTo(W*1.0,H*.42,W*.74,H*(.82-flat*.3),W*.2,H*(.9-flat*.34));g.bezierCurveTo(-W*.26,H*(.93-flat*.38),-W*.74,H*(.72-flat*.3),-W*1.08,-.5);g.fill();
  g.strokeStyle=p.lash2||'#6a4048';g.lineCap='round';g.lineWidth=.2;g.beginPath();g.moveTo(-W*.15,-H*.98);g.quadraticCurveTo(W*.55,-H*1.0,W*.9,-H*.45);g.stroke();
  g.strokeStyle=p.crease||'#b5766c';g.lineWidth=.17;g.beginPath();g.moveTo(-W*.6,H*1.46-flat*.7);g.quadraticCurveTo(W*.2,H*1.8-flat*.9,W*.98,H*1.18-flat*.4);g.stroke();
  g.restore()};
const drawFace=(g,p,ex)=>{g.save();g.scale(S,-S);g.translate(10,-20);// now x -10..10, y 0..20
  const skS=p.shade;
  // the shadow the fringe throws, hard-edged
  g.fillStyle=skS;g.beginPath();g.moveTo(-10,20);g.lineTo(-10,11.5);g.quadraticCurveTo(-8.6,11.2,-8,13.2);g.lineTo(-6.4,12.7);g.lineTo(-5.2,14.4);g.lineTo(-2.4,13.9);g.lineTo(-1.2,15);g.lineTo(1.6,14.2);g.lineTo(3.2,14.8);g.lineTo(5.4,13.5);g.lineTo(6.8,13.9);g.lineTo(8,12.4);g.quadraticCurveTo(8.8,11.2,10,11.6);g.lineTo(10,20);g.fill();
  // warm cheeks
  for(const q of[-1,1]){const c=g.createRadialGradient(q*5.6,6.3,0,q*5.6,6.3,2.5);c.addColorStop(0,p.blush||'rgba(240,120,110,.42)');c.addColorStop(1,'rgba(240,120,110,0)');g.fillStyle=c;g.save();g.beginPath();g.rect(-10,0,20,20);g.fill();g.restore();if(p.blushLines){g.strokeStyle='rgba(205,84,80,.6)';g.lineWidth=.14;for(let i=0;i<3;i++){g.beginPath();g.moveTo(q*5.0+i*.55*q,5.9);g.lineTo(q*5.35+i*.55*q,6.8);g.stroke()}}}
  for(const q of[1,-1]){g.save();g.scale(q,1);eye(g,q,p,ex);
    // brow
    const b=p.brow||{},an=(ex===2?-.95:ex===3?.8:(q>0?b.r??b.a??0:b.l??b.a??0)),y=EY+(b.y||4.15)+(ex===2?-.75:ex===3?.35:(q>0?b.ry||0:0));g.fillStyle=p.browC||p.line;g.beginPath();g.moveTo(1.75,y+an*.75);g.quadraticCurveTo(4.1,y+.85-an*.05,6.7,y-.32-an*.6);g.quadraticCurveTo(4.2,y+.32-an*.05,1.75,y-.5+an*.75);g.closePath();g.fill();g.restore()}
  // nose: only its shadow and one line
  g.fillStyle=skS;g.beginPath();g.moveTo(-.1,6.75);g.lineTo(.62,5.8);g.lineTo(-.5,5.7);g.closePath();g.fill();g.fillStyle=p.crease||'#b5766c';g.beginPath();g.ellipse(-.02,5.72,.36,.1,0,0,TAU);g.fill();
  // mouth
  const M=ex===2?'teeth':ex===3?'open':p.mouth||'soft',ln=p.lipC||'#8c3a3c';g.lineCap='round';g.strokeStyle=ln;g.lineWidth=.24;
  if(M==='soft'||ex===1&&M!=='grin'){g.beginPath();g.moveTo(-1.35,3.95);g.quadraticCurveTo(-.6,3.5,0,3.74);g.quadraticCurveTo(.6,3.5,1.35,3.98);g.stroke();g.fillStyle='rgba(225,110,105,.5)';g.beginPath();g.ellipse(0,3.22,.55,.18,0,0,TAU);g.fill()}
  else if(M==='flat'){g.beginPath();g.moveTo(-1.25,3.62);g.quadraticCurveTo(0,3.88,1.25,3.62);g.stroke();g.fillStyle='rgba(200,90,85,.5)';g.beginPath();g.ellipse(0,3.12,.6,.18,0,0,TAU);g.fill()}
  else if(M==='grin'){g.save();g.beginPath();g.moveTo(-2.9,4.9);g.quadraticCurveTo(-.8,3.9,3.3,5.35);g.quadraticCurveTo(2.2,2.15,-.2,2.2);g.quadraticCurveTo(-2.1,2.5,-2.9,4.9);g.closePath();g.fillStyle='#4a0f1c';g.fill();g.clip();g.fillStyle='#fffaf4';const n=9;g.beginPath();g.moveTo(-3.2,5.8);for(let i=0;i<=n;i++){const t=i/n,x=lerp(-2.9,3.3,t),y=lerp(4.9,5.35,t)-Math.sin(t*PI)*.72;g.lineTo(x-.32,y+.1);g.lineTo(x,y-(.72+.25*(i%2)))}g.lineTo(3.8,6);g.fill();g.fillStyle='#d8505c';g.beginPath();g.ellipse(.2,1.9,1.5,.75,0,0,TAU);g.fill();g.restore();g.lineWidth=.3;g.strokeStyle=p.line;g.beginPath();g.moveTo(-3.25,5.15);g.quadraticCurveTo(-.8,3.85,3.65,5.7);g.stroke();g.lineWidth=.16;g.beginPath();g.moveTo(-2.7,4.4);g.quadraticCurveTo(-1.8,2.3,-.2,2.2);g.quadraticCurveTo(2.1,2.15,3.15,4.9);g.stroke()}
  else if(M==='teeth'){g.beginPath();g.moveTo(-1.6,4.25);g.quadraticCurveTo(0,4.7,1.7,4.2);g.quadraticCurveTo(1.35,2.75,0,2.8);g.quadraticCurveTo(-1.35,2.8,-1.6,4.25);g.closePath();g.fillStyle='#fffaf6';g.fill();g.lineWidth=.2;g.stroke();g.lineWidth=.13;g.beginPath();g.moveTo(-1.45,3.6);g.lineTo(1.5,3.55);g.stroke()}
  else{g.beginPath();g.ellipse(.1,3.45,.95,1.05,0,0,TAU);g.fillStyle='#5c1a22';g.fill();g.lineWidth=.18;g.stroke();g.fillStyle='#e07a78';g.beginPath();g.ellipse(.1,2.85,.6,.35,0,0,TAU);g.fill()}
  // marks of her own
  if(p.marks==='whale'){g.fillStyle=p.markC;for(const q of[-1,1])for(let i=0;i<3;i++){g.beginPath();g.ellipse(q*(6.7+i*.62),7.6-i*.85,.27-.04*i,.36-.05*i,q*.4,0,TAU);g.fill()}}
  if(p.marks==='crack'){g.lineJoin='round';for(const[w,c]of[[.55,'rgba(120,30,16,.9)'],[.24,'#ff9a4a']]){g.lineWidth=w;g.strokeStyle=c;const L=P=>{g.beginPath();P.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.stroke()};L([[8.6,9.8],[7.5,7.6],[7.9,6.4],[6.3,4.9],[6.0,3.6],[4.6,2.6]]);L([[7.5,7.6],[6.2,7.0],[5.5,5.9]]);L([[6.3,4.9],[4.9,4.7]]);L([[-7.6,15.6],[-6.5,14.6],[-6.8,13.8]])}}
  if(p.marks==='star'){g.save();g.translate(5.3,5.9);g.fillStyle=p.markC;g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,r=i%2?.22:.85;g.lineTo(Math.cos(a)*r,Math.sin(a)*r*1.2)}g.closePath();g.fill();g.restore()}
  g.restore()};
const FC={};
G.IMG={};G.loadArt=()=>Promise.all(Object.entries(G.ART||{}).map(([n,u])=>{const i=new Image();i.src=u;return i.decode().then(()=>{G.IMG[n]=i}).catch(()=>{})})).then(()=>{G.ART=null});
// Keep compressed sheets for re-entry. Only the current cast owns decoded pixels.
const packed={},loading={},raw={},pending={},normals=new Map(),recent=new Set();
const pack=id=>G.CAST[id]?.pack||id,source=id=>id==='lix'?'li':id;
const sheets=ids=>new Set(ids.flatMap(id=>id==='long2'?[pack(id),'long']:[pack(id)]).map(source).filter(id=>G.PACK[id]));
const touch=id=>{recent.delete(id);recent.add(id)};
G.ARTOF=(id,o)=>{Object.assign(raw,o);packed[id]=Object.keys(o);touch(id)};
const fetchArt=(id,low=false)=>packed[id]?(touch(id),packed[id]):loading[id]||(loading[id]=new Promise((ok,no)=>{const e=document.createElement('script');if(low)e.fetchPriority='low';e.src='art/'+id+'.js'+G.VER;e.onload=()=>{e.remove();packed[id]?ok(packed[id]):no(Error('Missing art: '+id))};e.onerror=()=>{e.remove();no(Error('Could not load '+id))};document.head.appendChild(e)}).finally(()=>{delete loading[id]}));
const names=ids=>{const out=new Set();for(const id of ids){const k=pack(id),src=source(k),face=id==='long2'?'long':id;
  if(!WR.has(k)){out.add(src+'-tex');if(!normals.has(src)){out.add(src+'-nrm');out.add(src+'-shd')}}
  if(!FC[face])out.add('face-'+face)}return [...out].filter(n=>raw[n])};
G.webp=u=>{const s=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
    return createImageBitmap(new Blob([a],{type:'image/webp'}))};
// Blob decoding avoids an extra full-size canvas. Keep the CPU draw for Image fallback.
const decode=async n=>{if(self.createImageBitmap&&(n.startsWith('face-')||n.endsWith('-tex')&&opaque(raw[n]))){try{G.IMG[n]=await G.webp(raw[n]);return}catch{}}
  const i=new Image();i.src=raw[n];await i.decode();G.IMG[n]=n.endsWith('-tex')?copy(i,true):i};
const pair=async(n,s)=>{const pixels=await G.prepareNormal(n,[raw[n],raw[s]]);
  if(!pixels)return settle([decode(n),decode(s)]);
  try{normals.set(n.slice(0,-4),rgb(once(copy(pixels))))}finally{pixels.close()}};
const read=n=>{if(G.IMG[n]||pending[n])return pending[n];
  if(n.endsWith('-nrm')){const s=n.slice(0,-4)+'-shd';return pending[n]=pending[s]=pair(n,s).finally(()=>{delete pending[n];delete pending[s]})}
  return pending[n]=decode(n).finally(()=>{delete pending[n]})};
G.artReady=id=>[...sheets([id])].every(k=>packed[k])&&names([id]).every(n=>G.IMG[n]);
let prefetch,live=new Set();
const reads=new Set();
// Selecting a route can fetch several sheets without ever mounting a doll.
const prune=()=>{let left=3;for(const id of [...recent].reverse()){
  if(live.has(id)||loading[id]||[...reads].some(r=>r.has(id))||packed[id].some(n=>pending[n]||G.IMG[n]))continue;
  if(left-->0)continue;for(const n of packed[id])delete raw[n];delete packed[id];recent.delete(id)}};
G.prefetchArt=(def,active)=>{clearTimeout(prefetch);if(!def||navigator.connection?.saveData)return;
  prefetch=setTimeout(()=>{if(document.hidden||!active())return;
    const ids=[def.id];if(def.twin)ids.push(def.twin);if(def.id==='long')ids.push('long2');
    for(const id of sheets(ids))if(packed[id])touch(id);else fetchArt(id,true).then(prune,()=>{})},300)};
// Settle sibling reads before eviction, even if a pack is missing or corrupt.
const settle=async list=>{const failed=(await Promise.allSettled(list)).find(r=>r.status==='rejected');if(failed)throw failed.reason};
G.needArt=async(...ids)=>{const files=sheets(ids);reads.add(files);try{await settle([...files].map(async id=>{try{await fetchArt(id)}catch{await fetchArt(id)}}));await settle(names(ids).map(read))}finally{reads.delete(files);prune()}};
G.keepArt=ids=>{const wear=new Set(ids.map(pack)),files=new Set([...wear].map(source)),faces=new Set(ids);
  if(wear.has('long2'))faces.add('long');
  // The common sheet is uploaded lazily by unpainted bodies and projectiles.
  if(!G.D&&ids.every(id=>G.PACK[pack(id)])){G.U.uAt.value?.dispose();G.U.uNm.value?.dispose()}
  for(const[id,w]of WR)if(!wear.has(id)){w.uAt.value.dispose();WR.delete(id)}
  for(const id in FC)if(!faces.has(id)){FC[id].dispose();delete FC[id]}
  for(const[id,t]of normals)if(!files.has(id)){t.dispose();normals.delete(id)}
  const keep=names(ids);for(const n in G.IMG)if(raw[n]&&!keep.includes(n)){const c=G.IMG[n];if(c instanceof HTMLCanvasElement)c.width=c.height=0;else c.close?.();delete G.IMG[n]}
  const dye=G.IMG['lix-tex'];if(dye&&(WR.has('lix')||!wear.has('lix'))){if(dye.close)dye.close();else if(dye.width)dye.width=dye.height=0;
    if(wear.has('lix'))G.IMG['lix-tex']={width:0,height:0};else delete G.IMG['lix-tex']}
  delete G.IMG['lix-nrm'];delete G.IMG['lix-shd'];
  live=sheets(ids);prune()};
G.faceTex=p=>{if(FC[p.id])return FC[p.id];const im=G.IMG['face-'+p.id];if(im)return FC[p.id]=once(copy(im));const c=cv(1024,1024),g=c.getContext('2d');for(let e=0;e<4;e++){const x=(e&1)*512,y=(e>1?1:0)*512;g.save();g.beginPath();g.rect(x,y,512,512);g.clip();g.translate(x,y);drawFace(g,p,e);g.restore()}return FC[p.id]=tex(c)};
// Reuse uploaded faces before a model adapter tries to draw on released pixels.
G.actorFace=p=>FC[p.id]||G.faceTex(p);
// Upload before the first visible frame, including the second phase.
G.stageArt=async(ids,current)=>{for(const id of ids){
  if(!current())return;const k=pack(id),face=id==='long2'?'long':id;
  if(G.PACK[k]&&!WR.has(k)){const src=source(k);
    const nm=normals.get(src)||normal(src);if(nm.image){G.r.initTexture(nm);await new Promise(r=>setTimeout(r,0));if(!current())return}
    const w=G.wear(k);G.r.initTexture(w.uAt.value);await new Promise(r=>setTimeout(r,0))}
  if(!current())return;
  if(!FC[face]&&G.IMG['face-'+face]){G.r.initTexture(G.faceTex({id:face}));await new Promise(r=>setTimeout(r,0))}}};
G.drawFace=drawFace;
// ---------- pattern sheet
const ts={},rows=[];let nx=0,ny=0,rh=0,idn=1;const AW=2048,AH=1536;
const tile=(name,w,h,rx,ry,glow,fn)=>{if(nx+w>AW){nx=0;ny+=rh;rh=0}rows.push([idn,nx,ny,w,h,rx,ry,glow,fn]);ts[name]=idn++;nx+=w;rh=Math.max(rh,h)};
const ink='#171420';
const wavy=(g,w,y,a,n,ph=0)=>{for(let i=0;i<=w;i+=4)g.lineTo(i,y+Math.sin((i/w*n+ph)*TAU)*a)};
// v runs up: canvas is flipped, so y=0 of the picture is the top edge v=1
tile('hem',512,256,2,1,0,(g,w,h)=>{ // navy skirt: folds, two white bands, a line of waves
  g.strokeStyle='rgba(8,12,40,.55)';for(let i=0;i<14;i++){const x=(i+.5)/14*w;g.lineWidth=2+(i%3);g.beginPath();g.moveTo(x,h*(.12+.2*(i%2)));g.quadraticCurveTo(x+4,h*.5,x-6+(i%4)*4,h*.66);g.stroke()}
  for(let r=0;r<4;r++)for(let i=-1;i<9;i++){const x=(i+(r%2)*.5+.5)*w/8,y=h*(.765+.082*r);if(r===0&&i%3===1)continue;for(const[q,c]of[[34,'#e6f4fd'],[29,'#2e66dc'],[23,'#e6f4fd'],[18,'#2e66dc'],[12,'#e6f4fd'],[7,'#2e66dc']]){g.fillStyle=c;g.beginPath();g.arc(x,y,q,PI,TAU);g.lineTo(x+q,y+30);g.lineTo(x-q,y+30);g.fill()}}g.fillStyle='#1a2150';g.fillRect(0,h*.955,w,h*.05)});
tile('apron',256,256,1,1,0,(g,w,h)=>{g.strokeStyle='rgba(70,96,150,.55)';g.lineWidth=2.5;for(let i=1;i<7;i++){const x=i/7*w;g.beginPath();g.moveTo(x*.86+w*.07,h*.04);g.quadraticCurveTo(x,h*.4,x+(i-3.5)*5,h*(.55+.12*(i%2)));g.stroke()}
  // a small spouting whale, sewn on
  g.save();g.translate(w*.5,h*.72);g.scale(.8,.8);g.fillStyle='#2a5cb4';g.beginPath();g.moveTo(-46,4);g.bezierCurveTo(-44,-34,14,-36,30,-6);g.bezierCurveTo(38,4,46,-2,50,-16);g.bezierCurveTo(40,-20,38,-30,44,-34);g.bezierCurveTo(50,-32,56,-28,56,-22);g.bezierCurveTo(62,-28,70,-28,74,-24);g.bezierCurveTo(70,-14,64,-12,58,-12);g.bezierCurveTo(54,24,20,34,-10,32);g.bezierCurveTo(-34,30,-46,20,-46,4);g.fill();g.fillStyle='#eaf4fc';g.beginPath();g.moveTo(-45,8);g.bezierCurveTo(-20,16,6,16,26,10);g.bezierCurveTo(10,30,-34,34,-45,8);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-28,-3,4,0,TAU);g.fill();g.strokeStyle='#5fb8e8';g.lineWidth=5;g.lineCap='round';for(const q of[-1,1]){g.beginPath();g.moveTo(-14,-36);g.quadraticCurveTo(-14+q*4,-56,-14+q*18,-50);g.stroke()}g.restore()});
tile('groove',256,512,1,1,0,(g,w,h)=>{g.fillStyle='#a4eefc';g.fillRect(0,0,w,h);g.strokeStyle='#3f74d0';g.lineWidth=5;for(let i=0;i<15;i++){const y=(i+.4)/15*h;g.beginPath();g.moveTo(0,y-9);g.quadraticCurveTo(w*.5,y+15,w,y-9);g.stroke()}});
tile('burst',256,256,1,1,0,(g,w,h)=>{g.translate(w/2,h/2);for(const[n,R,c,o]of[[8,.44,'#b84c22',.4],[8,.36,'#f0a060',0]])for(let i=0;i<n;i++){g.save();g.rotate((i+o)/n*TAU);g.fillStyle=c;g.beginPath();g.moveTo(0,-w*.05);g.quadraticCurveTo(w*.13,-w*R*.6,0,-w*R);g.quadraticCurveTo(-w*.13,-w*R*.6,0,-w*.05);g.fill();g.restore()}g.fillStyle='#f4e6d2';g.beginPath();g.arc(0,0,w*.075,0,TAU);g.fill()});
tile('robe',1024,512,1,1,0,(g,w,h)=>{ // black gown: long folds, four sprays of clay flowers
  g.strokeStyle='rgba(8,4,8,.8)';for(let i=0;i<20;i++){const x=(i+.5)/20*w;g.lineWidth=2+(i%3);g.beginPath();g.moveTo(x,h*(.02+.08*(i%3)));g.quadraticCurveTo(x+4,h*.5,x-3+(i%4)*2,h*(.8+.1*(i%3)));g.stroke()}
  const CR='#fee8d0',OR='#ea6430',OD='#a83c18';
  const big=(x,y,R)=>{for(let i=0;i<5;i++){g.save();g.translate(x,y);g.rotate(i/5*TAU);g.fillStyle=OR;g.strokeStyle=OD;g.lineWidth=R*.05;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-R*.75,-R*.35,-R*.7,-R*1.08,-R*.12,-R*.98);g.quadraticCurveTo(0,-R*.86,R*.12,-R*.98);g.bezierCurveTo(R*.7,-R*1.08,R*.75,-R*.35,0,0);g.fill();g.stroke();g.restore()}g.strokeStyle=CR;g.lineWidth=R*.07;g.fillStyle=CR;for(let i=0;i<9;i++){const a=i/9*TAU,l=R*(i%2?.4:.48);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();g.beginPath();g.arc(x+Math.cos(a)*l,y+Math.sin(a)*l,R*.065,0,TAU);g.fill()}};
  const small=(x,y,R)=>{g.fillStyle=CR;for(let i=0;i<6;i++){const a=i/6*TAU;g.beginPath();g.ellipse(x+Math.cos(a)*R*.62,y+Math.sin(a)*R*.62,R*.42,R*.33,a,0,TAU);g.fill()}g.fillStyle=OR;g.beginPath();g.arc(x,y,R*.27,0,TAU);g.fill()};
  const bud=(x,y,R,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=OR;g.beginPath();g.moveTo(0,-R);g.quadraticCurveTo(R*.8,0,0,R*.6);g.quadraticCurveTo(-R*.8,0,0,-R);g.fill();g.restore()};
  const leaf=(x,y,l,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=CR;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.34,l,0);g.quadraticCurveTo(l*.5,l*.24,0,0);g.fill();g.restore()};
  const spray=(x,d)=>{g.save();g.translate(x,h);g.scale(d*1.0,1.17);g.strokeStyle=CR;g.lineWidth=3;g.lineCap='round';for(const P of[[[8,-60],[-22,-110],[-13,-142],[4,-190],[-32,-225]],[[20,-70],[40,-85],[43,-117],[36,-150],[24,-172]],[[30,-30],[62,-40],[67,-78]],[[-13,-150],[-40,-170],[-55,-198]]]){g.beginPath();g.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)g.quadraticCurveTo(...P[i],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);g.lineTo(...P[P.length-1]);g.stroke()}
   for(const[a,b,l,t]of[[-20,-92,26,-2.7],[-6,-104,24,-.5],[36,-92,20,-.4],[10,-190,20,-.3],[-12,-198,22,-2.6],[-44,-240,20,-2.2],[-18,-242,20,-1.0],[52,-44,20,-.3],[56,-46,18,-2.5],[-30,-182,18,2.7]])leaf(a,b,l,t);big(7,-47,40);big(-13,-142,33);small(-32,-225,18);small(43,-117,18);bud(67,-80,15,.4);bud(24,-176,14,.1);bud(-55,-202,12,-.4);g.restore()};
  const at=a=>(a-.40)/(TAU-.64)*w;spray(at(.86),1);spray(at(PI-.68),-1);spray(at(PI+.68),1);spray(at(TAU-.82),-1)});
tile('ember',512,512,1,1,1,(g,w,h)=>{const R=RNG(5);g.strokeStyle='#ff8a3a';g.lineCap='round';const br=(x,y,a,l,k)=>{if(k<1||l<8)return;let X=x,Y=y;g.lineWidth=k*1.7;g.beginPath();g.moveTo(X,Y);for(let i=0;i<4;i++){a+=(R()-.5)*.9;X+=Math.cos(a)*l/4;Y+=Math.sin(a)*l/4;g.lineTo(X,Y)}g.stroke();br(X,Y,a+.5+R()*.4,l*.7,k-1);if(R()<.8)br(X,Y,a-.6-R()*.3,l*.6,k-1)};for(let i=0;i<8;i++)br(w*(i+.3+R()*.4)/8,h*.99,-PI/2+(R()-.5)*.5,120+R()*90,4)});
tile('gothic',1024,256,1,1,0,(g,w,h)=>{g.strokeStyle='rgba(12,8,18,.75)';for(let i=0;i<30;i++){const x=(i+.5)/30*w;g.lineWidth=2+(i%2);g.beginPath();g.moveTo(x,h*.02);g.lineTo(x+((i%3)-1)*5,h*(.6+.1*(i%2)));g.stroke()}g.strokeStyle='#fbf3ea';g.lineWidth=5;g.lineJoin='miter';g.beginPath();for(let i=0;i<=64;i++)g.lineTo(i/64*w,h*(i%2?.8:.87));g.stroke()});
tile('stripe',256,256,1,6,0,(g,w,h)=>{g.fillStyle='#f0ede8';g.fillRect(0,h*.5,w,h*.5)});
tile('sock',256,256,1,1,0,(g,w,h)=>{g.fillStyle='#f1f5fa';g.fillRect(0,0,w,h*.12);g.strokeStyle='#2f66b8';g.lineWidth=5;g.beginPath();g.moveTo(0,h*.07);wavy(g,w,h*.07,4,8);g.stroke()});
const panel=(g,w,h,seed,c='rgba(20,18,26,.85)')=>{const R=RNG(seed);g.strokeStyle=c;g.lineWidth=3;const L=P=>{g.beginPath();P.forEach((v,i)=>i?g.lineTo(v[0]*w,v[1]*h):g.moveTo(v[0]*w,v[1]*h));g.stroke()};for(let i=0;i<4;i++){const y=.12+i*.22+R()*.08,x=R();L([[0,y],[x*.5,y],[x*.5+.06,y+.07],[1,y+.07]])}for(let i=0;i<5;i++){const x=R(),y=R()*.7;L([[x,y],[x,y+.2]])}g.fillStyle=c;for(let i=0;i<14;i++){g.beginPath();g.arc(R()*w,R()*h,3,0,TAU);g.fill()}g.globalAlpha=.5;for(let i=0;i<10;i++){g.lineWidth=1.5;const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.3)*16,y+20+R()*50);g.stroke()}g.globalAlpha=1};
tile('panA',512,256,1,1,0,(g,w,h)=>panel(g,w,h,11));tile('panB',512,256,1,1,0,(g,w,h)=>panel(g,w,h,29));
const sign=(n,ch,bg,fg)=>tile(n,128,128,1,1,0,(g,w,h)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.font='108px SFT, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,w/2,h*.53)});
sign('g7','柒','','#1c1a22');sign('gx','信','','#f4f0e8');sign('gc','拆','','#c23a26');sign('gj','界','','#1c1a22');sign('g1','一','','#c23a26');sign('gt','陶','','#f0e4d4');
tile('haz',256,64,1,1,0,(g,w,h)=>{g.fillStyle='#e8a834';g.fillRect(0,0,w,h);g.fillStyle='#1c1a22';for(let i=-1;i<8;i++){g.beginPath();g.moveTo(i*40,h);g.lineTo(i*40+20,h);g.lineTo(i*40+52,0);g.lineTo(i*40+32,0);g.fill()}});
G.TL=ts;
// ---------- the wardrobe of a heroine: her own colour sheet, and one of normals (red, green) with shade (blue)
const WR=new Map();G.TW={};
// Bodies without a wardrobe must reset the ink colour on the shared shader.
G.U.uHk??={value:new T.Vector3()};
G.wearIds=id=>{if(G.TW[id])return G.TW[id];const o={};let k=1;for(const n in G.PACK[id].t)o[n]=k++;return G.TW[id]=o};
G.packNormal=(nm,sm,c)=>{const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(sm,0,0);const S=g.getImageData(0,0,c.width,c.height).data;g.drawImage(nm,0,0);const N=g.getImageData(0,0,c.width,c.height),d=N.data;for(let i=2;i<d.length;i+=4)d[i]=S[i-2];g.putImageData(N,0,0);return c};
const normal=src=>{const nm=G.IMG[src+'-nrm'],c=G.packNormal(nm,G.IMG[src+'-shd'],cv(nm.width,nm.height));
  normals.set(src,rgb(once(copy(c))));c.width=c.height=0;
  delete G.IMG[src+'-nrm'];delete G.IMG[src+'-shd'];return normals.get(src)};
G.wear=id=>{if(typeof window==='undefined')return null;let w=WR.get(id);if(w)return w;const src=source(id),im=G.IMG[id+'-tex'],P=G.PACK[id],At=once(copy(im));if(opaque(raw[src+'-tex']))rgb(At);
  if(!normals.has(src))normal(src);
  const R=Array.from({length:24},()=>new T.Vector4()),Q=Array.from({length:24},()=>new T.Vector4(1,1,0,0)),W=At.image.width,H=At.image.height,I=G.wearIds(id);for(const n in I){const[x,y,w,h]=P.t[n],e=1.5;R[I[n]].set((x+e)/W,1-(y+h-e)/H,(w-2*e)/W,(h-2*e)/H);if(n.startsWith('frill'))Q[I[n]].x=32;if(id==='long2'){if(n==='scale')Q[I[n]].set(4,8,0,0);if(n==='coil')Q[I[n]].set(1,10,0,0)}}
  w={uAt:{value:At},uNm:{value:normals.get(src)},uTR:{value:R},uTP:{value:Q},uPk:{value:1},uHk:{value:new T.Vector3(...hex({li:0x232f7c,lix:0x28324c,liq:0x2c3070,tao:0x7a2810,gen:0x8a5a3e,shuo:0x6a70a8,shen:0x33307e,shang:0x5a2478,long:0x847cb0,long2:0x7a70a8,nuo:0x3a2a80,mu:0x7a3a30,qi:0x3c3a80}[id]||0x101020).map(v=>v*v*.7))},uBl:{value:{liq:.50,li:.55,lix:1,shuo:.6,shen:.4,shang:.6,long2:.6}[id]||1},uHt:{value:new T.Vector4(...(G.HAIR[id]||[1,1,1,0]))},uHs:{value:new T.Vector4(...(G.HAIRS[id]||G.HAIR[id]||[1,1,1,0]))},uHf:{value:I['hair-fringe']??-1},uHd:{value:new T.Vector3(...({shuo:[.62,.64,.70],long:[.65,.63,.66]}[id]||[.66,.63,.60]))},uHe:{value:new T.Vector4(...(e=>[...hex(e[0]).map(v=>v*v),e[1]])(G.HTIP[id]||[0xffffff,0]))},uHc:{value:I['hair-cap']??-1}};WR.set(id,w);return w};
G.paintSheet=()=>{const c=cv(AW,AH),g=c.getContext('2d'),nc=cv(AW/2,AH/2),ng=nc.getContext('2d');ng.fillStyle='rgb(128,128,255)';ng.fillRect(0,0,AW,AH);const nameOf=id=>Object.keys(ts).find(k=>ts[k]===id);for(const[id,x,y,w,h,rx,ry,gl,fn]of rows){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);const im=G.IMG[nameOf(id)],nm=G.IMG[nameOf(id)+'-n'];im?g.drawImage(im,0,0,w,h):fn(g,w,h);g.restore();if(nm)ng.drawImage(nm,x/2,y/2,w/2,h/2);G.U.uTR.value[id].set(x/AW,1-(y+h)/AH,w/AW,h/AH);G.U.uTP.value[id].set(rx,ry,gl,0)}if(ny+rh>AH||idn>24)console.log('sheet overflow',ny+rh,idn);if(G.U.uAt.value)G.U.uAt.value.dispose();G.U.uAt.value=tex(c);if(G.U.uNm.value)G.U.uNm.value.dispose();G.U.uNm.value=rgb(tex(nc));G.sheetC=c;for(const n in ts){delete G.IMG[n];delete G.IMG[n+'-n']}};
}
