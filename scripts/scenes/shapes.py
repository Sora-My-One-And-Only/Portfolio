"""場面を組み立てるときに使い回す形：たくさんの箱・窓の明かりが並ぶ壁・回して作る形・手すり・とがった窓"""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector

from kit import bevel, material, mesh, tube, tube_shape

def boxes(name, items, mats, kinds):
    """たくさんの箱を、1 つの形にまとめる。items は（x, y, 下, 半幅, 半奥行き, 高さ, 向き）"""
    a = np.asarray(items, float)
    corner = np.array([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], float)
    c, s = np.cos(a[:, 6])[:, None], np.sin(a[:, 6])[:, None]
    x, y = corner[None, :, 0] * a[:, 3:4], corner[None, :, 1] * a[:, 4:5]
    verts = np.stack([a[:, 0:1] + x * c - y * s, a[:, 1:2] + x * s + y * c, a[:, 2:3] + corner[None, :, 2] * a[:, 5:6]], -1).reshape(-1, 3)
    faces = (np.array([(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])[None] + np.arange(len(a))[:, None, None] * 8).reshape(-1, 4)
    return mesh(name, verts.tolist(), faces.tolist(), mats, face_mats=np.repeat(kinds, 5).tolist())


def windows(name, wall, warm, lit, floor=9.0, wide=6.0, power=6.0):
    """夜の建物の壁。窓は、階と柱の升目ごとに、ついていたり、消えていたりする"""
    m = material(name, wall, 0.75, 0.2)
    nodes, links = m.node_tree.nodes, m.node_tree.links
    coord, normal, split, up = (nodes.new(f'ShaderNode{k}') for k in ('NewGeometry', 'NewGeometry', 'SeparateXYZ', 'SeparateXYZ'))
    links.new(coord.outputs['Position'], split.inputs[0])
    links.new(normal.outputs['Normal'], up.inputs[0])

    def math_(kind, a, b=None, clamp=False):
        n = nodes.new('ShaderNodeMath')
        n.operation, n.use_clamp = kind, clamp
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                links.new(v, n.inputs[i])
        return n.outputs[0]

    along = math_('ADD', math_('MULTIPLY', split.outputs['X'], up.outputs['Y']), math_('MULTIPLY', math_('MULTIPLY', split.outputs['Y'], up.outputs['X']), -1.0))
    u, v = math_('DIVIDE', along, wide), math_('DIVIDE', split.outputs['Z'], floor)
    cell, seed = nodes.new('ShaderNodeCombineXYZ'), nodes.new('ShaderNodeTexWhiteNoise')
    links.new(math_('FLOOR', u), cell.inputs[0])
    links.new(math_('FLOOR', v), cell.inputs[1])
    links.new(math_('FLOOR', math_('DIVIDE', math_('ADD', split.outputs['X'], split.outputs['Y']), 60.0)), cell.inputs[2])
    links.new(cell.outputs[0], seed.inputs[0])
    on = math_('GREATER_THAN', seed.outputs['Value'], 1 - lit)
    frame = math_('MULTIPLY', math_('LESS_THAN', math_('ABSOLUTE', math_('SUBTRACT', math_('FRACT', u), 0.5)), 0.36), math_('LESS_THAN', math_('ABSOLUTE', math_('SUBTRACT', math_('FRACT', v), 0.5)), 0.27))
    side = math_('LESS_THAN', math_('ABSOLUTE', up.outputs['Z']), 0.5)
    tone = nodes.new('ShaderNodeValToRGB')
    marks = tone.color_ramp.elements
    marks[0].color, marks[1].color = (*warm[0], 1), (*warm[1], 1)
    links.new(math_('FRACT', math_('MULTIPLY', seed.outputs['Value'], 37.0)), tone.inputs[0])
    b = nodes['Principled BSDF']
    links.new(tone.outputs[0], b.inputs['Emission Color'])
    links.new(math_('MULTIPLY', math_('MULTIPLY', on, frame), math_('MULTIPLY', side, power)), b.inputs['Emission Strength'])
    return m


def ring(name, radius, thick, high, z, mat, sides=160, inner=0.0):
    """平たい輪、または円い板"""
    verts, faces = [], []
    for i in range(sides):
        a = math.tau * i / sides
        for r, h in ((radius, z), (radius, z + high), (radius - thick, z + high), (radius - thick, z)):
            verts.append((r * math.cos(a), r * math.sin(a), h))
    for i in range(sides):
        n, m = i * 4, (i + 1) % sides * 4
        faces += [(n + k, m + k, m + (k + 1) % 4, n + (k + 1) % 4) for k in range(4)]
    return mesh(name, verts, faces, [mat])


def lathe(name, profile, mat, sides=96, where=(0, 0, 0), smooth=True):
    """回して作る形。profile は（半径, 高さ）の列"""
    verts = [(where[0] + r * math.cos(math.tau * i / sides), where[1] + r * math.sin(math.tau * i / sides), where[2] + z) for r, z in profile for i in range(sides)]
    faces = [(j * sides + i, j * sides + (i + 1) % sides, (j + 1) * sides + (i + 1) % sides, (j + 1) * sides + i) for j in range(len(profile) - 1) for i in range(sides)]
    return mesh(name, verts, faces, [mat], smooth=smooth)


def railing(points, mat, high=1.08, gap=1.6):
    """手すり。points は足もとの線"""
    for (a, b) in zip(points, points[1:]):
        a, b = Vector(a), Vector(b)
        n = max(1, round((b - a).length / gap))
        for z, thick in ((high, 0.028), (high * 0.55, 0.018), (0.10, 0.018)):
            tube('rail', [(a + Vector((0, 0, z)), thick), (b + Vector((0, 0, z)), thick)], mat, 8)
        for i in range(n + 1):
            p = a.lerp(b, i / n)
            tube('post', [(p, 0.026), (p + Vector((0, 0, high)), 0.026)], mat, 8)


def pointed(width, foot, spring, steps=14):
    """とがった迫り持ちの輪郭。左の足もとから、てっぺんを通って、右の足もとまで"""
    r = width * 1.02
    top = math.acos((r - width / 2) / r)
    left = [(-width / 2 + r - r * math.cos(top * i / steps), spring + r * math.sin(top * i / steps)) for i in range(steps + 1)]
    return [(-width / 2, foot), *left, *[(-x, z) for x, z in left[-2::-1]], (width / 2, foot)]


def pierced(name, outer, holes, thick, mat, where, turn, bevel_=0.03):
    """穴の開いた厚い壁。輪郭は（横, 高さ）"""
    plate = bpy.data.curves.new(name, 'CURVE')
    plate.dimensions, plate.fill_mode, plate.extrude, plate.bevel_depth, plate.bevel_resolution = '2D', 'BOTH', thick / 2 - bevel_, bevel_, 2
    for points in (outer, *holes):
        s = plate.splines.new('POLY')
        s.points.add(len(points) - 1)
        for p, (x, z) in zip(s.points, points):
            p.co = (x, z, 0, 1)
        s.use_cyclic_u = True
    made = bpy.data.objects.new(name, plate)
    plate.materials.append(mat)
    made.matrix_world = Matrix.Translation(where) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
    bpy.context.scene.collection.objects.link(made)
    return made


def bare_tree(name, tall, lean, mat, wild=0.23, most=5):
    """ねじれた枯れ木。枝は、分かれるたびに細く短くなり、上へ戻ろうとする。根もとは、地面をつかむ"""
    verts, faces = [], []

    def add(points, sides):
        shape, sides = tube_shape(points, sides)
        n = len(verts)
        verts.extend(shape)
        faces.extend(tuple(n + i for i in face) for face in sides)

    def grow(at, way, long_, thick, level):
        steps, points, here = 9 if level < 2 else 5, [], Vector(at)
        way = way.normalized()
        for k in range(steps + 1):
            t = k / steps
            points.append((tuple(here), thick * (1 - 0.62 * t) if level or k else thick * 1.6))
            way = (way + Vector((random.gauss(0, wild), random.gauss(0, wild * 0.9), random.gauss(0.05, 0.10)))).normalized()
            here = here + way * (long_ / steps)
            if level < most and k >= (4 if level == 0 else 1) and random.random() < (0.80 if level < 3 else 0.60):
                side = way.cross(Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1)))).normalized()
                grow(here, way * 0.55 + side * random.uniform(0.6, 1.1), long_ * random.uniform(0.42, 0.66), max(0.005, thick * (1 - 0.6 * t) * random.uniform(0.42, 0.62)), level + 1)
        add(points, (18, 10, 7, 5, 4, 3)[level])

    grow((0, 0, -0.1), Vector((lean, 0.05, 1)), tall, tall * 0.034, 0)
    for i in range(7):
        a = i * math.tau / 7 + random.uniform(-0.3, 0.3)
        add([((math.cos(a) * r, math.sin(a) * r, z), tall * 0.020 * (1 - r)) for r, z in ((0.02, 0.45), (0.16, 0.14), (0.34, 0.03), (0.72, -0.06))], 8)
    made = mesh(name, verts, faces, [mat], smooth=True)
    made.hide_render = True
    return made


