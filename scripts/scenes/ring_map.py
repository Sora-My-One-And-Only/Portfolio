"""
ELDEN RING の世界の地図。大陸の起伏を式で作り、斜め上から平行に撮って、羊皮紙のインク画（ink）と、水彩をのせた絵（wash）の 2 枚にする。
使い方: blender -b --factory-startup -P scripts/scenes/ring_map.py -- 横の画素数 書き出し先のフォルダ [サンプル数] [paint]
paint を付けると、撮り直さずに仕上げだけやり直す。作品のある 5 か所の、絵の上の場所（割合）を最後に表示する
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
from goldtree import golden_tree, quick_mesh, tinted
from hextech import SOLID, blocks, lathe, painted
from kit import lamp
from ring_kit import Noise, bridge, castle, far, forest, rng, spire, step

wide, folder, *rest = kit.arguments()
wide, folder = int(wide), Path(folder)
samples = int(rest[0]) if rest else 32
size = (wide, round(wide * 9 / 16))
RISE = math.radians(47)
SPAN = 180.0
# 上の端を、ページの見出しの帯のために空ける
LIFT = 6.6
a, b, c, d = Noise(5), Noise(12), Noise(33), Noise(60)
TREE = (-26.0, 6.0)
# 作品の順：湖の学び舎・赤い土地の闘技場・黄金の台地の石の環・草原の城・雪山の大かがり火
PLACES = [(-59.0, 6.0), (6.0, -31.0), (-43.0, 40.0), (-45.0, -36.0), (12.0, 31.0)]
LAKE, ARENA, ALTAR, CASTLE, FIRE = PLACES


def eroded(x, y, octaves=8, k=0.9):
    """傾きの急な所ほど細かい起伏を抑える。雨に削られた尾根と谷に見える"""
    total, amp, dx, dy, e = 0, 1.0, 0, 0, 0.02
    for i in range(octaves):
        n = a(x + i * 7.1, y + i * 3.3)
        dx = dx + (a(x + e + i * 7.1, y + i * 3.3) - n) / e
        dy = dy + (a(x + i * 7.1, y + e + i * 3.3) - n) / e
        total = total + amp * n / (1 + k * (dx * dx + dy * dy))
        amp *= 0.5
        x, y = 1.6 * x - 1.2 * y, 1.2 * x + 1.6 * y
    return total


blob = lambda x, y, at, rx, ry=None: np.exp(-(((x - at[0]) / rx) ** 2 + ((y - at[1]) / (ry or rx)) ** 2))


def lay(x, y):
    """高さと、土地の色分け"""
    x, y = np.asarray(x, float), np.asarray(y, float)
    u, v = x + 7 * b.fbm(x / 26, y / 26, 4) + 2.2 * c(x / 5, y / 5), y + 7 * c.fbm(x / 26 + 4, y / 26, 4) + 2.2 * b(x / 5, y / 5)
    # 大陸の形：5 つの土地と真ん中をつないだもの。南西に湾、東に岬
    body = np.maximum.reduce([blob(u, v, (-26, 6), 40, 44), blob(u, v, (-58, 6), 21, 22), blob(u, v, (-44, 38), 27, 20), blob(u, v, (12, 32), 25, 21), blob(u, v, (6, -30), 25, 18), blob(u, v, (-46, -36), 24, 18)])
    body = body - 0.55 * blob(u, v, (-16, -54), 17, 24) - 0.42 * blob(u, v, (32, 2), 20, 15) - 0.30 * blob(u, v, (-74, -18), 12, 9)
    body = np.maximum(body, 0.75 * blob(u, v, (40, -44), 7, 5) + 0.7 * blob(u, v, (39, 12), 4.4, 3.6) + 0.7 * blob(u, v, (-2, -56), 5, 3.4))
    coast = body - 0.40
    ground = np.clip(coast * 11, -2.2, 1.6)
    snow, gold, red = step(blob(u, v, FIRE, 30, 24), 0.28, 0.62), step(blob(u, v, (-38, 38), 30, 19), 0.42, 0.66), step(blob(u, v, (7, -31), 29, 21), 0.34, 0.62)
    wet = step(blob(u, v, LAKE, 24, 22), 0.30, 0.62)
    inland = step(coast, 0.02, 0.20)
    ridges = eroded(x / 17, y / 17)
    high = ground + inland * (1.4 + 2.6 * ridges)
    # 雪山：高く、尾根が立つ
    peaks = np.maximum(b.ridge(x / 15, y / 15 + 3, 6, 0.52) - 0.18, 0) * 1.25
    high = high + inland * snow * (3.5 + 17.5 * peaks * (0.45 + 0.75 * step(np.hypot(x - FIRE[0], y - FIRE[1] + 3), 7, 15)) * (1 - 0.8 * blob(x, y, FIRE, 7, 6)))
    # 黄金の台地：崖の上に、平らに持ち上がる
    high = high + inland * gold * (6.2 + 1.2 * ridges)
    # 赤い土地：浸食された、段のある台地
    terrace = 1.7 * np.floor(2.4 * np.clip(0.5 + 0.9 * eroded(x / 14 + 3, y / 14 + 6), 0, 1.4)) + 1.2
    high = high + inland * red * terrace * (1 - 0.85 * blob(x, y, ARENA, 9, 8))
    # 湖
    pond = blob(u, v, LAKE, 13.5, 11.5)
    pool = step(pond, 0.36, 0.56)
    high = high * (1 - pool) + (-1.7) * pool
    isle = blob(x, y, LAKE, 4.6, 4.2)
    high = np.maximum(high, -2.4 + 5.2 * isle * (isle > 0.05))
    # 川
    for path in RIVERS:
        near = np.full(x.shape, 1e9)
        for (xa, ya), (xb, yb) in zip(path, path[1:]):
            t = np.clip(((u - xa) * (xb - xa) + (v - ya) * (yb - ya)) / ((xb - xa) ** 2 + (yb - ya) ** 2), 0, 1)
            near = np.minimum(near, np.hypot(u - xa - (xb - xa) * t, v - ya - (yb - ya) * t))
        cut = step(near, 2.6, 0.45)
        high = np.where(coast > -0.02, high * (1 - cut) + np.minimum(high, -0.35) * cut, high)
    # 建物と大樹の立つ所は、ならす
    for (px, py), r, h in ((TREE, 10, 2.0), (ARENA, 7, 3.4), (ALTAR, 6.5, 8.6), (CASTLE, 7.5, 2.6), (FIRE, 6, 11.5)):
        flat = step(np.hypot(x - px, y - py), r * 1.45, r * 0.8)
        high = high * (1 - flat) + h * flat
    return high, coast, snow, gold, red, wet


RIVERS = [[(2, 24), (-6, 14), (-9, 4), (-10, -10), (-16, -24), (-20, -44)], [(-52, -2), (-54, -14), (-64, -22), (-80, -26)], [(-30, 28), (-22, 34), (-14, 44), (-12, 62)]]
high = lambda x, y: lay(x, y)[0]


def build():
    kit.start()
    n, m = 1150, 860
    x, y = np.meshgrid(np.linspace(-82, 62, n + 1), np.linspace(-64, 66, m + 1))
    h, coast, snow, gold, red, wet = lay(x, y)
    verts = np.stack([x, y, h], -1).reshape(-1, 3)
    i = np.arange(m)[:, None] * (n + 1) + np.arange(n)
    faces = np.stack([i, i + 1, i + n + 2, i + n + 1], -1).reshape(-1, 4)
    mid = lambda g: ((g[:-1, :-1] + g[1:, 1:]) / 2).reshape(-1)
    slope = np.hypot(np.gradient(h, 144 / n, axis=1), np.gradient(h, 130 / m, axis=0))
    steep = step(mid(slope), 0.55, 1.5)[:, None]
    patch = mid(b.fbm(x / 9, y / 9, 4))[:, None]
    tint = np.zeros((len(faces), 3)) + np.array((0.36, 0.40, 0.17))
    for mask, soil in ((wet, (0.27, 0.40, 0.38)), (gold, (0.72, 0.50, 0.16)), (red, (0.52, 0.215, 0.115)), (snow, (0.80, 0.80, 0.76))):
        k = mid(mask)[:, None]
        tint = tint * (1 - k) + np.array(soil) * k
    tint = tint * (1 + 0.55 * patch)
    cliff = tint * np.array((0.48, 0.42, 0.40)) + np.array((0.05, 0.04, 0.03))
    tint = tint * (1 - steep * 0.75) + cliff * steep * 0.75
    sand = step(mid(h), 0.9, 0.1)[:, None]
    tint = tint * (1 - sand) + np.array((0.62, 0.52, 0.32)) * sand
    quick_mesh('ground', verts, faces, tinted('ground', 1.0), tint, SOLID, True)
    sea = quick_mesh('sea', np.array([(-140, -120, 0), (140, -120, 0), (140, 130, 0), (-140, 130, 0)], float), np.array([(0, 1, 2, 3)]), tinted('sea', 1.0), np.array([(0.30, 0.38, 0.35)]), 9)

    # 森。土地ごとに、色と育ち方を変える
    def woods(count, tones, small, keep):
        p = np.stack([rng.uniform(-80, 40, count), rng.uniform(-62, 62, count)], 1)
        q = lay(p[:, 0], p[:, 1])
        thick = step(c.fbm(p[:, 0] / 11, p[:, 1] / 11, 3), 0.02, 0.22)
        clear = np.min([np.hypot(p[:, 0] - s[0], p[:, 1] - s[1]) for s in (*PLACES, TREE)], 0) > 8.5
        rate = np.abs(high(p[:, 0] + 0.4, p[:, 1]) - q[0]) + np.abs(high(p[:, 0], p[:, 1] + 0.4) - q[0])
        p = p[(keep(q) * thick * clear * (q[0] > 0.6) * (rate < 0.45)) > rng.uniform(0, 1, count)]
        forest(high, p, rng.uniform(1.5, 2.7, len(p)) * small, tones)
    woods(26000, [(0.13, 0.19, 0.07), (0.20, 0.24, 0.08), (0.25, 0.23, 0.08)], 1.0, lambda q: (1 - q[2]) * (1 - q[3]) * (1 - q[4]) * (1 - q[5]))
    woods(26000, [(0.09, 0.18, 0.17), (0.13, 0.23, 0.20)], 1.0, lambda q: q[5])
    woods(26000, [(0.62, 0.34, 0.05), (0.75, 0.46, 0.09), (0.52, 0.24, 0.04)], 1.05, lambda q: q[3])
    woods(12000, [(0.30, 0.09, 0.05), (0.22, 0.08, 0.05)], 0.8, lambda q: q[4] * 0.7)
    woods(12000, [(0.14, 0.20, 0.19), (0.22, 0.27, 0.25)], 1.0, lambda q: q[2] * 0.55)

    STONE = far(painted('stone', (0.10, 0.09, 0.07), (0.50, 0.46, 0.37), (0.86, 0.80, 0.64), 0.95, edge=0.05, vary=0.16, grain=(0.6, 0.6, 0.6)), 1.4)
    PALE = far(painted('pale', (0.13, 0.12, 0.10), (0.62, 0.59, 0.50), (0.92, 0.88, 0.76), 0.95, edge=0.05, vary=0.14, grain=(0.6, 0.6, 0.6)), 1.4)
    RUST = far(painted('rust', (0.10, 0.05, 0.03), (0.52, 0.33, 0.21), (0.85, 0.64, 0.44), 0.95, edge=0.05, vary=0.16, grain=(0.6, 0.6, 0.6)), 1.4)
    BLUE = far(painted('blue', (0.03, 0.05, 0.07), (0.13, 0.20, 0.25), (0.42, 0.50, 0.52), 0.9, edge=0.05, vary=0.12, grain=(0.6, 0.6, 0.6)), 1.4)
    BROWN = far(painted('brown', (0.06, 0.04, 0.02), (0.26, 0.17, 0.09), (0.62, 0.46, 0.26), 0.9, edge=0.05, vary=0.12, grain=(0.6, 0.6, 0.6)), 1.4)
    at = lambda p: float(high(np.array(p[0]), np.array(p[1])))
    # 大樹は、昔の地図のように、横から見た姿にする（根もとから、奥へ倒す）
    before = set(bpy.context.scene.objects)
    golden_tree((*TREE, 1.8), 31, leaves=150000, bright=0.62)
    foot = Matrix.Translation((*TREE, 1.8))
    for one in set(bpy.context.scene.objects) - before:
        one.matrix_world = foot @ Matrix.Rotation(-math.radians(36), 4, 'X') @ foot.inverted() @ one.matrix_world
        one['part'] = 10 if 'wood' in one.data.materials[0].name else 1
    # 湖の学び舎：寄り添う塔と、岸への橋
    z = max(at(LAKE), 1.2)
    for dx, dy, r, t, cap in ((0, 0.3, 1.15, 9.6, 2.2), (-1.9, -0.3, 0.80, 6.3, 2.1), (1.7, 0.1, 0.85, 7.0, 2.2), (0.7, -1.5, 0.62, 4.4, 2.0), (-0.9, 1.6, 0.66, 7.8, 2.3), (-2.9, 0.9, 0.50, 3.8, 2.0), (2.8, -0.9, 0.52, 3.6, 2.0)):
        spire(LAKE[0] + dx, LAKE[1] + dy, z - 0.4, r, t, PALE, BLUE, 10, cap)
    bridge((LAKE[0] + 3.6, LAKE[1] - 0.6), (LAKE[0] + 14, LAKE[1] - 2.2), high, 1.9, 2.1, PALE, (), 0.7, 1.1)
    # 赤い土地の闘技場：2 段のアーチの輪。片側が崩れている
    z, parts = at(ARENA), []
    for level, (r, low, tall) in enumerate(((5.3, 0, 2.3), (5.1, 2.3, 2.0), (4.95, 4.3, 0.7))):
        count = 26
        for k in range(count):
            t = math.tau * k / count
            if level and 0.9 + 0.35 * level < (t + 2.2) % math.tau < 2.9 - 0.2 * level:
                continue
            px, py = ARENA[0] + r * math.cos(t), ARENA[1] + r * math.sin(t)
            if level < 2:
                blocks('pier', [((px, py, z + low + tall / 2), (0.62, 0.55, tall), t, (0, 0))], RUST, 0.04, 0.02)
            blocks('course', [((px * 0.5 + (ARENA[0] + r * math.cos(t + math.pi / count * 2)) * 0.5, py * 0.5 + (ARENA[1] + r * math.sin(t + math.pi / count * 2)) * 0.5, z + low + tall - 0.16), (0.85, 1.36, 0.34), t + math.pi / count, (0, 0))], RUST, 0.04, 0.02)
    lathe('bowl', [(4.7, 0.0), (4.6, 1.5), (3.5, 0.75), (2.9, 0.22), (0.02, 0.2)], 40, RUST, (ARENA[0], ARENA[1], z - 0.05), 0, 0.03)
    # 黄金の台地の、石の環と祭壇
    z = at(ALTAR)
    lathe('steps', [(4.8, 0), (4.8, 0.28), (4.1, 0.28), (4.1, 0.56), (3.4, 0.56), (3.4, 0.84), (0.02, 0.84)], 40, PALE, (*ALTAR, z), 0, 0.03)
    for k in range(9):
        t = math.tau * k / 9 + 0.3
        px, py = ALTAR[0] + 3.7 * math.cos(t), ALTAR[1] + 3.7 * math.sin(t)
        blocks('menhir', [((px, py, z + 0.6 + (4.4 if k != 6 else 2.4) / 2), (0.62, 1.0, 4.4 if k != 6 else 2.4), t, (rng.uniform(-0.05, 0.05), 0))], PALE, 0.10, 0.05)
        if k not in (5, 6):
            t2 = t + math.tau / 18
            blocks('capstone', [((ALTAR[0] + 3.6 * math.cos(t2), ALTAR[1] + 3.6 * math.sin(t2), z + 5.15), (0.68, 2.7, 0.62), t2, (0, 0))], PALE, 0.08, 0.04)
    blocks('altar', [((*ALTAR, z + 1.35), (1.5, 1.0, 1.0), 0.3, (0, 0))], PALE, 0.06, 0.03)
    # 草原の城：段々に積み上げた、組み立ての途中の城
    z = at(CASTLE)
    castle((CASTLE[0], CASTLE[1] + 0.6, z + 0.6), 10.5, STONE, BROWN)
    # 雪山の、大かがり火の鉢
    z = at(FIRE)
    lathe('bowl', [(1.5, 0), (1.1, 0.5), (0.85, 2.0), (1.2, 2.7), (3.3, 4.3), (3.7, 4.9), (3.4, 4.95), (2.6, 4.2), (0.02, 3.9)], 28, STONE, (*FIRE, z), 0, 0.06)
    for k in range(6):
        t = math.tau * k / 6
        blocks('claw', [((FIRE[0] + 3.0 * math.cos(t), FIRE[1] + 3.0 * math.sin(t), z + 2.0), (0.5, 0.42, 4.6), t, (0, 0.30))], STONE, 0.05, 0.03)
    flame = tinted('flame', 0.5, 2.2)
    petals, cells, tones = [], [], []
    for k in range(46):
        t, r, tall = rng.uniform(0, math.tau), 2.3 * rng.uniform(0, 1) ** 0.6, rng.uniform(1.8, 5.2)
        tall *= 1.15 - r / 3.4
        px, py = FIRE[0] + r * math.cos(t), FIRE[1] + r * math.sin(t)
        base = len(petals)
        w, face, sway = 0.55 * rng.uniform(0.7, 1.2), rng.uniform(0, math.pi), rng.uniform(-0.6, 0.6)
        for q, half in ((0, 0.6), (0.3, 1.0), (0.62, 0.62), (0.85, 0.25), (1.0, 0.02)):
            for side in (-1, 1):
                petals.append((px + side * w * half * math.cos(face) + sway * q * q, py + side * w * half * math.sin(face), z + 4.1 + tall * q))
        for s in range(4):
            cells.append((base + s * 2, base + s * 2 + 1, base + s * 2 + 3, base + s * 2 + 2))
            tones.append(((1.0, 0.62, 0.16), (1.0, 0.44, 0.08), (0.92, 0.28, 0.05), (0.75, 0.17, 0.04))[s])
    quick_mesh('flame', np.array(petals), np.array(cells), flame, np.array(tones), 11)
    # 道：点々と続く
    dots = []
    for path in ([LAKE, (-44, 3), (-37, -2), (-27, -8), (-14, -18), ARENA], [(-37, -2), (-46, -14), (-46, -27)], [(-44, 3), (-50, 18), (-47, 30), ALTAR], [(-27, -8), (-12, -4), (-3, 8), (4, 18), FIRE]):
        p = np.array(path, float)
        for s in range(len(p) - 1):
            long_ = np.linalg.norm(p[s + 1] - p[s])
            for t in np.arange(0, 1, 1.15 / long_):
                q = p[s] + (p[s + 1] - p[s]) * t
                q = q + 1.3 * np.array((float(d(q[0] / 7, q[1] / 7)), float(d(q[0] / 7 + 9, q[1] / 7))))
                if min(np.hypot(*(q - np.array(s_))) for s_ in PLACES) > 5.6 and at(q) > 0.3:
                    dots.append(((q[0], q[1], at(q) + 0.10), (0.46, 0.46, 0.30), rng.uniform(0, 3), (0, 0)))
    blocks('road', dots, BROWN, 0.12, 0.02)
    lamp('SUN', 3.6, (1.0, 0.94, 0.82), (-60, 40, 62), (0, 0, 0), math.radians(6))
    kit.sky(((0.0, (0.80, 0.80, 0.78)), (1.0, (0.72, 0.76, 0.80))), 0.62)
    look = (0, -math.cos(RISE), math.sin(RISE))
    aim = (5.0, 0, LIFT)
    ink.camera((aim[0], look[1] * 200, look[2] * 200 + LIFT), aim, SPAN, size)
    ink.film(folder / 'map.exr', samples)


def spots():
    """場所を、絵の上の割合（左上が 0）へ。印を置く高さは、地面のすぐ上"""
    for name, p in zip(('lake', 'arena', 'altar', 'castle', 'fire', 'tree'), (*PLACES, TREE)):
        z = max(float(high(np.array(p[0]), np.array(p[1]))), 1.0)
        print('SPOT', name, round((p[0] - 5.0) / SPAN + 0.5, 4), round(0.5 - (p[1] * math.sin(RISE) + (z - LIFT) * math.cos(RISE)) / (SPAN * 9 / 16), 4))


def spread(mask, most):
    """マスクまでの、おおよその距離（画素）。飛び石で広げる（half の大きさで計算する）"""
    h, w = mask.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.int32)
    by, bx = np.where(mask, yy, -99999), np.where(mask, xx, -99999)
    best = np.where(mask, 0, 1 << 30).astype(np.int64)
    jump = 1 << int(math.ceil(math.log2(most)))
    while jump:
        for dy in (-jump, 0, jump):
            for dx in (-jump, 0, jump):
                if not dy and not dx:
                    continue
                cy, cx = np.roll(by, (dy, dx), (0, 1)), np.roll(bx, (dy, dx), (0, 1))
                far_ = (cy - yy).astype(np.int64) ** 2 + (cx - xx).astype(np.int64) ** 2
                closer = far_ < best
                best, by, bx = np.where(closer, far_, best), np.where(closer, cy, by), np.where(closer, cx, bx)
        jump >>= 1
    return np.sqrt(best)


def paint():
    colour, normal, depth, index = ink.read(folder / 'map.exr')
    h, w = depth.shape
    k = w / 2560
    v, u = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = u / h, v / h
    # 羊皮紙：広いしみと、折り目
    stain = a.fbm(u * 1.5, v * 1.5, 4) + 0.35 * b.fbm(u * 5, v * 5, 3)
    paper = np.array((0.800, 0.700, 0.492), np.float32) + stain[..., None] * np.array((0.085, 0.095, 0.095), np.float32)
    for at_, flat in ((0.42, u), (0.86, u), (1.30, u), (0.52, v)):
        gap = (flat - at_ - 0.002 * c((v if flat is u else u) * 9, 3.3)) * 1440
        paper = paper * (1 - 0.055 * np.exp(-(gap / 5) ** 2) + 0.03 * np.exp(-((gap - 9) / 9) ** 2))[..., None]
    land = (index != 9) & (depth < 1e4)
    glow = index == 1
    c_ = ink.tone(colour[..., :3], 0.86)
    lum = c_ @ np.array([0.3, 0.59, 0.11], np.float32)
    soft = ink.blur(land.astype(np.float32), max(1, round(1.2 * k)))
    # 坂を下る向きの、けば（地図の山の陰影の線）。むらを、坂の向きへ流して作る
    grade = np.hypot(normal[..., 0], normal[..., 1])
    slope = grade / np.maximum(normal[..., 2], 0.08)
    fx = normal[..., 0] / np.maximum(grade, 1e-4)
    fy = -(normal[..., 1] / np.maximum(grade, 1e-4) * math.sin(RISE) - slope * math.cos(RISE))
    size_ = np.maximum(np.hypot(fx, fy), 1e-4)
    fx, fy = ink.blur((fx / size_ * land).astype(np.float32), 2), ink.blur((fy / size_ * land).astype(np.float32), 2)
    seeds = np.random.default_rng(2).random((h, w), np.float32)
    seeds = ink.blur(seeds, 1)
    flow, reach = seeds.copy(), max(6, round(11 * k))
    for side in (-1, 1):
        px, py = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
        for _ in range(reach):
            i, j = np.clip(py.round().astype(int), 0, h - 1), np.clip(px.round().astype(int), 0, w - 1)
            px, py = px + side * fx[i, j], py + side * fy[i, j]
            flow += seeds[np.clip(py.round().astype(int), 0, h - 1), np.clip(px.round().astype(int), 0, w - 1)]
    flow = (flow - flow.mean()) / flow.std()
    plain = (index == SOLID) & land
    dense = ink.smooth(slope, 0.35, 1.5) * np.clip(1.25 - lum * 1.15, 0.12, 1)
    hatch = ink.smooth(flow, 1.55 - 2.3 * dense, 2.0 - 2.3 * dense) * ink.smooth(slope, 0.22, 0.55) * plain
    # 物の輪郭と、尾根の線
    line = ink.lines(normal, depth, index, colour[..., 3], max(1, round(1.4 * k)), 0.62, 0.55)
    # 大樹の葉と炎は、すき間を埋めた 1 つの形にして、輪郭だけを引く
    whole = ink.smooth(ink.blur(glow.astype(np.float32), max(1, round(4.5 * k))), 0.18, 0.40)
    whole = ink.blur(whole.astype(np.float32), max(1, round(1.6 * k)))
    line = np.where(index == 11, line * 0.3, line)
    line = np.where(whole > 0.03, np.where(index == 10, line, 0) * (1 - ink.smooth(whole, 0.3, 0.7)), line)
    line = np.maximum(line, np.exp(-((whole - 0.5) / 0.20) ** 2) * 0.85)
    hatch = hatch * (1 - ink.smooth(whole, 0.2, 0.5))
    line[:3], line[-3:], line[:, :3], line[:, -3:] = 0, 0, 0, 0
    edge = np.abs(soft - ink.blur(land.astype(np.float32), max(2, round(3 * k))))
    # 海：岸に沿った波の線。沖へ行くほど、薄く、間が空く
    half = land[::2, ::2]
    away = np.repeat(np.repeat(spread(half, 160), 2, 0), 2, 1)[:h, :w] * 2 / k
    away = ink.blur(away.astype(np.float32), 2) + 3.5 * d.fbm(u * 16, v * 16, 3)
    waves = np.zeros((h, w), np.float32)
    for at_, much in ((9, 0.75), (20, 0.55), (34, 0.40), (52, 0.27), (74, 0.17), (100, 0.10)):
        waves = np.maximum(waves, much * np.exp(-((away - at_) / 1.35) ** 2))
    waves *= ~land
    sepia = np.array((0.205, 0.130, 0.072), np.float32)

    def finish(c, wash):
        c = np.clip(c, 0, 1)
        drawn = np.clip(np.maximum.reduce([hatch * 0.72, line * 0.92, np.clip(edge * 2.4, 0, 1) * 0.75 * ~glow, waves * (0.85 if wash else 0.7)]), 0, 1)[..., None]
        return np.clip(c * (1 - drawn) + sepia * drawn, 0, 1)
    # インク画：紙の色のまま、陰だけを薄く塗る
    shade = np.where(land, 0.60 + 0.52 * lum, 1.0)
    shade = ink.kuwahara(np.repeat(np.clip(shade, 0, 1)[..., None], 3, -1).astype(np.float32), max(2, round(4 * k)))
    bare = paper * shade * np.where(land, 1.0, 0.985 - 0.10 * np.exp(-away / 38))[..., None]
    ink.save(folder / 'map-ink.png', finish(bare, False))
    # 水彩：土地の色をのせる。海は、岸のそばだけ青緑に染める
    # 大樹は、葉の 1 枚ずつではなく、光のかたまりとして塗る
    crown = ink.kuwahara(ink.blur(np.where(glow[..., None], c_, 0).astype(np.float32), max(1, round(3 * k))) / np.maximum(ink.blur(glow.astype(np.float32), max(1, round(3 * k))), 0.05)[..., None], max(3, round(7 * k)))
    crown = np.clip((crown - 0.42) * 1.5 + 0.42, 0, 1) * np.array((1.0, 0.90, 0.66), np.float32)
    fill = ink.smooth(whole, 0.35, 0.65)[..., None]
    c_ = ink.kuwahara(np.clip(c_, 0, 1).astype(np.float32), max(2, round(4 * k)))
    c_ = c_ * (1 - fill) + crown * fill
    soft = np.maximum(soft, fill[..., 0])
    full = paper * (1 - 0.80 * soft[..., None]) + (c_ * 0.92 + 0.10 * paper) * 0.80 * soft[..., None]
    teal = np.array((0.335, 0.470, 0.440), np.float32)
    bath = (0.74 * np.exp(-away / 46) + 0.10)[..., None] * (1 - soft[..., None])
    full = full * (1 - bath) + teal * paper * 1.32 * bath
    wood = ink.blur((index == 10).astype(np.float32), 1)[..., None]
    full = full * (1 + wood * np.array((0.34, 0.16, -0.18), np.float32))
    bright = c_ * (glow | (index == 11))[..., None]
    for r, much in ((14, 0.10), (60, 0.24)):
        full = full + ink.blur(bright, max(1, round(r * k))) * much
    ink.save(folder / 'map.png', finish(full, True))
    print('PAINTED map', w, h)


if 'paint' not in rest:
    build()
spots()
paint()
