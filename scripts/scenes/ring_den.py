"""
ELDEN RING の世界の、消える壁の向こう（ring_land.py の den）。霧の入口（gate）の、左の石像とそのうしろの壁を消すと、
赤い外套の兔の、隠れ家の口が開いている。同じカメラ・同じ光で撮り、gate の絵と、触れた所から入れ替える。
gate の石の並びは乱数で決まるので、ぜんぶ組み終わってから、ここで石をくり抜き、足す（途中で呼ぶと、ほかの石まで変わってしまう）
"""
import math

import bmesh
import bpy
import numpy as np

import kit
from hextech import blocks, lathe, painted
from kit import lamp
from pelt import ball, bar
from ring_kit import pointed, standing, voussoirs
from ring_stone import hewn, lying, upright, wall
from ring_wild import rocks

# 隠れ家の口：壁の手前の面での、真ん中と、半分の幅・曲がり始める高さ・ふちの石の幅
MIDDLE, HALF, SPRING, BAND = -6.86, 0.44, 1.14, 0.20
FACE = 4.40


def cutter(half, spring, y0, y1, low=-0.4):
    """とがったアーチの形の、くり抜き型"""
    shape, top = pointed(half, spring), spring + math.sqrt((half * 2) ** 2 - half ** 2)
    v = np.concatenate([[low], np.linspace(spring, top - 0.002, 14)])
    side = [(float(shape(np.array(max(z, 0.0)))), float(z)) for z in v]
    line = side + [(-u, z) for u, z in reversed(side)]
    n = len(line)
    verts = [(MIDDLE + u, y, z) for y in (y0, y1) for u, z in line]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)]
    return kit.mesh('cutter', verts, faces, [])


def carve(one, tool):
    """石を型でくり抜く。角の丸みは、くり抜いたあとに付ける"""
    round_ = [(m.width, m.segments) for m in one.modifiers if m.type == 'BEVEL']
    one.modifiers.clear()
    # 面の向きがそろっていないと、くり抜けない
    for each in (one, tool):
        made = bmesh.new()
        made.from_mesh(each.data)
        bmesh.ops.recalc_face_normals(made, faces=made.faces)
        made.to_mesh(each.data)
        made.free()
    cut = one.modifiers.new('cut', 'BOOLEAN')
    cut.operation, cut.solver, cut.object = 'DIFFERENCE', 'MANIFOLD', tool
    bpy.context.view_layer.objects.active = one
    bpy.ops.object.modifier_apply(modifier='cut')
    bpy.data.objects.remove(tool)
    for width, parts in round_:
        kit.bevel(one, width, parts)


def open_wall():
    """石像をどけて、壁に口をあける。ふちの石のうしろは、部屋のぶんだけ広くくり抜く"""
    for one in list(bpy.data.objects):
        if one.get('guardian') and one.matrix_world.translation.x < 0:
            bpy.data.objects.remove(one)
    fronts = [bpy.data.objects[name] for name in ('front', 'front-joints')]
    for front in fronts:
        carve(front, cutter(HALF + BAND - 0.015, SPRING, FACE - 0.5, FACE + 2.0))
    # 広間の左の壁の、はしも、部屋の中へ突き出している
    side = [one for one in bpy.data.objects if one.name.startswith('side') and len(one.data.vertices) and np.mean([v.co.x for v in one.data.vertices]) < 0]
    for one in (*fronts, *side):
        (x0, x1), (y0, y1), (z0, z1) = (-10.0, MIDDLE + HALF + BAND + 0.1), (FACE + (0.46 if one in fronts else 0.05), FACE + 2.0), (-0.4, 2.6)
        carve(one, kit.mesh('cutter', [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], kit.BOX, []))


def candle(x, y, z, tall, mats):
    wax, flame, dark = mats
    lathe('wax', [(0.036, 0.0), (0.032, 0.02), (0.030, tall * 0.9), (0.033, tall), (0.012, tall - 0.006)], 12, wax, (x, y, z), 0, 0.004)
    ball('drip', (x + 0.024, y - 0.012, z + tall * 0.55), 0.011, wax, (0.7, 0.7, 3.2))
    bar('wick', [(x, y, z + tall), (x + 0.003, y, z + tall + 0.022)], 0.003, dark, 5)
    ball('flame', (x + 0.002, y, z + tall + 0.048), 0.017, flame, (0.85, 0.85, 2.3), part=1)