def ribbon_roof(at, wide, deep, tall, mats, rows=13, under=None):
    """瓦を 1 枚ずつ、少しずらして並べた切妻の屋根。at は、軒の高さの真ん中。deep は、棟から軒までの奥行き"""
    (x, y, z), verts, faces, tones = at, [], [], []
    cols = int(wide / 0.26)
    for side in (-1, 1):
        for r in range(rows):
            for c in range(cols + 1):
                u, v = c / cols - 0.5 + random.uniform(-0.004, 0.004), r / rows
                px, w, sag = x + u * wide, wide / cols * 0.56, 0.10 * math.cos(math.pi * u) * (1 - v * 0.3)
                if random.random() < 0.02:
                    continue
                lift, n = random.uniform(0.02, 0.055), len(verts)
                for k in range(5):
                    a = math.pi * k / 4
                    for v2, up in ((v - 0.02, 0.05 + lift), (v + 1.35 / rows, lift)):
                        verts.append((px - w * math.cos(a), y + side * deep * (1 - v2), z + tall * v2 - sag + up + 0.045 * math.sin(a)))
                    if k:
                        faces.append((n + k * 2 - 2, n + k * 2, n + k * 2 + 1, n + k * 2 - 1))
                        tones.append(random.randrange(len(mats)))
    mesh('roof', verts, faces, mats, smooth=True, face_mats=tones)
    if under:
        for side in (-1, 1):
            mesh('under', [(x - wide / 2, y, z + tall - 0.12), (x + wide / 2, y, z + tall - 0.12), (x + wide / 2, y + side * deep, z - 0.05), (x - wide / 2, y + side * deep, z - 0.05)], [(0, 1, 2, 3)], [under])


