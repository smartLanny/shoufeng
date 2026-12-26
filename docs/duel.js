// The duel: two people, one line between them. Clashes grind the edge down; a blunt blade can be taken
'use strict';
{
const T=THREE,LN=G.LINES,PO=G.POSES,GD=G.GUARD,v=()=>V3();
const PERIL=G.PERIL={G:{c:'扫',a:'up'},S:{c:'突',a:'down'},H:{c:'劈',a:'side'}};
const t1=v(),t2=v(),t3=v(),t4=v(),mq=new T.Quaternion(),ax=V3(0,0,1);
// closest points of two segments, for where the blades really meet
const seg=(a,b,c,d,o)=>{const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=d.x-c.x,vy=d.y-c.y,vz=d.z-c.z,wx=a.x-c.x,wy=a.y-c.y,wz=a.z-c.z;const A=ux*ux+uy*uy+uz*uz,B=ux*vx+uy*vy+uz*vz,C=vx*vx+vy*vy+vz*vz,D=ux*wx+uy*wy+uz*wz,E=vx*wx+vy*wy+vz*wz,dn=A*C-B*B;let s=dn>1e-6?clamp((B*E-C*D)/dn):.5,t=clamp((B*s+E)/C);s=clamp((B*t-D)/A);o.set((a.x+ux*s+c.x+vx*t)/2,(a.y+uy*s+c.y+vy*t)/2,(a.z+uz*s+c.z+vz*t)/2);return hyp(a.x+ux*s-c.x-vx*t,a.y+uy*s-c.y-vy*t,a.z+uz*s-c.z-vz*t)};
class Man{
  constructor(id,def){const b=G.buildBody(id);this.id=id;this.def=def;this.C=b.C;this.wi=b.wi;this.mesh=b.mesh;this.s=b.C.scale;const r=this.rig=new G.Rig(b.mesh,b.C.dim,this.s);r.wi=b.wi;r.grip2=b.wi.g2;r.noGrip=!!b.C.noGrip;for(const c of b.ch)new G.Chain(r,c);this.own=b.mesh.userData;this.own.uRim.value.set(.2,.24,.28);if(b.face){this.own.uFace.value=G.faceTex(b.face.p);this.own.uFR.value.set(...b.face.rect);this.ex=0;this.bl=1+Math.random()*3}
    if(b.wh){r.bind[16]=b.wh;const cy=r.d.hip+r.d.wst,o=[0,b.wh[1]-cy,b.wh[2]];this.spin=0;this.sv=.6;r.extra=(r,dt)=>{this.spin+=this.sv*dt;this.sv=damp(this.sv,.5,1.6,dt);r.pos[16].set(...o).applyQuaternion(r.q[1]).add(r.pos[1]);r.q[16].copy(r.q[1]).multiply(mq.setFromAxisAngle(ax,this.spin))}}
    this.an=new G.Anim(r);this.base=def?def.idle:PO.li;Object.assign(r.cur,{h:[...this.base.h],w:[...this.base.w],d:[...this.base.d],c:[...this.base.c]});if(this.base.ld){r.cur.lh=[...this.base.lh];r.cur.ld=[...this.base.ld]}
    G.scene.add(b.mesh);this.capes=[];for(const c of b.C.capes||[]){const q=new G.Cape(r,c);this.capes.push(q);G.scene.add(q.mesh)}
    this.trail=new G.Trail();this.trail.m.material.uniforms.c.value.set(...(def?(def.giant||def.id==='tao'?[2.2,.8,.35]:[.95,.95,1]):[.45,1.0,1.5]));G.scene.add(this.trail.m);if(r.d.dual){this.trail2=new G.Trail();this.trail2.m.material.uniforms.c.value.set(.85,.95,1.1);G.scene.add(this.trail2.m)}
    this.a=v();this.b=v();this.a2=v();this.b2=v();this.x=0;this.z=0;this.y=0;this.yaw=0;this.kv=0;this.lx=0;this.lz=0;this.state='idle';this.t=0;this.k=12;this.cut=false;this.opt={};this.flash=0;
    r.step=k=>{if(this.y>.05)return;const f=r.feet[r.feet[0].dn?0:1];G.sfx.step(this,k);if(G.mirror.on){G.mirror.ripple(this.x+(Math.random()-.5)*.3*this.s,this.z+(Math.random()-.5)*.3*this.s,.55*Math.min(1.6,this.s))}else if(this.s>1.4||Math.random()<.5)G.dust(this.x,0,this.z,this.s>2?5:2,.6,.35*this.s,null,.2);if(this.s>2)G.shake(.16)}}
  // where a local direction must point for the blade to pass through a world point
  local(p,o){const dx=p.x-this.x,dz=p.z-this.z,c=Math.cos(this.yaw),s=Math.sin(this.yaw);return o.set((dx*c-dz*s)/this.s,(p.y-this.y)/this.s,(dx*s+dz*c)/this.s)}
  chest(P,o){const d=this.rig.d;return o.set(P.h[0],d.hip+P.h[1]-.03+d.wst,P.h[2])}
  aim(P,p){const q=this.local(p,t1),c=this.chest(P,t2),a=P.c[1]+P.hr[1],cy=Math.cos(a),sy=Math.sin(a),w=P.w;const hx=w[0]*cy+w[2]*sy+c.x,hy=w[1]+this.rig.d.sh-.18+c.y,hz=-w[0]*sy+w[2]*cy+c.z;const dx=q.x-hx,dy=q.y-hy,dz=q.z-hz,l=hyp(dx,dy,dz)||1;return[(dx*cy-dz*sy)/l,dy/l,(dx*sy+dz*cy)/l]}
  // hand position that lays the blade, held along d, across a world point k metres above the grip
  hold(p,d,k,cyaw){const q=this.local(p,t1),l=hyp(...d),P={h:[0,-.09,0],c:[.06,cyaw,0],hr:[0,0,0],hd:[0,0,0],fw:.85,d};const c=this.chest(P,t2),cy=Math.cos(cyaw),sy=Math.sin(cyaw);const x=q.x-d[0]/l*k-c.x,y=q.y-d[1]/l*k-c.y-this.rig.d.sh+.18,z=q.z-d[2]/l*k-c.z;P.w=[x*cy-z*sy,y,x*sy+z*cy];P.d=[d[0]/l*cy-d[2]/l*sy,d[1]/l,d[0]/l*sy+d[2]/l*cy];return P}
  draw(dt,base,k){this.an.tick(dt,base||this.base,k||this.k);const vx=(this.x-this.lx)/Math.max(dt,.004),vz=(this.z-this.lz)/Math.max(dt,.004);this.lx=this.x;this.lz=this.z;const c=Math.cos(this.yaw),s=Math.sin(this.yaw);if(dt>0){this.vf=damp(this.vf||0,clamp(vx*s+vz*c,-7,7),20,dt);this.vs=damp(this.vs||0,clamp(vx*c-vz*s,-7,7),20,dt)}
    this.rig.solve(this.x,this.y,this.z,this.yaw,this.vf||0,this.vs||0,dt,Object.assign({lean:this.def?this.def.lean:.12,up:this.y},this.opt));
    this.rig.world(15,0,.12,0,this.a);this.rig.world(15,0,this.wi.tip,0,this.b);this.rig.world(15,0,lerp(this.wi.mid,this.wi.tip,.15),0,t3);
    this.trail.tick(dt,this.cut&&!this.off,t3,this.b);if(this.trail2){this.rig.world(17,0,.12,0,this.a2);this.rig.world(17,0,this.wi.tip,0,this.b2);this.rig.world(17,0,.3,0,t4);this.trail2.tick(dt,this.cut&&this.off,t4,this.b2)}
    if(this.def&&!this.def.giant||this.def){const S=this.state,on=S==='str'&&!this.done&&this.sw>0;const u=on?clamp(this.ht/this.sw*1.5-.5):0;const tg=S==='open'||S==='bind'||S==='dead'?0:1+u*(this.glowK||1);this.own.uKeen.value=damp(this.own.uKeen.value,tg,on?40:14,Math.max(dt,.001))}
    if(dt>0)for(const q of this.capes)q.step(Math.min(dt,.033));if(this.own.uFace.value){this.bl-=dt;if(this.bl<-.13)this.bl=1.6+Math.random()*3.4;const S=this.state,e=this.ex||(S==='hurt'||S==='broken'||S==='open'||S==='dead'?3:(S==='atk'||S==='bind'||S==='charge')&&this.id!=='gen'?2:this.bl<0?1:0);const e4=e===4?(this.bl<0?1:0):e;this.own.uFC.value.set(e4&1,e4>1?0:1)}this.flash=damp(this.flash,0,12,dt);this.own.uFlash.value.w=this.flash}
  face(o,k,dt){this.yaw=dampAng(this.yaw,Math.atan2(o.x-this.x,o.z-this.z),k,dt)}
  free(){for(const m of[this.mesh,this.trail.m,this.trail2&&this.trail2.m,...this.capes.map(c=>c.mesh)])if(m){G.scene.remove(m);m.geometry.dispose();if(m!==this.mesh||1){}}this.mesh.material.dispose();this.mesh.children[0]&&this.mesh.children[0].material.dispose()}
}
G.Man=Man;
const CHAIN=['L','R','U','T'];
class Duel{
  constructor(def,o={}){this.def=def;this.o=o;const S=o.stat||{grind:1,hp:100,wrist:1,drinks:3};this.S=S;const hard=this.hard=o.hard||0;
    const p=this.p=new Man('li'),f=this.f=new Man(def.id,def);p.z=2.1+def.gap*.35;f.z=-1.6;p.yaw=PI;f.yaw=0;for(const m of[p,f]){m.lx=m.x;m.lz=m.z}
    p.hp=p.hpM=S.hp;p.st=0;p.heat=o.heat0||0;p.drinks=S.drinks;p.gd=false;p.gAt=-9;p.gUp=-9;p.gW=.2;p.ci=0;p.buf=0;p.chain=0;p.rip=0;p.held=false;p.hT=0;p.charge=0;p.mind=0;p.stT=0;
    f.eM=def.edge*(1+hard*.14);f.e=f.eM;f.ph=0;f.spd=1-hard*.06;f.think=1.2;f.gc=0;f.gcM=4;f.hone=9;f.last=null;f.wantG=def.gap+.9;f.side=1;f.sT=2;
    this.time=0;this.n={clash:0,hurt:0,best:0,t:0,block:0,ev:0};this.over=null;this.bind=null;this.gt=0;this.pend=null;this.M=v();this.in=[];this.slowed=null;this.lineIn=null;this.mode='intro';this.introT=o.quick?0:2.6;if(o.quick){this.mode='fight'}
    f.own.uKeen.value=1;p.own.uHeat.value.set(.35,1.5,2.9,0)}
  get gap(){return hyp(this.p.x-this.f.x,this.p.z-this.f.z)}
  dir(){const g=this.gap||1;return[(this.f.x-this.p.x)/g,(this.f.z-this.p.z)/g]}
  // the meeting point in front of the player for a blow along a line
  meet(l,o){const[dx,dz]=this.dir(),g=GD[l]||GD.R,p=this.p;const low=l==='G'||l==='U',y=(low?1.38:1.5)+g.m[1],k=l==='G'?.45:.68,m=g.m[0]-(l==='G'?0:.27);// off her right shoulder, where the camera can see steel on steel
    return o.set(p.x+dx*k+dz*m,Math.max(.25,y),p.z+dz*k-dx*m)}
  mult(){return this.S.grind*(1+.13*this.p.heat)}
  // ---------------- input
  press(k){const p=this.p;if(this.over||this.mode!=='fight')return;if(this.bind){return}
    if(k==='g'){const n=this.time;p.gW=n-p.gAt<.34&&!p.gHit?Math.max(.075,p.gW*.55):.2;p.gHit=false;p.gAt=n;p.gHold=true;if(this.can('g')){p.gd=true;if(p.state==='atk'||p.state==='charge'){p.state='idle';p.an.stop();p.cut=false}p.k=34}if(this.pend&&p.state!=='ev')this.land(this.pend.h,true)}
    else if(k==='a'){p.held=true;p.hT=0;if(this.f.state==='open'){this.startBind();return}p.buf=.24}
    else if(k==='h'){if(p.drinks>0&&p.hp<p.hpM&&this.can('h')){p.drinks--;p.state='drink';p.t=0;p.gd=false;p.cut=false;p.an.play([[.22,PO.drink,'o'],[.75,PO.drink],[.95,PO.li]]);G.sfx.drink();if(this.f.state==='idle'&&Math.random()<.7)this.f.think=Math.min(this.f.think,.12)}}}
  release(k){const p=this.p;if(k==='g'){p.gHold=false;p.gUp=this.time}else if(k==='a'){p.held=false;if(p.state==='charge')this.heavy()}}
  cancelTap(k){const p=this.p;if(k==='a'){p.held=false;p.buf=0;if(p.state==='atk'&&!p.hitDone){p.state='idle';p.an.stop();p.cut=false}if(p.state==='charge'){p.state='idle';p.an.stop()}}else{p.gHold=false;p.gd=false;p.gW=.2;p.gAt=-9}}
  can(k){const s=this.p.state;if(s==='hurt'||s==='broken'||s==='dead'||s==='bind')return false;if(s==='ev')return k==='a'?this.p.t>.3:this.p.t>.26;if(s==='drink')return k==='e'||k==='g';if(s==='atk')return k==='g'||k==='e'?true:k==='h'?this.p.t>.3:false;return true}
  swipe(d){const p=this.p,f=this.f;if(this.over||this.bind||this.mode!=='fight'||!this.can('e'))return;p.gd=false;p.gHold=false;p.held=false;p.cut=false;p.state='ev';p.t=0;p.ok=false;p.ev=d;
    if(d==='down'){const h=f.state==='str'&&this.hit(),th=h&&h[0]==='S'&&f.ht<.85;p.ev=th?'press':'back';if(th){p.an.play([[.1,PO.press,'o'],[.42,PO.press],[.6,PO.li]])}else p.an.play([[.1,PO.guard,'o'],[.34,PO.li]])}
    else if(d==='up')p.an.play([[.16,PO.jump,'o'],[.4,PO.fall,'io'],[.56,PO.press],[.68,PO.li]]);else p.an.play([[.1,G.mkP([-.2,-.36,.26],[.3,.6,.7],[.2,d==='left'?.35:-.45,d==='left'?-.12:.12],[0,-.2,0],[0,0,d==='left'?-.12:.12],1),'o'],[.4,PO.li]]);G.sfx.dodge(d);G.dust(p.x,0,p.z,4,1.2,.4);if(G.mirror.on)G.mirror.ripple(p.x,p.z,1)}
  // ---------------- player blows
  strike(l,o){const p=this.p,f=this.f;p.state='atk';p.t=0;p.hitDone=false;p.gd=false;p.at=o;p.at.l=l;const L=LN[l],w=o.w,h=o.h;this.foeSpot(t4);const hit=Object.assign({},L.hit);hit.d=p.aim(hit,t4);p.hk=hit;p.an.play([[w,L.wind,'o'],[h,hit,'i'],[h+.13,L.end,'o'],[h+.3,L.end],[h+.5,PO.li]]);if(!o.quiet)G.sfx.swing(p,o.big?1:0,h*.5)}
  foeSpot(o){const f=this.f,[dx,dz]=this.dir(),k=f.def.giant?1.35:.4*f.s;const y=f.def.giant?1.55:1.22*Math.min(1.25,f.s);return o.set(f.x-dx*k,y,f.z-dz*k)}
  light(){const p=this.p;if(p.rip>0){p.rip=0;p.ci=p.ri==='L'?1:p.ri==='R'?0:3;this.strike(CHAIN[p.ci],{w:.05,h:.12,d:6,rip:1});p.ci=(p.ci+1)%4;p.ct=.7;return}if(p.ct<=0)p.ci=0;const l=CHAIN[p.ci],last=p.ci===3;this.strike(l,{w:last?.1:.07,h:last?.21:.15,d:last?4.4:2.7});p.ci=(p.ci+1)%4;p.ct=.75}
  heavy(){const p=this.p,full=p.t>.42;if(full&&p.heat>=5&&!this.o.noUlt){this.ult();return}this.strike('H',{w:.04,h:full?.15:.17,d:full?8:4.4,big:1,brk:full})}
  ult(){const p=this.p,g=this.o.gift||'深潜';p.heat=g==='折返'?2:0;G.ui.word(g);G.sfx.ult();G.slow(.35,.22);G.ringFx(p.x,0,p.z,.3,3.4,.5,[.6,1.8,3],.5);this.ulT=0;
    if(g==='折返'){this.strike('L',{w:.06,h:.13,d:9,big:1,brk:1,ult:1});p.after=()=>this.strike('R',{w:.05,h:.13,d:11,big:1,brk:1,ult:1})}
    else if(g==='余温'){p.mind=5;this.strike('U',{w:.08,h:.17,d:11,big:1,brk:1,ult:1})}
    else if(g==='抖包袱')this.strike('T',{w:.3,h:.4,d:16,big:1,brk:1,ult:1,stun:1.5});else if(g==='开闸')this.strike('H',{w:.16,h:.27,d:14,big:1,brk:1,ult:1,stun:1.7});else if(g==='越界')this.strike('S',{w:.12,h:.2,d:18,big:1,brk:1,ult:1,reach:9});else if(g==='放行')this.strike('R',{w:.12,h:.21,d:18,big:1,brk:1,ult:1,push:7});else this.strike('H',{w:.12,h:.23,d:16,big:1,brk:1,ult:1})}
  grind(n){const f=this.f;f.e=Math.max(0,f.e-n);f.eT=0;if(f.e<=0&&f.state!=='open'&&!this.bind)this.openUp()}
  myHit(){const p=this.p,f=this.f,o=p.at,g=this.gap;p.hitDone=true;const R=(o.reach||1.75+.4*f.s+(f.def.giant?1.2:0));if(g>R||this.over)return;let mul=this.mult();const pt=t4;if(seg(p.a,p.b,f.a,f.b,pt)>.55)this.foeSpot(pt);const[dx,dz]=this.dir();
    const guardable=(f.state==='idle')&&!o.brk&&!o.rip;
    if(guardable){f.gc++;const cnt=f.gc>=f.gcM;this.clashFx(pt,cnt?1:.45,[dx*.2,.2,dz*.2],0);this.grind(1.7*mul);
      if(cnt){f.gc=0;f.gcM=f.def.pat[0]+(Math.random()*(f.def.pat[1]-f.def.pat[0]+1)|0);p.state='recoil';p.t=0;p.cut=false;p.buf=0;p.an.play([[.08,PO.recoil,'o'],[.26,PO.recoil],[.42,PO.li]]);p.kv=-3.4;G.sfx.clash(1,0);G.stop(.07);G.shake(.3);this.begin(f.def.cnt[Math.random()*f.def.cnt.length|0]);}
      else{f.kv=-1.6;const l=o.l==='L'?'R':o.l==='R'?'L':o.l;this.foeGuard(l,pt);G.stop(.03);if(f.think<.3)f.think+=.18}}
    else{const armor=f.state==='str';const d=o.d*mul*(armor?.55:f.state==='hone'?1.7:1);const wasHone=f.state==='hone';f.flash=.55;f.own.uFlash.value.set(1.6,1.3,.9,.55);G.sparks(pt.x,pt.y,pt.z,o.big?46:16,o.big?7:4.4,[-dx*.4+dz*(o.l==='R'?.5:-.5),.2,-dz*.4-dx*(o.l==='R'?.5:-.5)]);G.light(pt.x,pt.y,pt.z,[1.7,.9,.4],o.big?4.5:3,.12);G.burst(pt.x,pt.y,pt.z,o.big?.85:.42,[2.0,1.9,1.7],1);G.sfx.hit(o.big?1:0);G.stop(o.big?.11:.055);G.shake(o.big?.42:.16);f.kv=o.push?-o.push:-(o.big?3.2:1.5)/(f.def.heavy?2:1);
      if(o.stun&&f.state!=='open'){this.toRec(o.stun);f.an.play([[.1,PO.flinch,'o'],[.5,PO.kneel],[o.stun-.2,PO.kneel],[o.stun,f.base]])}
      else if(wasHone||o.ult&&!f.def.giant){this.toRec(1.35);f.an.play([[.08,PO.flinch,'o'],[.4,PO.flinch],[.9,this.spent()],[1.3,this.spent()]])}
      else if(f.state==='rec'){f.rh=(f.rh||0)+1;f.an.play([[.06,f.def.dual?G.mir(PO.flinch):PO.flinch,'o'],[.3,this.spent()],[.9,this.spent()]]);if(f.rh>=3+(f.recT>1.3?1:0))f.t=Math.max(f.t,f.recT-.05)}
      this.grind(d)}
    if(o.ult){G.ringFx(f.x,0,f.z,.4,4.2,.55,[.6,1.8,3],.7);G.buzz(40)}}
  spent(){return this.def.dual?G.mir(PO.spent):PO.spent}
  foeGuard(l,pt){const f=this.f;if(f.def.giant){f.an.play([[.06,Object.assign({},f.base,{c:[.05,-.5,0]}),'o'],[.4,f.base]]);return}const g=GD[l]||GD.R,P=f.hold(pt,g.d,.42,g.c);if(f.def.dual){P.lh=[.2,-.1,.4];P.ld=[-.7,.7,.2]}f.an.play([[.05,P,'o'],[.2,P],[.42,f.base]])}
  // ---------------- foe
  hit(){const f=this.f;return f.q&&f.q.hits[f.qi]}
  begin(q){const f=this.f;f.state='str';f.q=q;f.qi=0;f.rh=0;this.wind()}
  wind(){const f=this.f,[l,w0]=this.hit(),D=f.def,w=w0*f.spd,L=LN[l],sw=Math.min(.19,w*.42)*(D.heavy?1.35:1);f.ht=w;f.sw=sw;f.done=false;f.off=!!D.dual&&f.qi%2===1&&l!=='S'&&l!=='G';let W=L.wind,H=Object.assign({},L.hit),E=L.end;
    if(D.dual){if(f.off){const fl=LN[l==='R'?'L':l==='L'?'R':l];W=G.mir(fl.wind);H=G.mir(fl.hit);E=G.mir(fl.end);const sp=(P)=>Object.assign(P,{w:[-.34,-.3,.12],d:[-.4,-.3,.7]});W.w=W.w;[W,H,E]=[W,H,E].map(P=>{const q=Object.assign({},P);q.c=[P.c[0],-P.c[1],-P.c[2]];q.hr=[P.hr[0],-P.hr[1],P.hr[2]];return sp(q)})}else{const h={lh:[.32,-.26,.02],ld:[.45,-.1,-.8]};W=Object.assign({},W,h);H=Object.assign({},H,h);E=Object.assign({},E,h);if(l==='T'||l==='S'){W=G.mir(W);H=G.mir(H);E=G.mir(E)}}}
    if(D.giant&&l!=='S'){W=Object.assign({},W,{c:[W.c[0]*1.2,W.c[1],W.c[2]]})}
    const W2=Object.assign({},W,{w:[W.w[0]*1.04-.01,W.w[1]+.03,W.w[2]-.05],c:[W.c[0]-.03,W.c[1]*1.1,W.c[2]]});f.H=H;const a=Math.min(.42,(w-sw)*.72);f.an.play([[a,W,'io'],[w-sw,W2,'l'],[w,H,'i'],[w+.12,E,'o'],[w+.5,E]]);
    f.glowK=PERIL[l]?2:1;if(PERIL[l]){G.ui.glyph(l);G.sfx.peril(l);f.own.uFlash.value.set(2.2,.35,.12,0);f.glow=1}}
  aimHit(){const f=this.f;if(!f.H)return;const l=this.hit()[0];this.meet(l,t4);
    // an ordinary blow is laid across the meeting point and stops there, short of her
    const A={R:[-.32,.1,.34],L:[.32,.1,-.3],T:[.08,-.14,0],U:[-.28,-.06,.3]}[l];if(A){const gi=f.def.giant,x=A[0]*(gi?2:1),n=hyp(x,A[1],.9),d=[x/n,A[1]/n,.9/n],q=f.local(t4,t1),zh=f.def.dual?.42:gi?.08:.28,k=clamp((q.z-zh)/d[2],.3,f.wi.tip*.95),P=f.hold(t4,d,k,A[2]),H=f.H;H.h=P.h;H.c=[.1,P.c[1],0];H.hr=P.hr;H.hd=P.hd;if(f.off){H.lh=P.w;H.ld=P.d}else{H.w=P.w;H.d=P.d}return}if(f.off){const P=Object.assign({},f.H,{w:[-f.H.lh[0],f.H.lh[1],f.H.lh[2]],c:[f.H.c[0],-f.H.c[1],0],hr:[0,-f.H.hr[1],0]});// solve in mirror space
      const q=f.local(t4,t1);t4.x=0;const c=f.chest(f.H,t2),a=f.H.c[1]+f.H.hr[1],cy=Math.cos(a),sy=Math.sin(a),w=f.H.lh;const hx=w[0]*cy+w[2]*sy+c.x,hy=w[1]+f.rig.d.sh-.18+c.y,hz=-w[0]*sy+w[2]*cy+c.z,dx=q.x-hx,dy=q.y-hy,dz=q.z-hz,n=hyp(dx,dy,dz)||1;f.H.ld=[(dx*cy-dz*sy)/n,dy/n,(dx*sy+dz*cy)/n]}
    else{f.H.d=f.aim(f.H,t4);if(f.def.dual&&(l==='T'||l==='S'))f.H.ld=[-f.H.d[0],f.H.d[1],f.H.d[2]]}}
  toRec(t){const f=this.f;f.state='rec';f.t=0;f.recT=t;f.rh=0;f.cut=false;f.H=null}
  nextHit(){const f=this.f;f.qi++;f.cut=false;if(f.qi>=f.q.hits.length){let r=f.q.rec*(1-.06*this.hard);if(this.lastPerf)r+=.3;this.toRec(r);f.an.play([[.32,this.spent(),'io'],[r,this.spent()]])}else this.wind()}
  contact(){const f=this.f,p=this.p,h=this.hit(),l=h[0],g=this.gap;f.done=true;G.sfx.swing(f,f.def.heavy?1:0,0);this.lastPerf=false;
    const reach=(f.def.giant?6.2:1.35*f.s+.95+(f.def.id==='kong'?.5:0));if(g>reach){return}
    const ev=p.state==='ev'?p.ev:null,t=p.t,per=PERIL[l];
    if(ev==='up'&&l==='G'&&t>.04&&t<.6){p.ok='G';this.n.ev++;return}
    if(ev==='press'&&l==='S'&&t<.52){this.pressDown();return}
    if((ev==='left'||ev==='right')&&t<.4){this.n.ev++;if(l==='H'){G.ui.word('让过');this.slam();this.reward(1.45,true)}else G.sfx.whiff();return}
    if(ev==='back'&&t<.3)return;
    if(per){if(l==='H')this.slam();this.hurt(h);return}
    if(p.gd&&this.time-p.gAt<=p.gW||p.mind>0&&p.gd){this.land(h,true);return}
    if(p.gd){this.land(h,false);return}
    this.pend={h,t:.075}}
  slam(){const f=this.f,[dx,dz]=this.dir(),k=Math.min(this.gap*.75,2.6);const x=f.x-dx*k,z=f.z-dz*k;G.dust(x,0,z,14,3,.8);G.ringFx(x,0,z,.2,2.6,.4,[1.2,.9,.6],.4);G.shake(.55);G.sfx.slam();if(G.mirror.on)G.mirror.ripple(x,z,2)}
  reward(rec,rip){const f=this.f;this.toRec(rec);f.an.play([[.2,this.spent(),'o'],[rec,this.spent()]]);if(rip){this.p.rip=.95;this.p.ri='T'}}
  pressDown(){const p=this.p,f=this.f;p.ok='S';this.n.ev++;G.ui.word('压住');const pt=t4.copy(p.b);pt.y=.3;this.clashFx(pt,1,[0,.8,0],1);this.addHeat(1);G.stop(.1);G.shake(.4);this.toRec(1.5);f.an.play([[.08,G.mkP([-.05,-.5,.5],[0,-.7,.75],[.55,.1,0],[0,-.3,.2],[0,0,0],1.2,f.def.dual?{lh:[.3,-.3,.1],ld:[.4,-.2,-.7]}:0),'o'],[.5,G.mkP([-.05,-.52,.5],[0,-.72,.72],[.58,.1,0],[0,-.32,.2],[0,0,0],1.2,f.def.dual?{lh:[.3,-.3,.1],ld:[.4,-.2,-.7]}:0)],[.8,this.spent()],[1.5,this.spent()]]);p.rip=1.1;p.ri='S';this.grind(9*this.mult())}
  addHeat(n){const p=this.p,o=p.heat;p.heat=clamp(p.heat+n,0,5);if(p.heat>=5&&o<5){G.sfx.full();G.ui.full()}}
  land(h,perf){const p=this.p,f=this.f,l=h[0];this.pend=null;const[dx,dz]=this.dir(),pt=t4;this.meet(l,pt);
    if(perf){p.gHit=true;p.gW=.2;this.lastPerf=true;p.chain++;this.n.clash++;this.n.best=Math.max(this.n.best,p.chain);this.addHeat(1);p.st=Math.max(0,p.st-16);const sd=l==='R'?-1:l==='L'?1:0;this.clashFx(pt,1,[dz*-sd*.7-dx*.15,.35,dx*sd*.7-dz*.15],1);G.stop(f.def.heavy?.1:.07);G.shake(f.def.heavy?.5:.3);G.buzz(14);p.sv=16+p.heat*4;p.kv=f.def.heavy?-2.6:-.9;f.kv=-(f.def.giant?.4:1.2);
      const g=GD[l],P=p.hold(pt,g.d,l==='T'?.62:.5,g.c),K=Object.assign({},P,{w:[P.w[0]-sd*.16,P.w[1]+.06,P.w[2]+.12],d:[P.d[0]-sd*.5,P.d[1],P.d[2]+.2],c:[.12,g.c-sd*.4,0]});p.an.play([[.001,P,'o'],[.04,P],[.11,K,'o'],[.24,K],[.44,PO.guard]]);p.gd=p.gHold;p.rip=.62;p.ri=l;
      const R=Object.assign({},f.def.dual?G.mir(PO.recoil):PO.recoil);if(l==='L'){R.w=[-.5,.0,.1];R.c=[-.12,-.6,0]}f.an.play([[.001,f.H||R],[.04,f.H||R],[.15,R,'o'],[.38,R]]);f.cut=false;this.grind((f.def.heavy?7.6:4.9)*this.mult()*(l==='T'?1.2:1));if(p.chain>1)G.ui.chain(p.chain)}
    else{this.n.block++;p.st+=f.def.str*(1-.12*(this.S.wrist-1))*(l==='T'?1.25:1);p.stT=0;this.clashFx(pt,.35,[-dx*.3,.2,-dz*.3],0);G.stop(.035);G.shake(.22);p.kv=-2.6;p.chain=0;const g=GD[l],P=p.hold(pt,g.d,.42,g.c);P.h[1]-=.08;P.c[0]=-.1;p.an.play([[.001,P,'o'],[.16,P],[.3,PO.guard]]);this.grind(1.2*this.mult());G.sfx.block();
      if(p.st>=100){p.st=100;p.state='broken';p.t=0;p.gd=false;p.gHold=false;p.an.play([[.12,PO.broken,'o'],[.85,PO.broken],[1.05,PO.li]]);G.ui.word('架散');G.sfx.broke();p.kv=-4}}}
  hurt(h){const p=this.p,f=this.f,l=h[0];this.pend=null;if(p.state==='dead'||this.over)return;const D=f.def.dmg*(1+this.hard*.12)*(PERIL[l]?1.45:l==='T'?1.2:1)*(p.state==='broken'?1.2:1);p.hp-=D;this.n.hurt++;p.chain=0;p.heat=Math.max(0,p.heat-2);p.state='hurt';p.t=0;p.gd=false;p.cut=false;p.buf=0;p.held=false;p.st=Math.min(p.st,70);p.kv=f.def.heavy?-6:-4;const[dx,dz]=this.dir();G.sparks(p.x+dx*.3,1.2,p.z+dz*.3,8,3,[-dx,.3,-dz],[5,1.2,.5]);p.flash=.7;p.own.uFlash.value.set(1.6,.2,.1,.7);G.stop(.09);G.shake(.6);G.buzz([30,20,40]);G.sfx.hurt(p);this.hurtT=.4;p.why=l;
    p.an.play([[.08,PO.hurt,'o'],[.3,PO.hurt],[.52,PO.li]]);
    if(p.hp<=0){p.hp=0;p.state='dead';p.an.play([[.1,PO.hurt,'o'],[.6,PO.dead,'i']]);this.over='lose';this.overT=0;f.adv=0;f.kv=-1.5;G.slow(.3,.7);G.sfx.fall()}}
  clashFx(pt,k,dir,perf){const h=this.p.heat;G.sparks(pt.x,pt.y,pt.z,perf?46+h*10:14+k*14,perf?7.5+h*.5:4,dir,perf?[7,3.4+h*.15,1.1]:[5,2.8,1.2]);G.light(pt.x,pt.y,pt.z,perf?[3,1.5,.55]:[1.4,.8,.4],perf?4.6:3.2,perf?.2:.12);if(perf){G.burst(pt.x,pt.y,pt.z,(.56+h*.07)*(this.f.def.giant?1.6:this.f.def.heavy?1.2:1),this.p.heat>=5?[.75,1.7,2.4]:[2.3,1.35,.5]);G.sfx.clash(perf,h)}else if(k<.9)G.sfx.block()}
  openUp(){const f=this.f;f.state='open';f.t=0;f.q=null;f.H=null;f.cut=false;this.pend=null;const K=this.def.dual?G.mir(PO.kneel):PO.kneel;f.an.play([[.12,this.def.dual?G.mir(PO.flinch):PO.flinch,'o'],[.55,K,'io'],[9,K]]);G.sfx.open();G.slow(.3,.45);G.ui.glyphOff();G.ui.open(true);f.own.uKeen.value=0}
  // ---------------- taking the edge: the stone runs the whole length of the blade
  startBind(){const p=this.p,f=this.f;G.ui.open(false);G.ui.wordOff();p.state='bind';p.gd=false;p.cut=false;p.buf=0;p.held=false;const[dx,dz]=this.dir();this.bind={p:0,v:0,t:0,idle:0,dx,dz,x0:p.x,z0:p.z,go:false};f.state='bind';f.t=0;
    const gi=f.def.giant;const B=gi?G.mkP([-.1,-.5,.5],[.6,-.42,.72],[.5,.2,0],[0,-.46,0],[.2,0,0],1.2):G.mkP([-.2,-.22,.48],[.97,.03,.2],[.22,.0,0],[0,-.34,0],[.1,0,0],1.05,f.def.dual?{lh:[.34,-.3,.2],ld:[.6,-.6,.2]}:0);f.bp=B;f.an.play([[.34,B,'io'],[99,B]]);G.sfx.bind();G.ui.bind(true)}
  drag(d){const b=this.bind;if(b&&b.go&&!b.done){b.v+=d;b.idle=0}}
  bindTick(dt){const b=this.bind,p=this.p,f=this.f;b.t+=dt;if(b.t>.34)b.go=true;b.idle+=dt;if(b.go&&!b.done){let s=Math.min(b.v,2.6*dt);b.v=damp(b.v-s,0,3,dt);if(b.idle>1.1)s+=dt*.45;b.sp=damp(b.sp||0,s/Math.max(dt,.001),14,dt);b.p=Math.min(1,b.p+s)}
    // the point on the blade that is being ground, from guard to tip
    const u=lerp(.1,.96,b.p),q=b.q||(b.q=v());q.set(lerp(f.a.x,f.b.x,u),lerp(f.a.y,f.b.y,u),lerp(f.a.z,f.b.z,u));const bx=f.b.x-f.a.x,bz=f.b.z-f.a.z;
    const e=EASE.io(clamp(b.t/.34));let tx=q.x-b.dx*.78,tz=q.z-b.dz*.78;p.x=lerp(b.x0,tx,e);p.z=lerp(b.z0,tz,e);p.yaw=dampAng(p.yaw,Math.atan2(b.dx,b.dz),16,dt);
    const P=p.hold(q,[-.72,.34,.42],.3+.5*b.p,.1);P.h[1]=-.14;b.P=P;if(b.go&&!b.done){const sp=clamp(b.sp/1.6);if(sp>.04){const l=hyp(bx,bz)||1,n=Math.ceil(sp*9*dt*60);for(let i=0;i<n;i++)G.sparks(q.x,q.y,q.z,1,7+sp*3,[bx/l*.9-b.dx*.25,.5,bz/l*.9-b.dz*.25],[7,3.2,1],.4);G.light(q.x,q.y,q.z,[2.1,0.98,0.32],6,.05,sp);p.sv=26*sp;G.shake(.05+.12*sp)}G.sfx.grind(sp,b.p)}
    p.own.uHeat.value.w=damp(p.own.uHeat.value.w,.4+b.p*1.3,8,dt);f.own.uKeen.value=0;
    if(b.p>=1&&!b.done){b.done=true;b.dt=0;G.sfx.grind(0,1);G.sfx.taken();G.stop(.16);G.shake(.7);G.buzz(60);const c=f.b;G.sparks(c.x,c.y,c.z,120,10,[0,.3,0]);G.light(c.x,c.y,c.z,[9,4.4,1.6],12,.4);G.burst(c.x,c.y,c.z,1.15,[2.3,1.35,.5]);G.ui.bind(false)}
    if(b.done){b.dt+=dt;if(b.dt>.42){this.bind=null;p.state='idle';p.an.stop();p.buf=0;p.rip=0;f.ph++;if(f.ph>=f.def.ph)this.win();else this.nextPhase()}}}
  nextPhase(){const f=this.f,p=this.p;f.e=f.eM;f.own.uKeen.value=1;f.state='turn';f.t=0;f.gc=0;const[dx,dz]=this.dir();p.kv=-7;f.kv=-2;G.ringFx(f.x,0,f.z,.3,4.5,.5,[1.6,1.8,2.2],.6);G.dust(f.x,0,f.z,16,4,.8);G.shake(.6);G.sfx.turn();G.ui.phase(f.ph);const T=LN.T.wind,Q=f.def.dual?G.mir(T):T;f.an.play([[.25,this.def.dual?G.mir(PO.recoil):PO.recoil,'o'],[.75,Q,'io'],[1.15,Q],[1.45,f.base]]);p.an.play([[.1,PO.recoil,'o'],[.5,PO.guard],[.8,PO.li]])}
  win(){const f=this.f;G.cutCam();this.over='win';this.overT=0;f.state='dead';f.t=0;f.an.play([[.7,this.def.dual?G.mir(PO.give):PO.give,'io'],[99,this.def.dual?G.mir(PO.give):PO.give]]);G.sfx.win();G.slow(.45,.7);this.p.heat=0}
  // ---------------- one step of the world
  tick(dt){const p=this.p,f=this.f;this.gt+=dt;if(this.mode==='intro'){this.introT-=dt;if(this.introT<=0){this.mode='fight';G.ui.fight()}}
    const live=this.mode==='fight'&&!this.over&&!this.bind;if(live){this.time+=dt;this.n.t+=dt}else if(!this.over)this.time+=dt;if(this.hurtT>0)this.hurtT-=dt;
    // --- foe
    f.t+=dt;f.hone+=dt;const D=f.def;if(live){if(f.state==='idle'){f.think-=dt*(this.S.calm?.4:1);f.sT-=dt;if(f.sT<0){f.sT=1.5+Math.random()*2.5;f.side=Math.random()<.5?-1:1;f.wantG=D.gap+(D.giant?.9:.45)+Math.random()*(D.giant?1:1.1)}
        if(f.think<=0){if(f.e<f.eM*.6&&f.hone>13&&Math.random()<.42){f.state='hone';f.t=0;f.hone=0;f.kv=-4;f.an.play([[.4,D.dual?G.mir(PO.hone):PO.hone,'io'],[1.1,Object.assign({},PO.hone,{lh:[.5,.12,.5]}),'io'],[1.5,PO.hone,'io'],[2.1,Object.assign({},PO.hone,{lh:[.5,.12,.5]}),'io'],[2.4,f.base]].map(k=>D.dual&&!k[1].ld?[k[0],G.mir(k[1]),k[2]]:k));G.ui.hint('hone')}else this.begin(this.pick())}}
      else if(f.state==='str'){f.ht-=dt;const h=this.hit();if(f.ht>0){if(f.ht<f.sw+.02)this.aimHit();f.cut=f.ht<f.sw*.9;const want=(h[2]&&h[2].g)||D.gap,g=this.gap;if(f.ht<(D.giant?.55:.34)+(f.q.far?.12:0)&&g>want){f.adv=Math.min((g-want)/Math.max(f.ht,.05),D.giant?6:11)}else f.adv=g>want+.9?(D.giant?1.6:2.4):0;this.teach(h)}
        else if(!f.done){this.contact()}
        else if(!this.pend&&f.ht<-(PERIL[h[0]]?.16:.1)&&f.state==='str')this.nextHit()}
      else if(f.state==='rec'){if(f.t>=f.recT){f.state='idle';f.think=lerp(...D.think,Math.random())*(1-.12*f.ph)*f.spd;f.gc=0;f.gcM=D.pat[0]+(Math.random()*(D.pat[1]-D.pat[0]+1)|0);f.an.stop();f.k=9;if(D.hop&&Math.random()<.5)f.kv=-5}}
      else if(f.state==='hone'){if(f.t>.6&&f.t<2.2){f.e=Math.min(f.eM,f.e+dt*8.5);if(Math.random()<dt*20)G.sp(lerp(f.a.x,f.b.x,Math.random()),f.a.y,f.a.z,0,1,0,.2,.004,[2,2.4,3])}if(f.t>2.4){f.state='idle';f.think=.35;f.an.stop()}}
      else if(f.state==='turn'){if(f.t>1.5){f.state='idle';f.think=.25;f.an.stop()}}
      else if(f.state==='open'){if(f.t>3.4){f.e=f.eM*.35;f.own.uKeen.value=1;f.state='idle';f.think=.5;f.an.stop();G.ui.open(false)}}
      if(this.pend&&(this.pend.t-=dt)<=0)this.hurt(this.pend.h)}
    // --- player
    p.t+=dt;p.rip-=dt;p.ct=(p.ct||0)-dt;p.buf-=dt;p.stT+=dt;if(p.mind>0)p.mind-=dt;if(p.held)p.hT+=dt;p.opt={};
    if(!p.gHold&&p.gd&&this.time-p.gAt>.2&&this.time-p.gUp>.05)p.gd=false;if(p.gHold&&!p.gd&&this.can('g')&&p.state!=='atk'&&p.state!=='charge')p.gd=true;
    p.st=Math.max(0,p.st-dt*(p.stT<.7?0:p.gd?13:42)*this.S.wrist);
    if(p.state==='ev'){const D2=p.ev==='up'?.6:p.ev==='press'?.5:.42,u=clamp(p.t/D2);if(p.ev==='up'){p.y=Math.max(0,4*.82*u*(1-u));p.opt.air=u<1?.6:0;if(u>=1)p.y=0}else if(p.ev==='left'||p.ev==='right'){const a=(p.ev==='left'?-1:1)*(f.def.giant?.62:.95)*EASE.o(u),d=a-(p.ea||0);p.ea=u>=1?0:a;const c=Math.cos(d),s=Math.sin(d),x=p.x-f.x,z=p.z-f.z;p.x=f.x+x*c+z*s;p.z=f.z-x*s+z*c;p.opt.hop=u;p.opt.sd=[p.ev==='left'?1:-1,0]}else if(p.ev==='back'){if(p.t<dt*1.5)p.kv=-8.5;p.opt.hop=u;p.opt.sd=[0,-1]}
      if(u>=1){p.state='idle';p.y=0;p.ea=0;if(p.ok==='G'&&f.state!=='open'){// came down on the blade
          const pt=t4;this.foeSpot(pt);this.addHeat(1);G.ui.word('踏刀');G.sfx.hit(1);G.stop(.08);G.shake(.4);G.sparks(pt.x,.6,pt.z,40,6,[0,.4,0]);G.dust(p.x,0,p.z,10,2.4,.6);this.reward(1.35,true);this.grind(8*this.mult())}}}
    else if(p.state==='atk'){const o=p.at;if(!p.hitDone){const g=this.gap,want=D.gap-(D.giant?.5:.12);if(p.hk){this.foeSpot(t4);p.hk.d=p.aim(p.hk,t4)}if(g>want&&(p.t>o.w*.4))p.adv=Math.min((g-want)/Math.max(o.h-p.t,.03),o.reach?26:g>4.5?9:14);p.cut=p.t>o.w;if(p.t>=o.h)this.myHit()}else{if(p.t>o.h+.1)p.cut=false;if(p.after&&p.t>o.h+.1){const a=p.after;p.after=null;a()}else if(p.held&&p.hT>.24&&p.t>o.h+.08){p.state='charge';p.t=0;p.an.play([[.22,LN.H.wind,'o'],[3,LN.H.wind]]);G.sfx.charge()}else if(p.buf>0&&p.t>o.h+(o.big?.24:.1)&&live){p.buf=0;p.state='idle';this.light()}else if(p.t>o.h+.34)p.state='idle'}}
    else if(p.state==='charge'){if(p.t>.42&&!p.cf){p.cf=1;G.sfx.ready();p.flash=.5;p.own.uFlash.value.set(2,1.4,.6,.5)}if(p.t>1.6)this.heavy()}
    else if((p.state==='hurt'&&p.t>.42)||(p.state==='recoil'&&p.t>.3)||(p.state==='broken'&&p.t>.95)){if(p.state==='broken')p.st=0;p.state='idle'}
    else if(p.state==='drink'){if(p.t>.42&&!p.dr){p.dr=1;p.hp=Math.min(p.hpM,p.hp+p.hpM*.42);for(let i=0;i<8;i++)G.puff(p.x+(Math.random()-.5)*.4,.8+Math.random(),p.z+(Math.random()-.5)*.4,0,.8,0,.6,.12,[.5,1.1,1.3],0)}if(p.t>.9){p.state='idle';p.dr=0}}
    if(p.state!=='charge')p.cf=0;if(p.state!=='drink')p.dr=0;
    if(live&&p.buf>0&&p.state==='idle'){p.buf=0;p.gd=false;this.light()}
    if(live&&p.state==='recoil'&&p.t>.16&&p.gHold)p.gd=true;
    // --- movement along the line between them
    const[dx,dz]=this.dir();if(!this.bind){const mv=(m,s)=>{m.x+=dx*s*dt;m.z+=dz*s*dt};if(p.adv)mv(p,p.adv);p.adv=0;if(f.state==='str'&&f.adv)mv(f,-f.adv);
      p.kv=damp(p.kv,0,7,dt);f.kv=damp(f.kv,0,7,dt);mv(p,p.kv);mv(f,-f.kv);
      if(live||this.mode==='intro'){const g=this.gap;if(f.state==='idle'&&this.mode==='fight'){const e=f.wantG-g;f.ws=damp(f.ws||0,clamp(-e*1.6,-1.3,2.6),4,dt);mv(f,-f.ws);const s=f.side*(D.giant?.4:.55)*dt;f.x+=dz*s;f.z-=dx*s}
        if(p.state==='idle'&&f.state!=='open'&&f.state!=='str'){const far=g-(D.gap+2.1);if(far>0)mv(p,Math.min(2.4,far*2))}const mn=D.giant?2.7:1.18+.22*f.s;if(this.gap<mn){const e=(mn-this.gap)/2;p.x-=dx*e;p.z-=dz*e;f.x+=dx*e;f.z+=dz*e}
        const cx=(p.x+f.x)/2,cz=(p.z+f.z)/2,k=Math.min(1,dt*.35);p.x-=cx*k;p.z-=cz*k;f.x-=cx*k;f.z-=cz*k;for(const m of[p,f]){const r=hyp(m.x,m.z);if(r>5.6){m.x*=5.6/r;m.z*=5.6/r}}}
      if(p.state!=='dead')p.face(f,p.state==='ev'?22:16,dt);if(f.state!=='dead')f.face(p,f.state==='str'&&f.ht<f.sw?3.5:f.state==='open'||f.state==='rec'?3:9,dt)}
    else this.bindTick(dt);
    // --- pose
    let base=this.over==='win'&&this.overT>3.4?PO.low:PO.li,k=13;if(this.bind){base=this.bind.P;k=26;p.an.stop()}else if(p.gd){base=PO.guard;k=30;const h=f.state==='str'&&!f.done&&this.hit();if(h&&f.ht<.42&&!PERIL[h[0]]){this.meet(h[0],t4);const g=GD[h[0]];base=p.hold(t4,g.d,h[0]==='T'?.62:.5,g.c);k=26}if(p.an.K&&p.an.left<.14)p.an.stop()}
    p.draw(dt,base,k);f.draw(dt,f.def.idle,f.k);f.k=damp(f.k,12,2,dt);
    if(!this.bind){const hv=p.own.uHeat.value;hv.w=damp(hv.w,p.mind>0?1.5:.16+p.heat*.15+(p.heat>=5?.45+.15*Math.sin(this.gt*8):0)+(p.state==='charge'?p.t*.8:0),7,dt)}if(f.glow>0){f.glow-=dt*2.2;f.own.uFlash.value.w=Math.max(f.flash,Math.max(0,f.glow)*.8)}
    if(p.heat>=4&&Math.random()<dt*14&&live){const u=Math.random();G.puff(lerp(p.a.x,p.b.x,u),lerp(p.a.y,p.b.y,u),lerp(p.a.z,p.b.z,u),0,.6,0,.5,.06,[.4,1.4,2.4],0)}
    if(this.over==='lose'&&this.gap<D.gap+.2){const e=(D.gap+.2-this.gap)*Math.min(1,dt*3);f.x+=dx*e;f.z+=dz*e}if(this.over){this.overT+=dt;if(this.over==='lose'&&this.overT>.5&&f.state!=='rest'){f.state='rest';f.cut=false;f.k=4;f.an.stop();f.kv=-2}if(this.over==='win')this.after(dt);if(this.over==='win'&&f.def.giant&&this.overT>2.4){const q=clamp((this.overT-2.4)/2.2);f.own.uDis.value=q;f.mesh.visible=q<1;for(const c of f.capes)c.mesh.visible=q<.35;if(q>0&&q<1&&Math.random()<dt*70){const a=Math.random()*TAU,r=.3*f.s;G.puff(f.x+Math.cos(a)*r,Math.random()*1.7*f.s,f.z+Math.sin(a)*r,.3,.5,.2,1.4,.09*f.s,[.9,.36,.14],0,{dr:.6})}}}}
  // when it is done: the lamp goes out, the collar breaks, morning comes
  after(dt){const f=this.f,p=this.p,t=this.overT,id=f.def.id,U=G.U;if(t>3.4){p.base=PO.low;p.ex=0}if(t>.6)f.ex=id==='tao'||id==='gen'?(t>2.1?4:3):f.ex;if(id!=='gen'&&id!=='tao')f.own.uLit.value=damp(f.own.uLit.value,t>1?(t<1.7&&Math.sin(t*47)>.2?.8:0):1,14,dt);
    if(id==='tao'){if(t>1.5&&!this.snap){this.snap=1;t4.set(f.x,f.y+1.42*f.s,f.z);G.sparks(t4.x,t4.y,t4.z,60,5,[0,.3,0]);G.light(t4.x,t4.y,t4.z,[7,2,1],6,.25);G.sfx.taken();G.shake(.25)}if(this.snap)f.own.uLit.value=0}
    if(id==='shan'){if(t>4.6&&!this.pal){const m=this.pal=new Man('tao',null);m.base=PO.low;m.ex=4;m.own.uLit.value=0;const[dx,dz]=this.dir();m.x=p.x-dz*.95+dx*.12;m.z=p.z+dx*.95+dz*.12;m.lx=m.x;m.lz=m.z;m.yaw=p.yaw+.25;for(let i=0;i<30;i++)m.draw(1/30,PO.low,20)}
      if(this.pal)this.pal.draw(dt,PO.low,10);if(t>3){const q=clamp((t-3)/6),e=q*q*(3-2*q);if(!this.sky0)this.sky0=['uSunC','uSky','uGnd','uFogC','uFogD','uSkyT','uClC'].map(k=>[k,U[k].value.clone()]);const T1={uSunC:[2.3,1.6,1.05],uSky:[.3,.36,.48],uGnd:[.2,.16,.14],uFogC:[.82,.6,.44],uFogD:[.5,.5,.58],uSkyT:[.2,.34,.58],uClC:[.95,.68,.52]};for(const[k,a]of this.sky0){t1.set(...T1[k]);U[k].value.copy(a).lerp(t1,e)}U.uGlow.value=1-e*.97}}}
  pick(){const f=this.f,S=f.def.S[Math.min(f.ph,f.def.S.length-1)],fr=f.e/f.eM;let L=S.filter(q=>q!==f.last&&(!q.after||fr<1-q.after||f.ph>0));if(this.gap>f.def.gap+1.6){const F=L.filter(q=>q.far);if(F.length&&Math.random()<.7)L=F}let w=0;for(const q of L)w+=q.w||1;let r=Math.random()*w;for(const q of L){r-=q.w||1;if(r<=0){f.last=q;return q}}return f.last=L[0]}
  // the first time each kind of blow comes, time waits for the answer
  teach(h){const l=PERIL[h[0]]?h[0]:'n',tt=G.sv.tut;if(tt[l]>=(l==='n'?3:2)||this.o.noTeach)return;const f=this.f,p=this.p;const at=l==='n'?.12:.3;if(f.ht<at+.12&&!f.tch){f.tch=1;this.slowed={l,f:f.qi};G.ui.teach(l);tt[l]=(tt[l]||0)+1;G.save()}}
  get waiting(){const s=this.slowed;if(!s)return false;const f=this.f,p=this.p;const ok=s.l==='n'?p.gd:p.state==='ev'&&p.t<.3;if(ok||f.done||f.state!=='str'||this.over){this.slowed=null;f.tch=0;G.ui.teach(null);if(ok&&s.l==='n'){p.gAt=this.time}return false}return true}
  dispose(){if(this.sky0){for(const[k,a]of this.sky0)G.U[k].value.copy(a);G.U.uGlow.value=1}if(this.pal)this.pal.free();this.p.free();this.f.free();G.sfx.grind(0,0)}
}
G.Duel=Duel;
}
