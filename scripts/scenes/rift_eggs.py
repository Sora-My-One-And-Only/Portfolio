"""
リーグ・オブ・レジェンドの世界の彩蛋の絵：手前の茂み・見えないきのこ・茂みに隠れた斥候の兔・まるまるとした雪うさぎ・「？」の合図。
どれも自作で、広場（rift_hall.py）と同じ塗り・同じ向きの光で撮るので、並べても浮かない。

使い方（Blender 5）: blender -b --factory-startup -P scripts/scenes/rift_eggs.py -- 書き出し先のフォルダ 名前 …
できたら: python scripts/pack-sprites.py（1 枚にまとめる）
"""
import math
import os
import random
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mathutils import Matrix, Vector

import ink
import kit
from cloth import capsule, points, thin, union
from hextech import GLOW, LEAFY, SOLID, crystal, finish, painted, tag
from kit import lamp, mesh

SIDES = (-1, 1)
QUICK = bool(os.environ.get('QUICK'))


def mats():
    return {
        'fur': painted('fur', (0.56, 0.62, 0.70), (0.86, 0.87, 0.88), (0.92, 0.91, 0.88), 1.0, edge=0.006, grime=0.20, vary=0.05, grain=(3, 3, 3), mottle=0.12),
        'blush': painted('blush', (0.30, 0.12, 0.22), (0.90, 0.44, 0.46), (1.0, 0.80, 0.74), 0.95, edge=0.012, grime=0.3, vary=0.08, mottle=0.1),
        'pink': painted('pink', (0.30, 0.09, 0.14), (0.82, 0.36, 0.38), (1.0, 0.72, 0.66), 0.7, edge=0.012, grime=0.3, vary=0.05, mottle=0.1),
        'pad': painted('pad', (0.05, 0.09, 0.18), (0.26, 0.36, 0.50), (0.60, 0.70, 0.78), 0.8, edge=0.015, grime=0.3, vary=0.05, mottle=0.1),
        'eye': painted('eye', (0.002, 0.003, 0.008), (0.010, 0.014, 0.030), (0.10, 0.15, 0.24), 0.22, edge=0.012, grime=0.1, vary=0.0, mottle=0.0),
        'thread': kit.light_material('thread', (1.0, 0.93, 0.78), 0.95),
        'mouth': painted('mouth', (0.05, 0.004, 0.012), (0.16, 0.012, 0.030), (0.34, 0.05, 0.07), 0.6, edge=0.01, grime=0.4, vary=0.0, mottle=0.0),
        'tooth': painted('tooth', (0.55, 0.50, 0.42), (0.98, 0.96, 0.90), (1, 1, 1), 0.3, edge=0.01, grime=0.1, vary=0.0, mottle=0.0),
        'gold': painted('gold', (0.120, 0.050, 0.012), (0.760, 0.420, 0.110), (1.00, 0.86, 0.52), 0.32, 0.85, edge=0.03, vary=0.15),
        'leaf': painted('leaf', (0.006, 0.045, 0.030), (0.060, 0.245, 0.070), (0.36, 0.62, 0.18), 0.85, edge=0.03, vary=0.30, grain=(2, 2, 2)),
        'blade': painted('blade', (0.008, 0.060, 0.030), (0.075, 0.300, 0.070), (0.42, 0.66, 0.20), 0.9, edge=0.02, vary=0.45),
    }


def smooth(one, mat):
    one.data.materials.clear()
    one.data.materials.append(mat)
    one.data.polygons.foreach_set('material_index', np.zeros(len(one.data.polygons), np.int32))
    one.data.polygons.foreach_set('use_smooth', np.ones(len(one.data.polygons), bool))
    return tag(one, SOLID)


def ball(name, at, r, mat, flat=(1, 1, 1), turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=r, location=at, scale=flat, rotation=turn)
    one = bpy.context.object
    one.name = name
    return smooth(one, mat)


