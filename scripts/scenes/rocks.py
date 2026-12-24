"""岩の形：いくつもの平らな割れ面で切り出した塊に、欠け・筋・細かな凹凸を足す"""
import math

import bmesh
import bpy
import numpy as np

from craft import Skin


GRID = np.random.default_rng(7).uniform(-1, 1, (64, 64, 64))


def fbm(points, scale, octaves=5, seed=0.0, gain=0.5):
    """場所ごとの、なめらかなむら（-1〜1 くらい）。点が何十万あっても、まとめて計算する"""
    at = np.asarray(points, float) * scale + np.array([13.7, 7.1, 3.3]) * seed + 1000
    total, much, size = np.zeros(len(at)), 1.0, 0.0
    for _ in range(octaves):
        low = np.floor(at).astype(int)
        t = at - low
        t = t * t * t * (t * (t * 6 - 15) + 10)
        for x in (0, 1):
            for y in (0, 1):
                for z in (0, 1):
                    near = np.prod(np.where([x, y, z], t, 1 - t), 1)
                    total += much * near * GRID[(low[:, 0] + x) % 64, (low[:, 1] + y) % 64, (low[:, 2] + z) % 64]
        size += much
        at = at * 2.03 + 5.3
        much *= gain
    return total / size * 1.5


def ball(fine):
    made = bmesh.new()
    bmesh.ops.create_icosphere(made, subdivisions=fine, radius=1)
    shape = bpy.data.meshes.new('rock')
    made.to_mesh(shape)
    made.free()
    at = np.empty(len(shape.vertices) * 3)
    shape.vertices.foreach_get('co', at)
    return shape, at.reshape(-1, 3)


def rock(name, mat, size=(1, 1, 1), seed=1, fine=6, cuts=15, soft=0.05, rough=0.05, layers=0.0):
    """size は半径。cuts は割れ面の数、soft は角の丸さ、layers は、地層のような横筋の深さ"""
    rng = np.random.default_rng(seed)
    shape, way = ball(fine)
    # 割れ面の向きは、まわり全体に散らす（かたよると、レンズのようにとがる）
    k = np.arange(cuts) + 0.5
    lift, turn = 1 - 2 * k / cuts, k * 2.39996
    face = np.stack([np.cos(turn) * np.sqrt(1 - lift ** 2), np.sin(turn) * np.sqrt(1 - lift ** 2), lift], 1) + rng.normal(scale=0.26, size=(cuts, 3))
    face /= np.linalg.norm(face, axis=1)[:, None]
    far = rng.uniform(0.70, 0.98, cuts)
    reach = np.maximum(way @ face.T, 1e-3) / far
    # いちばん手前の割れ面までの距離。となりの面とは、少しだけ丸くつなぐ
    radius = 1 / (np.sum(reach ** (1 / soft), axis=1) ** soft)
    at = way * radius[:, None]
    at *= (1 + rough * 1.6 * fbm(at, 1.5, 3, seed) + rough * 0.75 * fbm(at, 4.5, 5, seed + 5))[:, None]
    # 欠け：ところどころ、浅くえぐれる
    dent = np.clip(fbm(at, 2.6, 2, seed + 9) - 0.42, 0, 1)
    at *= (1 - rough * 2.4 * dent)[:, None]
    if layers:
        tilt = at @ np.array([0.16, 0.10, 0.98])
        at *= (1 + layers * np.sin(tilt * 21 + fbm(at, 1.3, 3, seed + 3) * 5) * (0.4 + 0.6 * np.clip(fbm(at, 2.2, 2, seed + 2) + 0.3, 0, 1)))[:, None]
    at *= np.array(size)
    shape.vertices.foreach_set('co', at.astype(np.float32).ravel())
    shape.polygons.foreach_set('use_smooth', np.ones(len(shape.polygons), bool))
    shape.materials.append(mat)
    shape.attributes.new('spot', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', (at + seed * 3.7).astype(np.float32).ravel())
    shape.update()
    made = bpy.data.objects.new(name, shape)
    bpy.context.scene.collection.objects.link(made)
    return made


def coarse(obj, faces):
    """細かい形をもとに、サイトで描く粗い形を作る"""
    low = bpy.data.objects.new(obj.name + ' low', obj.data.copy())
    low.matrix_world = obj.matrix_world.copy()
    bpy.context.scene.collection.objects.link(low)
    less = low.modifiers.new('less', 'DECIMATE')
    less.ratio = min(1, faces / len(obj.data.polygons))
    bpy.context.view_layer.objects.active = low
    bpy.ops.object.select_all(action='DESELECT')
    low.select_set(True)
    bpy.ops.object.modifier_apply(modifier=less.name)
    return low


def stone_skin(name='stone', colour=(0.30, 0.27, 0.24), pale=(0.46, 0.42, 0.37), dark=(0.12, 0.105, 0.095), rust=(0.34, 0.20, 0.12), fine=1.0):
    """石。広い濃淡・さびた色の筋・角の白っぽいすり減り・くぼみの黒ずみ"""
    s = Skin(name, colour, 0.88)
    s.paint(pale, s.ramp(s.noise(1.6 * fine, 8), 0.45, 0.68)).paint(rust, s.math('MULTIPLY', s.ramp(s.noise((2.2 * fine, 2.2 * fine, 4.5 * fine), 6, 0.6), 0.56, 0.74), 0.5))
    s.paint(dark, s.math('MULTIPLY', s.ramp(s.noise(9 * fine, 8, 0.4), 0.52, 0.72), 0.55))
    s.paint((0.62, 0.58, 0.52), s.math('MULTIPLY', s.ramp(s.noise(38 * fine, 3), 0.60, 0.72), 0.35))
    point = s.add('ShaderNodeNewGeometry', out='Pointiness')
    s.paint((0.58, 0.54, 0.48), s.math('MULTIPLY', s.ramp(point, 0.505, 0.56), 0.6)).paint(dark, s.math('MULTIPLY', s.ramp(point, 0.497, 0.44), 0.8))
    s.raise_(s.noise(14 * fine, 9), 0.016 / fine).raise_(s.noise(60 * fine, 4), 0.003 / fine).raise_(s.ramp(s.noise((5 * fine, 5 * fine, 1.6 * fine), 4, 1.5), 0.44, 0.50), 0.006 / fine)
    return s.tint(0.12).done()
