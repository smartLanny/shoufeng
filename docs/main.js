// Boot, camera, loop
'use strict';
if(typeof document==='undefined'){
  // Worker entry. Geometry uses the same generators and index order as the page.
  let dye,preview;
  self.onmessage=({data:{list,pack,id,image,layers,hint}})=>{
    if(list){const i=list.findIndex(u=>u.split('?')[0]==='art.js');importScripts(...list.slice(0,i));G.PACK=pack;importScripts(...list.slice(i+1));dye=G.wear;G.wear=()=>null;return}
    // Keep at most one unuploaded pose in the idle worker, until the card opens.
    if(hint!==undefined){preview=null;if(hint){try{preview={id:hint,body:G.bakeBody(hint)}}catch{}self.postMessage({hinted:true})}return}
    if(layers)return (async()=>{let nm,sm;try{nm=await G.webp(layers[0]);sm=await G.webp(layers[1]);
        const pixels=G.packNormal(nm,sm,new OffscreenCanvas(nm.width,nm.height)).transferToImageBitmap();self.postMessage({id,pixels},[pixels])}
      catch{self.postMessage({id})}finally{nm?.close();sm?.close()}})();
    if(image){
      // Run the existing wardrobe's dye pass on a worker canvas.
      try{self.document={createElement:()=>new OffscreenCanvas(1,1)};G.IMG['li-tex']=image;dye('lix');
        const pixels=G.IMG['lix-tex'].transferToImageBitmap();self.postMessage({id,pixels},[pixels])}
      catch{self.postMessage({id})}finally{image.close();G.IMG={};delete self.document}return}
    try{const ready=preview?.id===id&&preview.body;preview=null;const body=ready||G.bakeBody(id);self.postMessage({id,body},[body.index.buffer,...body.attrs.map(a=>a[1].buffer)])}
    catch{self.postMessage({id})}};
}else{
const T=THREE,U=G.U,$=i=>document.getElementById(i);G.time=0;G.D=null;G.mode='load';G.paused=false;
let slowT=0,slowK=1,stopT=0;G.slow=(k,t)=>{slowK=k;slowT=t};G.stop=t=>{stopT=Math.max(stopT,t)};G.buzz=p=>{try{if(G.sv.buzz!==0&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
// ---- save
const KEY='shoufeng.save.v1';const fresh=()=>({v:1,got:[],xp:0,up:{grind:0,hp:0,wrist:0,drinks:0},gift:null,tut:{},hard:{},best:{},rush:0,rushT:0,full:0,small:0,vm:.7,vs:.9,q:0,buzz:1,end:0});
G.sv=fresh();try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===1){const f=fresh();G.sv=Object.assign(f,s,{up:Object.assign(f.up,s.up)})}}catch(e){}
G.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G.sv))}catch(e){}};G.wipe=()=>{G.sv=fresh();G.save()};
G.stat=()=>{const u=G.sv.up;return{grind:1+.09*u.grind,hp:100+12*u.hp,wrist:1+.14*u.wrist,drinks:2+Math.min(3,u.drinks)}};
// she starts as the round one; the rest of her has to be won, and may be put away again
G.heroId=()=>G.sv.full&&!G.sv.small?'li':'liq';
// ---- camera: the duel's own camera lives in cam.js; menus use the same state
const CS=G.CS,cp=CS.cp,ct=CS.ct,tp=V3(),tt=V3(),tm2=V3();let mt=0;
// ---- title and bench: she stands in the world
let doll=null,want=null,serial=0,actors=[],incoming=[],staging=false,compiling=null;
const trim=()=>{const ids=[...actors,...incoming,...(doll?[doll.id]:[]),...(want?[want]:[])];G.keepArt(ids);G.keepBodies(ids)};
const prepare=(ids,current)=>Promise.all([G.needArt(...ids).then(async()=>{
  if(ids.includes('lix'))await G.prepareDye();if(current)await G.stageArt(ids,current);return true},
  e=>{console.warn('Art unavailable',e);return false}),G.prepareBodies(ids)]).then(([ok])=>ok);