def coat():
    """毛の質感。根もとは青い影、毛先は白。tint（0〜1）の所は、ほおの赤み"""
    m = bpy.data.materials.new('coat')
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    strand, tint, tone, blush, warm = (n.new(f'ShaderNode{k}') for k in ('HairInfo', 'Attribute', 'ValToRGB', 'Mix', 'HueSaturation'))
    marks = tone.color_ramp.elements
    marks[0].color, marks[1].color = (0.42, 0.51, 0.66, 1), (1.0, 0.985, 0.95, 1)
    marks[1].position = 0.55
    tint.attribute_name = 'tint'
    blush.data_type = 'RGBA'
    blush.inputs['B'].default_value = (0.98, 0.42, 0.43, 1)
    link(strand.outputs['Intercept'], tone.inputs[0])
    link(tone.outputs[0], blush.inputs['A'])
    link(tint.outputs['Fac'], blush.inputs['Factor'])
    link(blush.outputs['Result'], n['Principled BSDF'].inputs['Base Color'])
    n['Principled BSDF'].inputs['Roughness'].default_value = 1.0
    n['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.12
    return m


def fur(name, skin, count, long_, down=(0, 0, -1), keep=lambda p: 1.0, stand=0.75, blush=lambda p: 0.0, clumps=0.10, seed=1):
    """体の面に、ほんとうの毛を 1 本ずつ生やす。毛先は、近くの毛どうしで束になる。keep は長さの割合、clumps は束の間隔（m）"""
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
    # 毛の向き：体の面に沿って下へ寝かせ、すこし立てる
    way = np.array(down, float) + rng.normal(0, 0.16, (count, 3))
    way -= up * (way * up).sum(1, keepdims=True)
    way /= np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-6)
    size = np.array([keep(Vector(p)) for p in root]) * long_ * rng.uniform(0.80, 1.15, count)
    # 束の芯
    cores = root[rng.choice(count, max(8, int(wide.sum() / clumps ** 2 * 1.6)))]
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
    thick = 0.0030 if QUICK else 0.0018
    data.points.foreach_set('radius', np.tile(np.array([1.0, 0.95, 0.8, 0.55, 0.2]) * thick, count).astype(np.float32))
    data.attributes.new('tint', 'FLOAT', 'CURVE').data.foreach_set('value', np.array([blush(Vector(p)) for p in root], np.float32))
    data.materials.append(bpy.data.materials.get('coat') or coat())
    made = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(made)
    return made


def leaves(name, skin, mat, count, size, keep, seed=1):
    """面に、とがった葉を重ねて編む"""
    rng = np.random.default_rng(seed)
    polys = skin.data.polygons
    wide = np.array([p.area for p in polys])
    verts, faces = [], []
    for i in rng.choice(len(polys), count, p=wide / wide.sum()):
        p, up = polys[i].center + Vector(rng.normal(0, size * 0.12, 3)), polys[i].normal
        long_ = size * rng.uniform(0.75, 1.35) * keep(p)
        if long_ < size * 0.08:
            continue
        way = Vector((0, 0, -1)) + Vector(rng.normal(0, 0.34, 3))
        way = ((way - up * way.dot(up)).normalized() + up * 0.20 * rng.uniform(0.6, 1.3)).normalized()
        side = way.cross(up).normalized()
        out, w, k = side.cross(way).normalized(), long_ * rng.uniform(0.26, 0.38), len(verts)
        verts += [tuple(q) for q in (p - way * long_ * 0.35, p + side * w + way * long_ * 0.18, p - side * w + way * long_ * 0.18, p + out * w * 0.62 + way * long_ * 0.15, p + way * long_)]
        faces += [(k + 3, k + 2, k), (k + 1, k + 3, k), (k + 4, k + 3, k + 1), (k + 4, k + 2, k + 3)]
    return tag(mesh(name, verts, faces, [mat]), SOLID)


def bar(name, line, thick, mat, sides=8):
    thick = thick if hasattr(thick, '__len__') else [thick] * len(line)
    return tag(kit.tube(name, list(zip(line, thick)), mat, sides), SOLID)


def clear(d, big, kind):
    """目・鼻・口の上には、毛をかぶせない（0 が毛なし）"""
    if d.y > 0:
        return 1.0
    shut = kind in ('chew', 'laugh')
    spots = [(s * 0.128, 0.072 if shut else 0.055, 0.064, 0.032 if shut else 0.064) for s in SIDES] + [(0, -0.020, 0.036, 0.030)]
    spots.append((0, -0.128, 0.086, 0.080) if kind in ('open', 'laugh') else (0, -0.085, 0.044, 0.042))
    near = min(math.hypot((d.x - x * big) / (w * big), (d.z - z * big) / (h * big)) for x, z, w, h in spots)
    return min(1.0, max(0.0, (near - 0.90) / 0.42))


