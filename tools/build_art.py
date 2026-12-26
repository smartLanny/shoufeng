#!/usr/bin/env python3
"""把 art/ 里的脸部贴图和布料花纹打包进 docs/art.js。改了图以后运行: python3 tools/build_art.py   （需要 pip install pillow）"""
import base64, io, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = ROOT + '/art/'
out = {}


def put(name, im, q=88):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, alpha_quality=90, method=6)
    out[name] = base64.b64encode(b.getvalue()).decode()
    print(name, im.size, len(b.getvalue()))


# 一个角色一张：左上平静，右上闭眼，左下发力，右下受击
S = 768
for who in ('li', 'tao', 'gen'):
    sheet = Image.new('RGBA', (S * 2, S * 2))
    for k, e in enumerate(('calm', 'closed', 'fierce', 'hurt')):
        im = Image.open(f'{ART}{who}/face-{e}.png').convert('RGBA').resize((S, S), Image.LANCZOS)
        sheet.paste(im, ((k & 1) * S, (k >> 1) * S))
    put('face-' + who, sheet, 90)

# 花纹和它的法线贴图（文件名加 -normal，打包后加 -n）
CELL = {'hem': (512, 256), 'apron': (256, 256), 'groove': (256, 512), 'robe': (1024, 512), 'burst': (256, 256),
        'gothic': (1024, 256), 'panA': (512, 256), 'panB': (512, 256)}
for n, size in CELL.items():
    for suffix, key, mode, q, k in (('', '', 'RGBA', 88, 1), ('-normal', '-n', 'RGB', 90, 2)):
        f = f'{ART}patterns/{n}{suffix}.png'
        if not os.path.exists(f):
            continue
        im = Image.open(f).convert(mode)
        if n == 'gothic':  # 只用下半张
            im = im.crop((0, im.height // 2, im.width, im.height))
        put(n + key, im.resize((size[0] // k, size[1] // k), Image.LANCZOS), q)

with open(ROOT + '/docs/art.js', 'w') as f:
    f.write('// drawn art packed by build_art.py\nG.ART={' + ',\n'.join(f'"{k}":"data:image/webp;base64,{v}"' for k, v in out.items()) + '};\n')
