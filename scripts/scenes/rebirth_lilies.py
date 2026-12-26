"""
ファイナルファンタジー VII の世界の彩蛋：お礼の章で、隕石を見上げる花。丘の花と同じ、黄色と白の、花びらの反り返る六弁の花。
首の角度ごとに何枚か撮り、画面の側でつないで、一斉に顔を上げさせる。長さは m、茎の根もとが原点、正面は -y
"""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector

import kit
from kit import material, mesh
from pelt import bar
from rebirth_chick import along

# 首の角度（度）。うなだれた所から、真上まで
LOOKS = (-42, -8, 24, 54, 84)
STEPS = len(LOOKS)
TONES = {'gold': ((1.0, 0.44, 0.004), (0.95, 0.24, 0.0)), 'pale': ((0.96, 0.95, 0.88), (0.86, 0.88, 0.55))}


def silk(name, colour, throat):
    """花びら：奥ほど濃く、細い筋が走り、うしろの光を通す"""
    m = material(name, colour, 0.40, through=0.55)
    n, link = m.node_tree.nodes, m.node_tree.links.new
    along_, across, tone, vein, mix = (n.new(f'ShaderNode{k}') for k in ('Attribute', 'Attribute', 'ValToRGB', 'TexWave', 'Mix'))
    along_.attribute_name, across.attribute_name = 'along', 'across'
    marks = tone.color_ramp.elements
    marks[0].color, marks[1].color, marks[1].position = (*throat, 1), (*colour, 1), 0.42
    link(along_.outputs['Fac'], tone.inputs[0])
    # 筋：根もとから先へ、細く
    wave, soft = n.new('ShaderNodeMath'), n.new('ShaderNodeMapRange')
    wave.operation = 'SINE'
    scale = n.new('ShaderNodeMath')
    scale.operation, scale.inputs[1].default_value = 'MULTIPLY', 30
    link(across.outputs['Fac'], scale.inputs[0])
    link(scale.outputs[0], wave.inputs[0])
    soft.inputs['From Min'].default_value, soft.inputs['From Max'].default_value = 0.2, 1.0
    soft.inputs['To Max'].default_value = 0.30
    link(wave.outputs[0], soft.inputs[0])
    mix.data_type = 'RGBA'
    mix.inputs['B'].default_value = (*(c * 0.72 for c in throat), 1)
    link(soft.outputs[0], mix.inputs['Factor'])
    link(tone.outputs[0], mix.inputs['A'])
    link(mix.outputs['Result'], n['Principled BSDF'].inputs['Base Color'])
    link(mix.outputs['Result'], next(x for x in n if x.type == 'BSDF_TRANSLUCENT').inputs['Color'])
    n.remove(vein)
    return m


def tepal(verts, faces, marks, turn, long_, wide, curl, rng):
    """花びら 1 枚。z が花の向き。外へ開きながら、先が反り返る"""
    rows, cols, base = 22, 11, len(verts)
    wave, twist = rng.uniform(0, math.tau), rng.uniform(-0.12, 0.12)
    for i in range(rows):
        t = i / (rows - 1)
        # 根もとは筒のように立ち、先へいくほど外へ倒れる
        a = 0.22 + curl * t ** 1.35
        r, z = 0.0, 0.0
        for q in np.linspace(0, t, 14)[1:]:
            b = 0.22 + curl * q ** 1.35
            r, z = r + math.sin(b) * long_ * t / 13, z + math.cos(b) * long_ * t / 13
        w = wide * (0.20 + 0.80 * math.sin(math.pi * min(1, t * 0.90 + 0.04)) ** 0.85) * (max(0.0, 1 - t ** 9) ** 0.5)
        out, up = Vector((math.cos(turn), math.sin(turn), 0)), Vector((0, 0, 1))
        side = Vector((-math.sin(turn), math.cos(turn), 0))
        lift = (out * -math.cos(a) + up * math.sin(a))
        for j in range(cols):
            u = j / (cols - 1) * 2 - 1
            # 真ん中の筋はくぼみ、縁は、ゆるく波うつ
            bow = 0.42 * w * u * u * (1 - 0.55 * t) + 0.0032 * math.sin(t * 17 + wave + u * 1.4) * abs(u) ** 2 * math.sin(math.pi * t) - 0.0020 * math.exp(-(u / 0.14) ** 2)
            verts.append(tuple(out * (0.006 + r) + up * z + side * (w * u + twist * w * t) + lift * bow))
            marks.append((t, u))
        if i:
            n = base + i * cols
            faces += [(n - cols + j, n - cols + j + 1, n + j + 1, n + j) for j in range(cols - 1)]


def coloured(name, verts, faces, marks, mat):
    one = mesh(name, verts, faces, [mat], smooth=True)
    for k, label in enumerate(('along', 'across')):
        one.data.attributes.new(label, 'FLOAT', 'POINT').data.foreach_set('value', np.array([m[k] for m in marks], np.float32))
    return one