def face(m, at, r, kind, big=1.0):
    """丸い体の前に付ける顔。at は体の真ん中、r は（横, 奥, 縦）の半径"""
    at = Vector(at)

    def on(x, z, lift=0.0):
        """体の面の、正面から見て（x, z）の所"""
        deep = math.sqrt(max(0.02, 1 - (x / r[0]) ** 2 - (z / r[2]) ** 2))
        way = Vector((x / r[0] ** 2, -deep / r[1], z / r[2] ** 2)).normalized()
        return at + Vector((x, -deep * r[1], z)) + way * lift, way

    for s in SIDES:
        p, way = on(s * 0.128 * big, 0.055 * big, 0.030)
        turn = way.to_track_quat('Z', 'Y')
        if kind in ('chew', 'laugh'):
            # にっこり閉じた目
            bar('lid', [tuple(p + turn @ Vector((math.cos(a) * 0.052 * big, math.sin(a) * 0.052 * big - 0.02, 0.012))) for a in np.linspace(0.25, math.pi - 0.25, 9)], [0.004] + [0.0125 * big] * 7 + [0.004], m['eye'])
            continue
        wide = 0.060 * big if kind == 'full' else 0.053 * big
        bpy.ops.mesh.primitive_cylinder_add(vertices=30, radius=wide, depth=0.034, location=p, rotation=turn.to_euler())
        eye = tag(bpy.context.object, SOLID)
        eye.data.materials.append(m['eye'])
        kit.bevel(eye, 0.010, 3)
        for t in SIDES:
            q = wide * 0.50
            bar('cross', [tuple(p + turn @ Vector((q * t, -q, 0.020))), tuple(p + turn @ Vector((-q * t, q, 0.020)))], 0.0095 * big, m['thread'], 6)
    p, way = on(0, -0.020 * big, 0.030)
    ball('nose', p, 0.026 * big, m['pink'], (1.25, 0.8, 0.85))
    if kind in ('open', 'laugh'):
        p, way = on(0, -0.130 * big, 0.006)
        turn = way.to_track_quat('Y', 'Z').to_euler()
        ball('mouth', p, 0.078 * big, m['mouth'], (1.05, 0.35, 1.0 if kind == 'open' else 0.80), turn)
        p, way = on(0, -0.172 * big, 0.022)
        ball('tongue', p, 0.046 * big, m['pink'], (1.1, 0.45, 0.62), turn)
        top = -0.076 * big if kind == 'open' else -0.088 * big
    elif kind == 'full':
        p, way = on(0, -0.095 * big, 0.018)
        ball('mouth', p, 0.024 * big, m['mouth'], (1, 0.5, 1.15), way.to_track_quat('Y', 'Z').to_euler())
        return on
    else:
        for s in SIDES:
            bar('lip', [tuple(on(s * x * big, z * big, 0.030)[0]) for x, z in ((0, -0.052), (0.020, -0.075), (0.046, -0.074), (0.062, -0.058))], [0.006, 0.0085, 0.0085, 0.004], m['eye'])
        top = -0.082 * big
    for s in SIDES:
        p, way = on(s * 0.0175 * big, top, 0.036)
        ball('tooth', p, 0.0185 * big, m['tooth'], (0.95, 0.55, 1.35))
    return on


def ears(m, root, big, seed, back=0.0, shape_=None):
    """立った耳と、折れた耳。back は、うしろへ流す長さ"""
    x, y, z = root
    lines = shape_ or [[(-0.105, 0.02, -0.03), (-0.155, 0.05 + back * 0.4, 0.15), (-0.165, 0.07 + back, 0.31)], [(0.105, 0.02, -0.03), (0.165, 0.04 + back * 0.4, 0.135), (0.275, 0.0 + back, 0.085)]]
    for k, line in enumerate(lines):
        line = np.array(line, float) * big + (x, y, z)
        parts = [capsule(a, b, ra * big, rb * big, (1, 0.55)) for a, b, ra, rb in zip(line, line[1:], (0.055, 0.064), (0.064, 0.032))]
        ear = smooth(union(parts, 0.010, 2), m['fur'])
        way = Vector(line[-1]) - Vector(line[0])
        fur('ear-fur', ear, 9000, 0.044 * big, tuple(way), lambda p: 1.0 if p.y > line[0][1] - 0.012 * big else 0.30, 0.55, clumps=0.05, seed=seed + k)
        bar('lining', [tuple(p + (0, -0.036 * big, 0)) for p in (line[0] * 0.5 + line[1] * 0.5, line[1], line[1] * 0.4 + line[2] * 0.6)], [0.018 * big, 0.032 * big, 0.012 * big], m['pink'], 12)


