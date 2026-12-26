// Boot, camera, loop
'use strict';
{
const T=THREE,U=G.U,$=i=>document.getElementById(i);G.time=0;G.D=null;G.mode='load';G.paused=false;
let sh=0,slowT=0,slowK=1,stopT=0;G.shake=k=>{sh=Math.min(.9,Math.max(sh,k))};G.slow=(k,t)=>{slowK=k;slowT=t};G.stop=t=>{stopT=Math.max(stopT,t)};G.buzz=p=>{try{if(G.sv.buzz!==0&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
// ---- save
const KEY='shoufeng.save.v1';const fresh=()=>({v:1,got:[],xp:0,up:{grind:0,hp:0,wrist:0,drinks:0},gift:null,tut:{},hard:{},best:{},rush:0,rushT:0,vm:.7,vs:.9,q:0,buzz:1,end:0});
G.sv=fresh();try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===1){const f=fresh();G.sv=Object.assign(f,s,{up:Object.assign(f.up,s.up)})}}catch(e){}
G.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G.sv))}catch(e){}};G.wipe=()=>{G.sv=fresh();G.save()};
G.stat=()=>{const u=G.sv.up;return{grind:1+.09*u.grind,hp:100+12*u.hp,wrist:1+.14*u.wrist,drinks:2+Math.min(3,u.drinks)}};
// ---- camera: low behind her right shoulder, the other one always in frame
const cp=V3(),ct=V3(),tp=V3(),tt=V3(),tmp=V3(),tm2=V3();let fov=50,cut=true,roll=0,mt=0;
G.cutCam=()=>{cut=true};
function camDuel(dt){const D=G.D,p=D.p,f=D.f,land=innerWidth>innerHeight*1.05,gi=f.def.giant,[dx,dz]=D.dir(),g=D.gap;let k=6,kt=9;const rx=-dz,rz=dx;// right of the line, seen from behind her
  if(D.mode==='intro'){const u=1-clamp(D.introT/2.6),e=EASE.io(u),h=(gi?4.3:1.5*f.s);const a=lerp(.55,.15,e),r=(gi?7.5:2.5*f.s)*lerp(1,.82,e)*(land?.9:1.18);tp.set(f.x-dx*r*Math.cos(a)+rx*r*Math.sin(a),h*.62+.15,f.z-dz*r*Math.cos(a)+rz*r*Math.sin(a));tt.set(f.x,h*(land?.92:.8),f.z);fov=land?40:44;if(D.introT>2.55)cut=true;if(u>.86){k=7;kt=8;base()}else{k=20;kt=20}}
  else if(D.bind){const b=D.bind,q=b.q;if(q){const L=tm2.copy(f.b).sub(f.a).normalize(),sd=Math.sign(L.x*rx+L.z*rz)||1;const r=(gi?4.5:land?3:4.5);if(!gi)tm2.set(lerp(q.x,(p.x+f.x)/2,.65),q.y,lerp(q.z,(p.z+f.z)/2,.65));else tm2.copy(q);const fx=land?.35:gi?.5:.74,sx=land||gi?.84:.86;tp.set(tm2.x+rx*sd*r*sx+dx*r*fx,Math.max(1.05,q.y+.3),tm2.z+rz*sd*r*sx+dz*r*fx);const o=gi?-.55:.1;tt.set(tm2.x+dx*o,land?1.2:1.1,tm2.z+dz*o);fov=land?42:54;k=9;kt=12}else base()}
  else if(D.over==='win'){const t=D.overT;if(t<4.6){const a=.7+t*.07,r=gi?(land?8:10):(land?2.8:3.7)*f.s,h=gi?3.6:1.25*f.s;tp.set(f.x-dx*r*Math.cos(a)-rx*r*Math.sin(a),h*.8+t*.05,f.z-dz*r*Math.cos(a)-rz*r*Math.sin(a));tt.set(f.x-dx*.2,h*(land?.8:.66),f.z-dz*.2);fov=land?40:46;k=2.6;kt=3}
    else{if(!D.cut2){D.cut2=1;cut=true}const u=t-4.6;if(gi){const r=4.1-Math.min(.5,u*.05);tp.set(p.x+dx*r+rx*(1.1-u*.03),1.35,p.z+dz*r+rz*(1.1-u*.03));tt.set(p.x+rx*.45*(land?-.4:1),land?1.2:1.0,p.z+rz*.45*(land?-.4:1))}
      else{const r=3.35-Math.min(.4,u*.04);tp.set(p.x+dx*r*.62+rx*r*.8,1.5,p.z+dz*r*.62+rz*r*.8);tt.set(p.x+rx*(land?-.6:.1),land?1.2:1.0,p.z+rz*(land?-.6:.1))}fov=land?38:45;k=3;kt=3}}
  else base();
  function base(){const near=smooth(2.2,5,g);let back=(land?3.0:3.6)+near*.4+(gi?1.3:0),off=(land?1.7:1.9)+(gi?.35:0),hy=(land?1.8:2.2)+(gi?.0:.08*(f.s-1));if(D.over==='lose'){back+=.5;hy+=.6}
    tp.set(p.x-dx*back+rx*off,hy+p.y*.3,p.z-dz*back+rz*off);const u=gi?.62:.56;tt.set(lerp(p.x,f.x,u)+rx*(land?.2:.16),gi?(land?2.5:2.25):(land?1.18:.92+.16*(f.s-1)),lerp(p.z,f.z,u)+rz*(land?.2:.16));fov=damp(fov,(land?44:gi?64:57)+(p.heat>=5?-1:0),5,Math.max(dt,.001));}
  if(!D.over&&!D.bind&&p.state==='ev'){k=15;kt=15}
  if(cut){cp.copy(tp);ct.copy(tt);cut=false;fov=land?44:gi?64:57}else{const a=1-Math.exp(-k*dt),b=1-Math.exp(-kt*dt);cp.lerp(tp,a);ct.lerp(tt,b);// keep the distance while circling
  }
  const c=G.cam;c.fov=fov;c.position.copy(cp);if(sh>.002){const q=sh*sh*.16,t=G.time*40;c.position.x+=Math.sin(t*1.1)*q;c.position.y+=Math.sin(t*1.37+1)*q;c.position.z+=Math.sin(t*.93+2)*q}sh=Math.max(0,sh-G.rdt*2.4);c.lookAt(ct);if(sh>.1)c.rotateZ(Math.sin(G.time*37)*sh*.012)}
