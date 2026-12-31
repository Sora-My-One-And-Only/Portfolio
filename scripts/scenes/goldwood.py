"""
金色の大樹（goldtree.py）の、幹・根・枝。
太さの違う何十本もの根が、遠くの地面からひと続きのまま集まり、ねじれながら絡みあって昇り、上でほどけて枝になる。
根と根のすき間からは、内側の光が漏れる。長さは、高さ 100 の木として書く。
"""
import math

import bpy
import numpy as np
from mathutils import kdtree

TAU = math.tau


def curve(points, n):
    """点の列を、なめらかにつなぐ（通る点ごとの間は、同じ数に分ける）"""
    p = np.asarray(points, float)
    p = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    t = np.linspace(0, len(p) - 3, n)
    i = np.minimum(t.astype(int), len(p) - 4)
    u = (t - i)[:, None]
    a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)


def pipe(path, radii, sides=14, flute=0.0, phase=0.0):
    """曲がりに沿った、ひと続きの管。flute は、樹皮のように縦へ走る溝の深さ。点・面・すじの高さ（0〜1）を返す"""
    way = np.gradient(path, axis=0)
    way /= np.linalg.norm(way, axis=1, keepdims=True) + 1e-9
    side, s = np.zeros_like(path), np.cross(way[0], (0.31, 0.17, 0.94))
    for i, w in enumerate(way):
        s = s - w * (s @ w)
        s /= np.linalg.norm(s) + 1e-9
        side[i] = s
    up, a = np.cross(way, side), np.arange(sides) * TAU / sides
    along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])[:, None]
    drift = along * 0.21 + phase + 0.9 * np.sin(along * 0.31 + phase)
    # 細い繊維の束に見えるよう、間隔の違うすじを重ねる（溝の数は、1 周で閉じる整数にする）
    line = 0.5 * np.abs(np.cos(4 * a + drift * 0.6)) ** 0.7 + 0.3 * np.abs(np.cos(7 * a - drift * 0.9 + 1.7 * np.sin(along * 0.17 + a))) ** 0.6 + 0.2 * np.abs(np.cos(3 * a + drift * 1.4))
    groove = 1 + flute * (0.40 * np.cos(3 * a + along * 0.13 + phase) + 0.9 * (line - 0.62))
    ring = side[:, None] * np.cos(a)[None, :, None] + up[:, None] * np.sin(a)[None, :, None]
    verts = (path[:, None] + ring * (radii[:, None] * groove)[..., None]).reshape(-1, 3)
    i, k = np.arange(len(path) - 1)[:, None] * sides, np.arange(sides)
    return verts, np.stack([i + k, i + (k + 1) % sides, i + sides + (k + 1) % sides, i + sides + k], -1).reshape(-1, 4), np.broadcast_to(line, ring.shape[:2]).ravel()


def tubes(a, b, ra, rb, sides):
    """枝の 1 節ずつの管を、まとめて作る。a から b へ"""
    way = b - a
    way = way / (np.linalg.norm(way, axis=1, keepdims=True) + 1e-9)
    side = np.cross(way, np.where(np.abs(way[:, 2:]) > 0.9, (1.0, 0, 0), (0, 0, 1.0)))
    side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-9
    up = np.cross(way, side)
    turn = np.arange(sides) * TAU / sides
    ring = side[:, None] * np.cos(turn)[None, :, None] + up[:, None] * np.sin(turn)[None, :, None]
    verts = np.concatenate([a[:, None] + ring * ra[:, None, None], b[:, None] + ring * rb[:, None, None]], 1).reshape(-1, 3)
    k = np.arange(sides)
    face = np.stack([k, (k + 1) % sides, sides + (k + 1) % sides, sides + k], -1)
    return verts, (np.arange(len(a))[:, None, None] * sides * 2 + face[None]).reshape(-1, 4)