def snow(pose):
    """まるまるとした雪うさぎ。足の裏が z = 0"""
    m = mats()
    r = {'full': (0.475, 0.45, 0.435), 'hop': (0.320, 0.32, 0.345), 'chew': (0.365, 0.34, 0.315)}.get(pose, (0.350, 0.34, 0.325))
    lift = 0.055 if pose != 'hop' else 0.105
    at = (0, 0, r[2] + lift)
    body = ball('body', at, 1, m['fur'], r)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    big = 1.18 if pose == 'full' else 1.0

    def bald(p):
        # 顔のまわりは、毛を短くする
        d = Vector(p) - Vector(at)
        if d.y > 0:
            return 1.0
        near = math.hypot(d.x / (0.235 * big), (d.z + 0.015) / ((0.225 if d.z > 0 else 0.165) * big))
        return (0.24 + 0.76 * min(1, max(0, (near - 0.80) / 0.60))) * clear(d, big, pose)

    def cheek(p):
        d = Vector(p) - Vector(at)
        near = min(math.hypot(d.x - s * 0.215 * big, d.z + 0.055 * big) for s in SIDES) / (0.075 * big * (1.25 if pose in ('chew', 'full') else 1))
        return 0.9 * max(0, 1 - near ** 2) if d.y < 0 else 0.0

    fur('fur', body, 76000 if pose == 'full' else 60000, 0.125, (0, 0.10, -1), bald, 0.72 if pose != 'full' else 1.1, cheek, 0.095, 5)
    on = face(m, at, tuple(v + 0.012 for v in r), pose, big)
    if pose == 'chew':
        for s in SIDES:
            p, _ = on(s * 0.150, -0.085, -0.020)
            puff = ball('cheek', p, 0.085, m['fur'])
            bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
            fur('cheek-fur', puff, 8000, 0.040, (0, 0, -1), blush=lambda q: 0.42, clumps=0.04, seed=9 + s)
        # 口のまわりの、にんじんの色のくず
        for x, z in ((-0.035, -0.120), (0.050, -0.128), (0.012, -0.150)):
            p, _ = on(x, z, 0.030)
            ball('crumb', p, 0.012, painted('crumb', (0.4, 0.1, 0.01), (0.95, 0.36, 0.05), (1, 0.7, 0.3), 0.7))
    top = (0, 0.02, at[2] + r[2] * 0.90)
    ears(m, top, 1.0, 20, 0.0, [[(-0.105, 0.02, -0.03), (-0.19, 0.02, 0.07), (-0.30, 0.02, 0.0)], [(0.105, 0.02, -0.03), (0.19, 0.02, 0.07), (0.30, 0.02, 0.0)]] if pose == 'hop' else None)
    for s in SIDES:
        if pose == 'hop':
            ball('foot', (s * 0.115, -0.04, 0.062), 0.062, m['pad'], (0.95, 1.0, 1.35))
        else:
            ball('foot', (s * (0.130 if pose != 'full' else 0.175), -r[1] * 0.80, 0.042), 0.070, m['pad'], (1.0, 1.45, 0.62))
    return (1.30, (0, 0, 0.50)) if pose != 'full' else (1.62, (0, 0, 0.62))


