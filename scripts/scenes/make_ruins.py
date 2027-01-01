"""
ゼルダの世界の遺跡：記事の一覧を彫りこんだ石の壁（slab）と、章の塔（tower）。彫り方は reliefs.py。
原作の建物は写さず、標志のうさぎの石像と同じ言葉で作る：両端に耳（片方は巻いた耳、片方は折れた耳）、真ん中にばつの目、足もとから目へ集まる、光る溝。
"""
import math

import numpy as np

from heap import Heap, R, T
from kit import arguments, start
from reliefs import LINE, STONE, along, block, boss, circle, disc, ear, eye, loaf, node, oval, rail, ridge, sides, stream, web

# 画面の部品をぴったり重ねる面（src/lib/stage/zelda/ruins.ts の WALL_W・WALL_H と同じ。面は y = 0）
WIDE, HIGH = 8.9, 5.0


def skins(h, *more):
    # まとめるときに、同じ質感として 1 つにされないよう、荒さを変えておく
    for k, key in enumerate((STONE, LINE, *more)):
        h.skin(key, rough=1.0 - k * 0.1, vary=0.0)


def slab():
    h, rng = Heap(11), np.random.default_rng(11)
    skins(h, 'face')
    half = WIDE / 2
    # 文章の乗る面：静かな、1 枚の石
    block(h, (-half - 0.35, 0.03, -0.9), (half + 0.35, 0.55, HIGH + 0.3), rng, chips=0, key='face', step=1.2)
    edge, sill, top, cap = half + 0.13, HIGH + 0.10, HIGH + 0.84, HIGH + 1.04
    post, lintel = -0.24, -0.31
    for s in (-1, 1):
        x = s * (edge + 0.37)
        # 柱：3 つの石
        for lo, hi in ((0.42, 1.95), (1.95, 3.60), (3.60, sill)):
            block(h, (x - 0.37, post, lo + 0.006), (x + 0.37, 0.62, hi - 0.006), rng, chips=3)
        # 台座：2 段
        block(h, (x - 0.60, post - 0.24, -0.9), (x + 0.58, 0.85, 0.20), rng, chips=3, cut=(0.06, 0.22))
        block(h, (x - 0.47, post - 0.11, 0.20), (x + 0.48, 0.74, 0.43), rng, chips=3)
        # 柱の溝：足もとから、上のうず巻きへ
        foot = np.stack([np.full(30, x), np.linspace(0.80, sill - 0.02, 30)], -1)
        marks = [(0.0, 0.13), (1.55, 0.10), (3.05, 0.10)]
        rail(h, foot, post)
        for at, r in marks:
            node(h, x, 0.80 + at, post, r)
        fine = np.stack([np.full(70, x), np.linspace(0.62, sill - 0.04, 70)], -1)
        for off in (0.185, 0.245, 0.305):
            for side in (-1, 1):
                ridge(h, stream(fine, off * side, [(at + 0.18, r) for at, r in marks]), post)
    # 横の石：5 つ
    joints = [-half - 1.05, -3.35, -1.15, 1.20, 3.30, half + 1.05]
    for a, b in zip(joints, joints[1:]):
        block(h, (a + 0.006, lintel, sill), (b - 0.006, 0.70, top), rng, chips=2)
    # いちばん上の、ふぞろいな笠石
    joints = [-half - 1.17, -4.20, -2.45, -0.80, 0.95, 2.70, 4.25, half + 1.17]
    for a, b in zip(joints, joints[1:]):
        block(h, (a + 0.008, lintel - 0.10 - rng.uniform(0, 0.03), top), (b - 0.008, 0.80, cap + rng.uniform(-0.03, 0.03)), rng, chips=3, cut=(0.04, 0.15))
    level, outer = (sill + top) / 2, edge + 0.37
    for s in (-1, 1):
        # うず巻きの台
        disc(h, s * outer, level - 0.02, lintel, 0.44, 0.10, rim=0.07)
        rail(h, circle(s * outer, level - 0.02, 0.290, 56, start=-90, turn=s * 560, end=0.075), lintel - 0.062, 0.72, skirt=False)
        node(h, s * outer, level - 0.02, lintel - 0.062, 0.085)
        # 横の溝：うず巻きから、真ん中の目へ
        run = np.stack([s * np.linspace(outer - 0.43, 0.47, 40), np.full(40, level)], -1)
        rail(h, run, lintel)
        marks = [(1.35, 0.10), (2.80, 0.10)]
        for at, r in marks:
            node(h, s * (outer - 0.43 - at), level, lintel, r)
        fine = np.stack([s * np.linspace(outer - 0.40, 0.40, 110), np.full(110, level)], -1)
        for off in (0.180, 0.235, 0.290):
            for side in (-1, 1):
                ridge(h, stream(fine, off * side, [(-0.45, 0.40), *[(at + 0.03, r) for at, r in marks], (outer - 0.40, 0.42)]), lintel)
    eye(h, 0, level + 0.02, lintel - 0.02, 0.47, 0.12)
    # 左は、巻いた耳。右は、先の折れた、まっすぐな耳
    base = level + 0.40
    curl = np.concatenate([np.stack([np.linspace(0.0, 0.03, 8), np.linspace(-0.25, 0.20, 8)], -1)[:-1], circle(-0.215, 0.20, 0.245, 44, start=0, turn=440, end=0.055)])
    wide = np.interp(np.linspace(0, 1, len(curl)), (0, 0.2, 0.55, 1), (0.150, 0.142, 0.092, 0.030))
    ear(h, curl + (-outer + 0.06, base), wide, lintel - 0.16, 0.34)
    rise = np.linspace(0, 1, 16)
    tall = np.stack([0.02 + 0.20 * rise ** 1.6, -0.25 + 0.98 * rise], -1)
    ear(h, tall + (outer - 0.06, base), 0.150 + 0.045 * np.sin(rise * 2.5) - 0.045 * rise, lintel - 0.16, 0.34, broken=True)
    # 枠から欠け落ちた石が、足もとに半分埋まっている
    for x, y, size, turn, lean_ in ((-5.55, -0.95, 0.46, 24, 14), (-6.25, -0.45, 0.62, -18, -9), (-4.95, -1.05, 0.20, 50, 20), (5.75, -0.90, 0.52, -30, 11), (6.45, -0.30, 0.66, 12, -14), (-6.9, 0.35, 0.34, 40, 8), (5.05, -1.10, 0.22, 65, -18), (-2.6, 1.2, 0.70, 15, 10), (1.9, 1.3, 0.62, -25, -8)):
        with h.at(T(x, y, 0.02), R('Z', turn), R('X', lean_)):
            block(h, (-size * 0.62, -size * 0.45, -size * 0.55), (size * 0.62, size * 0.45, size * 0.42), rng, chips=4, soft=0.035, crook=size * 0.05, cut=(size * 0.10, size * 0.34), inset=0.05, step=9)
    h.send('zelda-slab', far=0.42, depth=0.88, floor=0.0, angle=40, samples=96, size=900)