def bloom(at, way, tone, rng, open_=1.0):
    """花 1 つ。at から way の向きへ咲く"""
    verts, faces, marks = [], [], []
    for k in range(6):
        inner = k % 2 == 0
        tepal(verts, faces, marks, math.tau * k / 6 + 0.2 + rng.uniform(-0.06, 0.06), 0.112 * rng.uniform(0.95, 1.05), 0.0215 if inner else 0.0160, (1.75 if inner else 2.00) * open_ * rng.uniform(0.94, 1.06), rng)
    turn = Vector(way).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    whole = Matrix.Translation(at) @ turn
    one = coloured('bloom', verts, faces, marks, silk(tone, *TONES[tone]))
    one.matrix_world = whole
    thread, dust = material('thread', (0.80, 0.86, 0.40), 0.5, through=0.3), material('dust', (0.62, 0.17, 0.010), 0.8)
    for k in range(6):
        a = math.tau * k / 6 + 0.45
        out = Vector((math.cos(a), math.sin(a), 0))
        line = [whole @ (out * (0.003 + 0.024 * u ** 1.6) + Vector((0, 0, 0.074 * u))) for u in np.linspace(0, 1, 7)]
        bar('thread', line, 0.0011, thread, 6)
        across = (whole.to_3x3() @ Vector((-math.sin(a), math.cos(a), 0.2))).normalized()
        bar('dust', [line[-1] - across * 0.0075, line[-1], line[-1] + across * 0.0075], [0.0014, 0.0026, 0.0014], dust, 8)
    bar('style', [whole @ Vector((0, 0, 0.086 * u)) for u in np.linspace(0, 1, 5)], [0.0014, 0.0013, 0.0013, 0.0016, 0.0030], thread, 8)


def blade(verts, faces, tones, root, a, long_, wide, bend, tone):
    """細長い葉：真ん中が折れて、先がしなう"""
    out, side, base = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)), len(verts)
    for i in range(12):
        t = i / 11
        lean = bend * t
        at = Vector(root) + out * long_ * (0.16 * t + 0.62 * math.sin(lean) * t) + Vector((0, 0, long_ * t * math.cos(lean * 0.95)))
        w = wide * math.sin(math.pi * (0.12 + 0.88 * t) ** 0.8) ** 0.8 if i < 11 else 0
        verts += [tuple(at - side * w + Vector((0, 0, 0.35 * w))), tuple(at), tuple(at + side * w + Vector((0, 0, 0.35 * w)))]
        if i:
            n = base + i * 3
            faces += [(n - 3, n - 2, n + 1, n), (n - 2, n - 1, n + 2, n + 1)]
            tones += [tone] * 2


def greens():
    return [material(f'green{i}', c, 0.42, through=0.42) for i, c in enumerate([(0.11, 0.30, 0.070), (0.20, 0.42, 0.095), (0.33, 0.52, 0.16)])]


def lily(tone, step):
    rng = random.Random({'gold': 5, 'pale': 9}[tone])
    look, yaw = math.radians(LOOKS[step]), 0.42
    way = Vector((math.sin(yaw) * math.cos(look), -math.cos(yaw) * math.cos(look), math.sin(look)))
    leaf = greens()
    # 首は、向きに合わせて曲がる
    top = Vector((0.006, 0, 0.315))
    neck = top + Vector((0, 0, 0.040)) + Vector((way.x, way.y, 0)) * 0.016
    base = neck + way * 0.030
    bar('stem', along([(0, 0, -0.02), (0.010, 0, 0.12), top, neck, base], 24), list(np.linspace(0.0052, 0.0036, 24)), leaf[1], 12)
    # がく：茎から花へ、ふくらんでつながる
    bar('cup', [base - way * 0.004, base + way * 0.005, base + way * 0.014], [0.0036, 0.0062, 0.0074], leaf[2], 14)
    bloom(base + way * 0.006, way, tone, rng, 0.94 + 0.10 * (step == 0))
    verts, faces, tones = [], [], []
    for k in range(9):
        z = 0.02 + 0.030 * k
        blade(verts, faces, tones, (0.004, 0, z), k * 2.4 + 0.6, rng.uniform(0.10, 0.15) * (1 - 0.045 * k), 0.0088, rng.uniform(0.75, 1.15), rng.choice((0, 1, 1, 2)))
    # 横に、つぼみを 1 つ
    side = Vector((-0.055, -0.01, 0.355))
    bar('twig', along([(0.007, 0, 0.250), (-0.020, -0.004, 0.300), side], 10), 0.0028, leaf[1], 8)
    bar('bud', [side + Vector((-0.10 * u, -0.02 * u, 0.6 * u)) * 0.080 for u in np.linspace(0, 1, 9)], [0.003, 0.0080, 0.0112, 0.0122, 0.0118, 0.0104, 0.0082, 0.0052, 0.0014], leaf[2], 14)
    mesh('blades', verts, faces, leaf, smooth=True, face_mats=tones)


def leaves(kind):
    """足もとをうめる、葉のかたまり"""
    rng = random.Random(kind)
    verts, faces, tones = [], [], []
    for _ in range(64):
        x = rng.uniform(-0.17, 0.17)
        blade(verts, faces, tones, (x, rng.uniform(-0.05, 0.05), -0.01), rng.uniform(0, math.tau), rng.uniform(0.14, 0.30) * (1 - 1.4 * abs(x)), rng.uniform(0.0050, 0.0095), rng.uniform(0.35, 1.15), rng.choice((0, 0, 1, 1, 2)))
    mesh('leaves', verts, faces, greens(), smooth=True, face_mats=tones)


def petal(tone):
    """散った花びら"""
    verts, faces, marks = [], [], []
    tepal(verts, faces, marks, math.pi / 2, 0.108, 0.021, 1.2, random.Random(3))
    one = coloured('petal', verts, faces, marks, silk(tone, *TONES[tone]))
    # 表をこちらへ向けて、真ん中を原点に置く
    one.matrix_world = Matrix.Rotation(1.15, 4, 'X') @ Matrix.Translation((0, -0.040, -0.030))