def scout(pose):
    """茂みに隠れて笑う兔。葉を編んだ頭巾をかぶり、ほおに泥の線を 2 本引いている。胸から上だけ"""
    m = mats()
    r, at = (0.300, 0.275, 0.262), (0, 0, 0.52)
    head = ball('head', at, 1, m['fur'], r)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    chest = smooth(union([capsule((0, 0.05, 0.0), (0, 0.02, 0.30), 0.21, 0.15)], 0.02, 2), m['fur'])
    fur('chest-fur', chest, 28000, 0.110, seed=3)

    def bald(p):
        d = Vector(p) - Vector(at)
        near = math.hypot(d.x / 0.225, (d.z + 0.02) / (0.215 if d.z > 0 else 0.165))
        return 0 if d.z > 0.215 else (1.0 if d.y > 0 else (0.24 + 0.76 * min(1, max(0, (near - 0.80) / 0.60))) * clear(d, 0.94, pose))

    fur('fur', head, 48000, 0.100, (0, 0.1, -1), bald, 0.70, clumps=0.085, seed=6)
    on = face(m, at, tuple(v + 0.012 for v in r), 'laugh' if pose == 'laugh' else 'sit', 0.94)
    mud = painted('mud', (0.02, 0.05, 0.02), (0.075, 0.150, 0.045), (0.18, 0.30, 0.10), 0.95, vary=0)
    for s in SIDES:
        for k in (0, 1):
            line = [tuple(on(s * x, z - 0.034 * k, 0.034)[0]) for x, z in ((0.165, -0.040), (0.195, -0.046), (0.222, -0.040))]
            bar('mud', line, [0.004, 0.0105, 0.004], mud, 6)
    # 頭巾：大きな葉を、額から後ろへ重ねる
    hood = ball('hood', (0, 0.012, 0.545), 1, m['leaf'], (0.312, 0.292, 0.262))
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    leaves('leaves', hood, m['leaf'], 230, 0.190, lambda p: 0.0 if p.z < (0.690 if p.y < -0.04 else 0.42 + 0.27 * max(0, -p.y + 0.10) / 0.14) else (0.72 if p.y < -0.12 else 1.0), 12)
    for part in bpy.data.objects:
        if part.name.startswith('hood'):
            keep = part.data
            import bmesh
            b = bmesh.new()
            b.from_mesh(keep)
            bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < 0.690 and v.co.y < 0.06], context='VERTS')
            b.to_mesh(keep)
            b.free()
    ears(m, (0, 0.02, 0.775), 0.92, 30)
    # 額の葉と、どんぐりの飾り
    ball('acorn', (0.165, -0.205, 0.735), 0.036, painted('acorn', (0.10, 0.04, 0.01), (0.46, 0.22, 0.06), (0.80, 0.50, 0.20), 0.5), (0.9, 0.8, 1.15))
    if pose == 'laugh':
        # 口もとに当てた手
        p, _ = on(0.150, -0.165, 0.045)
        arm = smooth(union([capsule((0.235, -0.10, 0.10), (0.215, -0.235, 0.26), 0.070, 0.062), capsule((0.215, -0.235, 0.26), tuple(p), 0.062, 0.066)], 0.012, 2), m['fur'])
        fur('arm-fur', arm, 16000, 0.055, (0.2, 0, -1), clumps=0.05, seed=8)
    return 1.30, (0, 0, 0.62)


