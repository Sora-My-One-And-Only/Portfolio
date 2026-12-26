"""
Blender で撮った切り抜き（<名前>.png と、足もとの場所・1 m の画素数を書いた <名前>.txt）を、1 枚の webp と、並びの json にまとめる。
使うのは src/lib/scene/sprites.ts。地面に落ちる、やわらかい影（shade）も、ここで足す。
使い方: python -X utf8 scripts/pack-sprites.py 切り抜きのフォルダ 書き出し先（拡張子なし） [画質] [名前=横の画素数 …]
  例: python -X utf8 scripts/pack-sprites.py 元のフォルダ src/assets/textures/rift/eggs 86 bush=900
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

# となりの絵が、縮めたときににじまないための、すき間
GAP = 12


def shade(wide=128, tall=48):
    """地面の影。楕円の真ん中ほど濃い"""
    x, y = np.meshgrid(np.linspace(-1, 1, wide), np.linspace(-1, 1, tall))
    a = np.clip(1 - np.hypot(x, y), 0, 1)
    a = a * a * (3 - 2 * a)
    image = np.zeros((tall, wide, 4), np.uint8)
    image[..., 3] = (a * 255).round()
    # 幅 1 m の影になる
    return Image.fromarray(image), (wide / 2, tall / 2, wide)


def premultiplied(image, size):
    """縁に、透けた所の色がにじまないよう、濃さを掛けてから縮める"""
    a = np.asarray(image, np.float32) / 255
    a[..., :3] *= a[..., 3:]
    layers = [np.asarray(Image.fromarray(a[..., k]).resize(size, Image.LANCZOS)) for k in range(4)]
    out = np.clip(np.stack(layers, -1), 0, 1)
    out[..., :3] = np.where(out[..., 3:] > 1e-3, out[..., :3] / np.maximum(out[..., 3:], 1e-3), 0)
    return Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8))


def main():
    folder, out, *more = sys.argv[1:]
    quality = int(more.pop(0)) if more and '=' not in more[0] else 86
    widths = {name: int(value) for name, value in (one.split('=') for one in more)}
    cuts = {'shade': shade()}
    for note in sorted(Path(folder).glob('*.txt')):
        if not note.with_suffix('.png').exists():
            continue
        image = Image.open(note.with_suffix('.png')).convert('RGBA')
        x, y, metre = map(float, note.read_text().split())
        if note.stem in widths:
            k = widths[note.stem] / image.width
            image, x, y, metre = premultiplied(image, (widths[note.stem], round(image.height * k))), x * k, y * k, metre * k
        # ごく薄い所は切り落とす
        box = image.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox()
        cuts[note.stem] = (image.crop(box), (x - box[0], y - box[1], metre))
    # 高い順に、段に並べる
    order = sorted(cuts, key=lambda name: -cuts[name][0].height)
    wide = max(2 ** 9, int(math.sqrt(sum((c.width + GAP) * (c.height + GAP) for c, _ in cuts.values())) * 1.12), max(c.width for c, _ in cuts.values()) + GAP)
    # 段の右に残ったすき間へ、入る絵を先に入れる
    places, rows = {}, []
    for name in order:
        w, h = cuts[name][0].width + GAP, cuts[name][0].height + GAP
        row = next((r for r in rows if r['x'] + w <= wide and h <= r['h']), None)
        if row is None:
            row = {'x': 0, 'y': sum(r['h'] for r in rows), 'h': h}
            rows.append(row)
        places[name] = (row['x'] + GAP // 2, row['y'] + GAP // 2)
        row['x'] += w
    wide, tall = max(r['x'] for r in rows), sum(r['h'] for r in rows)
    sheet, cells = Image.new('RGBA', (wide, tall)), {}
    for name, at in places.items():
        image, (x, y, metre) = cuts[name]
        sheet.paste(image, at)
        cells[name] = [*at, *image.size, round(x, 1), round(y, 1), round(metre, 2)]
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out.with_suffix('.webp'), quality=quality, method=6, exact=False)
    out.with_suffix('.json').write_text('{\n  "size": ' + json.dumps([wide, tall]) + ',\n  "cells": {\n' + ',\n'.join(f'    {json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(cells.items())) + '\n  }\n}\n', encoding='utf-8')
    print(out.name, wide, 'x', tall, out.with_suffix('.webp').stat().st_size // 1024, 'KB', ' '.join(sorted(cells)))


main()