# 塔の段（半分の幅, 下, 上, 欠けの数）。下ほど太く、継ぎ目ごとに、少し張り出した輪をはさむ
STEPS = ((8.3, -4.0, 1.1, 3), (7.1, 1.1, 2.2, 3), (5.6, 2.2, 9.0, 1), (6.3, 9.0, 10.3, 4), (4.7, 10.3, 15.1, 2), (4.65, 15.1, 19.8, 2), (5.5, 19.8, 21.3, 4), (4.2, 21.3, 25.5, 2), (4.15, 25.5, 29.0, 2), (4.2, 29.0, 32.0, 1))
# 足もとの台の、正面の形：両端がうず巻きになって、肩が塔へ上っていく（標志の台座と同じ）
FOOT = [(-9.9, -2.0), (9.9, -2.0), (9.95, 3.4), (9.55, 4.7), (8.6, 5.55), (7.4, 5.75), (6.35, 6.2), (5.5, 7.1), (4.9, 8.9)]
# 肩：首から斜めに下りて、塔の幹へ戻る
BUST = [(-4.9, 31.4), (4.9, 31.4), (6.2, 32.0), (6.7, 33.0), (6.4, 34.2), (5.3, 35.3), (4.1, 36.2), (3.5, 37.2), (3.3, 39.0)]
CHEST, FACE, EYES = 34.1, 42.6, (2.45, 42.9)
mirrored = lambda half: half + [(-x, z) for x, z in half[:1:-1]]


