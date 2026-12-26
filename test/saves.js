// 老存档还能不能接着玩：test/saves/ 里每个文件都是一份存档。改了存档结构就往里加一份新的，旧的不要删
const { start } = require('./lib'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'saves');
(async () => {
  let bad = 0;
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json'))) {
    const was = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), miss = [];
    const r = await start({ save: was });
    const back = await r.ev("G.save();JSON.parse(localStorage.getItem('shoufeng.save.v1'))");
    for (const k in was) if (JSON.stringify(back[k]) !== JSON.stringify(was[k])) miss.push(`${k}: ${JSON.stringify(was[k])} -> ${JSON.stringify(back[k])}`);
    await r.p.tap('#go'); await r.p.tap('.go', { timeout: 10000 }); // 接着打下一场
    await r.p.waitForFunction('G.mode==="duel"', null, { timeout: 60000 }).catch(() => miss.push('进不了下一场'));
    if (was.got.includes(await r.ev('G.D&&G.D.f.id||""'))) miss.push('又从打过的那场开始');
    console.log(miss.length ? 'FAIL' : 'ok  ', f, miss.join('；')); bad += miss.length; await r.b.close();
  }
  if (bad) process.exitCode = 1;
})();
