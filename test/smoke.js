// 最短的一次真机流程：在 /shoufeng/ 子路径下打开，用真的触摸点进游戏，让它自己跑几秒。竖屏、横屏各一遍。
// 有报错、缺文件、连到别的网站、画面全黑或者进不了游戏，就算失败。截图在 tmp/smoke-*.jpg
const { launch } = require('./browser'), { listen } = require('./serve');
const fs = require('fs'), path = require('path');
const TMP = path.join(__dirname, '../tmp');
fs.mkdirSync(TMP, { recursive: true });
const GAME = require('./smoke.game');

(async () => {
  const s = await listen(), b = await launch(), bad = [];
  for (const [name, width, height] of [['portrait', 390, 844], ['landscape', 844, 390]]) {
    const fail = t => bad.push(`${name}: ${t}`);
    const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    const p = await c.newPage();
    p.on('pageerror', e => fail('报错 ' + e.stack.slice(0, 500)));
    p.on('request', r => { if (/^(https?|wss?):/.test(r.url()) && !r.url().startsWith(s.url)) fail('连到了仓库以外的地址 ' + r.url()); });
    p.on('response', r => { if (r.status() >= 400) fail(`缺文件 ${r.status()} ${r.url()}`); });
    p.on('requestfailed', r => fail('没有载入 ' + r.url()));
    const t0 = Date.now();
    await p.goto(s.url);
    await p.waitForFunction('typeof G==="object"&&G.ready===true', null, { timeout: 90000 });
    console.log(name, '载入', ((Date.now() - t0) / 1000).toFixed(1) + 's');
    const shot = async k => {
      const f = path.join(TMP, `smoke-${name}-${k}.jpg`);
      await p.screenshot({ path: f, type: 'jpeg', quality: 85 });
      // 画面不能是一片纯色：缩小后看亮度的差别
      const sd = await p.evaluate(async src => {
        const i = new Image(); i.src = src; await i.decode();
        const q = document.createElement('canvas'); q.width = q.height = 48;
        const x = q.getContext('2d'); x.drawImage(i, 0, 0, 48, 48);
        const d = x.getImageData(0, 0, 48, 48).data, v = [];
        for (let j = 0; j < d.length; j += 4) v.push((d[j] + d[j + 1] + d[j + 2]) / 3);
        const m = v.reduce((a, e) => a + e) / v.length;
        return Math.sqrt(v.reduce((a, e) => a + (e - m) ** 2, 0) / v.length);
      }, 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64'));
      if (sd < 4) fail(`${k} 的画面几乎是纯色 (${sd.toFixed(1)})`);
    };
    await shot('title');
    try { await GAME.enter(p); } catch (e) { fail('进不了游戏 ' + e.message.slice(0, 300)); }
    await p.waitForTimeout(4000);
    await shot('play');
    const over = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
    if (over.some(v => v > 1)) fail('页面会滚动 ' + over);
    await c.close();
  }
  await b.close(); s.close();
  console.log(bad.length ? '失败\n' + [...new Set(bad)].join('\n') : '通过');
  process.exitCode = bad.length ? 1 : 0;
})();
