"""
ELDEN RING の世界の場面。崩れた聖堂の立つ丘から、湖の向こうの黄金の大樹を望む。ほかの人の素材は使わず、ぜんぶ式と手で組む。
使い方: blender -b --factory-startup -P scripts/scenes/ring_land.py -- 場面 横の画素数 書き出し先.exr [サンプル数]
場面は、vista（表紙：丘の上の旅人と大樹。vista-tall は縦長の画面の分）・rest（聖堂の中の祝福。奥のアーチから大樹が見える）・gate（霧のかかった大きなアーチ）・den（gate の、左の壁が消えたところ。組み方は ring_den.py）・floor（石畳）・tree（お礼：大樹の足もと）
仕上げは ring_paint.py
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))

import ink
import kit
from goldtree import golden_tree
from hextech import blocks, lathe, painted, tag
from kit import lamp, light_material
from ring_kit import Noise, boulders, bridge, castle, fan, far, forest, grass, ground, rng, sigil, spire, standing, statue, step, traveller, voussoirs, wall

shot, wide, out, *rest = kit.arguments()
wide = int(wide)
kit.start()
one, two, three = Noise(3), Noise(8), Noise(21)
FLOOR = -34.0
TREE = (124.0, 418.0)
CASTLE = (2.0, 352.0)


def hill(x, y):
    """足もとの丘。北側が、崖になって落ちる"""
    edge = 7.0 + 2.6 * one(x * 0.16, y * 0.02 + 3) + 1.0 * two(x * 0.5, 0.4)
    side = np.maximum(np.abs(x + 2) - 34, 0) * 0.5
    fall = step(y + side, edge, edge + 5.5 + 3 * two(x * 0.2, y * 0.2))
    # 左は低く、右は聖堂の跡へ向かって高い。旅人の立つ所は、小さな岩の張り出し
    top = 0.42 * one.fbm(x * 0.13, y * 0.13, 3) + 0.12 * two(x * 0.6, y * 0.6) - 0.05 * np.maximum(y + 4, 0) - 1.5 * step(-x, 2.5, 13) + 1.15 * step(x, 5.5, 11.5)
    top = top + 0.62 * np.exp(-((x - 2.5) ** 2 / 5.5 + (y - 1.6) ** 2 / 9))
    return top, fall


def high(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    valley = FLOOR + 5 + 16 * one.fbm(x / 210, y / 210, 5) + 2.2 * two.fbm(x / 34, y / 34, 4)
    # 台地：急な崖で、平らな所が持ち上がる
    mesa = step(three.fbm(x / 170 + 5, y / 170, 4), 0.10, 0.17)
    valley = valley + mesa * (15 + 5 * two(x / 60, y / 60))
    # 湖
    lake = np.exp(-(((x - 78) / 150) ** 2 + ((y - 268) / 92) ** 2) ** 2)
    valley = valley * (1 - lake) + (FLOOR - 5 + 3.4 * two.fbm(x / 40, y / 40, 3)) * lake
    # 城の岩と、大樹の島
    rock = np.exp(-((np.hypot(x - CASTLE[0], (y - CASTLE[1]) * 1.1) / (46 + 7 * two(x / 21, y / 21))) ** 6))
    valley = valley * (1 - rock) + (FLOOR + 24 + 2 * two(x / 12, y / 12)) * rock
    isle = np.exp(-((np.hypot(x - TREE[0], y - TREE[1]) / 105) ** 4))
    valley = valley * (1 - isle) + (FLOOR + 7 + 5 * one.fbm(x / 60, y / 60, 4)) * isle
    # 遠くの山
    away = step(np.hypot(x, y), 480, 1250)
    valley = valley + away * (three.ridge(x / 430, y / 430 + 2, 6) * 330 - 40)
    top, fall = hill(x, y)
    near = step(np.hypot(x, y + 8), 150, 60)
    fall = 1 - (1 - fall) * near
    crag = 3.4 * two.ridge(x / 7, y / 7, 4) * 4 * fall * (1 - fall)
    return top * (1 - fall) + valley * fall + crag


STONE = painted('stone', (0.020, 0.022, 0.018), (0.215, 0.205, 0.165), (0.52, 0.48, 0.36), 0.9, vary=0.30, grain=(1.1, 1.1, 1.1))
OLD = painted('old', (0.012, 0.016, 0.013), (0.130, 0.132, 0.105), (0.36, 0.34, 0.25), 0.9, vary=0.34, grain=(1.3, 1.3, 1.3))
FAR = far(painted('far', (0.030, 0.032, 0.024), (0.200, 0.185, 0.140), (0.46, 0.41, 0.29), 0.95, edge=0.05, vary=0.18, grain=(0.12, 0.12, 0.12)), 7)
ROOF = far(painted('roof', (0.020, 0.024, 0.022), (0.075, 0.085, 0.072), (0.22, 0.21, 0.15), 0.85, edge=0.05, vary=0.1, grain=(0.2, 0.2, 0.2)), 7)
CLOTH = painted('cloth', (0.030, 0.010, 0.006), (0.150, 0.046, 0.026), (0.40, 0.17, 0.08), 0.95, edge=0.02, vary=0.0, grain=(3, 3, 1.2))
DARK = painted('dark', (0.012, 0.010, 0.008), (0.060, 0.045, 0.030), (0.30, 0.20, 0.09), 0.6, 0.3, edge=0.01, vary=0.0)
STEEL = painted('steel', (0.014, 0.014, 0.013), (0.050, 0.050, 0.047), (0.34, 0.30, 0.21), 0.5, 0.6, edge=0.01, vary=0.0)
LAND = ground('land', (0.160, 0.140, 0.042), (0.120, 0.110, 0.088), (0.290, 0.225, 0.062), 0.80, 0.12, 0.045, 0.5, 2.2)
NEAR = ground('near', (0.110, 0.105, 0.036), (0.125, 0.115, 0.092), (0.190, 0.160, 0.052), 0.70, 0.16, 0.9, 0.42, 0.10)
DRY = [((0.020, 0.024, 0.008), (0.215, 0.175, 0.050)), ((0.016, 0.022, 0.008), (0.120, 0.120, 0.036)), ((0.030, 0.026, 0.010), (0.340, 0.260, 0.090))]
WOOD = [(0.045, 0.058, 0.026), (0.070, 0.074, 0.028), (0.110, 0.092, 0.030), (0.034, 0.050, 0.030)]


def water():
    import bpy
    m = bpy.data.materials.new('water')
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.010, 0.016, 0.014, 1)
    b.inputs['Roughness'].default_value = 0.10
    where, stretch, noise, relief = (n.new(f'ShaderNode{k}') for k in ('TexCoord', 'Mapping', 'TexNoise', 'Bump'))
    stretch.inputs['Scale'].default_value = (0.10, 0.34, 1)
    noise.inputs['Detail'].default_value = 3
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = 0.10, 1.0
    link(where.outputs['Object'], stretch.inputs[0])
    link(stretch.outputs[0], noise.inputs['Vector'])
    link(noise.outputs[0], relief.inputs['Height'])
    link(relief.outputs[0], b.inputs['Normal'])
    tag(kit.mesh('water', [(-900, 60, FLOOR), (900, 60, FLOOR), (900, 900, FLOOR), (-900, 900, FLOOR)], [(0, 1, 2, 3)], [m]), 4)


def scatter(count, x0, x1, y0, y1, keep):
    p = np.stack([rng.uniform(x0, x1, count), rng.uniform(y0, y1, count)], 1)
    return p[keep(p[:, 0], p[:, 1]) > rng.uniform(0, 1, count)]


def country(eye, spread_=46, cells=(900, 760)):
    """谷・湖・森・城・石橋"""
    fan('land', high, eye, 14, 2400, spread_, cells, LAND)
    water()

    def woods(x, y):
        z = high(x, y)
        flat = np.abs(high(x + 2, y) - z) + np.abs(high(x, y + 2) - z)
        return (z > FLOOR + 1) * (flat < 1.9) * step(one.fbm(x / 60 + 9, y / 60, 3), -0.06, 0.22) * (np.hypot(x - CASTLE[0], y - CASTLE[1]) > 42) * (np.hypot(x - TREE[0], y - TREE[1]) > 46)
    near = scatter(26000, -260, 330, 60, 470, woods)
    forest(high, near, rng.uniform(4.5, 11, len(near)), WOOD)
    castle((*CASTLE, FLOOR + 25), 74, FAR, ROOF)
    bridge((CASTLE[0] - 40, CASTLE[1] - 8), (CASTLE[0] - 226, CASTLE[1] - 40), high, FLOOR + 22, 14.5, FAR, gaps=(8,))
    # 谷に散らばる、崩れた塔と柱
    for x, y, r, t in ((-88, 210, 4.4, 23), (-150, 265, 5.2, 30), (-66, 300, 3.6, 19), (176, 236, 4.0, 20), (214, 300, 5.0, 28), (-28, 168, 2.8, 13)):
        spire(x, y, float(high(np.array(x), np.array(y))) - 2, r, t, FAR, ROOF, 9, 0)


def chapel(y0, y1, half=4.6, door=2.35, spring=4.6, tall=9.4, over=False):
    """崩れた聖堂。両側にアーチの並ぶ壁、奥に大きなアーチ。over は、天井のアーチも残す"""
    ragged = lambda seed, base, amp: (lambda u: base + amp * float(two(np.array(u * 0.45 + seed), np.array(seed * 3.1))) + 0.5 * float(one(np.array(u * 1.7), np.array(seed))))
    wall((0, y1, -0.1), 0.0, half * 2 + 3, tall + 1.4, OLD, [(0, 0.0, door, spring)], (0.92, 0.46), 0.95, ragged(1.3, tall - 0.4, 1.5), 'end')
    for side in (-1, 1):
        middle = (y0 + y1) / 2
        long_ = y1 - y0
        gaps = [(-long_ / 2 + 3.4 + k * 4.6, 1.5, 0.92, 2.6) for k in range(max(1, int((long_ - 3) / 4.6)))]
        wall((side * (half + 0.4), middle, -0.1), math.pi / 2 * side, long_, tall - 1.6, OLD, gaps, (0.92, 0.46), 0.8, ragged(4.7 * side, tall - 3.4, 2.0), 'side')
        # 壁に沿って立つ、束ねた柱
        for k in range(int(long_ / 4.6) + 1):
            y = y0 + 1.1 + k * 4.6
            if y > y1 - 0.6:
                break
            top = tall - 2.4 + 1.6 * float(one(np.array(k * 1.7), np.array(side * 2.2)))
            for dx, dy, r in ((0, 0, 0.30), (-0.24 * side, 0.20, 0.15), (-0.24 * side, -0.20, 0.15)):
                x = side * (half - 0.25) + dx
                lathe('shaft', [(r * 1.5, -0.2), (r * 1.5, 0.35), (r * 1.05, 0.52), (r, 0.6), (r * 0.94, top)], 12, STONE, (x, y + dy, 0), 0.1, 0.02)
            blocks('capital', [((side * (half - 0.3), y, top + 0.12), (0.86, 0.82, 0.30), 0, (0, 0))], STONE, 0.05, 0.01)
            if over and k % 2 == 0:
                shift = lambda u, v, w, y=y: (u, y + w, v)
                standing('rib', voussoirs(shift, half - 0.75, top + 0.1, 0.40, 0.55, STONE, 15, 0.34 if side > 0 else 1.0), 0.0, STONE, 0.04)


def paving(x0, x1, y0, y1, mat, skip=0.05, size=(0.75, 1.5), whole=0.0):
    """石畳。あいだに草が生え、いくつかは欠けている（真ん中の whole までは、そろったまま）"""
    parts, y = [], y0
    while y < y1:
        deep, x = rng.uniform(0.62, 0.98), x0 + rng.uniform(-0.5, 0)
        while x < x1:
            w = rng.uniform(*size)
            if rng.uniform() > skip or math.hypot(x + w / 2, y) < whole:
                parts.append(((x + w / 2, y + deep / 2, -0.17 + rng.uniform(-0.035, 0.03)), (w - 0.05, deep - 0.05, 0.40), rng.uniform(-0.02, 0.02), (rng.uniform(-0.02, 0.02), rng.uniform(-0.02, 0.02))))
            x += w
        y += deep
    return blocks('paving', parts, mat, 0.04, 0.02)


def rubble(places, mat=OLD, sizes=(0.12, 0.5), level=None):
    parts = []
    for x, y in places:
        s = rng.uniform(*sizes)
        z = float(level if level is not None else high(np.array(x), np.array(y)))
        parts.append(((x, y, z + s * 0.12), (s * rng.uniform(0.8, 1.6), s, s * rng.uniform(0.5, 0.9)), rng.uniform(0, 3), (rng.uniform(-0.35, 0.35), rng.uniform(-0.35, 0.35))))
    blocks('rubble', parts, mat, 0.03, 0.04)


flat = lambda x, y: np.zeros(np.broadcast(np.asarray(x), np.asarray(y)).shape) - 0.06
size = (wide, round(wide * 9 / 16))
GOLDEN = (1.0, 0.70, 0.30)

if shot.startswith('vista'):
    eye, aim, mm = (0, -13.2, 3.7), (0, 0, 4.55), 26
    if shot == 'vista-tall':
        # 縦長の画面の分：大樹を真ん中の下寄りに小さく置き、上の暗い空を、標志のために空ける
        aim, mm = (TREE[0], TREE[1], 3.7), 13
    country(eye, *((66, (1250, 760)) if shot == 'vista-tall' else ()))
    fan('hill', high, eye, 2.0, 40, 60, (520, 420), NEAR)
    golden_tree((*TREE, FLOOR + 5), 214, leaves=900000)
    clear_ = lambda x, y: (y < 6.4 + 2.6 * one(x * 0.16, y * 0.02 + 3)) * (0.35 + 0.65 * step(two.fbm(x * 0.32, y * 0.32, 3), -0.16, 0.2)) * (1 - 0.94 * np.exp(-((x - 0.7) ** 2 + (y + 1.4) ** 2) / 1.6))
    grass(high, scatter(150000, -19, 19, -11.6, 8, clear_), 0.42, DRY)
    tufts = scatter(130, -16, 16, -11.4, 5.5, clear_)
    grass(high, np.repeat(tufts, 60, 0) + rng.normal(size=(len(tufts) * 60, 2)) * 0.11, 0.86, DRY, 'tuft', (0.25, 0.8))
    rubble(scatter(120, -14, 14, -9, 6, lambda x, y: 0.4 + 0.6 * (np.abs(x) > 5)))
    # 祝福から旅人へ続く、すり減った石段と、崖のふちの岩
    slabs = []
    for k in range(9):
        x, y = 0.2 + 0.30 * k + rng.uniform(-0.25, 0.25), -5.4 + 0.86 * k
        slabs.append(((x, y, float(high(np.array(x), np.array(y))) + 0.02), (rng.uniform(1.0, 1.6), rng.uniform(0.62, 0.8), 0.26), rng.uniform(-0.35, 0.1), (rng.uniform(-0.05, 0.05), rng.uniform(-0.05, 0.05))))
    blocks('slabs', slabs, STONE, 0.05, 0.05)
    edge = scatter(70, -16, 15, 2.8, 8, lambda x, y: 1 - 0.9 * np.exp(-((x - 2.7) ** 2) / 2.2))
    boulders(edge, rng.uniform(0.22, 1.15, len(edge)) ** 1.2, high, OLD)
    small = scatter(90, -15, 14, -10, 5, lambda x, y: 0.25 + 0.75 * (np.abs(x - 1) > 5))
    boulders(small, rng.uniform(0.08, 0.30, len(small)), high, OLD)
    face = math.atan2(-(TREE[0] - 2.6), TREE[1])
    traveller(2.7, 0.9, float(high(np.array(2.7), np.array(0.9))) - 0.03, face, CLOTH, DARK, STEEL)
    # 右のふちの、崩れた柱とアーチのかけら
    for x, y, r, t in ((9.3, 0.6, 0.62, 5.4), (11.9, 2.6, 0.62, 7.2)):
        z = float(high(np.array(x), np.array(y)))
        lathe('pillar', [(r * 1.5, -0.4), (r * 1.5, 0.45), (r * 1.08, 0.7), (r, 0.85), (r * 0.92, t)], 12, OLD, (x, y, z), 0.2, 0.05)
        blocks('capital', [((x, y, z + t + 0.2), (1.7, 1.6, 0.5), 0.3, (0.05, 0.03))], OLD, 0.08, 0.03)
    shift = lambda u, v, w: (11.2 + u, 1.4 + u * 0.77 + w, float(high(np.array(10.5), np.array(1.5))) + v)
    standing('fallen', voussoirs(shift, 1.55, 6.2, 0.55, 0.9, OLD, 12, 0.62)[:24], 0.66, OLD, 0.05)
    lamp('SUN', 5.0, GOLDEN, (TREE[0], TREE[1], 190), (0, 0, 0), math.radians(5))
    lamp('AREA', 260, (0.42, 0.56, 0.62), (-14, -22, 14), (0, 0, 0), 12)
    lamp('POINT', 95, (1.0, 0.72, 0.32), (0.7, -1.4, 0.75), (0, 0, 0), 0.25)
    kit.sky(((0.0, (0.62, 0.46, 0.20)), (0.12, (0.33, 0.27, 0.14)), (0.45, (0.12, 0.13, 0.10)), (1.0, (0.05, 0.065, 0.06))), 0.62)
elif shot == 'rest':
    chapel(-15.5, 9.0, over=True)
    fan('floor', lambda x, y: flat(x, y) - 0.12 + 0.10 * two(x * 0.7, y * 0.7), (0, -17), 0.8, 70, 75, (160, 160), NEAR)
    paving(-4.4, 4.4, -15.5, 11, STONE, 0.10)
    cracks = scatter(26000, -4.8, 4.8, -15, 10, lambda x, y: 0.10 + 0.9 * step(np.abs(x), 2.6, 4.6) * step(two.fbm(x * 0.6, y * 0.6, 3), -0.1, 0.25))
    grass(flat, cracks, 0.34, DRY)
    rubble(scatter(130, -4.6, 4.6, -13, 9, lambda x, y: step(np.abs(x), 2.4, 4.4) * 0.8), OLD, (0.12, 0.62), 0.0)
    eye, aim, mm = (0, -14.4, 1.75), (0, 0, 2.95), 27
    if shot == 'rest':
        fan('land', lambda x, y: high(x, y) - 1, (0, 0), 12, 1500, 40, (420, 420), LAND, 0)
        # アーチの真ん中に、大樹を置く
        golden_tree((0, 330, FLOOR + 5), 128, leaves=420000, bright=0.9)
        traveller(1.55, -5.6, 0.0, 0.55, CLOTH, DARK, STEEL, 1.72, True)
        lamp('POINT', 150, (1.0, 0.66, 0.26), (0.0, -6.0, 0.62), (0, 0, 0), 0.18)
        lamp('AREA', 210, (1.0, 0.68, 0.30), (0, 13, 5.2), (0, -4, 0.5), 4)
        lamp('AREA', 330, (0.20, 0.30, 0.42), (-3, -15, 15), (0, -3, 0), 9)
        kit.sky(((0.0, (0.16, 0.13, 0.07)), (0.3, (0.030, 0.040, 0.050)), (1.0, (0.010, 0.018, 0.030))), 0.5)
elif shot in ('gate', 'den'):
    # 強敵の広間の入口。横に広い口を、金色の霧がふさぐ
    ragged = lambda u: 6.7 + 1.0 * float(two(np.array(u * 0.4 + 2), np.array(4.4))) + 0.5 * float(one(np.array(u * 1.4), np.array(2.0)))
    wall((0, 5.0, -0.1), 0.0, 17, 8.4, OLD, [(0, 0.0, 5.1, 2.55, 1.05)], (1.05, 0.52), 1.2, ragged, 'front')
    mist = light_material('mist', (1.0, 0.62, 0.20), 0.42)
    tag(kit.mesh('mist', [(-5.6, 5.3, -0.1), (5.6, 5.3, -0.1), (5.6, 5.3, 4.2), (-5.6, 5.3, 4.2)], [(0, 1, 2, 3)], [mist]), 1)
    for side in (-1, 1):
        wall((side * 8.0, -3, -0.1), math.pi / 2 * side, 16, 9, OLD, [(-3.4, 2.4, 1.0, 2.6), (2.0, 2.4, 1.0, 2.6)], (1.05, 0.52), 0.9, None, 'side')
        for x, y, r, t in ((7.35, 3.6, 0.42, 8.8), (7.2, -1.2, 0.46, 9.4), (7.2, -5.8, 0.46, 9.4)):
            for dx, dy, k in ((0, 0, 1), (-0.36 * side, 0.30, 0.5), (-0.36 * side, -0.30, 0.5)):
                q = r * k
                lathe('shaft', [(q * 1.5, -0.2), (q * 1.5, 0.45), (q * 1.05, 0.66), (q, 0.75), (q * 0.95, t)], 14, STONE, (side * x + dx, y + dy, 0), 0.1, 0.025)
        # 入口の両わきに座る、うさぎの石像
        statue(side * 6.12, 3.25, 0.0, math.pi - 0.32 * side, STONE)
    fan('floor', lambda x, y: flat(x, y) - 0.12 + 0.10 * two(x * 0.7, y * 0.7), (0, -12), 0.8, 60, 75, (160, 160), NEAR)
    paving(-7.6, 7.6, -11, 6.4, STONE, 0.07, (0.8, 1.7))
    cracks = scatter(30000, -7.6, 7.6, -10, 4.6, lambda x, y: 0.05 + 0.95 * step(np.abs(x), 4.4, 7.0) * step(two.fbm(x * 0.6, y * 0.6, 3), -0.1, 0.25))
    grass(flat, cracks, 0.34, DRY)
    heap = scatter(120, -7.4, 7.4, -9, 4.4, lambda x, y: step(np.abs(x), 4.2, 6.8))
    boulders(heap, rng.uniform(0.10, 0.52, len(heap)), flat, OLD)
    eye, aim, mm = (0, -9.0, 2.7), (0, 5, -0.45), 24
    lamp('AREA', 1050, (1.0, 0.64, 0.24), (0, 4.5, 2.0), (0, -4, 0.8), 6.0)
    lamp('AREA', 260, (0.20, 0.28, 0.38), (-3, -10, 13), (0, 0, 0), 9)
    kit.sky(((0.0, (0.05, 0.05, 0.045)), (1.0, (0.012, 0.018, 0.026))), 0.45)
    if shot == 'den':
        from ring_den import den
        den(STONE, OLD, DARK)
elif shot == 'floor':
    # 石畳に書かれた、金色のサイン
    eye, aim, mm = (0, -6.2, 5.2), (0, 0.55, 0.0), 27
    fan('under', lambda x, y: flat(x, y) - 0.14 + 0.08 * two(x * 0.7, y * 0.7), (0, -8), 0.6, 70, 80, (160, 160), NEAR)
    paving(-15, 15, -6, 24, STONE, 0.05, (0.9, 1.9), 4.2)
    seams = scatter(90000, -15, 15, -5, 22, lambda x, y: 0.02 + 0.98 * step(np.hypot(x * 0.8, y), 4.2, 7.0) * step(two.fbm(x * 0.4, y * 0.4, 3), -0.1, 0.25))
    grass(flat, seams, 0.36, DRY)
    heap = scatter(90, -14, 14, -5, 20, lambda x, y: step(np.hypot(x * 0.8, y), 5.0, 7.0) * 0.8)
    boulders(heap, rng.uniform(0.10, 0.5, len(heap)), flat, OLD)
    sigil((0, -0.25), 0.80, light_material('sign', (1.0, 0.60, 0.17), 3.4), 0.105)
    lamp('AREA', 150, (1.0, 0.62, 0.22), (0, 0.1, 1.1), (0, 0.1, 0), 3.4)
    lamp('SUN', 0.55, (0.50, 0.66, 0.95), (-6, 8, 9), (0, 0, 0), math.radians(3))
    kit.sky(((0.0, (0.05, 0.06, 0.08)), (1.0, (0.015, 0.022, 0.035))), 0.45)
elif shot == 'tree':
    eye, aim, mm = (TREE[0] - 6, 96, FLOOR + 17), (TREE[0] - 3, TREE[1], FLOOR + 92), 23
    country(eye, 44)
    golden_tree((*TREE, FLOOR + 5), 214, leaves=1100000)
    lamp('SUN', 4.2, GOLDEN, (TREE[0], TREE[1], 260), (TREE[0], 180, 0), math.radians(6))
    kit.sky(((0.0, (0.95, 0.66, 0.26)), (0.15, (0.52, 0.38, 0.17)), (0.5, (0.20, 0.17, 0.10)), (1.0, (0.09, 0.09, 0.07))), 0.7)

ink.lens(eye, aim, mm, size)
import bpy
bpy.context.scene.camera.data.clip_end = 4000
# 霧の入口は、右へ寄せる。左の壁に、章の題名を置くため
bpy.context.scene.camera.data.shift_x = -0.115 if shot in ('gate', 'den') else 0
bpy.context.scene.camera.data.shift_y = 0.082 if shot == 'vista-tall' else 0
ink.film(out, int(rest[0]) if rest else 48)
print('SHOT', shot)
