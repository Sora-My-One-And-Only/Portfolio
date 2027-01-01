"""
The Last of Us の世界の、雨ざらしの塗りとコンクリート：GPT が描いた、何層も重ねた材質（色・高さ・粗さ）を、くり返しの絵にして、src/assets/surfaces/ へ置く。
street_paint は、はげて錆びた塗り（塗りは灰色。さびの所を除いて、着せる側で染める。src/lib/stage/clad.ts の coat）、
street_cement は、雨の筋と気泡の穴のあるコンクリート、broken_cement は、その割れ口（砂利）。
同じ絵を、Blender で車とバスに着せて焼くとき（scripts/scenes/rusting.py）のために、<SCENE_ASSETS>/textures/ にも書き出す。street_rust は、そちらだけで使う、さびの板。

使い方: python scripts/make-last-surfaces.py <標志の second フォルダ>
"""
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from tiling import bytes_of, calm, facing, leaning, linear, painted, read, resized, shown

OUT = Path(__file__).resolve().parent.parent / 'src/assets/surfaces'
FROM = Path(sys.argv[1]) / 'paint/gpt'
SEEN = Path(os.environ.get('SCENE_ASSETS', 'D:/Blender-Studies/Portfolio-assets')) / 'textures'
# 名前: 元の名前, 絵ごとの 一辺の画素と画質
SETS = {
    'street_paint': ('s3-street-paint', dict(diff=(1024, 82), nor=(1024, 74), rough=(512, 66))),
    'street_cement': ('s3-street-cement', dict(diff=(1024, 76), nor=(1024, 70), rough=(512, 62))),
    'broken_cement': ('concrete-broken', dict(diff=(512, 76), nor=(512, 72), rough=(256, 62))),
}


for name, (of, sizes) in SETS.items():
    home = FROM / of
    print(name, end=' ')
    for kind, (size, quality) in sizes.items():
        if kind == 'diff':
            a = linear(calm(resized(read(home, 'base')[..., :3], size), 0.05).clip(0, 1))
            if name != 'street_paint':
                # 明るさの平均をそろえ、建物の質感と同じように、着せる側で色を掛ける
                a *= 0.46 / (a @ np.array([.2126, .7152, .0722])).mean()
            im = bytes_of(shown(a))
        elif kind == 'nor':
            im = facing(Image.open(home / 's-normal.png').convert('RGB').resize((size, size), Image.LANCZOS)) if (home / 's-normal.png').exists() else bytes_of(leaning(resized(read(home, 'height'), size), 0.085) * .5 + .5)
        else:
            im = bytes_of(resized(read(home, 'rough'), size))
        to = OUT / f'{name}-{kind}.webp'
        im.save(to, quality=quality, method=6)
        print(kind, to.stat().st_size // 1024, 'kB', end=' ')
        (SEEN / name).mkdir(parents=True, exist_ok=True)
        im.save(SEEN / name / f'{kind}.png')
    print()

# ---- 焼くときだけに使う絵：高さと、塗りの残っている所 ----
for name, of in (('street_paint', 's3-street-paint'), ('street_rust', 's3-rust')):
    (SEEN / name).mkdir(parents=True, exist_ok=True)
    seen = calm(read(FROM / of, 'base')[..., :3], 0.05).clip(0, 1)
    bytes_of(seen).save(SEEN / name / 'diff.png')
    bytes_of(read(FROM / of, 'height')).save(SEEN / name / 'disp.png')
    if name == 'street_paint':
        bytes_of(read(FROM / of, 'rough')).save(SEEN / name / 'rough.png')
        bytes_of(painted(seen)).save(SEEN / name / 'paint.png')
