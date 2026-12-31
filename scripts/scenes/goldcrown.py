"""
金色の大樹（goldtree.py）の、樹冠と葉。
樹冠は、平たい葉のかたまりを何段にも重ねた傘。あいだを空けて、枝と空を見せる。葉は、小枝 1 本ぶんを何種類か作っておき、枝の先へたくさん写す。
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

TAU = math.tau


def lobes(rng):
    """葉のかたまり（真ん中, 半径）。段ごとの大きなかたまりに、小さなかたまりが寄りそう"""
    out = []
    # 数・真ん中からの遠さ・高さ・大きさ
    for ring, (count, far, high, size) in enumerate(((1, 0, 98, 6.4), (5, 9.5, 94, 6.0), (9, 20, 88, 6.4), (12, 31, 80, 6.6), (15, 42, 70.5, 6.3), (17, 52, 60.5, 5.6), (13, 59, 52, 4.2), (7, 17, 76, 5.0), (9, 31, 65, 4.8))):
        for k in range(count):
            a = TAU * (k + 0.5 * (ring % 2) + rng.uniform(-0.3, 0.3)) / count
            r, s = far * rng.uniform(0.86, 1.14), size * rng.uniform(0.72, 1.22)
            at = np.array((r * math.cos(a), r * math.sin(a), high + rng.uniform(-3.2, 3.2)))
            out.append((at, np.array((s, s, s * 0.40))))
            for _ in range(int(rng.integers(3, 6))):
                b, t = rng.uniform(0, TAU), s * rng.uniform(0.30, 0.58)
                out.append((at + np.array((math.cos(b) * s * 0.92, math.sin(b) * s * 0.92, rng.uniform(-0.42, 0.16) * s)), np.array((t, t, t * 0.44))))
    return out


def targets(crown, rng):
    """枝を伸ばす的。かたまりの中に、まばらに置く"""
    out = []
    for centre, radii in crown:
        p = rng.normal(size=(max(10, int(2.3 * (radii[0] ** 2 * radii[2]) ** (2 / 3))), 3))
        p /= np.linalg.norm(p, axis=1, keepdims=True)
        p *= rng.uniform(0.1, 1.0, (len(p), 1)) ** 0.5
        p[:, 2] = np.where(p[:, 2] < 0, p[:, 2] * 0.45, p[:, 2])
        out.append(centre + p * radii)
    return np.concatenate(out)


def shining(name, bright):
    """葉の色は、写した 1 つごとの色と、葉ごとの明るさ（tone）の掛け算"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b, own, tone, both = n['Principled BSDF'], n.new('ShaderNodeObjectInfo'), n.new('ShaderNodeAttribute'), n.new('ShaderNodeMix')
    b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (0, 0, 0, 1), 1.0
    b.inputs['Specular IOR Level'].default_value = 0.0
    tone.attribute_name = 'tone'
    both.data_type, both.blend_type = 'RGBA', 'MULTIPLY'
    both.inputs['Factor'].default_value = 1.0
    link(own.outputs['Color'], both.inputs['A'])
    link(tone.outputs['Color'], both.inputs['B'])
    link(both.outputs['Result'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = bright
    return m


def sprig(number, rng, mat, build, scale):
    """小枝 1 本ぶんの葉。x の向きへ伸びて、先が垂れる"""
    leaves = 150
    t = rng.uniform(0.02, 1, leaves) ** 0.8
    stem = np.stack([2.3 * t, 0.24 * np.sin(t * 3 + number), 0.34 * np.sin(t * 2.4) - 0.62 * t ** 2.2], 1)
    out = rng.normal(size=(leaves, 3)) * np.array((0.55, 1.0, 0.62))
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    far = rng.uniform(0.05, 0.62, (leaves, 1)) * (1.15 - 0.6 * t[:, None])
    at = stem + out * far
    way = out + np.array((0.75, 0, -0.18)) + rng.normal(size=(leaves, 3)) * 0.25
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    side = np.cross(way, rng.normal(size=(leaves, 3)))
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    long_ = rng.uniform(0.12, 0.23, (leaves, 1))
    verts = np.stack([at, at + way * long_ * 0.45 + side * long_ * 0.27, at + way * long_, at + way * long_ * 0.45 - side * long_ * 0.27], 1).reshape(-1, 3)
    # 上を向いた葉と、先のほうの葉ほど、明るい
    light = np.clip(0.80 + 0.34 * out[:, 2] + 0.22 * (t - 0.5) + rng.normal(size=leaves) * 0.13, 0.30, 1.45)
    colour = np.stack([light, light ** 1.12, light ** 1.45], 1)
    made = build(f'sprig{number}', verts * scale, np.arange(leaves * 4).reshape(-1, 4), mat, colour)
    made.hide_render = True
    return made


STOPS = np.array([0, 0.26, 0.55, 0.80, 1.0])
RAMP = np.array([(0.150, 0.047, 0.005), (0.44, 0.165, 0.018), (0.92, 0.47, 0.075), (1.26, 0.82, 0.22), (1.55, 1.20, 0.48)])


def foliage(places, thick, crown, count, bright, at, scale, build, rng):
    """枝の細い所へ、小枝を写す。かたまりごとに、上を明るく、下を琥珀色に沈めて、厚みを出す"""
    mat = shining('goldleaf', bright)
    kinds = [sprig(k, rng, mat, build, scale) for k in range(8)]
    middles, sizes = np.array([one[0] for one in crown]), np.array([one[1] for one in crown])
    tips = np.nonzero((thick < 0.16) & (places[:, 2] > 47))[0]
    where = places[rng.choice(tips, count)] + rng.normal(size=(count, 3)) * np.array((0.85, 0.85, 0.42))
    gap = (where[:, None] - middles[None]) / sizes[None]
    own = np.argmin((gap ** 2).sum(-1), 1)
    local = np.clip(gap[np.arange(count), own], -1.6, 1.6)
    lit = 0.45 + 0.26 * np.clip(local[:, 2], -1, 1.2) + 0.13 * (where[:, 2] - 72) / 25
    # 幹の上の真ん中から、内側の光がさす
    lit += 0.30 * np.exp(-np.linalg.norm(where - np.array((0, 0, 62)), axis=1) / 22) - 0.10 * np.clip((np.hypot(where[:, 0], where[:, 1]) - 34) / 26, 0, 1) + rng.normal(size=count) * 0.075
    # 縁では、小枝が垂れて、金色のしずくのように連なる
    rim = np.nonzero((np.hypot(where[:, 0], where[:, 1]) > 26) & (local[:, 2] < 0.1))[0]
    hang = [where[i] + np.array((0.25 * math.sin(k), 0.25 * math.cos(k * 1.3), -0.95 * k)) for i in rng.choice(rim, min(len(rim), count // 90)) for k in range(1, int(rng.integers(3, 9)))]
    # かたまりの下と、内側の葉は間引く。枝が見えて、傘が何枚も重なって見える
    keep = rng.random(count) < 0.34 + 0.66 * np.clip(0.5 + 1.1 * local[:, 2] + 0.55 * (np.hypot(local[:, 0], local[:, 1]) - 0.55), 0, 1)
    where, local, lit = where[keep], local[keep], lit[keep]
    if hang:
        where = np.concatenate([where, hang])
        local = np.concatenate([local, np.tile((0.0, 0.0, -1.4), (len(hang), 1))])
        lit = np.concatenate([lit, np.full(len(hang), 0.66) + rng.normal(size=len(hang)) * 0.10])
    colour = np.stack([np.interp(np.clip(lit, 0, 1), STOPS, RAMP[:, k]) for k in range(3)], 1)
    # 外へ向けて伸ばし、先を少し下げる
    ahead = local * np.array((1, 1, 0.45)) + rng.normal(size=(len(where), 3)) * np.array((0.55, 0.55, 0.22)) - np.array((0, 0, 0.22))
    spin, big = rng.uniform(-0.5, 0.5, len(where)), rng.uniform(0.72, 1.25, len(where))
    root, base = bpy.context.scene.collection, Vector(at)
    for i in range(len(where)):
        one = bpy.data.objects.new('leaf', kinds[i % len(kinds)].data)
        turn = Vector(ahead[i]).to_track_quat('X', 'Z') @ Quaternion((1, 0, 0), float(spin[i]))
        one.matrix_world = Matrix.LocRotScale(base + Vector(where[i] * scale), turn, (float(big[i]),) * 3)
        one.color = (*colour[i], 1)
        one['part'] = 1
        root.objects.link(one)
    return len(where)