def carrots(x, y, mats):
    """にんじんを詰めた、小さな壺"""
    pot, root, leaf = mats
    lathe('pot', [(0.12, 0.0), (0.20, 0.08), (0.225, 0.19), (0.17, 0.31), (0.13, 0.35), (0.16, 0.40), (0.13, 0.39)], 26, pot, (x, y, 0.05), 0, 0.01)
    local = np.random.default_rng(4)
    for k in range(6):
        a, lean = local.uniform(0, math.tau), local.uniform(0.02, 0.09)
        px, py = x + math.cos(a) * lean, y + math.sin(a) * lean
        tip = np.array((px + math.cos(a) * 0.07, py + math.sin(a) * 0.07, 0.60 + local.uniform(-0.05, 0.08)))
        bar('root', [(px, py, 0.40), tuple((np.array((px, py, 0.40)) + tip) / 2), tuple(tip)], [0.034, 0.046, 0.030], root, 10)
        for t in np.linspace(0, math.tau, 5, endpoint=False):
            out = tip + (math.cos(t) * 0.055, math.sin(t) * 0.055, 0.12)
            bar('leaf', [tuple(tip), tuple((tip + out) / 2 + (0, 0, 0.03)), tuple(out)], [0.006, 0.012, 0.003], leaf, 5)


def rug(wool, stripe):
    """石畳に敷いた、縞の毛布。ふちは、石の高さに沿って垂れる"""
    n, w, d = 60, 1.70, 1.05
    steps = np.linspace(-0.5, 0.5, n + 1)

    def at(u, v):
        edge = max(abs(u), abs(v)) * 2
        x, y = u * w, v * d
        wave = 0.010 * math.sin(x * 5 + 2.4 * math.sin(y * 4)) + 0.006 * math.sin(x * 14 + y * 11)
        return -6.08 + x * 0.985 + y * 0.10 + 0.020 * math.sin(v * 9), 3.02 + y - x * 0.07 + 0.020 * math.sin(u * 11), 0.082 + wave - 0.075 * max(0, (edge - 0.86) / 0.14) ** 2

    faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    marks = [1 if min(i, n - 1 - i) in (3, 4, 7, 8, 9, 12, 13) else 0 for j in range(n) for i in range(n)]
    made = kit.mesh('rug', [at(u, v) for v in steps for u in steps], faces, [wool, stripe], True, marks)
    made.modifiers.new('thick', 'SOLIDIFY').thickness = 0.014
    made['part'] = 3
    # 両はしの、ふさ
    for u in (-0.5, 0.5):
        for v in np.linspace(-0.48, 0.48, 26):
            x, y, _ = at(u, v)
            bar('fringe', [(x, y, 0.040), (x + math.copysign(0.05, u), y - 0.004, 0.036), (x + math.copysign(0.10, u), y + 0.006 * math.sin(v * 60), 0.030)], [0.010, 0.012, 0.005], stripe, 5)


