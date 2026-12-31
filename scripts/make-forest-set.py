"""
島の雲を 1 枚にまとめる（clouds.webp）。R = 左からの日・G = 右からの日・B = 空の照り返し・A = 形。色は、ページの中で、時刻に合わせて付ける。

使い方: blender -b --factory-startup -P scripts/scenes/forest_sky.py -- <途中の所> cloud0 cloud1 cloud2 cloud3 cloud4
        python scripts/make-forest-set.py <途中の所> [--out src/assets/worlds/forest]
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

# 雲ごとの、まとめた絵の中の四角（左・上・幅・高さ）。src/lib/stage/forest/sky.ts の CLOUDS と、必ずそろえる
PLACES = [(0, 0, 640, 336), (640, 0, 512, 256), (0, 336, 704, 160), (1152, 0, 256, 128), (704, 256, 640, 304)]
SIZE = (1408, 560)


def one(home, i, w, h):
    passes = [np.load(home / f'cloud{i}-{light}.npz')['colour'].astype(np.float64) for light in ('left', 'right', 'dome')]
    a = passes[2][..., 3]
    colour = np.stack([p[..., 0] / np.maximum(a, 0.02) for p in passes], -1)
    ys, xs = np.nonzero(a > 0.02)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    colour, a = np.clip(colour[y0:y1, x0:x1], 0, 1) ** (1 / 2.2), np.clip(a[y0:y1, x0:x1], 0, 1)
    pad = 6
    k = min((w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0))
    size = (round((x1 - x0) * k), round((y1 - y0) * k))
    # 色は、形の外まで、いちばん近い色で広げておく（縁が黒ずまないように）
    rgb = Image.fromarray((colour * 255).astype(np.uint8))
    mask = Image.fromarray((a * 255).astype(np.uint8))
    wide = Image.new('RGB', rgb.size, (150, 150, 170))
    for blur in (40, 16, 6, 2):
        soft, know = Image.composite(rgb, Image.new('RGB', rgb.size), mask).filter(ImageFilter.GaussianBlur(blur)), mask.filter(ImageFilter.GaussianBlur(blur))
        s, m = np.asarray(soft, float), np.asarray(know, float)[..., None] / 255
        wide = Image.fromarray(np.where(m > 0.02, np.clip(s / np.maximum(m, 0.02), 0, 255), np.asarray(wide, float)).astype(np.uint8))
    solid = Image.composite(rgb, wide, mask.point(lambda v: 255 if v > 250 else 0))
    out = Image.new('RGBA', (w, h), (150, 150, 170, 0))
    art = solid.resize(size, Image.LANCZOS)
    art.putalpha(mask.filter(ImageFilter.GaussianBlur(1.2)).resize(size, Image.LANCZOS))
    out.paste(art, ((w - size[0]) // 2, h - pad - size[1]))
    print(f'cloud{i}', size)
    return out


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('home')
    p.add_argument('--out', default='src/assets/worlds/forest')
    o = p.parse_args()
    sheet = Image.new('RGBA', SIZE, (150, 150, 170, 0))
    for i, (x, y, w, h) in enumerate(PLACES):
        sheet.paste(one(Path(o.home), i, w, h), (x, y))
    sheet.save(Path(o.out) / 'clouds.webp', quality=86, method=6, alpha_quality=92, exact=True)
