"""
緑に光る、幽霊のからす（God of War の世界の彩蛋）。羽は 1 枚ずつ本物の面で、軸と縁から光がもれる。頭には、うさぎの耳の形をした、長い飾り羽が 2 本。
free- の付くものは、放たれたあとの、ふつうの黒いからす（夜明けの光を受ける）。chip- は、斧が刺さったときに飛ぶ木くず。
使い方: blender -b --factory-startup -P scripts/scenes/kratos_raven.py -- 書き出すフォルダ [perch look caw start free-perch feather-a chip-a…]
"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
import ink
import kit
from cloth import capsule, union
from pelt import moved

UNIT, TIMES = 32, 3
DEEP, GLOW, PALE = (0.004, 0.020, 0.018), (0.07, 1.0, 0.42), (0.62, 1.0, 0.78)


def plumage(name, gleam=1.0, rows=95.0, deep=0.05, slant=14.0):
    """羽：黒くつやのある面に、軸と縁だけ、緑の光がもれる"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new

    def value(kind, *args):
        one = n.new('ShaderNodeMath')
        one.operation = kind
        for k, x in enumerate(args):
            if isinstance(x, (int, float)):
                one.inputs[k].default_value = x
            else:
                link(x, one.inputs[k])
        return one.outputs[0]

    def between(x, lo, hi, a=0.0, b=1.0):
        one = n.new('ShaderNodeMapRange')
        one.interpolation_type = 'SMOOTHSTEP'
        for key, v in (('From Min', lo), ('From Max', hi), ('To Min', a), ('To Max', b)):
            one.inputs[key].default_value = v
        link(x, one.inputs[0])
        return one.outputs[0]

    def mark(label):
        one = n.new('ShaderNodeAttribute')
        one.attribute_name = label
        return one.outputs['Fac']

    across, along, tint = value('ABSOLUTE', mark('across')), mark('along'), mark('tint')
    edge, shaft = between(across, 0.70, 1.0), between(across, 0.10, 0.02)
    barbs = value('MULTIPLY_ADD', value('SINE', value('ADD', value('MULTIPLY', along, rows), value('MULTIPLY', across, slant))), 0.5, 0.5)
    facing = n.new('ShaderNodeLayerWeight')
    facing.inputs['Blend'].default_value = 0.30
    rim = value('POWER', facing.outputs['Facing'], 2.6)
    light = value('ADD', value('MULTIPLY', value('MULTIPLY', edge, between(along, 0.35, 1.0)), 0.36), value('MULTIPLY', shaft, 0.62))
    light = value('ADD', value('MULTIPLY', light, value('MULTIPLY', tint, 1.6)), value('MULTIPLY', value('MULTIPLY', barbs, tint), deep))
    light = value('ADD', light, value('MULTIPLY', rim, 0.16))
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*DEEP, 1)
    b.inputs['Roughness'].default_value = 0.34
    b.inputs['Emission Color'].default_value = (*GLOW, 1)
    link(value('MULTIPLY', light, gleam), b.inputs['Emission Strength'])
    return m


class Plume:
    """羽をまとめて 1 つの形にする"""

    def __init__(self, seed=1):
        self.rng = random.Random(seed)
        self.verts, self.faces, self.marks = [], [], []

    def add(self, base, way, up, long_, wide, droop=0.12, sweep=0.0, tint=0.5, blunt=4.0, rows=10, torn=(), quill=0.0, uneven=1.0, rise=0.0):
        """
        base から way へ伸びる羽。up は表の向き。droop は先のたれ方、sweep は横への反り。
        quill は根もとの、軸だけの所の長さ、uneven は片がわの羽弁の細さ、rise は羽枝が先のほうへ傾く分
        """
        base, way = Vector(base), Vector(way).normalized()
        side = way.cross(Vector(up)).normalized()
        up = side.cross(way)
        first, cols = len(self.verts), (-1, -0.55, 0, 0.55, 1)
        for i in range(rows):
            t = i / (rows - 1)
            w = wide * (0.16 + 0.84 * min(1, max(0, t - quill) / 0.30) ** 0.8) * max(0.03, 1 - t ** blunt) ** 0.62 * (0.30 if t < quill else 1)
            at = base + way * long_ * t - up * droop * long_ * t * t + side * sweep * long_ * t * t
            for c in cols:
                # torn は、羽枝のほつれた割れ目（場所, どちらがわ）。そこだけ、縁が軸の近くまで切れこむ
                cut = min((abs(t - k) / 0.012 for k, s in torn if s * c > 0), default=1.0)
                out = w * (uneven if c * sweep < 0 else 1) * (0.30 + 0.70 * min(1, cut))
                self.verts.append(tuple(at + side * c * out + way * rise * out * abs(c) - up * 0.22 * w * abs(c) ** 1.6))
                self.marks.append((c, t, tint))
            if i:
                n = first + i * 5
                self.faces += [(n - 5 + k, n - 4 + k, n + 1 + k, n + k) for k in range(4)]
        return self

    def build(self, name, mat):
        one = kit.mesh(name, self.verts, self.faces, [mat], smooth=True)
        for k, label in enumerate(('across', 'along', 'tint')):
            one.data.attributes.new(label, 'FLOAT', 'POINT').data.foreach_set('value', np.array([m[k] for m in self.marks], np.float32))
        return one


