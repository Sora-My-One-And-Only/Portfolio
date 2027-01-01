"""
ELDEN RING の世界の、石・樹皮・こけ・毛織の肌の材料を作る。GPT が描いた材質を、少しなめらかにして、高さの明暗をそろえ、Blender が読む所へ置く。
使うのは scripts/scenes/ring_skin.py。

使い方: SCENE_ASSETS=<素材の置き場所> python scripts/make-ring-surfaces.py <描いた材質の入ったフォルダ>
"""
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

FROM = Path(sys.argv[1]) / 'paint/gpt'
OUT = Path(os.environ.get('SCENE_ASSETS', 'D:/Blender-Studies/Portfolio-assets')) / 'textures'
# 色も使うのは石だけ。ほかは、高さだけを使い、色は塗りのほうで決める
SETS = {'bark': 'bark-oak', 'moss': 'moss-cushion', 'felt': 'felt-red', 'stone': 's3-castle'}


def soften(a, r):
    """細かいざらつきを取る。端は、反対の端へ続ける。a は（縦, 横, 絵の数）"""
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None, None], np.fft.rfftfreq(a.shape[1])[None, :, None]
    return np.fft.irfft2(np.fft.rfft2(a, axes=(0, 1)) * np.exp(-2 * (np.pi * r) ** 2 * (fx * fx + fy * fy)), a.shape[:2], axes=(0, 1))


def calm(a, little):
    """小さな起伏だけを、ならす。くぼみや割れ口のふちは、くっきり残す。little は、ならす起伏の大きさ"""
    low = soften(a, 3.2)
    d = a - low
    k = np.clip(np.abs(d).max(-1, keepdims=True) / little, 0, 1)
    return soften(low + d * k * k * (3 - 2 * k), 0.8)


def read(path):
    a = np.asarray(Image.open(path)).astype(np.float64)
    return (a if a.ndim == 3 else a[..., None]) / (65535 if a.max() > 255 else 255)


def store(path, a, deep=False):
    top, kind = (65535, np.uint16) if deep else (255, np.uint8)
    Image.fromarray((np.clip(a.squeeze(), 0, 1) * top + 0.5).astype(kind)).save(path)


for name, of in SETS.items():
    home, room = FROM / of, OUT / f'ring_{name}'
    room.mkdir(parents=True, exist_ok=True)
    # どれも、端と端がつながるように整えてある（t- の data は、赤が高さ）
    full = (home / 's-height.png').exists()
    high = calm(read(home / 's-height.png'), 0.07) if full else soften(read(home / 't-data.png')[..., :1], 0.9)
    lo, hi = np.percentile(high, (0.5, 99.8))
    store(room / 'disp.png', (high - lo) / (hi - lo), True)
    if full:
        # 平均が、ちょうど中くらいの灰色になるようにする。塗りの色に掛けると、しみ・地衣・新しい割れ口だけが重なる
        tone = calm(read(home / 's-base.png')[..., :3], 0.16).clip(0.001) ** (2.2 * 1.3)
        tone /= tone.mean((0, 1))
        # くぼみの中は、暗く描いてある。影は凹凸のほうで付くので、色は浅くする（二重に暗くなると、遠目には、ぶち模様に見える）
        level = tone.mean(-1, keepdims=True)
        tone *= np.where(level < 0.80, 0.80 - (0.80 - level) * 0.35, level) / level
        store(room / 'diff.png', (tone / tone.mean((0, 1)) * 0.5) ** (1 / 2.2))
        store(room / 'rough.png', calm(read(home / 's-rough.png')[..., :1], 0.16))
    print(room.name, *sorted(one.name for one in room.iterdir()))
