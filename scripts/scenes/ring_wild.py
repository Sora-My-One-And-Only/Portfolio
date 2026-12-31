"""
ELDEN RING の世界の、自然の物：遠くの針葉樹と茂み、角の立った岩。
どちらも、何種類かの形を作っておき、向きと大きさを変えて、たくさん写す。
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

from goldtree import quick_mesh
from hextech import LEAFY, SOLID

TAU = math.tau


def place(kinds, spots, turns, sizes, colours=None):
    """kinds の形を、順に写す。spots は場所、turns は向き、sizes は大きさ（1 つずつ、または xyz）"""
    root = bpy.context.scene.collection
    for i, (at, turn, size) in enumerate(zip(spots, turns, sizes)):
        kind = kinds[i % len(kinds)]
        one = bpy.data.objects.new(kind.name, kind.data)
        one.matrix_world = Matrix.LocRotScale(Vector(at), turn, Vector(size if np.ndim(size) else (size,) * 3))
        one['part'] = kind['part']
        if colours is not None:
            one.color = (*colours[i], 1)
        root.objects.link(one)


def needles(name):
    """葉の色は、写した 1 本ごとの色と、葉ごとの明るさ（tone）の掛け算"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b, own, tone, both = n['Principled BSDF'], n.new('ShaderNodeObjectInfo'), n.new('ShaderNodeAttribute'), n.new('ShaderNodeMix')
    b.inputs['Roughness'].default_value = 1.0
    tone.attribute_name = 'tone'
    both.data_type, both.blend_type = 'RGBA', 'MULTIPLY'
    both.inputs['Factor'].default_value = 1.0
    link(own.outputs['Color'], both.inputs['A'])
    link(tone.outputs['Color'], both.inputs['B'])
    link(both.outputs['Result'], b.inputs['Base Color'])
    return m


