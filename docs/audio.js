// Sound: every clash is built from ringing partials, the grind follows the finger, the score follows the fight
'use strict';
{
let ac=null,master,mus,sfx,rev,nb,wP,wV,gr=null;const S=G.sfx={},A=G.audio={on:false,vm:.7,vs:.9};const f=m=>440*Math.pow(2,(m-69)/12),rnd=(a,b)=>a+Math.random()*(b-a);
A.start=()=>{if(ac){if(ac.state!=='running')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ac=A.ac=new C({latencyHint:'interactive'})}catch(e){return}
  master=ac.createGain();const cp=ac.createDynamicsCompressor();cp.threshold.value=-10;cp.knee.value=8;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.14;master.connect(cp);cp.connect(ac.destination);mus=ac.createGain();sfx=ac.createGain();rev=ac.createConvolver();const sr=ac.sampleRate,n=sr*2.6|0,ir=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n;lp+=((Math.random()*2-1)-lp)*(.6-.5*t);d[i]=lp*Math.pow(1-t,2.8)*.5}}rev.buffer=ir;rev.connect(master);mus.connect(master);sfx.connect(master);
  nb=ac.createBuffer(1,sr*2,sr);const nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const pw=a=>ac.createPeriodicWave(new Float32Array(a.length+1),new Float32Array([0,...a]));wP=pw([1,.42,.2,.13,.07,.05,.02,.015]);wV=pw([1,.5,.62,.34,.12,.2,.07,.04]);
  // the grind: two bands of noise and a stone's hum, always running, normally silent
  gr={};const src=ac.createBufferSource();src.buffer=nb;src.loop=true;gr.g=ac.createGain();gr.g.gain.value=0;gr.b=ac.createBiquadFilter();gr.b.type='bandpass';gr.b.frequency.value=3000;gr.b.Q.value=2.2;gr.c=ac.createBiquadFilter();gr.c.type='bandpass';gr.c.frequency.value=6200;gr.c.Q.value=5;src.connect(gr.b);src.connect(gr.c);gr.b.connect(gr.g);const q=ac.createGain();q.gain.value=.8;gr.c.connect(q);q.connect(gr.g);gr.o=ac.createOscillator();gr.o.type='sawtooth';gr.o.frequency.value=180;const og=ac.createGain();og.gain.value=.05;gr.o.connect(og);og.connect(gr.g);gr.o.start();gr.g.connect(sfx);const w=ac.createGain();w.gain.value=.4;gr.g.connect(w);w.connect(rev);src.start();
  A.vol();A.on=true;A.next=ac.currentTime+.1;A.i=0;if(ac.state!=='running')ac.resume();A.bank()};
