"""
自分で作った形に、数で絵を描く道具。絵の 1 画素ずつについて、その場所と面の向きを調べておき（maps）、
毛並み・布目・汚れを、その場所から計算して塗る。できた絵は、1 つの質感にまとめる（dress）。
布や紙などの、くり返しの絵（GPT に描かせた PBR の 1 組）は、tile と wrap で、好きな向きに貼れる。
"""
from pathlib import Path

import bpy
import numpy as np

from craft import QUICK, pick, ready
from rocks import GRID

SPAN = 8.0  # 場所を 0〜1 に収めて焼くときの、幅（m）


def hue(code):
    return np.array([int(code[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def mix(a, b, k):
    """a から b へ、k（0〜1）の割合で混ぜる。a と b は、数か、色（終わりの軸が 3）"""
    k = np.asarray(k, np.float32)
    colour = any(np.ndim(one) and np.shape(one)[-1] == 3 for one in (a, b))
    return a + (b - a) * (k[..., None] if colour and k.ndim else k)


def noise(at, scale, octaves=4, seed=0.0, gain=0.5, lot=400000):
    """場所ごとの、なめらかなむら（-1〜1 くらい）。scale は細かさ（1 つか、向きごと）"""
    out = np.empty(len(at), np.float32)
    grid = GRID.astype(np.float32)
    for a in range(0, len(at), lot):
        p = (at[a:a + lot] * np.asarray(scale, np.float64) + np.array([13.7, 7.1, 3.3]) * seed + 1000).astype(np.float64)
        total, much, size = np.zeros(len(p), np.float32), 1.0, 0.0
        for _ in range(octaves):
            low = np.floor(p).astype(np.int64)
            t = (p - low).astype(np.float32)
            t = t * t * t * (t * (t * 6 - 15) + 10)
            low &= 63
            high = (low + 1) & 63
            x, y, z = t.T
            c = [grid[i, j, k] for i in (low[:, 0], high[:, 0]) for j in (low[:, 1], high[:, 1]) for k in (low[:, 2], high[:, 2])]
            near, far = [(c[o] * (1 - z) + c[o + 1] * z) * (1 - y) + (c[o + 2] * (1 - z) + c[o + 3] * z) * y for o in (0, 4)]
            total += much * (near * (1 - x) + far * x)
            size += much
            p, much = p * 2.03 + 5.3, much * gain
        out[a:a + lot] = total / size * 1.5
    return out


def away(at, line, lot=400000):
    """点の列をつないだ線までの、いちばん近い距離"""
    line = np.asarray(line, np.float32)
    out = np.full(len(at), 9.0, np.float32)
    for a, b in zip(line, line[1:]):
        way = b - a
        t = np.clip(((at - a) @ way) / (way @ way), 0, 1)
        out = np.minimum(out, np.linalg.norm(at - a - t[:, None] * way, axis=1))
    return out


def maps(low, high=None, size=2048, reach=0.012, far=0.09, bumps=True, tag=None, near=None):
    """
    low の絵の画素ごとの、場所（at）・面の向き（up）・ふさがれ具合（shade）と、細かい形 high から写した凹凸（way）を調べる。
    tag は、点に持たせた色の名前。部品の種類など、塗り分けに使う数を、そのまま写す
    near（m）を渡すと、すぐ近くだけを見た、すき間（near）と、出っぱった角（proud）も調べる
    """
    scene = bpy.context.scene
    ready()
    size = size // 2 if QUICK else size
    held = bpy.data.materials.new('held')
    held.use_nodes = True
    tree = held.node_tree
    low.data.materials.clear()
    low.data.materials.append(held)
    low.data.polygons.foreach_set('material_index', np.zeros(len(low.data.polygons), np.int32))
    end = next(one for one in tree.nodes if one.type == 'OUTPUT_MATERIAL')
    glow, place, scaled = (tree.nodes.new(f'ShaderNode{kind}') for kind in ('Emission', 'NewGeometry', 'VectorMath'))
    scaled.operation = 'MULTIPLY_ADD'
    tree.links.new(scaled.outputs[0], glow.inputs[0])
    seat = tree.nodes.new('ShaderNodeTexImage')
    world = scene.world or bpy.data.worlds.new('world')
    scene.world = world
    world.light_settings.distance = far
    scene.render.bake.margin, scene.render.bake.margin_type = size // 100, 'EXTEND'
    scene.render.bake.cage_extrusion, scene.render.bake.max_ray_distance = reach, reach * 2.5
    scene.cycles.use_denoising = False

    def shot(kind, samples, source=None, many=1.0, more=0.0, apart=False):
        image = bpy.data.images.new('shot', size, size, alpha=True, float_buffer=True)
        image.colorspace_settings.name = 'Non-Color'
        seat.image = image
        tree.nodes.active = seat
        if source:
            tree.links.new(place.outputs[source] if isinstance(source, str) else source, scaled.inputs[0])
            scaled.inputs[1].default_value, scaled.inputs[2].default_value = (many,) * 3, (more,) * 3
            tree.links.new(glow.outputs[0], end.inputs['Surface'])
        else:
            tree.links.new(tree.nodes['Principled BSDF'].outputs[0], end.inputs['Surface'])
        scene.cycles.samples = samples
        scene.render.bake.use_selected_to_active = apart
        if high:
            # ほとんど同じ場所にある細かい形は、写すとき以外は隠す（ふさがれて、真っ黒になる）
            high.hide_render = not apart
        pick(low, *([high] if apart else []))
        bpy.ops.object.bake(type=kind, use_clear=True)
        out = np.empty(size * size * 4, np.float32)
        image.pixels.foreach_get(out)
        bpy.data.images.remove(image)
        return out.reshape(size, size, 4)

    at = shot('EMIT', 1, 'Position', 1 / SPAN, 0.5)
    out = {'seen': at[..., 3] > 0.5, 'at': (at[..., :3] - 0.5) * SPAN, 'up': shot('EMIT', 1, 'Normal', 0.5, 0.5)[..., :3] * 2 - 1, 'shade': shot('AO', 12 if QUICK else 64)[..., 0], 'size': size}
    if tag:
        read = tree.nodes.new('ShaderNodeAttribute')
        read.attribute_name = tag
        out['tag'] = shot('EMIT', 1, read.outputs['Color'])[..., :3]
    for name, inside in (('near', False), ('proud', True)) if near else ():
        # 角は、面の内側へ光を飛ばして、すぐ外へ抜ける所
        look = tree.nodes.new('ShaderNodeAmbientOcclusion')
        look.inside, look.samples, look.inputs['Distance'].default_value = inside, 16, near
        seen = shot('EMIT', 4 if QUICK else 24, look.outputs['Color'])[..., 0]
        out[name] = np.clip((0.97 - seen) / 0.42, 0, 1) if inside else seen
    way = shot('NORMAL', 8, apart=True)[..., :3] if high and bumps else np.zeros((size, size, 3), np.float32)
    # 細かい形のない所は、まっすぐ上を向いている
    empty = np.abs(way).sum(-1) < 0.2
    way[empty] = (0.5, 0.5, 1.0)
    out['way'] = way * 2 - 1
    return out


def rise(m, height, strength=1.0, most=1.2):
    """描いた高さ（m）を、凹凸の絵に足す"""
    at, way = m['at'], m['way']
    slope = []
    for axis in (1, 0):
        wide = np.linalg.norm(np.gradient(at, axis=axis), axis=-1)
        # 絵のつなぎ目をまたいだ所は、傾きを出さない
        wide = np.where(wide > np.median(wide[m['seen']]) * 4, 9.0, wide)
        slope.append(np.clip(np.gradient(height, axis=axis) / np.maximum(wide, 1e-6), -most, most) * strength)
    out = np.stack([way[..., 0] - slope[0], way[..., 1] - slope[1], way[..., 2]], -1)
    return out / np.linalg.norm(out, axis=-1, keepdims=True)


def picture(name, pixels, colour=False):
    high, wide = pixels.shape[:2]
    image = bpy.data.images.new(name, wide, high, alpha=False)
    image.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'
    full = np.ones((high, wide, 4), np.float32)
    full[..., :pixels.shape[2]] = np.clip(pixels, 0, 1)
    image.pixels.foreach_set(full.ravel())
    image.pack()
    return image


def dress(name, colour, way, rough, metal=None, coarse=1, spare=None):
    """塗った絵を、1 つの質感にする。colour は、目で見たままの色（sRGB）。coarse は、荒さの絵を、何分の 1 に小さくするか。spare は、空いている赤に入れる数（毛の長さなど）"""
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    b = nodes['Principled BSDF']

    def seen(image):
        node = nodes.new('ShaderNodeTexImage')
        node.image = image
        return node.outputs[0]
    links.new(seen(picture(f'{name}-colour', colour, True)), b.inputs['Base Color'])
    both = np.stack([np.ones_like(rough) if spare is None else spare, rough, np.zeros_like(rough) if metal is None else metal], -1)
    if coarse > 1:
        n = both.shape[0] // coarse
        both = both.reshape(n, coarse, n, coarse, 3).mean((1, 3))
    split, turn = nodes.new('ShaderNodeSeparateColor'), nodes.new('ShaderNodeNormalMap')
    links.new(seen(picture(f'{name}-surface', both)), split.inputs[0])
    links.new(split.outputs[1], b.inputs['Roughness'])
    links.new(split.outputs[2], b.inputs['Metallic'])
    links.new(seen(picture(f'{name}-way', way * 0.5 + 0.5)), turn.inputs['Color'])
    links.new(turn.outputs[0], b.inputs['Normal'])
    return made


# ---- くり返しの絵を貼る ----

def tile(file, colour=True):
    """くり返しの絵を開く。色の絵は、見たままの色（sRGB）のまま"""
    image = bpy.data.images.load(str(Path(file)))
    image.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'
    out = np.empty(image.size[0] * image.size[1] * 4, np.float32)
    image.pixels.foreach_get(out)
    return out.reshape(image.size[1], image.size[0], 4)[..., :3]


def pick_at(art, u, v):
    """絵の中の場所（1 で 1 枚分。くり返す）の色を、なめらかに読む"""
    high, wide = art.shape[:2]
    x, y = u * wide - 0.5, v * high - 0.5
    a, b = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    s, t = (x - a).astype(np.float32)[:, None], (y - b).astype(np.float32)[:, None]
    a, b, c, d = a % wide, b % high, (a + 1) % wide, (b + 1) % high
    return (art[b, a] * (1 - s) + art[b, c] * s) * (1 - t) + (art[d, a] * (1 - s) + art[d, c] * s) * t


def wrap(art, at, up, wide):
    """くり返しの絵を、3 つの向きから投げかけて、面の向きで混ぜる。wide は、絵 1 枚の幅（m）"""
    k = np.abs(up) ** 6
    k /= k.sum(1, keepdims=True)
    p = at / wide
    return sum(pick_at(art, p[:, u], p[:, v]) * k[:, axis:axis + 1] for axis, (u, v) in enumerate(((1, 2), (0, 2), (0, 1))))
