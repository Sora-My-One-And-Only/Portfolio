"""
2077 の街の壁（cyber_walls.py）を組む山。箱・管・押し出し・丸い角の板を、材料ごとにためておき、最後に、材料 1 つにつき 1 つの形へまとめる。
x は横、z は上、y は奥（0 がいちばん手前、DEEP がいちばん奥）。
"""
import math
import random

import bpy
import numpy as np

CORNERS = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float)


def soft_box():
    """角を落とした箱の、面の並び。点は、角 i の、面 a の上のものが i * 3 + a"""
    at = lambda **want: next(i for i in range(8) if all(CORNERS[i]['abc'.index(k)] == v for k, v in want.items()))
    faces = [[i * 3, i * 3 + 1, i * 3 + 2] for i in range(8)]
    for a in range(3):
        b, c = 'abc'[(a + 1) % 3], 'abc'[(a + 2) % 3]
        for p in (-1, 1):
            faces.append([at(**{'abc'[a]: p, b: q, c: r}) * 3 + a for q, r in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
            for q in (-1, 1):
                low, high = (at(**{'abc'[a]: s, b: p, c: q}) * 3 for s in (-1, 1))
                faces.append([low + (a + 1) % 3, high + (a + 1) % 3, high + (a + 2) % 3, low + (a + 2) % 3])
    points = (CORNERS[:, None] * (1 - 0.1 * (1 - np.eye(3)))[None]).reshape(-1, 3)
    for face in faces:
        p = points[face]
        if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), p.mean(0)) < 0:
            face.reverse()
    return np.concatenate(faces), np.array([len(one) for one in faces])


LOOPS, SIZES = soft_box()


def rounded(points, bend, steps=5):
    """折れ線の角を、丸く曲げる"""
    p = [np.array(one, float) for one in points]
    out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        k = min(bend, np.linalg.norm(a - b) * 0.49, np.linalg.norm(c - b) * 0.49)
        start, end = b + (a - b) / max(np.linalg.norm(a - b), 1e-6) * k, b + (c - b) / max(np.linalg.norm(c - b), 1e-6) * k
        out += [(1 - t) ** 2 * start + 2 * t * (1 - t) * b + t * t * end for t in np.linspace(0, 1, steps)]
    return out + [p[-1]]


def sagging(a, b, sag, steps=14):
    """a から b へ、たるんで垂れる線"""
    a, b = np.array(a, float), np.array(b, float)
    return [a + (b - a) * t - np.array((0, 0, sag * 4 * t * (1 - t))) for t in np.linspace(0, 1, steps)]


def words(text, font, size):
    """文字の輪郭の、もと。書体ごとに、同じ大きさを頼んでも字の大きさが違うので、書体を渡されたときは、漢字 1 文字の升が size（m）になるようにそろえる"""
    curve = bpy.data.curves.new('word', 'FONT')
    curve.body, curve.size, curve.align_x, curve.align_y = text, size, 'CENTER', 'CENTER'
    if font:
        curve.font = font
        if 'em' not in font:
            probe = bpy.data.curves.new('probe', 'FONT')
            probe.body, probe.font, probe.size = '国', font, 1.0
            ob = bpy.data.objects.new('probe', probe)
            bpy.context.scene.collection.objects.link(ob)
            bpy.context.view_layer.update()
            font['em'] = 0.9 / ob.dimensions.y
            bpy.data.objects.remove(ob)
        curve.size = size * font['em']
    return curve