def pine(number, rng, mat):
    """針葉樹 1 本（高さ 1）。輪に生えた枝が、先へ行くほど垂れる。段ごとに抜けや長短があり、きれいな円すいにならない"""
    verts, faces, tones = [], [], []

    def leaf(points, tone):
        base = len(verts)
        verts.extend(points)
        faces.extend([(base + i * 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2) for i in range(len(points) // 2 - 1)])
        tones.extend([tone * (0.62 + 0.38 * i) for i in range(len(points) // 2 - 1)])

    lean, bald = rng.normal(size=2) * 0.018, rng.uniform(0.08, 0.20)
    stem = lambda h: np.array((lean[0] * h * h * 3, lean[1] * h * h * 3, h))
    for k in range(3):
        a = TAU * k / 3
        side = np.array((math.cos(a), math.sin(a), 0)) * 0.011
        leaf([stem(h) + side * w * (1 - h) for h in (0, 0.4, 0.98) for w in (-1, 1)], 0.35)
    h, spin = bald, rng.uniform(0, TAU)
    while h < 0.985:
        reach = 0.215 * (1 - h) ** 0.82 * (0.55 + 0.45 * min(1, (h - bald) / 0.16)) + 0.012
        for k in range(int(rng.integers(5, 9))):
            if rng.random() < 0.13:
                continue
            a = spin + TAU * (k + rng.uniform(-0.3, 0.3)) / 6.5
            out, long_ = np.array((math.cos(a), math.sin(a), 0)), reach * rng.uniform(0.60, 1.25)
            across, wide, rise = np.array((-out[1], out[0], 0)), long_ * rng.uniform(0.20, 0.32), rng.uniform(-0.05, 0.22)
            rows = []
            for u, w in ((0.05, 0.35), (0.45, 1.0), (0.80, 0.72), (1.0, 0.06)):
                p = stem(h) + out * long_ * u + np.array((0, 0, long_ * (rise * u - 0.62 * u * u)))
                rows += [p - across * wide * w - np.array((0, 0, wide * w * 0.35)), p + across * wide * w - np.array((0, 0, wide * w * 0.35))]
            leaf(rows, rng.uniform(0.70, 1.25))
        h += rng.uniform(0.022, 0.040) * (1.25 - 0.6 * h)
        spin += 2.4
    leaf([stem(0.96) + np.array((w * 0.008, 0, 0)) for w in (-1, 1)] + [stem(1.03) + np.array((w * 0.001, 0, 0)) for w in (-1, 1)], 1.0)
    tones = np.array(tones)[:, None] * np.ones((1, 3))
    made = quick_mesh(f'pine{number}', np.array(verts), np.array(faces), mat, tones, LEAFY)
    made.hide_render = True
    return made


def pines(high, spots, sizes, tones, seed=17):
    """遠くの森。sizes は高さ（m）、tones は葉の色の列"""
    rng = np.random.default_rng(seed)
    mat = needles('needles')
    kinds = [pine(k, rng, mat) for k in range(7)]
    n = len(spots)
    z = high(spots[:, 0], spots[:, 1])
    colours = np.array(tones)[rng.integers(0, len(tones), n)] * rng.uniform(0.65, 1.30, n)[:, None]
    turns = [Quaternion((0, 0, 1), float(a)) for a in rng.uniform(0, TAU, n)]
    wide = rng.uniform(0.80, 1.35, n)
    place(kinds, np.stack([spots[:, 0], spots[:, 1], z - 0.2], 1), turns, np.stack([sizes * wide, sizes * wide, sizes], 1), colours)


def shrub(number, rng, mat):
    """茂み 1 つ（半径およそ 1）。いくつかの丸みに、葉のかたまりを散らす"""
    centres = np.stack([rng.uniform(-0.7, 0.7, 5), rng.uniform(-0.7, 0.7, 5), rng.uniform(0.15, 0.6, 5)], 1)
    out = rng.normal(size=(230, 3))
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    out[:, 2] = np.abs(out[:, 2]) * 0.9
    at = centres[rng.integers(0, 5, 230)] + out * rng.uniform(0.30, 0.52, (230, 1))
    side = np.cross(out, rng.normal(size=(230, 3)))
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    up = np.cross(side, out)
    w = rng.uniform(0.07, 0.15, (230, 1))
    verts = np.stack([at - side * w, at + up * w * 1.2, at + side * w, at - up * w * 1.2], 1).reshape(-1, 3)
    tone = np.clip(0.45 + 0.75 * at[:, 2] + rng.normal(size=230) * 0.14, 0.25, 1.4)
    made = quick_mesh(f'shrub{number}', verts, np.arange(920).reshape(-1, 4), mat, tone[:, None] * np.ones((1, 3)), LEAFY)
    made.hide_render = True
    return made


def shrubs(high, spots, sizes, tones, seed=23):
    """野原に散らばる茂み。sizes は、およその半径（m）"""
    rng = np.random.default_rng(seed)
    mat = needles('shrubs')
    kinds = [shrub(k, rng, mat) for k in range(6)]
    n = len(spots)
    colours = np.array(tones)[rng.integers(0, len(tones), n)] * rng.uniform(0.8, 1.7, n)[:, None]
    turns = [Quaternion((0, 0, 1), float(a)) for a in rng.uniform(0, TAU, n)]
    wide = rng.uniform(0.8, 1.5, n)
    place(kinds, np.stack([spots[:, 0], spots[:, 1], high(spots[:, 0], spots[:, 1]) - 0.1], 1), turns, np.stack([sizes * wide, sizes * wide, sizes * 0.85], 1), colours)


# ---- 岩 ----
def ball(cells):
    """面を格子に割った、立方体から作る球：点の向きと、面"""
    t = np.tan(np.linspace(-1, 1, cells + 1) * math.pi / 4)
    u, v = np.meshgrid(t, t, indexing='ij')
    one = np.ones_like(u)
    sides = [(one, u, v), (-one, v, u), (v, one, u), (u, -one, v), (u, v, one), (v, u, -one)]
    points = np.concatenate([np.stack(s, -1).reshape(-1, 3) for s in sides])
    i = np.arange(cells)[:, None] * (cells + 1) + np.arange(cells)
    cell = np.stack([i, i + cells + 1, i + cells + 2, i + 1], -1).reshape(-1, 4)
    faces = np.concatenate([cell + k * (cells + 1) ** 2 for k in range(6)])
    # 合わせ目の点を 1 つにして、縫い目の線が出ないようにする
    points /= np.linalg.norm(points, axis=1, keepdims=True)
    _, first, where = np.unique(np.round(points, 5), axis=0, return_index=True, return_inverse=True)
    return points[first], where.ravel()[faces]


class Lumps:
    """立体のむら（-1〜1）"""

    def __init__(self, seed):
        self.grid = np.random.default_rng(seed).random((32, 32, 32)) * 2 - 1

    def __call__(self, p):
        i = np.floor(p).astype(int)
        f = p - i
        f = f * f * (3 - 2 * f)
        total = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    w = (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
                    total = total + w * self.grid[(i[:, 0] + a) % 32, (i[:, 1] + b) % 32, (i[:, 2] + c) % 32]
        return total


def rock(number, rng, mat, cells=64):
    """割れた岩（半径およそ 1）。いくつもの平らな割れ面で切り、角を欠けさせ、層の筋と割れ目を入れる"""
    points, faces = ball(cells)
    normals = rng.normal(size=(15, 3)) * np.array((1, 1, 0.8))
    normals /= np.linalg.norm(normals, axis=1, keepdims=True)
    # 小さな欠けの面を足す
    chips = rng.normal(size=(26, 3))
    chips /= np.linalg.norm(chips, axis=1, keepdims=True)
    normals, away = np.concatenate([normals, chips]), np.concatenate([rng.uniform(0.62, 0.92, 15), rng.uniform(0.90, 1.02, 26)])
    facing = points @ normals.T
    far = np.where(facing > 0.05, away / np.maximum(facing, 0.05), 9.0)
    size = np.minimum(far.min(1), 1.35)
    p = points * size[:, None]
    noise = Lumps(number * 7 + 3)
    tilt = rng.normal(size=3) * 0.25 + np.array((0, 0, 1.0))
    layer = p @ tilt * 5.5 + 1.1 * noise(p * 1.7)
    strata = np.abs(layer % 1 - 0.5) * 2
    crack = np.abs(noise(p * 2.1 + 9.0))
    push = 0.035 * noise(p * 3.2) + 0.020 * noise(p * 7.5 + 4) + 0.010 * noise(p * 17 + 2) - 0.030 * np.clip(1 - strata / 0.22, 0, 1) - 0.075 * np.clip(1 - crack / 0.055, 0, 1)
    made = quick_mesh(f'rock{number}', p + points * push[:, None], faces, mat, None, SOLID)
    made.hide_render = True
    return made


def rocks(high, spots, sizes, mat, sunk=0.34, seed=29):
    """散らした岩。spots は x・y、sizes はおよその半径（m）"""
    rng = np.random.default_rng(seed)
    kinds = [rock(k, rng, mat) for k in range(9)]
    n = len(spots)
    stretch = np.stack([rng.uniform(0.85, 1.45, n), rng.uniform(0.75, 1.10, n), rng.uniform(0.60, 0.95, n)], 1) * np.asarray(sizes)[:, None]
    z = high(spots[:, 0], spots[:, 1]) + stretch[:, 2] * (0.85 - 2 * sunk)
    turns = [Quaternion((0, 0, 1), float(a)) @ Quaternion((1, 0, 0), float(b)) for a, b in zip(rng.uniform(0, TAU, n), rng.normal(size=n) * 0.22)]
    place(kinds, np.stack([spots[:, 0], spots[:, 1], z], 1), turns, stretch)


def apart(spots, near, rng):
    """互いに near（m）より近づかないように、点を間引く"""
    kept, taken = [], {}
    for k in rng.permutation(len(spots)):
        x, y = spots[k]
        i, j = int(x // near), int(y // near)
        if all(math.hypot(x - a, y - b) >= near for u in (-1, 0, 1) for v in (-1, 0, 1) for a, b in taken.get((i + u, j + v), ())):
            taken.setdefault((i, j), []).append((x, y))
            kept.append(k)
    return spots[kept]


def crags(high, brink, mat, rise=(1.02, 1.42), seed=41):
    """崖の面に並ぶ、縦に割れた大きな岩と、足もとに落ちた岩。なめらかな斜面のままだと、布を掛けたように見える。
    brink は、崖のふちの x・y、rise は、崖の高さに対する岩の高さ"""
    rng = np.random.default_rng(seed)
    kinds = [rock(30 + k, rng, mat) for k in range(8)]
    x, y = apart(brink, 2.7, rng).T
    n = len(x)
    uphill = np.arctan2(high(x, y + 2.5) - high(x, y - 2.5), high(x + 2.5, y) - high(x - 2.5, y))
    ways = np.cos(uphill), np.sin(uphill)
    top, foot = (high(x + ways[0] * d, y + ways[1] * d) for d in (6.5, -6.5))
    half = np.maximum((top - foot) / 2, 0.6)
    stretch = np.stack([rng.uniform(1.9, 3.0, n), rng.uniform(2.3, 4.0, n), half * rng.uniform(*rise, n)], 1)
    turns = [Quaternion((0, 0, 1), float(a)) @ Quaternion((0, 1, 0), float(b)) for a, b in zip(uphill + rng.normal(size=n) * 0.22, rng.uniform(-0.02, 0.16, n))]
    place(kinds, np.stack([x, y, foot + half * rng.uniform(0.86, 1.0, n)], 1), turns, stretch)
    fallen = np.repeat(np.stack([x - ways[0] * 4.6, y - ways[1] * 4.6], 1), 3, 0) + rng.normal(size=(n * 3, 2)) * 1.9
    rocks(high, fallen, rng.uniform(0.5, 1.35, n * 3) ** 1.7, mat, 0.4, seed + 1)