def shroom():
    """茂みの中の、見えないきのこ。傘から兔の耳がはえ、軸に顔がある"""
    m = mats()
    cap = painted('cap', (0.050, 0.008, 0.085), (0.300, 0.045, 0.330), (0.78, 0.34, 0.66), 0.55, edge=0.03, grime=0.45, vary=0.0, grain=(4, 4, 4), mottle=0.45)
    stem = painted('stem', (0.16, 0.13, 0.20), (0.62, 0.56, 0.52), (0.96, 0.92, 0.80), 0.85, edge=0.02, grime=0.4, vary=0.0, grain=(5, 5, 2), mottle=0.3)
    gill = painted('gill', (0.05, 0.02, 0.08), (0.30, 0.20, 0.32), (0.60, 0.46, 0.55), 0.9, vary=0.2)
    spot = crystal('spot', (0.10, 0.55, 0.32), (0.66, 1.0, 0.60), 1.25, (0, -0.3, 1))
    sides = 44
    rows = []
    for rad, z in ((0.02, 0.555), (0.13, 0.545), (0.235, 0.505), (0.315, 0.440), (0.362, 0.355), (0.365, 0.285), (0.325, 0.248), (0.24, 0.262), (0.10, 0.290)):
        rows.append([((rad * (1 + 0.035 * math.sin(a * 5 + 0.6) * min(1, rad * 4))) * math.cos(a), (rad * (1 + 0.035 * math.sin(a * 5 + 0.6) * min(1, rad * 4))) * math.sin(a), z + 0.014 * math.sin(a * 3 + 1.0) * rad * 3) for a in np.linspace(0, math.tau, sides, endpoint=False)])
    verts = [p for row in rows for p in row]
    faces = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(len(rows) - 1) for k in range(sides)]
    faces = [f[::-1] for f in faces] + [tuple(range(sides))]
    marks = [1 if i >= 6 * sides else 0 for i in range(len(faces) - 1)] + [0]
    tag(mesh('cap', verts, faces, [cap, gill], True, marks), SOLID).modifiers.new('round', 'SUBSURF').render_levels = 2
    for a, up, r in ((-1.50, 0.50, 0.050), (-2.20, 0.78, 0.040), (-0.78, 0.74, 0.044), (-1.98, 0.20, 0.034), (-1.02, 0.22, 0.036), (-2.66, 0.36, 0.034), (-0.36, 0.34, 0.034), (-1.45, 0.98, 0.030)):
        k = 1 - up
        rad, z = 0.365 * math.sin(math.pi / 2 * min(1, 0.22 + k * 0.92)), 0.285 + 0.270 * math.cos(math.pi / 2 * min(1, 0.10 + k * 0.95))
        way = Vector((math.cos(a) * rad, math.sin(a) * rad, (z - 0.22) * 1.25)).normalized()
        ball('spot', (math.cos(a) * rad, math.sin(a) * rad, z), r, spot, (1, 1, 0.42), way.to_track_quat('Z', 'Y').to_euler())
        bpy.context.object['part'] = GLOW
    body = smooth(union([capsule((0, 0, 0.07), (0, 0, 0.29), 0.158, 0.120)], 0.012, 3), stem)
    r = (0.150, 0.150, 0.20)
    at = Vector((0, 0, 0.155))
    for s in SIDES:
        p = at + Vector((s * 0.060, -0.142, 0.030))
        for t in SIDES:
            bar('cross', [tuple(p + Vector((0.023 * t, 0, -0.023))), tuple(p + Vector((-0.023 * t, 0, 0.023)))], 0.0095, m['eye'], 6)
    bar('grin', [(-0.058, -0.143, 0.128), (-0.030, -0.156, 0.106), (0, -0.160, 0.100), (0.030, -0.156, 0.106), (0.066, -0.141, 0.134)], [0.004, 0.0085, 0.0095, 0.0085, 0.004], m['eye'], 6)
    # 傘のてっぺんの、耳
    for line in ([(-0.075, 0.0, 0.52), (-0.125, 0.02, 0.66), (-0.140, 0.03, 0.80)], [(0.075, 0.0, 0.52), (0.125, 0.01, 0.65), (0.235, -0.01, 0.640)]):
        line = np.array(line)
        smooth(union([capsule(a, b, ra, rb, (1, 0.55)) for a, b, ra, rb in zip(line, line[1:], (0.044, 0.052), (0.052, 0.022))], 0.008, 2), cap)
        bar('lining', [tuple(p + (0, -0.030, 0)) for p in (line[0] * 0.4 + line[1] * 0.6, line[1], line[1] * 0.4 + line[2] * 0.6)], [0.012, 0.024, 0.009], m['pink'], 10)
    return 0.98, (0, 0, 0.40)


