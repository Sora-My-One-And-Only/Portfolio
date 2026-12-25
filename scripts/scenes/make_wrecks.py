"""
The Last of Us の世界の道に残った乗り物：角ばった四輪駆動車と、黄色いスクールバス。どちらも、はじめから自分で作る。
塗りがはげて錆びた面は、式で作った質感を 1 枚の絵に焼く（craft.py）。車は、前が -y、底が z = 0

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_wrecks.py -- [wagon | bus]
できたら: node scripts/pack-models.mjs last wagon bus
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).parent))
from craft import Skin, craft, iron, painted, plain  # noqa: E402
from kit import arguments, bevel, mesh, slab, start  # noqa: E402
from make_arms import cut, plate  # noqa: E402

TAU = math.tau


def aged(name, colour, limit=0.60, low=(0.3, 1.15), rough=0.5, chalk=0.5):
    """
    20 年、雨ざらしの塗り。粉をふいて色があせ、下のほうと角から、さびが広がって垂れる。
    limit は、さびの広がりにくさ（小さいほど、さびだらけ）。low は、下ほどさびる高さの範囲（m）
    """
    s = Skin(name, colour, rough)
    # 模様は、部品ごとではなく、車体全体で続くようにする
    s.spot = s.add('ShaderNodeNewGeometry', out='Position')
    high = s.add('ShaderNodeSeparateXYZ', {0: s.spot}, out=2)
    pale = tuple(c * 0.55 + 0.13 for c in colour)
    s.paint(pale, s.math('MULTIPLY', s.ramp(s.noise(1.3, 7, 0.4), 0.36, 0.68), chalk)).paint(tuple(c * 0.42 for c in colour), s.math('MULTIPLY', s.ramp(s.noise((8, 8, 0.6), 6), 0.50, 0.72), 0.55))
    field = s.math('ADD', s.noise(2.1, 10, 0.5, 0.66), s.ramp(high, low[0], low[1], 0.15, 0.0))
    field = s.math('ADD', field, s.math('MULTIPLY', s.math('SUBTRACT', s.noise((13, 13, 0.7), 5), 0.5), 0.30))
    field = s.math('ADD', field, s.math('MULTIPLY', s.ramp(s.edges(0.03), 0.02, 0.35), 0.16))
    halo, core = s.ramp(field, limit - 0.055, limit + 0.02), s.ramp(field, limit, limit + 0.05)
    s.paint((0.30, 0.135, 0.048), s.math('MULTIPLY', halo, 0.72)).paint((0.115, 0.050, 0.026), core).paint((0.055, 0.028, 0.018), s.math('MULTIPLY', core, s.ramp(s.noise(17, 6), 0.45, 0.66)))
    s.dull(0.95, halo).raise_(s.math('MULTIPLY', core, s.noise(48, 5)), 0.0022).raise_(core, -0.0012)
    return s.grime((0.045, 0.038, 0.026), 0.14, 0.9, 7).done()


def shell(name, stations, mat, close=True):
    """
    前から後ろへ並べた断面をつないだ、車体の皮。stations は（y, [(半幅, 高さ), …（下から上へ、上の真ん中まで）]）の列。左右は対称
    """
    verts, faces, m = [], [], len(stations[0][1])
    for y, half in stations:
        ring = [(x, z) for x, z in half] + [(-x, z) for x, z in reversed(half)]
        verts += [(x, y, z) for x, z in ring]
    n = 2 * m
    for i in range(len(stations) - 1):
        for j in range(n):
            k = (j + 1) % n
            faces.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
    if close:
        faces += [tuple(range(n))[::-1], tuple((len(stations) - 1) * n + j for j in range(n))]
    obj = mesh(name, verts, faces, [mat])
    pick_normals(obj)
    return obj


def pick_normals(obj):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')


def block(lo, hi, mat=None, soft=0.0):
    """面取りした箱（くり抜きにも使う）"""
    lo, hi = [min(a, b) for a, b in zip(lo, hi)], [max(a, b) for a, b in zip(lo, hi)]
    return slab('block', lo, hi, mat or plain('tool', (0.02, 0.02, 0.02), 0.9), soft)


def side(outline, x0, x1, mat, soft=0.0):
    """横から見た形（y・z）を、x0 から x1 まで伸ばした板"""
    verts = [(x, y, z) for x in (x0, x1) for y, z in outline]
    n = len(outline)
    obj = mesh('side', verts, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], [mat])
    pick_normals(obj)
    if soft:
        bevel(obj, soft)
    return obj


def wheel(at, radius, wide, tread, hub, flat=0.05, turn=0.0, holes=5):
    """タイヤと鉄の輪。空気が抜けて、下がつぶれている"""
    parts = []
    r, w = radius, wide / 2
    tyre = [(r * 0.60, -w * 0.86), (r * 0.78, -w), (r * 0.95, -w * 0.92), (r, -w * 0.66), (r, w * 0.66), (r * 0.95, w * 0.92), (r * 0.78, w), (r * 0.60, w * 0.86)]
    rim = [(0, -w * 0.38), (r * 0.18, -w * 0.38), (r * 0.22, -w * 0.52), (r * 0.40, -w * 0.52), (r * 0.46, -w * 0.30), (r * 0.56, -w * 0.30), (r * 0.60, -w * 0.88), (r * 0.62, -w * 0.88), (r * 0.62, w * 0.86), (0, w * 0.86)]
    for name, profile, mat, sides in (('tyre', tyre, tread, 30), ('rim', rim, hub, 30)):
        verts, faces, n = [], [], len(profile)
        for i in range(sides):
            a = TAU * i / sides
            for q, x in profile:
                z = q * math.sin(a)
                # つぶれた所は、横へふくらむ
                low = -radius + flat * radius
                bulge = max(0, low - z) / radius
                verts.append((x * (1 + bulge * 2.6), q * math.cos(a), max(z, low)))
        faces = [(i * n + j, ((i + 1) % sides) * n + j, ((i + 1) % sides) * n + j + 1, i * n + j + 1) for i in range(sides) for j in range(n - 1)]
        obj = mesh(name, verts, faces, [mat], smooth=True)
        pick_normals(obj)
        parts.append(obj)
    black = plain('hole', (0.004, 0.004, 0.004), 1.0)
    for k in range(holes):
        one = block((-w * 0.525, r * 0.26, -r * 0.075), (-w * 0.515, r * 0.38, r * 0.075), black, r * 0.02)
        one.matrix_world = Matrix.Rotation(TAU * k / holes, 4, 'X')
        parts.append(one)
    for one in parts:
        one.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ one.matrix_world
    return parts


def wagon():
    """角ばった四輪駆動車。窓は割れ、前の片側がへこんでいる"""
    paint = aged('paint', (0.090, 0.165, 0.160), 0.625)
    trim = plain('trim', (0.020, 0.020, 0.021), 0.75)
    dark = plain('dark', (0.006, 0.006, 0.006), 1.0)
    seat = plain('seat', (0.055, 0.044, 0.036), 0.95)
    rust = iron('rust', (0.10, 0.062, 0.042), (0.26, 0.105, 0.040), 0.9, 0.8, 0.35, 0.4)
    chrome = painted('bumper', (0.30, 0.30, 0.29), 0.35, 0.7, (0.24, 0.11, 0.05), 0.2, 0.01, 0.8, (0.08, 0.06, 0.04), 0.7, 0.05)
    tread = plain('tread', (0.024, 0.023, 0.022), 0.95)
    lens = plain('lens', (0.36, 0.36, 0.33), 0.2)
    red = plain('tail', (0.26, 0.018, 0.014), 0.35)
    glass = plain('glass', (0.050, 0.060, 0.056), 0.12)
    parts = []

    # 下の胴（前後の先は、少し細い）
    low = lambda w, z0, z1, zt: [(w * 0.93, z0), (w, z0 + 0.09), (w * 1.005, (z0 + z1) / 2), (w * 0.985, z1 - 0.03), (w * 0.955, z1), (0.0, zt)]
    body = shell('body', [
        (-2.10, low(0.80, 0.44, 0.97, 0.985)), (-2.04, low(0.845, 0.40, 1.00, 1.015)), (-1.2, low(0.865, 0.38, 1.03, 1.055)), (-0.92, low(0.87, 0.38, 1.045, 1.06)),
        (0.2, low(0.875, 0.38, 1.045, 1.045)), (1.9, low(0.87, 0.38, 1.045, 1.045)), (2.12, low(0.86, 0.42, 1.04, 1.04)), (2.16, low(0.83, 0.46, 1.0, 1.0))], paint)
    bevel(body, 0.022)
    arch = lambda y, r: [(y - r * 1.12, 0.2), (y - r * 1.06, 0.62), (y - r * 0.72, 0.86), (y + r * 0.72, 0.86), (y + r * 1.06, 0.62), (y + r * 1.12, 0.2)]
    cutters = [side(arch(y, 0.40), s * 0.60, s * 1.2, dark) for y in (-1.36, 1.26) for s in (-1, 1)]
    # 戸のすき間
    for s in (-1, 1):
        for y0, y1 in ((-0.72, -0.712), (0.20, 0.208), (0.93, 0.938)):
            cutters.append(block((s * 0.80, y0, 0.50), (s * 1.0, y1, 1.2)))
        cutters.append(block((s * 0.80, -0.72, 0.492), (s * 1.0, 0.94, 0.500)))
    # ボンネットの継ぎ目と、箱の中の空き
    cutters += [block((-0.74, -2.0, 1.0), (-0.732, -0.98, 1.2)), block((0.732, -2.0, 1.0), (0.74, -0.98, 1.2)), block((-0.74, -0.988, 0.9), (0.74, -0.98, 1.2)), block((-0.78, -0.62, 0.52), (0.78, 2.02, 1.3))]
    parts.append(cut(body, *cutters))

    # 上の胴：柱と屋根だけの箱
    cab = shell('cab', [
        (-0.98, [(0.80, 1.03), (0.80, 1.035), (0.795, 1.04), (0.0, 1.05)]), (-0.46, [(0.815, 1.03), (0.72, 1.55), (0.68, 1.60), (0.0, 1.625)]),
        (0.6, [(0.82, 1.03), (0.72, 1.60), (0.67, 1.65), (0.0, 1.675)]), (1.86, [(0.82, 1.03), (0.71, 1.58), (0.66, 1.63), (0.0, 1.655)]), (2.10, [(0.81, 1.03), (0.795, 1.10), (0.79, 1.11), (0.0, 1.11)])], paint)
    bevel(cab, 0.016)
    holes = []
    for s in (-1, 1):
        for outline in (((-0.70, 1.10), (0.15, 1.10), (0.15, 1.545), (-0.34, 1.52)), ((0.25, 1.10), (0.88, 1.10), (0.88, 1.555), (0.25, 1.55)), ((0.98, 1.10), (1.86, 1.10), (1.74, 1.535), (0.98, 1.555))):
            holes.append(side(outline, s * 0.60, s * 1.0, dark))
    # 前と後ろの窓、中の空き
    inner = shell('inner', [
        (-0.86, [(0.70, 0.98), (0.70, 1.045), (0.68, 1.05), (0.0, 1.06)]), (-0.40, [(0.74, 0.98), (0.655, 1.50), (0.62, 1.545), (0.0, 1.565)]),
        (0.6, [(0.76, 0.98), (0.665, 1.555), (0.62, 1.60), (0.0, 1.62)]), (1.84, [(0.76, 0.98), (0.655, 1.53), (0.61, 1.58), (0.0, 1.60)]), (2.0, [(0.74, 0.98), (0.735, 1.05), (0.72, 1.06), (0.0, 1.07)])], dark)
    front = side(((-1.4, 1.075), (-0.3, 1.075), (-0.3, 1.545), (-0.74, 1.545)), -0.66, 0.66, dark)
    back = side(((1.7, 1.12), (2.4, 1.12), (2.4, 1.535), (1.7, 1.535)), -0.62, 0.62, dark)
    parts.append(cut(cab, inner, front, back, *holes))

    # 内側：座席・ハンドル・床
    parts.append(block((-0.78, -0.62, 0.50), (0.78, 2.02, 0.53), dark))
    for x in (-0.38, 0.38):
        parts += [block((x - 0.25, -0.10, 0.66), (x + 0.25, 0.42, 0.82), seat, 0.05)]
        rest = block((-0.24, -0.07, 0), (0.24, 0.07, 0.66), seat, 0.05)
        rest.matrix_world = Matrix.Translation((x, 0.40, 0.78)) @ Matrix.Rotation(math.radians(-14), 4, 'X')
        parts.append(rest)
    bench = block((-0.62, 0.98, 0.66), (0.62, 1.42, 0.82), seat, 0.05)
    rest = block((-0.62, -0.07, 0), (0.62, 0.07, 0.56), seat, 0.05)
    rest.matrix_world = Matrix.Translation((0, 1.44, 0.78)) @ Matrix.Rotation(math.radians(-12), 4, 'X')
    parts += [bench, rest, block((-0.74, -0.86, 0.86), (0.74, -0.58, 1.05), trim, 0.03)]

    # 割れ残ったガラス。前の窓は、ひびが入ったまま残る
    parts.append(plate('wind', [(-0.66, -0.01), (0.66, -0.01), (0.60, 0.60), (0.12, 0.61), (0.02, 0.40), (-0.22, 0.30), (-0.30, 0.62), (-0.60, 0.60)], 0.006, glass, 0))
    parts[-1].matrix_world = Matrix.Translation((0, -0.89, 1.06)) @ Matrix.Rotation(math.radians(-45), 4, 'X')
    for s in (-1, 1):
        for outline in (((-0.68, 1.09), (-0.10, 1.09), (-0.32, 1.30), (-0.48, 1.36)), ((0.98, 1.09), (1.86, 1.09), (1.74, 1.54), (0.98, 1.555))) if s < 0 else (((0.24, 1.09), (0.89, 1.09), (0.89, 1.56), (0.60, 1.30), (0.24, 1.24)),):
            one = side(outline, 0, 0.005, glass)
            lean = math.atan2(0.10, 0.52)
            one.matrix_world = Matrix.Translation((s * 0.800, 0, 1.06)) @ Matrix.Rotation(-s * lean, 4, 'Y') @ Matrix.Translation((0, 0, -1.06))
            parts.append(one)

    # 前の顔：横の格子・四角い前照灯・ばんぱー
    parts.append(block((-0.72, -2.125, 0.68), (0.72, -2.06, 0.94), dark, 0.01))
    for k in range(5):
        parts.append(block((-0.44, -2.14, 0.705 + k * 0.045), (0.44, -2.10, 0.725 + k * 0.045), chrome, 0.004))
    for x in (-0.58, 0.58):
        parts += [block((x - 0.125, -2.145, 0.70), (x + 0.125, -2.09, 0.92), chrome, 0.012), block((x - 0.10, -2.152, 0.725), (x + 0.10, -2.13, 0.895), lens if x < 0 else dark, 0.01)]
    bump = block((-0.88, -2.26, 0.46), (0.88, -2.10, 0.60), chrome, 0.03)
    bump.matrix_world = Matrix.Rotation(math.radians(3.5), 4, 'Y') @ bump.matrix_world
    parts += [bump, block((-0.86, 2.13, 0.46), (0.86, 2.28, 0.60), chrome, 0.03), block((-0.80, -2.12, 0.30), (0.80, -1.9, 0.46), trim, 0.02)]
    for x in (-0.74, 0.74):
        parts.append(block((x - 0.075, 2.10, 0.68), (x + 0.075, 2.175, 0.98), red, 0.01))
    parts += [block((-0.22, 2.155, 0.66), (0.22, 2.17, 0.79), lens, 0.004), block((-0.20, 2.155, 0.94), (0.20, 2.185, 0.98), trim, 0.006)]
    for s in (-1, 1):
        # 泥よけのふち・下の黒い帯・取っ手・鏡
        for y in (-1.36, 1.26):
            outer, inner_ = arch(y, 0.42), arch(y, 0.375)
            rim = side(outer, s * 0.845, s * 0.905, trim, 0.0)
            parts.append(cut(rim, side([(a, b - (0.05 if k in (0, 5) else 0)) for k, (a, b) in enumerate(inner_)], s * 0.8, s * 0.95, dark)))
        parts.append(block((min(s * 0.85, s * 0.89), -0.88, 0.40), (max(s * 0.85, s * 0.89), 0.80, 0.50), trim, 0.01))
        for y in (0.05, 0.80):
            parts.append(block((min(s * 0.865, s * 0.895), y, 0.90), (max(s * 0.865, s * 0.895), y + 0.13, 0.935), trim, 0.006))
        if s < 0:
            parts.append(block((s * 1.06, -0.70, 1.06), (s * 0.90, -0.60, 1.21), trim, 0.02))
        for y in (0.0, 1.5):
            parts.append(block((s * 0.62 - 0.02, y - 0.03, 1.62), (s * 0.62 + 0.02, y + 0.03, 1.72), trim, 0.004))
        parts.append(block((s * 0.62 - 0.018, -0.12, 1.705), (s * 0.62 + 0.018, 1.66, 1.735), trim, 0.008))
    for y in (0.25, 0.75, 1.25):
        parts.append(block((-0.62, y - 0.02, 1.705), (0.62, y + 0.02, 1.728), trim, 0.006))
    for x, y, turn in ((-0.76, -1.36, 0.20), (0.76, -1.36, 0.20), (-0.76, 1.26, 0), (0.76, 1.26, 0)):
        parts += wheel((x, y, 0.36), 0.36, 0.215, tread, rust, 0.10 if x < 0 else 0.14, turn + (math.pi if x > 0 else 0))
    parts += [block((-0.70, -1.96, 0.42), (0.70, -1.0, 0.72), dark), block((-0.55, -1.0, 0.34), (0.55, 1.95, 0.46), dark)]
    return parts


def bus():
    """長い鼻のスクールバス。黄色い塗りはあせて、黒い帯が 3 本、窓が 10 枚ずつ並ぶ"""
    yellow = aged('yellow', (0.60, 0.300, 0.020), 0.64, (0.4, 1.7), 0.55, 0.35)
    black = painted('band', (0.022, 0.022, 0.022), 0.6, 0.0, (0.20, 0.09, 0.045), 0.1, 0.01, 0.7, (0.09, 0.06, 0.04), 0.8, 0.06)
    white = aged('roof', (0.40, 0.39, 0.35), 0.60, (2.0, 2.4), 0.7, 0.2)
    dark = plain('dark', (0.006, 0.006, 0.006), 1.0)
    seat = plain('seat', (0.050, 0.070, 0.045), 0.9)
    glass = plain('glass', (0.055, 0.066, 0.062), 0.14)
    tread = plain('tread', (0.024, 0.023, 0.022), 0.95)
    rust = iron('rust', (0.10, 0.062, 0.042), (0.26, 0.105, 0.040), 0.9, 0.8, 0.35, 0.4)
    lens = plain('lens', (0.36, 0.36, 0.33), 0.2)
    red = plain('tail', (0.30, 0.020, 0.015), 0.35)
    amber = plain('amber', (0.46, 0.17, 0.02), 0.35)
    parts = []
    front, back, w = -3.55, 5.1, 1.20

    # 客室の箱：丸い肩の屋根
    ring = [(w - 0.03, 0.62), (w, 0.70), (w, 1.55), (w - 0.015, 2.42), (w - 0.10, 2.66), (w - 0.34, 2.82), (0.55, 2.88), (0.0, 2.90)]
    cabin = shell('cabin', [(front, ring), (front + 0.02, ring), (back - 0.03, ring), (back, [(a * 0.985, b if b < 0.7 else b - 0.02) for a, b in ring])], yellow)
    bevel(cabin, 0.012)
    hollow = shell('hollow', [(front + 0.06, [(w - 0.05, 0.98), (w - 0.05, 1.5), (w - 0.06, 2.40), (w - 0.15, 2.62), (0.5, 2.80), (0.0, 2.82)]), (back - 0.06, [(w - 0.05, 0.98), (w - 0.05, 1.5), (w - 0.06, 2.40), (w - 0.15, 2.62), (0.5, 2.80), (0.0, 2.82)])], dark)
    cutters = [hollow]
    count, begin, pitch = 10, front + 1.02, 0.745
    for s in (-1, 1):
        for k in range(count):
            y = begin + k * pitch
            cutters.append(block((min(s * 1.0, s * 1.4), y, 1.60), (max(s * 1.0, s * 1.4), y + pitch - 0.10, 2.32)))
    # 前の大きな窓・後ろの非常口の窓・乗り口（右側）・後ろの車輪のくぼみ
    cutters += [block((-1.06, front - 0.2, 1.62), (-0.04, front + 0.3, 2.40)), block((0.04, front - 0.2, 1.62), (1.06, front + 0.3, 2.40)),
                block((-0.36, back - 0.3, 1.60), (0.36, back + 0.2, 2.34)), block((-1.0, back - 0.3, 1.66), (-0.52, back + 0.2, 2.26)), block((0.52, back - 0.3, 1.66), (1.0, back + 0.2, 2.26)),
                block((-1.5, front + 0.14, 0.4), (-1.05, front + 0.88, 2.34))]
    arch = lambda y, r: [(y + math.cos(a) * r, 0.52 + math.sin(a) * r) for a in np.linspace(0, math.pi, 13)] + [(y - r, 0.1), (y + r, 0.1)]
    cutters += [side(arch(3.0, 0.60), s * 0.8, s * 1.4, dark) for s in (-1, 1)]
    parts.append(cut(cabin, *cutters))
    roof = shell('roof', [(front + 0.1, [(w - 0.22, 2.77), (w - 0.35, 2.835), (0.55, 2.895), (0.0, 2.915)]), (back - 0.1, [(w - 0.22, 2.77), (w - 0.35, 2.835), (0.55, 2.895), (0.0, 2.915)])], white)
    parts.append(roof)
    for y in np.arange(front + 0.9, back, 1.1):
        parts.append(shell('seam', [(y, [(w - 0.09, 2.665), (w - 0.33, 2.835), (0.55, 2.905), (0.0, 2.925)]), (y + 0.05, [(w - 0.09, 2.665), (w - 0.33, 2.835), (0.55, 2.905), (0.0, 2.925)])], white))
    parts.append(block((-w + 0.06, front + 0.06, 0.94), (w - 0.06, back - 0.06, 0.99), dark))

    # 横の黒い帯と、窓わく・ガラス
    for s in (-1, 1):
        for z in (0.92, 1.24, 1.52):
            for y0, y1 in (((front + 0.95 if s < 0 else front + 0.05), 2.34 if z < 1.2 else back - 0.05), (3.66, back - 0.05)) if z < 1.2 else (((front + 0.95 if s < 0 else front + 0.05), back - 0.05),):
                parts.append(block((min(s * w, s * (w + 0.022)), y0, z), (max(s * w, s * (w + 0.022)), y1, z + 0.055), black, 0.006))
        for k in range(count):
            y = begin + k * pitch
            x = s * (w - 0.02)
            for lo, hi in (((y, 1.60), (y + 0.03, 2.32)), ((y + pitch - 0.13, 1.60), (y + pitch - 0.10, 2.32)), ((y, 1.95), (y + pitch - 0.10, 1.985))):
                parts.append(block((min(x, x + s * 0.02) - 0.004, lo[0], lo[1]), (max(x, x + s * 0.02) + 0.004, hi[0], hi[1]), black))
            for z0, z1, stay in ((1.60, 1.95, (k * 7 + (s > 0)) % 3), (1.985, 2.32, (k * 5 + (s > 0) * 2) % 4)):
                if stay:
                    a, b = y + 0.03, y + pitch - 0.13
                    shape = [(a, z0), (b, z0), (b, z1), (a, z1)] if stay > 1 else [(a, z0), (b, z0), (b, z0 + 0.16), (a + 0.3, z0 + 0.06), (a, z0 + 0.24)]
                    parts.append(side(shape, x - 0.002, x + 0.002, glass))
        # 座席の背
        for k in range(count - 1):
            y = begin + 0.35 + k * pitch
            back_ = block((-0.44, -0.05, 0), (0.44, 0.05, 0.92), seat, 0.035)
            back_.matrix_world = Matrix.Translation((s * 0.66, y, 1.02)) @ Matrix.Rotation(math.radians(-8 + (k * 37 % 11) - 5), 4, 'X')
            parts.append(back_)
    for x0, x1, shape in ((-1.06, -0.04, 1), (0.04, 1.06, 0)):
        if shape:
            parts.append(plate('wind', [(x0, 1.62), (x1, 1.62), (x1, 1.9), (x0 + 0.62, 1.78), (x0 + 0.40, 2.12), (x0, 2.40)], 0.006, glass, 0))
            parts[-1].location.y = front + 0.02
    # 前の上の、名前の札と、点滅灯
    for y, s in ((front, -1), (back, 1)):
        parts.append(block((-0.62, min(y, y + s * 0.03), 2.46), (0.62, max(y, y + s * 0.03), 2.70), black, 0.008))
        for x in (-0.92, -0.76, 0.76, 0.92):
            lamp = bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.068, depth=0.05, location=(x, y + s * 0.02, 2.56), rotation=(math.pi / 2, 0, 0)) and bpy.context.object
            lamp.data.materials.append(red if abs(x) > 0.8 else amber)
            parts.append(lamp)

    # 鼻：ボンネット・前の泥よけ・格子
    nose = shell('nose', [
        (-5.28, [(0.52, 0.72), (0.56, 0.80), (0.56, 1.28), (0.50, 1.40), (0.0, 1.45)]), (-5.18, [(0.58, 0.66), (0.62, 0.76), (0.62, 1.36), (0.55, 1.47), (0.0, 1.52)]),
        (-3.50, [(0.80, 0.62), (0.86, 0.76), (0.86, 1.46), (0.78, 1.57), (0.0, 1.63)])], yellow)
    bevel(nose, 0.02)
    parts.append(nose)
    for s in (-1, 1):
        guard = side([(-5.20, 0.60), (-5.16, 0.92), (-4.95, 1.10), (-4.35, 1.14), (-3.95, 1.04), (-3.55, 0.80), (-3.52, 0.50), (-3.85, 0.50), (-3.95, 0.72), (-4.15, 0.92), (-4.45, 1.0), (-4.75, 0.94), (-4.95, 0.74), (-5.02, 0.56)], s * 0.56, s * 1.12, yellow, 0.03)
        parts.append(guard)
        for lo, hi, mat in (((0.70, -5.24, 0.78), (0.98, -5.12, 1.02), black), ((0.74, -5.26, 0.81), (0.94, -5.20, 0.99), lens if s > 0 else dark)):
            parts.append(block((min(s * lo[0], s * hi[0]), lo[1], lo[2]), (max(s * lo[0], s * hi[0]), hi[1], hi[2]), mat, 0.015))
        # 腕の長い鏡
        parts.append(block((min(s * 0.98, s * 1.02), -4.86, 1.10), (max(s * 0.98, s * 1.02), -4.82, 1.62), black, 0.006))
        parts.append(block((min(s * 0.92, s * 1.10), -4.88, 1.60), (max(s * 0.92, s * 1.10), -4.80, 1.86), black, 0.03))
    parts.append(block((-0.46, -5.31, 0.80), (0.46, -5.24, 1.30), dark, 0.01))
    for k in range(9):
        parts.append(block((-0.45 + k * 0.1, -5.325, 0.80), (-0.405 + k * 0.1, -5.28, 1.30), black, 0.004))
    parts += [block((-1.14, -5.48, 0.46), (1.14, -5.30, 0.72), black, 0.03), block((-1.18, back, 0.50), (1.18, back + 0.16, 0.74), black, 0.03)]
    # 後ろの非常口
    for lo, hi in (((-0.42, 0.96), (-0.40, 2.42)), ((0.40, 0.96), (0.42, 2.42)), ((-0.42, 2.40), (0.42, 2.42)), ((-0.42, 1.50), (0.42, 1.52))):
        parts.append(block((lo[0], back, lo[1]), (hi[0], back + 0.014, hi[1]), black))
    for x in (-0.98, 0.98):
        for z in (1.02, 1.22, 1.42):
            parts.append(block((x - 0.09, back, z - 0.08), (x + 0.09, back + 0.03, z + 0.08), red if z < 1.3 else amber, 0.012))
    # 乗り口の、開いた折り戸と踏み段
    for k, a in enumerate((62, -62)):
        leaf = block((-0.02, 0, 0), (0.02, 0.38, 1.72), black, 0.006)
        leaf.matrix_world = Matrix.Translation((-w + 0.02, front + 0.16 + k * 0.70, 0.60)) @ Matrix.Rotation(math.radians(a), 4, 'Z') @ (Matrix.Identity(4) if k == 0 else Matrix.Translation((0, -0.38, 0)))
        parts.append(leaf)
    parts += [block((-w + 0.05, front + 0.16, 0.52), (-w + 0.42, front + 0.86, 0.58), rust), block((-w + 0.34, front + 0.16, 0.74), (-w + 0.70, front + 0.86, 0.80), rust)]
    # 止まれの札は、開いたまま（左側）
    stop = plate('stop', [(math.cos(a) * 0.23, math.sin(a) * 0.23) for a in np.linspace(TAU / 16, TAU + TAU / 16, 9)[:-1]], 0.012, red, 0.003)
    stop.matrix_world = Matrix.Translation((w + 0.30, front + 0.72, 1.40)) @ stop.matrix_world
    parts += [stop, block((w, front + 0.70, 1.37), (w + 0.30, front + 0.73, 1.43), black)]
    for x, y, turn in ((-0.98, -4.42, 0.10), (0.98, -4.42, 0.10), (-0.98, 3.0, 0), (0.98, 3.0, 0)):
        parts += wheel((x, y, 0.48), 0.48, 0.27, tread, rust, 0.12, turn + (math.pi if x > 0 else 0), 8)
    parts += [block((-0.50, -5.1, 0.42), (0.50, 4.9, 0.66), dark), block((-0.84, -5.0, 0.5), (0.84, -3.6, 0.72), dark), block((-1.1, 2.3, 0.6), (1.1, 3.7, 0.95), dark)]
    return parts


if __name__ == '__main__':
    sizes = {'wagon': (wagon, 2048, ((-40, 14), (150, 18)), 32), 'bus': (bus, 2048, ((-35, 10), (150, 14)), 32)}
    for name in arguments() or sizes:
        start()
        make, size, views, angle = sizes[name]
        craft(f'last-{name}', make, size, views, angle, shade=0.7, far=0.6)