A.vol=()=>{if(mus){mus.gain.value=A.vm*.55;sfx.gain.value=A.vs}};
const B={};let dec=0;A.bank=async()=>{if(dec||!ac||!G.SFXB)return;dec=1;for(const k in G.SFXB){B[k]=[];for(const b of G.SFXB[k]){try{const s=atob(b.includes(',')?b.split(',')[1]:b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);B[k].push(await ac.decodeAudioData(u.buffer))}catch(e){}}}G.SFXB=null};
const ok=()=>ac&&A.on&&ac.state==='running',now=()=>ac.currentTime;let lastI={};
const pan=x=>{const D=G.D;if(!D||!x||x===D.p)return 0;return 0};
const take=(k,v=1,r=1,wet=.12,t=0)=>{const L=B[k];if(!ok()||!L||!L.length)return false;let i=Math.random()*L.length|0;if(L.length>1&&i===lastI[k])i=(i+1)%L.length;lastI[k]=i;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=L[i];s.playbackRate.value=r*rnd(.96,1.04);g.gain.value=v;s.connect(g);g.connect(sfx);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(rev)}s.start(now()+t);return true};
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
const osc=(w,fr,t,d,out)=>{const o=ac.createOscillator();typeof w==='string'?o.type=w:o.setPeriodicWave(w);o.frequency.setValueAtTime(Math.min(15000,fr),t);o.connect(out);o.start(t);o.stop(t+d);return o};
const out=(n,bus,wet)=>{n.connect(bus);if(wet){const w=ac.createGain();w.gain.value=wet;n.connect(w);w.connect(rev)}};
const noise=(t,v,d,fr,q=1,o={})=>{const n=ac.createBufferSource();n.buffer=nb;const b=ac.createBiquadFilter();b.type=o.ty||'bandpass';b.frequency.setValueAtTime(fr,t);if(o.f2)b.frequency.exponentialRampToValueAtTime(o.f2,t+d);b.Q.value=q;const g=ac.createGain();env(g,t,o.a||.002,v,d);n.connect(b);b.connect(g);out(g,o.bus||sfx,o.wet||0);n.start(t,Math.random()*1.5);n.stop(t+d+(o.a||0)+.05)};
const thud=(t,v,fr,d,bus=sfx,wet=.1)=>{const g=ac.createGain();env(g,t,.002,v,d);const o=osc('sine',fr*2.4,t,d+.05,g);o.frequency.exponentialRampToValueAtTime(fr,t+.045);out(g,bus,wet)};
// steel on ceramic: inharmonic partials, the high ones die first
const ring=(t,base,v,d,wet=.35)=>{for(const[r,k,q]of[[1,1,1],[1.51,.7,.85],[2.33,.62,.6],[3.14,.42,.42],[4.27,.3,.28],[5.9,.2,.16]]){const g=ac.createGain();env(g,t,.0012,v*k*rnd(.8,1.15),d*q);osc('sine',base*r*rnd(.994,1.006),t,d*q+.05,g);out(g,sfx,wet)}};
const NOTE=[0,2,3,5,7,9,10,12];
S.clash=(p,h=0)=>{if(!ok())return;const t=now(),b=f(86+NOTE[Math.min(7,h+(Math.random()*2|0))]);noise(t,.55,.028,5200,.7);noise(t,.3,.16,7800,1.5,{wet:.2,f2:3600});ring(t,b,p?.13:.1,p?.95+h*.08:.5,p?.5:.25);thud(t,.5,p?104:84,.13);take('parry',p?.75:.5,p?1+.03*h:.86,.3)};
S.block=()=>{if(!ok())return;const t=now();noise(t,.35,.05,2100,.8);ring(t,f(70),.07,.24,.12);thud(t,.45,76,.15);take('block',.7,.95,.1)};
S.swing=(m,big,dl=0)=>{if(!ok())return;const D=G.D,mine=D&&m===D.p,s=m.s||1,t=now()+dl*.4;noise(t,(mine?.09:.16)*(big?1.5:1),.13+.04*s,big?620:1100/s*1.2,1,{f2:big?2000:3200/s,a:.035,wet:.08});take(big?'swing_heavy':'swing_light',mine?.4:.55,mine?1.08:1.02/Math.sqrt(s)*(s>1.4?1.1:1),.08,dl*.3)};
S.hit=b=>{if(!ok())return;const t=now();noise(t,.4,.05,1500,.7);thud(t,b?.8:.5,b?48:70,b?.24:.14);ring(t,f(62+rnd(0,4)),b?.07:.045,.3,.15);take(b?'hit_heavy':'hit_light',.8,1,.12)};
S.hurt=()=>{if(!ok())return;const t=now();thud(t,.8,46,.28);noise(t,.4,.12,700,.8);take('hurt',.8);noise(t+.02,.1,.4,3400,8,{wet:.4})};
S.step=(m,k)=>{if(!ok())return;const D=G.D,big=m.s>1.35;if(big)take('step_heavy',m.s>2?.9:.4,m.s>2?.62:.9,.12);else take('step',D&&m===D.p?.22:.18,1.1,.04);if(G.mirror.on)noise(now(),big?.08:.04,.14,1900,1.2,{f2:900})};
S.dodge=()=>{take('dash',.6)||ok()&&noise(now(),.14,.16,900,1,{f2:2000,a:.03})};S.whiff=()=>ok()&&noise(now(),.12,.2,1600,1.4,{f2:500,a:.03,wet:.2});
S.slam=()=>{if(!ok())return;const t=now();thud(t,1,34,.5,sfx,.25);noise(t,.5,.3,260,.7,{wet:.25});take('mallet_slam',.9,.86,.25)};
// each kind of blow that must be answered by moving has its own two notes
S.peril=l=>{if(!ok())return;const t=now(),n={G:[74,69],S:[74,81],H:[62,62]}[l];n.forEach((m,i)=>{const g=ac.createGain();env(g,t+i*.09,.004,.17,.4);const o=osc('sawtooth',f(m),t+i*.09,.45,g);osc('sine',f(m)*2.01,t+i*.09,.45,g);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;g.connect(lp);out(lp,sfx,.5)})};
S.broke=()=>{if(!ok())return;take('poise_break',.9);thud(now(),.6,58,.3);noise(now(),.3,.4,2600,2,{f2:500,wet:.3})};
S.open=()=>{if(!ok())return;const t=now();take('opened',.9,.9,.3);ring(t,f(79),.12,2,.7);thud(t,.7,40,.6,sfx,.3)};
S.charge=()=>ok()&&noise(now(),.07,.42,500,3,{f2:2600,a:.3});S.ready=()=>{if(ok()){ring(now(),f(91),.06,.4,.3);take('charge_full',.4)}};
S.full=()=>{if(!ok())return;const t=now();[74,81,86].forEach((m,i)=>{const g=ac.createGain();env(g,t+i*.05,.004,.09,1.1);osc('sine',f(m),t+i*.05,1.2,g);out(g,sfx,.7)})};
S.ult=()=>{if(!ok())return;const t=now();noise(t,.3,.5,300,1,{f2:5000,a:.25,wet:.4});thud(t,.8,44,.6);[62,69,74].forEach(m=>{const g=ac.createGain();env(g,t,.02,.07,.9);osc(wV,f(m),t,1,g);out(g,sfx,.7)})};
S.bind=()=>{if(ok()){noise(now(),.3,.1,3000,1);ring(now(),f(74),.08,.5,.3)}};
S.grind=(k,p)=>{if(!gr||!ok())return;const t=now();gr.g.gain.setTargetAtTime(k*.5,t,.03);gr.b.frequency.setTargetAtTime(1900+p*2600+k*500,t,.04);gr.c.frequency.setTargetAtTime(4600+p*4200,t,.04);gr.o.frequency.setTargetAtTime(150+p*210+k*40,t,.05)};
S.taken=()=>{if(!ok())return;const t=now();ring(t,f(86),.2,3.2,.9);ring(t+.02,f(93),.12,2.6,.9);thud(t,1,38,.7,sfx,.4);noise(t,.5,.07,6000,.8);take('parry',.9,.8,.6)};
S.turn=()=>{if(!ok())return;const t=now();noise(t,.4,.9,200,1,{f2:900,a:.2,wet:.5});thud(t+.1,.9,36,.8,sfx,.4);[38,45,50].forEach(m=>{const g=ac.createGain();env(g,t,.08,.1,1.2);osc('sawtooth',f(m),t,1.4,g);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;g.connect(lp);out(lp,sfx,.5)})};
S.drink=()=>{take('drink',.7)};S.fall=()=>{take('death',.6);if(ok())thud(now()+.35,.6,50,.4)};S.win=()=>{};S.ui=()=>ok()&&(noise(now(),.08,.03,3800,2),ring(now(),f(84),.02,.12,.1));
// ---------------- score: one progression per opponent, layers come in with resonance and phase
const pno=(m,t,v,d=1.6)=>{const g=ac.createGain();env(g,t,.004,v,d);osc(wP,f(m),t,d+.05,g);osc('sine',f(m)*2.003,t,d*.4+.05,g);out(g,mus,.5)};
const pad=(m,t,d,v,w=wV)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d*1.15);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;osc(w,f(m)*1.003,t,d*1.2,g);osc(w,f(m)*.997,t,d*1.2,g);g.connect(lp);out(lp,mus,.8)};
const voice=(m,t,d,v)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.setValueAtTime(v,t+Math.max(.1,d-.1));g.gain.linearRampToValueAtTime(.0001,t+d+.25);const o=osc(wV,f(m),t,d+.3,g),lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f(m)*.009,t+.35);lf.connect(lg);lg.connect(o.frequency);lf.start(t);lf.stop(t+d+.3);for(const[fr,q,k]of[[820,6,1],[1250,8,.6],[2900,9,.25]]){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=fr;b.Q.value=q*.5;const h=ac.createGain();h.gain.value=k*2;g.connect(b);b.connect(h);out(h,mus,.9)}};
const bass=(m,t,d,v)=>{const g=ac.createGain();env(g,t,.006,v,d);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(180,t+d);osc('sawtooth',f(m),t,d+.05,g);g.connect(lp);out(lp,mus,.05)};
const SG={menu:{bpm:62,ch:[[50,57,60,65],[46,53,62,65],[53,57,60,69],[48,55,60,64]],mel:[[0,69,3],[3,72,1],[4,74,4],[8,72,2],[10,69,2],[12,67,4]]},
 sang:{bpm:92,ch:[[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,64]],mel:[[0,74,2],[2,72,1],[3,69,1],[4,67,3],[8,65,2],[10,67,1],[11,69,1],[12,64,4]]},
 yan:{bpm:126,ch:[[52,59,64,67],[48,55,64,67],[50,57,62,66],[47,54,59,66]],mel:[[0,76,1],[1,79,1],[2,78,2],[4,74,3],[8,71,1],[9,74,1],[10,76,2],[12,78,4]]},
 pan:{bpm:84,ch:[[45,52,57,60],[45,51,57,60],[41,48,57,60],[40,47,56,59]],mel:[[0,69,3],[4,68,3],[8,65,3],[12,64,4]]},
 gen:{bpm:118,ch:[[43,50,58,65],[43,49,58,64],[46,53,58,62],[41,48,57,63]],mel:[[0,70,.5],[1,73,.5],[1.5,74,1],[3,70,.5],[4,67,2],[8,70,.5],[9,73,.5],[9.5,74,.5],[10,77,2],[12.5,74,.5],[13,73,1],[14,70,2]]},
 kong:{bpm:104,ch:[[49,56,61,64],[45,52,61,64],[47,54,59,63],[44,51,60,63]],mel:[[0,73,4],[4,76,2],[6,75,2],[8,71,4],[12,68,4]]},
 tao:{bpm:112,ch:[[50,57,62,65],[46,53,62,65],[53,60,65,69],[48,55,64,67],[43,50,58,65],[50,57,62,65],[45,52,61,64],[45,52,57,64]],mel:[[0,74,2],[2,77,2],[4,81,3],[7,79,1],[8,77,2],[10,76,1],[11,74,1],[12,72,4],[16,70,2],[18,74,2],[20,77,3],[23,76,1],[24,73,3],[27,76,1],[28,69,4]]},
 shan:{bpm:100,ch:[[38,50,57,62],[39,51,58,63],[38,50,57,62],[36,48,55,63]],mel:[[0,62,3],[3,63,1],[4,62,4],[8,65,3],[11,63,1],[12,60,4]]}};
