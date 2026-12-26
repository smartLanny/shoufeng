// node tri.js: 每个人物有多少三角形
const{start}=require('./lib');(async()=>{const r=await start({save:{}});console.log(await r.ev(async()=>{await G.needArt(...Object.keys(G.CAST));return Object.keys(G.CAST).map(i=>{const b=G.buildBody(i);return i+' '+b.mesh.geometry.index.count/3}).join(', ')}));await r.b.close()})()