def bush(front):
    """手前の茂み（隠れられる背の高い草）。front は、きのこと兔の前に重ねる、短くまばらな葉"""
    random.seed(7 if front else 4)
    m = mats()
    verts, faces = [], []
    for _ in range(150 if front else 330):
        x = random.gauss(0, 0.44) * 1.55
        x = max(-1.25, min(1.25, x))
        y = random.uniform(-0.55, -0.30) if front else random.uniform(-0.15, 0.55)
        lean = x * 0.42 + random.uniform(-0.28, 0.28)
        tall = (random.uniform(0.46, 0.86) if front else random.uniform(0.95, 1.55)) * (1 - 0.36 * abs(x) ** 1.4)
        w = random.uniform(0.026, 0.050)
        turn = random.uniform(-0.9, 0.9)
        c, s = math.cos(turn), math.sin(turn)
        k = len(verts)
        for u in (0, 0.28, 0.55, 0.80, 1.0):
            t = w * (1 - u) ** 0.62 * (1.12 if u else 0.8)
            qx, qy, qz = x + lean * u * u * tall * 0.75, y - 0.10 * u * u, tall * (u - 0.10 * u * u * (1 + abs(lean)))
            ridge = w * 0.55 * (1 - u)
            verts += [(qx - c * t, qy - s * t, qz), (qx, qy - ridge, qz), (qx + c * t, qy + s * t, qz)]
        for i in range(4):
            j = k + i * 3
            faces += [(j, j + 1, j + 4, j + 3), (j + 1, j + 2, j + 5, j + 4)]
    tag(mesh('bush', verts, faces, [m['blade']]), LEAFY)
    # 葉の間の、暗い奥
    if not front:
        ball('dark', (0, 0.52, 0.34), 1, painted('dark', (0.003, 0.018, 0.022), (0.010, 0.060, 0.045), (0.03, 0.12, 0.07), 1.0, vary=0), (1.02, 0.12, 0.52))
    return 3.30, (0, 0, 0.72)


def ask():
    """仲間の合図の「？」。金の縁の中に、琥珀の光"""
    m = mats()
    amber = crystal('amber', (0.62, 0.11, 0.0), (1.0, 0.56, 0.07), 1.05, (-0.45, -0.55, 0.70))
    for depth, grow, mat, part in ((0.055, 0.050, m['gold'], SOLID), (0.100, -0.012, amber, GLOW)):
        curve = bpy.data.curves.new('ask', 'FONT')
        curve.body, curve.size, curve.extrude, curve.offset = '?', 1.0, depth, grow
        curve.font = bpy.data.fonts.load('C:/Windows/Fonts/ariblk.ttf', check_existing=True)
        curve.align_x, curve.bevel_depth, curve.bevel_resolution = 'CENTER', 0.016, 1
        one = bpy.data.objects.new('ask', curve)
        bpy.context.scene.collection.objects.link(one)
        one.rotation_euler, one.location = (math.pi / 2, 0, 0), (0, -0.03 if part == GLOW else 0, 0.06)
        bpy.context.view_layer.update()
        made = bpy.data.objects.new('ask-mesh', bpy.data.meshes.new_from_object(one.evaluated_get(bpy.context.evaluated_depsgraph_get())))
        made.matrix_world = one.matrix_world.copy()
        bpy.context.scene.collection.objects.link(made)
        bpy.data.objects.remove(one)
        made.data.materials.clear()
        made.data.materials.append(mat)
        tag(made, part)
    return 1.02, (0, 0, 0.42)


def treat():
    """にんじんの形の、焼き菓子"""
    m = mats()
    crust = painted('crust', (0.30, 0.09, 0.015), (0.86, 0.36, 0.070), (1.0, 0.74, 0.34), 0.75, edge=0.03, grime=0.35, vary=0, grain=(9, 9, 9), mottle=0.5)
    outline = [(0.0, -0.40), (0.10, -0.26), (0.19, -0.05), (0.235, 0.16), (0.17, 0.30), (0.0, 0.335), (-0.17, 0.30), (-0.235, 0.16), (-0.19, -0.05), (-0.10, -0.26)]
    n = len(outline)
    verts = [(x, d, z) for d in (-0.05, 0.05) for x, z in outline]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    kit.bevel(tag(mesh('crust', verts, faces, [crust]), SOLID), 0.030, 3)
    for z, w in ((0.13, 0.13), (-0.02, 0.10), (-0.16, 0.055)):
        bar('icing', [(-w, -0.056, z + 0.015), (0, -0.064, z - 0.010), (w, -0.056, z + 0.015)], [0.010, 0.017, 0.010], m['tooth'], 8)
    for s in (-0.5, 0, 0.5):
        bar('leaf', [(s * 0.14, 0, 0.30), (s * 0.26, -0.02, 0.44), (s * 0.42, -0.01, 0.55 - abs(s) * 0.12)], [0.022, 0.042, 0.008], m['leaf'], 8)
    return 1.12, (0, 0, 0.07)


