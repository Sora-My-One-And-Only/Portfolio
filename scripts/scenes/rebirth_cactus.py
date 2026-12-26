"""
ファイナルファンタジー VII の世界の彩蛋：花にまぎれて、固まったふりをしている、うさぎの耳のサボテン。
ひだの山ごとに刺が生え、頭には花が 1 つ咲いている。長さは m、足もとが原点、正面は -y
"""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector

import kit
from kit import material, mesh
from pelt import SIDES, ball, moved
from rebirth_chick import along

RIBS = 12

# 手足の道すじ（つけ根・曲がり角・先）。L と R は、向かって左と右
LIMBS = {
    # 片手を上げ、片足で立ったまま、固まっている
    'still': dict(armL=((-0.075, 0, 0.345), (-0.182, 0, 0.350), (-0.190, 0, 0.462)), armR=((0.075, 0, 0.335), (0.182, 0, 0.330), (0.192, 0, 0.222)),
                  legL=((-0.045, 0, 0.140), (-0.058, 0, 0.075), (-0.060, 0, 0.020)), legR=((0.045, 0, 0.140), (0.128, 0, 0.112), (0.150, 0, 0.030))),
    'run-a': dict(armL=((-0.060, 0.03, 0.345), (-0.150, 0.075, 0.350), (-0.160, 0.030, 0.462)), armR=((0.060, -0.03, 0.335), (0.165, -0.075, 0.325), (0.190, -0.060, 0.215)),
                  legL=((-0.030, 0, 0.140), (0.070, -0.03, 0.118), (0.092, -0.03, 0.028)), legR=((0.010, 0, 0.140), (-0.075, 0.03, 0.085), (-0.175, 0.03, 0.112))),
    'run-b': dict(armL=((-0.060, 0.03, 0.335), (-0.160, 0.075, 0.325), (-0.180, 0.050, 0.215)), armR=((0.060, -0.03, 0.345), (0.165, -0.075, 0.352), (0.180, -0.080, 0.465)),
                  legL=((-0.020, 0, 0.140), (-0.022, 0.03, 0.070), (0.010, 0.03, 0.004)), legR=((0.030, 0, 0.140), (0.088, -0.05, 0.112), (0.036, -0.06, 0.052))),
    # 刺を飛ばす瞬間：手足を、ぴんと伸ばす
    'burst': dict(armL=((-0.070, 0, 0.350), (-0.155, 0, 0.412), (-0.235, 0, 0.478)), armR=((0.070, 0, 0.350), (0.155, 0, 0.412), (0.235, 0, 0.478)),
                  legL=((-0.045, 0, 0.140), (-0.105, 0, 0.075), (-0.165, 0, 0.012)), legR=((0.045, 0, 0.140), (0.105, 0, 0.075), (0.165, 0, 0.012))),
    'awe': dict(armL=((-0.075, 0, 0.340), (-0.165, 0, 0.330), (-0.176, 0, 0.225)), armR=((0.075, 0, 0.340), (0.165, 0, 0.330), (0.176, 0, 0.225)),
                legL=((-0.045, 0, 0.140), (-0.056, 0, 0.075), (-0.060, 0, 0.015)), legR=((0.045, 0, 0.140), (0.056, 0, 0.075), (0.060, 0, 0.015))),
}


