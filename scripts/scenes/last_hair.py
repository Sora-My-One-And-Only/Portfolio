"""
キリンの、毛の束と小さな部品：たてがみ・角の先の毛・まつげ・耳の中の長い毛・目玉・舌（last_giraffe.py から使う）。
毛は、先の細い、うすい板を 1 本ずつ植える。色は、点ごとに持たせる
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from craft import look
from kit import mesh
from paintwork import hue, mix, picture
from sculpt import colours, ease, points

RNG = np.random.default_rng(8)
unit = lambda v: v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))
linear = lambda c: np.where(c <= 0.04045, c / 12.92, ((np.maximum(c, 0) + 0.055) / 1.055) ** 2.4)


def tinted(name, rough):
    """点ごとの色で塗る質感"""
    made = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    if not made.use_nodes or 'tone' not in made.node_tree.nodes:
        made.use_nodes = True
        node = made.node_tree.nodes.new('ShaderNodeVertexColor')
        node.name, node.layer_name = 'tone', 'Color'
        shade = made.node_tree.nodes['Principled BSDF']
        made.node_tree.links.new(node.outputs[0], shade.inputs['Base Color'])
        shade.inputs['Roughness'].default_value = rough
        made.use_backface_culling = False
    return made


class Tuft:
    """毛の束を集めて、1 つの形にする"""

    def __init__(self):
        self.at, self.up, self.tone, self.faces = [], [], [], []

    def blade(self, line, side, wide, low, high, up):
        """1 本。line は根もとから先への点、side は幅の向き、up は、光を受ける向き"""
        n, o = len(line), len(self.at)
        for k, p in enumerate(line):
            t = k / (n - 1)
            colour = mix(low, high, t ** 0.8)
            for e in ((-1, 1) if k < n - 1 else (0,)):
                self.at.append(p + side * e * wide / 2 * (1 - 0.75 * t ** 1.4))
                self.tone.append(colour)
                self.up.append(up)
        for k in range(n - 2):
            a = o + k * 2
            self.faces += [(a, a + 1, a + 3, a + 2)]
        a = o + (n - 2) * 2
        self.faces.append((a, a + 1, a + 2))

    def made(self, name, rough=0.75):
        one = mesh(name, np.array(self.at).tolist(), self.faces, [tinted('hair', rough)], smooth=True)
        colours(one, 'Color', linear(np.array(self.tone, np.float32)))
        one.data.normals_split_custom_set_from_vertices(unit(np.array(self.up)).tolist())
        return one


def mane(head, horn, axis, up, joint):
    """首のうしろに立つ、短くてかたいたてがみと、角の先の黒い毛"""
    t = Tuft()
    tree = BVHTree.FromPolygons([tuple(p) for p in points(head)], [tuple(p.vertices) for p in head.data.polygons])
    deep, light = hue('#4e2a16'), hue('#a8652f')
    s = -0.075
    while s < 1.92:
        for row in range(-3, 4):
            x, at = (row + RNG.uniform(-0.45, 0.45)) * 0.0050, s + RNG.uniform(-0.003, 0.003)
            root = joint + axis * at + up * 0.3 + np.array([x, 0, 0])
            hit = tree.ray_cast(Vector(root), Vector(-up))[0]
            if hit is None:
                continue
            tall = (0.030 + 0.046 * ease(-0.07, 0.10, at) + 0.016 * ease(0.4, 1.6, at)) * RNG.uniform(0.80, 1.14) * (1 - 0.07 * abs(row))
            lean = 0.34 + 0.35 * (1 - ease(-0.07, 0.08, at)) + RNG.uniform(-0.10, 0.10)
            way = unit(up + axis * lean + np.array([x * 9 + RNG.uniform(-0.07, 0.07), 0, 0]))
            base = np.array(hit) - way * 0.004
            line = [base + way * tall * k + axis * tall * 0.16 * k * k for k in (0, 0.55, 1)]
            dark = RNG.uniform(0.72, 1.16)
            t.blade(line, unit(np.cross(way, (1.0, 0, 0)) + np.array([RNG.uniform(-0.7, 0.7), 0, 0])), RNG.uniform(0.0034, 0.0054), deep * dark, light * dark, unit(np.array([x * 60, 0, 0]) + up * 0.9 + way * 0.2))
        s += 0.0046 + 0.0045 * float(ease(0.6, 1.4, s))
    # 角の先：てっぺんのまわりに、黒くて短い毛
    dark, brown = hue('#1d130e'), hue('#4a3122')
    for face in (-1, 1):
        a, b = horn[2] * (face, 1, 1), horn[3] * (face, 1, 1)
        way = unit(b - a)
        one = unit(np.cross(way, (0, 1, 0)))
        two = np.cross(way, one)
        for k in range(110):
            turn, along = k * 2.39996, RNG.uniform(-0.6, 1.25)
            out = one * math.cos(turn) + two * math.sin(turn)
            wide = 0.0205 + 0.0035 * min(1, max(0, along)) - 0.012 * max(0, along - 1) * 4
            root = a + (b - a) * along + out * wide * 0.92
            go = unit(way * (0.75 + 0.5 * max(0, along)) + out * RNG.uniform(0.30, 0.62) + RNG.uniform(-0.12, 0.12, 3))
            tall = RNG.uniform(0.016, 0.027)
            t.blade([root, root + go * tall * 0.5, root + go * tall + way * tall * 0.15], unit(np.cross(go, out)), RNG.uniform(0.0035, 0.0060), dark, brown, unit(out + way * 0.3))
    return t.made('mane')


def lashes(edge):
    """上まぶたの縁に並ぶ、長いまつげ。縁から外へ出て、先が少し上を向く"""
    t = Tuft()
    for row in range(2):
        for k in range(26):
            a = 26 + 124 * (k + 0.5 * row + RNG.uniform(-0.2, 0.2)) / 26
            root, out, down, axis = edge(a)
            tall = 0.031 * (0.52 + 0.48 * math.sin(math.radians(a))) * RNG.uniform(0.86, 1.08) * (1 - 0.15 * row)
            way = unit(out * 0.70 + down * (0.66 - 0.2 * row) + axis * math.cos(math.radians(a)) * 0.45)
            line = [root + way * tall * q + unit(out * 0.6 - down * 0.8) * tall * 0.34 * q * q for q in (0, 0.35, 0.7, 1)]
            t.blade(line, unit(axis - way * (axis @ way)), 0.00155, hue('#0d0806'), hue('#2a1c14'), out)
    return t.made('lash')


def inside(bow, long_):
    """耳の内側の縁から、すき間をおおう、白くて長い毛"""
    t = Tuft()
    for face in (-1, 1):
        for k in range(58):
            z = 0.022 + 0.185 * (k / 58) + RNG.uniform(-0.004, 0.004)
            half = float(np.interp(z, [0, 0.045, 0.095, 0.15, 0.2, 0.24], [0.012, 0.0225, 0.0345, 0.0385, 0.0345, 0.0235]))
            root = np.array([face * (half - 0.004), -0.0035, z])
            way = unit(np.array([-face * RNG.uniform(0.35, 0.8), -RNG.uniform(0.25, 0.55), RNG.uniform(0.7, 1.1)]))
            tall = RNG.uniform(0.026, 0.044) * (1 - 0.35 * max(0, z - 0.13) / 0.08)
            line = [root * (1, 1, long_) + way * tall * q + np.array([-face * 0.10, 0.20, 0.25]) * tall * q * q for q in (0, 0.4, 0.75, 1)]
            shade = RNG.uniform(0.88, 1.06)
            t.blade([bow(np.array([p]))[0] for p in line], unit(np.cross(way, (0, -1, 0))), RNG.uniform(0.0022, 0.0036), hue('#cdb898') * shade, hue('#f2e8d4') * shade, np.array([-face * 0.2, -0.9, 0.2]))
    return t.made('earhair')


def eyeball(r):
    """目玉。横長のひとみと、こげ茶の虹彩。絵は、外から見たまま、まっすぐ投げかける"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=26, radius=r, rotation=(0, math.pi / 2, 0))
    one = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    one.name = 'eye'
    one.data.polygons.foreach_set('use_smooth', np.ones(len(one.data.polygons), bool))
    at = points(one)
    uv = one.data.uv_layers.active.data
    for loop in one.data.loops:
        p = at[loop.vertex_index] / r
        # 裏側は見えないので、縁の色で済ませる
        far = max(1.0, math.hypot(p[1], p[2]) / 0.98) if p[0] > 0 else 9
        uv[loop.index].uv = (0.5 - p[1] / 2 / far, 0.5 + p[2] / 2 / far)
    n = 512
    v, u = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
    r_, a = np.hypot(u, v), np.arctan2(v, u)
    fibres = sum(np.sin(a * k + s) * g for k, s, g in ((37, 1, 0.5), (61, 2, 0.35), (97, 4, 0.25), (23, 5, 0.4)))
    iris = mix(mix(hue('#5a3a22'), hue('#2a180e'), ease(0.30, 0.62, r_)), hue('#7a5230'), np.clip(fibres * 0.14 * ease(0.18, 0.34, r_) * ease(0.62, 0.45, r_), 0, 1))
    white = mix(hue('#4a342a'), hue('#8d7666'), ease(0.70, 0.98, r_))
    colour = mix(iris, hue('#0b0605'), ease(0.56, 0.64, r_))
    colour = mix(colour, white, ease(0.66, 0.74, r_))
    pupil = (np.abs(u / 0.40) ** 2.6 + np.abs(v / 0.20) ** 2.6) ** (1 / 2.6)
    colour = mix(colour, hue('#030202'), ease(1.12, 0.92, pupil))
    skin = bpy.data.materials.new('eye')
    skin.use_nodes = True
    node, b = skin.node_tree.nodes.new('ShaderNodeTexImage'), skin.node_tree.nodes['Principled BSDF']
    node.image = picture('eye-colour', colour, True)
    skin.node_tree.links.new(node.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.06
    one.data.materials.clear()
    one.data.materials.append(skin)
    return one


def tongue():
    """長い舌。根もとが原点で、-y へまっすぐ伸ばした姿。先へ行くほど、青黒い"""
    rings, sides, long_ = 30, 14, 0.25
    verts, tones, faces = [], [], []
    for j in range(rings):
        t = j / (rings - 1)
        end = math.sqrt(max(0.0, 1 - max(0.0, (t - 0.90) / 0.10) ** 2))
        half, thick = float(np.interp(t, [0, 0.45, 0.8, 1], [0.0185, 0.0200, 0.0165, 0.0150])) * max(end, 0.02), float(np.interp(t, [0, 0.6, 1], [0.0075, 0.0055, 0.0040])) * max(end, 0.05)
        for i in range(sides):
            a = i / sides * math.tau
            x, z = math.cos(a) * half, math.sin(a) * thick
            z -= 0.0022 * math.exp(-(x / 0.004) ** 2) * (z > 0) * end
            verts.append((x, -t * long_, z))
            tones.append(mix(hue('#8a5560'), hue('#2b2230'), float(ease(0.15, 0.75, t))) * (1.08 if z > 0 else 0.9))
        if j:
            o = j * sides
            faces += [(o - sides + i, o - sides + (i + 1) % sides, o + (i + 1) % sides, o + i) for i in range(sides)]
    one = mesh('tongue', verts, [*faces, tuple(range(sides))[::-1], tuple(range(len(verts) - sides, len(verts)))], [tinted('tongue', 0.28)], smooth=True)
    colours(one, 'Color', linear(np.array(tones, np.float32)))
    return one


def pose(made, seat, eye, lean, joint, axis, out):
    """確かめるための絵：部品を、ふだんの場所に付けて撮る"""
    scene = bpy.context.scene

    def put(one, way, at):
        for face in (1, -1):
            new = bpy.data.objects.new(f'{one.name}-seen', one.data)
            scene.collection.objects.link(new)
            new.matrix_world = Matrix.Diagonal((face, 1, 1, 1)) @ Matrix.Translation(at) @ way.to_4x4()
        one.hide_render = True
    long_ = Vector((0.80, 0.34, 0.40)).normalized()
    back = -Vector((0.30, -0.92, 0.05))
    back = (back - long_ * back.dot(long_)).normalized()
    ear = Matrix((back.cross(long_), back, long_)).transposed()
    for name in ('ear', 'earhair'):
        put(made[name], ear, seat)
    put(made['eye'], Matrix.Identity(3), eye)
    for name in ('lid', 'lash'):
        put(made[name], Matrix.Rotation(math.radians(-60), 3, Vector(lean @ (0, 1, 0))), eye)
    made['tongue'].hide_render = True
    head = made['head']
    low = np.array([p for p in points(head) if (p - joint) @ axis < 0.32])
    frame = mesh('frame', low.tolist(), [], [])
    look(out, [frame], [(90, 4), (48, 6), (10, 4), (120, 20)], 1000)
    # 目と鼻先は、近くからも見る
    for name, at, size in (('eye', eye, 0.05), ('nose', np.array([0.02, -0.39, -0.11]), 0.05)):
        near = mesh(name, (at + np.array([(i, j, k) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]) * size).tolist(), [], [])
        look(f'{out}-{name}', [near], [(68, 6)], 900)
