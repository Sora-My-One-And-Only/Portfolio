"""
Portal 2 の世界の、麦畑の地面：GPT が描いた、何層も重ねた材質（日に乾いた土・崩れた土くれ・落ちた麦わらと穂）を、くり返しの絵にして、src/assets/surfaces/ へ置く。
色・面の向き・粗さの 3 枚。着せるのは src/lib/stage/ground.ts の surface（面の向きは、もとの組で、高さの絵から出してある）。

使い方: python scripts/make-portal-surfaces.py <標志の second フォルダ>
"""
import sys
from pathlib import Path

from PIL import Image

from tiling import facing

OUT = Path(__file__).resolve().parent.parent / 'src/assets/surfaces'
FROM = Path(sys.argv[1]) / 'paint/gpt'
# 名前: 元の名前, 絵ごとの（元の絵, 一辺の画素, 画質）。踏み分けた所（6 m 先）で、画面の 1 画素に、絵の 2 画素が入るくらい
SETS = {'field_straw': ('s3-field-straw', dict(diff=('base', 768, 72), nor=('normal', 640, 64), rough=('rough', 256, 60)))}

for name, (of, kinds) in SETS.items():
    print(name, end=' ')
    for kind, (source, size, quality) in kinds.items():
        im = Image.open(FROM / of / f's-{source}.png').convert('L' if kind == 'rough' else 'RGB').resize((size, size), Image.LANCZOS)
        to = OUT / f'{name}-{kind}.webp'
        (facing(im) if kind == 'nor' else im).save(to, quality=quality, method=6)
        print(kind, to.stat().st_size // 1024, 'kB', end=' ')
    print()
