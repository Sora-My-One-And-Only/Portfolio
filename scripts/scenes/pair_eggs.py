"""
It Takes Two の世界の彩蛋の絵：布の人形のうさぎ 2 人と、その子（pair_dolls.py）・説教する本（pair_book.py）。
光は、布の景色（src/lib/scene/pair-patchwork.ts）のボタンや糸巻きと同じ、左上からの、やわらかい明かり。

使い方（Blender 5）: blender -b --factory-startup -P scripts/scenes/pair_eggs.py -- 書き出し先のフォルダ（絶対パス） 名前 …
できたら: python -X utf8 scripts/pack-sprites.py 書き出したフォルダ src/assets/textures/pair/eggs
"""
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ink
import kit
import pair_book
import pair_dolls
from kit import lamp
from paintwork import QUICK


def daylight():
    kit.sky([(0.0, (0.50, 0.42, 0.36)), (0.5, (0.86, 0.80, 0.74)), (1.0, (1.0, 0.97, 0.92))], 0.62)
    lamp('AREA', 150, (1.0, 0.95, 0.86), (-2.6, -3.2, 3.6), (0, 0, 0.4), 1.3)
    lamp('AREA', 26, (0.80, 0.90, 1.0), (3.2, -2.4, 1.2), (0, 0, 0.4), 2.0)
    lamp('AREA', 70, (1.0, 0.90, 0.75), (1.4, 2.8, 2.6), (0, 0, 0.5), 1.2)


def shown(c):
    """画面の色へ。明るい所だけを、なだらかに抑える（布の色が、くすまないように）"""
    c = np.maximum(c, 0)
    top = 0.62
    c = np.where(c > top, top + (1 - top) * (1 - np.exp(-(c - top) / (1 - top))), c)
    return np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, c * 12.92)


def shoot(out, name, box, scale, samples):
    """box は（左, 下, 右, 上）、scale は 1 m の画素数。3 倍で撮って、縮める"""
    lo, hi = box[:2], box[2:]
    w, h = (round((b - a) * scale) for a, b in zip(lo, hi))
    times, mid = 2 if QUICK else 3, ((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2)
    ink.camera((mid[0], -9, mid[1]), (mid[0], 0, mid[1]), w / scale, (w * times, h * times))
    bpy.context.scene.camera.data.ortho_scale = max(w, h) / scale
    raw = out / f'{name}.exr'
    ink.film(raw, samples)
    colour = ink.read(raw)[0]
    raw.unlink()
    alpha = np.clip(colour[..., 3:], 0, 1)
    c = shown(colour[..., :3] / np.maximum(alpha, 1e-3))
    whole = np.concatenate([c * alpha, alpha], -1).reshape(h, times, w, times, 4).mean((1, 3)).astype(np.float32)
    ink.save(out / f'{name}.png', np.concatenate([whole[..., :3] / np.maximum(whole[..., 3:], 1e-3), whole[..., 3:]], -1))
    (out / f'{name}.txt').write_text(f'{-lo[0] * scale:.1f} {hi[1] * scale:.1f} {scale}')
    print('MADE', name, w, h)


STAND, SEAT, SMALL, BOOK = (-0.46, -0.03, 0.46, 1.16), (-0.46, -0.16, 0.56, 1.0), (-0.36, -0.14, 0.36, 0.84), (-0.46, -0.04, 0.46, 0.62)
flip = lambda box: (-box[2], box[1], -box[0], box[3])
SCALE, NEAR = 420, 520
SHAPES = {
    **{f'{who}-{pose}': (lambda who=who, pose=pose: pair_dolls.doll(who, pose), box if who == 'a' else flip(box)) for who in 'ab' for pose, box in (*((p, STAND) for p in ('stand', 'wave', 'pull', 'hold', 'jump')), ('sit', SEAT), ('hug', SEAT))},
    **{f'child-{pose}': (lambda pose=pose: pair_dolls.doll('child', pose), SMALL) for pose in ('sit', 'cheer')},
    **{f'book-{k}': (lambda k=k: pair_book.book(k), BOOK, NEAR) for k in pair_book.TALK},
    'crayon': (pair_book.crayon, (-0.05, -0.012, 0.05, 0.36)),
    'heart': (pair_book.heart, (-0.10, -0.10, 0.10, 0.10), 900),
}


def main():
    out, *names = kit.arguments()
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    for name in names or SHAPES:
        make, box, *scale = SHAPES[name]
        kit.start()
        make()
        daylight()
        shoot(out, name, box, *(scale or [SCALE]), 32 if QUICK else 128)


if __name__ == '__main__':
    main()