def tower():
    """標志のうさぎの石像を、見上げるほどの高さに積み上げた塔。正面だけに彫る（いつも正面から見る）"""
    h, rng, k = Heap(23), np.random.default_rng(23), 4.6
    skins(h)
    for half, lo, hi, chips in STEPS:
        block(h, (-half, -half, lo + 0.03), (half, half, hi - 0.03), rng, chips=chips, soft=0.17, crook=0.05, cut=(0.3, 1.0), inset=0.4, step=6, corners=half * 0.36)
    # 足もとの台
    front = -6.6
    loaf(h, mirrored(FOOT), 1.0, -front + 1.0, ((0, 0, 0.8, 0), (0, 0.97, 0.95, 0.4), (0.17, 1, 1, 1), (0.5, 1, 1, 0.1)))
    for s in (-1, 1):
        disc(h, s * 7.5, 3.25, front, 1.95, 0.40, rim=0.30)
        rail(h, circle(s * 7.5, 3.25, 1.42, 48, start=90, turn=-s * 560, end=0.30), front - 0.25, k * 0.72, skirt=False)
        slope = np.array([(7.5, 5.15), (6.6, 5.4), (5.6, 6.0), (4.8, 6.9), (4.2, 8.0), (3.6, 8.45), (2.6, 8.5), (1.2, 8.5)])
        rail(h, slope * (s, 1), front, k * 0.8)
        # 扉の枠
        block(h, (s * 1.35, front - 0.55, 0.9), (s * 2.35, front + 0.3, 5.6), rng, chips=1, soft=0.10, cut=(0.15, 0.4), inset=0.25, step=9)
    block(h, (-2.75, front - 0.75, 5.5), (2.75, front + 0.3, 6.7), rng, chips=2, soft=0.12, cut=(0.15, 0.5), inset=0.25, step=9)
    h.add(STONE, [(-1.5, front - 0.02, 1.0), (1.5, front - 0.02, 1.0), (1.5, front - 0.02, 5.6), (-1.5, front - 0.02, 5.6)], [(0, 1, 2, 3)], None, False, np.array([(0.16, 0, 0)] * 4))
    for i in range(6):
        block(h, (-2.9 - i * 0.18, front - 2.3 - i * 0.62, -3), (2.9 + i * 0.18, front + 0.2, 1.05 - i * 0.30), rng, chips=1, soft=0.05, cut=(0.1, 0.3), inset=0.15, step=9)
    # 幹の光：段ごとに、面の高さへ乗り替えながら上る
    up = lambda lo, hi: np.stack([np.zeros(12), np.linspace(lo, hi, 12)], -1)
    for half, lo, hi in ((6.6, 6.9, 9.0), (4.7, 10.35, 19.75), (4.2, 21.35, 31.6)):
        rail(h, up(lo, hi), -half, k)
        marks = [(z - lo, 0.75) for z in np.arange(lo + 4.6, hi - 2.5, 4.6)]
        for at, r in marks:
            node(h, 0, lo + at, -half, r, k)
        if hi - lo > 5:
            fine = np.stack([np.zeros(50), np.linspace(lo + 0.3, hi - 0.3, 50)], -1)
            for off in (1.15, 1.62):
                for side in (-1, 1):
                    ridge(h, stream(fine, off * side, [(at, r + 0.45) for at, r in marks], 0.5), -half, k)
    for half, z, r in ((6.3, 9.65, 1.0), (5.5, 20.55, 0.95)):
        node(h, 0, z, -half, r, k)
    # 肩と、胸の光
    breast, flat = -5.3, -4.9
    edge = ((0, 0, 0.85, 0), (0, 0.80, 1, 0), (0.20, 0.94, 1, 0.8), (0.55, 1.0, 1, 0.6), (0.9, 1.0, 1, 0))
    # 頭：小石のように丸い
    wide, high = 6.3, 5.15
    shell = ((0, 0, 0.95, 0), (0.12, 0.34, 1, 0), (0.42, 0.62, 1, 0), (0.86, 0.82, 1, 0.3), (1.36, 0.94, 1, 0.7), (1.80, 1.0, 1, 0.5), (2.05, 1.0, 1, 0))
    for turn in (0, 180):
        with h.at(R('Z', turn)):
            loaf(h, mirrored(BUST), 0.0, -breast, edge)
            loaf(h, oval(0, FACE, wide, high, 40), 0.0, -flat, shell)
    disc(h, 0, CHEST, breast, 1.75, 0.45, rim=0.30)
    node(h, 0, CHEST, breast - 0.3, 1.1, k * 1.2)
    for s in (-1, 1):
        x, z = s * EYES[0], EYES[1]
        eye(h, x, z, flat, 1.80, 0.55, k * 1.12)
        rail(h, [(x, z + 1.75), (x + s * 0.05, z + 2.3), (x + s * 0.12, z + 3.0)], flat, k)
        # 目から、胸へ下りる光
        rail(h, [(x, z - 1.75), (x * 0.97, z - 2.4), (x * 0.86, z - 3.1), (x * 0.66, z - 3.8), (x * 0.48, z - 4.3)], flat, k)
        # 口
        ridge(h, circle(s * 0.46, FACE - 2.25, 0.46, 10, start=180 if s > 0 else 0, turn=s * 170), flat, k * 1.7)
    # 左は、外へ巻いた耳。右は、先の折れた、まっすぐな耳
    base = FACE + 3.0
    curl = np.concatenate([np.stack([np.linspace(-2.75, -2.35, 7), np.linspace(base, 50.6, 7)], -1)[:-1], circle(-5.0, 50.6, 2.65, 40, start=0, turn=430, end=0.62)])
    ear(h, curl, np.interp(np.linspace(0, 1, len(curl)), (0, 0.2, 0.55, 1), (1.42, 1.34, 0.92, 0.34)), -3.3, 2.6, k)
    rise = np.linspace(0, 1, 9)
    ear(h, np.stack([2.7 + 1.7 * rise ** 1.3, base + 10.6 * rise], -1), 1.40 + 0.28 * np.sin(rise * 2.6) - 0.35 * rise, -3.3, 2.6, k, broken=True)
    # 折れた先は、小さな石になって、空へほどける
    for x, z, y, size in ((4.0, 57.6, -2.4, 0.95), (5.5, 57.9, -1.6, 0.70), (4.9, 59.2, -2.0, 0.62), (6.5, 59.0, -1.2, 0.46), (5.9, 60.6, -1.9, 0.50), (7.3, 60.3, -1.5, 0.34), (6.9, 61.9, -1.8, 0.30), (4.4, 60.9, -1.1, 0.34)):
        block(h, (x - size / 2, y - size / 2, z - size / 2), (x + size / 2, y + size / 2, z + size / 2), rng, chips=1, soft=0.05, crook=size * 0.08, cut=(0.05, 0.2), inset=0.1, step=9)
    h.send('zelda-tower', far=4.5, depth=0.85, floor=0.0, angle=40, samples=96, size=900)