def cover(skin, mat, count, flow, size, seed=1, keep=lambda p: 1.0, lift=0.16, glow=lambda p: 0.5):
    """体の面に、うろこのように羽を重ねて並べる"""
    rng = np.random.default_rng(seed)
    polys = skin.data.polygons
    middle, face, wide = np.empty(len(polys) * 3), np.empty(len(polys) * 3), np.empty(len(polys))
    polys.foreach_get('center', middle)
    polys.foreach_get('normal', face)
    polys.foreach_get('area', wide)
    middle, face = middle.reshape(-1, 3), face.reshape(-1, 3)
    plume = Plume(seed)
    for k in rng.choice(len(polys), count, p=wide / wide.sum()):
        at, up = Vector(middle[k]), Vector(face[k])
        long_ = size * keep(at) * rng.uniform(0.8, 1.2)
        if long_ < 0.05:
            continue
        way = Vector(flow(at)) + Vector(rng.normal(0, 0.10, 3))
        way = (way - up * way.dot(up)).normalized()
        plume.add(at + up * 0.02, way + up * lift, up, long_, long_ * rng.uniform(0.24, 0.32), 0.22, 0, glow(at) * rng.uniform(0.6, 1.3), 3.2, 7)
    return plume.build('cover', mat)


def skin(parts, mat, voxel=0.07):
    made = union(parts, voxel, 4)
    made.data.materials.clear()
    made.data.materials.append(mat)
    made.data.polygons.foreach_set('material_index', np.zeros(len(made.data.polygons), np.int32))
    return made


def lit(name, colour, power):
    m = kit.light_material(name, colour, power)
    return m


def horn(name, line, mat):
    """くちばし・爪：（場所, 縦の太さ, 横の太さ）の列"""
    sides, verts, faces = 14, [], []
    for k, (at, tall, wide) in enumerate(line):
        a, b = Vector(line[max(0, k - 1)][0]), Vector(line[min(len(line) - 1, k + 1)][0])
        way = (b - a).normalized()
        up = Vector((-way.z, 0, way.x))
        verts += [tuple(Vector(at) + up * math.sin(math.tau * i / sides) * tall + Vector((0, 1, 0)) * math.cos(math.tau * i / sides) * wide) for i in range(sides)]
        if k:
            n = k * sides
            faces += [(n - sides + i, n - sides + (i + 1) % sides, n + (i + 1) % sides, n + i) for i in range(sides)]
    faces += [tuple(range(sides))[::-1], tuple(range(len(verts) - sides, len(verts)))]
    return kit.mesh(name, verts, faces, [mat], smooth=True)


