// What makes each of them herself: breakable parts, flying things, the trick each one plays, and what changes between phases.
// Everything here sits on top of duel.js. A hit is [line, seconds, {options}]; the options are listed at the top of foes.js.
'use strict';
{
const T=THREE,LN=G.LINES,PO=G.POSES,GD=G.GUARD,B=G.B,{M,clump,spl,sheet}=G.GK,P=G.mkP,v=()=>V3(),va=v(),vb=v(),vc=v(),q0=new T.Quaternion(),q1=new T.Quaternion(),ax=v();
const MIX=(a,b)=>Object.assign({},a,b);
// a thrown thing: the arm goes back and opens
LN.P={wind:P([-.4,.3,-.12],[-.4,.8,-.4],[-.12,-.6,.04],[0,-.04,-.1],[0,-.25,0],.8),hit:P([-.1,.12,.5],[.1,.5,.85],[.16,.3,0],[0,-.1,.12],[0,.1,0],1),end:P([.12,-.05,.44],[.5,.2,.8],[.14,.5,0],[0,-.1,.14],[0,.2,0],1)};
GD.P={d:[.5,.84,.2],m:[.06,-.02],c:.05};
const SLOT=G.SLOTS=['arm','leg','back'];
// ================================================================ things that fly: one skinned mesh per kind, one bone each
const LMP=id=>hex(G.LAMPC[id]||0xffb060);
const ball=(K,r,c,m,k=1)=>K.lathe(0,0,0,[-1,-.86,-.5,0,.5,.86,1].map(t=>[r*Math.sqrt(1.0001-t*t),r*t*k]),14,c,m,{cap:false,j:0});
const SHAPE={
 petal:K=>{for(let i=0;i<3;i++){const a=i/3*TAU;clump(K,[0,.33,.66,1].map(t=>[Math.cos(a)*.24*t,Math.sin(a)*.24*t,.05*Math.sin(t*PI)]),t=>.085*Math.sin(PI*(.12+t*.86)),.3,0xf2743a,0xffd9b0,[0,0,1],{mat:M.bone})}ball(K,.035,0xffb060,M.glow)},
 note:K=>{const n=22,W=u=>.02+.085*Math.sin(PI*u);for(const z of[1,-1])sheet(K,n,3,(u,w)=>{const a=-1.35+u*2.7,R=.3+(w-.5)*W(u);return[Math.cos(a)*R-.24,Math.sin(a)*R,z*(.016-.03*Math.abs(w-.5))]},(u,w)=>hex(w>.7?0xffffff:0xc8d0ff),[0,0,z],{mat:M.glow})},
 star:K=>{for(let i=0;i<4;i++){const a=i*PI/2;clump(K,[0,.4,1].map(t=>[Math.cos(a)*.3*t,Math.sin(a)*.3*t,0]),t=>.07*(1-t)+.003,.5,0xdfe8ff,0xffffff,[0,0,1],{mat:M.metal})}ball(K,.05,0x9ac8ff,M.glow)},
 flask:K=>{K.lathe(0,-.12,0,[[.03,0],[.075,.03],[.085,.09],[.05,.16],[.022,.19],[.03,.23]],16,0xe9ecfb,M.bone,{j:0});K.lathe(0,-.04,0,[[.086,0],[.089,.01],[.084,.024]],16,0x6a5fd0,M.cloth,{cap:false,j:0});K.tube([[.07,0,0],[.13,.05,0],[.15,.11,0]],.011,7,0xe9ecfb,M.bone,{cap:1})},
 ring:K=>{K.tube(Array.from({length:30},(_,i)=>{const a=.35+i/29*5.5;return[Math.cos(a)*.27,Math.sin(a)*.27,0]}),.03,9,0xe0a83c,M.metal,{cap:1});for(let i=0;i<8;i++){const a=.6+i*.68;clump(K,[[Math.cos(a)*.28,Math.sin(a)*.28,0],[Math.cos(a+.1)*.36,Math.sin(a+.1)*.36,0]],t=>.03*(1-t)+.002,.6,0xf0d080,0xf0d080,[0,0,1],{mat:M.metal})}},
 half:K=>{K.tube(Array.from({length:16},(_,i)=>{const a=.35+i/15*2.75;return[Math.cos(a)*.27,Math.sin(a)*.27,0]}),.03,9,0xe0a83c,M.metal,{cap:1});for(let i=0;i<4;i++){const a=.6+i*.68;clump(K,[[Math.cos(a)*.28,Math.sin(a)*.28,0],[Math.cos(a+.1)*.36,Math.sin(a+.1)*.36,0]],t=>.03*(1-t)+.002,.6,0xf0d080,0xf0d080,[0,0,1],{mat:M.metal})}},
 fire:K=>{ball(K,.17,0xe8fbff,M.glow);for(let i=0;i<5;i++){const a=i/5*TAU;clump(K,spl([[Math.cos(a)*.08,Math.sin(a)*.08,.02],[Math.cos(a+.3)*.19,Math.sin(a+.3)*.19,-.12],[Math.cos(a+.7)*.12,Math.sin(a+.7)*.12,-.38]],7),t=>.06*Math.sin(PI*(.25+t*.72)),.6,0x9fe8fa,0xffffff,[Math.cos(a),Math.sin(a),0],{mat:M.glow})}}};
const TINT={petal:[3,1.1,.4],note:[1.6,1.9,3.2],star:[1.4,2.2,3.4],flask:[1.6,1.3,3],ring:[3,1.7,.4],half:[3,1.7,.4],fire:[1.1,2.8,3.4]};
class Shots{constructor(){this.k={};this.L=[]}
 set(k){if(this.k[k])return this.k[k];const s=new G.Skin({}),n=6;for(let i=0;i<n;i++)s.p(i,K=>SHAPE[k](K));const m=s.mesh();m.frustumCulled=false;G.scene.add(m);const u=m.userData.uB.value;for(const x of u)x.set(0,0,0,-99);return this.k[k]={m,u,n,i:0}}
 fire(k,from,to,t,o={}){const K=this.set(k),i=K.i=(K.i+1)%K.n;this.L=this.L.filter(s=>!(s.k===k&&s.i===i));const s={k,i,K,a:from.clone(),b:to,T:t,t:0,q:Math.random()*6,s:1,arc:0,side:0,...o,p:from.clone()};this.L.push(s);return s}
 tick(dt){for(const s of[...this.L]){s.t+=dt;const u=s.t/s.T;if(u>=1&&!s.hold){if(s.done){const f=s.done;s.done=null;f(s)}if(!s.keep){this.kill(s);continue}}const w=Math.min(u,1.0+(s.keep?9:0)),to=s.b;s.p.lerpVectors(s.a,to,w);s.p.y+=s.arc*4*w*(1-w);if(s.side){const dx=to.x-s.a.x,dz=to.z-s.a.z,l=hyp(dx,dz)||1,k=s.side*4*w*(1-w);s.p.x+=-dz/l*k;s.p.z+=dx/l*k}
   s.q+=dt*(s.k==='fire'?4:s.k==='flask'?9:17);const yaw=Math.atan2(to.x-s.a.x,to.z-s.a.z);q0.setFromAxisAngle(ax.set(0,1,0),yaw+(s.k==='note'||s.k==='star'||s.k==='petal'||s.k==='ring'||s.k==='half'?.5:0));if(s.k==='flask')q1.setFromAxisAngle(ax.set(1,0,0),s.q);else q1.setFromAxisAngle(ax.set(0,0,1),s.k==='note'?Math.sin(s.q*.3)*.4:s.q);q0.multiply(q1);setB(s.K.u,s.i,q0,s.p,s.s);
   if(Math.random()<dt*60){const c=TINT[s.k];G.puff(s.p.x,s.p.y,s.p.z,0,.2,0,.28,.07*s.s,c,0)}if(s.life&&s.t>s.life)this.kill(s)}}
 kill(s){const i=this.L.indexOf(s);if(i>=0)this.L.splice(i,1);for(let r=0;r<3;r++)s.K.u[s.i*3+r].set(0,0,0,-99)}
 free(){for(const k in this.k){const m=this.k[k].m;G.scene.remove(m);m.geometry.dispose();m.material.dispose();m.children[0]&&m.children[0].material.dispose()}this.L=[];this.k={}}}
const setB=(u,i,q,p,s=1)=>{const x=q.x,y=q.y,z=q.z,w=q.w;u[i*3].set((1-2*(y*y+z*z))*s,2*(x*y-z*w)*s,2*(x*z+y*w)*s,p.x);u[i*3+1].set(2*(x*y+z*w)*s,(1-2*(x*x+z*z))*s,2*(y*z-x*w)*s,p.y);u[i*3+2].set(2*(x*z-y*w)*s,2*(y*z+x*w)*s,(1-2*(x*x+y*y))*s,p.z)};
// ================================================================ ultimates that are learned on the road
const U=G.ULTS={
 趁热(D){D.strike('H',{w:.1,h:.22,d:7,big:1,brk:1,ult:1});D.p.after=()=>{D.strike('H',{w:.14,h:.27,d:8,big:1,brk:1,ult:1,hot:1})}},
 再来一条(D){const L=(D.mem.length?D.mem:['L','R','U','T']).slice(-5);let i=0;const go=()=>{const l=L[i++];D.strike(l,{w:.03,h:.09,d:3.6,brk:1,ult:i===L.length?1:0,big:i===L.length?1:0});if(i<L.length)D.p.after=go};go()},
 加菜(D){const L=['R','L','R','L','U','T'];let i=0;const go=()=>{const l=L[i++];D.strike(l,{w:.03,h:.085,d:2.9,brk:1,ult:i===6?1:0,big:i===6?1:0});if(i<6)D.p.after=go};go()},
 回月(D){const p=D.p;D.strike('U',{w:.14,h:.24,d:0,brk:1,reach:0.01,big:1});p.after=()=>{D.foeSpot(va);D.shots.fire('note',p.b,va.clone(),.22,{s:2.4,done:()=>D.shotHit('note',13,60)})};p.after()},
 归潮(D){D.strike('H',{w:.12,h:.23,d:19,big:1,brk:1,ult:1,sure:1})},
 交星(D){D.strike('R',{w:.06,h:.13,d:7,big:1,brk:1,ult:1,two:1});D.p.after=()=>D.strike('L',{w:.05,h:.13,d:7,big:1,brk:1,ult:1,two:1})},
 鳞落(D){D.strike('T',{w:.26,h:.4,d:15,big:1,brk:1,ult:1,stun:2.2})}};
// ================================================================ the moment a part goes: straight to the place, from the open side of her
const closeUp=(D,sl,call,done)=>{const p=D.p,f=D.f,s=f.s,gi=f.def.giant,M=P=>D.def.dual&&!gi?G.mir(P):P,w=v();let ok=0;if(f.partAt)for(const n of sl.n){const q=f.partAt(n,v());if(q){w.add(q);ok++}}if(ok)w.divideScalar(ok);else D.foeSpot(w);
 const[dx,dz]=D.dir(),rx=-dz,rz=dx,X=w.x-f.x,Z=w.z-f.z,a=(X*dx+Z*dz)/s,b=(X*rx+Z*rz)/s,u=w.y/s,side=Math.abs(b)>.06?Math.sign(b):sl.k==='back'?-1:1,back=sl.k==='back'&&!gi,R=gi?.95:1;
 // between the part and her face, so that both stay in the picture while the pieces fly
 const at=[a*.45,b*.5,lerp(u,sl.k==='leg'?.8:1.12,gi?.3:.5)],e=back?[a+.3*R,b+side*2.25*R,u+.3]:[a-1.75*R,b*.6+side*1.35*R,Math.max(.32,u+(sl.k==='leg'?.16:.1))];
 return new G.Show(D,{len:.74,must:1,done:()=>{p.state='idle';f.slide=false;done()},
  cues:[[0,S=>{p.state='show';f.an.play([[.06,gi?DRG.up:M(sl.k==='leg'?PO.reel:back?PO.fling:PO.hurtR),'o3'],[1,gi?DRG.bow:M(PO.reel),'io']],.02);G.stop(.09);D.jit=.025;G.shake(.45);G.slow(.32,.5);G.buzz(40);call();S.go(f,.22,0,.6,'o3');f.slide=!gi}]],
  shots:[[0,{on:'f',e,e2:[lerp(at[0],e[0],.9),lerp(at[1],e[1],.9),e[2]+.03],l:at,fov:51,fov2:48,roll:.05*side}]]})};
// ================================================================ the duel
const Base=G.Duel;
class Boss extends Base{
 constructor(def0,o={}){const def=Object.create(def0);def.src=def0;super(def,o);const f=this.f;this.mem=[];this.str=0;this.shots=new Shots();this.q=this.p.id==='liq';this.fullForm=!this.q;f.eM=f.e=f.eM*1.3;
  this.sl={};if(def.brk)for(const k of SLOT)if(def.brk[k])this.sl[k]={k,hp:100,n:def.brk[k].slice(0,-1),t:def.brk[k][def.brk[k].length-1],b:false};
  this.tr=TRAIT[def.id]||{};if(this.tr.turn&&!def.turn)def.turn=this.tr.turn;this.on('turn',()=>this.turned());this.st={};this.rest0=null;if(this.tr.init)this.tr.init(this);this.n.brk=0;G.ui.parts&&G.ui.parts(this)}
 say(t,s=1.7){if(t&&G.ui.say)G.ui.say(t,s)}
 get broken(){return SLOT.filter(k=>this.sl[k]&&this.sl[k].b)}
 // ---------------- parts
 // wear a slot down; k = null picks the one that is closest to going
 chip(k,n,dir){const L=SLOT.map(i=>this.sl[i]).filter(s=>s&&!s.b);if(!L.length||this.over)return;let s=k?this.sl[k]:L.reduce((a,b)=>b.hp<a.hp?b:a);if(!s||s.b)return;s.hp=Math.max(0,s.hp-n);if(s.hp<=0){this.rend(s,dir);return}
  const c=clamp((100-s.hp)/100);for(const m of this.men())for(const x of s.n)m.crackPart&&m.parts&&m.parts.includes(x)&&m.crackPart(x,c<.22?0:c*.95);if(s.hp<=50&&!s.c){s.c=1;G.sfx.block();this.emit('crack',{slot:s.k});G.ui.cracked&&G.ui.cracked(s.k)}}
 men(){return this.f2?[this.f,this.f2]:[this.f]}
 rend(s,dir,o={}){const f=this.f,p=this.p;if(s.b)return;s.b=true;s.hp=0;this.n.brk++;const[dx,dz]=this.dir(),d=dir||[dx,.35,dz],go=()=>this.burstPart(s,d);if(s.k==='arm')f.def.dmg*=.85;this.addHeat(2);
  if(o.end||f.state==='open'||this.bind||this.over){go();return}
  this.pend=null;G.ui.glyphOff();const m=f,fin=()=>{this.toRec(1.7);const M=P=>this.def.dual?G.mir(P):P;f.an.play([[.25,M(PO.reel),'io'],[.7,M(PO.kneel),'io'],[1.35,M(PO.kneel)],[1.7,f.base,'io']]);this.grind(f.eM*.12)};
  // close on it, unless she is in the middle of a run of blows
  if(!this.show&&!p.after&&!p.busy)closeUp(this,s,()=>this.burstPart(s,d,.55),()=>{p.cut=false;fin()});else{go();fin();f.kv=-3}}
 burstPart(s,d,bk=1){const f=this.f;let w=null;for(const x of s.n){if(f.partAt)w=f.partAt(x,v());f.breakPart&&f.breakPart(x,1.25,d)}
  if(this.f2)for(const x of s.n)this.f2.crackPart&&this.f2.crackPart(x,.85);w=w||this.foeSpot(v());const c=LMP(f.id).map(q=>q*3.2+.4),b=Math.min(2,f.s);G.sparks(w.x,w.y,w.z,60,7*b,[d[0]*.4,.35,d[2]*.4]);G.sparks(w.x,w.y,w.z,24,4,[0,.2,0],c);G.light(w.x,w.y,w.z,c.map(q=>q*2),7*b,.32);G.burst(w.x,w.y,w.z,1.05*b*bk,[2.5,2.2,1.7]);for(let i=0;i<7;i++)G.puff(w.x+(Math.random()-.5)*.3,w.y+(Math.random()-.5)*.3,w.z+(Math.random()-.5)*.3,d[0],.6,d[2],.9+Math.random()*.6,.4*b,[.12,.12,.15],1,{gs:1.2,a:.5});
  G.stop(.13);G.slow(.32,.4);G.shake(.7);G.buzz([20,30,60]);G.sfx.broke();G.sfx.clash(1,3);G.ui.word(s.t+' 断');G.ui.parts&&G.ui.parts(this);this.emit('break',{slot:s.k,name:s.n[0],pos:w,dir:d});if(this.tr.broke)this.tr.broke(this,s.k)}
 // ---------------- her side
 meet(l,o){return super.meet(l,o)}
 light(){const p=this.p;if(this.fullForm&&p.rip<=0&&p.last5&&p.ct>0){p.last5=0;p.ct=0;p.ci=0;this.strike('H',{w:.07,h:.17,d:5.2,big:1,fin:1});return}const was=p.ci,ct=p.ct,r=p.rip;super.light();p.last5=r<=0&&ct>0&&was===3}
 strike(l,o){if(!o.big)o.d*=.62;if(this.q){o.w*=1.08;o.h*=1.1}if(!o.quiet&&!o.ult){this.mem.push(l);if(this.mem.length>6)this.mem.shift()}super.strike(l,o)}
 ult(){const g=this.o.gift,p=this.p,f=U[g];this.emit('ult',{g:g||'深潜'});if(!f){super.ult();return}p.heat=0;G.ui.word(g);G.sfx.ult();G.slow(.35,.22);G.ringFx(p.x,0,p.z,.3,3.4,.5,[.6,1.8,3],.5);f(this)}
 myHit(){const f=this.f,o=this.p.at,e0=f.e,s0=f.state;super.myHit();const hit=f.e<e0||f.state==='open'&&s0!=='open';if(!hit||this.p.state==='recoil')return;const big=o.big;if(this.over)return;
  if(o.sure){const s=SLOT.map(i=>this.sl[i]).filter(s=>s&&!s.b).sort((a,b)=>a.hp-b.hp)[0];if(s)this.rend(s,null,{end:f.state==='open'})}else if(o.two){this.chip('arm',30);this.chip('back',30)}else if(o.rip){this.chip('arm',18)}else if(o.ult)this.chip(null,o.hot?50:40);else if(o.brk)this.chip(null,25);else if(s0==='rec'||s0==='hone')this.chip(null,o.fin?16:3)}
 shotHit(k,d,part){const f=this.f;if(this.over)return;this.foeSpot(va);const c=TINT[k];G.sparks(va.x,va.y,va.z,34,6,[0,.3,0],c.map(q=>q*1.5));G.burst(va.x,va.y,va.z,.8,[2.2,2,1.7]);G.light(va.x,va.y,va.z,c,5,.2);G.sfx.hit(1);G.stop(.05);G.shake(.28);f.flash=.6;f.own.uFlash.value.set(...c.map(q=>q*.6),.6);if(f.state!=='open'&&!this.bind){this.grind(d*this.mult());if(f.state!=='open')this.chip('back',part)}}
 // ---------------- hers
 pick(){const op=this.opening();if(op&&!(op.t&&this.broken.includes(op.t))){this.f.last=op;return{...op,hits:op.hits.map(h=>[h[0],h[1],h[2]||{}])}}const f=this.f,D=f.def,b=this.broken,fr=f.e/f.eM,tr=this.tr;let S=D.S[Math.min(f.ph,D.S.length-1)];if(tr.table)S=tr.table(this)||S;const lost=q=>q.t&&b.includes(q.t),st=this.st;S=S.map(q=>q.wk&&lost(q)?(q.wk.z=1,q.wk):q);if(st.zp!==f.ph){st.zp=f.ph;st.zn=1}let L=S.filter(q=>!lost(q)&&(!q.after||fr<1-q.after||f.ph>0));if(b.length&&D.last)L=L.concat(D.last);const A=L.filter(q=>q!==f.last);if(A.length)L=A;if(!L.length)L=S;
  if(this.gap>D.gap+1.6){const F=L.filter(q=>q.far);if(F.length&&Math.random()<.7)L=F}let w=0;for(const q of L)w+=q.w||1;let r=Math.random()*w,pickd=L[0];for(const q of L){r-=q.w||1;if(r<=0){pickd=q;break}}/* the one she is known for: second string of a half at the latest, and never more than four without it */if(st.zn>0&&!pickd.z){const Z=L.filter(q=>q.z);if(Z.length&&st.zn>=(st.zs===f.ph?4:2))pickd=Z[Math.random()*Z.length|0]}f.last=pickd;let q={...pickd,hits:pickd.hits.map(h=>[h[0],h[1],h[2]||{}])};if(tr.str)q=tr.str(this,q)||q;if(q.z){st.zn=1;st.zs=f.ph}else st.zn++;return q}
 begin(q){this.str++;if(this.tr.begin)this.tr.begin(this,q);super.begin(q);if(q.say&&(this.str<4||Math.random()<.55))this.say(q.say)}
 wind(){const f=this.f;let h=this.hit(),o=h[2]||{};if(o.sw&&this.tr.swap)this.tr.swap(this,1);const g=this.f;super.wind();g.shot=null;g.back=o.a!=null?o.a:-1;if(this.tr.wind)this.tr.wind(this,h,o);if(h[0]==='P')g.glowK=1.4;this.emit('wind',{line:h[0]})}
 aimHit(){const f=this.f,l=this.hit()[0];if(l==='P'){return}super.aimHit()}
 contact(){const f=this.f,h=this.hit(),l=h[0],o=h[2]||{},p=this.p;this.res=null;if(o.m){f.done=true;f.mercy=1;G.sfx.whiff();if(!f.said){f.said=1;this.say('“……让开。”',1.2)}return}super.contact();if(l==='P'){const s=f.shot;if(s&&!this.res&&!this.pend){s.keep=1;s.life=s.T+.5;s.done=null}}
  else if(this.tr.contact)this.tr.contact(this,h)}
 land(h,perf){this.res=perf?'perf':'block';const f=this.f,l=h[0],s=f.shot;super.land(h,perf);if(l==='P'){if(s)this.shots.kill(s);f.an.play([[.3,LN.P.end],[.6,f.base]]);f.kv=0;if(perf&&s){const k=s.k;this.foeSpot(va);this.shots.fire(k,vb.copy(s.p),va.clone(),.2,{s:s.s,done:()=>this.shotHit(k,4.6,22)})}}
  else if(perf)this.chip(l==='R'||l==='T'?'arm':'back',5);if(perf&&this.tr.perf)this.tr.perf(this,h);if(!perf&&this.tr.miss)this.tr.miss(this,h)}
 hurt(h){const l=h[0],D=this.f.def,d0=D.dmg;this.res='hurt';if(this.q&&l==='T')D.dmg=d0*.8;if((h[2]||{}).a!=null)D.dmg*=.85;super.hurt(h);D.dmg=d0;const s=this.f.shot;if(l==='P'&&s)this.shots.kill(s);this.emit('hurt',{line:l});if(this.tr.miss)this.tr.miss(this,h);}
 pressDown(){super.pressDown();this.chip('arm',50)}
 reward(rec,rip){super.reward(rec,rip);const g=this.p.ok==='G';this.chip(g?'leg':'back',50)}
 nextHit(){const f=this.f;if(f.mercy){f.mercy=0}super.nextHit()}
 openUp(){super.openUp();const s=this.shots;for(const x of[...s.L])s.kill(x);if(this.tr.open)this.tr.open(this)}
 startBind(){super.startBind();if(this.tr.bind)this.tr.bind(this)}
 lastPart(keep){const s=SLOT.map(i=>this.sl[i]).filter(s=>s&&!s.b).sort((a,b)=>(a.k===keep)-(b.k===keep)||a.hp-b.hp)[0];if(s)this.rend(s,null,{end:1})}
 nextPhase(){const f=this.f,p=this.p;f.last=null;p.drinks=Math.min(this.S.drinks,p.drinks+1);super.nextPhase()}
 // the moment she throws herself open: whatever was about to give, gives; what is left of the fight changes here
 turned(){const f=this.f,t=Array.isArray(this.def.tr)?this.def.tr[f.ph-1]:this.def.tr;if(!this.tr.whole||!this.tr.whole(this)){/* not the one her best string of the coming phase needs: that would spoil it before it was ever seen */const q=(this.def.S[f.ph]||[]).find(q=>q.z);this.lastPart(q&&q.t)}if(this.tr.phase)this.tr.phase(this,f.ph);this.say(t,3.2)}
 win(){super.win();this.lastPart();if(this.tr.win)this.tr.win(this)}
 tick(dt){const f=this.f;super.tick(dt);const g=this.f;if(dt>0){// let go of what flies in time for it to arrive on the beat
   if(g.state==='str'&&!g.done&&!g.shot&&!this.over){const h=this.hit();if(h&&h[0]==='P'){const o=h[2]||{},fl=Math.min(.46,h[1]*g.spd*.72);if(g.ht<=fl&&g.ht>.03){this.meet('P',vb);const giant=g.def.giant;let from=va.copy(g.b);if(giant){g.rig.world(B.hd,0,.0,.3,from)}if(o.b){const[dx,dz]=this.dir();from.set(this.p.x-dx*3.2,1.6,this.p.z-dz*3.2)}g.shot=this.shots.fire(o.v||'star',from,vb.clone(),g.ht,{s:giant?1.5:1.1,arc:o.v==='flask'?.5:.1,side:o.b?.3:(g.qi%2?-1:1)*(o.v==='ring'||o.v==='half'?.9:.3),hold:1,p2:1});G.sfx.swing(g,0,0)}}}
   if(g.shot&&g.shot.hold&&g.state!=='str')g.shot.hold=0;this.shots.tick(dt);if(this.tr.tick)this.tr.tick(this,dt)}}
 // put another body in the place of the one that stands there
 swapMan(m){const f=this.f;for(const k of['eM','e','ph','spd','think','gc','gcM','hone','last','wantG','side','sT','state','t','q','qi','rh','ht','sw','done','recT','eT','glowK','shot','back'])m[k]=f[k];m.adv=0;m.kv=0;m.an.stop();f.cut=false;f.adv=0;f.H=null;this.f=m;return f}
 dispose(){if(this.old)this.old.free();this.shots.free();if(this.f2)this.f2.free();if(this.gh)for(const g of this.gh)g.free();if(this.f0)this.f0.free();super.dispose()}
}
G.Duel=Boss;
// ================================================================ the tricks
const DANGER={G:['“跳一下嘛——”','跳'],S:['“往下压着点哦。”','压'],H:['“往旁边让一下哦。”','让']};
const flame=(D,b,o,n,c=[4,1.5,.35])=>{D.f.rig.world(b,...o,va);for(let i=0;i<n;i++)G.puff(va.x+(Math.random()-.5)*.2,va.y,va.z+(Math.random()-.5)*.2,0,1.2+Math.random(),0,.45,.13,c,0)};
const TRAIT=G.TRAIT={
 // says what to do. in the second half one line in four is a lie; the blade never lies
 nuo:{str(D,q){const h=q.hits.find(h=>G.PERIL[h[0]]);if(h){let l=h[0];D.st.n=(D.st.n||0)+1;if(D.f.ph>0&&D.st.n%4===2){const o=['G','S','H'].filter(x=>x!==l);l=o[Math.random()*2|0]}q.say=DANGER[l][0];D.st.force=1}return q},
  begin(D,q){if(D.st.force){D.st.force=0;const t=q.say;q.say=null;D.say(t,2)}},
  tick(D,dt){const f=D.f;if(f.ph>0&&!D.over&&Math.random()<dt*22)flame(D,15,[0,.82,0],1);if(D.sl.back.b&&Math.random()<dt*26)flame(D,1,[0,.12,-.2],1,[3.4,1.2,.3])},
  contact(D,h){if(h[0]==='H'&&D.f.ph>0){const[dx,dz]=D.dir(),x=D.f.x-dx*1.9,z=D.f.z-dz*1.9;for(let i=0;i<14;i++)G.puff(x+(Math.random()-.5)*1.2,.1,z+(Math.random()-.5)*1.2,0,1.6+Math.random()*1.6,0,.6,.2,[4,1.5,.35],0)}}},
 // cut, and again from the top, a fifth faster. then the extras come on
 mu:{str(D,q){if(q.k==='cut'&&!D.sl.back.b&&(D.f.ph>0||Math.random()<.6)){const n=q.hits.length,a=q.hits.map(h=>[h[0],h[1],h[2]]);D.st.cut=n;q.hits=a.concat(q.hits.map((h,i)=>[h[0],i?Math.max(.16,h[1]*.8):h[1]*.8+.5,h[2]]));q.rec+=.25}else D.st.cut=-1;D.st.dc=q.k==='decoy';return q},
  wind(D,h){if(D.f.qi===D.st.cut&&D.f.qi>0){D.say('“咔。再来一条。”',1.1);G.ui.word('重来');G.sfx.block();D.f.own.uFlash.value.set(2,2,2,.6);D.f.flash=.6}
   if(D.st.dc&&D.gh)for(const[i,g]of D.gh.entries()){const l=h[0]==='R'?(i?'L':'T'):h[0]==='L'?(i?'R':'U'):(i?'R':'L'),w=D.f.ht,L=LN[l];g.on=1;g.an.play([[Math.min(.4,w*.7),L.wind,'io'],[w-.12,L.wind],[w,L.hit,'i'],[w+.12,L.end,'o'],[w+.5,g.base]])}},
  init(D){},phase(D){D.gh=[0,1].map(i=>{const g=new G.Man('mu',D.def);g.i=i;g.gone=!i&&D.sl.back.b?1:0;g.on=0;g.a0=0;g.mesh.visible=false;for(const m of[g.trail.m,...g.capes.map(c=>c.mesh)])m.visible=false;return g})},
  broke(D,k){if(k==='back'&&D.gh)D.gh[0].gone=1},open(D){if(D.gh)for(const g of D.gh)g.on=0},
  tick(D,dt){if(!D.gh)return;const f=D.f,act=D.st.dc&&f.state==='str'&&!D.over;for(const g of D.gh){g.a0=damp(g.a0,act&&!g.gone?1:0,8,dt);const vis=g.a0>.06;g.mesh.visible=vis;if(!vis)continue;const[dx,dz]=D.dir(),s=(g.i?-1:1)*(1.35+(1-g.a0)*.5)*(g.i&&innerWidth<innerHeight?.62:1);g.x=f.x+dz*s+dx*.35;g.z=f.z-dx*s+dz*.35;g.yaw=Math.atan2(D.p.x-g.x,D.p.z-g.z);g.draw(dt,g.base,10);for(const c of g.capes)c.mesh.visible=false;g.own.uFlash.value.set(.95,.42,.56,.86);g.own.uDis.value=1-g.a0*.72;g.own.uKeen.value=0}}},
 // the ring leaves her head, comes back, and is only gone for good once it is broken
 gen:{tick(D){const f=D.f;if(f.ph<1||!D.sl.back||D.sl.back.b)return;const out=D.shots.L.some(s=>s.k==='ring');if(out!==!!D.st.out){D.st.out=out;f.hidePart&&f.hidePart('ring',out)}}},
 // four more arms. a side that is broken stops serving
 qi:{init(D){D.arms=D.f.rig.ch.filter(c=>c.arm);for(const c of D.arms){c.u=0;c.goal=v();c.bow=v();c.rest0=c.rest}},
  str(D,q){const L=D.sl.arm.b,R=D.sl.back.b;const h=q.hits.filter(h=>h[2].a==null||!(h[2].a<2?L:R));if(h.length!==q.hits.length){if(!h.length)return{...q,hits:[['R',.55,{}],['L',.24,{}]]};h[0]=[h[0][0],Math.max(h[0][1],.5),h[0][2]];q.hits=h}return q},
  table(D){if(D.sl.arm.b&&D.sl.back.b){if(!D.st.own){D.st.own=1;D.say('“手不够用了。那就用自己的。”',2.4);D.f.spd*=.94}return D.def.S2}},
  wind(D,h,o){const f=D.f;if(o.a==null)return;f.H=null;const w=f.ht,s=o.a<2?1:-1;f.an.play([[Math.min(.2,w*.6),MIX(f.base,{c:[-.04,.3*s,0]}),'io'],[w,MIX(f.base,{c:[.12,-.28*s,0],h:[0,-.08,.08]}),'i'],[w+.25,f.base]])},
  tick(D,dt){const f=D.f,str=f.state==='str';D.arms.forEach((c,i)=>{const act=str&&f.back===i,wind=act&&!f.done&&f.ht>=.13;
    // drawn back over the shoulder, then all the way out in an eighth of a second, and held there while the steel is touching
    if(act&&!f.done)c.u=wind?damp(c.u,0,12,dt):Math.max(c.u,Math.pow(clamp(1-(f.ht-.012)/.118),1.6));else if(act&&f.ht>-.1)c.u=1;else c.u=damp(c.u,0,9,dt);
    c.reach=c.u;c.k=wind?.75:.5;c.rest=wind?[[c.arm*.5,1,-.3],[c.arm*.3,1,-.5],[c.arm*.1,.9,.2]]:c.rest0;
    if(act){D.meet(D.hit()[0],c.goal);const s=f.s,cy=Math.cos(f.yaw),sy=Math.sin(f.yaw),x=c.arm*.62*s,z=.5*s;c.bow.set(f.x+x*cy+z*sy,f.y+(D.hit()[0]==='T'?2.05:1.62)*s,f.z-x*sy+z*cy)}
    if(wind&&f.ht<.34&&!c.lit){c.lit=1;const e=c.p[c.n];G.light(e.x,e.y,e.z,[2.4,1.5,.5],3,.25);G.sparks(e.x,e.y,e.z,7,2,[0,.2,0])}if(!act)c.lit=0})}},
 // keeps count of what you missed, and gives those back first
 shuo:{init(D){D.st.m=[]},miss(D,h){const l=h[0];if(D.sl.back.b||l==='P')return;const m=D.st.m;m.push(l);if(m.length>3)m.shift();G.ui.marks&&G.ui.marks(m)},
  str(D,q){const m=D.st.m;if(m.length&&!D.sl.back.b){q.hits=[...m.map((l,i)=>[l,(G.PERIL[l]?.9:i?.46:.72),{}]),...q.hits.map((h,i)=>i?h:[h[0],Math.max(h[1],.55),h[2]])];q.say='“这几刀，你上次没接住。”';D.st.m=[];D.st.back=1;q.rec+=.25;q.t=null}return q},
  begin(D,q){if(D.st.back){D.st.back=0;D.say(q.say,1.9);q.say=null;G.ui.marks&&G.ui.marks([])}},broke(D,k){if(k==='back'){D.st.m=[];G.ui.marks&&G.ui.marks([])}},
  tick(D,dt){const f=D.f,p=D.p;if(f.state==='str'&&f.q&&f.q.k==='orb'&&f.qi===0&&!f.done&&f.ht>.2&&!D.over){const a=dt*1.5*(f.side||1),x=f.x-p.x,z=f.z-p.z,c=Math.cos(a),s=Math.sin(a);f.x=p.x+x*c+z*s;f.z=p.z-x*s+z*c}}},
 // fights with your own hands. what you just did comes back in the second half
 lix:{init(D){D.st.h=0;D.f.own.uHeat.value.set(1.6,.9,2.6,.3)},perf(D){D.st.h=Math.min(5,D.st.h+1)},miss(D){D.st.h=Math.min(5,D.st.h+1)},
  str(D,q){if(D.st.h>=5){D.st.h=0;D.st.dive=1;return{hits:[['H',1.25,{}],['T',.7,{}]],rec:1.5,w:1,z:1,say:'她的刀亮了起来。深潜。'}}if(D.f.ph>0&&D.mem.length>=3&&Math.random()<.45){const L=D.mem.slice(-4);D.mem=[];return{hits:L.map((l,i)=>[l==='H'?'T':l,i?.36:.62,{}]).concat([['H',.95,{}]]),rec:1.3,z:1,say:'刚才那几刀，她学会了。'}}return q},
  begin(D){if(D.st.dive){D.st.dive=0;const f=D.f;G.sfx.ult();G.ringFx(f.x,0,f.z,.3,3.4,.5,[1.6,.8,3],.5)}},
  tick(D,dt){const h=D.f.own.uHeat.value;h.w=damp(h.w,.2+D.st.h*.22,6,dt);if(D.f.ph>0&&G.mirror.on&&Math.random()<dt*2.4)G.mirror.ripple(D.f.x+(Math.random()-.5)*3,D.f.z+(Math.random()-.5)*3,.6)},
  win(D){const p=D.p;D.st.merge=0}},
 // one rises, the other sets
 shen:{init(D){const d2=Object.create(D.def);d2.id='shang';const m=D.f2=new G.Man('shang',D.def);m.x=1.8;m.z=-3;m.lx=m.x;m.lz=m.z;m.own.uKeen.value=.4;m.state='idle';D.st.side=1},
  swap(D,mid){const o=D.f,n=D.f2,[dx,dz]=D.dir();D.f2=D.swapMan(n);const s=D.st.side=-D.st.side;o.state='off';o.an.play([[.14,PO.recoil,'o'],[.5,o.base]]);o.kv=0;n.kv=mid?4:2;n.off=false;G.dust(n.x,0,n.z,5,1.6,.5);const c=LMP(n.id).map(v=>v*1.6);G.ringFx(n.x,0,n.z,.2,1.8,.35,c,.4);G.sfx.dodge&&G.sfx.dodge('left');D.emit('swap',{to:n.id});n.own.uKeen.value=1},
  begin(D,q){if(D.str>1)TRAIT.shen.swap(D)},
  tick(D,dt){const o=D.f2;if(!o)return;const p=D.p,f=D.f,[dx,dz]=D.dir(),s=D.st.side;if(D.over==='win'){const tx=f.x+dz*.85,tz=f.z-dx*.85;o.x=damp(o.x,tx,3,dt);o.z=damp(o.z,tz,3,dt);o.face(p,6,dt);o.state='dead';o.own.uKeen.value=0;o.draw(dt,D.overT>1?PO.give:PO.low,5);o.own.uLit.value=f.own.uLit.value;return}
   // always on the open side of the picture, half a step behind her sister
   let a=D.st.sa??-.42;if(!D.show&&!D.bind&&!D.over){va.set(o.x,1.2,o.z).project(G.cam);a=D.st.sa=clamp(a+clamp((va.x-.6)*1.2,-.5,.5)*dt,-.42,-.06)}const c=Math.cos(a),q=Math.sin(a),r=D.def.gap+2.1,ux=dx*c+dz*q,uz=-dx*q+dz*c,tx=p.x+ux*r,tz=p.z+uz*r;const T=D.show&&D.turnSh===D.show?D.show:null;if(T){/* a new half begins: she stands clear of her sister, a step back and to the side, so both faces are in the picture */const n=T.tw!==1,k=n?1:1-Math.exp(-14*dt);T.tw=1;o.x=lerp(o.x,f.x+T.d[0]*.95+T.r[0]*.42,k);o.z=lerp(o.z,f.z+T.d[1]*.95+T.r[1]*.42,k);if(n){/* set down there, not run there: her knees must not take the jump */o.lx=o.x;o.lz=o.z;o.vf=o.vs=0;o.face(p,40,1);for(let i=0;i<24;i++)o.draw(1/30,o.base,20)}if(T.t<1.3)G.thin(.13)}const W=!T&&D.show&&D.f.state!=='str'&&D.finSh===D.show?D.show:null;/* while a finish plays she stands back on the far side, out of the camera's way */if(W){o.x=damp(o.x,W.O[0]-W.d[0]*.5-W.r[0]*2.1,9,dt);o.z=damp(o.z,W.O[1]-W.d[1]*.5-W.r[1]*2.1,9,dt)}else if(!T){o.x=damp(o.x,tx,3.2,dt);o.z=damp(o.z,tz,3.2,dt)}o.face(p,8,dt);o.t+=dt;o.state='off';o.ht=0;o.sw=0;o.own.uKeen.value=.3;o.draw(dt,o.base,8);o.own.uKeen.value=.25}},
 // does not want to. then is not asked. then the flower opens
 tao:{phase(D,ph){const f=D.f;if(ph===2){D.st.fl=0}},tick(D,dt){const f=D.f;if(f.ph===2&&D.sl.back&&!D.sl.back.b&&Math.random()<dt*9){f.rig.world(2,(Math.random()-.5)*.5,.15+(Math.random()-.5)*.5,-.2,va);G.puff(va.x,va.y,va.z,(Math.random()-.5),-.3,(Math.random()-.5),1.2,.07,[2.4,.9,.35],0,{dr:.6})}}},
 // the quiet one, and then all of her
 long:{
  // she folds, the cloud closes over her, and something far larger comes up through it
  become(D){const f=D.f,D2=D.def;Object.assign(D2,{giant:1,claw:1,dual:1,heavy:1,gap:3.7,reach:.4,lean:.02,think:[.6,1.1],dmg:D2.src.dmg*1.15,idle:DRG.idle,fin:'drop',brk:{arm:['clawR','右爪'],leg:['clawL','左爪'],back:['hornL','hornR','龙角']}});const m=new G.Man('long2',D2);m.x=f.x;m.z=f.z;m.yaw=f.yaw;m.lx=m.x;m.lz=m.z;m.y=-3.2;m.sink=3.2;D.f0=D.swapMan(m);D.f0.mesh.visible=false;for(const c of D.f0.capes)c.mesh.visible=false;D.f0.trail.m.visible=false;m.own.uKeen.value=1;m.wantG=D2.gap+.9;
   // whatever the body does, the head keeps looking at her
   {const an=m.an,t0=an.tick.bind(an);an.tick=(...a)=>{t0(...a);const c=m.rig.cur;if(m.state!=='show'&&m.state!=='dead')c.hd[0]=Math.max(c.hd[0],clamp(.62-c.c[0]*.75,-.1,.95))}}
   D.sl={};for(const k of SLOT)D.sl[k]={k,hp:100,n:D2.brk[k].slice(0,-1),t:D2.brk[k][D2.brk[k].length-1],b:false};G.ui.parts&&G.ui.parts(D);return m},
  turn:{1:(D,Show)=>{const p=D.p,f0=D.f,g0=D.gap,fog=(m,n,s=1,life=1.9,h=2.2,al=.7)=>{for(let i=0;i<n;i++)G.puff(m.x+(Math.random()-.5)*4*s,Math.random()*h*s,m.z+(Math.random()-.5)*4*s,0,h<1?.1:.9,0,life,(h<1?.8:1.3)*s,[.9,.94,1],1,{gs:h<1?.6:1.5,a:al})};return new Show(D,{len:4.3,must:1,done:D=>{const f=D.f;p.state='idle';f.state='idle';f.think=.7;f.an.stop();p.an.stop()},each:(S)=>{},
   cues:[[0,S=>{p.state=f0.state='show';f0.own.uKeen.value=0;S.go(p,-Math.max(g0,2.7)-.4,0,.4);f0.an.play([[.4,PO.fold,'io'],[9,G.vary(PO.fold,{h:[0,-.3,-.04]}),'l']]);p.an.play([[.3,PO.li,'o'],[1.5,PO.guard,'io'],[9,PO.guard]]);D.lastPart()}],
    [.15,()=>G.sfx.turn()],[.5,()=>{fog(f0,26,1,1.35);G.ringFx(f0.x,0,f0.z,.4,7,.9,[1.6,2.2,2.8],1)}],[.85,()=>fog(f0,26,1.2,1.1)],[1.1,()=>{fog(f0,34,1.4,.85);G.rushLines(.8)}],
    [1.4,S=>{const m=TRAIT.long.become(D);m.state='show';m.an.play([[.001,DRG.bow],[.5,DRG.bow],[1.3,DRG.up,'io'],[1.6,DRG.up],[1.85,DRG.roar,'o'],[2.5,DRG.roar],[2.9,DRG.idle,'io']]);S.O=[m.x,m.z];S.go(p,-6.2,0,.8,'o');p.slide=true;fog(m,16,1.6,1.5,.35,.3);G.shake(.7);G.sfx.slam()},1],
    [2.1,()=>{p.slide=false}],
    [3.1,()=>{const m=D.f;G.stop(.08);G.shake(.9);G.sfx.slam();G.sfx.open();G.inkFrame(.066,1);G.ringFx(m.x,0,m.z,.6,9,.9,[1.6,2.2,2.8],1);G.ringFx(m.x,2.4,m.z,.3,5,.5,[1.6,2.2,2.8],.6);G.buzz([30,30,80]);G.dust(m.x,0,m.z,24,6,1.4);D.emit('turn',{ph:m.ph})},1]],
   shots:[[0,{on:'f',lock:1,e:[-2.5,.9,.6],e2:[-3.1,.9,.8],l:[0,0,.9],fov:50,t:1.4,ez:'io'}],[1.4,{e:[-5.6,2.3,.55],e2:[-7.0,2.7,.9],l:[0,0,2.2],l2:[0,0,3.3],fov:60,fov2:66,t:2,ez:'io',roll:-.04}],[3.05,{on:'p',e:[-2.4,1.3,1.1],e2:[-2.9,1.5,1.3],l:[4,0,2.2],l2:[4,0,2.5],fov:66,fov2:62,t:1.1}],[4.15,null]]})}},
  whole(D){return D.f.id==='long2'&&D.f.ph===1},
  tick(D,dt){const f=D.f;
   if(f.id!=='long2')return;if(f.y>-3&&Math.random()<dt*26){const a=Math.random()*TAU,r=1.05+Math.random()*.9;G.puff(f.x+Math.cos(a)*r,.12+Math.random()*.25,f.z+Math.sin(a)*r,Math.cos(a)*.35,.08,Math.sin(a)*.35,1.7,.75,[.9,.93,1],1,{gs:.6,a:.42})}f.sinkT=(D.sl.arm.b?.55:0)+(D.sl.leg.b?.55:0)+(D.over==='win'?.7:0);f.sink=damp(f.sink||0,f.sinkT,2.4,dt);f.y=damp(f.y,-f.sink-(f.state==='open'||f.state==='bind'?.35:0),f.state==='turn'?4.2:3,dt)},
  broke(D,k){if(D.f.id==='long2'&&k!=='back'){G.shake(.9);G.sfx.slam();G.dust(D.f.x,0,D.f.z,16,4,1.2)}},
  wind(D,h,o){const f=D.f;if(f.id!=='long2')return;const l=h[0],w=f.ht,s=f.sw;if(l==='R'||l==='L')return;const K=DRG[l];if(!K)return;f.H=null;f.off=false;f.an.play([[Math.min(.5,(w-s)*.6),K[0],'io'],[w-s,K[0]],[w,K[1],'i'],[w+.25,K[1]],[w+.7,f.base,'io']])},
  bind(D){if(D.f.id==='long2'){const f=D.f;f.an.play([[.4,DRG.bow,'io'],[99,DRG.bow]]);D.st.pl=1}},
  win(D){const f=D.f;if(f.id==='long2'){f.breakPart&&f.breakPart('plate',1.2,[0,.3,1]);f.an.play([[.8,DRG.bow,'io'],[99,DRG.rest,'io']])}},
  open(D){if(D.f.id==='long2')D.f.an.play([[.18,DRG.up,'o'],[.7,DRG.bow,'io'],[9,DRG.bow]])}},
 // everyone else's moves, until everyone else arrives
 shan:{open(D){if(D.f.ph<D.def.ph-1||D.st.all)return;D.st.all=1;D.st.free=()=>{if(!D.st.hold)return;D.st.hold=0;if(D.f.state==='open'){D.f.t=0;G.ui.open(true)}};D.st.q=['nuo','mu','gen','qi','shuo','lix','shen','tao','long'].filter(i=>G.sv.got.includes(i)||D.o.all);D.st.qt=.5;if(D.st.q.length){D.st.hold=1;G.ui.open(false)}/* everyone has her stroke before the edge can be taken */},
  tick(D,dt){const Q=D.st.q;if(D.st.hold){if(D.f.state!=='open')D.st.hold=0;else if(!Q.length&&(D.st.hold+=dt)>2.2)D.st.free()}if(!Q||!Q.length)return;D.st.qt-=dt;if(D.f.state==='open')D.f.t=Math.min(D.f.t,1);if(D.st.qt<=0){D.st.qt=.2;const id=Q.shift(),c=LMP(id).map(v=>v*3+.3);D.foeSpot(va);va.x+=(Math.random()-.5)*1.6;va.y+=Math.random()*1.6;va.z+=(Math.random()-.5)*.8;G.burst(va.x,va.y,va.z,1.3,c.map(v=>Math.min(3,v)),1);G.sparks(va.x,va.y,va.z,34,7,[0,.3,0],c);G.light(va.x,va.y,va.z,c,7,.2);G.sfx.clash(1,Q.length%5);G.shake(.4);D.f.flash=.5;D.f.own.uFlash.value.set(...c.map(v=>v*.4),.5);G.ui.word(G.foeById(id).n.replace('参与商','参商'));D.emit('strike',{id})}}}};
const cD=v();
// how the dragon carries herself. two claws, a long neck, no legs
const dg=(w,d,lh,ld,c,h,hr,hd)=>P(w,d,c,h,hr,.5,{lh,ld,hd:hd||[0,0,0]});
const DRG=G.DRG={
 idle:dg([-.42,-.3,.34],[-.1,.4,.9],[.42,-.34,.3],[.1,.4,.9],[.12,.06,0],[0,0,0],[.05,0,0],[.62,0,0]),
 up:dg([-.5,-.1,.1],[-.2,.8,.5],[.5,-.1,.1],[.2,.8,.5],[-.16,0,0],[0,.1,-.1],[-.1,0,0],[-.2,0,0]),
 roar:dg([-.62,.1,.2],[-.5,.6,.6],[.62,.1,.2],[.5,.6,.6],[.3,0,0],[0,.06,.12],[.14,0,0],[.34,0,0]),
 bow:dg([-.5,-.6,.36],[-.3,-.5,.8],[.5,-.6,.36],[.3,-.5,.8],[.62,0,0],[0,-.22,.1],[.3,0,0],[-.3,0,0]),
 rest:dg([-.5,-.66,.4],[-.3,-.6,.7],[.5,-.66,.4],[.3,-.6,.7],[.8,0,0],[0,-.3,.12],[.34,0,0],[-.5,0,0]),
 H:[dg([-.4,.42,.1],[-.3,.9,-.1],[.4,.42,.1],[.3,.9,-.1],[-.26,0,0],[0,.08,-.12],[-.1,0,0],[.2,0,0]),dg([-.1,-.5,.7],[.1,-.6,.8],[.1,-.5,.7],[-.1,-.6,.8],[.5,0,0],[0,-.12,.2],[.2,0,0],[-.2,0,0])],
 G:[dg([-.7,-.3,.1],[-.9,-.1,.2],[.42,-.3,.3],[.1,.4,.9],[.1,-.7,0],[0,-.06,0],[.05,-.3,0]),dg([.2,-.66,.66],[.6,-.5,.7],[.5,-.3,.2],[.1,.4,.9],[.36,.5,0],[0,-.16,.12],[.15,.2,0],[-.1,0,0])],
 S:[dg([-.5,-.2,.0],[-.2,.5,.8],[.5,-.2,.0],[.2,.5,.8],[-.24,0,0],[0,.06,-.24],[-.12,0,0],[.5,0,0]),dg([-.55,-.4,-.1],[-.3,-.1,.9],[.55,-.4,-.1],[.3,-.1,.9],[.66,0,0],[0,-.14,.4],[.35,0,0],[.35,0,0])],
 T:[dg([-.3,.46,.1],[-.1,.95,-.1],[.42,-.34,.3],[.1,.4,.9],[-.2,-.2,0],[0,.06,-.1],[-.08,0,0]),dg([-.06,-.4,.72],[0,-.5,.85],[.42,-.34,.3],[.1,.4,.9],[.42,.1,0],[0,-.08,.18],[.2,0,0])],
 U:[dg([-.44,-.6,.1],[-.2,-.7,.5],[.42,-.34,.3],[.1,.4,.9],[.2,-.4,0],[0,-.08,0],[.1,0,0]),dg([-.06,-.1,.72],[0,.6,.8],[.42,-.34,.3],[.1,.4,.9],[.1,.2,0],[0,-.04,.16],[.1,0,0])],
 P:[dg([-.5,-.24,.2],[-.2,.5,.8],[.5,-.24,.2],[.2,.5,.8],[-.24,0,0],[0,.06,-.2],[-.1,0,0],[.35,0,0]),dg([-.5,-.3,.3],[-.2,.4,.9],[.5,-.3,.3],[.2,.4,.9],[.36,0,0],[0,-.04,.22],[.16,0,0],[.45,0,0])]};
G.CAST.long2.edge={b:1,p:[0,.36,.27],q:[0,-.12,.3]};
// a part can be taken off without breaking, and put back
const ap=G.armParts;G.armParts=(m,b)=>{ap(m,b);m.hidePart=(n,on)=>{const p=m.pt[n];if(!p||p.v>1.5&&!p.hid)return;if(on){p.hid=1;p.v0=p.v;m.own.uBk.value[p.id]=2}else if(p.hid){p.hid=0;m.own.uBk.value[p.id]=p.v0||0}}};
// ================================================================ a theme for each
const SG=G.audio.SG;if(SG){const k=(b,ch,mel)=>({bpm:b,ch,mel});Object.assign(SG,{
 nuo:k(96,[[48,55,60,64],[45,52,60,64],[50,57,60,65],[43,50,59,62]],[[0,72,1],[1,74,1],[2,76,2],[4,79,2],[6,76,1],[7,74,1],[8,72,2],[10,69,2],[12,67,4]]),
 mu:k(122,[[52,59,64,68],[49,56,64,68],[54,61,66,69],[47,54,63,66]],[[0,76,.5],[.5,76,.5],[1.5,80,1],[3,78,1],[4,76,2],[8,76,.5],[8.5,76,.5],[9.5,81,1],[11,80,1],[12,78,3]]),
 qi:k(116,[[49,56,61,64],[47,54,59,63],[45,52,57,61],[44,51,56,60]],[[0,73,1],[1,76,1],[2,78,2],[4,80,3],[8,78,1],[9,76,1],[10,73,2],[12,71,2],[14,68,2]]),
 shuo:k(88,[[45,52,60,64],[41,48,57,64],[43,50,59,62],[40,47,56,59]],[[0,81,4],[4,79,1],[5,77,1],[6,76,2],[8,72,3],[11,74,1],[12,71,4]]),
 lix:k(108,[[50,57,60,65],[46,53,62,65],[43,50,58,62],[45,52,61,64]],[[0,69,1.5],[1.5,72,1.5],[3,74,1],[4,77,3],[7,76,1],[8,74,2],[10,72,1],[11,69,1],[12,67,2],[14,69,2]]),
 shen:k(128,[[47,54,59,62],[50,57,62,66],[43,50,59,62],[42,49,58,61]],[[0,74,1],[1,71,1],[2,78,1],[3,74,1],[4,79,2],[6,78,2],[8,74,1],[9,71,1],[10,76,1],[11,73,1],[12,78,4]]),
 long:k(76,[[38,45,57,62],[41,48,57,60],[36,43,55,60],[43,50,55,59]],[[0,74,4],[4,72,2],[6,69,2],[8,67,3],[11,69,1],[12,74,4]])})}
}