def strands(rng):
    """根の先から枝の先まで、ひと続きの束。（道すじ, 太さ, 枝になる所の番号）の列"""
    out = []
    # 太い束・中くらいの束・表面を這うつる：本数・太さ・ねじれ・幹の表からの浮き・枝の広がり
    for count, thick, twist, lift, spread in ((13, (1.95, 2.85), (1.9, 2.5), 0.0, (20, 52)), (24, (0.72, 1.20), (1.0, 3.7), 1.5, (14, 50)), (46, (0.15, 0.34), (-2.4, 4.4), 2.5, (0, 0))):
        for k in range(count):
            a0, turn = TAU * (k + rng.uniform(-0.3, 0.3)) / count, rng.uniform(*twist)
            if lift and rng.random() < 0.3:
                turn = -turn * 0.7
            waist = 2.9 + lift + rng.uniform(-0.6, 0.6)
            root = rng.uniform(18, 42) if lift < 2 else rng.uniform(12, 30)
            reach = rng.uniform(*spread)
            top = 93 - 0.66 * reach + rng.uniform(-4, 4)
            # （真ん中からの遠さ, 高さ, 回りぐあい）
            marks = [(root, -2.2, -0.30), (root * 0.72 + 3, -0.5 + rng.uniform(-0.6, 0.8), -0.20), (root * 0.45 + 4, 0.9, -0.10), (10.5 + lift, 2.3, -0.02), (6.9 + lift, 8, 0.12), (waist + 1.2, 18, 0.34), (waist, 29, 0.60), (waist + 1.0, 40, 0.84)]
            if reach:
                marks += [(waist + 2.6 + reach * 0.16, 48.5 + rng.uniform(-3, 3), 0.98), (reach * 0.60 + 2.5, 57 + (top - 57) * 0.34, 1.05), (reach * 0.85, 57 + (top - 57) * 0.74, 1.08), (reach, top, 1.10)]
            else:
                marks += [(waist + 2.2, 47 + rng.uniform(-6, 4), 1.0)]
            bend = rng.uniform(-0.5, 0.5)
            spots = [(r * math.cos(a), r * math.sin(a), z) for r, z, u in marks for a in (a0 + turn * u + bend * max(0, u - 0.9) * 2.2 + 0.10 * math.sin(u * 11 + k) + 0.16 * math.sin(u * 9 + k * 2.1) * max(0, u - 0.86) * 4,)]
            n = 14 * len(spots)
            path, u = curve(spots, n), np.linspace(0, 1, n)
            wide = rng.uniform(*thick)
            body = np.interp(u, (0, 0.10, 0.22, 0.32, 0.50, 0.66, 0.80, 1.0), (0.05, 0.24, 0.62, 1.02, 0.94, 0.66, 0.34, 0.07)) if reach else np.interp(u, (0, 0.2, 0.8, 1.0), (0.2, 1.0, 0.8, 0.0))
            body = body * wide
            # 所々に、こぶ
            body = body * (1 + 0.10 * np.sin(u * 23 + k * 1.7) * np.sin(u * 9 + k)) + 0.015
            out.append((path, body, round(n * 0.64) if reach else None))
    return out


def forks(limbs, middles, rng):
    """太い枝から分かれて、葉のかたまりへ向かう枝。limbs は strands の列、middles は、かたまりの真ん中"""
    out, free = [], np.ones(len(middles), bool)
    for path, wide, limb in limbs:
        if not limb or wide.max() < 0.75:
            continue
        for t in rng.uniform(0.60, 0.90, 5 if wide.max() > 1.5 else 3):
            i = int(t * (len(path) - 1))
            here, ahead = path[i], path[i + 3 if i + 3 < len(path) else -1] - path[i]
            ahead = ahead / (np.linalg.norm(ahead) + 1e-9)
            away = middles - here
            far = np.linalg.norm(away, axis=1)
            # 進む向きに近く、ほどよく離れた、まだ枝の来ていないかたまりへ
            fit = (away @ ahead) / (far + 1e-9) - np.abs(far - 17) / 22 - 3.0 * ~free
            goal = int(np.argmax(fit))
            if fit[goal] < -0.4:
                continue
            free[goal] = False
            end, side = middles[goal], rng.normal(size=3) * far[goal] * 0.07
            n = max(14, int(far[goal] * 1.5))
            line = curve([here, here + ahead * far[goal] * 0.30 + side, here + (end - here) * 0.68 - side * 0.6 + np.array((0, 0, far[goal] * 0.05)), end], n)
            u = np.linspace(0, 1, n)
            # 根もとは、親の枝になじませる
            out.append((line, wide[i] * (0.30 + 0.34 * np.exp(-u * 9) + 0.22 * (1 - u)) * (1 - 0.72 * u) + 0.02, round(n * 0.3)))
    return out


def grow(starts, crown, step, reach, kill, rounds=170):
    """starts から、crown（的の点）へ向かって枝を伸ばす（space colonization）。点の列と、親の番号を返す"""
    places = [np.array(p, float) for p in starts]
    parent = [-1] * len(places)
    left = np.array(crown, float)
    for _ in range(rounds):
        if not len(left):
            break
        tree = kdtree.KDTree(len(places))
        for i, p in enumerate(places):
            tree.insert(p, i)
        tree.balance()
        found = [tree.find(p) for p in left]
        near, far = np.array([f[1] for f in found]), np.array([f[2] for f in found])
        pull = far < reach
        if not pull.any():
            break
        way = left[pull] - np.array(places)[near[pull]]
        way /= np.linalg.norm(way, axis=1, keepdims=True) + 1e-9
        total = {}
        for i, w in zip(near[pull], way):
            total[i] = total.get(i, 0) + w
        for i, w in total.items():
            size = np.linalg.norm(w)
            if size < 0.15:
                continue
            places.append(places[i] + w / size * step)
            parent.append(int(i))
        left = left[far > kill]
    return np.array(places), np.array(parent)