def flesh():
    """肉の厚い、つやのある皮。ひだの山は明るく、谷は深い緑"""
    m = material('flesh', (0.10, 0.36, 0.09), 0.36, bump=((34, 34, 34), 0.16))
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n['Principled BSDF']
    crest, tone, grain, mix = (n.new(f'ShaderNode{k}') for k in ('Attribute', 'ValToRGB', 'TexNoise', 'Mix'))
    crest.attribute_name = 'crest'
    marks = tone.color_ramp.elements
    marks[0].color, marks[1].color = (0.018, 0.115, 0.030, 1), (0.30, 0.56, 0.115, 1)
    marks.new(0.55).color = (0.085, 0.330, 0.062, 1)
    grain.inputs['Scale'].default_value, grain.inputs['Detail'].default_value = 9, 4
    mix.data_type, mix.blend_type = 'RGBA', 'OVERLAY'
    mix.inputs['Factor'].default_value = 0.35
    link(crest.outputs['Fac'], tone.inputs[0])
    link(tone.outputs[0], mix.inputs['A'])
    link(grain.outputs[0], mix.inputs['B'])
    link(mix.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = 0.22
    b.inputs['Subsurface Radius'].default_value = (0.012, 0.030, 0.006)
    b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = 0.30, 0.22
    return m


class Thorns:
    """刺と、そのつけ根の白い綿。まとめて 1 つの形にする"""

    def __init__(self, seed=1):
        self.rng, self.verts, self.faces, self.mats = random.Random(seed), [], [], []

    def spike(self, at, way, long_, thick, mat=0):
        way = Vector(way).normalized()
        side = way.cross(Vector((0.31, 0.17, 0.93))).normalized()
        up, n = way.cross(side), len(self.verts)
        self.verts += [tuple(Vector(at) + (side * math.cos(a) + up * math.sin(a)) * thick) for a in (0, math.tau / 3, 2 * math.tau / 3)] + [tuple(Vector(at) + way * long_)]
        self.faces += [(n, n + 1, n + 3), (n + 1, n + 2, n + 3), (n + 2, n, n + 3)]
        self.mats += [mat] * 3

    def cluster(self, at, out, along_, long_, count=5):
        at, out = Vector(at), Vector(out).normalized()
        across = out.cross(Vector(along_)).normalized()
        for k in range(count):
            a = math.tau * k / count + self.rng.uniform(-0.4, 0.4)
            lean = 0.62 if k else 0.0
            self.spike(at, out + (across * math.cos(a) + Vector(along_).normalized() * math.sin(a)) * lean, long_ * self.rng.uniform(0.75, 1.1), 0.00125)
        for _ in range(9):
            r = [self.rng.gauss(0, 1) for _ in range(3)]
            self.spike(at - out * 0.001, out + Vector(r) * 0.55, 0.0062, 0.0016, 1)

    def build(self):
        straw = material('straw', (0.98, 0.86, 0.52), 0.35, through=0.35)
        wool = material('wool', (0.96, 0.95, 0.88), 0.9, through=0.4)
        return mesh('thorns', self.verts, self.faces, [straw, wool], face_mats=self.mats)


def ribbed(name, line, radii, ribs, deep, mat, thorns, long_, every, smooth_at=None, flat=1.0, rings=72, skip=0):
    """
    ひだのある、両端の丸い管。山の上に、間を空けて刺を生やす。smooth_at は、ひだを浅くする割合を返す（顔の所）。
    flat は厚みの割合（耳は平たい）、skip は、つけ根から刺を生やさない段の数
    """
    line = along(line, rings)
    where = np.concatenate([[0], np.cumsum([(b - a).length for a, b in zip(line, line[1:])])])
    whole = where[-1]
    stops = np.linspace(0, 1, len(radii))
    sides = ribs * 8
    verts, faces, crest, grid = [], [], [], []
    front = Vector((0, -1, 0))
    for k, at in enumerate(line):
        way = (line[min(k + 1, rings - 1)] - line[max(k - 1, 0)]).normalized()
        side = way.cross(front).normalized()
        fore = side.cross(way).normalized() * -1
        s = where[k] / whole
        r = float(np.interp(s, stops, radii))
        # 両端を、丸く閉じる
        for d in (where[k], whole - where[k]):
            if d < r:
                r *= math.sqrt(max(0.0, 1 - (1 - d / r) ** 2)) * 0.999 + 0.001
        ring = []
        for i in range(sides):
            a = math.tau * i / sides
            hill = abs(math.cos(a * ribs / 2)) ** 0.75
            out = side * math.sin(a) + fore * math.cos(a) * flat
            calm = smooth_at(at + out * r) if smooth_at else 0.0
            p = at + out * r * (1 - deep * (1 - hill) * (1 - calm))
            verts.append(tuple(p))
            crest.append(hill * (1 - calm) + 0.62 * calm)
            ring.append((p, out.normalized(), way, calm))
        grid.append(ring)
        if k:
            n = k * sides
            faces += [(n - sides + i, n - sides + (i + 1) % sides, n + (i + 1) % sides, n + i) for i in range(sides)]
    faces += [tuple(range(sides))[::-1], tuple(range(len(verts) - sides, len(verts)))]
    one = mesh(name, verts, faces, [mat], smooth=True)
    one.data.attributes.new('crest', 'FLOAT', 'POINT').data.foreach_set('value', np.array(crest, np.float32))
    steps = max(1, int(whole / every))
    for j in range(ribs):
        for q in range(skip, steps):
            s = (q + 0.5 + 0.5 * (j % 2)) / steps
            if s >= 0.985:
                continue
            k = int(np.searchsorted(where, s * whole))
            p, out, way, calm = grid[min(k, rings - 1)][(j * 8) % sides]
            if calm < 0.25:
                # 端では、刺が先のほうを向く
                end = max(0.0, 1 - (whole - where[min(k, rings - 1)]) / max(radii))
                thorns.cluster(p, out * (1 - 0.7 * end) + way * end, way, long_)
    return one


def ear(s, lean, mat, thorns, long_):
    """耳：平たい、うちわ形の茎"""
    root = Vector((s * 0.042, 0.006, 0.535))
    line = [root, root + Vector((s * 0.018, 0.0, 0.085)), root + Vector((s * (0.046 + 0.030 * lean), 0.004, 0.165)), root + Vector((s * (0.088 + 0.085 * lean), 0.010, 0.232 - 0.030 * lean))]
    ribbed('ear', line, (0.024, 0.036, 0.043, 0.040, 0.020), 8, 0.12, mat, thorns, long_ * 0.85, 0.040, flat=0.46, rings=44, skip=1)


def blossom(at, turn):
    """頭に咲いた、サボテンの花"""
    pinks = [material('petal', (0.93, 0.10, 0.24), 0.42, through=0.42), material('petal2', (0.98, 0.30, 0.40), 0.42, through=0.42)]
    gold = material('gold', (0.98, 0.66, 0.06), 0.5)
    verts, faces, mats = [], [], []
    for whorl, (count, long_, rise, wide) in enumerate(((11, 0.050, 0.34, 0.0125), (9, 0.040, 0.72, 0.0110), (7, 0.030, 1.10, 0.0090))):
        for k in range(count):
            a = math.tau * (k + 0.5 * whorl) / count
            out, across, base = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)), len(verts)
            for i in range(9):
                t = i / 8
                w = wide * math.sin(math.pi * min(1, 0.16 + 0.80 * t)) ** 0.7 * (0.12 if i == 8 else 1)
                p = out * (0.004 + long_ * t * math.cos(rise * (1 - 0.35 * t))) + Vector((0, 0, long_ * t * math.sin(rise) * (1.15 - 0.45 * t)))
                verts += [tuple(p + across * w * u + Vector((0, 0, 0.35 * w * u * u))) for u in (-1, -0.5, 0, 0.5, 1)]
                if i:
                    n = base + i * 5
                    faces += [(n - 5 + j, n - 4 + j, n + 1 + j, n + j) for j in range(4)]
                    mats += [min(1, whorl)] * 4
    with moved(Matrix.Translation(at) @ turn):
        mesh('blossom', verts, faces, pinks, smooth=True, face_mats=mats)
        hair = Thorns(4)
        for k in range(46):
            a, r = hair.rng.uniform(0, math.tau), hair.rng.random() ** 0.5 * 0.012
            hair.spike((math.cos(a) * r, math.sin(a) * r, 0.002), (math.cos(a) * r * 26, math.sin(a) * r * 26, 1), 0.024, 0.0011)
        one = hair.build()
        one.data.materials[0] = gold


