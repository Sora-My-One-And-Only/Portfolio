"""
ファイナルファンタジー VII の世界の彩蛋の絵：黄色い鳥のひな（rebirth_chick.py）・うさぎの耳のサボテン（rebirth_cactus.py）・お礼の章に咲く花（rebirth_lilies.py）。
day は花の丘（scripts/make-rebirth-hill.py）と同じ光、dusk は緑の流れだけの夜、ember は隕石に照らされた、最後の空の下の光。

使い方（Blender 5）: blender -b --factory-startup -P scripts/scenes/rebirth_eggs.py -- 書き出し先のフォルダ（絶対パス） 名前 …
できたら: python -X utf8 scripts/pack-sprites.py 書き出したフォルダ src/assets/textures/rebirth/eggs
"""
import math
import random
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ink
import kit
from kit import lamp
from pelt import QUICK
import rebirth_cactus
import rebirth_chick
import rebirth_lilies

# 丘を撮ったカメラは、花をわずかに見下ろしている（度）
DOWN = 6


def day():
    """丘と同じ光：うしろの左から射す日と、白い空"""
    kit.sky([(0.0, (0.10, 0.22, 0.12)), (0.02, (0.98, 1.0, 0.95)), (0.30, (0.74, 0.92, 0.92)), (0.9, (0.42, 0.66, 0.76))], 0.80, behind=(0.40, 0.42, 0.40))
    lamp('SUN', 4.2, (1.0, 0.93, 0.80), (-5, 3.6, 6), (0, 0, 0), 0.06)
    lamp('AREA', 260, (1.0, 0.98, 0.94), (-4.6, -5.0, 2.6), (0, 0, 0.3), 2.4)
    lamp('AREA', 26, (0.62, 1.0, 0.80), (3.5, -2.4, -0.3), (0, 0, 0.3), 1.8)


def dusk():
    """夜：うしろの左右から、流れの緑。手前は、羽の黄色が残るくらいの、白い明かり"""
    kit.sky([(0.0, (0.02, 0.10, 0.09)), (0.5, (0.05, 0.16, 0.17)), (1.0, (0.03, 0.08, 0.12))], 0.55)
    lamp('AREA', 260, (0.20, 1.0, 0.62), (-3.0, 3.6, 2.6), (0, 0, 0.3), 2.0)
    lamp('AREA', 160, (0.30, 1.0, 0.80), (3.4, 2.6, 1.2), (0, 0, 0.3), 2.0)
    lamp('AREA', 620, (1.0, 0.95, 0.86), (-2.6, -5.0, 3.4), (0, 0, 0.3), 2.2)


def ember():
    """隕石の下：真上のうしろから、赤い熱。足もとからは、緑の光"""
    kit.sky([(0.0, (0.02, 0.14, 0.08)), (0.45, (0.10, 0.030, 0.022)), (1.0, (0.55, 0.12, 0.03))], 0.50)
    lamp('AREA', 900, (1.0, 0.27, 0.06), (0.4, 3.0, 4.4), (0, 0, 0.3), 1.8)
    lamp('AREA', 130, (1.0, 0.44, 0.16), (-3.2, 1.0, 3.4), (0, 0, 0.3), 1.6)
    lamp('AREA', 70, (0.12, 1.0, 0.50), (0.8, -2.4, -1.0), (0, 0, 0.25), 1.8)
    lamp('AREA', 30, (0.80, 0.92, 1.0), (-2.0, -5.0, 2.0), (0, 0, 0.3), 3.0)