def relax(places, parent, turns=5):
    """枝の折れ曲がりを、なめらかにする"""
    kids = np.nonzero(parent >= 0)[0]
    many = np.bincount(parent[kids], minlength=len(places))[:, None]
    for _ in range(turns):
        after = np.zeros_like(places)
        np.add.at(after, parent[kids], places[kids])
        middle = np.where(many > 0, (after / np.maximum(many, 1) + places[np.maximum(parent, 0)]) / 2, places)
        places = np.where((parent >= 0)[:, None], places * 0.45 + middle * 0.55, places)
    return places


def thickness(places, parent, tip=0.055):
    """枝の太さ：先から根もとへ、太さを足し上げる。steps は、束から離れてからの節の数"""
    pipe_, child, steps = np.full(len(places), tip ** 2.3), np.zeros(len(places), int), np.zeros(len(places))
    for i in range(len(places) - 1, -1, -1):
        if parent[i] >= 0:
            pipe_[parent[i]] = (pipe_[parent[i]] if child[parent[i]] else 0) + pipe_[i]
            child[parent[i]] += 1
    for i in range(len(places)):
        if parent[i] >= 0:
            steps[i] = steps[parent[i]] + 1
    return np.minimum(pipe_ ** (1 / 2.3) * 1.05, 0.95), steps


def bark(scale, bright):
    """金色の樹皮。左上からの光で明暗を付け、根のすき間からは、内側の光を漏らす"""
    m = bpy.data.materials.new('goldwood')
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes['Principled BSDF']
    b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (0, 0, 0, 1), 1.0
    # 自分で光る木なので、まわりの明かりは映さない
    b.inputs['Specular IOR Level'].default_value = 0.0

    def add(kind, inputs=None, out=0, **settings):
        node = nodes.new(f'ShaderNode{kind}')
        for key, value in settings.items():
            setattr(node, key, value)
        for key, value in (inputs or {}).items():
            slot = next(one for one in node.inputs if one.name == key and one.enabled) if isinstance(key, str) else node.inputs[key]
            if isinstance(value, bpy.types.NodeSocket):
                links.new(value, slot)
            else:
                slot.default_value = value
        return node.outputs[out] if isinstance(out, int) else next(one for one in node.outputs if one.name == out and one.enabled)

    ramp = lambda value, low, high, a=0.0, c=1.0: add('MapRange', {0: value, 1: low, 2: high, 3: a, 4: c}, interpolation_type='SMOOTHSTEP')
    mix = lambda amount, a, c, kind='MIX': add('Mix', {'Factor': amount, 'A': a, 'B': c}, 'Result', data_type='RGBA', blend_type=kind)
    grain = add('TexNoise', {'Vector': add('Mapping', {'Vector': add('TexCoord', out='Object'), 'Scale': tuple(v / scale for v in (0.9, 0.9, 0.11))}), 'Scale': 1.0, 'Detail': 5.0})
    rough = add('Bump', {'Strength': 0.75, 'Distance': 0.55 * scale, 'Height': grain}, 'Normal')
    lit = ramp(add('VectorMath', {0: rough, 1: (-0.66, -0.52, 0.54)}, 'Value', operation='DOT_PRODUCT'), -0.55, 0.90)
    open_ = add('AmbientOcclusion', {'Distance': 3.0 * scale}, 'AO', samples=12)
    young, line = add('Attribute', out=2, attribute_name='young'), add('Attribute', out=2, attribute_name='line')
    # すじの高い所は、磨いた金のように明るく、溝は、琥珀色に沈む
    body = mix(lit, (0.050, 0.017, 0.0024, 1), (0.60, 0.295, 0.060, 1))
    body = mix(add('Math', {0: ramp(line, 0.58, 0.90), 1: ramp(lit, 0.30, 0.85)}, operation='MULTIPLY'), body, (1.45, 0.95, 0.34, 1))
    body = mix(young, body, (0.95, 0.56, 0.155, 1))
    body = mix(ramp(open_, 0.20, 0.92), (0.012, 0.0035, 0.0005, 1), body)
    # いちばん奥まったすき間だけを、光らせる
    seam = add('Math', {0: ramp(open_, 0.40, 0.08), 1: ramp(grain, 0.40, 0.62)}, operation='MULTIPLY')
    links.new(mix(seam, body, (3.2, 1.95, 0.62, 1)), b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.62 * bright
    return m