const clearDuel=()=>{if(G.D){G.D.dispose();G.D=null}actors=[]};
const clearDoll=()=>{if(doll)doll.free();doll=G.doll=null};
G.setDoll=(on,id=G.heroId(),defer=false)=>{
  if(compiling){const n=++serial;return compiling.then(()=>n===serial&&G.setDoll(on,id,defer))}
  want=on?id:null;
  if(!on){clearDoll();trim();return}
  const n=++serial;if(incoming.length)G.ui.veil(false,true);incoming=[];staging=false;
  trim();if(defer||!G.artReady(id)){const current=()=>n===serial&&want===id&&(typeof defer!=='function'||defer());
    return prepare([id],current).then(ok=>{if(ok&&current()){
        if(typeof defer==='function'&&doll&&doll.id!==id)G.offerPose(doll.id);showDoll(id);
        // A redraw may precede the next tick. Publish a posed doll with the card.
        if(defer){if(typeof defer==='function')G.cutCam();camMenu(0);G.cam.updateProjectionMatrix();G.cam.updateMatrixWorld()}return true}
      if(n===serial)want=null;trim();return false})}
  showDoll(id);return true};
const showDoll=id=>{want=id;if(G.D){clearDuel();G.clearFx();G.mode='menu'}if(doll&&doll.id!==id)clearDoll();trim();
  if(!doll){const hero=id==='li'||id==='liq';doll=new G.Man(id,hero?null:G.foeById(id));doll.yaw=hero?.95:.32;doll.own.uKeen.value=hero?0:1;if(hero)doll.own.uHeat.value.set(.35,1.5,2.9,.4)}G.doll=doll;trim()};
function camMenu(dt){mt+=dt;const c=G.cam,land=innerWidth>innerHeight*1.05,t=mt,big=doll&&doll.def&&doll.def.giant,s=big?2.5:1;const a=.18+Math.sin(t*.16)*.16;const r=(land?4.2:4.9)*s,sx=land?1.05*s:0;c.fov=land?36:42;tp.set(Math.sin(a)*r+Math.cos(a)*sx*-1,(land?1.25:1.25)*s+Math.sin(t*.21)*.05,Math.cos(a)*r+Math.sin(a)*sx);tt.set(Math.cos(a)*sx*-1,(land?1.05:G.menuLow?1.12:.98)*s,Math.sin(a)*sx);if(doll&&doll.id==='liq'){tt.y-=.46;tp.y-=.2;tp.x-=(tp.x-tt.x)*.2;tp.z-=(tp.z-tt.z)*.2}if(CS.cut){cp.copy(tp);ct.copy(tt);CS.cut=false}else{cp.lerp(tp,1-Math.exp(-4*dt));ct.lerp(tt,1-Math.exp(-4*dt))}c.position.copy(cp);c.lookAt(ct);
  if(doll){doll.sv=2;doll.y=G.arena&&G.arena.water?G.arena.water.y-.004:0;doll.own.uHeat.value.w=.45+.12*Math.sin(t*1.1);doll.draw(dt,doll.def?doll.def.idle:MENU,8)}}
const menuL={x:1.5,y:2.1,z:2.4,r:5.5,c:[1.0,1.1,1.3]};
const MENU=G.mkP([-.16,-.62,.2],[-.12,-.95,.28],[-.02,.12,.02],[.03,-.02,0],[0,.06,.03],.12,{hd:[.02,-.5,.05],lh:[.2,-.5,.12]});
// ---- fights
const progress=x=>{G.ui.veilP(x);return new Promise(r=>setTimeout(r,8))};
const arrive=async(n,ids,arena)=>{incoming=ids;want=null;const current=()=>n===serial;
  trim();const cover=G.arenaId!==arena;
  const [ok]=await Promise.all([prepare(ids),cover&&G.ui.veil(true)]);if(compiling)await compiling;if(!current()){trim();return false}
  if(!ok){incoming=[];staging=false;trim();await G.ui.veil(false,true);return false}
  staging=true;clearDuel();clearDoll();G.fixL=G.fixL.filter(l=>l!==menuL);G.clearFx();trim();
  if(cover)await G.loadArena(arena,progress,current);
  await G.stageArt(ids,current);
  for(let i=2;i<ids.length&&current();i++)if(G.stageReserve(ids[i]))await new Promise(r=>setTimeout(r,0));
  if(!current())trim();return current()};
