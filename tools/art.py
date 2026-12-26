#!/usr/bin/env python3
"""人物贴图的拆包和打包。游戏只读 docs/art/<代号>.js，里面是几张 WebP。

python3 tools/art.py unpack tao   拆到 tmp/art/tao/，可以直接用画图软件改
python3 tools/art.py pack tao     改完装回去。只有动过的图会变
python3 tools/art.py unpack       不写代号就是全部；公用花纹（docs/art.js）的代号是 patterns

face 是四个表情（左上平静，右上闭眼，左下发力，右下受击），tex 是衣服和头发的颜色，
nrm 是法线，shd 是阴影。每一块在图上的位置写在 docs/art.js 的 G.PACK 里，改图时不要挪动。
"""
import base64, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS, TMP = ROOT + '/docs/', os.path.join(ROOT, 'tmp', 'art', '')
IMG = re.compile(r'"([\w-]+)":"data:image/webp;base64,([^"]*)"')


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ('pack', 'unpack'):
        sys.exit(__doc__)
    every = ['patterns'] + sorted(f[:-3] for f in os.listdir(DOCS + 'art') if f.endswith('.js'))
    for who in sys.argv[2:] or every:
        if who not in every:
            sys.exit(f'没有 {who}，可以写的有: ' + ' '.join(every))
        js = DOCS + ('art.js' if who == 'patterns' else f'art/{who}.js')
        folder = TMP + who + '/'
        text = open(js, encoding='utf-8').read()
        if sys.argv[1] == 'unpack':
            os.makedirs(folder, exist_ok=True)
            for name, data in IMG.findall(text):
                open(folder + name + '.webp', 'wb').write(base64.b64decode(data))
                print('tmp/art/' + who + '/' + name + '.webp')
            continue

        def swap(m):
            f = folder + m[1] + '.webp'
            if not os.path.exists(f):
                return m[0]
            raw = open(f, 'rb').read()
            if raw[:4] != b'RIFF' or raw[8:12] != b'WEBP':
                sys.exit(f + ' 不是 WebP')
            return f'"{m[1]}":"data:image/webp;base64,{base64.b64encode(raw).decode()}"'

        new = IMG.sub(swap, text)
        print(who, '没有变化' if new == text else '已更新')
        if new != text:
            open(js, 'w', encoding='utf-8').write(new)


main()