def shoot(out, name, box, scale, samples, exposure=0.0, vivid=1.0):
    """box は（左, 下, 右, 上）、scale は 1 m の画素数。3 倍で撮って、縮める。vivid は、色の濃さ"""
    lo, hi = box[:2], box[2:]
    w, h = (round((b - a) * scale) for a, b in zip(lo, hi))
    a, far = math.radians(DOWN), 14
    mid = ((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2)
    times = 2 if QUICK else 3
    # 見下ろす分だけ、縦がわずかに縮む
    ink.camera((mid[0], -far * math.cos(a), mid[1] + far * math.sin(a)), (mid[0], 0, mid[1]), w / scale, (w * times, h * times))
    scene = bpy.context.scene
    scene.camera.data.ortho_scale = max(w, h) / scale
    raw = out / f'{name}.exr'
    ink.film(raw, samples)
    colour = ink.read(raw)[0]
    raw.unlink()
    save(out / f'{name}.png', colour, w, h, times, exposure, vivid)
    (out / f'{name}.txt').write_text(f'{-lo[0] * scale:.1f} {h / 2 + mid[1] * math.cos(a) * scale:.1f} {scale}')
    print('MADE', name, w, h)


def save(path, colour, w, h, times, exposure, vivid):
    """丘の絵と同じ AgX で、画面の色にする"""
    import numpy as np
    import PyOpenColorIO as ocio
    alpha = np.clip(colour[..., 3:], 0, 1)
    c = colour[..., :3] / np.maximum(alpha, 1e-3) * 2 ** exposure
    config = ocio.GetCurrentConfig()
    view = ocio.DisplayViewTransform(src='Linear Rec.709', display='sRGB', view='AgX')
    look = ocio.LookTransform(src='Linear Rec.709', dst='Linear Rec.709', looks='AgX - Medium High Contrast')
    try:
        processor = config.getProcessor(ocio.GroupTransform([look, view])).getDefaultCPUProcessor()
    except Exception as error:
        print('LOOK', error)
        processor = config.getProcessor(view).getDefaultCPUProcessor()
    flat = np.ascontiguousarray(c.reshape(-1, 3).astype(np.float32))
    processor.applyRGB(flat)
    c = flat.reshape(c.shape)
    grey = c @ np.array((0.30, 0.59, 0.11), np.float32)
    c = np.clip(grey[..., None] + (c - grey[..., None]) * vivid, 0, 1)
    whole = np.concatenate([c * alpha, alpha], -1).reshape(h, times, w, times, 4).mean((1, 3)).astype(np.float32)
    ink.save(path, np.concatenate([whole[..., :3] / np.maximum(whole[..., 3:], 1e-3), whole[..., 3:]], -1))


BIRD, PLANT = (-0.34, -0.03, 0.34, 0.80), (-0.37, -0.05, 0.37, 0.87)
STEM = (-0.17, -0.02, 0.17, 0.52)
SHAPES = {
    **{f'chick-{mood}': (lambda mood=mood: rebirth_chick.chick(mood, 0.30), day, BIRD, 300, 0.55, 1.18) for mood in ('idle', 'blink', 'tilt', 'happy', 'chirp', 'hop')},
    **{f'dusk-{mood}': (lambda mood=mood: rebirth_chick.chick(mood, 0.30), dusk, BIRD, 300, 0.45, 1.10) for mood in ('idle', 'blink', 'tilt', 'happy', 'chirp', 'hop')},
    'chick-awe': (lambda: rebirth_chick.chick('awe', -1.82), ember, BIRD, 300, 0.45),
    'cactus-still': (lambda: rebirth_cactus.cactus('still', 0.12), day, PLANT, 300, 0.12, 1.18),
    'cactus-burst': (lambda: rebirth_cactus.cactus('burst', 0.0), day, PLANT, 300, 0.12, 1.18),
    'cactus-run-a': (lambda: rebirth_cactus.cactus('run-a', 0.72, 0.24), day, PLANT, 300, 0.12, 1.18),
    'cactus-run-b': (lambda: rebirth_cactus.cactus('run-b', 0.72, 0.24), day, PLANT, 300, 0.12, 1.18),
    'cactus-awe': (lambda: rebirth_cactus.cactus('awe', math.pi + 0.40, -0.05), ember, PLANT, 300),
    'needle': (rebirth_cactus.needle, day, (-0.008, -0.004, 0.008, 0.112), 420),
    **{f'{tone}-{k}': (lambda tone=tone, k=k: rebirth_lilies.lily(tone, k), ember, STEM, 460, 0.35, 1.10) for tone in ('gold', 'pale') for k in range(rebirth_lilies.STEPS)},
    **{f'leaf-{k}': (lambda k=k: rebirth_lilies.leaves(k), ember, (-0.24, -0.02, 0.24, 0.36), 400, 0.2) for k in 'ab'},
    **{f'petal-{tone}': (lambda tone=tone: rebirth_lilies.petal(tone), day, (-0.065, -0.065, 0.065, 0.065), 460, 0.2, 1.10) for tone in ('gold', 'pale')},
    'fluff': (rebirth_chick.fluff, day, (-0.05, -0.05, 0.05, 0.05), 420),
}


def main():
    out, *names = kit.arguments()
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    for name in names or SHAPES:
        make, light, box, scale, *gain = SHAPES[name]
        kit.start()
        random.seed(12)
        make()
        light()
        shoot(out, name, box, scale, 32 if QUICK else 128, *gain)


if __name__ == '__main__':
    main()
