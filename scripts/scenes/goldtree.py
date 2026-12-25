"""
金色に光る大樹（ELDEN RING の世界）。ほかの人の形は使わず、枝の伸び方から組む。
幹は、ねじれながら絡みあう何本もの束。枝は、樹冠に散らした的へ向かって少しずつ伸ばす（space colonization）。
葉は小さな面で、枝先のかたまりごとに、上を明るく、下を琥珀色にして、厚みを出す。
"""
import math

import bpy
import numpy as np
from mathutils import kdtree

GLOW = 1


def quick_mesh(name, verts, faces, mat, colour=None, part=GLOW, smooth=False):
    """点と面がとても多い形を、まとめて作る。faces は (n, 3) か (n, 4)。colour は面ごとの色"""
    data = bpy.data.meshes.new(name)
    n, sides = faces.shape
    data.vertices.add(len(verts))
    data.vertices.foreach_set('co', np.asarray(verts, np.float32).ravel())
    data.loops.add(n * sides)
    data.loops.foreach_set('vertex_index', faces.astype(np.int32).ravel())
    data.polygons.add(n)
    data.polygons.foreach_set('loop_start', np.arange(0, n * sides, sides, dtype=np.int32))
    if smooth:
        data.polygons.foreach_set('use_smooth', np.ones(n, bool))
    if colour is not None:
        layer = data.attributes.new('tone', 'FLOAT_COLOR', 'CORNER')
        layer.data.foreach_set('color', np.repeat(np.concatenate([colour, np.ones((n, 1))], 1), sides, 0).astype(np.float32).ravel())
    data.update(calc_edges=True)
    data.materials.append(mat)
    made = bpy.data.objects.new(name, data)
    made['part'] = part
    bpy.context.scene.collection.objects.link(made)
    return made