def head(mats, gape=0.0, ears=0.0):
    """頭。原点は首の付け根、くちばしは +x。ears は、耳の立ち具合"""
    feather, bone, eye, dark = mats
    skull = skin([capsule((0, 0, 0), (0.45, 0, 0.62), 0.62, 0.56), capsule((0.45, 0, 0.62), (0.95, 0, 0.60), 0.56, 0.36)], dark, 0.05)
    cover(skull, feather, 620, lambda p: (-1, 0, -0.75), 0.34, 5, lambda p: 0.55 if p.x > 0.85 else 1.0, 0.10, lambda p: 0.13)
    drop = lambda x, k: -0.10 * x * x * k
    upper = [((0.98 + x, 0, 0.62 + drop(x, 1.6) + 0.02), 0.24 * (1 - (x / 1.42) ** 1.7) + 0.012, 0.20 * (1 - (x / 1.42) ** 1.4) + 0.010) for x in np.linspace(0, 1.40, 12)]
    horn('upper', upper, bone)
    with moved(Matrix.Translation((0.95, 0, 0.50)) @ Matrix.Rotation(gape, 4, 'Y') @ Matrix.Translation((-0.95, 0, -0.50))):
        horn('lower', [((0.95 + x, 0, 0.44 + 0.05 * x), 0.12 * (1 - (x / 1.12) ** 1.8) + 0.010, 0.15 * (1 - (x / 1.12) ** 1.5) + 0.010) for x in np.linspace(0, 1.10, 9)], bone)
    # くちばしの根もとの、短い剛毛
    bristle = Plume(3)
    for k in range(34):
        a = bristle.rng.uniform(-1.5, 1.5)
        bristle.add((0.86, math.sin(a) * 0.22, 0.64 + math.cos(a) * 0.22), (1, math.sin(a) * 0.30, 0.10 + math.cos(a) * 0.22), (0, math.sin(a), math.cos(a)), bristle.rng.uniform(0.35, 0.62), 0.035, 0.18, 0, 0.35, 3, 6)
    bristle.build('bristle', feather)
    for side in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.125, location=(0.66, side * 0.445, 0.78))
        bpy.context.object.data.materials.append(eye)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.030, major_segments=24, minor_segments=8, location=(0.66, side * 0.45, 0.78), rotation=(math.pi / 2, 0, 0))
        bpy.context.object.data.materials.append(bone)
    # うさぎの耳：長い羽を、根もとの太い、耳の形に重ねる
    for side in (-1, 1):
        ear = Plume(8 + side)
        root = Vector((0.20, side * 0.24, 1.08))
        lean = (0.98 if side < 0 else 0.42) - (0.70 if side < 0 else 0.55) * ears
        way = Vector((-lean, side * 0.30, 1.0)).normalized()
        out = Vector((0.35, side * 0.9, 0.35))
        ear.add(root, way, -out, 2.75, 0.40, 0.16, 0.10 * side, 0.55, 3.0, 16)
        ear.add(root + out * 0.03, way, -out, 2.35, 0.25, 0.17, 0.10 * side, 1.25, 2.6, 16)
        for k in range(16):
            t = k / 16 * 0.62
            for s in (-1, 1):
                across = way.cross(out).normalized() * s
                ear.add(root + way * 2.75 * t, way + across * (0.42 - 0.3 * t) - out * 0.12, -out, 0.62 - 0.26 * t, 0.13, 0.12, 0, 0.40, 3, 7)
        ear.build('ear', feather)


def throat(feather):
    """のどの、けばだった長い羽"""
    made = Plume(12)
    for k in range(80):
        a, h = made.rng.uniform(-1.25, 1.25), made.rng.random()
        at = Vector((1.30 + 0.35 * h + 0.45 * math.cos(a) * 0.9, math.sin(a) * 0.62, 3.05 + 1.0 * h))
        made.add(at, (0.18, math.sin(a) * 0.25, -1), (math.cos(a), math.sin(a), 0.2), made.rng.uniform(0.55, 0.95), 0.085, -0.10, 0, 0.30, 2.2, 7)
    return made.build('throat', feather)


def folded(feather, side):
    """たたんだ翼"""
    made, out = Plume(20 + side), Vector((0.10, side, 0.22))
    r = made.rng
    # 風切り羽：先が、尾の上で重なる
    for k in range(9):
        t = k / 8
        made.add((-0.35 - 0.55 * t, side * (0.86 - 0.10 * t), 2.15 - 0.30 * t), (-1, -side * 0.13, -0.46 - 0.05 * t), out, 3.25 - 0.95 * t, 0.21, 0.02, 0, 0.35 + 0.5 * r.random(), 5, 16)
    for k in range(10):
        t = k / 9
        made.add((0.75 - 1.05 * t, side * 0.94, 2.45 - 0.42 * t), (-1, -side * 0.10, -0.62), out, 1.75, 0.24, 0.04, 0, 0.35 + 0.5 * r.random(), 5, 12)
    for row, (z, long_, wide) in enumerate(((2.75, 1.10, 0.23), (3.00, 0.80, 0.20), (3.20, 0.58, 0.17))):
        for k in range(11):
            t = k / 10
            made.add((1.02 - 1.35 * t + 0.10 * row, side * (0.98 - 0.05 * row), z - 0.62 * t), (-1, -side * 0.06, -0.60), out, long_ * r.uniform(0.9, 1.1), wide, 0.10, 0, 0.30 + 0.6 * r.random(), 3.6, 9)
    return made.build('wing', feather)


