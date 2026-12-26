#!/usr/bin/env python3
"""把 sfx/<名字>_<编号>.m4a 打包进 docs/sfx.js。换声音就替换文件，加变体就加编号，然后运行: python3 tools/build_sfx.py
名字的先后照现在的 sfx.js（先响的排前面，边解码边能用），新名字接在最后。"""
import base64, glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = ROOT + '/docs/sfx.js'
bank = {}
for f in glob.glob(ROOT + '/sfx/*.m4a'):
    m = re.fullmatch(r'([a-z_]+)_(\d+)', os.path.basename(f)[:-4])
    if not m:
        raise SystemExit('文件名要写成 名字_编号.m4a: ' + f)
    bank.setdefault(m[1], []).append((int(m[2]), base64.b64encode(open(f, 'rb').read()).decode()))
old = re.findall(r'^(\w+):\[', open(OUT).read(), re.M) if os.path.exists(OUT) else []
order = [k for k in old if k in bank] + sorted(set(bank) - set(old))
with open(OUT, 'w') as f:
    f.write('// recorded sounds, packed by build_sfx.py\nG.SFXB={\n'
            + ',\n'.join(f'{k}:{json.dumps([b for _, b in sorted(bank[k])])}' for k in order) + '};\nG.audio.bank();\n')
print(len(order), '类', sum(map(len, bank.values())), '条', os.path.getsize(OUT) // 1024, 'KB')