def den(stone, old, dark):
    open_wall()
    shift = lambda u, v, w: (MIDDLE + u, FACE + 0.20 + w, v - 0.06)
    hewn('door', upright(voussoirs(shift, HALF, SPRING, BAND, 0.52, stone, 6), 0.0), stone, 0.020, 3, 0.035, 0.007, 0.035)
    # 口と、大きなアーチの柱のあいだの、すき間をふさぐ石
    tall = (0.52, 0.44, 0.50, 0.46, 0.40)
    hewn('fill', lying([((-5.98 + 0.012 * (-1) ** k, FACE + 0.52, sum(tall[:k]) + h / 2 - 0.10), (0.50, 0.92, h * 0.955), 0, (0, 0)) for k, h in enumerate(tall)]), old)
    # 奥の小部屋。カメラは真ん中にあるので、口からは、左の奥が見える
    wall((-7.8, 8.7, -0.1), 0.0, 5.0, 3.2, old, (), (0.62, 0.34), 0.5, None, 'end')
    wall((-10.0, 7.0, -0.1), math.pi / 2, 4.6, 3.2, old, (), (0.62, 0.34), 0.5, None, 'left')
    blocks('roof', [((-7.8, 6.9, 2.75), (5.4, 4.0, 0.3), 0, (0, 0))], old, 0.03, 0.0)
    hewn('floor-in', lying([((-9.4 + 0.92 * i, 5.3 + 0.80 * j, -0.14), (0.88, 0.76, 0.36), 0, (0, 0)) for i in range(5) for j in range(4)]), stone)
    wood = painted('crate', (0.020, 0.012, 0.007), (0.165, 0.095, 0.050), (0.46, 0.30, 0.16), 0.85, edge=0.02, vary=0.2, grain=(1, 8, 8))
    wool = painted('wool', (0.010, 0.016, 0.016), (0.062, 0.092, 0.086), (0.20, 0.24, 0.20), 0.95, edge=0.02, vary=0.0, grain=(9, 9, 9))
    stripe = painted('stripe', (0.080, 0.062, 0.038), (0.330, 0.270, 0.170), (0.62, 0.54, 0.38), 0.95, edge=0.02, vary=0.0, grain=(9, 9, 9))
    pot = painted('pot', (0.030, 0.018, 0.012), (0.190, 0.105, 0.062), (0.52, 0.34, 0.20), 0.6, edge=0.02, vary=0.0)
    root = painted('root', (0.180, 0.045, 0.010), (0.760, 0.250, 0.045), (0.96, 0.52, 0.18), 0.6, edge=0.01, vary=0.1)
    leaf = painted('leaf', (0.020, 0.045, 0.012), (0.110, 0.210, 0.050), (0.34, 0.46, 0.16), 0.8, edge=0.01, vary=0.2)
    wax = painted('wax', (0.30, 0.20, 0.10), (0.86, 0.72, 0.48), (1.0, 0.92, 0.74), 0.5, edge=0.01, vary=0.0)
    blade = painted('blade', (0.060, 0.064, 0.068), (0.330, 0.335, 0.335), (0.90, 0.86, 0.76), 0.42, 0.35, edge=0.010, vary=0.0)
    gold = painted('gold', (0.100, 0.044, 0.010), (0.700, 0.400, 0.115), (1.00, 0.84, 0.48), 0.30, 0.9, edge=0.008, vary=0.0)
    mats = wax, kit.light_material('flame', (1.0, 0.56, 0.16), 14.0), dark
    blocks('crate', [((-8.12, 7.10, 0.30), (0.74, 0.56, 0.52), 0.12, (0, 0))], wood, 0.02, 0.004)
    blocks('plank', [((-8.12, 7.10, 0.59), (0.86, 0.66, 0.05), 0.12, (0, 0))], wood, 0.012, 0.004)
    for x, y, t in ((-8.34, 7.02, 0.26), (-8.18, 6.94, 0.16), (-7.98, 7.04, 0.21)):
        candle(x, y, 0.615, t, mats)
    carrots(-7.52, 6.30, (pot, root, leaf))
    lamp('POINT', 62, (1.0, 0.60, 0.22), (-8.15, 6.75, 1.12), (0, 0, 0), 0.12)
    lamp('POINT', 26, (1.0, 0.62, 0.26), (-7.4, 5.5, 1.5), (0, 0, 0), 0.3)
    rug(wool, stripe)
    # 毛布のわきの石畳に突き立てた、大剣
    x, y, lean = -5.12, 3.30, 0.10
    put = lambda u: (x + math.sin(lean) * u, y, 0.0 + math.cos(lean) * u)
    # 刃は、真ん中が高いひし形
    rows = [(-0.05, 0.030), (0.10, 0.060), (0.88, 0.074)]
    verts = [(x + math.sin(lean) * u + math.cos(lean) * dx, y + dy, math.cos(lean) * u - math.sin(lean) * dx) for u, w in rows for dx, dy in ((-w, 0), (0, -0.026), (w, 0), (0, 0.026))]
    kit.mesh('blade', verts, [(j * 4 + i, j * 4 + (i + 1) % 4, (j + 1) * 4 + (i + 1) % 4, (j + 1) * 4 + i) for j in range(2) for i in range(4)], [blade])['part'] = 3
    standing('guard', [(put(0.92), (0.44, 0.070, 0.060), lean)], 0, gold, 0.014, 0)
    bar('grip', [put(0.93), put(1.20)], 0.026, dark, 8)
    ball('pommel', put(1.24), 0.048, gold)
    rocks(lambda x, y: np.zeros(np.shape(x)), np.array([(-6.95, 2.40), (-4.80, 3.62), (-7.05, 3.30), (-4.92, 3.05)]), np.array([0.16, 0.13, 0.20, 0.09]), old)
    # 足もとの、小さな祝福（光の束は、サイトの側で描く）
    lamp('POINT', 34, (1.0, 0.68, 0.28), (-4.55, 2.30, 0.50), (0, 0, 0), 0.14)