def afar():
    """遠くに立つ、ほかの塔。輪郭と、光る線だけを残した、軽い形"""
    h = Heap(23)
    skins(h)
    plain = (1.0, 0.0, 0.15)
    for half, lo, hi in ((8.0, -4.0, 2.2), (5.6, 2.2, 9.0), (6.3, 9.0, 10.3), (4.7, 10.3, 19.8), (5.5, 19.8, 21.3), (4.2, 21.3, 32.0)):
        c = half * 0.64
        ring = np.array([(-c, -half), (c, -half), (half, -c), (half, c), (c, half), (-c, half), (-half, c), (-half, -c)])
        web(h, STONE, np.stack([np.column_stack([ring, np.full(8, z)]) for z in (lo, hi)] + [np.tile((0, 0, hi), (8, 1))]), plain, True)
    loaf(h, mirrored(FOOT), 1.0, 7.6, ((0, 0, 1, 0), (0, 1, 1, 0.2)))
    for turn in (0, 180):
        with h.at(R('Z', turn)):
            loaf(h, mirrored(BUST), 0.0, 5.3, ((0, 0, 1, 0), (0, 1, 1, 0.2)))
            loaf(h, oval(0, FACE, 6.3, 5.15, 16), 0.0, 4.9, ((0, 0, 1, 0), (0.42, 0.62, 1, 0), (1.80, 1.0, 1, 0.3)))
    line = lambda path, y, w=0.42: along(h, LINE, path, y, ((w, 0.5, 1, 1, 1), (-w, 0.5, 1, 1, 1)))
    for lo, hi, y in ((6.9, 10.3, -6.6), (10.3, 21.3, -5.5), (21.3, 31.6, -4.2)):
        line([(0, lo), (0, hi)], y)
    boss(h, 0, CHEST, -5.3, ((1.5, 0.5, 1, 1, 1), (0, 0.5, 1, 1, 1)), 10, LINE)
    for s in (-1, 1):
        x, z = s * EYES[0], EYES[1]
        line(circle(x, z, 1.35, 12), -4.9, 0.30)
        line([(x - 0.75, z - 0.75), (x + 0.75, z + 0.75)], -4.9, 0.26)
        line([(x - 0.75, z + 0.75), (x + 0.75, z - 0.75)], -4.9, 0.26)
        line([(x * 0.97, z - 1.6), (x * 0.66, z - 3.8), (x * 0.3, CHEST + 1.3)], -5.3)
        line([(s * 7.5, 5.15), (s * 5.6, 6.0), (s * 4.2, 8.0), (s * 1.2, 8.5)], -6.6)
        line(circle(s * 7.5, 3.25, 1.5, 10), -6.6, 0.35)
    curl = np.concatenate([[(-2.75, FACE + 3.0), (-2.35, 50.6)], circle(-5.0, 50.6, 2.65, 12, start=20, turn=400, end=0.8)])
    for path, wide in ((curl, np.interp(np.linspace(0, 1, len(curl)), (0, 0.3, 1), (1.4, 1.2, 0.4))), (np.array([(2.7, FACE + 3.0), (4.4, 56.2)]), np.array([1.4, 1.3]))):
        path, _, left = sides(path)
        rim = np.stack([path + left * wide[:, None], path - left * wide[:, None]], 1)
        box = np.stack([np.column_stack([rim[:, i], np.full(len(path), y)])[:, (0, 2, 1)] for i, y in ((0, -0.7), (0, -3.3), (1, -3.3), (1, -0.7))], 1)
        web(h, STONE, box, plain, True)
        line(path, -3.3, 0.34)
    h.send('zelda-afar', far=4.5, depth=0.7, floor=0.0, angle=40, samples=32, size=500)


start()
MADE = dict(slab=slab, tower=tower, afar=afar)
for name in arguments() or MADE:
    MADE[name]()