def raised(feather, side, high=1.0):
    """おどろいて、広げた翼"""
    made = Plume(30 + side)
    r = made.rng
    ahead = 1.15 if side > 0 else 0.0
    shoulder, elbow, wrist = Vector((0.75 + ahead * 0.3, side * 0.70, 3.0)), Vector((-0.35 + ahead, side * 1.35, 4.15 * high)), Vector((0.85 + ahead * 1.5, side * 2.1, 5.65 * high))
    front = Vector((0.25, -1.0 if side < 0 else -0.8, 0.25))
    for k in range(10):
        t = k / 9
        a = math.radians(96 - 24 * ahead + 92 * t)
        way = Vector((math.cos(a) * 1.0, side * 0.35, math.sin(a)))
        made.add(wrist + Vector((-0.05 * k, 0, -0.07 * k)), way, front, 3.75 - 0.75 * t - 0.5 * (1 - t) ** 3, 0.27, 0.07, -0.06, 0.4 + 0.5 * r.random(), 5, 16)
    for k in range(10):
        t = k / 9
        at = wrist.lerp(elbow, t)
        made.add(at, Vector((-1, side * 0.15, -0.12 + 0.35 * ahead - 0.42 * t)), front, 2.55 - 0.30 * t, 0.29, 0.08, 0, 0.35 + 0.5 * r.random(), 5, 14)
    for row, (long_, wide, back) in enumerate(((1.35, 0.25, 0.0), (0.92, 0.21, -0.10), (0.60, 0.17, -0.20))):
        for k in range(16):
            t = k / 15
            at = wrist.lerp(elbow, t * 2) if t < 0.5 else elbow.lerp(shoulder, t * 2 - 1)
            a = math.radians(118 + 85 * min(1, t * 1.6))
            made.add(at + front * (0.05 + 0.05 * row) + Vector((-back * 0.5, 0, 0)), Vector((math.cos(a), side * 0.1, math.sin(a))), front, long_ * r.uniform(0.9, 1.1), wide, 0.10, 0, 0.3 + 0.6 * r.random(), 3.4, 9)
    return made.build('raised', feather)


def raven(pose, ghost=True):
    feather, dark = plumage('feather', 1.0 if ghost else 0.0), kit.material('dark', DEEP, 0.7)
    bone = kit.material('bone', (0.012, 0.030, 0.026) if ghost else (0.022, 0.020, 0.022), 0.22)
    n = bone.node_tree
    n.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*GLOW, 1)
    n.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.035 if ghost else 0
    eye = lit('eye', PALE, 3.2) if ghost else kit.material('eye', (0.010, 0.006, 0.004), 0.05)
    body = skin([capsule((-0.95, 0, 1.75), (0.75, 0, 2.70), 0.66, 0.92, (1, 0.98)), capsule((0.75, 0, 2.70), (1.35, 0, 3.75), 0.88, 0.62), capsule((-0.95, 0, 1.75), (-1.7, 0, 1.35), 0.60, 0.30)], dark)
    cover(body, feather, 1250, lambda p: (-1, 0, -0.62) if p.x < 1.0 else (-0.55, 0, -1), 0.62, 2, lambda p: 0.72 if p.z > 3.1 else 1.0, 0.13, lambda p: 0.14)
    throat(feather)
    tail = Plume(40)
    for k in range(9):
        a = (k - 4) / 4
        tail.add((-1.45, a * 0.20, 1.50 - 0.05 * abs(a)), (-1, a * 0.16, -0.50), (0.35, a * 0.4, 1), 2.75 - 0.35 * abs(a), 0.25, 0.03, 0, 0.35 + 0.5 * tail.rng.random(), 6, 14)
    tail.build('tail', feather)
    turn = {'look': -0.95, 'start': 0.25}.get(pose, 0.0)
    nod = {'caw': -0.22, 'start': -0.12}.get(pose, 0.0)
    with moved(Matrix.Translation((1.30, 0, 3.72)) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Rotation(nod, 4, 'Y')):
        head((feather, bone, eye, dark), {'caw': 0.52, 'start': 0.40}.get(pose, 0.0), {'caw': 0.75, 'start': 1.0, 'look': 0.45}.get(pose, 0.15))
    for side in (-1, 1):
        if pose == 'start':
            raised(feather, side)
        else:
            folded(feather, side)
        # 脚：止まり木をつかむ
        thigh = Plume(50 + side)
        for k in range(30):
            a = thigh.rng.uniform(0, math.tau)
            thigh.add((0.05 + math.cos(a) * 0.30, side * 0.42 + math.sin(a) * 0.28, 1.75 + thigh.rng.uniform(-0.2, 0.3)), (-0.1 - math.cos(a) * 0.1, 0, -1), (math.cos(a), math.sin(a), 0.1), 0.85, 0.12, 0.0, 0, 0.16, 2.6, 7)
        thigh.build('thigh', feather)
        kit.tube('leg', [((0.02, side * 0.42, 1.35), 0.085), ((0.16, side * 0.42, 0.62), 0.075), ((0.10, side * 0.42, 0.16), 0.095)], bone, 10)
        for a, l in ((0.0, 0.62), (0.55, 0.52), (-0.55, 0.52), (math.pi, 0.48)):
            d = Vector((math.cos(a), math.sin(a), 0))
            kit.tube('toe', [((0.10, side * 0.42, 0.14), 0.085), (tuple(Vector((0.10, side * 0.42, 0.17)) + d * l * 0.55), 0.075), (tuple(Vector((0.10, side * 0.42, -0.02)) + d * l * 0.92), 0.050), (tuple(Vector((0.10, side * 0.42, -0.20)) + d * l), 0.012)], bone, 8)


