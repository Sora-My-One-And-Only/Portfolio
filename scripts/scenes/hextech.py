"""
リーグ・オブ・レジェンドの世界の物を組む道具：厚塗りの石と金、光る水晶、角ばった柱・爪・くさび石。
厚塗りに見せるため、「くぼみは暗く、角は明るく」塗り、つながった 1 かたまりごとに明るさを散らす。
"""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector

import kit
from kit import mesh

# 部品の番号。絵にするとき、光る所と、風で揺れる所を分けるのに使う
GLOW, LEAFY, SOLID = 1, 2, 3


# ---- 塗り ----
def painted(name, deep, body, light, rough=0.75, metal=0.0, edge=0.05, grime=0.5, vary=0.35, grain=(1.4, 1.4, 1.4), mottle=0.55):
    """くぼみは deep、面は body、角は light。島（つながった 1 かたまり）ごとに、明るさを少し変える"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal

    def mix(a, c, f, kind='MIX'):
        one = n.new('ShaderNodeMix')
        one.data_type, one.blend_type = 'RGBA', kind
        for key, value in (('A', a), ('B', c)):
            if isinstance(value, tuple):
                one.inputs[key].default_value = (*value, 1)
            else:
                link(value, one.inputs[key])
        if isinstance(f, float):
            one.inputs['Factor'].default_value = f
        else:
            link(f, one.inputs['Factor'])
        return one.outputs['Result']

    def ramp(source, lo, hi, a=0.0, c=1.0):
        one = n.new('ShaderNodeMapRange')
        one.interpolation_type = 'SMOOTHSTEP'
        for key, value in (('From Min', lo), ('From Max', hi), ('To Min', a), ('To Max', c)):
            one.inputs[key].default_value = value
        link(source, one.inputs[0])
        return one.outputs[0]

    where, stretch, noise, shape = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeNewGeometry')
    stretch.inputs['Scale'].default_value = grain
    noise.inputs['Detail'].default_value = 1.5
    link(where.outputs['Object'], stretch.inputs[0])
    link(stretch.outputs[0], noise.inputs['Vector'])
    inner, outer = n.new('ShaderNodeAmbientOcclusion'), n.new('ShaderNodeAmbientOcclusion')
    inner.samples = outer.samples = 8
    inner.inputs['Distance'].default_value, outer.inputs['Distance'].default_value = 0.55, edge
    outer.inside = True
    colour = mix(body, tuple(c * 0.55 + d * 0.45 for c, d in zip(body, deep)), ramp(noise.outputs[0], 0.36, 0.74, 0.0, mottle))
    shade = n.new('ShaderNodeHueSaturation')
    link(ramp(shape.outputs['Random Per Island'], 0, 1, 1 - vary, 1 + vary), shade.inputs['Value'])
    link(colour, shade.inputs['Color'])
    colour = mix(deep, shade.outputs[0], ramp(inner.outputs['AO'], 1 - grime * 1.4, 0.95))
    colour = mix(light, colour, ramp(outer.outputs['AO'], 0.45, 0.92))
    link(colour, b.inputs['Base Color'])
    return m


def crystal(name, deep, bright, power, lit=(0, 0, 1)):
    """水晶：面が lit の向きへ向くほど明るい。面ごとに明るさが違い、中は深い色のまま"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n['Principled BSDF']
    tone, shape, toward, up = n.new('ShaderNodeMix'), n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeVectorMath'), n.new('ShaderNodeMapRange')
    tone.data_type = 'RGBA'
    tone.inputs['A'].default_value, tone.inputs['B'].default_value = (*deep, 1), (*bright, 1)
    toward.operation = 'DOT_PRODUCT'
    toward.inputs[1].default_value = Vector(lit).normalized()
    link(shape.outputs['True Normal'], toward.inputs[0])
    up.inputs['From Min'].default_value, up.inputs['From Max'].default_value = -0.75, 0.95
    link(toward.outputs['Value'], up.inputs[0])
    link(up.outputs[0], tone.inputs['Factor'])
    link(tone.outputs['Result'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = power
    b.inputs['Base Color'].default_value = (*deep, 1)
    b.inputs['Roughness'].default_value = 0.12
    return m


def tag(made, part):
    made['part'] = part
    return made


def soften(made, size, parts=2):
    kit.bevel(made, size, parts)
    return made


def blocks(name, parts, mat, round_=0.03, rough=0.02, part=SOLID):
    """石を、まとめて 1 つの形にする。parts は（中心, 大きさ, 横の回り, 傾き）の列"""
    verts, faces = [], []
    for at, size, turn, tilt in parts:
        frame = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Rotation(tilt[0], 4, 'X') @ Matrix.Rotation(tilt[1], 4, 'Y')
        base = len(verts)
        for z in (-0.5, 0.5):
            for x, y in ((-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)):
                jit = [random.uniform(-rough, rough) for _ in range(3)]
                verts.append(tuple(frame @ Vector((x * size[0] + jit[0], y * size[1] + jit[1], z * size[2] + jit[2]))))
        faces += [tuple(base + i for i in face) for face in kit.BOX]
    return tag(soften(mesh(name, verts, faces, [mat]), round_), part)


def wedges(name, r0, r1, count, z, tall, mat, gap=0.03, center=(0, 0), start=0.0, whole=math.tau, round_=0.03, uneven=0.03, part=SOLID):
    """輪に並ぶ、くさび形の石"""
    verts, faces = [], []
    for k in range(count):
        a0, a1 = start + whole * k / count, start + whole * (k + 1) / count
        lift = random.uniform(-uneven, uneven)
        base = len(verts)
        for h in (z, z + tall + lift):
            for r, a in ((r0 + gap / 2, a0), (r1 - gap / 2, a0), (r1 - gap / 2, a1), (r0 + gap / 2, a1)):
                turn = gap / 2 / r * (1 if a == a0 else -1)
                verts.append((center[0] + r * math.cos(a + turn), center[1] + r * math.sin(a + turn), h + random.uniform(-uneven, uneven) * 0.4))
        faces += [tuple(base + i for i in face) for face in kit.BOX]
    return tag(soften(mesh(name, verts, faces, [mat]), round_), part)


def lathe(name, profile, sides, mat, at=(0, 0, 0), turn=0.0, round_=0.03, part=SOLID):
    """（半径, 高さ）の列を回した、角ばった柱"""
    verts, faces = [], []
    for r, z in profile:
        for k in range(sides):
            a = turn + math.tau * k / sides
            verts.append((at[0] + r * math.cos(a), at[1] + r * math.sin(a), at[2] + z))
    for i in range(len(profile) - 1):
        for k in range(sides):
            faces.append((i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k))
    faces += [tuple(range(sides))[::-1], tuple((len(profile) - 1) * sides + k for k in range(sides))]
    return tag(soften(mesh(name, verts, faces, [mat]), round_), part)


def sweep(name, path, mat, round_=0.02, part=SOLID, side=(0, 1, 0)):
    """道すじに沿った、ひし形の断面の角や爪。path は（位置, 幅, 厚み）の列。稜線が光を受けて、刃物のように見える"""
    verts, faces = [], []
    for i, (p, w, t) in enumerate(path):
        p = Vector(p)
        ahead = (Vector(path[min(i + 1, len(path) - 1)][0]) - Vector(path[max(i - 1, 0)][0])).normalized()
        across = Vector(side)
        over = ahead.cross(across).normalized()
        across = over.cross(ahead).normalized()
        verts += [tuple(p + over * w), tuple(p + across * t), tuple(p - over * w), tuple(p - across * t)]
    for i in range(len(path) - 1):
        for k in range(4):
            faces.append((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k))
    faces += [(3, 2, 1, 0), tuple((len(path) - 1) * 4 + k for k in range(4))]
    made = mesh(name, verts, faces, [mat])
    return tag(soften(made, round_), part)


def gem(at, r, up, down, mat, sides=6, turn=0.2, part=GLOW, belt=0.0):
    """とがった水晶。belt を書くと、真ん中に帯の面が入る"""
    verts = [(at[0], at[1], at[2] - down)]
    for z, k_ in ((-belt, 1.0), (belt, 1.0)) if belt else ((0, 1.0),):
        verts += [(at[0] + r * k_ * math.cos(turn + math.tau * k / sides), at[1] + r * k_ * math.sin(turn + math.tau * k / sides), at[2] + z) for k in range(sides)]
    verts.append((at[0], at[1], at[2] + up))
    rows = 2 if belt else 1
    faces = [(0, 1 + (k + 1) % sides, 1 + k) for k in range(sides)]
    if belt:
        faces += [(1 + k, 1 + (k + 1) % sides, 1 + sides + (k + 1) % sides, 1 + sides + k) for k in range(sides)]
    last = 1 + (rows - 1) * sides
    faces += [(last + k, last + (k + 1) % sides, len(verts) - 1) for k in range(sides)]
    return tag(mesh('gem', verts, faces, [mat]), part)


def bow(points, count=14):
    """通る点から、なめらかな道すじ（位置, 幅, 厚み）を作る"""
    points = np.array(points, float)
    t = np.linspace(0, len(points) - 1.0001, count)
    i = np.minimum(t.astype(int), len(points) - 2)
    f = (t - i)[:, None]
    get = lambda k: points[np.clip(k, 0, len(points) - 1)]
    a, b, c, d = get(i - 1), get(i), get(i + 1), get(i + 2)
    p = 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
    return [(tuple(q[:3]), max(q[3], 0.004), max(q[4], 0.004)) for q in p]


# ---- 正面から見る飾り（xy の面に組み、z を手前にする） ----
def annulus(name, section, count, mat, at=(0, 0, 0), round_=0.02, part=SOLID, smooth=False):
    """（半径, 高さ）の断面を、ひと回りさせた輪"""
    n = len(section)
    verts = [(at[0] + r * math.cos(math.tau * k / count), at[1] + r * math.sin(math.tau * k / count), at[2] + z) for k in range(count) for r, z in section]
    faces = [(k * n + i, (k + 1) % count * n + i, (k + 1) % count * n + (i + 1) % n, k * n + (i + 1) % n) for k in range(count) for i in range(n)]
    return tag(soften(mesh(name, verts, faces, [mat], smooth), round_), part)


def ring(name, r0, r1, z0, z1, mat, count=128, at=(0, 0, 0), round_=0.03, part=SOLID):
    return annulus(name, [(r0, z0), (r1, z0), (r1, z1), (r0, z1)], count, mat, at, round_, part)


def shrink(shape, by):
    """とつの多角形（左回り）を、内側へ同じ幅だけ縮める"""
    n, lines = len(shape), []
    for i in range(n):
        (x0, y0), (x1, y1) = shape[i], shape[(i + 1) % n]
        long_ = math.hypot(x1 - x0, y1 - y0)
        nx, ny = -(y1 - y0) / long_, (x1 - x0) / long_
        lines.append((nx, ny, nx * x0 + ny * y0 + by))
    made = []
    for i in range(n):
        (a, b, c), (d, e, f) = lines[i - 1], lines[i]
        det = a * e - b * d
        made.append(((c * e - b * f) / det, (a * f - c * d) / det) if abs(det) > 1e-6 else shape[i])
    return made


def plate(name, shape, z0, z1, mat, round_=0.03, part=SOLID):
    n = len(shape)
    verts = [(x, y, z0) for x, y in shape] + [(x, y, z1) for x, y in shape]
    faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return tag(soften(mesh(name, verts, faces, [mat]), round_), part)


def rim(name, shape, width, z0, z1, mat, round_=0.02, part=SOLID):
    """多角形の、ふちの枠"""
    n, inner = len(shape), shrink(shape, width)
    verts = [(x, y, z) for ring_ in (shape, inner) for z in (z0, z1) for x, y in ring_]
    faces = []
    for i in range(n):
        j = (i + 1) % n
        faces += [(i, j, n + j, n + i), (n + i, n + j, 3 * n + j, 3 * n + i), (3 * n + i, 3 * n + j, 2 * n + j, 2 * n + i), (2 * n + i, 2 * n + j, j, i)]
    return tag(soften(mesh(name, verts, faces, [mat]), round_), part)


def stud(x, y, z, r, mat, sides=4, turn=0.0, long_=1.0, part=GLOW):
    """正面を向いた、角の立った宝石。long_ は縦の長さの割合"""
    outer = [(x + r * math.cos(turn + math.tau * k / sides), y + r * long_ * math.sin(turn + math.tau * k / sides), z) for k in range(sides)]
    table = [(x + 0.42 * (p[0] - x), y + 0.42 * (p[1] - y), z + 0.38 * r) for p in outer]
    faces = [(k, (k + 1) % sides, sides + (k + 1) % sides, sides + k) for k in range(sides)] + [tuple(range(sides, 2 * sides))]
    return tag(mesh('stud', outer + table, faces, [mat]), part)


def finish(raw, out, wide, brush=4, gain=1.0, glow=0.35, dye=((-0.030, 0.008, 0.045), (0.035, 0.018, -0.035))):
    """背景の透けた 1 枚に仕上げる。光る所は、まわりへ少しにじませ、色を絵筆のかたまりにまとめる。dye は、暗い所と明るい所に足す色"""
    import OpenImageIO as oiio

    import ink
    colour, _, _, index = ink.read(raw)
    alpha = np.clip(colour[..., 3:], 0, 1)
    solid = (alpha > 0.6).astype(np.float32)
    c = colour[..., :3] / np.maximum(alpha, 1e-3)
    c = c * solid + ink.blur(c * solid, 6) / np.maximum(ink.blur(solid, 6), 1e-4) * (1 - solid)
    lit = c * (index == GLOW)[..., None]
    for r, k in ((max(2, round(wide * 0.008)), 0.5), (max(3, round(wide * 0.03)), 0.35)):
        c = c + ink.blur(lit, r) * k * glow * 2
    c = ink.tone(c, gain)
    y = (c @ np.array([0.3, 0.59, 0.11], np.float32))[..., None]
    c = c + (np.array(dye[0], np.float32) * (1 - y) ** 2 + np.array(dye[1], np.float32) * y ** 2)
    c = ink.kuwahara(np.clip(c, 0, 1), brush)
    c = np.clip(c + (c - ink.blur(c, 2)) * 0.5, 0, 1)
    h, w = alpha.shape[:2]
    whole = oiio.ImageBuf(oiio.ImageSpec(w, h, 4, 'float'))
    whole.set_pixels(oiio.ROI(), np.concatenate([c * alpha, alpha], -1).astype(np.float32))
    tall = round(h * wide / w)
    small = oiio.ImageBufAlgo.resize(whole, roi=oiio.ROI(0, wide, 0, tall, 0, 1, 0, 4)).get_pixels(oiio.FLOAT)
    a = np.clip(small[..., 3:], 0, 1)
    ink.save(out, np.concatenate([np.clip(small[..., :3] / np.maximum(a, 1e-3), 0, 1), a], -1))
    print('PAINTED', out.rsplit('/', 1)[-1], wide, tall)