// ---- title and bench: she stands in the world
let doll=null;G.setDoll=(on,id='li')=>{if(doll&&(!on||doll.id!==id)){doll.free();doll=null}if(on&&!doll){doll=new G.Man(id,id==='li'?null:G.foeById(id));doll.yaw=id==='li'?.95:.32;doll.own.uKeen.value=id==='li'?0:1;if(id==='li')doll.own.uHeat.value.set(.35,1.5,2.9,.4)}G.doll=doll};
function camMenu(dt){mt+=dt;const c=G.cam,land=innerWidth>innerHeight*1.05,t=mt,big=doll&&doll.def&&doll.def.giant,s=big?2.5:1;const a=.18+Math.sin(t*.16)*.16;const r=(land?4.2:4.9)*s,sx=land?1.05*s:0;c.fov=land?36:42;tp.set(Math.sin(a)*r+Math.cos(a)*sx*-1,(land?1.25:1.25)*s+Math.sin(t*.21)*.05,Math.cos(a)*r+Math.sin(a)*sx);tt.set(Math.cos(a)*sx*-1,(land?1.05:G.menuLow?1.12:.98)*s,Math.sin(a)*sx);if(cut){cp.copy(tp);ct.copy(tt);cut=false}else{cp.lerp(tp,1-Math.exp(-4*dt));ct.lerp(tt,1-Math.exp(-4*dt))}c.position.copy(cp);c.lookAt(ct);
  if(doll){doll.sv=2;doll.own.uHeat.value.w=.45+.12*Math.sin(t*1.1);doll.draw(dt,doll.def?doll.def.idle:MENU,8)}}
const menuL={x:1.5,y:2.1,z:2.4,r:5.5,c:[1.0,1.1,1.3]};
const MENU=G.mkP([-.16,-.62,.2],[-.12,-.95,.28],[-.02,.12,.02],[.03,-.02,0],[0,.06,.03],.12,{hd:[.02,-.5,.05],lh:[.2,-.5,.12]});
// ---- fights
G.startDuel=async(id,o={})=>{const def=G.foeById(id);if(G.D){G.D.dispose();G.D=null}G.setDoll(false);G.fixL=G.fixL.filter(l=>l!==menuL);G.clearFx();if(G.arenaId!==def.arena){await G.ui.veil(true,def);await G.loadArena(def.arena,x=>{G.ui.veilP(x);return new Promise(r=>setTimeout(r,8))})}
  G.D=new G.Duel(def,Object.assign({stat:G.stat(),gift:G.sv.gift,hard:G.sv.hard[id]||0},o));for(const m of[G.D.p,G.D.f])for(let i=0;i<24;i++)m.draw(1/30);G.mode='duel';G.paused=false;stopT=slowT=0;cut=true;G.ui.duel(def,o);G.audio.section(def.id);warm();await G.ui.veil(false);if(o.quick)G.ui.fight()};