G.startDuel=async(id,o={})=>{const def=G.foeById(id),n=++serial,ids=[o.hero||G.heroId(),id];if(def.twin)ids.push(def.twin);if(id==='long')ids.push('long2');if(id==='lix'&&!ids.includes('li'))ids.push('li');if(id==='shan')ids.push('tao');
  if(!await arrive(n,ids,def.arena)||n!==serial)return false;actors=ids;
  G.D=new G.Duel(def,Object.assign({stat:G.stat(),gift:G.sv.gift,hard:G.sv.hard[id]||0},o));for(const m of[G.D.p,G.D.f])for(let i=0;i<24;i++)m.draw(1/30);/* thrown projectiles use the shared sheet: upload it now, not in the middle of the fight */G.r.initTexture(G.U.uAt.value);G.r.initTexture(G.U.uNm.value);trim();await warm();if(n!==serial)return false;incoming=[];staging=false;G.mode='duel';G.paused=false;stopT=slowT=0;CS.cut=true;G.ui.duel(def,o);G.audio.section(def.id);await G.ui.veil(false);if(n!==serial)return false;if(o.quick)G.ui.fight();return true};
// Poll like compileAsync. A stalled status needs one blocking link check.
// No material can be disposed until the last poll has returned.
const warm=async()=>{const r=G.r;if(!r.extensions.has('KHR_parallel_shader_compile')){r.compile(G.scene,G.cam);G.warmCut();return}
  compiling=Promise.resolve().then(async()=>{const mats=r.compile(G.scene,G.cam),end=performance.now()+160;
    const links=new Set();for(const m of mats)r.properties.get(m).programs?.forEach(p=>links.add(p));
    while(!G.lost&&performance.now()<end){for(const p of links)if(!p?.program||p.isReady())links.delete(p);
      if(!links.size)return;await new Promise(r=>setTimeout(r,8))}
    const gl=r.getContext();if(!G.lost)for(const p of links)if(p.program)gl.getProgramParameter(p.program,gl.LINK_STATUS)});
  try{await compiling}finally{compiling=null}if(!G.lost)G.warmCut()};
G.endDuel=()=>{const n=++serial;if(compiling)return compiling.then(()=>n===serial&&G.endDuel());
  if(incoming.length)G.ui.veil(false,true);incoming=[];staging=false;clearDuel();trim()};
G.toMenu=async()=>{const n=++serial,id=G.heroId();if(!await arrive(n,[id],G.nextFoe().arena)||n!==serial)return false;
  G.fixL.push(menuL);showDoll(id);for(let i=0;i<30;i++)doll.draw(1/30,MENU,20);await warm();if(n!==serial)return false;
  incoming=[];staging=false;G.mode='menu';G.paused=false;slowT=stopT=0;CS.cut=true;G.audio.section('menu');G.ui.menu();await G.ui.veil(false);return n===serial};
// ---- one frame
const sx=V3(),sy=V3(),fw=V3(),o3=V3();
function sun(){const s=G.sun,ext=G.D&&G.D.f.def.giant?11:7.5,cam=s.shadow.camera;if(cam.right!==ext){cam.left=cam.bottom=-ext;cam.right=cam.top=ext;cam.near=1;cam.far=90;cam.updateProjectionMatrix()}fw.copy(G.sunDir);sx.set(fw.z,0,-fw.x).normalize();sy.crossVectors(fw,sx);const D=G.D;o3.set(D?(D.p.x+D.f.x)/2:0,.8,D?(D.p.z+D.f.z)/2:0);const t=ext*2/s.shadow.mapSize.x,a=Math.round(o3.dot(sx)/t)*t,b=Math.round(o3.dot(sy)/t)*t,c=o3.dot(fw);tm2.set(0,0,0).addScaledVector(sx,a).addScaledVector(sy,b).addScaledVector(fw,c);s.target.position.copy(tm2);s.position.copy(tm2).addScaledVector(fw,42);s.target.updateMatrixWorld();s.updateMatrixWorld()}
G.frame=function(dt){G.rdt=dt;let k=1;const D=G.D;if(!G.paused){G.time+=dt;if(slowT>0){slowT-=dt;k=slowK}if(D&&D.waiting)k=Math.min(k,.03);let sd=dt*k;if(stopT>0){stopT-=dt;sd=0}G.dt=sd;
    if(G.mode==='duel'&&D){if(sd>0){const n=sd>.022?2:1;for(let i=0;i<n;i++)D.tick(sd/n)}else if(!G.paused)for(const m of[D.p,D.f]){m.trail.tick(0);m.trail2&&m.trail2.tick(0)}if(sd===0&&!G.paused)D.still(dt);G.ui.tick(dt)}U.uT.value+=dt*Math.max(k,.1);G.fxTick(stopT>0?dt*.35:dt*Math.max(k,.08))}
  if(G.mode==='duel'&&D)G.camDuel(G.paused?0:dt,k,stopT>0);else camMenu(dt);
  sun();const u=G.fin.uniforms,p=D&&D.p;u.hurt.value=damp(u.hurt.value,D&&!D.over?(D.hurtT>0?.8:p.hp<p.hpM*.3?.32:0):0,8,dt);u.desat.value=damp(u.desat.value,D&&D.over==='lose'?.7:D&&D.waiting?.5:.02,6,dt);u.ab.value=damp(u.ab.value,(stopT>0||slowT>0)&&D?.05:0,12,dt);
  G.cam.updateProjectionMatrix();G.cam.updateMatrixWorld();G.render();G.audio.tick()};
