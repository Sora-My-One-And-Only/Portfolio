"""
金色の大樹（goldtree.py）の、幹・根・枝。
太さの違う何十本もの根が、遠くの地面からひと続きのまま集まり、ねじれながら絡みあって昇り、上でほどけて枝になる。
根と根のすき間と、樹皮の深い割れ目からは、内側の光が漏れる。長さは、高さ 100 の木として書く。
"""
import math

import bpy
import numpy as np
from mathutils import kdtree

from ring_skin import adder, mix, picture, ramp, sums

TAU = math.tau
# 樹皮の絵 1 枚の、横と縦。遠くから見ても、裂けた樹皮の 1 枚ずつが分かる大きさにする
PLATES = (17.0, 23.0)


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
    """曲がりに沿った、ひと続きの管。flute は、表のゆるい起伏の深さ。点・面・樹皮を貼る場所（横, 縦）を返す。貼り合わせの継ぎ目は、いつも幹の内側へ向ける"""
    way = np.gradient(path, axis=0)
    way /= np.linalg.norm(way, axis=1, keepdims=True) + 1e-9
    side, s = np.zeros_like(path), np.cross(way[0], (0.31, 0.17, 0.94))
    for i, w in enumerate(way):
        s = s - w * (s @ w)
        s /= np.linalg.norm(s) + 1e-9
        side[i] = s
    up, inner = np.cross(way, side), path * (-1, -1, 0)
    back = np.unwrap(np.arctan2((inner * up).sum(1), (inner * side).sum(1)))
    a = back[:, None] + np.arange(sides + 1) * TAU / sides
    along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])[:, None]
    groove = 1 + flute * (0.55 * np.cos(2 * a + along * 0.13 + phase) + 0.45 * np.cos(3 * a - along * 0.21 + phase * 2.3))
    ring = side[:, None] * np.cos(a)[..., None] + up[:, None] * np.sin(a)[..., None]
    verts = (path[:, None] + ring * (radii[:, None] * groove)[..., None]).reshape(-1, 3)
    i, k = np.arange(len(path) - 1)[:, None] * (sides + 1), np.arange(sides)
    skin = np.stack([np.broadcast_to(np.arange(sides + 1) / sides * TAU * np.percentile(radii, 70) + phase * 5.3, a.shape), np.broadcast_to(along + phase * 11.7, a.shape)], -1).reshape(-1, 2)
    return verts, np.stack([i + k, i + k + 1, i + sides + 2 + k, i + sides + 1 + k], -1).reshape(-1, 4), skin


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
            # 細いつるは、多いと、わらの束に見える。3 本に 1 本だけを、太めにして残す
            if reach or k % 3 == 0:
                out.append((path, body if reach else body * 1.7, round(n * 0.64) if reach else None))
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


def bark(scale, bright, at):
    """金色の樹皮。左上からの光で明暗を付ける。浅い割れ目は暗く沈み、深い割れ目と、根のすき間からは、内側の光が漏れる。at は、根もとの場所"""
    m = bpy.data.materials.new('goldwood')
    m.use_nodes = True
    b, add = m.node_tree.nodes['Principled BSDF'], adder(m)
    b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (0, 0, 0, 1), 1.0
    # 自分で光る木なので、まわりの明かりは映さない
    b.inputs['Specular IOR Level'].default_value = 0.0
    young, skin = add('Attribute', out=2, attribute_name='young'), add('Attribute', out=1, attribute_name='skin')
    # 若い枝には、割れ目がない
    old = ramp(add, young, 0.40, 0.18)
    high = picture(add, 'bark', 'disp', add('Mapping', {'Vector': skin, 'Scale': (1 / PLATES[0], 1 / PLATES[1], 1)}))
    wide = add('TexNoise', {'Vector': add('TexCoord', out='Object'), 'Scale': 0.16 / scale, 'Detail': 3.0})
    rough = add('Bump', {'Strength': sums(add, 'MULTIPLY', old, 0.9), 'Distance': 0.62 * scale, 'Height': high}, 'Normal')
    # 1 本ずつの根だけに明暗を付けると、幹ぜんたいが平らに見える。幹の丸みの向きも、混ぜる
    round_ = add('VectorMath', {0: add('VectorMath', {0: add('VectorMath', {0: add('TexCoord', out='Object'), 1: tuple(at)}, operation='SUBTRACT'), 1: (1, 1, 0)}, operation='MULTIPLY')}, operation='NORMALIZE')
    face = add('VectorMath', {0: rough, 1: add('VectorMath', {0: round_, 3: 0.75}, operation='SCALE')}, operation='ADD')
    lit = ramp(add, add('VectorMath', {0: face, 1: (-0.66, -0.52, 0.54)}, 'Value', operation='DOT_PRODUCT'), -0.75, 1.25)
    open_ = add('AmbientOcclusion', {'Distance': 3.0 * scale}, 'AO', samples=12)
    own = add('NewGeometry', out='Random Per Island')
    # 樹皮の面は、根ごとに、濃い金と、淡い金
    body = mix(add, lit, (0.070, 0.022, 0.0028), mix(add, own, (0.44, 0.185, 0.029), (0.66, 0.315, 0.058)))
    body = mix(add, sums(add, 'MULTIPLY', ramp(add, high, 0.62, 0.98), ramp(add, lit, 0.35, 0.90)), body, (1.10, 0.62, 0.165))
    body = mix(add, young, body, (0.95, 0.56, 0.155))
    split = sums(add, 'MULTIPLY', ramp(add, high, 0.50, 0.16), old)
    body = mix(add, split, body, (0.034, 0.0095, 0.0012))
    body = mix(add, ramp(add, open_, 0.20, 0.92), (0.012, 0.0035, 0.0005), body)
    # 光が漏れるのは、深い割れ目の、ところどころと、いちばん奥まったすき間だけ
    leak = sums(add, 'MULTIPLY', sums(add, 'MULTIPLY', ramp(add, high, 0.30, 0.06), old), ramp(add, wide, 0.40, 0.55))
    seam = sums(add, 'MAXIMUM', leak, sums(add, 'MULTIPLY', ramp(add, open_, 0.40, 0.08), ramp(add, wide, 0.40, 0.56)))
    m.node_tree.links.new(mix(add, seam, body, (3.1, 1.70, 0.40)), b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.62 * bright
    return m