def feather(seed):
    r = random.Random(seed)
    one = Plume(seed)
    torn = [(r.uniform(0.35, 0.80), k) for k in (-1, 1, 1)]
    one.add((0, 0, -1.55), (0, 0, 1), (0, -1, 0), 2.9, 0.56, r.uniform(-0.06, 0.10), r.choice((-1, 1)) * r.uniform(0.16, 0.28), 0.62, 9.0, 160, torn, 0.13, 0.55, 0.85)
    # 根もとの、ふわふわした綿毛
    for _ in range(46):
        t = r.uniform(0.10, 0.26)
        one.add((0, -0.01, -1.55 + 2.9 * t), (r.choice((-1, 1)) * r.uniform(0.6, 1.0), r.uniform(-0.3, 0.3), r.uniform(0.1, 0.9)), (0, -1, 0), r.uniform(0.18, 0.40), 0.014, 0.3, r.uniform(-0.6, 0.6), 0.22, 3, 6)
    one.build('feather', plumage('single', 1.0, 260.0, 0.05, 0.0))


def chip(seed):
    """割れたばかりの、明るい木くず"""
    r = random.Random(seed)
    l, w = r.uniform(0.75, 1.05), r.uniform(0.13, 0.22)
    line = [(-w * 0.3, -l), (w * 0.9, -l * 0.62), (w, 0.1), (w * 0.35, l), (-w * 0.45, l * 0.55), (-w, -0.15), (-w * 0.8, -l * 0.7)]
    n = len(line)
    verts = [(x, -0.10 * (1 - abs(z / l)) - 0.04, z) for x, z in line] + [(x * 0.9, 0.08, z * 0.95) for x, z in line]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)]
    one = kit.mesh('chip', verts, faces, [kit.material('wood', (0.36, 0.20, 0.09), 0.8, spots=((0.17, 0.085, 0.036), (18, 18, 1.4), 0.40, 0.62))])
    one.rotation_euler = (r.uniform(-0.3, 0.3), 0, r.uniform(-0.6, 0.6))


def day():
    """夜明け：右のうしろから、低い金色の光"""
    kit.lamp('AREA', 1500, (1.0, 0.56, 0.20), (9, 5, 5), (0, 0, 3), 4)
    kit.lamp('AREA', 700, (1.0, 0.60, 0.26), (4, 9, 9), (0, 0, 3), 5)
    kit.lamp('AREA', 420, (0.50, 0.62, 0.90), (-6, -8, 10), (0, 0, 3), 7)


def hearth():
    """たいまつ：手前の左上から、暖かい光"""
    kit.lamp('AREA', 260, (1.0, 0.70, 0.42), (-3, -6, 4), (0, 0, 0), 2)


