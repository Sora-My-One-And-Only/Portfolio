"""
Three.js の場面にばらまく草木を、はじめから自分で作る：草むら・シダ・茎の立つ草・低木・地面に広がる葉・麦。
葉は、切り抜いた絵ではなく 1 枚ずつ本物の面にする（近くで見ても、横から見ても、薄い板の絵に見えない）。
色は、小さな絵 1 枚に「横＝葉ごとの違い・縦＝根もとから先」で塗っておき、どの葉もそこを指す。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_plants.py -- [名前 …]
できたら: node scripts/pack-models.mjs plants
"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, start  # noqa: E402
from craft import ship  # noqa: E402

RND = random.Random(7)
TAU = math.tau
UP = Vector((0, 0, 1))


def paint(name, columns, size=64):
    """色見本の絵。columns は、葉の種類ごとの（根もと・まん中・先）の色。1 種類の中でも、横へ少しずつ色を変える"""
    pixels = np.ones((size, size, 4), np.float32)
    wide = size // len(columns)
    rng = np.random.default_rng(3)
    for k, stops in enumerate(columns):
        for x in range(wide):
            shift = 1 + rng.uniform(-0.18, 0.18) + rng.uniform(-0.05, 0.05, 3)
            for c in range(3):
                line = np.interp(np.linspace(0, 1, size), np.linspace(0, 1, len(stops)), [s[c] for s in stops])
                pixels[:, k * wide + x, c] = np.clip(line * shift[c], 0, 1) ** (1 / 2.2)
    image = bpy.data.images.new(name, size, size)
    image.pixels.foreach_set(pixels.ravel())
    image.pack()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    art = nodes.new('ShaderNodeTexImage')
    art.image = image
    b = nodes['Principled BSDF']
    mat.node_tree.links.new(art.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    return mat, len(columns)


class Leaves:
    """葉や茎の面をためておき、最後に 1 つの形にする"""

    def __init__(self, columns):
        self.verts, self.faces, self.seats, self.columns = [], [], [], columns

    def ribbon(self, points, widths, side, kind, fold=0.0, start_=0.0, end=1.0):
        """線に沿った細長い葉。side は横の向き。fold を付けると、まん中で折れた葉になる。先の幅が 0 なら、とがらせる"""
        side = Vector(side).normalized()
        u = (kind + RND.uniform(0.08, 0.92)) / self.columns
        rows = []
        for k, (p, w) in enumerate(zip(points, widths)):
            v = start_ + (end - start_) * k / (len(points) - 1)
            p = Vector(p)
            way = (Vector(points[min(k + 1, len(points) - 1)]) - Vector(points[max(k - 1, 0)])).normalized()
            across = (side - way * side.dot(way)).normalized()
            lift = way.cross(across) * w * fold
            spots = [p] if w <= 0 else ([p - across * w + lift, p + across * w + lift] if not fold else [p - across * w + lift, p, p + across * w + lift])
            rows.append([self.add(s, u, v) for s in spots])
        for a, b in zip(rows, rows[1:]):
            for i in range(max(len(a), len(b)) - 1):
                if len(a) > 1 and len(b) > 1:
                    self.faces.append((a[i], a[i + 1], b[i + 1], b[i]))
                elif len(b) == 1:
                    self.faces.append((a[i], a[i + 1], b[0]))
                else:
                    self.faces.append((a[0], b[i + 1], b[i]))

    def add(self, spot, u, v):
        self.verts.append(tuple(spot))
        self.seats.append((u, min(0.985, max(0.015, v))))
        return len(self.verts) - 1

    def stem(self, points, thick, kind, sides=3, start_=0.0, end=1.0):
        """細い茎。3 角の管にする"""
        u = (kind + RND.uniform(0.1, 0.9)) / self.columns
        rows = []
        for k, p in enumerate(points):
            p = Vector(p)
            way = (Vector(points[min(k + 1, len(points) - 1)]) - Vector(points[max(k - 1, 0)])).normalized()
            a = way.orthogonal().normalized()
            b = way.cross(a)
            r = thick * (1 - 0.55 * k / (len(points) - 1))
            rows.append([self.add(p + (a * math.cos(i / sides * TAU) + b * math.sin(i / sides * TAU)) * r, u, start_ + (end - start_) * k / (len(points) - 1)) for i in range(sides)])
        for a, b in zip(rows, rows[1:]):
            self.faces += [(a[i], a[(i + 1) % sides], b[(i + 1) % sides], b[i]) for i in range(sides)]

    def done(self, name, mat):
        made = bpy.data.meshes.new(name)
        made.from_pydata(self.verts, [], self.faces)
        made.materials.append(mat)
        seats = made.uv_layers.new(name='UVMap').data
        for loop in made.loops:
            seats[loop.index].uv = self.seats[loop.vertex_index]
        made.polygons.foreach_set('use_smooth', [True] * len(made.polygons))
        made.update()
        obj = bpy.data.objects.new(name, made)
        bpy.context.scene.collection.objects.link(obj)
        return obj


def flat(a, r=1.0):
    return Vector((math.cos(a) * r, math.sin(a) * r, 0))


def blade(leaves, foot, tall, bend, a, wide, kind, parts=4, droop=0.2):
    """根もとから立ち上がり、先へ行くほどしなう葉"""
    path = [foot + flat(a, bend * t * t) + UP * tall * (t - droop * t * t) for t in (k / parts for k in range(parts + 1))]
    leaves.ribbon(path, [wide * (0.75 if k == 0 else 1 - (k / parts) ** 2.2) if k < parts else 0 for k in range(parts + 1)], flat(a + math.pi / 2 + RND.uniform(-0.5, 0.5)), kind)


def spread_out(objs, gap):
    """形違いを、横に並べて書き出す（サイトの側で、1 つずつ原点へ戻す）"""
    for i, one in enumerate(objs):
        one.location.x = (i - (len(objs) - 1) / 2) * gap
    bpy.context.view_layer.update()
    return objs


def meadow():
    """草むら。立つ葉・しなう葉・枯れた葉がまざる"""
    mat, n = paint('meadow', [[(0.020, 0.040, 0.010), (0.070, 0.135, 0.022), (0.170, 0.260, 0.050)], [(0.022, 0.036, 0.010), (0.095, 0.150, 0.030), (0.270, 0.310, 0.090)], [(0.050, 0.040, 0.016), (0.220, 0.180, 0.070), (0.420, 0.340, 0.150)]])
    made = []
    for name, count, tall, wide, out in (('low', 52, 0.13, 0.0038, 0.16), ('mid', 46, 0.20, 0.0040, 0.10), ('loose', 34, 0.18, 0.0036, 0.12), ('high', 26, 0.31, 0.0044, 0.06), ('thin', 22, 0.24, 0.0034, 0.07)):
        leaves = Leaves(n)
        for _ in range(count):
            a, r, h = RND.random() * TAU, RND.random() ** 0.6 * out, tall * RND.uniform(0.45, 1.08)
            blade(leaves, flat(a, r), h, h * RND.uniform(0.15, 0.85), a + RND.uniform(-0.9, 0.9), wide * RND.uniform(0.7, 1.25), RND.choices((0, 1, 2), (6, 4, 1))[0], 3 if h < 0.16 else 4, RND.uniform(0.05, 0.42))
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.45)


def frond():
    """シダ。弓なりの軸の両側に、小さな葉が向かい合って並ぶ"""
    mat, n = paint('frond', [[(0.030, 0.060, 0.012), (0.060, 0.150, 0.024), (0.110, 0.230, 0.040)], [(0.036, 0.060, 0.014), (0.090, 0.180, 0.030), (0.180, 0.300, 0.060)], [(0.050, 0.034, 0.016), (0.090, 0.075, 0.026), (0.100, 0.130, 0.036)]])
    made = []
    for name, count, long_ in (('full', 11, 0.52), ('young', 8, 0.42)):
        leaves = Leaves(n)
        for i in range(count):
            a, size, kind = i / count * TAU + RND.uniform(-0.25, 0.25), long_ * RND.uniform(0.72, 1.08), RND.choice((0, 0, 1))
            rise, side = RND.uniform(0.75, 1.15), flat(a + math.pi / 2)
            line = lambda t: flat(a, size * (0.04 + 0.92 * t ** 1.12)) + UP * size * rise * (1.02 * t - 0.94 * t * t) + side * 0.05 * size * math.sin(t * 3 + i)
            leaves.stem([line(t / 6) for t in range(7)], 0.0034, 2)
            pairs = 15
            for k in range(1, pairs + 1):
                t = 0.13 + 0.85 * k / pairs
                at, way = line(t), (line(min(1, t + 0.03)) - line(t - 0.03)).normalized()
                wide = size * 0.27 * math.sin(math.pi * min(1, 0.16 + 0.88 * t)) ** 0.8 * (1.0 if k < pairs else 0.7)
                top = side.cross(way).normalized()
                for s in (-1, 1):
                    out = (side * s + way * 0.42).normalized()
                    path = [at, at + out * wide * 0.48 - top * wide * 0.03, at + out * wide - top * wide * 0.20]
                    leaves.ribbon(path, [size * 0.020, size * 0.017, 0], way, kind, 0.25, 0.25 + 0.3 * t, 0.7 + 0.3 * t)
        made.append(leaves.done(name, mat))
    return spread_out(made, 1.1)


def oval_leaf(leaves, at, out, long_, wide, kind, sag=0.25, fold=0.28, start_=0.2):
    """とがった楕円の葉"""
    out = Vector(out).normalized()
    side = out.cross(UP).normalized() if abs(out.z) < 0.98 else Vector((1, 0, 0))
    path = [at + out * long_ * t - UP * long_ * sag * t * t for t in (0, 0.28, 0.62, 1.0)]
    leaves.ribbon(path, [wide * 0.22, wide, wide * 0.78, 0], side, kind, fold, start_, 1.0)


def sprig():
    """まっすぐ立つ茎に、葉が 2 枚ずつ向かい合い、段ごとに向きを変える草"""
    mat, n = paint('sprig', [[(0.020, 0.050, 0.014), (0.045, 0.120, 0.028), (0.090, 0.200, 0.050)], [(0.030, 0.060, 0.014), (0.075, 0.160, 0.030), (0.150, 0.270, 0.060)], [(0.050, 0.060, 0.020), (0.075, 0.100, 0.030), (0.100, 0.150, 0.040)]])
    made = []
    for name, stalks, tall, steps in (('mid', 4, 0.13, 6), ('small', 3, 0.07, 4), ('high', 4, 0.22, 8)):
        leaves = Leaves(n)
        for i in range(stalks):
            a = i / stalks * TAU + RND.uniform(-0.4, 0.4)
            foot, high, lean = flat(a, 0.018 + 0.012 * i / stalks), tall * RND.uniform(0.72, 1.0), RND.uniform(0.05, 0.28)
            line = lambda t: foot + flat(a, high * lean * t * t) + UP * high * t
            leaves.stem([line(t / 4) for t in range(5)], 0.0017, 2)
            for k in range(steps):
                t = 0.18 + 0.82 * k / (steps - 1)
                turn, long_ = a + k * math.pi / 2 + RND.uniform(-0.2, 0.2), tall * 0.34 * (1 - 0.62 * abs(t - 0.45) ** 1.1) * RND.uniform(0.85, 1.1)
                for s in (0, math.pi):
                    oval_leaf(leaves, line(t), flat(turn + s) + UP * (0.15 + 0.5 * t), long_, long_ * 0.27, RND.choice((0, 1)), 0.35)
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.4)


def bush():
    """低木。枝分かれした細い枝の先に、小さな葉がかたまって付く"""
    mat, n = paint('bush', [[(0.026, 0.050, 0.016), (0.055, 0.105, 0.030), (0.100, 0.165, 0.050)], [(0.040, 0.060, 0.018), (0.095, 0.145, 0.036), (0.180, 0.230, 0.070)], [(0.050, 0.034, 0.022), (0.095, 0.068, 0.044), (0.130, 0.095, 0.060)]])
    made = []
    for name, tall, boughs in (('low', 0.18, 7), ('round', 0.21, 9), ('high', 0.27, 9)):
        leaves = Leaves(n)

        def grow(at, way, long_, thick, level):
            path = [at]
            for _ in range(3):
                way = (way + Vector((RND.uniform(-0.3, 0.3), RND.uniform(-0.3, 0.3), RND.uniform(0.0, 0.25)))).normalized()
                path.append(path[-1] + way * long_ / 3)
            leaves.stem(path, thick, 2)
            if level:
                for _ in range(3):
                    grow(path[RND.choice((1, 2, 3))], (way + flat(RND.random() * TAU, 0.9) + UP * 0.15).normalized(), long_ * 0.62, thick * 0.6, level - 1)
                return
            for p in path[1:]:
                for _ in range(4):
                    long2 = tall * RND.uniform(0.10, 0.17)
                    oval_leaf(leaves, p, flat(RND.random() * TAU) + UP * RND.uniform(-0.1, 0.9), long2, long2 * 0.34, RND.choice((0, 0, 1)), 0.15, 0.2)

        for i in range(boughs):
            grow(flat(i / boughs * TAU, 0.008), (flat(i / boughs * TAU + RND.uniform(-0.3, 0.3), RND.uniform(0.25, 0.85)) + UP).normalized(), tall * 0.56, 0.0026, 1)
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.5)


def rosette():
    """地面に広がる、ぎざぎざの葉。まれに、小さな黄色い花が 1 つ立つ"""
    mat, n = paint('rosette', [[(0.040, 0.066, 0.018), (0.064, 0.140, 0.026), (0.110, 0.200, 0.040)], [(0.090, 0.110, 0.030), (0.120, 0.180, 0.044), (0.140, 0.230, 0.060)], [(0.110, 0.140, 0.050), (0.180, 0.190, 0.040), (0.850, 0.560, 0.020)]])
    made = []
    for name, count, long_, blooms in (('wide', 15, 0.16, 1), ('mid', 12, 0.13, 0), ('small', 10, 0.10, 0)):
        leaves = Leaves(n)
        for i in range(count):
            a, size = i * 2.4 + RND.uniform(-0.3, 0.3), long_ * RND.uniform(0.62, 1.1)
            lift = RND.uniform(0.16, 0.55)
            line = [flat(a, size * t) + UP * size * (lift * t - lift * 0.9 * t * t) + UP * 0.004 for t in (k / 8 for k in range(9))]
            wide = [size * w for w in (0.018, 0.045, 0.030, 0.085, 0.045, 0.120, 0.070, 0.110, 0)]
            leaves.ribbon(line, wide, flat(a + math.pi / 2), 0 if RND.random() < 0.8 else 1, 0.22)
        for _ in range(blooms):
            a = RND.random() * TAU
            top = flat(a, 0.03) + UP * 0.062
            leaves.stem([flat(a, 0.004), flat(a, 0.012) + UP * 0.034, top], 0.0013, 2, 3, 0.0, 0.4)
            for k in range(16):
                b = k * 2.4
                oval_leaf(leaves, top, flat(b) + UP * (0.9 if k > 9 else 0.25), 0.014 if k <= 9 else 0.008, 0.0028, 2, 0.1, 0.1, 0.96)
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.5)


WHEAT = [[(0.150, 0.095, 0.022), (0.420, 0.265, 0.060), (0.560, 0.370, 0.100)], [(0.300, 0.190, 0.045), (0.600, 0.390, 0.100), (0.800, 0.560, 0.190)], [(0.170, 0.120, 0.030), (0.360, 0.250, 0.062), (0.520, 0.360, 0.110)]]


def stalk(leaves, near):
    """麦 1 本：茎・葉・粒の並んだ穂・長いひげ"""
    a, r, tall = RND.random() * TAU, RND.random() ** 0.5 * 0.17, RND.uniform(0.74, 0.98)
    way, lean = RND.random() * TAU, RND.uniform(0.03, 0.17)
    line = lambda t: flat(a, r) + flat(way, lean * t * t) + UP * tall * t
    if near:
        leaves.stem([line(t) for t in (0, 0.5, 1.0)], 0.0027, 0)
    else:
        leaves.ribbon([line(t) for t in (0, 0.55, 1.0)], [0.0042, 0.0040, 0.0036], flat(way + 1.2), 0)
    for _ in range(2 if near else 1):
        t, b, long_ = RND.uniform(0.28, 0.66), RND.random() * TAU, RND.uniform(0.17, 0.27)
        parts = (0, 0.35, 0.7, 1.0) if near else (0, 0.5, 1.0)
        leaves.ribbon([line(t) + flat(b, long_ * s) + UP * long_ * (0.62 * s - 1.0 * s * s) for s in parts], [0.0050, 0.0064, 0.0046, 0][:len(parts) - 1] + [0], flat(b + math.pi / 2), 2, 0.0, 0.2)
    # 穂は、茎の先でおじぎをする
    out, head, long_ = flat(way), line(1.0), RND.uniform(0.075, 0.105)
    spine = lambda t: head + UP * long_ * (t - 0.24 * t * t) + out * long_ * 0.55 * t * t
    if not near:
        leaves.ribbon([spine(t) for t in (0, 0.45, 1.0)], [0.0075, 0.0095, 0.0], flat(way + 0.8), 1, 0.35)
        leaves.ribbon([spine(0.4), spine(1.0) + UP * 0.085 + out * 0.045], [0.0045, 0.0], flat(way + 2.2), 1, 0.0, 0.7)
        return
    for k in range(9):
        t = k / 9
        at, up = spine(t), (spine(t + 0.1) - spine(t)).normalized()
        for s in (-1, 1):
            side = (flat(way + math.pi / 2 + (0.5 if k % 2 else -0.4)) * s).normalized()
            size = 0.0125 * (1 - 0.35 * abs(t - 0.35))
            leaves.ribbon([at, at + side * size * 0.52 + up * size * 0.72, at + side * size * 0.40 + up * size * 1.75], [0.0016, size * 0.36, 0], up.cross(side), 1, 0.5, 0.1, 0.8)
            if k % 2 == 0:
                leaves.ribbon([at + side * size * 0.4 + up * size * 1.3, at + side * 0.022 + up * 0.095], [0.0007, 0.0], up.cross(side), 1, 0.0, 0.7)


def wheat():
    """手前に見える麦のひと株"""
    mat, n = paint('wheat', WHEAT)
    made = []
    for name, count in (('a', 9), ('b', 8), ('c', 10)):
        leaves = Leaves(n)
        for _ in range(count):
            stalk(leaves, True)
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.8)


def wheat_far():
    """遠くの麦。1 本ずつの形を、ずっと少ない面で見せる"""
    mat, n = paint('wheat', WHEAT)
    made = []
    for name, count in (('a', 13), ('b', 12)):
        leaves = Leaves(n)
        for _ in range(count):
            stalk(leaves, False)
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.8)


if __name__ == '__main__':
    makers = {one.__name__: one for one in (meadow, frond, sprig, bush, rosette, wheat, wheat_far)}
    for name in arguments() or makers:
        start()
        ship(name, makers[name](), ((10, 18), (30, 50)))
