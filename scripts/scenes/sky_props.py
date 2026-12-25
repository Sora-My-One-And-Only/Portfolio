"""
航海の道具（碧の空の世界）：旗・帆桁・封筒と、自己紹介の 4 つの入口の印。ほかの人の素材は使わず、ぜんぶ式と手で組む。
使い方: blender -b --factory-startup -P scripts/scenes/sky_props.py -- 種類 横の画素数 書き出し先
  種類: flag0〜flag3（旗）・sail（絵を掲げる帆）・pennant（小旗）・seal（封蝋）・yard（帆桁）・badge・quill・chest・tools（印）・envelope・flap（封筒）
"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from mathutils import Matrix, Vector

import ink
import kit
from kit import lamp, material, mesh, tube

kind, wide, out = kit.arguments()[:3]
wide = int(wide)
kit.start()
random.seed(3)

MARK = Path(__file__).resolve().parents[2] / 'node_modules/.cache/scenes/sky/mark.png'
GOLD = material('gold', (0.88, 0.55, 0.14), 0.35, metal=0.45)
WOOD = material('wood', (0.36, 0.18, 0.08), 0.7, spots=((0.22, 0.10, 0.045), (1.0, 14, 14), 0.42, 0.66))
DARK = material('dark', (0.20, 0.095, 0.05), 0.7)
IRON = material('iron', (0.42, 0.47, 0.55), 0.35, metal=0.5)
PAPER = material('paper', (0.93, 0.85, 0.68), 0.9)
BLUE = material('blue', (0.05, 0.20, 0.56), 0.6)
RED = material('red', (0.58, 0.06, 0.06), 0.55)
ROPE = material('rope', (0.62, 0.44, 0.22), 0.9)
GLASS = material('glass', (0.30, 0.62, 0.86), 0.12)
WHITE = material('white', (0.94, 0.94, 0.92), 0.7)
INK = material('ink', (0.03, 0.05, 0.14), 0.25)


def grid(name, rows, mat, part=0, face_mats=None):
    n, m = len(rows), len(rows[0])
    made = mesh(name, [tuple(p) for row in rows for p in row], [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)], mat if isinstance(mat, list) else [mat], smooth=True, face_mats=face_mats)
    if part:
        made['part'] = part
    return made


def lathe(name, shape, mat, at=(0, 0, 0), sides=28, tilt=None):
    """（高さ, 半径）の列を、ぐるりと回した形"""
    turn = tilt or Matrix.Identity(3)
    return grid(name, [[turn @ Vector((r * math.cos(a), r * math.sin(a), z)) + Vector(at) for a in np.linspace(0, math.tau, sides + 1)] for z, r in shape], mat)


span, size, at, eye, bend = 4.0, (wide * 2, wide * 2), (0, 0, 0), (6, -26, 7), 0.55

if kind.startswith('flag'):
    # 帆桁から下がる旗。裾は 2 つに割れ、縁に金の帯が入る
    k = int(kind[-1])
    ground, deep = ((0.045, 0.19, 0.55), (0.52, 0.065, 0.075), (0.05, 0.33, 0.20), (0.30, 0.13, 0.46))[k], ((0.02, 0.09, 0.32), (0.32, 0.03, 0.05), (0.02, 0.19, 0.12), (0.17, 0.06, 0.30))[k]
    CLOTH = material('cloth', ground, 0.85, spots=(tuple(a * 0.35 + b * 0.65 for a, b in zip(deep, ground)), (0.7, 0.7, 0.3), 0.44, 0.76))
    TRIM = material('trim', (0.90, 0.62, 0.20), 0.7)
    W, H, phase = 2.0, 5.0, k * 1.7
    rows, tones, nx, nz = [], [], 60, 110
    for i in range(nz + 1):
        v = i / nz
        row = []
        for j in range(nx + 1):
            u = j / nx * 2 - 1
            tail = H - 0.62 * (1 - abs(abs(u) - 0.5) * 2) * 0 - 0.70 * (1 - abs(u)) ** 1.0
            fold = 0.17 * math.sin(u * 5.6 + phase + v * 1.3) * (0.25 + 0.75 * v) + 0.12 * math.sin(v * 5.0 + phase)
            row.append((u * W / 2 * (1 - 0.03 * v) + 0.05 * math.sin(v * 6 + phase) * v, fold, -tail * v))
        rows.append(row)
    for i in range(nz):
        for j in range(nx):
            u, v = abs((j + 0.5) / nx * 2 - 1), (i + 0.5) / nz
            edge = min((1 - u) * W / 2, (1 - v) * (H - 0.7 * (1 - u)))
            tones.append(1 if 0.09 < edge < 0.19 or edge < 0.035 else 0)
    grid('flag', rows, [CLOTH, TRIM], 3, tones)
    tube('rod', [((-W / 2 - 0.14, 0, 0.02), 0.055), ((W / 2 + 0.14, 0, 0.02), 0.055)], GOLD, 10)
    for s in (-1, 1):
        lathe('knob', [(z, 0.10 * math.sin(math.pi * (z + 0.1) / 0.2) ** 0.5 if abs(z) < 0.0999 else 0.0) for z in np.linspace(-0.1, 0.1, 9)], GOLD, (s * (W / 2 + 0.18), 0, 0.02), 14)
        tube('loop', [((s * 0.62, 0.0, 0.05), 0.045), ((s * 0.60, 0.0, 0.42), 0.045)], ROPE, 7)
    span, size, at, eye = 2.5, (wide * 2, round(wide * 2 * 5.9 / 2.5)), (0, 0, -2.35), (2.5, -30, -1.6)
elif kind == 'sail':
    # 絵を掲げる、1 枚の大きな帆。絵は、まん中の平らな所に、CSS で重ねる
    W, H = 11.0, 7.0
    CLOTH = material('cloth', (0.95, 0.92, 0.84), 0.9)
    TRIM = material('trim', (0.05, 0.22, 0.60), 0.8)
    rows, tones, nx, nz = [], [], 120, 80
    for i in range(nz + 1):
        v = i / nz
        row = []
        for j in range(nx + 1):
            u = j / nx * 2 - 1
            full = math.sin(math.pi * v) ** 0.7
            side = 1 - 0.035 * full + 0.012 * math.sin(v * 9)
            row.append((u * W / 2 * side, -0.55 * full * (1 - u * u) + 0.05 * math.sin(u * 16) * (1 - v) ** 2, -H * v - (0.16 * math.sin(math.pi * (u + 1) / 2) * v ** 6)))
        rows.append(row)
    for i in range(nz):
        for j in range(nx):
            v = (i + 0.5) / nz
            tones.append(1 if 0.955 < v < 0.985 else 0)
    grid('sail', rows, [CLOTH, TRIM], 3, tones)
    tube('yard', [((x, 0.05, 0.10), 0.13 * (1 - 0.4 * abs(x / 6.1) ** 2)) for x in np.linspace(-6.0, 6.0, 30)], WOOD, 12)
    tube('boom', [((x, 0.05, -H - 0.24), 0.09) for x in np.linspace(-5.75, 5.75, 20)], WOOD, 10)
    for x in (-5.9, -2.0, 2.0, 5.9):
        tube('band', [((x - 0.09, 0.05, 0.10), 0.155 * (1 - 0.38 * abs(x / 6.1) ** 2)), ((x + 0.09, 0.05, 0.10), 0.155 * (1 - 0.38 * abs(x / 6.1) ** 2))], GOLD, 12)
    for x in np.arange(-5.2, 5.3, 0.52):
        tube('lash', [((x + 0.03 * math.sin(a), 0.05 + math.cos(a) * 0.17, 0.02 + math.sin(a) * 0.19), 0.024) for a in np.linspace(0, math.tau, 13)], ROPE, 5)
    for s in (-1, 1):
        tube('rope', [((s * 5.9, 0.05, 0.2), 0.035), ((s * 3.2, 0.05, 1.75), 0.035)], ROPE, 6)
        tube('sheet', [((s * 5.42, 0.0, -H + 0.02), 0.03), ((s * 5.72, 0.05, -H - 0.24), 0.03)], ROPE, 6)
    span, size, at, eye = 12.5, (wide * 2, round(wide * 2 * 9.4 / 12.5)), (0, 0, -2.8), (0.6, -40, -1.6)
elif kind == 'seal':
    # 青い封蝋。標志が、浮き出ている
    im = bpy.data.images.load(str(MARK))
    mark = np.array(im.pixels[:], np.float32).reshape(im.size[1], im.size[0], 4)[::-1, :, 0]
    WAX = material('wax', (0.045, 0.17, 0.52), 0.28)
    rows, n = [], 260
    for r in np.linspace(0, 1, 110):
        row = []
        for a in np.linspace(0, math.tau, n + 1):
            edge = 1.30 + 0.05 * math.sin(a * 3 + 1) + 0.035 * math.sin(a * 7 + 2) + 0.02 * math.sin(a * 13)
            x, y = r * edge * math.cos(a), r * edge * math.sin(a)
            d = math.hypot(x, y)
            z = 0.20 * max(0.0, 1 - r ** 10) + 0.12 * math.exp(-((d - 1.12) / 0.10) ** 2) - 0.02
            u, v = (x / 1.60 + 0.5) * im.size[0], im.size[1] / 2 - y / 1.60 * im.size[0]
            if 0 <= u < im.size[0] and 0 <= v < im.size[1]:
                z += 0.10 * mark[int(v), int(u)]
            row.append((x, -z, y))
        rows.append(row)
    grid('wax', rows, WAX)
    span, at, eye = 2.9, (0, 0, 0), (4, -30, 6)
elif kind == 'pennant':
    # 作品を選ぶ、三角の小旗
    CLOTH = material('cloth', (0.07, 0.25, 0.62), 0.85)
    TRIM = material('trim', (0.90, 0.62, 0.20), 0.7)
    rows, tones, nx, nz = [], [], 40, 40
    for i in range(nz + 1):
        v = i / nz
        rows.append([((j / nx * 2 - 1) * 1.0 * (1 - v), 0.07 * math.sin(j / nx * 7 + v * 2) * v, -2.5 * v) for j in range(nx + 1)])
    for i in range(nz):
        for j in range(nx):
            u, v = abs((j + 0.5) / nx * 2 - 1), (i + 0.5) / nz
            tones.append(1 if 0.10 < (1 - u) * (1 - v) < 0.19 and v < 0.9 else 0)
    grid('pennant', rows, [CLOTH, TRIM], 3, tones)
    tube('hem', [((-1.05, 0, 0.0), 0.05), ((1.05, 0, 0.0), 0.05)], ROPE, 8)
    span, size, at, eye = 2.4, (wide * 2, round(wide * 2 * 2.9 / 2.4)), (0, 0, -1.2), (0.8, -30, -0.6)
elif kind == 'yard':
    rows = [((x, 0, 0), 0.115 * (1 - 0.45 * abs(x / 9.6) ** 2.2)) for x in np.linspace(-9.6, 9.6, 40)]
    tube('yard', rows, WOOD, 14)
    for x in (-9.5, -4.6, 0, 4.6, 9.5):
        tube('band', [((x - 0.10, 0, 0), 0.15 * (1 - 0.40 * abs(x / 9.6) ** 2.2)), ((x + 0.10, 0, 0), 0.15 * (1 - 0.40 * abs(x / 9.6) ** 2.2))], GOLD, 14)
    for x in np.arange(-8.8, 9, 0.62):
        r = 0.135 * (1 - 0.45 * abs(x / 9.6) ** 2.2)
        tube('lash', [((x, math.cos(a) * r, math.sin(a) * r), 0.022) for a in np.linspace(0, math.tau, 13)], ROPE, 5)
    span, size, eye = 19.8, (wide * 2, round(wide * 2 * 0.05)), (0, -30, 1.5)
elif kind == 'badge':
    # 羅針盤：蓋の開いた、金の懐中羅針
    lie = Matrix.Rotation(math.radians(62), 3, 'X')
    lathe('case', [(-0.20, 0.0), (-0.20, 0.95), (-0.10, 1.14), (0.06, 1.18), (0.16, 1.12), (0.16, 0.98), (0.08, 0.97)], GOLD, tilt=lie, sides=48)
    lathe('dial', [(0.09, 0.97), (0.09, 0.0)], WHITE, tilt=lie, sides=48)
    lathe('hoop', [(0.10, 0.80), (0.12, 0.80), (0.12, 0.74), (0.10, 0.74)], BLUE, tilt=lie, sides=48)
    for k in range(8):
        a, long_, mat = math.tau * k / 8, (0.70, 0.42)[k % 2], (BLUE, GOLD)[k % 2]
        tip, side = Vector((math.cos(a), math.sin(a), 0)) * long_, Vector((-math.sin(a), math.cos(a), 0)) * 0.09
        up = Vector((0, 0, 0.13))
        mesh('ray', [tuple(lie @ (p + up)) for p in (tip, side + tip * 0.18, Vector(), -side + tip * 0.18)], [(0, 1, 2), (0, 2, 3)], [mat])
    a = math.radians(64)
    tip, side = Vector((math.cos(a), math.sin(a), 0)) * 0.72, Vector((-math.sin(a), math.cos(a), 0)) * 0.10
    for s, mat in ((1, RED), (-1, IRON)):
        mesh('needle', [tuple(lie @ (p + Vector((0, 0, 0.20)))) for p in (tip * s, side, -side)], [(0, 1, 2)], [mat])
    lathe('pin', [(0.16, 0.09), (0.26, 0.07), (0.28, 0.0)], GOLD, tilt=lie, sides=16)
    up = lie @ Vector((0, 1.20, 0))
    tube('crown', [(tuple(up), 0.13), (tuple(up * 1.13), 0.13)], GOLD, 14)
    tube('bow', [(tuple(up * 1.13 + Vector((0.24 * math.sin(a), 0, 0.24 - 0.24 * math.cos(a)))), 0.05) for a in np.linspace(0, math.tau, 25)], GOLD, 8)
    span, at = 3.3, (0, 0, 0.22)
elif kind == 'quill':
    # 羽根ペンとインク壺
    lathe('pot', [(-1.0, 0.0), (-1.0, 0.72), (-0.88, 0.80), (-0.35, 0.78), (-0.12, 0.60), (-0.02, 0.36), (0.12, 0.34), (0.16, 0.44), (0.24, 0.44), (0.24, 0.30), (0.10, 0.28)], GLASS, (-0.35, 0, 0), 32)
    lathe('drink', [(0.10, 0.28), (0.10, 0.0)], INK, (-0.35, 0, 0), 24)
    lathe('label', [(-0.80, 0.815), (-0.45, 0.80)], PAPER, (-0.35, 0, 0), 32)
    lathe('collar', [(0.16, 0.45), (0.14, 0.48), (0.25, 0.48), (0.25, 0.44)], GOLD, (-0.35, 0, 0), 28)
    foot, top = Vector((-0.42, 0, -0.1)), Vector((1.10, 0.1, 2.05))
    curve = [foot.lerp(top, t) + Vector((-0.42, 0, 0.18)) * math.sin(math.pi * t) for t in np.linspace(0, 1, 30)]
    tube('shaft', [(tuple(p), 0.045 * (1 - 0.7 * k / 29)) for k, p in enumerate(curve)], WHITE, 8)
    for s in (-1, 1):
        rows = []
        for w in np.linspace(0, 1, 7):
            row = []
            for k in range(8, 30):
                t = (k - 8) / 21
                way = (curve[min(29, k + 1)] - curve[k - 1]).normalized()
                out_ = Vector((way.z, 0, -way.x)) * s
                broad = 0.40 * math.sin(math.pi * min(1, t * 0.92 + 0.10)) ** 0.7 * (1 - 0.18 * (math.floor(t * 9 + w) % 3 == 0) * w)
                row.append(curve[k] + out_ * broad * w + way * 0.25 * w * w + Vector((0, 0.10 * w * s, 0)))
            rows.append(row)
        grid('vane', rows, WHITE if s < 0 else BLUE, 30 + s)
    span, at = 3.5, (0.15, 0, 0.62)
elif kind == 'chest':
    # 宝箱：少し開いて、中が光る
    kit.slab('body', (-1.15, -0.72, -1.0), (1.15, 0.72, 0.0), WOOD, 0.03)
    GLOW = kit.light_material('glow', (1.0, 0.80, 0.32), 1.5)
    kit.slab('gold', (-1.03, -0.60, -0.05), (1.03, 0.60, 0.10), GLOW, 0.0)
    hinge = Matrix.Translation((0, 0.72, 0.02)) @ Matrix.Rotation(math.radians(-24), 4, 'X') @ Matrix.Translation((0, -0.72, -0.02))
    lid = lambda x, a, r: tuple(hinge @ Vector((x, -math.cos(a) * r, 0.05 + math.sin(a) * r * 0.86)))
    grid('lid', [[lid(x, a, 0.72) for a in np.linspace(0, math.pi, 17)] for x in np.linspace(-1.15, 1.15, 5)], WOOD, 5)
    for x in (-1.15, 1.15):
        mesh('end', [lid(x, a, 0.72) for a in np.linspace(0, math.pi, 17)], [tuple(range(17))], [WOOD])
    for x in (-0.98, 0.0, 0.98):
        grid('strap', [[lid(x + d, a, 0.76) for a in np.linspace(0, math.pi, 17)] for d in (-0.11, 0.11)], GOLD, 6)
        kit.slab('band', (x - 0.11, -0.76, -1.02), (x + 0.11, 0.76, -0.02), GOLD, 0.015)
    for z in (-1.02, -0.14):
        kit.slab('edge', (-1.19, -0.76, z), (1.19, 0.76, z + 0.13), GOLD, 0.015)
    kit.slab('lock', (-0.20, -0.86, -0.42), (0.20, -0.74, 0.02), IRON, 0.03)
    tube('hole', [((0, -0.87, -0.16), 0.055), ((0, -0.88, -0.16), 0.055)], INK, 12)
    for _ in range(16):
        x, y = random.uniform(-0.95, 0.95), random.uniform(-0.55, 0.10)
        lathe('coin', [(0, 0.0), (0, 0.13), (0.035, 0.13), (0.035, 0.0)], GOLD, (x, y, 0.12 + random.random() * 0.10), 14, Matrix.Rotation(random.uniform(-0.6, 0.6), 3, 'X') @ Matrix.Rotation(random.uniform(-0.6, 0.6), 3, 'Y'))
    span, at, eye = 3.2, (0, 0, -0.05), (13, -26, 11)
elif kind == 'tools':
    # 歯車と、斜めに重ねた金づち
    tilt, teeth = Matrix.Rotation(math.radians(80), 3, 'X'), 10
    ring = []
    for k in range(teeth * 4):
        a = math.tau * (k + 0.5) / (teeth * 4)
        ring.append((a, 1.12 if k % 4 in (1, 2) else 0.90))
    rows = [[tilt @ Vector((math.cos(a) * r * f, math.sin(a) * r * f, z)) for a, r in ring + ring[:1]] for f, z in ((0.50, -0.14), (1.0, -0.14), (1.0, 0.14), (0.50, 0.14), (0.50, -0.14))]
    gear = grid('gear', rows, GOLD, 4)
    for face in gear.data.polygons:
        face.use_smooth = False
    a, b = Vector((-1.25, -0.42, -1.15)), Vector((0.82, -0.42, 0.95))
    tube('handle', [(tuple(a), 0.12), (tuple(a.lerp(b, 0.12)), 0.145), (tuple(a.lerp(b, 0.5)), 0.095), (tuple(b), 0.11)], WOOD, 12)
    way = (b - a).normalized()
    across = Vector((way.z, 0, -way.x))
    turn = Matrix((across, Vector((0, 1, 0)), way)).transposed()
    box = [Vector((x, y, z)) for z in (-0.28, 0.28) for x, y in ((-0.62, -0.27), (0.50, -0.27), (0.50, 0.27), (-0.62, 0.27))]
    head = mesh('head', [tuple(turn @ p + b) for p in box], kit.BOX, [IRON])
    kit.bevel(head, 0.05)
    claw = [[turn @ Vector((0.46 + 0.62 * u, w * 0.25 * (1 - 0.3 * u), 0.28 - 0.56 * v - 0.42 * u * u + 0.30 * u * v)) + b for u in np.linspace(0, 1, 8)] for v, w in ((0, -1), (0, 1), (1, 1), (1, -1), (0, -1))]
    grid('claw', claw, IRON, 7)
    span, at, eye = 3.4, (0.02, 0, 0.0), (3, -26, 4)
elif kind in ('envelope', 'flap'):
    # 手紙の入る封筒。envelope は手前の折り返し、flap は開いた蓋と、うしろの面
    W, H = 6.0, 3.7
    a, b = W / 2, H / 2
    if kind == 'envelope':
        for p in (((-a, 0, b), (-0.25, -0.10, -0.12), (-a, 0, -b)), ((a, 0, b), (a, 0, -b), (0.25, -0.10, -0.12))):
            mesh('side', list(p), [(0, 1, 2)], [PAPER])
        mesh('front', [(-a, -0.16, -b), (a, -0.16, -b), (0.35, -0.24, 0.10), (0.0, -0.24, 0.24), (-0.35, -0.24, 0.10)], [(0, 1, 2, 3, 4)], [PAPER])
    else:
        mesh('back', [(-a, 0.2, -b), (a, 0.2, -b), (a, 0.2, b), (-a, 0.2, b)], [(0, 1, 2, 3)], [material('inside', (0.07, 0.24, 0.58), 0.9)])
        mesh('lid', [(-a, 0.25, b - 0.02), (a, 0.25, b - 0.02), (0.4, 0.32, b + 1.95), (0, 0.32, b + 2.12), (-0.4, 0.32, b + 1.95)], [(0, 1, 2, 3, 4)], [PAPER])
        mesh('lining', [(-a + 0.35, 0.22, b), (a - 0.35, 0.22, b), (0.3, 0.29, b + 1.72), (-0.3, 0.29, b + 1.72)], [(0, 1, 2, 3)], [material('lining', (0.07, 0.24, 0.58), 0.9)])
    span, size, at, eye = 6.3, (wide * 2, round(wide * 2 * (3.9 if kind == 'envelope' else 6.1) / 6.3)), (0, 0, 0 if kind == 'envelope' else 1.06), (0.8, -30, 1.2)

kit.sky([(0.0, (0.80, 0.76, 0.78)), (0.5, (0.72, 0.80, 0.96)), (1.0, (0.60, 0.76, 1.0))], 0.8)
lamp('SUN', 4.0, (1.0, 0.94, 0.82), (14, -22, 20), (0, 0, 0), 0.04)
far = (Vector(eye) - Vector(at)).length
ink.lens(eye, at, 36 * far / (span * max(1, size[1] / size[0])), size)
raw = Path(bpy.app.tempdir) / 'prop.exr'
ink.film(raw, 48)
ink.draw(raw, out, wide, gain=0.56 if kind.startswith('flag') else 0.95, brush=4 if wide > 500 else 3, bend=bend, jump=0.12)
