"""
It Takes Two の世界の、ページの部品の絵をまとめる：Blender で撮った切り抜き（scripts/scenes/pair_things.py）を、src/assets/textures/pair/ の webp にする。
使うのは src/styles/world-pair-sections.css。連絡先のボタン・作品の並びのボタン・額ぶちと縫い目・絵本・キルトのふくらみ・織りネーム。
使い方: python -X utf8 scripts/make-pair-art.py 切り抜きのフォルダ
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'src/assets/textures/pair'
# 名前：画質。広くてなめらかな紙は、低めでも、段が見えない
QUALITY = {'button-red': 88, 'button-blue': 88, 'frame': 84, 'stitch': 90, 'book': 84, 'pad': 80, 'label': 86, 'puff': 80}
SMALL = [f'small-{k}' for k in range(5)]


def clean(image):
    """透けた所の色は、保存しても見えないので、黒にそろえて軽くする"""
    a = np.asarray(image.convert('RGBA')).copy()
    a[a[..., 3] == 0] = 0
    return Image.fromarray(a)


def main():
    folder = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    made = {name: Image.open(folder / f'{name}.png') for name in QUALITY}
    # 並びの小さなボタンは、横一列の 1 枚にする
    small = [Image.open(folder / f'{name}.png').convert('RGBA') for name in SMALL]
    row = Image.new('RGBA', (sum(one.width for one in small), small[0].height))
    for k, one in enumerate(small):
        row.paste(one, (k * one.width, 0))
    made['buttons'] = row
    for name, image in made.items():
        # ふくらみの影は、濃さだけの絵なので、そこを軽くする
        file = OUT / f'{name}.webp'
        clean(image).save(file, quality=QUALITY.get(name, 90), method=6, alpha_quality=70 if name == 'puff' else 100)
        print(f'{name:12} {image.width} x {image.height}  {file.stat().st_size / 1024:.0f} KB')


if __name__ == '__main__':
    main()
