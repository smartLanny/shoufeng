// node tri.js: 每个人物有多少三角形 ； node tri.js qi,tao: 打这几位时，画一帧总共多少（算上影子和倒影）
const{start}=require('./lib');(async()=>{const ids=process.argv[2];const r=await start({save:{full:1}});
if(!ids)console.log(await r.ev(async()=>{await G.needArt(...Object.keys(G.CAST));return Object.keys(G.CAST).map(i=>{const b=G.buildBody(i);return i+' '+b.mesh.geometry.index.count/3}).join(', ')}));
else for(const id of ids.split(',')){await r.duel(id,{quick:true,noTeach:true});await r.run(90);console.log(id,await r.ev(()=>{const f=G.r.info,a=f.autoReset;f.autoReset=false;f.reset();G.render();const n=f.render.triangles;f.autoReset=a;return n}))}
await r.b.close()})()