# つたの葉の輪郭（付け根から、右回り）。先が 5 つに分かれる
IVY = [(0.0, 0.0), (0.16, -0.10), (0.44, 0.02), (0.30, 0.22), (0.52, 0.50), (0.24, 0.52), (0.0, 1.0), (-0.24, 0.52), (-0.52, 0.50), (-0.30, 0.22), (-0.44, 0.02), (-0.16, -0.10)]


def leaves(name, at, facing, drop, sizes, mats, kinds, outline=IVY, fold=0.22, seed=0):
    """葉を、1 つの形にまとめて、たくさん置く。at は場所、facing は葉の表の向き、drop は葉先の向き（どれも n×3）"""
    at, facing, drop, sizes = np.asarray(at, float), np.asarray(facing, float), np.asarray(drop, float), np.asarray(sizes, float)
    n, rim = len(at), np.array(outline, float)
    facing = facing / np.maximum(np.linalg.norm(facing, axis=1, keepdims=True), 1e-6)
    tip = drop - facing * np.sum(drop * facing, axis=1, keepdims=True)
    tip = tip / np.maximum(np.linalg.norm(tip, axis=1, keepdims=True), 1e-6)
    side = np.cross(tip, facing)
    shape = np.vstack([[(0.0, 0.42)], rim])
    lift = np.abs(shape[:, 0]) * fold - 0.10 * shape[:, 1] ** 2
    verts = at[:, None] + sizes[:, None, None] * (side[:, None] * shape[None, :, 0:1] + tip[:, None] * shape[None, :, 1:2] + facing[:, None] * lift[None, :, None])
    m = len(rim)
    faces = np.array([(0, 1 + i, 1 + (i + 1) % m) for i in range(m)])[None] + np.arange(n)[:, None, None] * (m + 1)
    return mesh(name, verts.reshape(-1, 3).tolist(), faces.reshape(-1, 3).tolist(), mats, face_mats=np.repeat(kinds, m).tolist())


def ivy(place, starts, mats, stem, size=(0.05, 0.10), step=0.05, length=40, each=4, wide=0.07, wander=0.35, seed=3, branch=0.05, droop=0.0):
    """
    壁をはう、つた。place(u, v) は（場所, 壁の表の向き）を返す。starts は（u, v, 伸びる向き, 長さの割合）の列。
    droop を大きくすると、壁を離れて、垂れ下がる
    """
    rng = np.random.default_rng(seed)
    at, facing, drop, scale, kind = [], [], [], [], []
    queue = [(*s, 0) for s in starts]
    while queue:
        u, v, a, much, depth = queue.pop()
        path, steps = [], int(length * much * rng.uniform(0.7, 1.15))
        for i in range(steps):
            a += rng.normal(0, wander) * 0.5 - (droop * 0.08 * math.cos(a) if droop else 0)
            u, v = u + math.cos(a) * step, v + math.sin(a) * step
            where, out = place(u, v)
            where, out = np.array(where, float), np.array(out, float)
            path.append((tuple(where + out * 0.006), 0.0045 * (1 - 0.7 * i / steps) * (size[1] / 0.09)))
            for _ in range(rng.poisson(each * (0.55 + 0.45 * math.sin(math.pi * min(1, (i + 3) / steps))))):
                at.append(where + rng.normal(0, wide, 3) * (1 - 0.75 * np.abs(out)) + out * rng.uniform(0.01, 0.05) * (size[1] / 0.08))
                facing.append(out + rng.normal(0, 0.38, 3) + (0, 0, 0.35))
                drop.append(rng.normal(0, 0.55, 3) + (0, 0, -1.0))
                scale.append(rng.uniform(*size) * (1 - 0.35 * i / steps))
                kind.append(int(rng.choice(len(mats))))
            if depth < 3 and rng.random() < branch:
                queue.append((u, v, a + rng.choice([-1, 1]) * rng.uniform(0.5, 1.1), much * rng.uniform(0.3, 0.6), depth + 1))
        if len(path) > 2:
            tube('stem', path, stem, 6)
    return leaves('ivy', at, facing, drop, scale, mats, kind)
