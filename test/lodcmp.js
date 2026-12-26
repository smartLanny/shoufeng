// node lodcmp.js id out: 固定的一帧，800×800。改模型精度前后各拍一张，对着看
const{start}=require('./lib');const[,,id,out]=process.argv;(async()=>{const r=await start({save:{full:1},w:800,h:800});await r.ev('(Math.random=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7),0)');await r.duel(id,{quick:true,noTeach:true});await r.run(25);await r.shot(out);await r.b.close()})()
