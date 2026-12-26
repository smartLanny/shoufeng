// node lose.js: 输掉以后的画面 -> tmp/l.jpg
const{start}=require('./lib');(async()=>{const r=await start({save:{}});const n=[];for(const id of['gen','shan']){await r.duel(id);await r.ev('G.D.p.hp=1');for(let i=0;i<300;i++){await r.run(4);if(await r.ev('!!G.D.over'))break}for(const k of[10,40,120]){await r.run(k);const f='l'+n.length;await r.shot(f);n.push(f)}}
require('child_process').execSync(`cd '${__dirname}/../tmp' && ffmpeg -y -loglevel error ${n.map(f=>`-i ${f}.jpg`).join(' ')} -filter_complex hstack=${n.length} -q:v 3 l.jpg`);await r.b.close()})()
