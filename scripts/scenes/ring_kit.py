"""
ELDEN RING の世界の土地と建物を組む道具：起伏・草・森・とがったアーチ・城・石橋・旅人。
面の数が多い物（草・森・石積み）は、numpy でまとめて作る。
"""
import math

import bpy
import numpy as np
from mathutils import Vector

import kit
from goldtree import quick_mesh, tinted
from hextech import LEAFY, SOLID, blocks, bow, lathe, sweep, tag

rng = np.random.default_rng(41)


# ---- 起伏 ----
class Noise:
    """繰り返しの目立たない、なめらかなむら（-1〜1）"""

    def __init__(self, seed):
        self.grid = np.random.default_rng(seed).random((256, 256)) * 2 - 1

    def __call__(self, x, y):
        i, j = np.floor(x).astype(int), np.floor(y).astype(int)
        s, t = x - i, y - j
        s, t = s * s * s * (s * (s * 6 - 15) + 10), t * t * t * (t * (t * 6 - 15) + 10)
        g = lambda a, b: self.grid[a % 256, b % 256]
        return (g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t

    def fbm(self, x, y, octaves=5, gain=0.5):
        total, amp = 0, 1.0
        for k in range(octaves):
            total = total + amp * self(x * 2 ** k + k * 17.3, y * 2 ** k + k * 9.1)
            amp *= gain
        return total * (1 - gain) / (1 - gain ** octaves)

    def ridge(self, x, y, octaves=5, gain=0.5):
        """尾根の立った山（0〜1）"""
        total, amp, hold = 0, 1.0, 1.0
        for k in range(octaves):
            v = (1 - np.abs(self(x * 2 ** k + k * 13.7, y * 2 ** k + k * 7.7))) ** 2 * hold
            hold = np.clip(v * 1.6, 0, 1)
            total = total + amp * v
            amp *= gain
        return total * (1 - gain) / (1 - gain ** octaves)


def step(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def fan(name, high, eye, near, far, spread_, cells, mat, toward=0.0):
    """カメラの前へ、扇の形に広がる地面。近いほど細かい。toward は、奥（+y）から右へ何度の向きか"""
    n, m = cells
    a = np.radians(toward + np.linspace(-spread_, spread_, n + 1))
    r = near * (far / near) ** np.linspace(0, 1, m + 1)
    A, R = np.meshgrid(a, r)
    X, Y = eye[0] + R * np.sin(A), eye[1] + R * np.cos(A)
    verts = np.stack([X, Y, high(X, Y)], -1).reshape(-1, 3)
    i = np.arange(m)[:, None] * (n + 1) + np.arange(n)
    faces = np.stack([i, i + 1, i + n + 2, i + n + 1], -1).reshape(-1, 4)
    return quick_mesh(name, verts, faces, mat, None, SOLID, True)


def ground(name, turf, rock, light, slope=0.72, soft=0.16, fine=0.05, dark=0.5, rough=3.2):
    """平らな所は草、急な所は岩に塗り分ける質感。rough は、岩肌の凹凸の深さ（遠くの山が、粘土のように見えないように）"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = 1.0
    shape, split, where, stretch, noise, wide = (n.new(f'ShaderNode{k}') for k in ('NewGeometry', 'SeparateXYZ', 'TexCoord', 'Mapping', 'TexNoise', 'TexNoise'))
    link(shape.outputs['Normal'], split.inputs[0])
    link(where.outputs['Object'], stretch.inputs[0])
    stretch.inputs['Scale'].default_value = (fine, fine, fine * 2.6)
    link(stretch.outputs[0], noise.inputs['Vector'])
    link(where.outputs['Object'], wide.inputs['Vector'])
    wide.inputs['Scale'].default_value = fine * 0.22
    noise.inputs['Detail'].default_value = wide.inputs['Detail'].default_value = 6

    def ramp(source, lo, hi, a=0.0, c=1.0):
        one = n.new('ShaderNodeMapRange')
        one.interpolation_type = 'SMOOTHSTEP'
        for key, value in (('From Min', lo), ('From Max', hi), ('To Min', a), ('To Max', c)):
            one.inputs[key].default_value = value
        link(source, one.inputs[0])
        return one.outputs[0]

    def mix(a, c, f):
        one = n.new('ShaderNodeMix')
        one.data_type = 'RGBA'
        for key, value in (('A', a), ('B', c)):
            if isinstance(value, tuple):
                one.inputs[key].default_value = (*value, 1)
            else:
                link(value, one.inputs[key])
        link(f, one.inputs['Factor'])
        return one.outputs['Result']

    chip, relief = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBump')
    link(stretch.outputs[0], chip.inputs['Vector'])
    chip.noise_type = 'RIDGED_MULTIFRACTAL'
    chip.inputs['Scale'].default_value, chip.inputs['Detail'].default_value = 1.4, 9
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = 0.75, rough
    link(chip.outputs[0], relief.inputs['Height'])
    link(relief.outputs[0], b.inputs['Normal'])
    dim = lambda c: tuple(v * dark for v in c)
    grass = mix(mix(dim(turf), turf, ramp(noise.outputs[0], 0.34, 0.66)), light, ramp(wide.outputs[0], 0.50, 0.74, 0.0, 0.7))
    stone = mix(dim(rock), rock, ramp(noise.outputs[0], 0.32, 0.66))
    link(mix(stone, grass, ramp(split.outputs['Z'], slope - soft, slope + soft)), b.inputs['Base Color'])
    return m


# ---- 草と森 ----
def grass(high, places, size, tones, name='grass', lean=(0.15, 0.6), part=LEAFY):
    """places（x, y の列）に 1 本ずつ葉を生やす。tones は（根もとの色, 先の色）の組の列"""
    n = len(places)
    x, y = places[:, 0], places[:, 1]
    z = high(x, y) - 0.02
    tall = size * rng.uniform(0.45, 1.25, n)
    a, b = rng.uniform(0, math.tau, n), rng.uniform(0, math.tau, n)
    bend = tall * rng.uniform(*lean, n)
    w = tall * rng.uniform(0.022, 0.045, n)
    rows = []
    for u in (0, 0.4, 0.75, 1.0):
        k = w * (1 - u) ** 0.6 * (1.15 if u else 0.8)
        qx, qy, qz = x + np.cos(b) * bend * u * u, y + np.sin(b) * bend * u * u, z + tall * (u - 0.18 * u * u)
        rows += [np.stack([qx - np.cos(a) * k, qy - np.sin(a) * k, qz], 1), np.stack([qx + np.cos(a) * k, qy + np.sin(a) * k, qz], 1)]
    verts = np.stack(rows, 1).reshape(-1, 3)
    cell = np.array([(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6)])
    faces = (np.arange(n)[:, None, None] * 8 + cell[None]).reshape(-1, 4)
    kind = rng.integers(0, len(tones), n)
    low, top = np.array([t[0] for t in tones])[kind], np.array([t[1] for t in tones])[kind]
    fade = np.array([0.15, 0.55, 1.0])[None, :, None]
    colour = (low[:, None] + (top - low)[:, None] * fade).reshape(-1, 3) * np.repeat(rng.uniform(0.7, 1.25, n), 3)[:, None]
    return quick_mesh(name, verts, faces, tinted(name, 0.9), colour, part)


def forest(high, places, sizes, tones, name='forest'):
    """遠くの森。1 本は、少しずつ乱した 3 段の円すい"""
    n, sides = len(places), 7
    x, y = places[:, 0], places[:, 1]
    z = high(x, y)
    verts, faces, colours = [], [], []
    tone = np.array(tones)[rng.integers(0, len(tones), n)] * rng.uniform(0.7, 1.25, n)[:, None]
    for layer, (lo, hi, r) in enumerate(((0.10, 0.52, 0.20), (0.34, 0.78, 0.155), (0.58, 1.02, 0.10))):
        turn = rng.uniform(0, math.tau, (n, 1)) + np.arange(sides) * math.tau / sides
        wide = sizes[:, None] * r * rng.uniform(0.72, 1.2, (n, sides))
        ring = np.stack([x[:, None] + wide * np.cos(turn), y[:, None] + wide * np.sin(turn), z[:, None] + sizes[:, None] * (lo + rng.uniform(-0.03, 0.03, (n, sides)))], -1)
        tip = np.stack([x, y, z + sizes * hi], 1)[:, None]
        base = sum(len(v) for v in verts)
        verts.append(np.concatenate([ring, tip], 1).reshape(-1, 3))
        k = np.arange(sides)
        cell = np.stack([k, (k + 1) % sides, np.full(sides, sides)], 1)
        faces.append((base + np.arange(n)[:, None, None] * (sides + 1) + cell[None]).reshape(-1, 3))
        colours.append(np.repeat(tone * (0.75 + 0.2 * layer), sides, 0))
    return quick_mesh(name, np.concatenate(verts), np.concatenate(faces), tinted(name, 1.0), np.concatenate(colours), LEAFY)


# ---- 石の建物 ----
def far(mat, k):
    """大きな建物には、くぼみと角の塗りも、大きくかける"""
    for one in mat.node_tree.nodes:
        if one.type == 'AMBIENT_OCCLUSION':
            one.inputs['Distance'].default_value *= k
    return mat


def pointed(half, spring):
    """とがったアーチの、高さ v での半分の幅。half は下の半幅、spring は曲がり始める高さ"""
    r = half * 2.0
    return lambda v: np.where(v < spring, half, np.sqrt(np.maximum(r * r - np.maximum(v - spring, 0) ** 2, 0)) - (r - half))


def shallow(half, spring, rise):
    """横に広く、浅いアーチの、高さ v での半分の幅"""
    r = (half * half + rise * rise) / (2 * rise)
    return lambda v: np.where(v < spring, half, np.where(v < spring + rise, np.sqrt(np.maximum(r * r - (v - spring + r - rise) ** 2, 0)), -9.0))


def lintel(place, half, spring, rise, band, deep, stones=19):
    """浅いアーチのふちの、くさび石と、両側に積んだ柱石"""
    r, parts = (half * half + rise * rise) / (2 * rise), []
    top = math.asin(half / r)
    for k in range(stones):
        t = -top + 2 * top * (k + 0.5) / stones
        key = 1.28 if k == stones // 2 else 1.0
        parts.append((place((r + band / 2) * math.sin(t), spring + rise - r + (r + band / 2) * math.cos(t), 0), ((r + band) * 2 * top / stones * 0.965, deep, band * key), -t))
    count = max(1, round(spring / (band * 0.8)))
    for side in (-1, 1):
        for k in range(count):
            parts.append((place(side * (half + band / 2), spring * (k + 0.5) / count, 0), (band * (1.0 if k % 2 else 1.18), deep, spring / count * 0.96), 0))
    return parts


def voussoirs(place, half, spring, band, deep, mat, stones=11, broken=0.0, round_=0.03):
    """アーチのふちの、くさび石。place(u, v, w) が、壁の面の座標から場所を決める（u は横、v は高さ、w は手前）"""
    r, parts = half * 2.0, []
    top = math.acos((r - half) / r)
    for side in (-1, 1):
        for k in range(stones):
            t = top * (k + 0.5) / stones
            if broken and k / stones > broken and side > 0:
                continue
            u, v = side * (r * math.cos(t) - (r - half) + band / 2 * math.cos(t)), spring + (r + band / 2) * math.sin(t)
            parts.append((place(u, v, 0), (band, deep, (r + band) * top / stones * 0.96), side * t))
        count = max(1, round(spring / (band * 1.25)))
        for k in range(count):
            parts.append((place(side * (half + band / 2), spring * (k + 0.5) / count, 0), (band, deep, spring / count * 0.96), 0))
    return parts


def standing(name, parts, face, mat, round_=0.03, rough=0.015):
    """壁の面に立てて並べた石。parts は（場所, （横, 奥行き, 縦）, 面の中での回り）、face は壁の向き（z 回り）"""
    from mathutils import Matrix
    verts, faces = [], []
    for at, size, roll in parts:
        frame = Matrix.Translation(at) @ Matrix.Rotation(face, 4, 'Z') @ Matrix.Rotation(-roll, 4, 'Y')
        base = len(verts)
        for z in (-0.5, 0.5):
            for x, y in ((-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)):
                jit = rng.uniform(-rough, rough, 3)
                verts.append(tuple(frame @ Vector((x * size[0] + jit[0], y * size[1] + jit[1], z * size[2] + jit[2]))))
        faces += [tuple(base + i for i in face_) for face_ in kit.BOX]
    made = mesh_of(name, verts, faces, mat)
    kit.bevel(made, round_, 2)
    return tag(made, SOLID)


def mesh_of(name, verts, faces, mat):
    return kit.mesh(name, verts, faces, [mat])


def wall(at, face, wide, tall, mat, holes=(), stone=(0.9, 0.42), deep=0.8, ragged=None, name='wall'):
    """石積みの壁。holes は（真ん中の u, 下の v, 半幅, 曲がり始め）のとがった窓。ragged(u) は、崩れたあとの高さ"""
    c, s = math.cos(face), math.sin(face)
    place = lambda u, v, w: (at[0] + u * c - w * s, at[1] + u * s + w * c, at[2] + v)
    shapes = [(a, b, (pointed(half, spring) if not rise else shallow(half, spring, *rise))) for a, b, half, spring, *rise in holes]
    parts, v, row = [], 0.0, 0
    while v < tall:
        h = stone[1] * rng.uniform(0.85, 1.15)
        u = -wide / 2 + (stone[0] / 2 if row % 2 else 0) - stone[0]
        while u < wide / 2:
            w = stone[0] * rng.uniform(0.75, 1.3)
            mid, up = u + w / 2, v + h / 2
            top = ragged(mid) if ragged else tall
            inside = any(abs(mid - a) < float(shape(np.array(up - b))) + w * 0.42 and up > b for a, b, shape in shapes)
            if up < top and not inside and -wide / 2 <= mid <= wide / 2:
                parts.append((place(mid, up, rng.uniform(-0.05, 0.05) * deep), (w * 0.965, deep, h * 0.95), rng.uniform(-0.008, 0.008)))
            u += w
        v += h
        row += 1
    standing(name, parts, face, mat, 0.035, 0.018)
    for a, b, half, spring, *rise in holes:
        shift = lambda u, v, w, a=a, b=b: place(u + a, v + b, w)
        standing(name + '-arch', lintel(shift, half, spring, *rise, 0.62, deep * 1.25) if rise else voussoirs(shift, half, spring, 0.42, deep * 1.25, mat), face, mat, 0.03)
    return place


def bridge(start, end, high, deck, span, mat, gaps=(), thick=5.0, deep=6.0):
    """谷を渡る石橋。とがったアーチが並び、gaps の番号の間は落ちている"""
    a, b = Vector((*start, 0)), Vector((*end, 0))
    long_ = (b - a).length
    face = math.atan2(b.y - a.y, b.x - a.x)
    count = max(2, round(long_ / span))
    c, s = math.cos(face), math.sin(face)
    parts = []
    for k in range(count + 1):
        p = a + (b - a) * (k / count)
        low = float(high(np.array(p.x), np.array(p.y))) - 2
        tall = deck - low
        broken = k in gaps or (k - 1) in gaps
        rows = max(2, int(tall / 4))
        for i in range(rows):
            if broken and i / rows > 0.72:
                continue
            parts.append(((p.x, p.y, low + tall * (i + 0.5) / rows), (thick * (1.25 - 0.3 * i / rows), deep * (1.15 - 0.15 * i / rows), tall / rows * 0.98), 0))
        if k < count and k not in gaps:
            half = long_ / count / 2 - thick / 2
            m = a + (b - a) * ((k + 0.5) / count)
            r = half * 1.25
            for side in (-1, 1):
                for j in range(6):
                    t = (j + 0.5) / 6 * math.acos(0.25 / 1.25)
                    u, v = side * (r * math.cos(t) - r + half), deck - half * 1.30 + r * math.sin(t)
                    parts.append(((m.x + u * c, m.y + u * s, v), (2.0, deep * 0.94, r * 0.26), side * t))
            for j in range(7):
                u = (j - 3) / 7 * (long_ / count)
                parts.append(((m.x + u * c, m.y + u * s, deck + 0.6), (long_ / count / 7 * 0.98, deep, 3.0), 0))
    return standing('bridge', parts, face, mat, 0.12, 0.10)


def spire(x, y, z, r, tall, stone, roof, sides=10, cap=1.7, lean=0.0):
    """城の塔。胴・張り出した見張り台・とがった屋根"""
    lathe('tower', [(r * 1.18, 0), (r * 1.02, tall * 0.14), (r, tall * 0.8), (r * 1.28, tall * 0.9), (r * 1.30, tall)], sides, stone, (x, y, z), lean, r * 0.06)
    teeth = []
    for k in range(sides):
        a = lean + math.tau * (k + 0.5) / sides
        teeth.append(((x + r * 1.18 * math.cos(a), y + r * 1.18 * math.sin(a), z + tall * 1.0 + r * 0.17), (r * 0.36, r * 0.24, r * 0.40), a + math.pi / 2, (0, 0)))
    blocks('teeth', teeth, stone, r * 0.03, 0.0)
    if cap:
        lathe('roof', [(r * 1.12, tall * 1.0), (r * 0.55, tall + r * cap * 1.1), (r * 0.18, tall + r * cap * 2.2), (r * 0.03, tall + r * cap * 3.1)], sides, roof, (x, y, z), lean, r * 0.02)


def castle(at, big, stone, roof):
    """岩の上の城。真ん中ほど高い塔が、重なり合って立つ"""
    x0, y0, z0 = at
    plan = [(0, 0, 0.115, 1.00, 2.1), (-0.17, 0.06, 0.075, 0.80, 2.0), (0.16, 0.10, 0.080, 0.74, 2.1), (0.05, -0.16, 0.066, 0.58, 1.9), (-0.10, -0.18, 0.055, 0.50, 1.8), (0.28, -0.06, 0.062, 0.52, 1.9), (-0.30, -0.04, 0.066, 0.48, 1.8),
            (-0.44, -0.16, 0.058, 0.34, 0), (0.43, -0.16, 0.060, 0.36, 1.7), (-0.22, -0.28, 0.050, 0.30, 0), (0.18, -0.30, 0.052, 0.32, 0), (0.56, 0.02, 0.050, 0.27, 1.7), (-0.58, 0.04, 0.048, 0.25, 0), (0.02, 0.16, 0.05, 0.90, 2.4)]
    for x, y, r, tall, cap in plan:
        spire(x0 + x * big, y0 + y * big, z0 - 0.06 * big, r * big, tall * big * 0.78, stone, roof, 10, cap, rng.uniform(0, 1))
    walls, teeth = [], []
    order = [(-0.58, 0.04), (-0.44, -0.16), (-0.22, -0.28), (0.18, -0.30), (0.43, -0.16), (0.56, 0.02)]
    for (xa, ya), (xb, yb) in zip(order, order[1:]):
        long_ = math.hypot(xb - xa, yb - ya) * big
        face = math.atan2(yb - ya, xb - xa)
        tall = 0.19 * big
        n = max(3, round(long_ / (0.045 * big)))
        for k in range(n):
            t = (k + 0.5) / n
            x, y = x0 + (xa + (xb - xa) * t) * big, y0 + (ya + (yb - ya) * t) * big
            walls.append(((x, y, z0 - 0.08 * big + tall / 2), (long_ / n * 1.01, 0.045 * big, tall * 1.1), 0))
            if k % 2 == 0:
                teeth.append(((x, y, z0 - 0.08 * big + tall * 1.07 + 0.012 * big), (long_ / n * 0.8, 0.046 * big, 0.030 * big), 0))
        standing('rampart', walls + teeth, face, stone, big * 0.004, big * 0.001)
        walls, teeth = [], []


def boulders(places, sizes, high, mat, name='boulder', sunk=0.28):
    """角の立った自然の岩。散らした点を包む形を、1 つずつ作る"""
    import bmesh
    made = bmesh.new()
    for (x, y), size in zip(places, sizes):
        z = float(high(np.array(x), np.array(y)))
        stretch = np.array((rng.uniform(0.8, 1.5), rng.uniform(0.7, 1.1), rng.uniform(0.55, 1.0))) * size
        turn, points = rng.uniform(0, math.tau), []
        for _ in range(22):
            p = rng.normal(size=3)
            p = p / np.linalg.norm(p) * rng.uniform(0.80, 1.0) * stretch
            points.append(made.verts.new((x + p[0] * math.cos(turn) - p[1] * math.sin(turn), y + p[0] * math.sin(turn) + p[1] * math.cos(turn), z + p[2] + stretch[2] * (1 - 2 * sunk))))
        hull = bmesh.ops.convex_hull(made, input=points)
        bmesh.ops.delete(made, geom=[v for v in hull['geom_interior'] if isinstance(v, bmesh.types.BMVert)], context='VERTS')
    data = bpy.data.meshes.new(name)
    made.to_mesh(data)
    made.free()
    data.materials.append(mat)
    one = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(one)
    kit.bevel(one, 0.035, 2)
    return tag(one, SOLID)


def statue(x, y, z, face, mat, tall=2.0):
    """台座の上に座る、耳の垂れたうさぎの石像"""
    c, s = math.cos(face), math.sin(face)
    turn = lambda px, py, pz: (x + px * c - py * s, y + px * s + py * c, z + pz)
    blocks('plinth', [(turn(0, 0, 0.16), (1.30, 1.30, 0.32), face, (0, 0)), (turn(0, 0, 0.62), (1.02, 1.02, 0.66), face, (0, 0)), (turn(0, 0, 1.02), (1.20, 1.20, 0.16), face, (0, 0))], mat, 0.03, 0.01)

    def lump(px, py, pz, rx, ry, rz, tilt=0.0):
        verts, faces, n, m = [], [], 14, 20
        for i in range(n + 1):
            t = math.pi * i / n
            for k in range(m):
                a = math.tau * k / m
                q = Vector((rx * math.sin(t) * math.cos(a), ry * math.sin(t) * math.sin(a), rz * math.cos(t)))
                q = Vector((q.x, q.y * math.cos(tilt) - q.z * math.sin(tilt), q.y * math.sin(tilt) + q.z * math.cos(tilt)))
                verts.append(turn(px + q.x, py + q.y, pz + q.z))
        faces = [(i * m + k, (i + 1) * m + k, (i + 1) * m + (k + 1) % m, i * m + (k + 1) % m) for i in range(n) for k in range(m)]
        tag(kit.mesh('lump', verts, faces, [mat], smooth=True), SOLID)

    lump(0, -0.10, 1.10 + 0.36, 0.40, 0.46, 0.44, 0.2)
    lump(0, 0.10, 1.10 + 0.72, 0.29, 0.28, 0.46, 0.18)
    lump(0, 0.22, 1.10 + 1.18, 0.24, 0.29, 0.25)
    for side in (-1, 1):
        lump(0.30 * side, 0.12, 1.10 + 0.20, 0.17, 0.34, 0.20)
        lump(0.13 * side, 0.36, 1.10 + 0.28, 0.085, 0.095, 0.30)
        path = [(*turn(0.08 * side, 0.12, 2.48), 0.05, 0.05), (*turn(0.20 * side, 0.02, 2.62), 0.10, 0.07), (*turn(0.32 * side, 0.02, 2.46), 0.13, 0.07), (*turn(0.36 * side, 0.06, 2.12), 0.14, 0.07), (*turn(0.33 * side, 0.10, 1.80), 0.05, 0.04)]
        sweep('ear', bow(path, 18), mat, 0.02, side=(-s, c, 0))


# ---- 光る金の線：大きな輪の印と、地面に書いたサイン ----
def ribbon(points, mat, z=0.0, thick=0.5, count=60, part=1, scale=1.0, at=(0, 0)):
    """筆で引いたような線。points は（x, y, 半分の幅）で、あいだをなめらかにつなぐ"""
    path = bow([(at[0] + x * scale, at[1] + y * scale, z, w * scale, thick * w * scale) for x, y, w in points], count)
    return sweep('ribbon', path, mat, 0.0, part, side=(0, 0, 1))


def arc(x, y, r, start, end, w, mat, z=0.0, kind='open', lean=40):
    """円弧。open は両端を細く、round は、ペン先を傾けて書いたように太さが変わる"""
    n = max(10, int(abs(end - start) / 5))
    points = []
    for i in range(n + 1):
        u = i / n
        t = math.radians(start + (end - start) * u)
        fat = 0.22 + 0.78 * math.sin(math.pi * u) ** 0.7 if kind == 'open' else 0.45 + 0.55 * abs(math.cos(t - math.radians(lean)))
        points.append((x + r * math.cos(t), y + r * math.sin(t), w * fat))
    return ribbon(points, mat, z, 0.5, n * 3)


def leaves(x, y, r, start, end, gap, long_, w, mat, z=0.0, out=1):
    """円弧から生える、細い葉。大樹の枝のように、進む向きへ寝かせる"""
    t = start
    while t < end:
        a = math.radians(t)
        ahead = np.array((-math.sin(a), math.cos(a)))
        away = np.array((math.cos(a), math.sin(a))) * out
        p = np.array((x + r * math.cos(a), y + r * math.sin(a)))
        ribbon([(*p, w * 0.5), (*(p + ahead * long_ * 0.35 + away * long_ * 0.22), w), (*(p + ahead * long_ * 0.72 + away * long_ * 0.62), w * 0.7), (*(p + ahead * long_ * 0.92 + away * long_ * 1.05), w * 0.05)], mat, z, 0.5, 14)
        t += gap


# ひと筆で書いた、耳の立ったうさぎ。両わきへ、線の端が流れる（x, y, 半分の幅）
SIGIL = [
    [(-2.05, -0.62, 0.004), (-1.70, -0.80, 0.030), (-1.25, -0.78, 0.045), (-0.96, -0.42, 0.050), (-0.92, 0.10, 0.058), (-0.72, 0.52, 0.062), (-0.80, 1.10, 0.052), (-0.80, 1.72, 0.040), (-0.58, 2.02, 0.036), (-0.36, 1.66, 0.044), (-0.30, 1.05, 0.050), (-0.20, 0.74, 0.044), (0.0, 0.68, 0.034),
     (0.20, 0.74, 0.044), (0.30, 1.05, 0.050), (0.36, 1.66, 0.044), (0.58, 2.02, 0.036), (0.80, 1.72, 0.040), (0.80, 1.10, 0.052), (0.72, 0.52, 0.062), (0.92, 0.10, 0.058), (0.90, -0.36, 0.052), (0.52, -0.74, 0.056), (0.0, -0.88, 0.060), (-0.55, -0.74, 0.050), (-0.74, -0.50, 0.010)],
    [(0.62, -0.86, 0.006), (1.05, -0.98, 0.036), (1.50, -0.86, 0.042), (1.82, -0.66, 0.026), (2.10, -0.72, 0.004)],
    [(-0.10, -0.30, 0.030), (0.0, -0.37, 0.036), (0.10, -0.30, 0.030)],
    [(0.0, -0.37, 0.026), (0.0, -0.50, 0.012)],
]


def sigil(at, scale, mat, z=0.0, flat=0.35):
    """地面に書く、呼びだしのサイン"""
    for stroke in SIGIL:
        ribbon(stroke, mat, z, flat, 26 * len(stroke) // 2, 1, scale, at)
    for side in (-1, 1):
        x, y = 0.40 * side, 0.02
        ribbon([(x + 0.135 * math.cos(t), y + 0.135 * math.sin(t), 0.020 + 0.016 * abs(math.cos(t - 0.7))) for t in np.linspace(0, math.tau, 25)], mat, z, flat, 72, 1, scale, at)


# ---- 旅人：うさぎの耳のついた頭巾と、長い外套 ----
def traveller(x, y, z, face, cloth, dark, metal, tall=1.75, sit=False):
    """face は、向いている方（z 回り、0 で +y）"""
    parts = 44
    rows = [(0.0, 0.46, 0.34), (0.10, 0.43, 0.31), (0.30, 0.36, 0.26), (0.52, 0.29, 0.21), (0.70, 0.25, 0.175), (0.80, 0.235, 0.15), (0.855, 0.14, 0.12)]
    if sit:
        rows = [(0.0, 0.62, 0.56), (0.10, 0.60, 0.52), (0.22, 0.50, 0.42), (0.36, 0.34, 0.28), (0.47, 0.27, 0.19), (0.55, 0.23, 0.15), (0.60, 0.14, 0.12)]
    c, s = math.cos(face), math.sin(face)
    turn = lambda px, py, pz: (x + px * c - py * s, y + px * s + py * c, z + pz)
    verts, faces = [], []
    for i, (h, rx, ry) in enumerate(rows):
        loose = 1 - i / (len(rows) - 1)
        for k in range(parts):
            a = math.tau * k / parts
            fold = 1 + (0.11 * math.sin(a * 7 + 0.6 * i) + 0.06 * math.sin(a * 13 + 1.3)) * loose
            # 風で、裾が右へ流れる
            blow = 0.0 if sit else 0.30 * loose ** 2 * max(0.0, math.cos(a - 0.35)) ** 0.8
            verts.append(turn(rx * fold * math.cos(a) + blow, ry * fold * math.sin(a), h * tall + (0.03 * math.sin(a * 5) if i == 0 else 0)))
    for i in range(len(rows) - 1):
        faces += [(i * parts + k, i * parts + (k + 1) % parts, (i + 1) * parts + (k + 1) % parts, (i + 1) * parts + k) for k in range(parts)]
    faces.append(tuple((len(rows) - 1) * parts + k for k in range(parts)))
    tag(kit.mesh('cloak', verts, faces, [cloth], smooth=True), SOLID)
    top = rows[-1][0] * tall
    hood, hoods = [], []
    for i in range(9):
        t = math.pi * i / 8
        for k in range(20):
            a = math.tau * k / 20
            hood.append(turn(0.150 * math.sin(t) * math.cos(a), 0.160 * math.sin(t) * math.sin(a) - 0.02, top + 0.115 + 0.165 * math.cos(t)))
    hoods = [(i * 20 + k, i * 20 + (k + 1) % 20, (i + 1) * 20 + (k + 1) % 20, (i + 1) * 20 + k) for i in range(8) for k in range(20)]
    tag(kit.mesh('hood', hood, hoods, [cloth], smooth=True), SOLID)
    # 垂れた長い耳。先のほうがふくらむ
    for side in (-1, 1):
        path = [(*turn(0.05 * side, 0, top + 0.20), 0.055, 0.050), (*turn(0.115 * side, 0.0, top + 0.335), 0.092, 0.060), (*turn(0.205 * side, -0.02, top + 0.345), 0.118, 0.065), (*turn(0.285 * side, -0.03, top + 0.20), 0.134, 0.065), (*turn(0.315 * side, -0.03, top - 0.04), 0.124, 0.060), (*turn(0.29 * side, -0.02, top - 0.24), 0.040, 0.03)]
        sweep('ear', bow(path, 18), cloth, 0.02, side=(-s, c, 0))
    # 背中の大剣
    if not sit:
        lean = 0.52
        for (u, w, wide_, long_, mat) in ((0.0, -0.245, 0.072, 1.05, metal), (0.615, -0.245, 0.33, 0.045, dark), (0.73, -0.245, 0.034, 0.20, dark)):
            px, pz = math.sin(lean) * u, 0.60 * tall + math.cos(lean) * u
            standing('sword', [(turn(px, w, pz), (wide_, 0.035, long_), -lean)], face, mat, 0.008, 0)
