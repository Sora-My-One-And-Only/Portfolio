"""
木と、壁をはう つたと、地面の落ち葉を、はじめから自分で作る。葉は、切り抜いた絵の板ではなく、1 枚ずつ本物の面。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_trees.py -- [bare | twisted | street | young | litter | vines | …]
できたら: node scripts/pack-models.mjs trees
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from heap import Heap, TAU  # noqa: E402
from kit import arguments, start  # noqa: E402

UP = np.array([0.0, 0.0, 1.0])


def unit(v):
    return v / max(1e-9, np.linalg.norm(v))


class Tree:
    """枝分かれ。枝は、分かれるたびに細く短くなり、光のほうへ起き上がる。levels は、段ごとの（枝の数, 開く角度, 長さの割合, くねり, 起き上がり, 節の数, 太さの角の数）"""

    def __init__(self, seed, tall, thick, levels, clear=0.28, lean=(0, 0)):
        self.rng = np.random.default_rng(seed)
        self.levels, self.clear = levels, clear
        self.paths, self.tips = [], []
        self.grow(np.array([0.0, 0.0, -0.15]), unit(np.array([*lean, 1.0])), tall, thick, 0, self.rng.uniform(0, TAU))

    def grow(self, at, way, long_, thick, level, spin):
        _, _, _, wild, lift, steps, sides = self.levels[level]
        points, radii, ways = [at], [thick], [way]
        for k in range(steps):
            way = unit(way + self.rng.normal(0, wild, 3) + UP * lift)
            at = at + way * long_ / steps
            t = (k + 1) / steps
            points.append(at)
            radii.append(max(0.0022, thick * (1 - 0.86 * t ** (1.15 if level else 0.95))))
            ways.append(way)
        if level == 0:
            # 根もとは、太く開く
            radii[0] *= 1.65
        self.paths.append((points, radii, sides, level))
        if level + 1 >= len(self.levels):
            self.tips.append((points, ways, level))
            return
        count, angle, ratio, *_ = self.levels[level + 1]
        begin = self.clear if level == 0 else 0.16
        number = max(1, round(count * self.rng.uniform(0.8, 1.2)))
        for i in range(number):
            t = begin + (1 - begin) * (i + self.rng.uniform(0.1, 0.9)) / number
            k = min(steps - 1, int(t * steps))
            f = t * steps - k
            here, base = points[k] * (1 - f) + points[k + 1] * f, unit(ways[k] * (1 - f) + ways[k + 1] * f)
            r = radii[k] * (1 - f) + radii[k + 1] * f
            spin += 2.4 + self.rng.normal(0, 0.35)
            side = unit(np.cross(base, UP if abs(base[2]) < 0.95 else np.array([1.0, 0, 0])))
            other = np.cross(base, side)
            out = side * math.cos(spin) + other * math.sin(spin)
            a = math.radians(angle * self.rng.uniform(0.75, 1.25) * (1.12 - 0.35 * t))
            self.grow(here, unit(base * math.cos(a) + out * math.sin(a)), long_ * ratio * self.rng.uniform(0.75, 1.2) * (1.15 - 0.62 * t), r * self.rng.uniform(0.50, 0.68), level + 1, spin)
        self.tips.append((points[-3:], ways[-3:], level))


def wood(h, tree, key='bark', keep=0.0):
    """枝を管にする"""
    for points, radii, sides, level in tree.paths:
        if radii[0] < keep:
            continue
        h.pipe(key, points, radii, sides, caps=False, wobble=0.07 if level < 2 else 0, tone=1 - 0.03 * level)


def foliage(name, spots, shapes, tones, colour, crown=None, soft=0.55):
    """
    葉をまとめた形。spots は（場所, 葉先の向き, 表の向き, 大きさ, 形の番号, 色むら）の列。shapes は（点（横, 先への長さ, 反り）, 面）の列。
    crown（真ん中, 半径）を渡すと、内側の葉を暗くし、面の向きを木の外側へ寄せて、こんもりと見せる
    """
    verts, faces, colours, ways, seats = [], [], [], [], []
    for at, tip, up, size, kind, tone in spots:
        shape, tris = shapes[kind]
        tip = unit(tip)
        side = unit(np.cross(tip, up))
        up = np.cross(side, tip)
        n = len(verts)
        shade = 1.0
        way = up
        if crown:
            middle, reach = crown
            far = (at - middle) / reach
            shade = 0.42 + 0.58 * min(1.0, np.linalg.norm(far)) ** 1.6
            way = unit(up * (1 - soft) + unit(far + (0, 0, 0.25)) * soft)
        for x, y, z in shape:
            verts.append(at + (side * x + tip * y + up * z) * size)
            colours.append((*np.clip(np.array(tones[tone]) * shade * 0.8, 0, 1), 1))
            ways.append(way)
            seats.append((x + 0.5, y))
        faces += [tuple(n + i for i in face) for face in tris]
    made = bpy.data.meshes.new(name)
    made.from_pydata([tuple(v) for v in verts], [], faces)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.use_backface_culling = False
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (*colour, 1), 0.9
    made.materials.append(m)
    made.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.array(colours, np.float32).ravel())
    made.color_attributes.active_color = made.color_attributes['Color']
    made.polygons.foreach_set('use_smooth', [True] * len(made.polygons))
    made.normals_split_custom_set_from_vertices([tuple(w) for w in ways])
    made.update()
    obj = bpy.data.objects.new(name, made)
    bpy.context.scene.collection.objects.link(obj)
    print(name, len(spots), 'leaves', len(made.polygons), 'faces')
    return obj


# 葉の形（横, 先への長さ, 反り）。まん中の筋で、浅く折れる
OVAL = ([(0, 0, 0), (0.27, 0.42, 0.07), (0, 0.46, -0.02), (-0.27, 0.42, 0.07), (0, 1, -0.10)], [(0, 1, 2), (0, 2, 3), (2, 1, 4), (3, 2, 4)])
SLIM = ([(0, 0, 0), (0.20, 0.45, 0.05), (0, 1, -0.08), (-0.20, 0.45, 0.05)], [(0, 1, 2), (0, 2, 3)])
# つたの葉。先が 5 つに分かれる
IVY = ([(0, 0.34, 0.03), (0, 0, 0), (0.17, -0.12, -0.03), (0.47, 0.04, -0.06), (0.27, 0.26, 0.02), (0.50, 0.54, -0.07), (0.22, 0.56, 0.0), (0, 1.0, -0.12), (-0.22, 0.56, 0.0), (-0.50, 0.54, -0.07), (-0.27, 0.26, 0.02), (-0.47, 0.04, -0.06), (-0.17, -0.12, -0.03)],
       [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5), (0, 5, 6), (0, 6, 7), (0, 7, 8), (0, 8, 9), (0, 9, 10), (0, 10, 11), (0, 11, 12), (0, 12, 1)])


def crowned(tree, seed, count, size, lowest=0.0, tones=5, shapes=2, hang=0.35):
    """枝先に葉を付ける。葉先は、外と下へ向く"""
    rng = np.random.default_rng(seed)
    spots = []
    weigh = np.array([sum(np.linalg.norm(b - a) for a, b in zip(points, points[1:])) for points, _, _ in tree.tips])
    share = rng.multinomial(count, weigh / weigh.sum())
    for (points, ways, _), many in zip(tree.tips, share):
        for _ in range(many):
            t = rng.random() ** 0.7 * (len(points) - 1)
            k = min(len(points) - 2, int(t))
            at = points[k] + (points[k + 1] - points[k]) * (t - k)
            if at[2] < lowest:
                continue
            tip = unit(ways[k] * 0.5 + rng.normal(0, 0.65, 3) - UP * hang)
            up = unit(UP * 0.9 + rng.normal(0, 0.5, 3))
            spots.append((at + rng.normal(0, 0.05, 3), tip, up, rng.uniform(*size), rng.integers(shapes), rng.integers(tones)))
    at = np.array([s[0] for s in spots])
    lo, hi = np.percentile(at, 2, 0), np.percentile(at, 98, 0)
    return spots, ((lo + hi) / 2 - (0, 0, (hi - lo)[2] * 0.10), (hi - lo) / 2)


BARK = dict(art='bark_brown_02', tile=0.9, rough=1.0, bump=1.5, vary=0.05)
# 葉の色むら。日なたの黄緑から、陰の深い緑まで
GREENS = [(1.0, 1.0, 0.85), (0.72, 0.86, 0.70), (1.25, 1.12, 0.75), (0.88, 0.92, 0.95), (0.60, 0.74, 0.62)]


def bare():
    """葉の落ちた、背の高い木"""
    h = Heap(2)
    h.skin('bark', tint=(0.46, 0.40, 0.36), **BARK)
    wood(h, Tree(21, 10.5, 0.27, [(1, 0, 1, 0.055, 0.03, 12, 11), (11, 52, 0.52, 0.13, 0.06, 7, 7), (6, 46, 0.52, 0.17, 0.05, 5, 5), (4, 44, 0.52, 0.20, 0.04, 4, 4), (3, 40, 0.55, 0.22, 0.02, 3, 3)], 0.24))
    h.send('bare', depth=0, views=((0, 4), (90, 4)))


def twisted():
    """ねじれて低く広がる枯れ木"""
    h = Heap(3)
    h.skin('bark', tint=(0.40, 0.35, 0.32), **BARK)
    wood(h, Tree(34, 6.4, 0.34, [(1, 0, 1, 0.16, 0.02, 10, 12), (8, 66, 0.86, 0.22, 0.07, 9, 8), (6, 52, 0.50, 0.24, 0.05, 6, 5), (4, 50, 0.50, 0.26, 0.03, 4, 4), (3, 46, 0.55, 0.26, 0.0, 3, 3)], 0.26, (0.16, 0.05)))
    h.send('twisted', depth=0, views=((0, 4), (90, 4)))


def leafed(name, tree, seed, count, size, tint, colour, views=((0, 6), (90, 6))):
    h = Heap(seed)
    h.skin('bark', tint=tint, **BARK)
    wood(h, tree, keep=0.0045)
    spots, crown = crowned(tree, seed, count, size)
    h.send(name, depth=0, views=views, also=[foliage('Leaf', spots, [OVAL, SLIM], GREENS, colour, crown)])


def street():
    """大通りの真ん中に育った、背の高い木"""
    leafed('street', Tree(57, 11.0, 0.24, [(1, 0, 1, 0.05, 0.03, 12, 10), (13, 58, 0.44, 0.11, 0.07, 7, 7), (7, 48, 0.52, 0.15, 0.05, 5, 5), (4, 44, 0.55, 0.18, 0.02, 4, 3)], 0.26), 5, 9500, (0.17, 0.30), (0.62, 0.55, 0.48), (0.115, 0.205, 0.040))


def young():
    """割れ目から生えた、若い木"""
    leafed('young', Tree(73, 5.2, 0.075, [(1, 0, 1, 0.07, 0.04, 10, 7), (13, 50, 0.42, 0.13, 0.08, 6, 5), (6, 46, 0.50, 0.18, 0.05, 4, 3)], 0.16), 9, 3600, (0.13, 0.22), (0.66, 0.58, 0.50), (0.135, 0.235, 0.050))


def litter():
    """地面に落ちた、乾いて反った葉。形違いを並べておき、サイトの側でばらまく"""
    maple = [(0, 0), (0.10, 0.10), (0.42, 0.02), (0.33, 0.20), (0.58, 0.34), (0.36, 0.42), (0.46, 0.72), (0.18, 0.62), (0, 1.0)]
    oak = [(0, 0), (0.10, 0.14), (0.20, 0.22), (0.12, 0.34), (0.27, 0.46), (0.16, 0.58), (0.24, 0.74), (0.12, 0.84), (0, 1.0)]
    beech = [(0, 0), (0.14, 0.10), (0.27, 0.30), (0.31, 0.48), (0.25, 0.68), (0.13, 0.86), (0, 1.0)]
    made = []
    for i, (half, curl, roll) in enumerate(((maple, 0.30, 0.10), (oak, 0.42, 0.22), (beech, 0.50, 0.34), (oak, -0.30, 0.18))):
        bend = lambda x, y: curl * (y - 0.45) ** 2 + roll * abs(x) ** 1.5 * 1.8 + 0.05 * math.sin(y * 9 + i)
        verts, faces = [], []
        for x, y in half:
            verts += [(x, y - 0.5, bend(x, y)), (0, y - 0.5, bend(0, y)), (-x, y - 0.5, bend(-x, y))]
        for k in range(len(half) - 1):
            a, b = k * 3, (k + 1) * 3
            faces += [(a, b, b + 1, a + 1), (a + 1, b + 1, b + 2, a + 2)]
        data = bpy.data.meshes.new(f'leaf{i}')
        data.from_pydata([(x * 0.10, y * 0.10, z * 0.10) for x, y, z in verts], [], faces)
        data.validate()
        mat = bpy.data.materials.get('Dead') or bpy.data.materials.new('Dead')
        mat.use_nodes, mat.use_backface_culling = True, False
        b = mat.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (0.30, 0.17, 0.075, 1), 0.85
        data.materials.append(mat)
        # 筋に沿って明るく、縁ほど暗く焦げる
        colours = []
        for x, y, _ in verts:
            edge = 1 - 0.45 * min(1, abs(x) * 2.4) - 0.15 * (y > 0.85)
            colours += [edge * 0.95, edge * 0.86, edge * 0.80, 1]
        data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.array(colours, np.float32))
        data.polygons.foreach_set('use_smooth', [True] * len(data.polygons))
        obj = bpy.data.objects.new(f'leaf{i}', data)
        obj.location.x = i * 0.2
        bpy.context.scene.collection.objects.link(obj)
        made.append(obj)
    from craft import ship
    ship('litter', made, ((10, 40), (60, 25)), colours=True)


class Creeper:
    """平らな壁（x が横、z が上、表は -y）を、下からはい上がる つた"""

    def __init__(self, seed, wide, tall, starts, step=0.13, leaf=(0.09, 0.19), dense=2.6, holes=(), drop=0.0):
        self.rng, self.step, self.leaf, self.dense = np.random.default_rng(seed), step, leaf, dense
        self.wide, self.tall, self.holes, self.drop = wide, tall, holes, drop
        self.stems, self.spots = [], []
        for x, z, a, much in starts:
            self.creep(x, z, a, much, 0)

    def creep(self, x, z, a, much, depth):
        rng, steps = self.rng, int(much / self.step)
        path = []
        for i in range(steps):
            t = i / max(1, steps)
            # 上へ伸びようとしながら、ふらつく。穴（窓）は、よける
            goal = math.pi / 2 if not self.drop else -math.pi / 2
            a += rng.normal(0, 0.30) + 0.10 * math.sin(goal - a)
            nx, nz = x + math.cos(a) * self.step, z + math.sin(a) * self.step
            if any(l < nx < r and d < nz < u for l, r, d, u in self.holes) and rng.random() < 0.85:
                a += rng.choice((-1, 1)) * 0.9
                nx, nz = x + math.cos(a) * self.step, z + math.sin(a) * self.step
            x, z = nx, nz
            if not -0.2 < x < self.wide + 0.2 or z > self.tall or z < -0.3:
                break
            off = 0.015 + 0.02 * rng.random() + self.drop * 0.12 * math.sin(i * 0.4 + depth)
            path.append(np.array([x, -off, z]))
            fade = math.sin(math.pi * min(1, (i + 2) / steps * 0.9 + 0.1)) ** 0.5
            for _ in range(rng.poisson(self.dense * fade)):
                at = np.array([x + rng.normal(0, 0.13), -off - rng.uniform(0.02, 0.13), z + rng.normal(0, 0.12)])
                tip = np.array([rng.normal(0, 0.55), -0.25 - rng.random() * 0.3, -1.0])
                up = unit(np.array([rng.normal(0, 0.35), -1.0, 0.45 + rng.normal(0, 0.25)]))
                self.spots.append((at, tip, up, rng.uniform(*self.leaf) * (1 - 0.35 * t), 0, rng.integers(5)))
            if depth < 3 and rng.random() < 0.085:
                self.creep(x, z, a + rng.choice((-1, 1)) * rng.uniform(0.5, 1.2), much * rng.uniform(0.3, 0.62) * (1 - 0.4 * t), depth + 1)
        if len(path) > 2:
            self.stems.append((path, depth))


def creeper(name, *rest, colour=(0.075, 0.155, 0.030), **options):
    h = Heap(4)
    h.skin('vine', tint=(0.42, 0.33, 0.25), **BARK)
    one = Creeper(*rest, **options)
    for path, depth in one.stems:
        n = len(path)
        h.pipe('vine', path, [(0.022 if depth == 0 else 0.011) * (1 - 0.75 * k / n) for k in range(n)], 5 if depth == 0 else 3, caps=False)
    h.send(name, depth=0, views=((0, 3), (55, 8)), also=[foliage('Ivy', one.spots, [IVY], GREENS, colour)])


def vines():
    """建物の壁を、3 階まで登った つた"""
    creeper('vines', 11, 7.0, 10.5, [(0.6, 0, 1.6, 11), (1.7, 0, 1.4, 9), (2.6, 0, 1.7, 12), (3.9, 0, 1.5, 7), (4.6, 0, 1.8, 10), (6.1, 0, 1.6, 6)], holes=[(1.2, 2.2, 3.6, 5.4), (4.4, 5.4, 3.6, 5.4), (1.2, 2.2, 6.9, 8.6)])


def trail():
    """ひさしや手すりから垂れ下がる つた"""
    creeper('trail', 17, 5.0, 3.6, [(x, 3.4 + 0.1 * math.sin(x * 5), -1.57, 0.9 + 1.6 * abs(math.sin(x * 1.7))) for x in np.arange(0.2, 5.0, 0.30)], leaf=(0.07, 0.14), dense=2.4, drop=1.0)


if __name__ == '__main__':
    makers = {one.__name__: one for one in (bare, twisted, street, young, litter, vines, trail)}
    for name in arguments() or makers:
        start()
        makers[name]()
