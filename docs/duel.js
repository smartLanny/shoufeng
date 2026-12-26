// The duel: two people, one line between them. Clashes grind the edge down; a blunt blade can be taken
'use strict';
{
// feet and hips under a guard
const SET={h:[0,-.2,.05],hy:-.16,ft:[.1,.36,.14,-.36,0,0]},SETF={h:[0,-.17,.14],hy:.05,ft:[.1,.4,.14,-.36,0,0],p:.18};
const lerp3=(a,b,t)=>V3(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t));
const mixP=(a,b,t)=>{const o=Object.assign({},b);for(const n of['w','d','c','h','hr'])o[n]=a[n].map((v,i)=>lerp(v,b[n][i],t));return o};
const SETH={h:[0,-.25,.16],hy:.05,ft:[.14,.42,.18,-.38,0,0],p:.34},SETG={h:[0,-.4,.12],hy:0,ft:[.2,.4,.24,-.36,0,0],p:.52};
const T=THREE,LN=G.LINES,PO=G.POSES,GD=G.GUARD,v=()=>V3();
const PERIL=G.PERIL={G:{c:'扫',a:'up'},S:{c:'突',a:'down'},H:{c:'劈',a:'side'}};
const t1=v(),t2=v(),t3=v(),t4=v(),mq=new T.Quaternion(),ax=V3(0,0,1),q0=new T.Quaternion(),q1=new T.Quaternion(),qI=new T.Quaternion(),e0=new T.Euler();
// closest points of two segments, for where the blades really meet
const seg=(a,b,c,d,o)=>{const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=d.x-c.x,vy=d.y-c.y,vz=d.z-c.z,wx=a.x-c.x,wy=a.y-c.y,wz=a.z-c.z;const A=ux*ux+uy*uy+uz*uz,B=ux*vx+uy*vy+uz*vz,C=vx*vx+vy*vy+vz*vz,D=ux*wx+uy*wy+uz*wz,E=vx*wx+vy*wy+vz*wz,dn=A*C-B*B;let s=dn>1e-6?clamp((B*E-C*D)/dn):.5,t=clamp((B*s+E)/C);s=clamp((B*t-D)/A);o.set((a.x+ux*s+c.x+vx*t)/2,(a.y+uy*s+c.y+vy*t)/2,(a.z+uz*s+c.z+vz*t)/2);return hyp(a.x+ux*s-c.x-vx*t,a.y+uy*s-c.y-vy*t,a.z+uz*s-c.z-vz*t)};
// the end of a cut keeps drifting a little: a held breath, not a freeze
const SET2=E=>G.vary(E,{w:[E.w[0]*1.04,E.w[1]-.02,E.w[2]],c:[E.c[0]+.03,E.c[1]*1.04,E.c[2]],h:[E.h[0],E.h[1]-.02,E.h[2]+.02]});
class Man{
  constructor(id,def){const b=G.buildBody(id);this.id=id;this.def=def;this.C=b.C;this.wi=b.wi;this.mesh=b.mesh;this.s=b.C.scale;const r=this.rig=new G.Rig(b.mesh,b.C.dim,this.s);r.wi=b.wi;r.small=id==='liq';r.armR=G.ARMR[id];if(def&&!def.giant)r.up=.05;/* the camera stands a hand above her eyes: any more and one looks up under her chin */r.grip2=b.wi.g2;r.noGrip=!!b.C.noGrip;r.fist=G.FIST[id]||0;for(const c of b.ch)new G.Chain(r,c);this.own=b.mesh.userData;this.own.uRim.value.set(.2,.24,.28);if(b.face){this.own.uFace.value=G.actorFace(b.face.p);this.own.uFR.value.set(...b.face.rect);this.own.uFS.value=b.mesh.geometry.userData.shade||(b.mesh.geometry.userData.shade=G.faceShade(b.mesh.geometry,b.face.rect));this.ex=0;this.bl=1+Math.random()*3}
    if(b.wh){r.bind[16]=b.wh;const cy=r.d.hip+r.d.wst,o=[0,b.wh[1]-cy,b.wh[2]];this.spin=0;this.sv=.6;r.extra=(r,dt)=>{this.spin+=this.sv*dt;this.sv=damp(this.sv,.5,1.6,dt);r.pos[16].set(...o).applyQuaternion(r.q[1]).add(r.pos[1]);r.q[16].copy(r.q[1]).multiply(mq.setFromAxisAngle(ax,this.spin))}}
    this.an=new G.Anim(r);this.base=def?def.idle:PO.li;Object.assign(r.cur,{h:[...this.base.h],w:[...this.base.w],d:[...this.base.d],c:[...this.base.c]});if(this.base.ld){r.cur.lh=[...this.base.lh];r.cur.ld=[...this.base.ld]}
    G.scene.add(b.mesh);b.mesh.userData.fig=1;this.capes=[];for(const c of b.C.capes||[]){const q=new G.Cape(r,c);this.capes.push(q);G.scene.add(q.mesh);q.mesh.userData.fig=1}
    this.trail=new G.Trail();this.trail.m.material.uniforms.c.value.set(...(def?(def.giant||def.id==='tao'?[2.2,.8,.35]:[.95,.95,1]):[.45,1.0,1.5]));G.scene.add(this.trail.m);this.trail.m.userData.fig=1;if(r.d.dual){this.trail2=new G.Trail();this.trail2.m.material.uniforms.c.value.set(.85,.95,1.1);G.scene.add(this.trail2.m)}
    this.a=v();this.b=v();this.a2=v();this.b2=v();this.x=0;this.z=0;this.y=0;this.yaw=0;this.kv=0;this.lx=0;this.lz=0;this.state='idle';this.t=0;this.k=12;this.cut=false;this.opt={};this.flash=0;this.adv=0;
    r.step=k=>{if(this.y>.05)return;const f=r.feet[r.feet[0].dn?0:1];G.sfx.step(this,k);if(G.mirror.on){G.mirror.ripple(this.x+(Math.random()-.5)*.3*this.s,this.z+(Math.random()-.5)*.3*this.s,.55*Math.min(1.6,this.s))}else if(this.s>1.4||Math.random()<.5)G.dust(this.x,0,this.z,this.s>2?5:2,.6,.35*this.s,null,.2);if(this.s>2)G.shake(.16)};
    G.armParts&&G.armParts(this,b)}
  // where a local direction must point for the blade to pass through a world point
  local(p,o){const dx=p.x-this.x,dz=p.z-this.z,c=Math.cos(this.yaw),s=Math.sin(this.yaw);return o.set((dx*c-dz*s)/this.s,(p.y-this.y)/this.s,(dx*s+dz*c)/this.s)}
  chest(P,o){const d=this.rig.d,l=this.rig.ls;return o.set(P.h[0]*l,d.hip+P.h[1]*l-.03*l+d.wst,P.h[2]*l)}
  aim(P,p){const q=this.local(p,t1),c=this.chest(P,t2),a=P.c[1]+P.hr[1],cy=Math.cos(a),sy=Math.sin(a),w=P.w;const ps=this.rig.ps,hx=(w[0]*cy+w[2]*sy)*ps+c.x,hy=w[1]*ps+this.rig.d.sh-.18+c.y,hz=(-w[0]*sy+w[2]*cy)*ps+c.z;const dx=q.x-hx,dy=q.y-hy,dz=q.z-hz,l=hyp(dx,dy,dz)||1;return[(dx*cy-dz*sy)/l,dy/l,(dx*sy+dz*cy)/l]}
  // hand position that lays the blade, held along d, across a world point k metres above the grip
  hold(p,d,k,cyaw,S=SET){const q=this.local(p,t1),l=hyp(...d),P={h:S.h,c:[S.p||.12,cyaw-S.hy,S.r||0],hr:[0,S.hy,0],hd:[0,0,0],fw:.85,ft:S.ft,d},ps=this.rig.ps;const c=this.chest(P,t2),cy=Math.cos(cyaw),sy=Math.sin(cyaw);d=[d[0]/l,d[1]/l,d[2]/l];
    // an arm is only so long: if the hand cannot get there it stops at full stretch, and the blade turns to pass through the point all the same
    const D=this.rig.d,qh=q0.setFromEuler(e0.set(0,S.hy,0,'YXZ')).slerp(qI,.45),sj=t3.set((S.left?1:-1)*D.shw,D.sh-.18,0).applyQuaternion(q1.setFromEuler(e0.set(P.c[0],P.c[1],P.c[2],'YXZ')).premultiply(qh)).add(c),R=(D.ul+D.fl)*.985+.04*ps;let hx=q.x-d[0]*k-sj.x,hy=q.y-d[1]*k-sj.y,hz=q.z-d[2]*k-sj.z;const hl=hyp(hx,hy,hz);if(hl>R){const m=R/hl;hx*=m;hy*=m;hz*=m}hx+=sj.x;hy+=sj.y;hz+=sj.z;const ex=q.x-hx,ey=q.y-hy,ez=q.z-hz,el=hyp(ex,ey,ez)||1;d=[ex/el,ey/el,ez/el];
    const x=hx-c.x,y=hy-c.y-D.sh+.18,z=hz-c.z;P.w=[(x*cy-z*sy)/ps,y/ps,(x*sy+z*cy)/ps];P.d=[d[0]*cy-d[2]*sy,d[1],d[0]*sy+d[2]*cy];return P}
  // how high a blow meets this one: her own shoulders, whatever her size
  get shy(){const d=this.rig.d;return(d.hip+d.wst+d.sh-.18)*this.s}
  // the whole body takes the blow: tipped away from it, off the ground if there is little of it, and back
  knock(k=1,side=0,hop=0){this.rk={t:0,k,side,hop}}
  draw(dt,base,k){let tl=null,ho=0;if(this.rk&&!this.opt.tum){const R=this.rk;R.t+=dt;const u=R.t/.52;if(u>=1)this.rk=null;else{const a=Math.min(1,R.t/.045)*Math.pow(1-u,1.4)*Math.cos(u*4.2),h=R.t/.26;tl=[-R.k*a,R.side*R.k*.9*a];if(R.hop&&h<1)ho=R.hop*4*h*(1-h);else if(R.hop&&!R.dn){R.dn=1;if(G.mirror.on)G.mirror.ripple(this.x,this.z,1.6);else G.dust(this.x,0,this.z,4,1.6,.4,null,.2)}}}this.an.tick(dt,base||this.base,k||this.k);const vx=(this.x-this.lx)/Math.max(dt,.004),vz=(this.z-this.lz)/Math.max(dt,.004);this.lx=this.x;this.lz=this.z;const c=Math.cos(this.yaw),s=Math.sin(this.yaw);if(dt>0){this.vf=damp(this.vf||0,clamp(vx*s+vz*c,-7,7),20,dt);this.vs=damp(this.vs||0,clamp(vx*c-vz*s,-7,7),20,dt)}
    const C=this.rig.cur,Y=this.y+ho+(C.ay||0)*this.s,S0=this.state,push=Math.abs(this.kv)>1.1&&S0!=='ev'||this.slide,cutting=this.cut||S0==='atk'||S0==='str'&&this.ht<.45;
    if(this.def&&this.rig.fist&&G.cam){const c=G.cam.position,yw=this.yaw+(C.tw||0),X=c.x-this.x,Z=c.z-this.z,k=this.s;(this.rig.eye=this.rig.eye||new THREE.Vector3()).set((X*Math.cos(yw)-Z*Math.sin(yw))/k,(c.y-Y)/k,(X*Math.sin(yw)+Z*Math.cos(yw))/k)}
    this.rig.solve(this.x+(this.jx||0),Y,this.z+(this.jz||0),this.yaw+(C.tw||0),this.vf||0,this.vs||0,dt,Object.assign({lean:this.def?this.def.lean:.12,up:Y,still:push||this.ng||cutting&&!(S0==='str'&&this.adv>1.2&&this.ht>.2),slide2:push,qk:cutting},Y>.06?{air:.6}:0,tl?{tilt:tl}:0,this.opt));
    if(dt>0&&push&&Y<.05&&Math.random()<dt*34*Math.min(1,Math.abs(this.kv)/3+(this.slide?1:0))){const f=this.rig.feet[Math.random()<.5?0:1];if(G.mirror.on){G.mirror.ripple(f.wx,f.wz,.5);G.puff(f.wx,.06,f.wz,(Math.random()-.5)*1.4,.9+Math.random(),(Math.random()-.5)*1.4,.35,.07*this.s,[.5,.62,.75],1,{g:5,a:.6})}else G.dust(f.wx,0,f.wz,1,1.1,.34*this.s,null,.3)}
    this.rig.world(15,0,.12,0,this.a);this.rig.world(15,0,this.wi.tip,0,this.b);if(this.C.edge&&(this.state==='bind'||this.state==='open')){const E=this.C.edge;this.rig.world(E.b,...E.p,this.a);this.rig.world(E.b,...E.q,this.b)}this.rig.world(15,0,lerp(this.wi.mid,this.wi.tip,.15),0,t3);
    this.trail.big=this.def?this.def.giant||this.def.heavy:this.bigCut;this.trail.tick(dt,this.cut&&!this.off,t3,this.b);if(this.trail2){this.rig.world(17,0,.12,0,this.a2);this.rig.world(17,0,this.wi.tip,0,this.b2);this.rig.world(17,0,.3,0,t4);this.trail2.tick(dt,this.cut&&this.off,t4,this.b2)}
    if(this.def&&!this.def.giant||this.def){const S=this.state,on=S==='str'&&!this.done&&this.sw>0;const u=on?clamp(this.ht/this.sw*1.5-.5):0;const tg=S==='open'||S==='bind'||S==='dead'?0:1+u*(this.glowK||1);this.own.uKeen.value=damp(this.own.uKeen.value,tg,on?40:14,Math.max(dt,.001))}
    if(dt>0)for(const q of this.capes)q.step(Math.min(dt,.033));if(this.own.uFace.value){this.bl-=dt;if(this.bl<-.13)this.bl=1.6+Math.random()*3.4;const S=this.state,e=this.ex||(S==='hurt'||S==='broken'||S==='open'||S==='dead'?3:(S==='atk'||S==='bind'||S==='charge')&&this.id!=='gen'?2:this.bl<0?1:0);const e4=e===4?(this.bl<0?1:0):e===5?2:e,U=this.own;U.uFC.value.set(e4&1,e4>1?0:1);if(U.uFM)e===5?U.uFM.value.set(0,1):U.uFM.value.copy(U.uFC.value)}this.flash=damp(this.flash,0,12,dt);this.own.uFlash.value.w=this.flash}
  face(o,k,dt){this.yaw=dampAng(this.yaw,Math.atan2(o.x-this.x,o.z-this.z),k,dt)}
  free(){if(this.freed)return;this.freed=true;
    for(const m of[this.mesh,this.trail.m,this.trail2?.m,...this.capes.map(c=>c.mesh)])if(m){G.scene.remove(m);m.geometry.userData.shade?.dispose();m.geometry.dispose()}
    // Cape materials are shared. Disposing the skin also releases its depth material.
    this.trail.m.material.dispose();this.trail2?.m.material.dispose();this.mesh.material.dispose();this.mesh.children[0]?.material.dispose()}
}
G.Man=Man;
const CHAIN=['L','R','U','T'];
class Duel{
  constructor(def,o={}){this.def=def;this.o=o;const S=o.stat||{grind:1,hp:100,wrist:1,drinks:3};this.S=S;const hard=this.hard=o.hard||0;
    this.ev={};this.lt=[];G.hudHide&&G.hudHide(0);this.on('strike',e=>{this.sn=(this.sn||0);G.Show.strike(this,e.id,this.sn++);});const p=this.p=new Man(o.hero||G.heroId()),f=this.f=new Man(def.id,def);p.z=2.1+def.gap*.35;f.z=-1.6;p.yaw=PI;f.yaw=0;for(const m of[p,f]){m.lx=m.x;m.lz=m.z}
    p.hp=p.hpM=S.hp;p.st=0;p.heat=o.heat0||0;p.drinks=S.drinks;p.gd=false;p.gAt=-9;p.gUp=-9;p.gW=.2;p.ci=0;p.buf=0;p.chain=0;p.rip=0;p.held=false;p.hT=0;p.charge=0;p.mind=0;p.stT=0;
    f.eM=def.edge*(1+hard*.14);f.e=f.eM;f.ph=0;f.spd=1-hard*.06;f.think=1.2;f.gc=0;f.gcM=4;f.hone=9;f.last=null;f.wantG=def.gap+.9;f.side=1;f.sT=2;
    this.time=0;this.n={clash:0,hurt:0,best:0,t:0,block:0,ev:0};this.over=null;this.bind=null;this.gt=0;this.pend=null;this.M=v();this.in=[];this.slowed=null;this.lineIn=null;this.show=null;this.mode='intro';if(o.quick)this.mode='fight';
    f.own.uKeen.value=1;p.own.uHeat.value.set(.35,1.5,2.9,0);if(!o.quick)G.Show.enter(this)}
  // others may listen: clash block hit counter rip open fin turn win dead
  on(e,fn){(this.ev[e]=this.ev[e]||[]).push(fn);return this}
  emit(e,o){for(const f of this.ev[e]||[])f(o||{},this)}
  get gap(){return hyp(this.p.x-this.f.x,this.p.z-this.f.z)}
  dir(){const g=this.gap||1;return[(this.f.x-this.p.x)/g,(this.f.z-this.p.z)/g]}
  // the meeting point in front of the player for a blow along a line
  meet(l,o){const[dx,dz]=this.dir(),g=GD[l]||GD.R,p=this.p,q=lerp(1,p.shy/1.45,.55),a=p.rig.ps;const low=l==='G'||l==='U',y=((low?1.38:1.5)+g.m[1])*q,k=(l==='G'?.45:.68)*lerp(.55,1,a),m=(g.m[0]-(l==='G'?0:.27))*lerp(.7,1,a);// off her right shoulder, where the camera can see steel on steel
    return o.set(p.x+dx*k+dz*m,Math.max(.25,y),p.z+dz*k-dx*m)}
  // how far up her blade the other one lands; short arms meet it further out
  up(l){return clamp((l==='T'?.3:.5)/Math.pow(this.p.rig.ps,.9),.2,1)}
  mult(){return this.S.grind*(1+.13*this.p.heat)}
  // ---------------- input
  press(k){const p=this.p;if(this.show){this.show.tap();return}if(this.over||this.mode!=='fight')return;if(this.bind){return}
    if(k==='g'){const n=this.time;p.gW=n-p.gAt<.34&&!p.gHit?Math.max(.075,p.gW*.55):.2;p.gHit=false;p.gAt=n;p.gHold=true;if(this.can('g')){p.gd=true;if(p.state==='atk'||p.state==='charge'){p.state='idle';p.an.stop();p.cut=false}p.k=34}if(this.pend&&p.state!=='ev')this.land(this.pend.h,true)}
    else if(k==='a'){p.held=true;p.hT=0;if(this.f.state==='open'){if(!(this.st&&this.st.hold))this.startBind();return}p.buf=.24}
    else if(k==='h'){if(p.drinks>0&&p.hp<p.hpM&&this.can('h')){p.drinks--;p.state='drink';p.t=0;p.gd=false;p.cut=false;p.an.play([[.22,PO.drink,'o'],[.75,PO.drink],[.95,PO.li]]);G.sfx.drink();if(this.f.state==='idle'&&Math.random()<.7)this.f.think=Math.min(this.f.think,.12)}}}
  release(k){const p=this.p;if(k==='g'){p.gHold=false;p.gUp=this.time}else if(k==='a'){p.held=false;if(p.state==='charge')this.heavy()}}
  cancelTap(k){const p=this.p;if(k==='a'){p.held=false;p.buf=0;if(p.state==='atk'&&!p.hitDone){p.state='idle';p.an.stop();p.cut=false}if(p.state==='charge'){p.state='idle';p.an.stop()}}else{p.gHold=false;p.gd=false;p.gW=.2;p.gAt=-9}}
  can(k){const s=this.p.state;if(s==='hurt'||s==='broken'||s==='dead'||s==='bind')return false;if(s==='ev')return k==='a'?this.p.t>.3:this.p.t>.26;if(s==='drink')return k==='e'||k==='g';if(s==='atk')return k==='g'||k==='e'?true:k==='h'?this.p.t>.3:false;return true}
  swipe(d){const p=this.p,f=this.f;if(this.show||this.over||this.bind||this.mode!=='fight'||!this.can('e'))return;p.gd=false;p.gHold=false;p.held=false;p.cut=false;p.state='ev';p.t=0;p.ok=false;p.ev=d;
    if(d==='down'){const h=f.state==='str'&&this.hit(),th=h&&h[0]==='S'&&f.ht<.85;p.ev=th?'press':'back';if(th){p.an.play([[.1,PO.press,'o'],[.42,PO.press],[.6,PO.li]])}else p.an.play([[.1,PO.guard,'o'],[.34,PO.li]])}
    else if(d==='up')p.an.play([[.16,PO.jump,'o'],[.4,PO.fall,'io'],[.56,PO.press],[.68,PO.li]]);else p.an.play([[.1,G.mkP([-.2,-.36,.26],[.3,.6,.7],[.2,d==='left'?.35:-.45,d==='left'?-.12:.12],[0,-.2,0],[0,0,d==='left'?-.12:.12],1),'o'],[.4,PO.li]]);G.sfx.dodge(d);G.dust(p.x,0,p.z,4,1.2,.4);if(G.mirror.on)G.mirror.ripple(p.x,p.z,1)}
  // ---------------- player blows
  strike(l,o){const p=this.p,f=this.f;p.state='atk';p.t=0;p.hitDone=false;p.gd=false;p.at=o;p.at.l=l;const L=LN[l],w=o.w,h=o.h;this.foeSpot(t4);const hit=Object.assign({},L.hit);hit.d=p.aim(hit,t4);p.hk=hit;p.bigCut=!!o.big;let W=L.wind,E=L.end;if(o.spin){W=G.vary(W,{tw:TAU*.3});hit.tw=TAU;E=G.vary(E,{tw:TAU})}
    p.an.play([[w,W,'o'],[h,hit,'w'],[h+.1,E,'o3'],[h+.27,SET2(E),'l'],[h+.52,PO.li,'io']]);if(!o.quiet)G.sfx.swing(p,o.big?1:0,h*.5)}
  foeSpot(o){const f=this.f,[dx,dz]=this.dir(),k=f.def.giant?1.35:.4*f.s;const y=f.def.giant?1.55:1.22*Math.min(1.25,f.s);return o.set(f.x-dx*k,y,f.z-dz*k)}
  light(){const p=this.p,far=clamp((this.gap-this.f.def.gap-1)/11,0,.13);if(p.rip>0){p.rip=0;p.ci=p.ri==='L'?1:p.ri==='R'?0:3;this.strike(CHAIN[p.ci],{w:.05,h:.12,d:6,rip:1});p.ci=(p.ci+1)%4;p.ct=.7;return}if(p.ct<=0)p.ci=0;const l=CHAIN[p.ci],last=p.ci===3;this.strike(l,{w:last?.1:.07,h:(last?.21:.15)+far,d:last?4.4:2.7,spin:last});p.ci=(p.ci+1)%4;p.ct=.75}
  heavy(){const p=this.p,full=p.t>.42;if(full&&p.heat>=5&&!this.o.noUlt){this.ult();return}this.strike('H',{w:.04,h:full?.15:.17,d:full?8:4.4,big:1,brk:full})}
  ult(){const p=this.p,g=this.o.gift||'深潜';p.heat=g==='折返'?2:0;G.ui.word(g);G.sfx.ult();G.slow(.35,.22);G.ringFx(p.x,0,p.z,.3,3.4,.5,[.6,1.8,3],.5);this.ulT=0;
    if(g==='折返'){this.strike('L',{w:.06,h:.13,d:9,big:1,brk:1,ult:1});p.after=()=>this.strike('R',{w:.05,h:.13,d:11,big:1,brk:1,ult:1})}
    else if(g==='余温'){p.mind=5;this.strike('U',{w:.08,h:.17,d:11,big:1,brk:1,ult:1})}
    else if(g==='抖包袱')this.strike('T',{w:.3,h:.4,d:16,big:1,brk:1,ult:1,stun:1.5});else if(g==='开闸')this.strike('H',{w:.16,h:.27,d:14,big:1,brk:1,ult:1,stun:1.7});else if(g==='越界')this.strike('S',{w:.12,h:.2,d:18,big:1,brk:1,ult:1,reach:9});else if(g==='放行')this.strike('R',{w:.12,h:.21,d:18,big:1,brk:1,ult:1,push:7});else this.strike('H',{w:.12,h:.23,d:16,big:1,brk:1,ult:1})}
  grind(n){const f=this.f;f.e=Math.max(0,f.e-n);f.eT=0;if(f.e<=0&&f.state!=='open'&&!this.bind)this.openUp()}
  myHit(){const p=this.p,f=this.f,o=p.at,g=this.gap;p.hitDone=true;const R=(o.reach||1.75+.4*f.s+(f.def.giant?1.2:0));if(g>R||this.over)return;let mul=this.mult();const pt=t4;if(seg(p.a,p.b,f.a,f.b,pt)>.55)this.foeSpot(pt);const[dx,dz]=this.dir();
    const guardable=(f.state==='idle')&&!o.brk&&!o.rip;
    if(guardable){f.gc++;const cnt=f.gc>=f.gcM;this.clashFx(pt,cnt?1:.45,[dx*.2,.2,dz*.2],0);this.grind(1.7*mul);
      if(cnt){f.gc=0;f.gcM=f.def.pat[0]+(Math.random()*(f.def.pat[1]-f.def.pat[0]+1)|0);p.state='recoil';p.t=0;p.cut=false;p.buf=0;p.an.play([[.07,G.THROWN[o.l]||PO.recoil,'o3'],[.26,PO.recoil,'l'],[.44,PO.li]]);p.kv=-4;G.camHit(o.l==='L'?1:-1,.8);G.sfx.clash(1,0);G.stop(.07);G.shake(.3);this.begin(f.def.cnt[Math.random()*f.def.cnt.length|0]);}
      else{f.kv=-1.8;p.kv=Math.min(p.kv,-.5);const l=o.l==='L'?'R':o.l==='R'?'L':o.l;this.foeGuard(l,pt);G.stop(.03);if(f.think<.3)f.think+=.18}}
    else{const armor=f.state==='str';const d=o.d*mul*(armor?.55:f.state==='hone'?1.7:1);const wasHone=f.state==='hone';f.flash=.55;f.own.uFlash.value.set(1.6,1.3,.9,.55);G.sparks(pt.x,pt.y,pt.z,o.big?46:16,o.big?7:4.4,[-dx*.4+dz*(o.l==='R'?.5:-.5),.2,-dz*.4-dx*(o.l==='R'?.5:-.5)]);G.light(pt.x,pt.y,pt.z,[1.7,.9,.4],o.big?4.5:3,.12);{const c=t3.copy(p.b).sub(t1.copy(p.trail.h[2]?t1.set(p.trail.h[2][0]+p.trail.h[2][3]*p.trail.h[2][6],p.trail.h[2][1]+p.trail.h[2][4]*p.trail.h[2][6],p.trail.h[2][2]+p.trail.h[2][5]*p.trail.h[2][6]):p.a));if(c.lengthSq()<.01)c.set(dz,.2,-dx);G.burst(pt.x,pt.y,pt.z,o.big?1.15:.88,[2.0,1.9,1.7],1,c);c.normalize();G.sheet(pt.x,pt.y,pt.z,c,o.big?26:10,o.big?8:5.5,[5,3.4,1.6]);G.camHit((o.l==='R'||o.l==='U'?-1:1),o.big?1.1:.45,o.big?1:.35)}const el=f.state;this.emit('hit',{big:!!o.big,ult:!!o.ult,line:o.l,rip:!!o.rip,pt:pt.clone()});if(o.rip)this.emit('rip',{line:o.l,pt:pt.clone()});G.sfx.hit(o.big?1:0);G.stop(o.big?.11:.07);G.shake(o.big?.42:.16);f.def.giant||f.knock((o.big?.26:.14)/(f.def.heavy?1.8:1),o.l==='R'||o.l==='U'?-1:1);f.kv=o.push?-o.push:-(o.big?3.4:1.9)/(f.def.heavy?2:1);
      if(o.stun&&f.state!=='open'){this.toRec(o.stun);f.an.play([[.1,PO.flinch,'o'],[.5,PO.kneel],[o.stun-.2,PO.kneel],[o.stun,f.base]])}
      else if(wasHone||o.ult&&!f.def.giant){this.toRec(1.35);f.an.play([[.08,PO.flinch,'o'],[.4,PO.flinch],[.9,this.spent()],[1.3,this.spent()]])}
      else if(f.state==='rec'){f.rh=(f.rh||0)+1;{const F=o.l==='L'||o.l==='T'?PO.hurtL:PO.hurtR;f.an.play([[.05,f.def.dual?G.mir(F):F,'o3'],[.2,f.def.dual?G.mir(F):F,'l'],[.5,this.spent(),'io'],[.9,this.spent()]])};if(f.rh>=3+(f.recT>1.3?1:0))f.t=Math.max(f.t,f.recT-.05)}
      this.grind(d)}
    if(o.ult){G.ringFx(f.x,0,f.z,.4,4.2,.55,[.6,1.8,3],.7);G.buzz(40)}}
  spent(){return this.def.dual?G.mir(PO.spent):PO.spent}
  foeGuard(l,pt){const f=this.f;if(f.def.giant){f.an.play([[.06,Object.assign({},f.base,{c:[.05,-.5,0]}),'o'],[.4,f.base]]);return}const g=GD[l]||GD.R,P=f.hold(pt,g.d,.42,g.c,SET);if(f.def.dual){P.lh=[.2,-.1,.4];P.ld=[-.7,.7,.2]}f.an.play([[.045,P,'o'],[.2,G.vary(P,{h:[P.h[0],P.h[1]-.04,P.h[2]-.1],c:[P.c[0]-.12,P.c[1],P.c[2]]}),'o'],[.42,f.base]])}
  // ---------------- foe
  hit(){const f=this.f;return f.q&&f.q.hits[f.qi]}
  begin(q){const f=this.f;f.state='str';f.q=q;f.qi=0;f.rh=0;this.wind()}
  wind(){const f=this.f,[l,w0]=this.hit(),D=f.def,w=w0*f.spd,L=LN[l],sw=Math.min(.19,w*.42)*(D.heavy?1.35:1);f.ht=w;f.sw=sw;f.done=false;f.off=D.claw?l==='L':!!D.dual&&f.qi%2===1&&l!=='S'&&l!=='G';let W=L.wind,H=Object.assign({},L.hit),E=L.end;
    if(D.dual){if(f.off){const fl=LN[l==='R'?'L':l==='L'?'R':l];W=G.mir(fl.wind);H=G.mir(fl.hit);E=G.mir(fl.end);const sp=(P)=>Object.assign(P,{w:[-.34,-.3,.12],d:[-.4,-.3,.7]});W.w=W.w;[W,H,E]=[W,H,E].map(P=>{const q=Object.assign({},P);q.c=[P.c[0],-P.c[1],-P.c[2]];q.hr=[P.hr[0],-P.hr[1],P.hr[2]];return sp(q)})}else{const h={lh:[.32,-.26,.02],ld:[.45,-.1,-.8]};W=Object.assign({},W,h);H=Object.assign({},H,h);E=Object.assign({},E,h);if(l==='T'||l==='S'){W=G.mir(W);H=G.mir(H);E=G.mir(E)}}}
    if(D.giant&&l!=='S'){W=Object.assign({},W,{c:[W.c[0]*1.2,W.c[1],W.c[2]]})}
    const W2=Object.assign({},W,{w:[W.w[0]*1.04-.01,W.w[1]+.03,W.w[2]-.06],c:[W.c[0]-.04,W.c[1]*1.14,W.c[2]],h:[W.h[0],W.h[1]-.05,W.h[2]-.05]});f.gl=0;f.H=H;const a=Math.min(.42,(w-sw)*.72);f.an.play([[a,W,'o'],[w-sw,W2,'l'],[w,H,'w'],[w+.11,E,'o3'],[w+.5,SET2(E),'l']]);
    f.glowK=PERIL[l]?2:1;if(PERIL[l]){G.ui.glyph(l);G.sfx.peril(l);f.own.uFlash.value.set(2.2,.35,.12,0);f.glow=1}}
  aimHit(){const f=this.f;if(!f.H)return;const l=this.hit()[0];this.meet(l,t4);
    // an ordinary blow is laid across the meeting point and stops there, short of her
    const A={R:[-.32,.22,.34],L:[.32,.32,-.3],T:[.08,-.3,0],U:[-.28,-.06,.3]}[l];if(A){const gi=f.def.giant,x=A[0]*(gi?1.1:1),n=hyp(x,A[1],.9),d=[x/n,A[1]/n,.9/n],q=f.local(t4,t1),zh=f.def.dual?.42:gi?.08:.28,k=clamp((q.z-zh)/d[2],.3,f.wi.tip*.95),P=f.hold(t4,d,k,A[2]*(gi?.4:1),Object.assign({left:f.off},gi?SETG:f.def.heavy?SETH:SETF)),H=f.H;H.h=P.h;H.c=P.c;H.hr=P.hr;H.hd=P.hd;if(f.off){H.lh=P.w;H.ld=P.d}else{H.w=P.w;H.d=P.d}return}if(f.off){const P=Object.assign({},f.H,{w:[-f.H.lh[0],f.H.lh[1],f.H.lh[2]],c:[f.H.c[0],-f.H.c[1],0],hr:[0,-f.H.hr[1],0]});// solve in mirror space
      const q=f.local(t4,t1);t4.x=0;const c=f.chest(f.H,t2),a=f.H.c[1]+f.H.hr[1],cy=Math.cos(a),sy=Math.sin(a),w=f.H.lh;const ps=f.rig.ps,hx=(w[0]*cy+w[2]*sy)*ps+c.x,hy=w[1]*ps+f.rig.d.sh-.18+c.y,hz=(-w[0]*sy+w[2]*cy)*ps+c.z,dx=q.x-hx,dy=q.y-hy,dz=q.z-hz,n=hyp(dx,dy,dz)||1;f.H.ld=[(dx*cy-dz*sy)/n,dy/n,(dx*sy+dz*cy)/n]}
    else{f.H.d=f.aim(f.H,t4);if(f.def.dual&&(l==='T'||l==='S'))f.H.ld=[-f.H.d[0],f.H.d[1],f.H.d[2]]}}
  toRec(t){const f=this.f;f.state='rec';f.t=0;f.recT=t;f.rh=0;f.cut=false;f.H=null}
  nextHit(){const f=this.f;f.qi++;f.cut=false;if(f.qi>=f.q.hits.length){let r=f.q.rec*(1-.06*this.hard);if(this.lastPerf)r+=.3;this.toRec(r);f.an.play([[.32,this.spent(),'io'],[r,this.spent()]])}else this.wind()}
  contact(){const f=this.f,p=this.p,h=this.hit(),l=h[0],g=this.gap;f.done=true;G.sfx.swing(f,f.def.heavy?1:0,0);this.lastPerf=false;
    const reach=Math.max(f.def.giant?6.2:1.35*f.s+.95+(f.def.id==='kong'?.5:0),f.def.gap+.35);if(g>reach+(f.def.reach||0)&&l!=='P'){return}
    const ev=p.state==='ev'?p.ev:null,t=p.t,per=PERIL[l];
    if(ev==='up'&&l==='G'&&t>.04&&t<.6){p.ok='G';this.n.ev++;this.emit('counter',{line:'G'});return}
    if(ev==='press'&&l==='S'&&t<.52){this.pressDown();return}
    if((ev==='left'||ev==='right')&&t<.4){this.n.ev++;if(l==='H'){G.ui.word('让过');this.slam();this.reward(1.45,true);this.emit('counter',{line:'H'})}else G.sfx.whiff();return}
    if(ev==='back'&&t<.3)return;
    if(per){if(l==='H')this.slam();this.hurt(h);return}
    if(p.gd&&this.time-p.gAt<=p.gW||p.mind>0&&p.gd){this.land(h,true);return}
    if(p.gd){this.land(h,false);return}
    this.pend={h,t:.075}}
  slam(){const f=this.f,[dx,dz]=this.dir(),k=Math.min(this.gap*.75,2.6);const x=f.x-dx*k,z=f.z-dz*k;G.dust(x,0,z,14,3,.8);G.ringFx(x,0,z,.2,2.6,.4,[1.2,.9,.6],.4);G.shake(.55);G.sfx.slam();if(G.mirror.on)G.mirror.ripple(x,z,2)}
  reward(rec,rip){const f=this.f;this.toRec(rec);f.an.play([[.2,this.spent(),'o'],[rec,this.spent()]]);if(rip){this.p.rip=.95;this.p.ri='T'}}
  pressDown(){const p=this.p,f=this.f;p.ok='S';this.n.ev++;G.ui.word('压住');this.emit('counter',{line:'S'});G.camHit(0,1.2,1.2);const pt=t4.copy(p.b);pt.y=.3;this.clashFx(pt,1,[0,.8,0],1);this.addHeat(1);G.stop(.1);G.shake(.4);this.toRec(1.5);f.an.play([[.08,G.mkP([-.05,-.5,.5],[0,-.7,.75],[.55,.1,0],[0,-.3,.2],[0,0,0],1.2,f.def.dual?{lh:[.3,-.3,.1],ld:[.4,-.2,-.7]}:0),'o'],[.5,G.mkP([-.05,-.52,.5],[0,-.72,.72],[.58,.1,0],[0,-.32,.2],[0,0,0],1.2,f.def.dual?{lh:[.3,-.3,.1],ld:[.4,-.2,-.7]}:0)],[.8,this.spent()],[1.5,this.spent()]]);p.rip=1.1;p.ri='S';this.grind(9*this.mult())}
  addHeat(n){const p=this.p,o=p.heat;p.heat=clamp(p.heat+n,0,5);if(p.heat>=5&&o<5){G.sfx.full();G.ui.full()}}
  land(h,perf){const p=this.p,f=this.f,l=h[0];this.pend=null;const[dx,dz]=this.dir(),pt=t4;this.meet(l,pt);
    const l0=GD[l]?l:'R',end=f.q&&f.qi===f.q.hits.length-1,hv=f.def.heavy,gi=f.def.giant;
    if(perf){p.gHit=true;p.gW=.2;this.lastPerf=true;p.chain++;this.n.clash++;this.n.best=Math.max(this.n.best,p.chain);this.addHeat(1);p.st=Math.max(0,p.st-16);const sd=l0==='R'?-1:l0==='L'?1:0,V=p.chain&1,last=end||hv;
      // the sparks run off along the blade that struck
      t3.copy(f.off?f.b2:f.b).sub(f.off?f.a2:f.a).normalize();const sp=t2.set(dz*-sd*.75-dx*.2,l0==='T'?.15:l0==='U'?.75:.4,dx*sd*.75-dz*.2);this.clashFx(pt,1,[sp.x,sp.y,sp.z],1,t3.clone(),t1.copy(p.b).sub(p.a).clone(),last);
      G.stop(hv?.115:last?.1:.066);this.jit=hv?.03:last?.022:.013;G.shake(hv?.5:last?.36:.2);G.buzz(last?22:14);G.camHit(sd||((V?1:-1)*.5),last?1:.6,last?1:.5);p.sv=16+p.heat*4;p.kv=hv?-3.2:last?-2.2:-1.3;f.kv=-(gi?.4:last?3:1.5);
      const g=GD[l],P=p.hold(pt,g.d,this.up(l),g.c),K=G.CARRY[l0]?G.CARRY[l0][V]:PO.guard;p.an.play([[.001,P,'o'],[.02,P],[.085,K,'o3'],[.24,SET2(K),'l'],[.46,PO.guard,'io']]);p.gd=p.gHold;p.rip=.62;p.ri=l0;
      if(l!=='P'){const R0=G.THROWN[l0]||PO.recoil,xa=f.back>=0,R=xa?G.vary(f.base,{c:[-.1,f.back<2?-.3:.3,0],h:[0,-.05,-.12]})/* one of the arms behind her struck: her own two hands stay where they are */:f.def.dual?G.mir(R0):last?R0:mixP(f.H||R0,R0,.78);if(xa)f.an.play([[.1,R,'o3'],[.4,f.base,'io']]);else{f.an.play([[.001,f.H||R,'l'],[.02,f.H||R],[.1,R,'o3'],[.4,SET2(R),'l']]);f.an.tick(.01,f.base);f.an.t=.0015}}f.cut=false;this.grind((f.def.heavy?7.6:4.9)*this.mult()*(l==='T'?1.2:1));if(p.chain>1)G.ui.chain(p.chain);this.emit('clash',{line:l,chain:p.chain,last,pt:pt.clone()})}
    else{this.n.block++;p.st+=f.def.str*(1-.12*(this.S.wrist-1))*(l==='T'?1.25:1);p.stT=0;this.clashFx(pt,.35,[-dx*.3,.2,-dz*.3],0);G.stop(.045);this.jit=.012;G.shake(.26);G.camHit(0,-.5,.2);p.kv=-3.4;p.chain=0;const g=GD[l],P=p.hold(pt,g.d,this.up(l),g.c),P2=G.vary(P,{h:[P.h[0],P.h[1]-.1,P.h[2]-.14],c:[P.c[0]-.26,P.c[1]+.1,P.c[2]],w:[P.w[0]-.03,P.w[1]+.02,P.w[2]-.1]});p.an.play([[.001,P,'o'],[.06,P2,'o'],[.2,P2],[.36,PO.guard]]);this.emit('block',{line:l,pt:pt.clone()});this.grind(1.2*this.mult());G.sfx.block();
      if(p.st>=100){p.st=100;p.state='broken';p.t=0;p.gd=false;p.gHold=false;p.an.play([[.12,PO.broken,'o'],[.85,PO.broken],[1.05,PO.li]]);G.ui.word('架散');G.sfx.broke();p.kv=-4}}}
  hurt(h){const p=this.p,f=this.f,l=h[0];this.pend=null;if(p.state==='dead'||this.over)return;const D=f.def.dmg*(1+this.hard*.12)*(PERIL[l]?1.45:l==='T'?1.2:1)*(p.state==='broken'?1.2:1);p.hp-=D;this.n.hurt++;p.chain=0;p.heat=Math.max(0,p.heat-2);p.state='hurt';p.t=0;p.gd=false;p.cut=false;p.buf=0;p.held=false;p.st=Math.min(p.st,70);p.kv=f.def.heavy?-7:-4.6;G.camHit(l==='R'?1:l==='L'?-1:0,-1.2,.8);const[dx,dz]=this.dir();G.sparks(p.x+dx*.3,1.2,p.z+dz*.3,8,3,[-dx,.3,-dz],[5,1.2,.5]);p.flash=.7;p.own.uFlash.value.set(1.6,.2,.1,.7);G.stop(.09);G.shake(.6);G.buzz([30,20,40]);G.sfx.hurt(p);this.hurtT=.4;p.why=l;{const sd=l==='R'||l==='U'?1:l==='L'||l==='T'?-1:.4,F=p.rig.d.fat;p.knock(F?.62:.2,sd,F?.26:0)}
    {const H=l==='R'||l==='G'?PO.hurtR:l==='L'?PO.hurtL:PO.hurt;p.an.play([[.05,H,'o3'],[.28,SET2(H),'l'],[.54,PO.li,'io']])}
    if(p.hp<=0){p.hp=0;p.state='dead';p.an.play([[.1,PO.hurt,'o'],[.6,PO.dead,'i']]);this.over='lose';this.overT=0;f.adv=0;f.kv=-1.5;G.slow(.3,.7);G.sfx.fall();this.emit('dead')}}
  clashFx(pt,k,dir,perf,d1,d2,last){const h=this.p.heat,f=this.f,gi=f.def.giant,hot=h>=5,big=(gi?1.6:f.def.heavy?1.3:1)*(last?1.25:1);
    if(perf){const d=t2.set(...dir),C=hot?[2.4,5,7]:[7,3.4+h*.15,1.1];G.sheet(pt.x,pt.y,pt.z,d,26+h*5+(last?22:0),(8+h*.5)*(last?1.2:1),C,.3);G.sheet(pt.x,pt.y,pt.z,t1.set(-d.x*.6,d.y*.6,-d.z*.6),9+h,5,C,.4);G.sparks(pt.x,pt.y,pt.z,10,3.2,[0,.2,0],C);
      G.burst(pt.x,pt.y,pt.z,(.62+h*.05)*big,hot?[.75,1.7,2.4]:[2.3,1.35,.5],0,d1,d2);G.light(pt.x,pt.y,pt.z,hot?[1.3,2.1,2.9]:[2.7,1.6,.8],3.6*big,.2);G.sfx.clash(perf,h);if(last&&!G.mirror.on)G.dust(this.p.x,0,this.p.z,3,1.6,.4)}
    else{G.sparks(pt.x,pt.y,pt.z,14+k*14,4,dir,[5,2.8,1.2]);G.light(pt.x,pt.y,pt.z,[1.4,.8,.4],3.2,.12);if(k<.9)G.sfx.block()}}
  // her edge is gone: the blade flies up, she staggers, one knee goes down
  openUp(){const f=this.f,p=this.p;f.state='open';f.t=0;f.q=null;f.H=null;f.cut=false;this.pend=null;const M=P=>this.def.dual?G.mir(P):P;f.kv=-5.2;const FL=f.def.heavy||f.def.giant?PO.flingH:PO.fling;f.def.giant||f.knock(.16,-1);f.an.play([[.05,M(FL),'o3'],[.2,M(SET2(FL)),'l'],[.36,M(PO.reel),'io'],[.42,M(PO.reel)],[.6,M(PO.kneel),'i'],[.72,M(G.vary(PO.kneel,{h:[0,-.47,-.03],c:[.52,-.14,.08]})),'o'],[9,M(PO.kneel),'io']],.02);G.sfx.open();G.stop(.09);this.jit=.03;G.slow(.28,.5);G.camHit(0,1.6,1.4);G.ui.glyphOff();G.ui.open(true);f.own.uKeen.value=0;const c=lerp3(f.a,f.b,.6);G.fxDebris(c,[0,.6,0],[0xd8dee6,0x9aa4b0],7,.55);G.sheet(c.x,c.y,c.z,t2.set(0,1,0),30,7);G.ringFx(f.x,0,f.z,.3,2.6,.4,[1.5,1.2,.8],.3);this.emit('open')}
  // ---------------- taking the edge: the stone runs the whole length of the blade
  // something a moment from now, in the duel's own time
  later(t,fn){this.lt.push([t,fn])}
  startBind(){this.all=null;if(this.st&&this.st.q)this.st.q.length=0;const p=this.p,f=this.f;G.ui.open(false);G.ui.wordOff();p.state='bind';p.gd=false;p.cut=false;p.buf=0;p.held=false;const[dx,dz]=this.dir();this.bind={p:0,v:0,t:0,idle:0,dx,dz,x0:p.x,z0:p.z,go:false};f.state='bind';f.t=0;
    const gi=f.def.giant,lo=clamp(1-p.shy/1.45);const B=gi?G.mkP([-.1,-.5-.5*lo,.5],[.6,-.42,.72],[.5,.2,0],[0,-.46,0],[.2,0,0],1.2):G.mkP([-.2,-.22-1.2*lo,.48-.1*lo],[.97,.03+.25*lo,.2],[.22+.35*lo,.0,0],[0,-.34-.12*lo,0],[.1,0,0],1.05,f.def.dual?{lh:[.34,-.3,.2],ld:[.6,-.6,.2]}:0);f.bp=B;this.bind.sn=f.def.id==='long'?0:1;f.an.play(this.bind.sn?[[.001,B],[99,B]]:[[.34,B,'io'],[99,B]]);G.sfx.bind();G.ui.bind(true)}
  drag(d){const b=this.bind;if(b&&b.go&&!b.done){b.v+=d;b.idle=0}}
  bindTick(dt){const b=this.bind,p=this.p,f=this.f;b.t+=dt;b.n=(b.n||0)+1;if(b.t>.34)b.go=true;b.idle+=dt;if(b.go&&!b.done){let s=Math.min(b.v,2.6*dt);b.v=damp(b.v-s,0,3,dt);if(b.idle>1.1)s+=dt*.45;b.sp=damp(b.sp||0,s/Math.max(dt,.001),14,dt);b.p=Math.min(1,b.p+s)}
    // the point on the blade that is being ground, from guard to tip
    const u=lerp(.1,.96,b.p),q=b.q||(b.q=v());q.set(lerp(f.a.x,f.b.x,u),lerp(f.a.y,f.b.y,u),lerp(f.a.z,f.b.z,u));const bx=f.b.x-f.a.x,bz=f.b.z-f.a.z;
    const e=b.sn?1:EASE.io(clamp(b.t/.34));let tx=q.x-b.dx*.78,tz=q.z-b.dz*.78;p.x=lerp(b.x0,tx,e);p.z=lerp(b.z0,tz,e);p.yaw=dampAng(p.yaw,Math.atan2(b.dx,b.dz),16,dt);
    const P=p.hold(q,[-.72,.34,.42],.3+.5*b.p,.1);P.h[1]=-.14;b.P=P;if(b.go&&!b.done){const sp=clamp(b.sp/1.6);if(sp>.04){const l=hyp(bx,bz)||1,n=Math.ceil(sp*9*dt*60);for(let i=0;i<n;i++)G.sparks(q.x,q.y,q.z,1,7+sp*3,[bx/l*.9-b.dx*.25,.5,bz/l*.9-b.dz*.25],[7,3.2,1],.4);G.light(q.x,q.y,q.z,[2.1,0.98,0.32],6,.05,sp);p.sv=26*sp;G.shake(.05+.12*sp)}G.sfx.grind(sp,b.p)}
    p.own.uHeat.value.w=damp(p.own.uHeat.value.w,.4+b.p*1.3,8,dt);f.own.uKeen.value=0;
    if(b.p>=1&&!b.done){b.done=true;b.dt=0;G.sfx.grind(0,1);G.sfx.taken();G.stop(.16);G.shake(.7);G.buzz(60);const c=f.b;G.sparks(c.x,c.y,c.z,120,10,[0,.3,0]);G.hudHide(1);G.light(c.x,c.y,c.z,[5,2.6,1],8,.3);G.burst(c.x,c.y,c.z,.75,[2.3,1.35,.5]);G.ui.bind(false)}
    if(b.done){b.dt+=dt;if(b.dt>.1){this.bind=null;p.buf=0;p.rip=0;p.an.stop();G.Show.finish(this,f.ph+1>=f.def.ph)}}}
  // called when the finishing move is over
  finished(){const p=this.p,f=this.f;p.state='idle';p.cut=false;p.y=0;p.slide=f.slide=false;f.ph++;if(f.ph>=f.def.ph){if(f.def.id==='lix'&&p.rig.d.fat&&!this.merged){p.state='show';G.Show.merge(this,()=>this.win())}else this.win()}else this.nextPhase()}
  nextPhase(){const f=this.f;f.e=f.eM;f.state='turn';f.t=0;f.gc=0;G.ui.phase(f.ph);(f.def.id==='tao'&&f.ph===2&&!(f.def.turn&&f.def.turn[2])?G.Show.bloom:G.Show.turn)(this)}
  win(){const f=this.f;G.cutCam();G.hudHide(1);this.over='win';this.overT=this.merged?4.61:0;f.state='dead';f.t=0;f.an.play([[.5,this.def.dual?G.mir(PO.kneel):PO.kneel,'io'],[99,this.def.dual?G.mir(PO.kneel):PO.kneel]]);G.sfx.win();this.p.heat=0;this.emit('win')}
  // ---------------- one step of the world
  tick(dt){const p=this.p,f=this.f;this.gt+=dt;if(this.lt.length){const L=this.lt;this.lt=[];for(const q of L)(q[0]-=dt)<=0?q[1]():this.lt.push(q)}if(this.mode==='intro'&&!this.show){this.mode='fight';G.ui.fight()}
    const live=this.mode==='fight'&&!this.over&&!this.bind&&!this.show;if(live){this.time+=dt;this.n.t+=dt}else if(!this.over)this.time+=dt;if(this.hurtT>0)this.hurtT-=dt;
    // --- foe
    f.t+=dt;f.hone+=dt;const D=f.def;if(live){if(f.state==='idle'){f.think-=dt*(this.S.calm?.4:1);f.sT-=dt;if(f.sT<0){f.sT=1.5+Math.random()*2.5;f.side=Math.random()<.5?-1:1;f.wantG=D.gap+(D.giant?.9:.45)+Math.random()*(D.giant?1:1.1)}
        if(f.think<=0){if(f.e<f.eM*.6&&f.hone>13&&Math.random()<.42){f.state='hone';f.t=0;f.hone=0;f.kv=-4;f.an.play([[.4,D.dual?G.mir(PO.hone):PO.hone,'io'],[1.1,Object.assign({},PO.hone,{lh:[.5,.12,.5]}),'io'],[1.5,PO.hone,'io'],[2.1,Object.assign({},PO.hone,{lh:[.5,.12,.5]}),'io'],[2.4,f.base]].map(k=>D.dual&&!k[1].ld?[k[0],G.mir(k[1]),k[2]]:k));G.ui.hint('hone')}else this.begin(this.pick())}}
      else if(f.state==='str'){f.ht-=dt;const h=this.hit();if(f.ht>0){if(f.ht<f.sw+.02)this.aimHit();f.cut=f.ht<f.sw*.9;if(!f.gl&&f.ht<f.sw+.05){f.gl=1;const b=f.off?f.b2:f.b;G.burst(b.x,b.y,b.z,(D.giant?.6:.3)*(PERIL[h[0]]?1.4:1),PERIL[h[0]]?[2.6,.5,.25]:[2.3,1.6,.7],1,V3(0,1,0))}const want=(h[2]&&h[2].g)||D.gap,g=this.gap;if(f.ht<(D.giant?.55:.34)+(f.q.far?.12:0)&&g>want){f.adv=Math.min((g-want)/Math.max(f.ht,.05),D.giant?6:11)}else f.adv=g>want+.9?(D.giant?1.6:2.4):0;this.teach(h)}
        else if(!f.done){this.contact()}
        else if(!this.pend&&f.ht<-(PERIL[h[0]]?.16:.1)&&f.state==='str')this.nextHit()}
      else if(f.state==='rec'){if(f.t>=f.recT){f.state='idle';f.think=lerp(...D.think,Math.random())*(1-.12*f.ph)*f.spd;f.gc=0;f.gcM=D.pat[0]+(Math.random()*(D.pat[1]-D.pat[0]+1)|0);f.an.stop();f.k=9;if(D.hop&&Math.random()<.5)f.kv=-5}}
      else if(f.state==='hone'){if(f.t>.6&&f.t<2.2){f.e=Math.min(f.eM,f.e+dt*8.5);if(Math.random()<dt*20)G.sp(lerp(f.a.x,f.b.x,Math.random()),f.a.y,f.a.z,0,1,0,.2,.004,[2,2.4,3])}if(f.t>2.4){f.state='idle';f.think=.35;f.an.stop()}}
            else if(f.state==='open'){if(f.t>3.4){f.e=f.eM*.35;f.own.uKeen.value=1;f.state='idle';f.think=.5;f.an.stop();G.ui.open(false)}}
      if(this.pend&&(this.pend.t-=dt)<=0)this.hurt(this.pend.h)}
    // --- player
    p.t+=dt;p.rip-=dt;p.ct=(p.ct||0)-dt;p.buf-=dt;p.stT+=dt;if(p.mind>0)p.mind-=dt;if(p.held)p.hT+=dt;p.opt={};
    if(!p.gHold&&p.gd&&this.time-p.gAt>.2&&this.time-p.gUp>.05)p.gd=false;if(p.gHold&&!p.gd&&this.can('g')&&p.state!=='atk'&&p.state!=='charge')p.gd=true;
    p.st=Math.max(0,p.st-dt*(p.stT<.7?0:p.gd?13:42)*this.S.wrist);
    if(p.state==='ev'){const D2=p.ev==='up'?.6:p.ev==='press'?.5:.42,u=clamp(p.t/D2);if(p.ev==='up'){p.y=Math.max(0,4*.66*u*(1-u));p.opt.air=u<1?.6:0;p.opt.tuck=u<1?.85*Math.sin(Math.PI*Math.min(1,u*1.05)):0;if(u>=1)p.y=0}else if(p.ev==='left'||p.ev==='right'){const a=(p.ev==='left'?-1:1)*(f.def.giant?.62:.95)*EASE.o(u),d=a-(p.ea||0);p.ea=u>=1?0:a;const c=Math.cos(d),s=Math.sin(d),x=p.x-f.x,z=p.z-f.z;p.x=f.x+x*c+z*s;p.z=f.z-x*s+z*c;p.opt.hop=u;p.opt.sd=[p.ev==='left'?1:-1,0]}else if(p.ev==='back'){if(p.t<dt*1.5)p.kv=-8.5;p.opt.hop=u;p.opt.sd=[0,-1]}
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
    const[dx,dz]=this.dir();if(this.show){this.show.tick(dt);p.adv=0}else if(!this.bind){const mv=(m,s)=>{m.x+=dx*s*dt;m.z+=dz*s*dt};if(p.adv)mv(p,p.adv);p.adv=0;if(f.state==='str'&&f.adv)mv(f,-f.adv);
      p.kv=damp(p.kv,0,7,dt);f.kv=damp(f.kv,0,7,dt);mv(p,p.kv);mv(f,-f.kv);
      if(live||this.mode==='intro'){const g=this.gap;if(f.state==='idle'&&this.mode==='fight'){const e=f.wantG-g;f.ws=damp(f.ws||0,clamp(-e*1.6,-1.3,2.6),4,dt);mv(f,-f.ws);const s=f.side*(D.giant?.4:.55)*dt;f.x+=dz*s;f.z-=dx*s}
        if(p.state==='idle'&&f.state!=='open'&&f.state!=='str'){const far=g-(D.gap+2.1);if(far>0)mv(p,Math.min(2.4,far*2))}const mn=D.giant?2.7:1.18+.22*f.s;if(this.gap<mn){const e=(mn-this.gap)/2;p.x-=dx*e;p.z-=dz*e;f.x+=dx*e;f.z+=dz*e}
        const cx=(p.x+f.x)/2,cz=(p.z+f.z)/2,k=Math.min(1,dt*.35);p.x-=cx*k;p.z-=cz*k;f.x-=cx*k;f.z-=cz*k;for(const m of[p,f]){const r=hyp(m.x,m.z);if(r>5.6){m.x*=5.6/r;m.z*=5.6/r}}}
      if(p.state!=='dead')p.face(f,p.state==='ev'?22:this.over==='win'?4:16,dt);if(f.state!=='dead')f.face(p,f.state==='str'&&f.ht<f.sw?3.5:f.state==='open'||f.state==='rec'?3:9,dt)}
    else this.bindTick(dt);
    // --- pose
    let base=this.over==='win'&&this.overT>3.4?PO.low:PO.li,k=13;if(this.bind){base=this.bind.P;k=26;p.an.stop()}else if(p.gd){base=PO.guard;k=30;const h=f.state==='str'&&!f.done&&this.hit();if(h&&f.ht<.42&&!PERIL[h[0]]){this.meet(h[0],t4);const g=GD[h[0]];base=p.hold(t4,g.d,this.up(h[0]),g.c);k=26}if(p.an.K&&p.an.left<.14)p.an.stop()}
    if(this.wheel)this.wheel.tick(dt);p.jx=p.jz=f.jx=f.jz=0;p.draw(dt,base,k);this.f.draw(dt,this.f.def.idle,this.f.k);f.k=damp(f.k,12,2,dt);
    if(!this.bind){const hv=p.own.uHeat.value;hv.w=damp(hv.w,p.mind>0?1.5:.16+p.heat*.15+(p.heat>=5?.45+.15*Math.sin(this.gt*8):0)+(p.state==='charge'?p.t*.8:0),7,dt)}if(f.glow>0){f.glow-=dt*2.2;f.own.uFlash.value.w=Math.max(f.flash,Math.max(0,f.glow)*.8)}
    if(p.heat>=4&&Math.random()<dt*14&&live){const u=Math.random();G.puff(lerp(p.a.x,p.b.x,u),lerp(p.a.y,p.b.y,u),lerp(p.a.z,p.b.z,u),0,.6,0,.5,.06,[.4,1.4,2.4],0)}
    if(this.over==='lose'&&this.gap<D.gap+.2){const e=(D.gap+.2-this.gap)*Math.min(1,dt*3);f.x+=dx*e;f.z+=dz*e}if(this.over){this.overT+=dt;if(this.over==='lose'&&this.overT>.5&&f.state!=='rest'){f.state='rest';f.cut=false;f.k=4;f.an.stop();f.kv=-2}if(this.over==='win')this.after(dt);if(this.over==='win'&&f.def.giant&&f.id!=='long2'&&this.overT>2.4){const q=clamp((this.overT-2.4)/2.2);f.own.uDis.value=q;f.mesh.visible=q<1;for(const c of f.capes)c.mesh.visible=q<.35;if(q>0&&q<1&&Math.random()<dt*70){const a=Math.random()*TAU,r=.3*f.s;G.puff(f.x+Math.cos(a)*r,Math.random()*1.7*f.s,f.z+Math.sin(a)*r,.3,.5,.2,1.4,.09*f.s,[.9,.36,.14],0,{dr:.6})}}}}
  // when it is done: the lamp goes out, the collar breaks, morning comes
  after(dt){const f=this.f,p=this.p,t=this.overT,id=f.def.id,U=G.U;if(t>3.2&&p.an.K)p.an.stop();if(t>3.4){p.base=PO.low;p.ex=0}if(t>.6)f.ex=id==='tao'||id==='gen'?(t>2.1?4:3):f.ex;if(id!=='gen'&&id!=='tao')f.own.uLit.value=damp(f.own.uLit.value,t>1?(t<1.7&&Math.sin(t*47)>.2?.8:0):1,14,dt);
    if(id==='tao'){if(t>1.5&&!this.snap){this.snap=1;t4.set(f.x,f.y+1.42*f.s,f.z);G.sparks(t4.x,t4.y,t4.z,60,5,[0,.3,0]);G.light(t4.x,t4.y,t4.z,[7,2,1],6,.25);G.sfx.taken();G.shake(.25)}if(this.snap)f.own.uLit.value=0}
    if(id==='shan'){if(t>4.6&&!this.pal&&G.artReady('tao')){const m=this.pal=new Man('tao',null);m.base=PO.low;m.ex=4;m.own.uLit.value=0;const[dx,dz]=this.dir();m.x=p.x-dz*.95+dx*.12;m.z=p.z+dx*.95+dz*.12;m.lx=m.x;m.lz=m.z;m.yaw=p.yaw+.25;for(let i=0;i<30;i++)m.draw(1/30,PO.low,20)}
      if(this.pal)this.pal.draw(dt,PO.low,10);if(t>3){const q=clamp((t-3)/6),e=q*q*(3-2*q);if(!this.sky0)this.sky0=['uSunC','uSky','uGnd','uFogC','uFogD','uSkyT','uClC'].map(k=>[k,U[k].value.clone()]);const T1={uSunC:[2.3,1.6,1.05],uSky:[.3,.36,.48],uGnd:[.2,.16,.14],uFogC:[.82,.6,.44],uFogD:[.5,.5,.58],uSkyT:[.2,.34,.58],uClC:[.95,.68,.52]};for(const[k,a]of this.sky0){t1.set(...T1[k]);U[k].value.copy(a).lerp(t1,e)}U.uGlow.value=1-e*.97}}}
  // a first-time player meets every red blow early, in the same order each time
  opening(){const f=this.f,O=f.def.open,T=G.sv.tut;if(!O||f.ph||this.o.noTeach||this.nOp>=O.length)return null;if(!this.nOp&&['G','S','H'].every(k=>(T[k]||0)>=2)){this.nOp=99;return null}const q=f.def.S[0][O[this.nOp|0]];this.nOp=(this.nOp|0)+1;return q}
  pick(){const op=this.opening();if(op)return this.f.last=op;const f=this.f,S=f.def.S[Math.min(f.ph,f.def.S.length-1)],fr=f.e/f.eM;let L=S.filter(q=>q!==f.last&&(!q.after||fr<1-q.after||f.ph>0));if(this.gap>f.def.gap+1.6){const F=L.filter(q=>q.far);if(F.length&&Math.random()<.7)L=F}let w=0;for(const q of L)w+=q.w||1;let r=Math.random()*w;for(const q of L){r-=q.w||1;if(r<=0){f.last=q;return q}}return f.last=L[0]}
  // the first time each kind of blow comes, time waits for the answer
  teach(h){const l=PERIL[h[0]]?h[0]:'n',tt=G.sv.tut;if(tt[l]>=(l==='n'?3:2)||this.o.noTeach)return;const f=this.f,p=this.p;const at=l==='n'?.12:.3;if(f.ht<at+.12&&!f.tch){f.tch=1;this.slowed={l,f:f.qi};G.ui.teach(l);tt[l]=(tt[l]||0)+1;G.save()}}
  get waiting(){const s=this.slowed;if(!s)return false;const f=this.f,p=this.p;const ok=s.l==='n'?p.gd:p.state==='ev'&&p.t<.3;if(ok||f.done||f.state!=='str'||this.over){this.slowed=null;f.tch=0;G.ui.teach(null);if(ok&&s.l==='n'){p.gAt=this.time}return false}return true}
  // while the world is stopped the blades still shiver against each other
  still(dt){const j=this.jit||0;if(j<.001)return;this.jit=j*Math.exp(-14*dt);const t=G.time*190,[dx,dz]=this.dir();for(const[m,s]of[[this.p,1],[this.f,-1]]){const a=Math.sin(t+s)*j*s*(m.def&&m.def.giant?1.4:1);m.jx=dz*a+dx*a*.6;m.jz=-dx*a+dz*a*.6;m.draw(0)}}
  dispose(){if(this.sky0){for(const[k,a]of this.sky0)G.U[k].value.copy(a);G.U.uGlow.value=1}if(this.pal)this.pal.free();if(this.wheel)this.wheel.free();if(this.merged){const[a,b]=this.merged;a.free();if(b!==this.f)b.free()}this.p.free();this.f.free();G.sfx.grind(0,0)}
}
G.Duel=Duel;
}
