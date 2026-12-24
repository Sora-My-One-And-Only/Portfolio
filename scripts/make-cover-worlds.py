"""里版の表紙の、世界のかけらに入れる絵を作る（src/assets/worlds/）。

絵は、各ゲームの公式ページに載っている場面の画像。どこから取ったかは cover-worlds.json に書く
（Steam のストア、League of Legends だけは Riot の Universe）。人物の大写し・画面の表示・題名の入った絵は使わない。
使い方: python scripts/make-cover-worlds.py [名前 ...]（Pillow と numpy が要る。名前がなければ全部）
切り取り（crop）は、左・上・右・下を 0〜1 で書く。書かなければ、隅の小さな断り書きが入らないよう、少しだけ内側を使う。
dark は、もとから黒い所の多い絵の印。上下の黒い帯として落とさない。
"""
import io
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'src/assets/worlds'
SIZE = (960, 540)
INSET = (0.03, 0.02, 0.97, 0.94)
# 明るさの真ん中を、ここへ寄せる。暗い絵と明るい絵が並んでも、宇宙の中でそろって見えるようにする。
MIDDLE = 0.36


def without_bars(picture):
    """上下の黒い帯（と、その中の断り書き）を落とす"""
    lit = np.asarray(picture.convert('L')).mean(axis=1) > 7
    edges = np.flatnonzero(np.diff(np.concatenate(([0], lit, [0]))))
    spans = edges.reshape(-1, 2)
    top, bottom = max(spans, key=lambda s: s[1] - s[0])
    return picture.crop((0, top, picture.width, bottom))


def framed(picture, box):
    """box の中を、16:9 で切り取る"""
    w, h = picture.size
    x0, y0, x1, y1 = box[0] * w, box[1] * h, box[2] * w, box[3] * h
    wide = min(x1 - x0, (y1 - y0) * 16 / 9)
    tall = wide * 9 / 16
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return picture.resize(SIZE, Image.LANCZOS, box=(cx - wide / 2, cy - tall / 2, cx + wide / 2, cy + tall / 2))


def graded(picture):
    """明るさをそろえ、少しだけ締めて、縁を宇宙の青へ沈める"""
    a = np.asarray(picture, dtype=np.float64) / 255
    light = a @ (0.2126, 0.7152, 0.0722)
    a = a ** np.clip(np.log(MIDDLE) / np.log(np.clip(light.mean(), 0.02, 0.9)), 0.62, 1.25)
    a = a + 0.12 * (a * a * (3 - 2 * a) - a)
    light = (a @ (0.2126, 0.7152, 0.0722))[..., None]
    a = light + (a - light) * 1.06
    y, x = np.mgrid[-1:1:SIZE[1] * 1j, -1:1:SIZE[0] * 1j]
    edge = np.clip((np.hypot(x * 0.8, y * 0.85) - 0.55) / 0.6, 0, 1)[..., None] ** 2
    a = a * (1 - 0.32 * edge) + np.array((0.02, 0.035, 0.08)) * edge * 0.5
    return Image.fromarray((np.clip(a, 0, 1) * 255).round().astype('uint8'))


def make(item):
    name, how = item
    ask = urllib.request.Request(how['from'], headers={'User-Agent': 'Mozilla/5.0'})
    picture = Image.open(io.BytesIO(urllib.request.urlopen(ask, timeout=30).read())).convert('RGB')
    path = OUT / f'{name}.webp'
    graded(framed(picture if how.get('dark') else without_bars(picture), how.get('crop', INSET))).save(path, quality=80, method=6)
    return name, path.stat().st_size // 1024


table = json.loads((HERE / 'cover-worlds.json').read_text(encoding='utf8'))
wanted = sys.argv[1:] or list(table)
OUT.mkdir(parents=True, exist_ok=True)
with ThreadPoolExecutor(8) as pool:
    made = list(pool.map(make, ((name, table[name]) for name in wanted)))
print(*(f'{name} {size}KB' for name, size in made), f'= {sum(size for _, size in made)}KB')