A.SG=SG;let sec='menu';A.section=s=>{if(sec!==s){sec=s;A.i=0}};
const step=(i,t,sp)=>{const s=SG[sec]||SG.menu,b4=i/16|0,on=i%16,c=s.ch[b4%s.ch.length],D=G.D,men=sec==='menu',L=men?0:D&&D.mode==='fight'&&!D.over?1+(D.f.ph>0?1:0)+(D.p.heat>=3?1:0):0;const bar=sp*16;
  if(on===0){for(const m of c.slice(1))pad(m,t,bar,men?.022:.017);pad(c[0]-(c[0]>44?12:0),t,bar,.05,'sine')}
  const ar=[0,2,1,3,2,1,3,2];if(men?on%4===0:on%2===0){const m=c[ar[(on>>1)%8]%c.length]+12;pno(m,t,(men?.05:.032)*(on%8===0?1.3:1),1.4)}
  const len=Math.max(...s.mel.map(n=>n[0]+n[2])),beat=(i/4)%(len*2);if(beat<len||L>1)for(const n of s.mel)if(Math.abs(n[0]-(beat%len))<.01){if(men||L===0)pno(n[1],t,.07,2.6);else voice(n[1]+(L>2?0:0),t,n[2]*sp*3.9,.034+.008*L)}
  if(L>0){if(on%8===0)thud(t,.42,52,.22,mus,.1);if(on===6||on===11||(L>1&&on===14))thud(t,.2,74,.14,mus,.15);if(on===4||on===12){noise(t,.13,.13,1700,.8,{bus:mus,wet:.25})}if(L>1&&on%2===0)noise(t,.028,.03,8500,1,{bus:mus});if(L>2&&on%2===1)noise(t,.02,.025,9500,1,{bus:mus});if([0,3,6,8,11,14].includes(on))bass(c[0]-(c[0]>44?12:0),t,sp*2.4,.12+.02*L)}};
A.tick=()=>{if(!ok())return;const n=now();if(A.next<n-.4)A.next=n+.05;const s=SG[sec]||SG.menu,sp=60/s.bpm/4;while(A.next<n+.22){if(A.vm>0)step(A.i,A.next,sp);A.i++;A.next+=sp}};
}