def tinted(name, rough=1.0, glow=0.0):
    """面ごとの色（tone）で塗る質感。glow は、その色のまま光る強さ"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b, tone = n['Principled BSDF'], n.new('ShaderNodeAttribute')
    tone.attribute_name = 'tone'
    b.inputs['Roughness'].default_value = rough
    if glow:
        b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        link(tone.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = glow
    else:
        link(tone.outputs['Color'], b.inputs['Base Color'])
    return m


def grow(starts, crown, step, reach, kill, rounds=170):
    """starts の先から、crown（的の点）へ向かって枝を伸ばす。点の列と、親の番号を返す"""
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


def tubes(a, b, ra, rb, sides):
    """太さの変わる管を、まとめて作る。a から b へ"""
    way = b - a
    way = way / (np.linalg.norm(way, axis=1, keepdims=True) + 1e-9)
    side = np.cross(way, np.where(np.abs(way[:, 2:]) > 0.9, (1.0, 0, 0), (0, 0, 1.0)))
    side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-9
    up = np.cross(way, side)
    turn = np.arange(sides) * math.tau / sides
    ring = side[:, None] * np.cos(turn)[None, :, None] + up[:, None] * np.sin(turn)[None, :, None]
    verts = np.concatenate([a[:, None] + ring * ra[:, None, None], b[:, None] + ring * rb[:, None, None]], 1).reshape(-1, 3)
    k = np.arange(sides)
    face = np.stack([k, (k + 1) % sides, sides + (k + 1) % sides, sides + k], -1)
    faces = (np.arange(len(a))[:, None, None] * sides * 2 + face[None]).reshape(-1, 4)
    return verts, faces


def golden_tree(at, tall, seed=5, leaves=560000, bright=1.0):
    """tall は、てっぺんまでの高さ。中では、高さ 100 の木として組む"""
    rng = np.random.default_rng(seed)
    scale = tall / 100.0
    # ---- 樹冠：傘の形に並べた、いくつもの葉のかたまり。あいだを空けて、枝と空を見せる ----
    lobes = []
    for ring, (count, out, high, wide, thin) in enumerate(((1, 0, 98, 10, 5.6), (6, 14, 92, 10, 5.4), (10, 28, 82, 10, 5.0), (14, 42, 69, 9.6, 4.4), (15, 54, 56, 8.4, 3.7), (8, 27, 66, 7.5, 3.4))):
        for k in range(count):
            a = math.tau * (k + 0.5 * (ring % 2) + rng.uniform(-0.22, 0.22)) / count
            r = out * rng.uniform(0.86, 1.13)
            grown = rng.uniform(0.82, 1.18)
            lobes.append(((r * math.cos(a), r * math.sin(a), high + rng.uniform(-3.4, 3.4)), (wide * grown, wide * grown, thin * grown)))
    crown = []
    for centre, radii in lobes:
        n = int(2.0 * (radii[0] * radii[1] * radii[2]) ** (2 / 3))
        p = rng.normal(size=(n, 3))
        p /= np.linalg.norm(p, axis=1, keepdims=True)
        p *= rng.uniform(0.15, 1.0, (n, 1)) ** 0.5
        p[:, 2] = np.where(p[:, 2] < 0, p[:, 2] * 0.5, p[:, 2])
        crown.append(np.array(centre) + p * np.array(radii))
    # 幹と傘のあいだにも、まばらに的を置く。枝分かれが、葉の下に見える
    a, r = rng.uniform(0, math.tau, 90), rng.uniform(9, 40, 90)
    crown.append(np.stack([r * np.cos(a), r * np.sin(a), 47 + rng.uniform(-3, 9, 90) + (40 - r) * 0.12], 1))
    crown = np.concatenate(crown)
    # ---- 幹：何本もの束が、ねじれながら昇り、上でほどけて枝になる ----
    strands, tops = [], []
    count = 19
    for k in range(count):
        a0 = math.tau * k / count + rng.uniform(-0.12, 0.12)
        path = []
        for u in np.linspace(0, 1, 26):
            z = (40 + 7 * (k % 3)) * u ** 1.05
            r = (6.0 if k % 3 else 3.2) + 10.0 * math.exp(-u * 8) - 1.6 * math.exp(-((u - 0.5) / 0.25) ** 2) + 26 * max(0, u - 0.55) ** 1.7 * (1 + 0.5 * (k % 2))
            a = a0 + 2.7 * u + 0.22 * math.sin(u * 7 + k)
            path.append((r * math.cos(a), r * math.sin(a), z))
        strands.append((np.array(path), rng.uniform(1.15, 2.0)))
        tops.append(path[-1])
    places, parent = grow(tops, crown, 1.8, 34, 3.2)
    # 枝の太さ：先から根もとへ、太さを足し上げる
    pipe = np.full(len(places), 0.10 ** 2.25)
    child = np.zeros(len(places), int)
    for i in range(len(places) - 1, -1, -1):
        if parent[i] >= 0:
            pipe[parent[i]] = (pipe[parent[i]] if child[parent[i]] else 0) + pipe[i]
            child[parent[i]] += 1
    steps = np.zeros(len(places))
    for i in range(len(places)):
        if parent[i] >= 0:
            steps[i] = steps[parent[i]] + 1
    # 幹の束の先と、同じ太さから始める
    thick = np.minimum(np.maximum(pipe ** (1 / 2.25) * 1.1, 1.25 * np.exp(-steps / 9)), 1.35)
    # 枝を、少しうねらせる
    wave = np.stack([np.sin(places[:, 2] * 0.31 + places[:, 1] * 0.13), np.cos(places[:, 0] * 0.23 + places[:, 2] * 0.19), np.sin(places[:, 0] * 0.21 + places[:, 1] * 0.27)], 1)
    bent = places + wave * 0.7 * np.clip((places[:, 2:] - 46) / 12, 0, 1)
    kids = np.nonzero(parent >= 0)[0]
    verts, faces, tones = [], [], []

    pale, deep = np.array((1.0, 0.66, 0.23)), np.array((0.25, 0.095, 0.013))
    ends, starts_ = bent[kids], bent[parent[kids]]
    glow = np.clip(1.05 - thick[kids] / 2.6 + rng.uniform(-0.12, 0.12, len(kids)), 0.15, 1)[:, None]
    # 左上から差す光で、束の1本ずつに明暗を付ける
    toward = np.array((-0.62, -0.46, 0.63))

    def shade(v, f, low, high, power=1.3):
        q = v[f]
        n = np.cross(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1])
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        t = np.clip(0.42 + 0.60 * (n @ toward) + rng.uniform(-0.05, 0.05, len(f)), 0, 1)[:, None] ** power
        return low + (high - low) * t

    v, f = tubes(starts_, ends, np.minimum(thick[parent[kids]], thick[kids] * 1.25), thick[kids], 6)
    faces.append(f)
    verts.append(v)
    tones.append(shade(v, f, deep, pale) * np.repeat(0.55 + 0.6 * glow, 6, 0))
    for number, (path, wide) in enumerate(strands):
        u = np.linspace(0, 1, len(path))
        # 枝につながらなかった束は、先を細くして、幹へ沈める
        r = wide * (1 + 0.9 * np.exp(-u * 11)) * (1 - u) ** 0.5 * (1 - 0.2 * u) + (1.25 * u if child[number] else 0.02)
        v, f = tubes(path[:-1], path[1:], r[:-1], r[1:], 10)
        faces.append(f + sum(len(x) for x in verts))
        verts.append(v)
        # 上へ行くほど、葉の光を受けて明るい
        tones.append(shade(v, f, deep * 0.55, pale) * (0.62 + 0.55 * np.clip(v[f].mean(1)[:, 2:] / 45, 0, 1)))
    # 根：幹のまわりへ、うねりながら広がる
    for k in range(15):
        a, long_ = math.tau * (k + rng.uniform(-0.3, 0.3)) / 15, rng.uniform(17, 34)
        u = np.linspace(0, 1, 16)
        way = a + 0.5 * u * rng.uniform(-1, 1) + 0.12 * np.sin(u * 9 + k)
        path = np.stack([(9 + long_ * u) * np.cos(way), (9 + long_ * u) * np.sin(way), 9 * np.exp(-u * 5.5) - 1.6 * u], 1)
        r = 2.3 * (1 - u) ** 0.8 + 0.12
        v, f = tubes(path[:-1], path[1:], r[:-1], r[1:], 8)
        faces.append(f + sum(len(x) for x in verts))
        verts.append(v)
        tones.append(shade(v, f, deep * 0.4, pale * 0.62))
    wood = tinted('goldwood', 0.6, 0.50 * bright)
    quick_mesh('goldwood', np.concatenate(verts) * scale + np.array(at), np.concatenate(faces), wood, np.concatenate(tones))
    # ---- 葉 ----
    middles, sizes = np.array([l[0] for l in lobes]), np.array([l[1] for l in lobes])
    tips = np.nonzero((thick < 0.36) & (places[:, 2] > 46))[0]
    pick = rng.choice(tips, leaves)
    away = rng.normal(size=(leaves, 3)) * np.array((1.35, 1.35, 0.85))
    where = bent[pick] + away
    # かたまりごとに、上を明るく、下を琥珀色に沈める。まわりのかたまりより奥まった所も、暗くする
    gap = (where[:, None] - middles[None]) / sizes[None]
    own = np.argmin((gap ** 2).sum(-1), 1)
    local = gap[np.arange(leaves), own]
    lit = 0.44 + 0.40 * np.clip(local[:, 2], -1, 1.1) + 0.10 * (where[:, 2] - 72) / 25
    lit += 0.22 * np.exp(-np.linalg.norm(where - np.array((0, 0, 60)), axis=1) / 18) + rng.normal(size=leaves) * 0.085
    lit = np.clip(lit, 0, 1)
    stops = np.array([0, 0.28, 0.58, 0.82, 1.0])
    ramp = np.array([(0.115, 0.036, 0.004), (0.36, 0.135, 0.014), (0.86, 0.43, 0.065), (1.18, 0.76, 0.20), (1.42, 1.10, 0.44)])
    tone = np.stack([np.interp(lit, stops, ramp[:, k]) for k in range(3)], 1)
    u = rng.normal(size=(leaves, 3))
    u /= np.linalg.norm(u, axis=1, keepdims=True)
    v = np.cross(u, rng.normal(size=(leaves, 3)))
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    size = rng.uniform(0.18, 0.36, (leaves, 1))
    quad = np.stack([where - u * size * 1.4, where + v * size * 0.62, where + u * size * 1.4, where - v * size * 0.62], 1).reshape(-1, 3)
    quick_mesh('goldleaf', quad * scale + np.array(at), np.arange(leaves * 4).reshape(-1, 4), tinted('goldleaf', 1.0, bright), tone)
    print('TREE', len(places), 'nodes', len(tips), 'tips')
