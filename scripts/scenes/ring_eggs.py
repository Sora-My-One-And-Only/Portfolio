"""
ELDEN RING の世界の彩蛋の絵：赤い外套の兔（ring_hare.py）・土にはまった壺（ring_jar.py）と、そのまわりの物。
場面（ring_land.py）と同じ塗りにし、光も、置く場所に合わせる：den は小さな祝福のそば、dusk は表紙の丘、glow は大樹を望む岸。

使い方（Blender 5）: blender -b --factory-startup -P scripts/scenes/ring_eggs.py -- 書き出し先のフォルダ（絶対パス） 名前 …
できたら: python -X utf8 scripts/pack-sprites.py 書き出したフォルダ src/assets/textures/ring/eggs
"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mathutils import Matrix

import ink
import kit
from hextech import SOLID, finish, painted, tag
from kit import lamp
from pelt import QUICK, ball
from ring_kit import Noise, boulders, grass, ground, ribbon, step
from ring_stone import weathered
import ring_hare
import ring_jar

# ring_paint.py と同じ、暗い所は緑がかり、明るい所は金に寄る色
DYE = ((-0.022, 0.004, 0.012), (0.030, 0.010, -0.045))
ROUGH = Noise(12)


def den():
    """足もとの左に、小さな祝福。右の奥から、入口の霧の金色"""
    lamp('POINT', 26, (1.0, 0.66, 0.28), (-0.62, -0.95, 0.30), (0, 0, 0), 0.16)
    lamp('AREA', 34, (1.0, 0.72, 0.36), (1.9, 0.9, 1.5), (0, 0, 0.6), 1.2)
    lamp('AREA', 30, (0.46, 0.58, 0.72), (-1.2, -3.0, 3.2), (0, 0, 0.5), 2.5)
    kit.sky(((0.0, (0.16, 0.12, 0.07)), (0.4, (0.055, 0.060, 0.065)), (1.0, (0.030, 0.042, 0.058))), 0.75)


def dusk():
    """大樹の光が、右の奥の高い所から。手前は、青い空の照り返し"""
    lamp('SUN', 5.2, (1.0, 0.70, 0.30), (3.6, 10, 5.6), (0, 0, 0), math.radians(5))
    lamp('AREA', 90, (0.52, 0.64, 0.70), (-3.2, -5.0, 3.6), (0, 0, 0.6), 3.5)
    lamp('POINT', 16, (1.0, 0.72, 0.34), (-1.7, -0.9, 0.35), (0, 0, 0), 0.25)
    kit.sky(((0.0, (0.62, 0.46, 0.20)), (0.12, (0.33, 0.27, 0.14)), (0.45, (0.12, 0.13, 0.10)), (1.0, (0.05, 0.065, 0.06))), 0.72)


def glow():
    """大樹が、左の奥いっぱいに光っている。こちら側は、影になる"""
    lamp('SUN', 5.5, (1.0, 0.70, 0.30), (-5.0, 9, 6.5), (0, 0, 0), math.radians(9))
    lamp('AREA', 40, (0.80, 0.62, 0.38), (-2.0, -4.6, 2.4), (0, 0, 0.6), 3.0)
    kit.sky(((0.0, (0.72, 0.50, 0.20)), (0.18, (0.38, 0.28, 0.13)), (0.5, (0.13, 0.11, 0.07)), (1.0, (0.07, 0.07, 0.055))), 0.62)


EARTH = dict(turf=(0.060, 0.056, 0.024), rock=(0.075, 0.060, 0.040), light=(0.115, 0.098, 0.040))
DRY = [((0.016, 0.019, 0.007), (0.170, 0.140, 0.044)), ((0.013, 0.018, 0.007), (0.095, 0.096, 0.030)), ((0.024, 0.021, 0.008), (0.270, 0.208, 0.076))]


def land(high, x0, x1, y0, y1, cells, mat, keep=None):
    """高さの式から、地面を張る"""
    xs, ys = np.linspace(x0, x1, cells), np.linspace(y0, y1, round(cells * (y1 - y0) / (x1 - x0)))
    X, Y = np.meshgrid(xs, ys)
    n = len(xs)
    faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1) if keep is None or keep(xs[i], ys[j])]
    return tag(kit.mesh('land', np.stack([X, Y, high(X, Y)], -1).reshape(-1, 3).tolist(), faces, [mat], True), SOLID)


def heap(x, y):
    """壺のまわりに盛りあがった土。真ん中は、深くへこんだ穴"""
    r, a = np.hypot(x, y * 1.05), np.arctan2(y, x)
    ring_ = 0.150 * np.exp(-((r - 0.70 - 0.045 * np.sin(a * 3 + 1) - 0.03 * np.sin(a * 7)) / 0.150) ** 2) * (1 + 0.30 * np.sin(a * 5 + 2) + 0.18 * np.sin(a * 11))
    rough = 0.030 * ROUGH.fbm(x * 5, y * 5, 4)
    return ring_ + rough * np.exp(-((r - 0.74) / 0.32) ** 2) - 0.20 * step(0.60 - r, 0.0, 0.16) - 0.10 * step(r, 0.92, 1.25)


def pit(front):
    """壺のはまっていた穴。front は、壺の前に重ねる、手前の土と草だけ"""
    soil = ground('soil', EARTH['turf'], EARTH['rock'], EARTH['light'], 0.55, 0.3, 1.8, 0.42, 0.05)
    here = (lambda x, y: y < -0.26 - 0.12 * abs(x) and math.hypot(x, y) < 1.16) if front else (lambda x, y: math.hypot(x, y * 1.05) < 1.16)
    land(heap, -1.25, 1.25, -1.25, 1.25, 260, soil, here)
    if not front:
        ball('dark', (0, 0.06, -0.15), 1, painted('dark', (0.002, 0.002, 0.001), (0.006, 0.005, 0.003), (0.02, 0.015, 0.01), 1.0, vary=0), (0.52, 0.46, 0.04))
    local = np.random.default_rng(6)
    a, r = local.uniform(0, math.tau, 90), local.uniform(0.62, 1.02, 90)
    lumps = [(math.cos(t) * q, math.sin(t) * q) for t, q in zip(a, r) if here(math.cos(t) * q, math.sin(t) * q)]
    boulders(lumps, local.uniform(0.020, 0.085, len(lumps)) ** 1.05, heap, painted('clod', (0.012, 0.009, 0.006), (0.090, 0.068, 0.042), (0.24, 0.19, 0.11), 1.0, edge=0.02, grime=0.6), 'clod')
    a, r = local.uniform(0, math.tau, 2600), 0.80 + 0.36 * local.uniform(0, 1, 2600) ** 0.8
    blades = np.stack([np.cos(a) * r, np.sin(a) * r], 1)
    grass(heap, blades[[bool(here(x, y)) for x, y in blades]], 0.27, DRY, lean=(0.2, 0.9))
    return 2.60, (0, 0, 0.06), 0


def clod():
    """飛び散る、草の付いた土のかたまり"""
    flat = lambda x, y: np.zeros(np.shape(x)) + 0.10
    boulders([(0, 0), (0.12, 0.05), (-0.11, 0.02)], [0.17, 0.11, 0.12], lambda x, y: np.zeros(np.shape(x)), painted('clod', (0.012, 0.009, 0.006), (0.100, 0.075, 0.046), (0.26, 0.20, 0.12), 1.0, edge=0.03, grime=0.6), 'clod', 0.5)
    local = np.random.default_rng(3)
    grass(flat, local.normal(0, 0.045, (110, 2)), 0.24, DRY, lean=(0.2, 0.8))
    return 0.80, (0, 0, 0.10), 0


def shore(x, y):
    """大樹を望む岸の、手前の草の丘。左と奥は、水ぎわへ落ちる"""
    top = 0.10 * ROUGH.fbm(x * 0.8, y * 0.8, 4) - 0.13 * np.maximum(-y - 0.4, 0) + 0.10 * step(x, 0.6, 2.4)
    return top - 1.9 * step(y, 0.42, 1.10) - 1.5 * step(-x + 0.25 * ROUGH(y * 1.3, x * 0.4), 1.30, 2.70)


def bank():
    soil = ground('soil', EARTH['turf'], EARTH['rock'], EARTH['light'], 0.6, 0.2, 0.9, 0.42, 0.08)
    land(shore, -3.0, 3.0, -7.0, 1.3, 240, soil)
    old = weathered(painted('old', (0.012, 0.016, 0.013), (0.130, 0.132, 0.105), (0.36, 0.34, 0.25), 0.9, vary=0.34, grain=(1.3, 1.3, 1.3)), 0.6, 0.012, 0.6)
    boulders([(-1.35, 0.30), (-1.75, -0.15), (-1.05, -0.62), (-1.55, -0.75), (1.95, 0.32), (2.3, 0.1), (0.30, -1.65)], [0.34, 0.42, 0.20, 0.30, 0.26, 0.36, 0.16], shore, old)
    local = np.random.default_rng(9)
    spots = np.stack([local.uniform(-2.8, 3.0, 70000), 0.9 - 7.6 * local.uniform(0, 1, 70000) ** 1.25], 1)
    # 2 人の座る所は、草を踏んである
    seat = np.minimum(np.hypot((spots[:, 0] + 0.52) / 0.42, spots[:, 1] / 0.34), np.hypot((spots[:, 0] - 0.62) / 0.56, spots[:, 1] / 0.40))
    grass(shore, spots[seat > local.uniform(0.75, 1.1, len(spots))], 0.30, DRY, lean=(0.15, 0.8))
    tufts = np.repeat(spots[:150][seat[:150] > 1.2], 46, 0)
    grass(shore, tufts + local.normal(0, 0.055, tufts.shape), 0.56, DRY, 'tuft', (0.25, 0.8))
    return 5.60, (0, 0, -0.30), 0


def sign(kind):
    """地面で光っている字：ほかの兔が残していった、走り書き（真上から見た形）"""
    gold = kit.light_material('glow', (1.0, 0.56, 0.16), 1.25)
    local = random.Random(kind * 7 + 1)
    ribbon([(-0.42, 0.20, 0.004), (-0.44, 0.30, 0.018), (-0.34, 0.50, 0.020), (-0.30, 0.34, 0.018), (-0.20, 0.33, 0.016), (-0.14, 0.50, 0.020), (-0.06, 0.30, 0.018), (-0.10, 0.16, 0.020), (-0.26, 0.10, 0.018), (-0.40, 0.18, 0.004)], gold, 0, 0.4, 70)
    for k in range(3):
        x, y = (0.02 if k == 0 else -0.42), (0.36, -0.06, -0.29)[k]
        while x < 0.44 - 0.10 * (k == 2) * kind % 3:
            w = local.uniform(0.055, 0.12)
            h = local.uniform(0.05, 0.095)
            style = local.randrange(4)
            points = {
                0: [(0, h, 0.004), (0.2, h * 0.2, 0.017), (0.6, -h * 0.7, 0.012), (1, h * 0.3, 0.003)],
                1: [(0, -h, 0.003), (0.3, h * 0.6, 0.016), (0.7, h * 0.9, 0.012), (0.9, -h * 0.6, 0.005)],
                2: [(0, 0, 0.004), (0.5, h * 0.4, 0.017), (1.0, 0, 0.004)],
                3: [(0.3, h, 0.004), (0.1, 0, 0.016), (0.5, -h * 0.8, 0.017), (0.9, -h * 0.1, 0.010), (0.5, h * 0.3, 0.003)],
            }[style]
            ribbon([(x + px * w, y + py, t) for px, py, t in points], gold, 0, 0.4, 24)
            if local.random() < 0.3:
                ribbon([(x + w * 0.4, y + h * 1.5, 0.012), (x + w * 0.6, y + h * 1.5, 0.012)], gold, 0, 0.4, 6)
            x += w + 0.030
    return 1.24, (0, 0.18, 0), 0


# 名前: 作り方・できあがりの横の画素数・見下ろす角度（度）・光。watch は、場面の中にうしろ姿で立つ旅人（ring_land.py）なので、ここでは描かない
SHAPES = {
    **{pose: ((lambda pose=pose: ring_hare.hare(pose)), 345, 9, glow if pose == 'back' else den) for pose in ring_hare.POSES if pose != 'watch'},
    **{f'jar-{pose}': ((lambda pose=pose: ring_jar.jar(pose)), 440, 12, glow if pose == 'seat' else dusk) for pose in ring_jar.POSES},
    'pit': (lambda: pit(False), 520, 17, dusk), 'rim': (lambda: pit(True), 520, 17, dusk), 'clod': (clod, 100, 12, dusk), 'bank': (bank, 1100, 9, glow),
    **{f'sign-{k}': ((lambda k=k: sign(k)), 250, 90, dusk) for k in range(3)},
}

# 縦の長さ（横を 1 として）
TALL = {'pit': 0.46, 'rim': 0.46, 'bank': 0.42}


def main():
    out, *names = kit.arguments()
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    for name in names or SHAPES:
        make, wide, down, light = SHAPES[name]
        kit.start()
        random.seed(12)
        # 作り方が返すのは、横に入る長さ（m）・画面の真ん中に来る点・z 回りの向き（度）
        span, at, turn = make()
        bpy.context.view_layer.update()
        for one in bpy.data.objects:
            one.matrix_world = Matrix.Rotation(math.radians(turn), 4, 'Z') @ one.matrix_world
        light()
        size = round(wide * (1.0 if QUICK else 2.0))
        tall = round(size * TALL.get(name, 1))
        a, far = math.radians(min(down, 89.9)), 14
        ink.camera((at[0], at[1] - far * math.cos(a), at[2] + far * math.sin(a)), at, span, (size, tall))
        raw = out / f'{name}.exr'
        ink.film(raw, 24 if QUICK else 160)
        finish(str(raw), str(out / f'{name}.png').replace('\\', '/'), wide, 2 if QUICK else 3, 1.06, 0.25, DYE)
        # 絵の中で、足もと（原点）がどこにあるか・1 m が何画素か
        foot = 0.5 * wide * tall / size + (at[2] * math.cos(a) + at[1] * math.sin(a)) * wide / span
        (out / f'{name}.txt').write_text(f'{wide / 2 - at[0] * wide / span:.1f} {foot:.1f} {wide / span:.2f}')
        print('MADE', name)


if __name__ == '__main__':
    main()
