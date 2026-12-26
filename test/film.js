// node film.js id 什么 out [w h] [步] [张数] [正确率]: 一个瞬间的连续帧。enter clash attack open fin fin0 turn hurt block peril free
const{start}=require('./lib');const bot=require('./botsrc');const[,,id='tao',what='clash',out='film',w='390',h='844',st='2',N='16',sk='1',sv='{}']=process.argv;
(async()=>{const r=await start({save:JSON.parse(sv),w:+w,h:+h});const enter=what==='enter';await r.duel(id,enter?{}:{quick:true});if(!enter&&what!=='free')await r.ev(bot+`(${sk})`);
const until=async(e,n=2500)=>{for(let i=0;i<n;i++){await r.run(1);if(await r.ev(e))return true}console.log('never:',e);return false};
const W={clash:"G.D.f.state==='str'&&!G.D.f.done&&!G.PERIL[G.D.hit()[0]]&&G.D.f.ht<.2",string:"G.D.f.state==='str'&&G.D.f.qi===0&&G.D.f.q.hits.length>2",attack:"G.D.p.state==='atk'&&G.D.p.t<.03",hurt:"G.D.p.state==='hurt'",block:"G.D.n.block>0",peril:"G.D.f.state==='str'&&!G.D.f.done&&!!G.PERIL[G.D.hit()[0]]&&G.D.f.ht<.3",open:"G.D.f.state==='open'"};
if(W[what])await until(W[what]);
if(what==='fin'||what==='fin0'||what==='turn'){await r.run(60);await r.ev(`G.D.f.ph=${what==='fin'?'G.D.def.ph-1':0};G.D.f.e=.1;G.D.grind(1);0`);await until(what==='turn'?"G.D.show&&G.D.show.len===2.25":"!!G.D.show")}
const sharp=[];const C=Math.min(+N,+w>+h?4:8);for(let i=0;i<+N;i++){await r.shot('_'+out+i);sharp.push(await r.ev("(G.D.show?'S'+G.D.show.t.toFixed(2):G.D.p.state+'/'+G.D.f.state)"));await r.run(+st)}
require('child_process').execSync(`cd '${__dirname}/../tmp' && ffmpeg -y -loglevel error ${sharp.map((_,i)=>`-i _${out}${i}.jpg`).join(' ')} -filter_complex "xstack=inputs=${N}:layout=${sharp.map((_,i)=>`${(i%C)*w}_${(i/C|0)*h}`).join('|')}" -q:v 3 ${out}.jpg && rm ${sharp.map((_,i)=>`_${out}${i}.jpg`).join(' ')}`);console.log(sharp.join(' '));await r.b.close()})()