const warm=()=>{G.r.compile(G.scene,G.cam)};
G.endDuel=()=>{if(G.D){G.D.dispose();G.D=null}};
G.toMenu=async()=>{G.endDuel();G.clearFx();G.mode='menu';G.paused=false;slowT=stopT=0;const n=G.sv.got.length,want=G.FOES[Math.min(n,G.FOES.length-1)].arena;if(G.arenaId!==want){await G.ui.veil(true);await G.loadArena(want,x=>{G.ui.veilP(x);return new Promise(r=>setTimeout(r,8))})}G.fixL.push(menuL);G.setDoll(true);for(let i=0;i<30;i++)doll.draw(1/30,MENU,20);cut=true;G.audio.section('menu');G.ui.menu();warm();await G.ui.veil(false)};
// ---- one frame
const sx=V3(),sy=V3(),fw=V3(),o3=V3();
function sun(){const s=G.sun,ext=G.D&&G.D.f.def.giant?11:7.5,cam=s.shadow.camera;if(cam.right!==ext){cam.left=cam.bottom=-ext;cam.right=cam.top=ext;cam.near=1;cam.far=90;cam.updateProjectionMatrix()}fw.copy(G.sunDir);sx.set(fw.z,0,-fw.x).normalize();sy.crossVectors(fw,sx);const D=G.D;o3.set(D?(D.p.x+D.f.x)/2:0,.8,D?(D.p.z+D.f.z)/2:0);const t=ext*2/s.shadow.mapSize.x,a=Math.round(o3.dot(sx)/t)*t,b=Math.round(o3.dot(sy)/t)*t,c=o3.dot(fw);tm2.set(0,0,0).addScaledVector(sx,a).addScaledVector(sy,b).addScaledVector(fw,c);s.target.position.copy(tm2);s.position.copy(tm2).addScaledVector(fw,42);s.target.updateMatrixWorld();s.updateMatrixWorld()}
G.frame=function(dt){G.rdt=dt;let k=1;const D=G.D;if(!G.paused){G.time+=dt;if(slowT>0){slowT-=dt;k=slowK}if(D&&D.waiting)k=Math.min(k,.03);let sd=dt*k;if(stopT>0){stopT-=dt;sd=0}G.dt=sd;
    if(G.mode==='duel'&&D){if(sd>0){const n=sd>.022?2:1;for(let i=0;i<n;i++)D.tick(sd/n)}else if(!G.paused)for(const m of[D.p,D.f]){m.trail.tick(0);m.trail2&&m.trail2.tick(0)}G.ui.tick(dt)}U.uT.value+=dt*Math.max(k,.1);G.fxTick(stopT>0?dt*.35:dt*Math.max(k,.08))}
  if(G.mode==='duel'&&D)camDuel(G.paused?0:dt*Math.max(k,.35));else camMenu(dt);
  sun();const u=G.fin.uniforms,p=D&&D.p;u.hurt.value=damp(u.hurt.value,D&&!D.over?(D.hurtT>0?.8:p.hp<p.hpM*.3?.32:0):0,8,dt);u.desat.value=damp(u.desat.value,D&&D.over==='lose'?.7:D&&D.waiting?.5:.02,6,dt);u.ab.value=damp(u.ab.value,(stopT>0||slowT>0)&&D?.05:0,12,dt);
  G.cam.updateProjectionMatrix();G.cam.updateMatrixWorld();G.render();G.audio.tick()};
let lt=0,acc=0,fc=0,di=0,good=0;const DPR=[2,1.75,1.5,1.25,1];G.resize=()=>{const q=G.sv.q;G.U.uNk.value=q===2?0:.55;G.mirror.q=q===2||di>2?.3:.5;G.setSize(innerWidth,innerHeight,Math.min(window.devicePixelRatio||1,q===2?1.15:DPR[di]))};
function adapt(ms){if(G.sv.q!==0||G.mode!=='duel')return;acc+=ms;fc++;if(fc<45)return;const m=acc/fc;acc=fc=0;if(m>20.5&&di<DPR.length-1){di++;good=0;G.resize()}else if(m<13){if(++good>10&&di>1){di--;good=-25;G.resize()}}else good=0}
function loop(t){requestAnimationFrame(loop);const ms=Math.min(100,t-lt||16);lt=t;if(document.hidden||G.lost||G.manual)return;adapt(ms);G.frame(Math.min(.05,ms/1000))}
async function boot(){const pr=x=>{G.ui.veilP(x);return new Promise(r=>setTimeout(r,10))},cv=$('c');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();G.lost=true;G.ui.fatal('画面中断了，请重新打开页面。')});
  try{G.initGfx(cv)}catch(e){G.ui.fatal('这个浏览器打不开 3D 画面，换 Safari 或 Chrome 试试。');throw e}
  G.initWater();G.initFx();G.audio.vm=G.sv.vm;G.audio.vs=G.sv.vs;G.resize();addEventListener('resize',G.resize);addEventListener('orientationchange',()=>setTimeout(G.resize,250));document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode==='duel'&&!G.paused)G.ui.pause();if(G.audio.ac)G.audio.ac.suspend()}else if(G.audio.ac)G.audio.ac.resume()});
  await pr(.1);await G.loadArt();await G.loadArena(G.FOES[Math.min(G.sv.got.length,G.FOES.length-1)].arena,pr);G.setDoll(true);for(let i=0;i<30;i++)doll.draw(1/30,MENU,20);G.mode='menu';
  try{await Promise.race([Promise.all([document.fonts.load('40px SFT','收锋'),document.fonts.load('16px SFB','收锋')]),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  cut=true;G.ui.menu();G.frame(.016);await G.ui.veil(false);G.ready=true;requestAnimationFrame(loop);const s=document.createElement('script');s.src='sfx.js';s.onload=()=>{if(G.audio.on)G.audio.bank()};document.body.appendChild(s)}
const hr=window.claude&&window.claude.hot;if(hr&&hr.snapshot)hr.snapshot(()=>({}));
boot();
}
