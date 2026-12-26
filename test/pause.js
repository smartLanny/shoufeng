// node pause.js: 暂停、继续，再让它自己跑三秒
const{start}=require('./lib');(async()=>{const r=await start({save:{}});await r.duel('sang');await r.run(5);await r.p.tap('#bp');await r.p.waitForTimeout(200);console.log('paused',await r.ev('G.paused'));await r.shot('pz');await r.p.tap('#r',{timeout:3000});console.log('resume',await r.ev('G.paused'));
await r.ev('G.manual=false');await r.p.waitForTimeout(3000);console.log('free run time',await r.ev('G.time'));await r.b.close()})()
