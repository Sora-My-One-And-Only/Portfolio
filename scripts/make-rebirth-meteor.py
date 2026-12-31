"""
scripts/scenes/rebirth_meteor.py が、明かりごとに分けて撮った隕石と、まわりに浮く岩を、サイトで使う 4 枚の webp にまとめる。
  meteor.webp・stones.webp              ふだんの明かりの色と、濃さ
  meteor-light.webp・stones-light.webp  赤に岩の割れ目の熱、緑に下からの光、青にうしろの炎の照り返し
使うのは src/lib/scene/rebirth-meteor.ts。
使い方: python -X utf8 scripts/make-rebirth-meteor.py 撮った絵の置き場所
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).parents[1] / 'src/assets/textures/rebirth'
# 名前・サイトに置く横の画素数
KINDS = (('body', 'meteor', 1792), ('stones', 'stones', 1280))


def layer(folder, kind, name):
    return np.asarray(Image.open(folder / f'{kind}-{name}.png').convert('RGBA'), np.float32) / 255


def bleed(rgb, a, turns=24):
    """切り抜きの外へ、縁の色を広げる。圧縮で、縁に黒がにじまない"""
    colour, weight = rgb * a, a.copy()
    for _ in range(turns):
        near = [np.roll(np.roll(np.concatenate([colour, weight], -1), y, 0), x, 1) for y in (-1, 0, 1) for x in (-1, 0, 1)]
        total = np.mean(near, 0)
        empty = weight[..., :1] < 1e-3
        colour, weight = np.where(empty, total[..., :3], colour), np.where(empty, total[..., 3:], weight)
    return np.where(weight > 1e-6, colour / np.maximum(weight, 1e-6), 0)


def save(pixels, name, wide, quality):
    image = Image.fromarray((np.clip(pixels, 0, 1) * 255).round().astype(np.uint8))
    if image.width != wide:
        image = image.resize((wide, round(image.height * wide / image.width)), Image.LANCZOS)
    path = OUT / f'{name}.webp'
    image.save(path, quality=quality, method=6, alpha_quality=90)
    print(path.name, image.size, path.stat().st_size // 1024, 'KB')


def main():
    folder = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    for kind, name, wide in KINDS:
        colour = layer(folder, kind, 'colour')
        a = colour[..., 3:]
        save(np.concatenate([bleed(colour[..., :3], a), a], -1), name, wide, 84)
        light = np.concatenate([layer(folder, kind, one)[..., :1] * a for one in ('heat', 'below', 'rim')], -1)
        save(light, f'{name}-light', wide, 80)


main()
