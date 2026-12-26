// a static server for docs/, under a sub path the way GitHub Pages serves it.
// alone: node test/serve.js [port] -> http://localhost:8124/shoufeng/ (0.0.0.0, so a phone on the same wifi can open it too)
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../docs');
const BASE = '/' + require('../package.json').name + '/';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
exports.BASE = BASE;
exports.listen = (port = 0, host = '127.0.0.1') => new Promise((ok, no) => {
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/') { r.writeHead(302, { location: BASE }); return r.end(); }
    const f = path.join(ROOT, u.startsWith(BASE) ? u.slice(BASE.length) || 'index.html' : '\0');
    if (f.includes('\0') || !f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  });
  s.on('error', no);
  s.listen(port, host, () => ok({ url: `http://localhost:${s.address().port}${BASE}`, close: () => s.close() }));
});
if (require.main === module) exports.listen(+process.argv[2] || +process.env.PORT || 8124, '0.0.0.0').then(s => console.log('打开', s.url));
