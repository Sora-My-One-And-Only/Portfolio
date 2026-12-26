"""
毛並みと、ぬいぐるみの細かな部品：ほんとうの毛を 1 本ずつ生やす（fur）・丸い形・ひも・向きを変えてまとめて動かす。
"""
import math
import os
from contextlib import contextmanager

import bpy
import numpy as np
from mathutils import Vector

import kit
from cloth import union
from hextech import SOLID, tag

SIDES = (-1, 1)
QUICK = bool(os.environ.get('QUICK'))


def smooth(one, mat, part=SOLID):
    """1 色のなめらかな形にする"""
    one.data.materials.clear()
    one.data.materials.append(mat)
    one.data.polygons.foreach_set('material_index', np.zeros(len(one.data.polygons), np.int32))
    one.data.polygons.foreach_set('use_smooth', np.ones(len(one.data.polygons), bool))
    return tag(one, part)


def ball(name, at, r, mat, flat=(1, 1, 1), turn=(0, 0, 0), part=SOLID):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r, location=at, scale=flat, rotation=turn)
    one = bpy.context.object
    one.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return smooth(one, mat, part)


def lump(name, parts, mat, voxel=0.012, soft=2, part=SOLID):
    """いくつもの丸い形を、なめらかな 1 つの塊にする"""
    made = smooth(union(parts, voxel, soft), mat, part)
    made.name = name
    return made


def bar(name, line, thick, mat, sides=8, part=SOLID):
    """太さの変わる、ひもや棒"""
    thick = thick if hasattr(thick, '__len__') else [thick] * len(line)
    return tag(kit.tube(name, list(zip(line, thick)), mat, sides), part)


def loop(name, line, thick, mat, sides=8, part=SOLID):
    """閉じた輪のひも"""
    return bar(name, [*line, line[0], line[1]], [*thick, thick[0], thick[1]] if hasattr(thick, '__len__') else thick, mat, sides, part)


@contextmanager
def moved(turn):
    """この間に作った物を、まとめて turn（4×4 の行列）で動かす"""
    before = set(bpy.data.objects)
    yield
    bpy.context.view_layer.update()
    for one in bpy.data.objects:
        if one not in before:
            one.matrix_world = turn @ one.matrix_world


def coat(name, root, tip, blush=(0.98, 0.42, 0.43), length=0.55, through=0.0):
    """毛の質感。根もとは root、毛先は tip。毛ごとの tint（0〜1）の所は、blush の色に寄る。through は、うしろの光を通す割合（綿毛）"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    strand, tint, tone, mix = (n.new(f'ShaderNode{k}') for k in ('HairInfo', 'Attribute', 'ValToRGB', 'Mix'))
    marks = tone.color_ramp.elements
    marks[0].color, marks[1].color, marks[1].position = (*root, 1), (*tip, 1), length
    tint.attribute_name = 'tint'
    mix.data_type = 'RGBA'
    mix.inputs['B'].default_value = (*blush, 1)
    link(strand.outputs['Intercept'], tone.inputs[0])
    link(tone.outputs[0], mix.inputs['A'])
    link(tint.outputs['Fac'], mix.inputs['Factor'])
    link(mix.outputs['Result'], n['Principled BSDF'].inputs['Base Color'])
    n['Principled BSDF'].inputs['Roughness'].default_value = 1.0
    n['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.12
    if through:
        glow, both = n.new('ShaderNodeBsdfTranslucent'), n.new('ShaderNodeMixShader')
        both.inputs[0].default_value = through
        link(mix.outputs['Result'], glow.inputs['Color'])
        link(n['Principled BSDF'].outputs[0], both.inputs[1])
        link(glow.outputs[0], both.inputs[2])
        link(both.outputs[0], n['Material Output'].inputs['Surface'])
    return m


def fur(name, skin, mat, count, long_, down=(0, 0, -1), keep=lambda p: 1.0, stand=0.75, tint=lambda p: 0.0, clumps=0.10, seed=1, thick=0.0018):
    """
    体の面に、毛を 1 本ずつ生やす。毛先は、近くの毛どうしで束になる。
    down は毛の寝る向き、keep は場所ごとの長さの割合、stand は立ち方、clumps は束の間隔（m）、thick は 1 本の太さ（m）
    """
    rng = np.random.default_rng(seed)
    count = count // 3 if QUICK else count
    polys = skin.data.polygons
    n = len(polys)
    middle, face, wide = np.empty(n * 3), np.empty(n * 3), np.empty(n)
    polys.foreach_get('center', middle)
    polys.foreach_get('normal', face)
    polys.foreach_get('area', wide)
    middle, face = middle.reshape(-1, 3), face.reshape(-1, 3)
    chosen = rng.choice(n, count, p=wide / wide.sum())
    up = face[chosen]
    root = middle[chosen] + rng.normal(0, 1, (count, 3)) * np.sqrt(wide[chosen])[:, None] * 0.55
    # 毛の向き：体の面に沿って寝かせ、すこし立てる
    way = np.array(down, float) + rng.normal(0, 0.16, (count, 3))
    way -= up * (way * up).sum(1, keepdims=True)
    way /= np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-6)
    size = np.array([keep(Vector(p)) for p in root]) * long_ * rng.uniform(0.80, 1.15, count)
    # 束の芯
    cores = root[rng.choice(count, min(count, max(8, int(wide.sum() / clumps ** 2 * 1.6))))]
    near = np.empty(count, int)
    for k in range(0, count, 4000):
        near[k:k + 4000] = ((root[k:k + 4000, None] - cores[None]) ** 2).sum(-1).argmin(1)
    gather = cores[near] - root
    gather -= up * (gather * up).sum(1, keepdims=True)
    points = []
    for u in (0.0, 0.3, 0.6, 0.85, 1.0):
        bend = up * (stand * (u - 0.42 * u * u)) + way * (0.25 * u + 0.75 * u * u)
        points.append(root + bend * size[:, None] + gather * (0.72 * u ** 1.6) * np.minimum(1, size / long_)[:, None])
    points = np.stack(points, 1)
    live = size > long_ * 0.05
    points, root = points[live], root[live]
    count = len(points)
    data = bpy.data.hair_curves.new(name)
    data.add_curves([5] * count)
    data.points.foreach_set('position', points.astype(np.float32).ravel())
    data.points.foreach_set('radius', np.tile(np.array([1.0, 0.95, 0.8, 0.55, 0.2]) * thick * (1.7 if QUICK else 1), count).astype(np.float32))
    data.attributes.new('tint', 'FLOAT', 'CURVE').data.foreach_set('value', np.array([tint(Vector(p)) for p in root], np.float32))
    data.materials.append(mat)
    made = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(made)
    return made


def on_ball(at, r):
    """だ円の球の面で、正面（-y）から見て (x, z) の所。返すのは、lift だけ浮かせた場所と、面の向き"""
    at = Vector(at)

    def on(x, z, lift=0.0):
        deep = math.sqrt(max(0.02, 1 - (x / r[0]) ** 2 - (z / r[2]) ** 2))
        way = Vector((x / r[0] ** 2, -deep / r[1], z / r[2] ** 2)).normalized()
        return at + Vector((x, -deep * r[1], z)) + way * lift, way

    return on