def light():
    """上の左から冷たい空、うしろから緑の縁取り"""
    kit.lamp('AREA', 520, (0.55, 0.85, 1.0), (-6, -7, 11), (0, 0, 3), 6)
    kit.lamp('AREA', 900, (0.10, 1.0, 0.45), (3, 9, 8), (0, 0, 3), 5)
    kit.lamp('AREA', 260, (0.10, 1.0, 0.50), (8, 3, 1), (0, 0, 3), 5)


def shoot(folder, name, box, foot=(0, 0), samples=128):
    """box は（左, 下, 右, 上）。<名前>.png と、足もとの場所を書いた <名前>.txt を作る"""
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    lo, hi = np.array(box[:2], float), np.array(box[2:], float)
    w, h = (int(round(v * UNIT)) for v in hi - lo)
    mid = (lo + hi) / 2
    ink.camera((mid[0], -40, mid[1]), (mid[0], 0, mid[1]), max(w, h) / UNIT, (w * TIMES, h * TIMES))
    bpy.context.scene.camera.data.ortho_scale = max(w, h) / UNIT
    raw = folder / f'{name}.exr'
    ink.film(raw, samples)
    colour = ink.read(raw)[0]
    a = np.clip(colour[..., 3:], 0, 1)
    c = ink.tone(colour[..., :3], 1.25)
    if name in ('perch', 'look', 'caw', 'start'):
        x = np.linspace(lo[0], hi[0], a.shape[1], dtype=np.float32)[None, :, None]
        a = a * (0.25 + 0.75 * ink.smooth(x, -4.5, -2.0))
        c = c * (1 + 0.6 * (1 - ink.smooth(x, -4.5, -1.5)))
    whole = np.concatenate([c * a, a], -1).reshape(h, TIMES, w, TIMES, 4).mean((1, 3)).astype(np.float32)
    # 光は、まわりへにじませる
    glow = ink.blur(np.maximum(whole[..., :3] - 0.30, 0), 3) * 0.55 + ink.blur(np.maximum(whole[..., :3] - 0.22, 0), 8) * 0.50
    if name.startswith(('free', 'chip')):
        glow *= 0
    rgb, alpha = whole[..., :3] + glow, np.clip(np.maximum(whole[..., 3], glow.max(-1) * 1.15), 0, 1)
    straight = rgb / np.maximum(alpha, 1e-3)[..., None]
    ink.save(folder / f'{name}.png', np.concatenate([np.clip(straight, 0, 1), alpha[..., None]], -1))
    (folder / f'{name}.txt').write_text(f'{(foot[0] - lo[0]) * UNIT:.1f} {(hi[1] - foot[1]) * UNIT:.1f} {UNIT}')
    raw.unlink()
    print('SHOT', name, w, h)


def mote(folder, size=48):
    """羽と一緒に舞う、小さな光の粒"""
    y, x = np.mgrid[-1:1:size * 1j, -1:1:size * 1j]
    r = np.hypot(x, y)
    core, halo = ink.smooth(r, 0.30, 0.08), np.clip(1 - r, 0, 1) ** 2.4
    colour = np.array(GLOW)[None, None] ** 0.45 * (1 - core[..., None]) + np.array(PALE)[None, None] ** 0.45 * core[..., None]
    ink.save(Path(folder) / 'mote.png', np.concatenate([colour, np.maximum(core, halo * 0.8)[..., None]], -1))
    (Path(folder) / 'mote.txt').write_text(f'{size / 2} {size / 2} {size}')


if __name__ == '__main__':
    folder, *names = kit.arguments()
    if not names or 'mote' in names:
        Path(folder).mkdir(parents=True, exist_ok=True)
        mote(folder)
        names = [name for name in names if name != 'mote']
        if not names and len(kit.arguments()) > 1:
            sys.exit()
    for name in names or ('perch', 'look', 'caw', 'start', 'free-perch', 'free-look', 'feather-a', 'feather-b', 'feather-c', 'chip-a', 'chip-b'):
        kit.start()
        free = name.startswith('free')
        (day if free else hearth if name.startswith('chip') else light)()
        if name.startswith('feather'):
            feather(ord(name[-1]))
            shoot(folder, name, (-1.1, -1.8, 1.1, 1.8))
        elif name.startswith('chip'):
            chip(ord(name[-1]))
            shoot(folder, name, (-0.6, -1.3, 0.6, 1.3))
        else:
            pose = name.split('-')[-1]
            raven(pose, not free)
            shoot(folder, name, (-5.6, -0.8, 5.2, 10.2) if pose == 'start' else (-4.8, -0.8, 4.4, 7.8))
