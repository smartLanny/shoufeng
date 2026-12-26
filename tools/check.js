// 提交前的静态检查，不开浏览器，一两秒跑完: node tools/check.js
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), DOCS = path.join(ROOT, 'docs');
const CFG = require('./check.config');
const bad = [], fail = (k, t) => bad.push(`[${k}] ${t}`), rel = f => path.relative(ROOT, f);
const read = f => fs.readFileSync(f, 'utf8');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => ['.git', 'node_modules', 'tmp', '.cache', '__pycache__'].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const all = walk(ROOT), docs = fs.readdirSync(DOCS);
const docsAll = walk(DOCS).map(f => path.relative(DOCS, f).split(path.sep).join('/'));
const PACKED = ['three.js', 'sfx.js', 'art.js', 'fonts.css']; // 打包出来的，不按文字看

// 1 index.html 里写到的文件都在，大小写一致，而且全是相对路径（Pages 在子路径下）
const html = read(path.join(DOCS, 'index.html'));
const refs = [...html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('data:'));
for (const u of refs) {
  if (/^([a-z]+:|\/)/i.test(u)) fail('路径', `index.html 要用相对路径，也不能引外站: ${u}`);
  else if (!docs.includes(u.split(/[?#]/)[0])) fail('路径', `index.html 写了 ${u}，docs/ 里没有`);
}
const lazy = ['sfx.js'];
for (const f of docs) if (/\.(js|css)$/.test(f) && !refs.includes(f) && !lazy.includes(f)) fail('路径', `docs/${f} 没有被 index.html 用到`);
if (!docs.includes('.nojekyll')) fail('路径', 'docs/.nojekyll 不见了');
for (const f of docs) if (/\.(js|css|html)$/.test(f) && !PACKED.includes(f)) {
  const t = read(path.join(DOCS, f)).replace(/data:[^"')]+/g, '');
  for (const m of t.matchAll(/(?:https?|wss?):\/\/[^\s"'`)]+/g)) if (!m[0].startsWith('http://www.w3.org/')) fail('外链', `docs/${f}: ${m[0]}`);
  for (const m of t.matchAll(/url\(\s*["']?(\/[^)"']*)|["'`](\/{1,2}[\w.-]+(?:\/[\w.-]+)*\.\w{2,5}|\/\/[\w-]+\.\w[^"'`]*)["'`]|\b(?:src|href)\s*=\s*["'`](\/[^"'`]*)/g)) fail('路径', `docs/${f} 要用相对路径: ${m[1] || m[2] || m[3]}`);
}

// 2 语法
for (const f of all) if (/\.m?js$/.test(f)) try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { fail('语法', rel(f) + '\n' + String(e.stderr).split('\n').slice(0, 5).join('\n')); }

// 3 用到的字，字体里都有
const cmap = buf => { // woff2 -> 它收了哪些字
  let p = 48; const n = buf.readUInt16BE(12), tabs = [];
  const b128 = () => { let v = 0; for (let i = 0; i < 5; i++) { const b = buf[p++]; v = v * 128 + (b & 127); if (!(b & 128)) break; } return v; };
  for (let i = 0; i < n; i++) {
    const fl = buf[p++], id = fl & 63, ver = fl >> 6; let tag = id;
    if (id === 63) { tag = buf.toString('latin1', p, p + 4); p += 4; }
    const len = b128(), glyf = id === 10 || id === 11 || tag === 'glyf' || tag === 'loca';
    tabs.push([tag, (glyf ? ver !== 3 : ver !== 0) ? b128() : len]);
  }
  const d = zlib.brotliDecompressSync(buf.subarray(p, p + buf.readUInt32BE(20))); let o = 0;
  for (const [t, l] of tabs) { if (t === 0 || t === 'cmap') break; o += l; } // 表号 0 是 cmap
  const has = new Set(), u16 = q => d.readUInt16BE(o + q), u32 = q => d.readUInt32BE(o + q);
  for (let i = 0; i < u16(2); i++) {
    const s = u32(4 + i * 8 + 4), fmt = u16(s);
    if (fmt === 12) for (let g = 0; g < u32(s + 12); g++) for (let c = u32(s + 16 + g * 12); c <= u32(s + 20 + g * 12); c++) has.add(c);
    if (fmt === 4) { const k = u16(s + 6); for (let g = 0; g < k; g += 2) for (let c = u16(s + 16 + k + g); c <= u16(s + 14 + g) && c < 65535; c++) has.add(c); }
  }
  return has;
};
const have = new Set();
for (const m of read(path.join(DOCS, 'fonts.css')).matchAll(/base64,([^)]+)\)/g)) for (const c of cmap(Buffer.from(m[1], 'base64'))) have.add(c);
const miss = {};
for (const f of docs) if (/\.(js|css|html)$/.test(f) && !PACKED.includes(f)) for (const c of read(path.join(DOCS, f))) if (c.codePointAt(0) > 0x2e7f && !have.has(c.codePointAt(0))) (miss[c] ??= new Set()).add(f);
if (have.size < 100) fail('字体', '读不出 fonts.css 里的字体');
if (Object.keys(miss).length) fail('字体', `这些字不在字体里，运行 python3 tools/build_fonts.py: ${Object.entries(miss).map(([c, f]) => c + '(' + [...f].join(' ') + ')').join('、')}`);

// 4 打包好的声音和 sfx/ 里的一致
const bank = {}; for (const m of read(path.join(DOCS, 'sfx.js')).matchAll(/^(\w+):(\[.*?\])/gm)) JSON.parse(m[2]).forEach((b, i) => bank[`${m[1]}_${i + 1}`] = b);
const takes = {}; for (const f of fs.readdirSync(path.join(ROOT, 'sfx')).filter(f => f.endsWith('.m4a')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) { const k = f.replace(/_\d+\.m4a$/, ''); (takes[k] ??= []).push(fs.readFileSync(path.join(ROOT, 'sfx', f)).toString('base64')); }
const flat = Object.fromEntries(Object.entries(takes).flatMap(([k, v]) => v.map((b, i) => [`${k}_${i + 1}`, b])));
for (const k of new Set([...Object.keys(bank), ...Object.keys(flat)])) if (bank[k] !== flat[k]) { fail('声音', `sfx.js 和 sfx/ 不一致（${k}），运行 python3 tools/build_sfx.py`); break; }

// 4b 按需载入的人物贴图（只有《收锋》有）：每个文件只登记自己的代号，而且能在 G.PACK 里查到位置
if (docs.includes('art')) {
  const pack = Object.keys(JSON.parse((read(path.join(DOCS, 'art.js')).match(/G\.PACK=(\{.*\});/) || [0, '{}'])[1])), files = fs.readdirSync(path.join(DOCS, 'art')).map(f => f.replace(/\.js$/, ''));
  for (const w of pack) if (!files.includes(w)) fail('贴图', `G.PACK 里有 ${w}，但是没有 docs/art/${w}.js`);
  for (const w of files) if (!read(path.join(DOCS, 'art', w + '.js')).includes(`G.ARTOF("${w}",{`)) fail('贴图', `docs/art/${w}.js 里登记的代号不是 ${w}`);
}

// 5 存档：键名不能改，也不能清掉别人的进度
const code = docs.filter(f => f.endsWith('.js') && !PACKED.includes(f)).map(f => read(path.join(DOCS, f))).join('\n');
if (!code.includes(`'${CFG.saveKey}'`)) fail('存档', `找不到存档键 ${CFG.saveKey}，改了它所有人的进度都会丢`);
if (/localStorage\.(clear|removeItem)/.test(code)) fail('存档', '代码里有清除存档的语句');

// 6 不该公开的东西
const LEAK = [[/\/(Users|home)\/[A-Za-z0-9._-]+\//, '本机路径'], [/(^|[^\w.])\/(root|mnt|tmp)\/[\w-]+/, '本机路径'], [/[A-Z]:\\Users\\/, '本机路径'],
  [/claude\.ai\/|cmsg_[A-Za-z0-9]{8}|session_[A-Za-z0-9]{12}/, '会话链接或编号'], [/\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16})\b/, '密钥'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY/, '密钥'], [/[\w.+-]+@(?!users\.noreply\.github\.com|noreply\.)[\w-]+\.(com|net|org|cn|io|me)\b/, '邮箱']];
const TEXT = /\.(js|mjs|json|css|html|md|txt|py|sh|ya?ml|svg)$|^(LICENSE|\.\w+)$/;
for (const f of all) {
  const n = path.basename(f); if (!TEXT.test(n) || PACKED.includes(n) || rel(f).startsWith(path.join('docs', 'art')) || f === __filename) continue;
  read(f).split('\n').forEach((l, i) => { for (const [re, w] of LEAK) if (re.test(l)) fail('隐私', `${rel(f)}:${i + 1} 像是${w}: ${l.match(re)[0].trim()}`); });
}

// 7 体积，和没有登记过的图片
const mb = f => fs.statSync(f).size / 1048576;
for (const f of all) if (mb(f) > 5) fail('体积', `${rel(f)} 有 ${mb(f).toFixed(1)} MB，单个文件不要超过 5 MB`);
const total = docsAll.reduce((a, f) => a + mb(path.join(DOCS, f)), 0);
if (total > CFG.maxDocsMB) fail('体积', `docs/ 共 ${total.toFixed(1)} MB，手机打开会慢，上限 ${CFG.maxDocsMB} MB`);
// 每个目录只收认识的几种文件，多出来的多半是误放
for (const f of all) {
  const r = rel(f).split(path.sep).join('/'), dir = r.includes('/') ? r.slice(0, r.indexOf('/')) : '', ok = CFG.allow[dir];
  if (ok && !ok.test(r)) fail('文件', `${r} 不该在 ${dir}/ 里。别人的图、声音和参考原图不能放进仓库`);
  if (!ok && dir !== '.github' && /\.(png|jpe?g|webp|gif|avif|bmp|psd|svg|mp3|m4a|wav|ogg|mp4|webm|ttf|otf|woff2?|zip)$/i.test(r)) fail('文件', `${r} 放错了地方`);
}

// 8 提交者的邮箱（只看最近 30 次，不是 git 目录就跳过）
try {
  const log = execFileSync('git', ['log', '-30', '--format=%h%x09%ae%x09%ce%x09%B%x00'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  for (const e of log.split('\0').map(x => x.trim()).filter(Boolean)) {
    const [h, a, c, ...m] = e.split('\t');
    for (const x of [a, c]) if (!/noreply/.test(x)) console.log(`提醒：提交 ${h} 用了真实邮箱，公开以后谁都看得到`);
    for (const [re, w] of LEAK) if (re.test(m.join('\t').replace(/noreply@\S+/g, ''))) console.log(`提醒：提交 ${h} 的说明里像是有${w}`);
  }
} catch { }

console.log(bad.length ? bad.join('\n') + `\n\n${bad.length} 处要改` : `检查通过：${all.length} 个文件，docs/ ${total.toFixed(1)} MB，字体收了 ${have.size} 个字`);
process.exitCode = bad.length ? 1 : 0;