def cactus(pose, turn=0.0, lean=0.0):
    """turn は体の向き（左回り）、lean は、走るときの前のめり（向かって右へ）"""
    p, mat, thorns = LIMBS[pose], flesh(), Thorns(3)
    burst = pose == 'burst'
    long_ = 0.056 if burst else 0.027
    # 顔の所は、ひだを浅くして、刺も生やさない
    face = lambda q: max(0.0, 1 - max(abs(q.x) / 0.082, abs(q.z - 0.425) / 0.088) ** 4) if q.y < 0 else 0.0
    with moved(Matrix.Rotation(turn, 4, 'Z') @ Matrix.Rotation(lean, 4, 'Y')):
        ribbed('body', [(0, 0, 0.098), (0, 0, 0.26), (0, 0, 0.42), (0, 0, 0.562)], (0.092, 0.104, 0.108, 0.106, 0.103, 0.098, 0.088), RIBS, 0.15, mat, thorns, long_, 0.052, face)
        for key, line in p.items():
            thick = (0.040, 0.041, 0.042, 0.040, 0.036) if key.startswith('arm') else (0.045, 0.045, 0.046, 0.044, 0.039)
            a, b, c = (Vector(v) for v in line)
            # 曲がり角は、太いまま、丸く曲げる
            ribbed(key, [a, a.lerp(b, 0.62), b + (a - b).normalized() * 0.018 + (c - b).normalized() * 0.018, b.lerp(c, 0.42), c], thick, 9, 0.14, mat, thorns, long_ * 0.9, 0.044, rings=48, skip=1)
        for s in SIDES:
            ear(s, {'burst': 0.7, 'run-a': 0.55, 'run-b': 0.55}.get(pose, 0.10 + 0.22 * (s > 0)), mat, thorns, long_)
        thorns.build()
        dark, white = material('dark', (0.004, 0.006, 0.004), 0.9), material('white', (0.94, 0.93, 0.86), 0.3)
        # 目と口：まっ暗な、3 つの穴。口の上には、うさぎの前歯
        wide = 1.22 if burst else 1.0
        for s in SIDES:
            ball('eye', (s * 0.040, -0.0935, 0.462), 1, dark, (0.0165 * wide, 0.014, 0.0190 * wide))
        ball('mouth', (0, -0.0975, 0.398), 1, dark, (0.0165 * wide, 0.013, 0.0285 * (1.35 if burst else 1)))
        for s in SIDES:
            ball('tooth', (s * 0.0066, -0.1075, 0.4165), 1, white, (0.0064, 0.0045, 0.0095))
        blossom(Vector((0.052, -0.030, 0.570)), Matrix.Rotation(0.42, 4, 'Y') @ Matrix.Rotation(0.38, 4, 'X'))


def needle():
    """飛んでいく刺"""
    one = Thorns(2)
    one.spike((0, 0, 0), (0, 0, 1), 0.105, 0.0021)
    one.build()