class Heap:
    def __init__(self, seed=1):
        self.kept, self.at, self.rng = {}, np.zeros(3), random.Random(seed)

    def put(self, mat, verts, loops, sizes, tone=None, smooth=False):
        verts = np.asarray(verts, float).reshape(-1, 3)
        bag = self.kept.setdefault((mat, smooth), dict(v=[], l=[], n=[], s=[], t=[], count=0))
        bag['v'].append(verts + self.at)
        bag['l'].append(np.asarray(loops, np.int32).ravel() + bag['count'])
        bag['n'].append(np.asarray(sizes, np.int32).ravel())
        # 模様は、部品ごとに、ずらした所から取る。そうしないと、隣の部品と、しみがつながって見える
        bag['s'].append(verts + [self.rng.uniform(0, 60) for _ in range(3)])
        bag['t'].append(np.full(len(verts), self.rng.random()) if tone is None else np.asarray(tone, float))
        bag['count'] += len(verts)

    def boxes(self, mat, lows, highs, soft=0.012):
        """角を落とした箱を、まとめて置く"""
        a, b = np.atleast_2d(np.array(lows, float)), np.atleast_2d(np.array(highs, float))
        lows, highs = np.minimum(a, b), np.maximum(a, b)
        half, mid, n = (highs - lows) / 2, (highs + lows) / 2, len(lows)
        cut = np.minimum(soft, half.min(1) * 0.8)
        at = mid[:, None, None] + CORNERS[None, :, None] * (half[:, None, None] - cut[:, None, None, None] * (1 - np.eye(3))[None, None])
        tones = np.repeat([self.rng.random() for _ in range(n)], 24)
        self.put(mat, at, (LOOPS[None] + 24 * np.arange(n)[:, None]), np.tile(SIZES, n), tones)

    def box(self, mat, low, high, soft=0.012):
        self.boxes(mat, [low], [high], soft)

    def tube(self, mat, points, r, sides=10, bend=0.0):
        p = np.array(rounded(points, bend) if bend else points, float)
        way = np.gradient(p, axis=0)
        way /= np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-9)
        side = np.cross(way[0], (0.31, 0.17, 0.93) if abs(way[0][2]) < 0.8 else (0.93, 0.2, 0.1))
        turn, rings = np.arange(sides) / sides * math.tau, []
        for at, d in zip(p, way):
            side = side - d * np.dot(side, d)
            side /= np.linalg.norm(side)
            rings.append(at + r * (np.cos(turn)[:, None] * side + np.sin(turn)[:, None] * np.cross(d, side)))
        k, n = np.arange(sides), len(p)
        one = np.stack([k, (k + 1) % sides, (k + 1) % sides + sides, k + sides], -1)
        loops = np.concatenate([(one[None] + sides * np.arange(n - 1)[:, None, None]).ravel(), k[::-1], k + sides * (n - 1)])
        self.put(mat, rings, loops, [4] * (sides * (n - 1)) + [sides] * 2, smooth=True)

    def prism(self, mat, outline, low, high, axis='x'):
        """輪郭を、まっすぐ押し出す。axis が x なら輪郭は（y, z）、y なら（x, z）、z なら（x, y）"""
        o, n = np.array(outline, float), len(outline)
        i = 'xyz'.index(axis)
        ends = [np.insert(o, i, at, axis=1) for at in (low, high)]
        k = np.arange(n)
        sides = np.stack([k, (k + 1) % n, (k + 1) % n + n, k + n], -1)
        self.put(mat, np.concatenate(ends), np.concatenate([sides.ravel(), k[::-1], k + n]), [4] * n + [n] * 2)

    def loft(self, mat, rect, r, rings, cap=True, parts=6, smooth=False):
        """丸い角の四角（x0, x1, z0, z1）を、手前へ・奥へ、少しずつ縮めながら重ねる。rings は（内へ縮める幅, y）。丸にするには、r を半分の幅にする"""
        x0, x1, z0, z1 = rect
        verts = []
        for inset, y in rings:
            a, b, c, d = x0 + inset, x1 - inset, z0 + inset, z1 - inset
            k = max(0.001, min(r - inset, (b - a) / 2, (d - c) / 2))
            for (x, z), start in zip(((b - k, d - k), (a + k, d - k), (a + k, c + k), (b - k, c + k)), range(4)):
                for t in np.linspace(start, start + 1, parts + 1) * math.pi / 2:
                    verts.append((x + k * math.cos(t), y, z + k * math.sin(t)))
        n, m = 4 * (parts + 1), len(rings)
        k = np.arange(n)
        one = np.stack([k, (k + 1) % n, (k + 1) % n + n, k + n], -1)
        loops, sizes = (one[None] + n * np.arange(m - 1)[:, None, None]).ravel(), [4] * (n * (m - 1))
        if cap:
            loops, sizes = np.concatenate([loops, k + n * (m - 1)]), sizes + [n]
        self.put(mat, verts, loops, sizes, smooth=smooth)

    def pierced(self, mat, rect, r, hole, y, parts=6):
        """丸い角の四角に、丸い穴（x, z, 半径）をあけた、平らな板"""
        x0, x1, z0, z1 = rect
        cx, cz, big = hole
        rim = []
        for (x, z), start in zip(((x1 - r, z1 - r), (x0 + r, z1 - r), (x0 + r, z0 + r), (x1 - r, z0 + r)), range(4)):
            rim += [(x + r * math.cos(t), z + r * math.sin(t)) for t in np.linspace(start, start + 1, parts + 1) * math.pi / 2]
        # 長い辺の途中にも点を足して、穴のまわりの面が、ねじれないようにする
        rim = [tuple(np.array(a) + (np.array(b) - a) * k / 6) for a, b in zip(rim, rim[1:] + rim[:1]) for k in range(6)]
        turn = [math.atan2(z - cz, x - cx) for x, z in rim]
        n = len(rim)
        verts = [(x, y, z) for x, z in rim] + [(cx + big * math.cos(t), y, cz + big * math.sin(t)) for t in turn]
        k = np.arange(n)
        self.put(mat, verts, np.stack([k, (k + 1) % n, (k + 1) % n + n, k + n], -1), [4] * n)

    def disc(self, mat, x, z, r, rings, cap=True, smooth=False):
        """丸い物。rings は（半径を縮める幅, y）"""
        self.loft(mat, (x - r, x + r, z - r, z + r), r, rings, cap, parts=9, smooth=smooth)

    def grid(self, mat, points, tone=None):
        """点を（縦, 横, 3）に並べた、曲がった面"""
        p = np.asarray(points, float)
        h, w = p.shape[:2]
        k = (np.arange(h - 1)[:, None] * w + np.arange(w - 1)[None]).ravel()
        self.put(mat, p, np.stack([k, k + 1, k + w + 1, k + w], -1), [4] * len(k), tone, smooth=True)

    def script(self, mat, word, x, z, y, size, r, font=None, heavy=0.0):
        """文字の輪郭を、細い管でたどる（ネオン管の文字）。x・z は真ん中"""
        curve = words(word, font, size)
        curve.fill_mode, curve.offset, curve.resolution_u = 'NONE', heavy, 5
        ob = bpy.data.objects.new('word', curve)
        bpy.context.scene.collection.objects.link(ob)
        made = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        co, after = [np.array((v.co.x + x, y, v.co.y + z)) for v in made.vertices], {}
        for e in made.edges:
            for a, b in (e.vertices, tuple(e.vertices)[::-1]):
                after.setdefault(a, []).append(b)
        seen = set()
        for first in after:
            if first in seen:
                continue
            loop, now = [first], first
            seen.add(first)
            while True:
                near = [n for n in after[now] if n not in seen]
                if not near:
                    break
                now = near[0]
                seen.add(now)
                loop.append(now)
            if len(loop) > 2:
                self.tube(mat, [co[n] for n in loop] + [co[first], co[loop[1]]], r, 6)
        ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh_clear()
        bpy.data.objects.remove(ob)

    def text(self, mat, word, x, z, y, size, thick=0.01, font=None, heavy=0.0):
        """文字。x・z は真ん中"""
        curve = words(word, font, size)
        curve.extrude, curve.offset = thick, heavy
        ob = bpy.data.objects.new('word', curve)
        bpy.context.scene.collection.objects.link(ob)
        made = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        co = np.array([(v.co.x + x, y - v.co.z, v.co.y + z) for v in made.vertices])
        loops, sizes = [i for f in made.polygons for i in f.vertices], [len(f.vertices) for f in made.polygons]
        if len(co):
            self.put(mat, co, loops, sizes)
        ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh_clear()
        bpy.data.objects.remove(ob)

    def trim(self, low, high):
        """はみ出した所を、囲い（low〜high）の面へ押し戻す。隣や上に、別の種類が来ても、切れ端が見えない"""
        for bag in self.kept.values():
            bag['v'] = [np.clip(v, low, high) for v in bag['v']]

    def send(self, skins, shifts=((0, 0, 0),)):
        """ためた部品を、材料ごとに 1 つの形にして、場面へ出す。shifts は、同じ山を、ずらして何度も置く所"""
        made = []
        for (mat, smooth), bag in self.kept.items():
            v, loops, sizes = np.concatenate(bag['v']).astype(np.float32), np.concatenate(bag['l']), np.concatenate(bag['n'])
            mesh = bpy.data.meshes.new(mat)
            mesh.vertices.add(len(v))
            mesh.vertices.foreach_set('co', v.ravel())
            mesh.loops.add(len(loops))
            mesh.loops.foreach_set('vertex_index', loops)
            mesh.polygons.add(len(sizes))
            mesh.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(sizes)[:-1]]).astype(np.int32))
            if smooth:
                mesh.polygons.foreach_set('use_smooth', np.ones(len(sizes), bool))
            mesh.update(calc_edges=True)
            mesh.attributes.new('spot', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.concatenate(bag['s']).astype(np.float32).ravel())
            mesh.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', np.concatenate(bag['t']).astype(np.float32))
            mesh.materials.append(skins[mat])
            if smooth:
                mesh.set_sharp_from_angle(angle=math.radians(50))
            for shift in shifts:
                ob = bpy.data.objects.new(mat, mesh)
                ob.location, ob['skin'] = shift, mat
                bpy.context.scene.collection.objects.link(ob)
                made.append(ob)
        self.kept = {}
        return made