def puff(seed, deep=(0.110, 0.035, 0.210), body=(0.420, 0.180, 0.500), light=(0.72, 0.95, 0.56)):
    """粉の、ひとかたまり。きのこの毒と、はちきれた雪うさぎの綿毛"""
    random.seed(seed)
    dust = painted('dust', deep, body, light, 1.0, edge=0.10, grime=0.55, vary=0.0, grain=(2.2, 2.2, 2.2), mottle=0.4)
    parts = [capsule((0, 0, 0), (0.01, 0, 0.01), 0.27, 0.27)]
    for k in range(11):
        a, r = math.tau * k / 11 + random.uniform(-0.2, 0.2), random.uniform(0.17, 0.30)
        at = Vector((math.cos(a) * r, random.uniform(-0.16, 0.12), math.sin(a) * r * 0.86))
        size = random.uniform(0.10, 0.175)
        parts.append(capsule(tuple(at), tuple(at + Vector((0.01, 0, 0.01))), size, size))
    smooth(union(parts, 0.022, 3), dust)
    return 1.12, (0, 0, 0)


def heart():
    glow = crystal('heart', (0.62, 0.03, 0.10), (1.0, 0.46, 0.46), 1.0, (-0.3, -0.7, 0.6))
    smooth(union([capsule((s * 0.14, 0, 0.12), (0, 0, -0.17), 0.155, 0.045) for s in SIDES], 0.018, 3), glow)
    return 0.80, (0, 0, 0)


# 名前: 作り方・できあがりの横の画素数・見下ろす角度（度）
SHAPES = {
    'sit': (lambda: snow('sit'), 340, 10), 'open': (lambda: snow('open'), 340, 10), 'chew': (lambda: snow('chew'), 340, 10), 'full': (lambda: snow('full'), 440, 10), 'hop': (lambda: snow('hop'), 340, 6),
    'peek': (lambda: scout('sit'), 340, 4), 'laugh': (lambda: scout('laugh'), 340, 4), 'shroom': (shroom, 300, 10),
    'bush': (lambda: bush(False), 1000, 5), 'blades': (lambda: bush(True), 1000, 5),
    'ask': (ask, 220, 0), 'treat': (treat, 160, 0), 'puff': (lambda: puff(3), 320, 0), 'cloud': (lambda: puff(8), 320, 0),
    'fluff': (lambda: puff(5, (0.42, 0.52, 0.68), (0.90, 0.92, 0.94), (1, 1, 1)), 260, 0), 'heart': (heart, 110, 0),
}


def main():
    out, *names = kit.arguments()
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    for name in names or SHAPES:
        make, wide, down = SHAPES[name]
        kit.start()
        random.seed(12)
        span, at = make()
        # 光は、広場と同じ向き：左の奥からの日ざしと、右の手前からの青い照り返し
        kit.sky(((0.0, (0.98, 0.82, 0.55)), (0.10, (0.62, 0.74, 0.68)), (0.30, (0.22, 0.47, 0.60)), (1.0, (0.04, 0.15, 0.32))), 0.62)
        lamp('SUN', 4.6, (1.0, 0.80, 0.50), (-10, 3.5, 11), (0, 0, 0), math.radians(1.6))
        lamp('SUN', 1.25, (0.62, 0.82, 1.0), (5, -11, 7), (0, 0, 0), math.radians(24))
        size = round(wide * (1.0 if QUICK else 2.0))
        tall = round(size * (0.52 if name in ('bush', 'blades') else 1))
        a = math.radians(down)
        far = 14
        ink.camera((at[0], at[1] - far * math.cos(a), at[2] + far * math.sin(a)), at, span, (size, tall))
        raw = out / f'{name}.exr'
        ink.film(raw, 24 if QUICK else 160)
        finish(str(raw), str(out / f'{name}.png').replace('\\', '/'), wide, 2 if QUICK else 3, 1.0, 0.25)
        # 絵の中で、足もと（原点）がどこにあるか・1 m が何画素か
        foot = 0.5 * tall / size * wide + at[2] * math.cos(a) * wide / span
        (out / f'{name}.txt').write_text(f'{wide / 2 - at[0] * wide / span:.1f} {foot:.1f} {wide / span:.2f}')
        print('MADE', name)


main()
