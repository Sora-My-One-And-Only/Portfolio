"""
オデッセイの世界の絵を、60 年代の旅の手引きのような、特色 4 版の刷り物にする。
Blender で撮った光の量（mario_city.py の .npz）を、赤・青・黄・紺のインクの濃さに分け、濃さを数段にそろえ、版を少しずつずらして、紙の色に重ねる。粒や網点は付けない。
同じ式を、ページの中の「刷られた姿」にも使う（lib/stage/mario/ink.ts の INKS と PRINT。片方だけ変えない）。

使い方: python scripts/make-mario-prints.py <.npz のある所> <書き出す所> [名前 …]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

PAPER = np.array([255, 247, 232]) / 255
INKS = np.array([[226, 58, 38], [0, 139, 176], [255, 196, 46], [30, 32, 66]]) / 255     # 赤・青・黄・紺
STEPS = 5
# 版のずれ（画素。幅 1800 の絵で）
DRIFT = [(1.5, -1.0), (0, 0), (-1.2, 1.3), (0.6, 0.6)]
# 絵ごとの、明るさ
BRIGHT = {'avenue': 0.92, 'evening': 1.45, 'hotel': 0.62, 'hats': 0.66, 'post': 0.62}
# 夜の 1 枚だけは、青の代わりに、すみれ色のインクで刷る（赤と青緑を重ねても、夕やけの空の紫が出ないため）
NIGHT = {'evening': (1, np.array([74, 62, 158]) / 255)}


def develop(light, bright):
    """光の量を、画面の明るさ（0〜1）にする。彩度は、刷り物らしく少し上げる"""
    x = np.maximum(light * bright, 0)
    c = np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1) ** (1 / 2.2)
    grey = c @ np.array([0.3, 0.59, 0.11])
    return np.clip(grey[..., None] + (c - grey[..., None]) * 1.18, 0, 1)


def separate(c, inks):
    """色を、4 つのインクの濃さに分ける。紺は、いちばん暗い所だけに入れる"""
    key = np.clip((0.40 - c.max(-1)) / 0.30, 0, 1)
    dense = -np.log(np.clip(c / PAPER, 0.035, 1)) - key[..., None] * -np.log(inks[3]) * 0.8
    m = -np.log(np.clip(inks[:3], 0.012, 1)).T                         # 行は色、列はインク
    k = np.clip(dense @ np.linalg.inv(m).T, 0, 1)
    pull = 1 / np.linalg.norm(m, 2) ** 2
    for _ in range(40):
        k = np.clip(k - (k @ m.T - dense) @ m * pull, 0, 1)
    return np.dstack([k, key])


def steps(k, n=STEPS):
    """濃さを段にそろえる。段の境は、細くぼかす"""
    x = k * n
    f = np.clip((x - np.floor(x) - 0.36) / 0.28, 0, 1)
    return (np.floor(x) + f * f * (3 - 2 * f)) / n


def slide(a, dx, dy):
    """小数の画素だけ、版をずらす"""
    ix, iy = int(np.floor(dx)), int(np.floor(dy))
    fx, fy = dx - ix, dy - iy
    r = lambda i, j: np.roll(a, (j, i), (0, 1))
    return (r(ix, iy) * (1 - fx) + r(ix + 1, iy) * fx) * (1 - fy) + (r(ix, iy + 1) * (1 - fx) + r(ix + 1, iy + 1) * fx) * fy


def press(k, wide, inks):
    out = np.ones((*k.shape[:2], 3)) * PAPER
    for i, ink in enumerate(inks):
        out *= np.exp(np.log(np.clip(ink, 0.012, 1)) * slide(k[..., i], *(d * wide / 1800 for d in DRIFT[i]))[..., None])
    return out


if __name__ == '__main__':
    raw, out, *names = sys.argv[1:]
    for path in sorted(Path(raw).glob('*.npz')):
        if names and path.stem not in names:
            continue
        light = np.load(path)['colour'].astype(np.float32)[..., :3]
        inks = INKS.copy()
        if path.stem in NIGHT:
            inks[NIGHT[path.stem][0]] = NIGHT[path.stem][1]
        picture = press(steps(separate(develop(light, BRIGHT.get(path.stem, 1.0)), inks)), light.shape[1], inks)
        to = Path(out) / f'{path.stem}.webp'
        Image.fromarray((np.clip(picture, 0, 1) * 255 + 0.5).astype(np.uint8)).save(to, quality=78, method=6)
        print(to.name, light.shape[1::-1], to.stat().st_size // 1000, 'kB')
