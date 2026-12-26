"""
碧の空の世界の彩蛋の絵：うさぎの耳の蟹（sky_crab.py）と、船のそばを飛ぶ赤い子（sky_drake.py）。
島と同じ光・同じ角度で撮り、同じ墨の線と水彩に仕上げる。小さく描く物なので、線は、縮めたときに島の線と同じ太さになるよう、太めに引く。

使い方（Blender 5）: blender -b --factory-startup -P scripts/scenes/sky_eggs.py -- 書き出し先のフォルダ（絶対パス） 名前 …
できたら: python -X utf8 scripts/pack-sprites.py 書き出したフォルダ src/assets/textures/sky/eggs
"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
import OpenImageIO as oiio

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ink
import kit
from kit import lamp
from pelt import QUICK
from sky_drake import FURRY
import sky_crab
import sky_drake

INK = np.array((0.24, 0.13, 0.10), np.float32)
# 島を撮ったときと同じ、見下ろす角度（度）
DOWN = 15


def bare(raw):
    """毛を抜いた、つるりとした形だけを撮る。線は、ここから引く（毛の 1 本ずつに線が入らないように）"""
    hair = [one for one in bpy.data.objects if one.type == 'CURVES']
    if not hair:
        return raw
    for one in hair:
        one.hide_render = True
    path = raw.with_name(raw.stem + '-bare.exr')
    ink.film(path, 4)
    return path


def paint(raw, plain, out, wide, thick, brush, gain=1.12, wash=0.45, bend=0.5, jump=0.045):
    """thick は、縁の線の太さ（撮った大きさの画素）。中の線は、その 6 割にする"""
    colour, _, _, _ = ink.read(raw)
    shape, normal, depth, index = ink.read(plain)
    alpha = np.clip(colour[..., 3:], 0, 1)
    c = ink.tone(colour[..., :3] / np.maximum(alpha, 1e-3), gain)
    solid = (alpha > 0.6).astype(np.float32)
    spread = ink.blur(c * solid, 6) / np.maximum(ink.blur(solid, 6), 1e-4)
    c = c * solid + spread * (1 - solid)
    c = ink.kuwahara(c, brush)
    if wash:
        y = c @ np.array([0.3, 0.59, 0.11], np.float32)
        steps = np.floor(y * 5) / 5 + ink.smooth(y * 5 % 1, 0.35, 0.65) / 5
        c = c * (1 + wash * (steps - y) / np.maximum(y, 0.08))[..., None]
    fine = max(1, round(thick * 0.55))
    hard = np.clip(shape[..., 3], 0, 1)
    inner = ink.lines(normal, depth, index, hard, fine, bend, jump)
    # 毛の生えた所（部品の番号が FURRY から上）どうしの境目は、毛の中に埋もれるので、線にしない
    inside = ink.blur(((index > 0) & (index < FURRY)).astype(np.float32), fine) > 0.02 if plain != raw else alpha[..., 0] > 0.5
    inner = np.maximum(inner, ink.box(ink.box(inner, 1, 0), 1, 1) * 0.9) * inside
    # 外の縁は、内と外へ同じだけふくらませる
    near = ink.blur(alpha[..., 0], max(1, round(thick * 0.42)))
    rim = np.clip((1 - np.abs(2 * near - 1)) * 2.4 - 0.7, 0, 1)
    line = np.clip(np.maximum(inner * 0.92, rim), 0, 1)[..., None]
    c = c * (1 - line) + INK * line
    a = np.maximum(alpha, rim[..., None])
    h, w = a.shape[:2]
    whole = oiio.ImageBuf(oiio.ImageSpec(w, h, 4, 'float'))
    whole.set_pixels(oiio.ROI(), np.concatenate([c * a, a], -1).astype(np.float32))
    small = oiio.ImageBufAlgo.resize(whole, roi=oiio.ROI(0, wide, 0, round(h * wide / w), 0, 1, 0, 4)).get_pixels(oiio.FLOAT)
    a = np.clip(small[..., 3:], 0, 1)
    ink.save(out, np.concatenate([small[..., :3] / np.maximum(a, 1e-3), a], -1))


# 名前: 組み方・画面に入る横と縦の長さ（m）・画面の真ん中の高さ（m）・できあがりの横の画素数・線の太さ・筆の大きさ
SHAPES = {
    **{pose: ((lambda pose=pose: sky_crab.crab(pose)), 2.6, 1.7, 0.66, 234, 7, 3) for pose in sky_crab.POSES},
    **{name: (sky_crab.THINGS[name], *more) for name, more in {
        'bush': (2.0, 1.1, 0.30, 180, 6, 3), 'wheat': (2.2, 1.0, 0.30, 200, 4, 2), 'wall': (2.1, 0.8, 0.22, 190, 6, 3), 'flag': (1.6, 1.6, 0.24, 144, 6, 3),
        'stone': (1.6, 0.9, 0.18, 144, 6, 3), 'chute': (2.4, 2.2, 0.92, 216, 5, 3), 'scrap': (0.5, 0.4, 0.0, 28, 3, 1),
    }.items()},
    **sky_drake.SHAPES,
}


def main():
    out, *names = kit.arguments()
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    for name in names or SHAPES:
        make, across, tall, middle, wide, thick, brush = SHAPES[name]
        kit.start()
        random.seed(12)
        make()
        kit.sky([(0.0, (0.80, 0.74, 0.78)), (0.5, (0.72, 0.80, 0.96)), (1.0, (0.55, 0.74, 1.0))], 0.8)
        lamp('SUN', 4.2, (1.0, 0.93, 0.80), (24, -26, 34), (0, 0, 0), 0.03)
        a, far, size = math.radians(DOWN), 20, (wide * 2, round(wide * 2 * tall / across))
        ink.camera((0, -far * math.cos(a), middle + far * math.sin(a)), (0, 0, middle), across, size)
        raw = out / f'{name}.exr'
        ink.film(raw, 24 if QUICK else 96)
        paint(raw, bare(raw), out / f'{name}.png', wide, thick, brush)
        metre = wide / across
        (out / f'{name}.txt').write_text(f'{wide / 2:.1f} {0.5 * wide * tall / across + middle * math.cos(a) * metre:.1f} {metre:.2f}')
        print('MADE', name)


if __name__ == '__main__':
    main()
