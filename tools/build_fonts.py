#!/usr/bin/env python3
"""重做 docs/fonts.css：扫一遍 docs/ 里用到的字，从原字体里只取这些字。改了任何文字都要运行一次。
    pip install -r tools/requirements.txt
    python3 tools/build_fonts.py
第一次会从 google/fonts 下载原字体（约 32 MB）到 .cache/fonts，按固定的提交和 sha256 核对。"""
import base64, glob, hashlib, os, subprocess, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = ROOT + '/.cache/fonts/'
BASE = 'https://raw.githubusercontent.com/google/fonts/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl/'
SRC = {
    'brush.ttf': ('mashanzheng/MaShanZheng-Regular.ttf', '6d2546bb189c732a8ca29af9e22457b152387d158aa459e4ac2ce1e51788b7fb'),
    'serif.ttf': ('notoserifsc/NotoSerifSC%5Bwght%5D.ttf', '050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9'),
}
# 题字用马善政，正文用思源宋体 600
FACES = (('SFT', 'brush.ttf', set()), ('SFB', 'serif-600.ttf', set()))


def run(*a):
    # 时间戳固定，同样的字做出来的文件就一样
    subprocess.run([sys.executable, '-m', *a], check=True, stdout=subprocess.DEVNULL, env={**os.environ, 'SOURCE_DATE_EPOCH': '1766700000'})


def fetch():
    os.makedirs(CACHE, exist_ok=True)
    for name, (path, want) in SRC.items():
        f = CACHE + name
        if not os.path.exists(f):
            print('下载', path)
            urllib.request.urlretrieve(BASE + path, f + '.part')
            os.replace(f + '.part', f)
        if hashlib.sha256(open(f, 'rb').read()).hexdigest() != want:
            raise SystemExit(f'{f} 和记录的 sha256 对不上，删掉它再试')
    if not os.path.exists(CACHE + 'serif-600.ttf'):
        run('fontTools.varLib.instancer', CACHE + 'serif.ttf', 'wght=600', '-o', CACHE + 'serif-600.ttf')


def used():
    t = set(map(chr, range(32, 127))) | set('　，。、：；！？“”‘’（）《》…—·')
    for f in glob.glob(ROOT + '/docs/*'):
        if f.endswith(('.js', '.html', '.css')) and os.path.basename(f) not in ('three.js', 'sfx.js', 'art.js', 'fonts.css'):
            t |= set(open(f, encoding='utf-8').read())
    return {c for c in t if ord(c) >= 32}


fetch()
chars, css = used(), ''
for name, src, skip in FACES:
    open(CACHE + 'chars.txt', 'w', encoding='utf-8').write(''.join(sorted(chars - skip)))
    woff = CACHE + name + '.woff2'
    # 名称表里的版权和许可两项要留着，这是 OFL 的要求
    run('fontTools.subset', CACHE + src, '--text-file=' + CACHE + 'chars.txt', '--flavor=woff2', '--output-file=' + woff,
        '--layout-features=*', '--name-IDs=*', '--no-recalc-timestamp')
    b = open(woff, 'rb').read()
    css += "@font-face{font-family:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (name, base64.b64encode(b).decode())
    print(name, len(b) // 1024, 'KB')
open(ROOT + '/docs/fonts.css', 'w').write(css)
