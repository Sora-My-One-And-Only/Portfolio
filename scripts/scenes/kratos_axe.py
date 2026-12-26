"""
板壁の斧（God of War の世界の彩蛋）：小舟の父が背負っている斧の、本物。氷の色に光るうずと金の縁の刃、革を巻いた柄。
刃と柄の間は、ボタンの目のうさぎの顔で、うしろへ流れる 2 本の耳が、刃の反対がわの角になっている。
使い方: blender -b --factory-startup -P scripts/scenes/kratos_axe.py -- 書き出すフォルダ [fly stuck scar chip…]
"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.geometry import delaunay_2d_cdt

sys.path.insert(0, str(Path(__file__).parent))
import kit
from kratos_film import dress, shoot, smoothed, stuff, wall

STEEL, DARK, GOLD, ICE = (0.60, 0.70, 0.80), (0.060, 0.085, 0.115), (0.62, 0.36, 0.105), (0.10, 0.62, 1.0)
LEATHER, WOOD, RED = (0.150, 0.046, 0.020), (0.135, 0.070, 0.033), (0.34, 0.022, 0.014)


def curve(points, gap=0.08):
    """通る点を、なめらかにつなぐ"""
    p = np.array(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        n = max(2, int(np.linalg.norm(c - b) / gap))
        for t in np.arange(n) / n:
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array([*out, p[-2]])


def far(at, line):
    """点から、折れ線までの距離"""
    best = np.full(len(at), 1e9)
    for a, b in zip(line[:-1], line[1:]):
        d = b - a
        f = np.clip(((at - a) @ d) / max(d @ d, 1e-12), 0, 1)
        best = np.minimum(best, np.hypot(*(at - a - f[:, None] * d).T))
    return best


def cells(at, size, seed=4):
    """いちばん近い粒と、2 番めに近い粒までの距離（size で割った値）。槌で打った跡や、革のしわに使う"""
    rng = np.random.default_rng(seed)
    grid = rng.random((64, 64, 2))
    q = at / size
    base = np.floor(q).astype(int)
    near = np.full((len(at), 2), 9.0)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            c = base + (i, j)
            d = np.linalg.norm(c + grid[c[:, 0] % 64, c[:, 1] % 64] - q, axis=1)
            near[:, 1] = np.where(d < near[:, 0], near[:, 0], np.minimum(near[:, 1], d))
            near[:, 0] = np.minimum(near[:, 0], d)
    return near.T


def rough_(at, size, seed=1, layers=3):
    """なめらかなむら（-1〜1）"""
    rng, out, power = np.random.default_rng(seed), np.zeros(len(at)), 0.0
    for k in range(layers):
        grid, q = rng.random((64, 64)) * 2 - 1, at / size * 2 ** k
        i = np.floor(q).astype(int)
        f = q - i
        f = f * f * (3 - 2 * f)
        g = lambda a, b: grid[(i[:, 0] + a) % 64, (i[:, 1] + b) % 64]
        out += ((g(0, 0) * (1 - f[:, 0]) + g(1, 0) * f[:, 0]) * (1 - f[:, 1]) + (g(0, 1) * (1 - f[:, 0]) + g(1, 1) * f[:, 0]) * f[:, 1]) / 2 ** k
        power += 1 / 2 ** k
    return out / power


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# 刃の輪郭（柄の軸が x = 0、うさぎの顔の真ん中が原点。刃は左）
TOP = curve([(-0.7, 1.15), (-2.0, 1.25), (-3.3, 1.75), (-4.6, 2.9), (-5.7, 4.5)])
EDGE = curve([(-5.7, 4.5), (-6.75, 2.7), (-7.1, 0.6), (-6.9, -1.6), (-6.2, -3.5), (-4.9, -5.1)])
BEARD = curve([(-4.9, -5.1), (-4.75, -3.8), (-4.2, -2.5), (-3.1, -1.6), (-1.9, -1.25), (-0.7, -1.15)])
turns = np.linspace(0, 2.15 * math.pi, 60)
SWIRL = np.vstack([curve([(-1.55, 0.05), (-2.5, 0.75), (-3.55, 1.0), (-4.5, 0.75)]), np.c_[-4.55 + (1.45 - 1.12 * turns / turns[-1]) * np.sin(-turns), -0.70 + (1.45 - 1.12 * turns / turns[-1]) * np.cos(-turns)]])


def blade(mat):
    """刃：研いだ縁は明るい鋼、面は黒い鍛え肌。縁どりは金、うずは氷の光"""
    outline = np.vstack([TOP, EDGE[1:], BEARD[1:]])
    gap = 0.055
    xs, zs = np.meshgrid(np.arange(-7.2, -0.6, gap), np.arange(-5.2, 4.6, gap))
    at = np.c_[xs.ravel(), zs.ravel()]
    inside = np.zeros(len(at), bool)
    for a, b in zip(outline, np.roll(outline, -1, 0)):
        cross = (a[1] <= at[:, 1]) != (b[1] <= at[:, 1])
        with np.errstate(divide='ignore', invalid='ignore'):
            inside ^= cross & (at[:, 0] < a[0] + (at[:, 1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]))
    rim = far(at, np.vstack([outline, outline[:1]]))
    at = at[inside & (rim > gap * 0.7)]
    count = len(outline)
    every = np.vstack([outline, at])
    found = delaunay_2d_cdt([Vector(p) for p in every], [(k, (k + 1) % count) for k in range(count)], [], 1, 1e-6)
    flat, tris = np.array([tuple(p) for p in found[0]]), found[2]
    cut, side = far(flat, EDGE), np.minimum(far(flat, TOP), far(flat, BEARD))
    swirl = far(flat, SWIRL)
    wear, fine = rough_(flat, 1.1, 5), rough_(flat, 0.30, 9)
    ridge = 1.18 + 0.10 * np.sin(flat[:, 1] * 1.3) + 0.05 * wear
    half = 0.03 + 0.30 * np.clip(cut / ridge, 0, 1) + 0.40 * step(ridge, 6.4, cut)
    # 縁どりの帯は盛り上げ、その内がわを彫り下げる。うずは、溝に光を流しこむ
    band = step(0.09, 0.17, side) * step(0.60, 0.52, side) * step(ridge + 0.10, ridge + 0.22, cut)
    line = step(0.20, 0.12, np.abs(cut - ridge - 0.42)) * step(0.55, 0.65, side)
    gold = np.maximum(band, line)
    field = step(0.62, 0.74, side) * step(ridge + 0.62, ridge + 0.74, cut)
    groove = step(0.25, 0.17, swirl) * (flat[:, 0] < -1.35)
    lip = step(0.46, 0.38, swirl) * (1 - groove) * (flat[:, 0] < -1.35)
    dent, second = cells(flat, 0.46)
    # 縁どりには、綱の撚り目を刻む
    twist = np.sin((flat[:, 0] - flat[:, 1]) * 11.5)
    half += 0.13 * gold + 0.022 * gold * twist * step(0.30, 0.20, np.abs(side - 0.345)) * (band > 0.5)
    half += field * (-0.045 + 0.085 * np.minimum(dent, 0.62) ** 2) - 0.15 * groove + 0.05 * lip
    # 研いだ面の細かな傷と、刃先の欠け
    half += 0.007 * step(ridge, ridge - 0.1, cut) * np.sin(flat[:, 0] * 31 + flat[:, 1] * 12 + 3 * wear)
    half *= 0.55 + 0.45 * step(0.0, 0.16, np.minimum(side, cut * 3))
    half = np.maximum(half, 0.02)
    half[[k for k, origin in enumerate(found[3]) if any(o < count for o in origin)]] = 0.02
    n = len(flat)
    verts = [(x, -y, z) for (x, z), y in zip(flat, half)] + [(x, y, z) for (x, z), y in zip(flat, half)]
    faces = []
    for tri in tris:
        a, b, c = tri
        front = (flat[b] - flat[a])[0] * (flat[c] - flat[a])[1] - (flat[b] - flat[a])[1] * (flat[c] - flat[a])[0] > 0
        faces += [(a, b, c) if front else (a, c, b), tuple(n + k for k in ((a, c, b) if front else (a, b, c)))]
    one = smoothed(kit.mesh('blade', verts, faces, [mat]))
    keen = step(ridge + 0.05, ridge - 0.05, cut)
    tone = np.array(DARK) * (1 + 0.45 * fine + 0.8 * step(0.35, 0.70, dent) * field)[:, None]
    # 研いだ面：先ほど明るく、ななめの筋と、曇りがある
    bright = np.array(STEEL) * ((0.62 + 0.38 * step(1.0, 0.1, cut)) * (1 + 0.10 * np.sin(flat[:, 0] * 31 + flat[:, 1] * 12 + 3 * wear) + 0.16 * wear + 0.10 * fine))[:, None]
    tone += (bright - tone) * keen[:, None]
    tone += (np.array(GOLD) * (0.86 + 0.30 * wear + 0.16 * fine)[:, None] - tone) * gold[:, None]
    tone += (np.array(STEEL) * 0.45 - tone) * (lip * 0.8)[:, None]
    tone += (np.array(ICE) - tone) * groove[:, None]
    metal = np.maximum(0, 1 - groove * 1.2)
    return dress(one, mat, np.vstack([tone, tone]), np.concatenate([metal, metal]))


def lathe(name, profile, mat, tone, metal, flat=(1, 1), sides=36):
    """（高さ z, 半径）の列を、柄の軸のまわりに回す"""
    verts = [(math.cos(math.tau * k / sides) * r * flat[0], math.sin(math.tau * k / sides) * r * flat[1], z) for z, r in profile for k in range(sides)]
    faces = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(len(profile) - 1) for k in range(sides)]
    faces += [tuple(range(sides))[::-1], tuple((len(profile) - 1) * sides + k for k in range(sides))]
    return dress(smoothed(kit.mesh(name, verts, faces, [mat])), mat, tone, metal)


def rings(z, r, wide, thick):
    """帯金の断面"""
    return [(z - wide, r), (z - wide, r + thick * 0.7), (z - wide * 0.7, r + thick), (z + wide * 0.7, r + thick), (z + wide, r + thick * 0.7), (z + wide, r)]


def ear(name, line, wide, mat):
    """うしろへ流れる耳。先のとがった、平たい角。内がわは金"""
    line = curve(line, 0.12)
    n, sides, verts, faces = len(line), 20, [], []
    for k, (x, z) in enumerate(line):
        a, b = line[max(0, k - 1)], line[min(n - 1, k + 1)]
        way = (b - a) / np.linalg.norm(b - a)
        t = k / (n - 1)
        r = wide * (0.62 + 0.75 * math.sin(math.pi * min(1, t * 1.25) * 0.72)) * (1 - t ** 3.2) + 0.03
        for i in range(sides):
            c, s = math.cos(math.tau * i / sides), math.sin(math.tau * i / sides)
            hollow = 0.42 * max(0, 1 - abs(c) * 2.2) * abs(s) * (1 - t ** 4)
            verts.append((x - way[1] * c * r, s * r * 0.62 * (1 - hollow), z + way[0] * c * r))
        if k:
            faces += [((k - 1) * sides + i, (k - 1) * sides + (i + 1) % sides, k * sides + (i + 1) % sides, k * sides + i) for i in range(sides)]
    faces += [tuple(range(sides))[::-1], tuple((n - 1) * sides + i for i in range(sides))]
    one = smoothed(kit.mesh(name, verts, faces, [mat]))
    across = np.abs(np.tile(np.cos(math.tau * np.arange(sides) / sides), n))
    along = np.repeat(np.arange(n) / (n - 1), sides)
    inner = step(0.50, 0.34, across) * step(0.86, 0.70, along)
    return dress(one, mat, np.array(STEEL) * 0.50 + (np.array(GOLD) - np.array(STEEL) * 0.50) * inner[:, None], 1.0)


def axe():
    steel, cloth = stuff('steel', 0.35, 0.78, 0.40, (2.4, 2.4, 2.4), 0.30, (9, 9, 9), 0.05), stuff('leather', 0.7, 0.80, 0.34, (5, 5, 2.2), 0.42, (13, 13, 8), 0.34)
    made = [blade(steel)]
    # 柄：木に、革のひもを、ななめに巻き上げる
    lines, sides = np.linspace(2.0, -11.6, 330), 40
    verts, tone = [], []
    for z in lines:
        bend = 0.22 * math.sin((z + 11.6) / 13.6 * math.pi)
        wrap = float(step(-2.35, -2.45, z) * step(-10.0, -9.9, z))
        for k in range(sides):
            a = math.tau * k / sides
            f = (z / 0.78 + k / sides) % 1.0
            # ひもの断面：上の縁が、上の段の下へもぐる
            strap = 0.13 * (1 - f) ** 0.6 * min(1, f / 0.10) + 0.05
            r = 0.40 + 0.06 * math.sin(z * 0.55) + wrap * strap
            verts.append((math.cos(a) * r * 1.12 + bend, math.sin(a) * r, z))
            grain = 0.82 + 0.30 * math.sin(a * 9 + 2.2 * math.sin(z * 0.7)) * (1 - wrap)
            shade = (0.55 + 0.75 * min(1, f / 0.12) * (1 - 0.35 * f)) if wrap > 0.5 else grain
            tone.append(np.array(LEATHER if wrap > 0.5 else WOOD) * shade)
    faces = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(len(lines) - 1) for k in range(sides)]
    faces += [tuple(range(sides)), tuple((len(lines) - 1) * sides + k for k in range(sides))[::-1]]
    shaft = smoothed(kit.mesh('haft', verts, faces, [cloth]))
    made.append(dress(shaft, cloth, np.array(tone)))
    for z, r, wide, thick in ((-2.2, 0.44, 0.20, 0.16), (-10.1, 0.46, 0.18, 0.16)):
        made.append(lathe('ring', rings(z, r, wide, thick), steel, GOLD, 1.0, (1.12, 1)))
    knob = [(-11.2, 0.40), (-11.3, 0.66), (-11.6, 0.80), (-12.0, 0.82), (-12.35, 0.66), (-12.55, 0.34), (-12.6, 0.05)]
    made.append(lathe('pommel', knob, steel, GOLD, 1.0))
    # 柄に巻いた赤い革ひもと、その 2 本の端。先に金の玉
    def cord(name, line, r):
        one = kit.tube(name, [(tuple(p), r * (1 + 0.10 * math.sin(k * 1.9))) for k, p in enumerate(line)], cloth, 12)
        return dress(smoothed(one), cloth, RED)

    wound = [Vector((math.cos(a) * 0.60 + 0.02, math.sin(a) * 0.56, -10.42 - a / math.tau * 0.23)) for a in np.arange(0, math.tau * 3.2, 0.28)]
    made.append(cord('cord', wound, 0.125))
    for k, (lean, l) in enumerate(((1.35, 2.7), (0.55, 3.5))):
        tail = [Vector((0.45 + lean * t + 0.22 * math.sin(t * 5 + k * 2), -0.62 - 0.28 * math.sin(t * 4 + k), -10.85 - l * t ** 1.15)) for t in np.linspace(0, 1, 22)]
        made.append(cord('tail', tail, 0.105))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.24, location=tail[-1])
        made.append(dress(smoothed(bpy.context.object), steel, GOLD, 1.0))
    # 刃を留める筒と、金の輪
    made.append(lathe('socket', [(-1.7, 0.52), (-1.7, 0.74), (-1.4, 0.80), (1.4, 0.80), (1.7, 0.74), (1.7, 0.52)], steel, DARK, 1.0, (1.1, 1)))
    for z in (-1.55, 1.55):
        made.append(lathe('ring', rings(z, 0.74, 0.17, 0.15), steel, GOLD, 1.0, (1.1, 1)))
    made.append(lathe('cap', [(1.7, 0.5), (1.75, 0.60), (2.1, 0.55), (2.35, 0.32), (2.42, 0.05)], steel, GOLD, 1.0))
    # うさぎの顔：両がわに
    for side in (-1, 1):
        face_, verts, faces, tone = 26, [(0, side * 1.42, 0)], [], [np.array(STEEL) * 0.62]
        for i in range(1, 12):
            t = i / 11
            for k in range(face_ * 2):
                a = math.tau * k / (face_ * 2)
                x, z = math.cos(a) * 1.30 * t, math.sin(a) * 1.22 * t
                y = 0.72 + 0.70 * math.sqrt(max(0, 1 - t * t))
                verts.append((x, side * y, z))
                tone.append(np.array(STEEL) * (0.62 + 0.16 * math.sin(a * 3 + t * 5) * t))
        m = face_ * 2
        faces += [(0, 1 + k, 1 + (k + 1) % m) if side < 0 else (0, 1 + (k + 1) % m, 1 + k) for k in range(m)]
        for i in range(10):
            a, b = 1 + i * m, 1 + (i + 1) * m
            faces += [((a + k, b + k, b + (k + 1) % m, a + (k + 1) % m) if side < 0 else (a + k, a + (k + 1) % m, b + (k + 1) % m, b + k)) for k in range(m)]
        made.append(dress(smoothed(kit.mesh('face', verts, faces, [steel])), steel, np.array(tone), 1.0))
        for dx, ink_ in ((-0.52, ICE), (0.52, GOLD)):
            y = side * (0.72 + 0.70 * math.sqrt(1 - (dx / 1.3) ** 2 - (0.16 / 1.22) ** 2) + 0.02)
            bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.095, major_segments=28, minor_segments=10, location=(dx, y, 0.16), rotation=(math.pi / 2, 0, 0))
            made.append(dress(smoothed(bpy.context.object), steel, np.array(GOLD), 1.0))
            for turn in (-1, 1):
                bpy.ops.mesh.primitive_cube_add(size=1, location=(dx, y, 0.16), rotation=(0, turn * math.pi / 4, 0), scale=(0.50, 0.12, 0.13))
                made.append(dress(bpy.context.object, steel, np.array(DARK) * 0.4 if ink_ is GOLD else ICE, 0.0))
        for k in range(5):
            x = (k - 2) * 0.23
            z = -0.50 + 0.10 * (k - 2) ** 2 * 0.42
            y = side * (0.72 + 0.70 * math.sqrt(max(0, 1 - (x / 1.3) ** 2 - (z / 1.22) ** 2)))
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, (k - 2) * -0.16, 0), scale=(0.055, 0.09, 0.26))
            made.append(dress(bpy.context.object, steel, np.array(DARK) * 0.35, 0.0))
    made.append(ear('ear', [(0.55, 0.85), (1.5, 1.55), (2.7, 1.75), (3.9, 1.35)], 0.50, steel))
    made.append(ear('ear', [(0.75, 0.05), (1.9, 0.30), (3.0, 0.05), (4.0, -0.75)], 0.46, steel))
    return made


# 壁に刺さったときの向き：刃は左奥へ食いこみ、柄は右下の手前へ突き出る
INTO = Vector((-0.70, 0.64, -0.31)).normalized()
DOWN = Vector((0.36, -0.42, -0.83))
DOWN = (DOWN - INTO * DOWN.dot(INTO)).normalized()
SUNK = 1.45
# 刃の面と、壁の面が交わる線の向き。裂け目は、ここに開く
CUT = (-DOWN).cross(-INTO).cross(Vector((0, 1, 0))).normalized()


def stick(made):
    """壁の面を横切る所の真ん中が、原点に来るように置く"""
    x, z = -INTO, -DOWN
    turn = Matrix((x, z.cross(x), z)).transposed().to_4x4()
    middle = turn @ Vector((-7.1, 0, 0.3))
    entry = INTO * (SUNK / INTO.y)
    place = Matrix.Translation(entry - middle) @ turn
    bpy.context.view_layer.update()
    for one in made:
        one.matrix_world = place @ one.matrix_world


def bite(many, long_, fresh, seed=3, wide=0.30, low=0.0):
    """刃の入った口：裂け目と、木目（たて）にそって起き上がった、細い木のささくれ"""
    rng = random.Random(seed)
    wood = stuff('wood', 0.8, 0.6, 0.35, (14, 14, 1.6), 0.45)
    way = CUT if CUT.z > 0 else -CUT
    side = Vector((way.z, 0, -way.x))
    slit, rows = [], 40
    for i in range(rows + 1):
        t = i / rows * 2 - 1
        w = wide * (1 - abs(t) ** 2.4) * (1 + 0.28 * math.sin(t * 17) + 0.22 * math.sin(t * 41 + 1)) + 0.012
        for s in (-1, 1):
            slit.append(tuple(way * (t * long_ - low) + side * s * w + Vector((0, -0.03, 0))))
    dress(kit.mesh('slit', slit, [(k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2) for k in range(rows)], [wood]), wood, (0.012, 0.008, 0.006))
    for k in range(many):
        t, s = rng.uniform(-1, 1), rng.choice((-1, 1))
        root = way * (t * long_ * 0.95 - low) + side * s * (wide * (1 - abs(t) ** 2.4) + rng.uniform(-0.02, 0.10))
        # 木目にそって、上か下へ。浮き上がり方は、ばらばら
        up = 1 if rng.random() < 0.5 + 0.4 * t else -1
        lean = rng.uniform(0.10, 0.75)
        dirn = (Vector((0, 0, up)) + side * s * rng.uniform(-0.05, 0.38) + Vector((0, -lean, 0))).normalized()
        l, w, h = rng.uniform(0.45, 1.9) * (1 - 0.3 * abs(t)), rng.uniform(0.045, 0.15), rng.uniform(0.03, 0.08)
        flat = dirn.cross(Vector((0, -1, 0))).normalized()
        out = flat.cross(dirn)
        a = [root + flat * w + out * -h, root - flat * w + out * -h, root - flat * w * 0.8 + out * h, root + flat * w * 0.8 + out * h]
        tip = root + dirn * l
        mid = root + dirn * l * 0.55 + Vector((0, 0.10 * l * lean, 0))
        b = [mid + flat * w * 0.72 - out * h * 0.6, mid - flat * w * 0.6 - out * h * 0.6, mid - flat * w * 0.5 + out * h * 0.6, mid + flat * w * 0.6 + out * h * 0.6]
        verts = [tuple(p) for p in (*a, *b, tip + flat * w * rng.uniform(-0.6, 0.6))]
        faces = [(0, 1, 2, 3)[::-1], (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)]
        tone = np.array((0.40, 0.24, 0.115)) * rng.uniform(0.6, 1.35) if fresh else np.array((0.115, 0.072, 0.046)) * rng.uniform(0.7, 1.3)
        dress(kit.mesh('shard', verts, faces, [wood]), wood, tone)


def chip(seed):
    """飛び散る木くず 1 つ"""
    rng = random.Random(seed)
    wood = stuff('wood', 0.8, 0.5, 0.3, (14, 14, 1.6), 0.45)
    l, w = rng.uniform(1.0, 1.5), rng.uniform(0.20, 0.34)
    line = [(-w * 0.3, -l), (w * 0.9, -l * 0.62), (w, 0.1), (w * 0.35, l), (-w * 0.45, l * 0.55), (-w, -0.15), (-w * 0.8, -l * 0.7)]
    verts = [(x, -0.10 * (1 - abs(z / l)) - 0.04, z) for x, z in line] + [(x * 0.9, 0.08, z * 0.95) for x, z in line]
    n = len(line)
    faces = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)]
    dress(kit.mesh('chip', verts, faces, [wood]), wood, np.array((0.56, 0.34, 0.16)))


if __name__ == '__main__':
    folder, *names = kit.arguments()
    for name in names or ('fly', 'stuck', 'scar', 'chip-a', 'chip-b'):
        kit.start()
        if name == 'fly':
            axe()
            shoot(folder, 'fly', anchor=(-1.2, -2.0), tall=1.6)
        elif name == 'stuck':
            stick(axe())
            bite(70, 3.7, True, low=0.95)
            wall()
            shoot(folder, 'stuck', anchor=(0, 0), tall=8.0)
        elif name == 'scar':
            bite(34, 3.6, False, 8, 0.24)
            wall()
            shoot(folder, 'scar', anchor=(0, 0), tall=2.0)
        else:
            chip(ord(name[-1]))
            shoot(folder, name, anchor=(0, 0), tall=0.5)
