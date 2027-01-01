"""
It Takes Two の世界の、ページの部品にする物を撮る：連絡先の大きなボタンと、作品の並びのボタン（pair_buttons.py）・作品の絵の額ぶちと縫い目（pair_frame.py）・プロフィールの絵本（pair_binding.py）・キルトのふくらみと織りネーム（pair_quilt.py）。
光は、布の景色（src/lib/scene/pair-patchwork.ts）や彩蛋の人形（pair_eggs.py）と同じ、左上からの、やわらかい明かり。

使い方（Blender 5）: blender -b --factory-startup -P scripts/scenes/pair_things.py -- 書き出し先のフォルダ（絶対パス） 名前 …
できたら: python -X utf8 scripts/make-pair-art.py 書き出したフォルダ
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ink
import kit
import pair_binding
import pair_buttons
import pair_frame
import pair_quilt
from paintwork import QUICK
from pair_eggs import daylight, shoot


# ボタンの半径（m）。人形の頭くらいの大きさにして、明かりの当たり方をそろえる
RADIUS = 0.45


def lean(degrees):
    """上を奥へ倒して、下の厚みを見せる"""
    bpy.context.view_layer.update()
    whole = Matrix.Rotation(-math.radians(degrees), 4, 'X') @ Matrix.Scale(RADIUS, 4)
    for one in bpy.data.objects:
        one.matrix_world = whole @ one.matrix_world


def big(tint, worn):
    pair_buttons.button(tint, worn=worn)
    lean(15)


def small(tint, worn):
    """並びの小さなボタンは、穴を寄せて、糸を十字に渡す。景色につるしたボタンと同じ"""
    pair_buttons.button(tint, 0.225, 0.225, 0.085, False, True, 0.034, worn)
    lean(9)


ROUND = tuple(RADIUS * k for k in (-1.02, -1.04, 1.02, 1.0))
EDGE = 0.012
FRAME = (-pair_frame.WIDE / 2 - EDGE, -pair_frame.TALL / 2 - EDGE, pair_frame.WIDE / 2 + EDGE, pair_frame.TALL / 2 + EDGE)
STITCH = tuple(s * k / 2 for s in (-1, 1) for k in pair_frame.CELL)


def shade(out, name, box, scale, samples):
    """ふくらみの影だけの絵。平らな所より暗い所は黒、明るい所は白を、透けた色で持つ。布の色にも写真にも、上から重ねられる"""
    lo, hi = box[:2], box[2:]
    w, h = (round((b - a) * scale) for a, b in zip(lo, hi))
    ink.camera((0, -9, 0), (0, 0, 0), w / scale, (w * 2, h * 2))
    raw = out / f'{name}.exr'
    ink.film(raw, samples)
    light = ink.read(raw)[0][..., :3].mean(-1).reshape(h, 2, w, 2).mean((1, 3))
    raw.unlink()
    k = (light / np.median(light)) ** (1 / 2.2)
    deep = np.where(k < 1, 1 - k, np.clip((k - 1) * 1.1, 0, 0.5))
    # 真ん中には文字や絵が載るので、影を弱める
    x, z = np.meshgrid((np.arange(w) + 0.5) / scale, (np.arange(h) + 0.5) / scale)
    near = np.minimum(np.minimum(x, w / scale - x), np.minimum(z, h / scale - z))
    far = np.clip((near - 0.020) / 0.038, 0, 1)
    deep = deep * (1 - 0.72 * far * far * (3 - 2 * far))
    ink.save(out / f'{name}.png', np.stack([(k >= 1).astype(np.float32)] * 3 + [deep], -1))
    print('MADE', name, w, h, light.min() / np.median(light), light.max() / np.median(light))


around = lambda half, edge: (-half[0] - edge, -half[1] - edge, half[0] + edge, half[1] + edge)
# 名前：（作る物, 写す範囲（左, 下, 右, 上）, 1 m の画素数, 明るさの倍率（書かなければ 1）)
SHAPES = {
    'button-red': (lambda: big('#c92c20', 0), ROUND, 330 / RADIUS),
    'button-blue': (lambda: big('#11729a', 1), ROUND, 330 / RADIUS),
    **{f'small-{k}': (lambda tint=tint, k=k: small(tint, k), ROUND, 54 / RADIUS) for k, tint in enumerate(('#e8a01c', '#2f8dab', '#d23a2c', '#76993a', '#9560b8'))},
    'frame': (pair_frame.frame, FRAME, 1000),
    'stitch': (pair_frame.sewn, STITCH, 2000),
    'book': (pair_binding.book, around(pair_binding.BOOK, 0.004), 1500, 1.85),
    'label': (pair_quilt.label, around(pair_quilt.LABEL, 0.002), 2000, 1.5),
    'puff': (pair_quilt.puffed, around(pair_quilt.PATCH, 0.0), 2000),
    'pad': (pair_binding.pad, around(pair_binding.PAD, 0.004), 2000, 1.85),
}


def main():
    out, *names = kit.arguments()
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    for name in names or SHAPES:
        make, box, scale, *bright = SHAPES[name]
        bright = bright[0] if bright else 1.0
        kit.start()
        make()
        daylight()
        # 下からの照り返しは暗くする（つやのある縁の下が、灰色に浮くため）
        kit.sky([(0.0, (0.16, 0.10, 0.07)), (0.5, (0.66, 0.60, 0.54)), (1.0, (1.0, 0.97, 0.92))], 0.62 * bright)
        for one in bpy.data.lights:
            one.energy *= bright
        (shade if name == 'puff' else shoot)(out, name, box, scale, 32 if QUICK else 128)


if __name__ == '__main__':
    main()