let lt=0,acc=0,fc=0,di=0,good=0;const DPR=[2,1.75,1.5,1.25,1];G.resize=()=>{const q=G.sv.q;G.U.uNk.value=q===2?0:.55;G.mirror.q=q===2||di>2?.3:.5;G.aa=q!==2;G.setSize(innerWidth,innerHeight,Math.min(window.devicePixelRatio||1,q===2?1.15:DPR[di]),Math.min(window.devicePixelRatio||1,di>2?2:2.6))};
function adapt(ms){if(G.sv.q!==0||G.mode!=='duel')return;acc+=ms;fc++;if(fc<45)return;const m=acc/fc;acc=fc=0;if(m>20.5&&di<DPR.length-1){di++;good=0;G.resize()}else if(m<13){if(++good>10&&di>0){di--;good=di?-25:-90;G.resize()}}else good=0}
function loop(t){requestAnimationFrame(loop);const ms=Math.min(100,t-lt||16);lt=t;if(document.hidden||G.lost||G.manual||staging)return;adapt(ms);G.frame(Math.min(.05,ms/1000))}
async function boot(){const pr=x=>{G.ui.veilP(x);return new Promise(r=>setTimeout(r,10))},cv=$('c');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();G.lost=true;G.ui.fatal('画面中断了，请重新打开页面。')});
  try{G.initGfx(cv)}catch(e){G.ui.fatal('这个浏览器打不开 3D 画面，换 Safari 或 Chrome 试试。');throw e}
  G.initWater();G.initFx();G.audio.vm=G.sv.vm;G.audio.vs=G.sv.vs;G.resize();addEventListener('resize',G.resize);addEventListener('orientationchange',()=>setTimeout(G.resize,250));document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode==='duel'&&!G.paused)G.ui.pause();if(G.audio.ac)G.audio.ac.suspend()}else if(G.audio.ac)G.audio.ac.resume()});
  const fonts=(async()=>{try{await Promise.race([Promise.all([document.fonts.load('40px SFT','收锋'),document.fonts.load('16px SFB','收锋')]),new Promise(r=>setTimeout(r,1500))])}catch(e){}})(),hero=G.heroId(),art=G.loadArt(),body=prepare([hero]);
  await pr(.1);const [,ok]=await Promise.all([art,body,G.loadArena(G.nextFoe().arena,pr)]);
  if(!ok){G.ui.fatal('画面中断了，请重新打开页面。');return}
  await G.stageArt([hero],()=>true);showDoll(hero);for(let i=0;i<30;i++)doll.draw(1/30,MENU,20);G.mode='menu';
  await Promise.all([fonts,warm()]);G.paintSheet();await pr(.96);
  CS.cut=true;G.ui.menu();G.frame(.016);await G.ui.veil(false);G.ready=true;requestAnimationFrame(loop);const s=document.createElement('script');s.src='sfx.js'+G.VER;s.onload=()=>{s.remove();if(G.audio.on)G.audio.bank()};document.body.appendChild(s)}
const hr=window.claude&&window.claude.hot;if(hr&&hr.snapshot)hr.snapshot(()=>({}));
boot();
}
