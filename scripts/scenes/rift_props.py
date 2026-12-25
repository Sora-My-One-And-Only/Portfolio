"""
魔法工学の金の飾り（リーグ・オブ・レジェンドの世界の、画面の部品）。ほかの人の素材は使わず、ぜんぶ式と手で組む。
使い方: blender -b --factory-startup -P scripts/scenes/rift_props.py -- 種類 横の画素数 書き出し先.png [標志の白黒の絵.png]
  種類: dial（承諾の円盤）・wheel（うしろで回る輪）・lock（決定の板）・frame（枠の四すみ）・hoop（肖像の輪）・banner（垂れ幕）・q w e r（4 つのスキル）
"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy

import ink
import kit
from hextech import GLOW, SOLID, blocks, bow, crystal, finish, painted, plate, rim, ring, shrink, stud, sweep, tag
from kit import lamp, mesh

kind, wide, out, *rest = kit.arguments()
wide = int(wide)
kit.start()
random.seed(5)

GOLD = painted('gold', (0.070, 0.030, 0.008), (0.600, 0.370, 0.130), (1.00, 0.88, 0.60), 0.26, 0.88, edge=0.05, grime=0.55, vary=0.10, grain=(0.8, 0.8, 0.8), mottle=0.14)
DIM = painted('dim', (0.030, 0.015, 0.006), (0.220, 0.130, 0.052), (0.66, 0.50, 0.28), 0.36, 0.85, edge=0.04, vary=0.12, grain=(0.8, 0.8, 0.8), mottle=0.14)
NAVY = painted('navy', (0.001, 0.004, 0.010), (0.004, 0.016, 0.034), (0.05, 0.14, 0.22), 0.55, vary=0.25, edge=0.04, grain=(0.5, 0.5, 0.5), mottle=0.14)
TEAL = painted('teal', (0.001, 0.016, 0.026), (0.004, 0.066, 0.086), (0.10, 0.45, 0.50), 0.45, vary=0.12, edge=0.05, grain=(0.7, 0.7, 0.7), mottle=0.14)
CLOTH = painted('cloth', (0.002, 0.007, 0.022), (0.006, 0.026, 0.074), (0.05, 0.14, 0.28), 0.9, vary=0.0, grain=(0.25, 0.25, 0.25), mottle=0.14)
# 正面を向いた宝石は、左上の面ほど明るくする
FACE = (-0.62, 0.70, 0.30)
GEM = crystal('gem', (0.002, 0.045, 0.20), (0.30, 0.90, 1.00), 1.35, FACE)
FIRE = crystal('fire', (0.32, 0.05, 0.004), (1.00, 0.72, 0.22), 1.7, FACE)
LEAF = crystal('leaf', (0.004, 0.16, 0.06), (0.45, 1.00, 0.55), 1.5, FACE)
VIOLET = crystal('violet', (0.10, 0.01, 0.30), (0.80, 0.50, 1.00), 1.8, FACE)
PALE = painted('pale', (0.16, 0.07, 0.015), (0.95, 0.66, 0.30), (1.00, 0.94, 0.74), 0.34, 0.45, edge=0.10, vary=0.05, mottle=0.1)
polar = lambda r, a: (r * math.cos(a), r * math.sin(a))


def chevrons(a, r, size, mat=GOLD, count=3, z=0.2):
    """放射の向きに重なる、山形の線（アール・デコの飾り）"""
    for i in range(count):
        s, far = size * (1 - i * 0.26), r - i * size * 0.30
        tip, left, right = polar(far + s * 0.62, a), polar(far, a + s / max(far, 0.1)), polar(far, a - s / max(far, 0.1))
        sweep('chevron', [((*left, z), 0.045, 0.05), ((*tip, z), 0.055, 0.05), ((*right, z), 0.045, 0.05)], mat, 0.008, side=(0, 0, 1))


def mark(cx, cy, size, z, mat):
    """標志のうさぎを、浮き彫りにする。白黒の絵の白い所だけを残す"""
    n = 220
    picture = bpy.data.images.load(rest[0])
    w, h = picture.size
    data = np.array(picture.pixels[:], np.float32).reshape(h, w, 4)[..., 0]
    data = ink.blur(data, max(1, round(w / 260)))
    grid = lambda i, j: data[min(h - 1, int(j / n * h)), min(w - 1, int(i / n * w))]
    verts = [(cx + (i / n - 0.5) * size, cy + (j / n - 0.5) * size, z + 0.10 * min(1, max(0, (grid(i, j) - 0.35) * 2.2))) for j in range(n + 1) for i in range(n + 1)]
    faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n) if grid(i + 0.5, j + 0.5) > 0.45]
    made = tag(mesh('mark', verts, faces, [mat], smooth=True), SOLID)
    thick = made.modifiers.new('thick', 'SOLIDIFY')
    thick.thickness = 0.10
    return made


def dial():
    ring('rim', 4.60, 5.00, -0.10, 0.42, GOLD, 160, round_=0.07)
    ring('lip', 4.50, 4.62, -0.10, 0.26, DIM, 160, round_=0.03)
    ring('band', 3.96, 4.52, -0.20, 0.02, NAVY, 160)
    ring('inner', 3.84, 3.98, -0.10, 0.24, GOLD, 160, round_=0.03)
    for k in range(60):
        a = math.tau * k / 60
        long_ = 0.13 if k % 5 else 0.24
        blocks('tick', [((*polar(3.60, a), -0.08), (long_, 0.028, 0.06), a, (0, 0))], DIM, 0.006, 0)
    # 左右へ広がる、刃のような翼
    for side in (-1, 1):
        for i, (low, tip, w) in enumerate((((3.6, -4.0), (7.9, 0.7), 0.52), ((4.25, -3.2), (8.1, 2.1), 0.48), ((4.75, -2.1), (7.9, 3.5), 0.43), ((5.05, -0.7), (7.3, 4.7), 0.36))):
            mid = ((low[0] + tip[0]) / 2 + 0.75, (low[1] + tip[1]) / 2 - 0.62)
            path = bow([(side * low[0], low[1], 0.0, w * 0.7, 0.16), (side * mid[0], mid[1], 0.16, w, 0.20), (side * (mid[0] + tip[0]) / 2 + side * 0.18, (mid[1] + tip[1]) / 2, 0.14, w * 0.6, 0.14), (side * tip[0], tip[1], 0.0, 0.01, 0.01)], 20)
            sweep('wing', path, NAVY if i % 2 else DIM, 0.02, side=(0, 0, 1))
            sweep('gilt', [((p[0], p[1] - t * 0.9, p[2] + 0.06), 0.07, 0.10) if t > 0.05 else ((p[0], p[1], p[2]), 0.01, 0.01) for p, t, _ in path], GOLD, 0.012, side=(0, 0, 1))
        stud(side * 5.0, 0, 0.42, 0.42, GEM, 4, 0, 1.7)
        rim('seat', [(side * 5.0 + x, y) for x, y in ((0.0, -1.02), (0.62, 0.0), (0.0, 1.02), (-0.62, 0.0))], 0.15, 0.1, 0.52, GOLD)
    # 上に大きな水晶、下に小さな水晶
    for y, s, long_ in ((5.35, 1.0, 1.75), (-5.05, 0.62, 1.5)):
        up = 1 if y > 0 else -1
        stud(0, y, 0.46, 0.62 * s, GEM, 6, math.pi / 2, long_)
        rim('seat', [(x * s, y + z_ * s) for x, z_ in ((0, -1.42), (0.80, -0.55), (0.80, 0.55), (0, 1.42), (-0.80, 0.55), (-0.80, -0.55))], 0.16 * s, 0.05, 0.60, GOLD)
        for side in (-1, 1):
            for i in range(3):
                a = math.pi / 2 * up + side * (0.20 + i * 0.085) * (1 if up > 0 else -1)
                tip = 1.75 - i * 0.42
                sweep('ray', bow([(*polar(4.75, a), 0.2, 0.13 * s, 0.10), (*polar(4.75 + tip * 0.55 * s, a), 0.26, 0.12 * s, 0.10), (*polar(4.75 + tip * s, a - side * 0.02), 0.2, 0.01, 0.01)], 8), GOLD if i % 2 == 0 else DIM, 0.012, side=(0, 0, 1))
    return (17.0, 14.4), (0, 0.55)


def wheel():
    ring('rim', 4.55, 4.78, -0.08, 0.30, GOLD, 192, round_=0.05)
    ring('rim', 4.18, 4.28, -0.08, 0.22, DIM, 192, round_=0.03)
    ring('band', 4.26, 4.57, -0.16, 0.02, NAVY, 192, round_=0)
    for k in range(48):
        a = math.tau * k / 48
        blocks('tooth', [((*polar(4.88, a), 0.08), (0.24, 0.27, 0.22), a, (0, 0))], GOLD if k % 6 == 0 else DIM, 0.02, 0)
        if k % 2:
            stud(*polar(4.42, a), 0.03, 0.055, GEM if k % 4 == 1 else GOLD, 4, a, part=GLOW if k % 4 == 1 else SOLID)
    # 円の内側に、星形に渡した細い金の線
    for step, r, w in ((5, 4.2, 0.030), (4, 4.2, 0.020)):
        for k in range(12):
            a, b = math.tau * k / 12, math.tau * (k + step) / 12
            sweep('ray', [((*polar(r, a), 0.05), w, 0.04), ((*polar(r, b), 0.05), w, 0.04)], DIM, 0.004, side=(0, 0, 1))
    for r0, r1, mat in ((2.62, 2.74, GOLD), (1.62, 1.70, DIM), (1.06, 1.24, GOLD)):
        ring('hoop', r0, r1, -0.05, 0.18, mat, 144, round_=0.02)
    for k in range(12):
        a = math.tau * k / 12
        chevrons(a, 3.72, 0.30, GOLD if k % 3 == 0 else DIM, 3, 0.12)
        ring('node', 0.10, 0.17, 0.0, 0.18, GOLD, 24, (*polar(2.18, a), 0), 0.012)
        if k % 3 == 0:
            stud(*polar(3.05, a), 0.14, 0.17, GEM, 4, a, 1.0)
            sweep('spoke', [((*polar(1.24, a), 0.1), 0.05, 0.05), ((*polar(2.62, a), 0.1), 0.05, 0.05)], GOLD, 0.01, side=(0, 0, 1))
    return (10.2, 10.2), (0, 0)


def lock():
    shape = [(-5.0, 0), (-4.35, -0.86), (4.35, -0.86), (5.0, 0), (4.35, 0.86), (-4.35, 0.86)]
    plate('face', shape, -0.2, 0.0, TEAL, 0.0)
    rim('rim', shape, 0.13, -0.2, 0.26, GOLD, 0.03)
    rim('line', shrink(shape, 0.24), 0.035, -0.1, 0.07, DIM, 0.006)
    for side in (-1, 1):
        stud(side * 4.94, 0, 0.22, 0.30, GEM, 4, 0, 1.25)
        rim('seat', [(side * 4.94 + x, y) for x, y in ((0, -0.58), (0.46, 0), (0, 0.58), (-0.46, 0))], 0.12, 0.0, 0.36, GOLD, 0.02)
        for up in (-1, 1):
            sweep('step', [((side * 4.30, up * 0.62, 0.05), 0.03, 0.05), ((side * 4.02, up * 0.40, 0.05), 0.03, 0.05), ((side * 4.02, 0, 0.05), 0.03, 0.05)], GOLD, 0.006, side=(0, 0, 1))
    return (11.0, 2.0), (0, 0)


def frame():
    a = 4.0
    box = [(-a, -a), (a, -a), (a, a), (-a, a)]
    rim('rim', box, 0.10, -0.1, 0.18, GOLD, 0.02)
    rim('line', shrink(box, 0.26), 0.035, -0.1, 0.06, DIM, 0.006)
    for sx in (-1, 1):
        for sy in (-1, 1):
            put = lambda x, y, z=0.12: (sx * (a - x), sy * (a - y), z)
            for i, (long_, off) in enumerate(((1.75, 0.0), (1.22, 0.20), (0.78, 0.40))):
                sweep('arm', [(put(off - 0.05, long_), 0.02, 0.05), (put(off - 0.05, off + 0.25), 0.07, 0.09), (put(off + 0.25, off - 0.05), 0.07, 0.09), (put(long_, off - 0.05), 0.02, 0.05)], GOLD if i != 1 else DIM, 0.012, side=(0, 0, 1))
            stud(*put(0.10, 0.10, 0.18), 0.24, GEM, 4, 0, 1.0)
            c = put(0.10, 0.10)
            rim('seat', [(c[0] + x, c[1] + y) for x, y in ((0, -0.42), (0.42, 0), (0, 0.42), (-0.42, 0))], 0.11, 0.0, 0.32, GOLD, 0.02)
    return (9.2, 9.2), (0, 0)


def hoop():
    ring('rim', 3.72, 4.15, -0.1, 0.40, GOLD, 96, round_=0.07)
    ring('lip', 3.55, 3.74, -0.1, 0.22, NAVY, 96, round_=0.02)
    ring('line', 3.46, 3.56, -0.1, 0.26, DIM, 96, round_=0.02)
    for a in (0, math.pi / 2, math.pi):
        for d in (-0.13, 0, 0.13):
            long_ = 0.62 if d == 0 else 0.36
            sweep('ray', [((*polar(4.05, a + d), 0.15), 0.14, 0.12), ((*polar(4.10 + long_, a + d), 0.12), 0.01, 0.01)], GOLD, 0.012, side=(0, 0, 1))
    stud(0, -4.15, 0.40, 0.46, GEM, 4, 0, 1.25)
    rim('seat', [(x, -4.15 + y) for x, y in ((0, -0.86), (0.72, 0), (0, 0.86), (-0.72, 0))], 0.17, 0.05, 0.54, GOLD, 0.03)
    return (10.4, 10.4), (0, 0)


def banner():
    w, top, end = 3.0, 6.3, -6.4
    N, M = 60, 40
    fold = lambda u, v: 0.20 * math.sin(v * 5.2 + u * 1.7) * (0.35 + 0.65 * u) + 0.10 * math.sin(v * 11 - u * 2.2) * u
    def sheet(name, lo, hi, shift, mat):
        verts, faces = [], []
        for i in range(N + 1):
            u = i / N
            for j in range(M + 1):
                v = (lo + (hi - lo) * j / M)
                y = top - u * (top - end) - (1.45 * (1 - abs(v)) * u ** 6)
                verts.append((v * w * (1 - 0.02 * u), y, fold(u, v) + shift))
        faces = [(i * (M + 1) + j, (i + 1) * (M + 1) + j, (i + 1) * (M + 1) + j + 1, i * (M + 1) + j + 1) for i in range(N) for j in range(M)]
        made = tag(mesh(name, verts, faces, [mat], smooth=True), SOLID)
        made.modifiers.new('thick', 'SOLIDIFY').thickness = 0.06
    sheet('cloth', -1, 1, 0, CLOTH)
    for lo, hi in ((-1.0, -0.94), (0.94, 1.0), (-0.89, -0.875), (0.875, 0.89)):
        sheet('trim', lo, hi, 0.05, GOLD)
    # 下の端の、金の縁
    for off, thick in ((0.0, 0.10), (0.34, 0.028)):
        path = []
        for j in range(33):
            v = -1 + 2 * j / 32
            path.append(((v * w * 0.98, end - 1.45 * (1 - abs(v)) + 0.06 + off, fold(1, v) + 0.10), thick, 0.06))
        sweep('hem', path, GOLD, 0.01, side=(0, 0, 1))
    sweep('rod', [((-3.7, top + 0.1, 0.25), 0.17, 0.17), ((3.7, top + 0.1, 0.25), 0.17, 0.17)], GOLD, 0.04, side=(0, 0, 1))
    for side in (-1, 1):
        stud(side * 3.95, top + 0.1, 0.35, 0.32, GEM, 4, 0, 1.4)
        rim('seat', [(side * 3.95 + x, top + 0.1 + y) for x, y in ((0, -0.62), (0.46, 0), (0, 0.62), (-0.46, 0))], 0.12, 0.1, 0.46, GOLD, 0.02)
        for q in (0.25, 0.75):
            blocks('loop', [((side * w * q, top + 0.08, 0.25), (0.34, 0.52, 0.52), 0, (0, 0))], DIM, 0.05, 0)
    return (9.0, 15.4), (0, -0.55)


def skill():
    """四角い枠の中に、色の違う魔法の光と、浮き彫りの物"""
    glow, deep = {'q': ((0.03, 0.42, 0.55), (0.002, 0.030, 0.065)), 'w': ((0.75, 0.30, 0.04), (0.060, 0.012, 0.004)), 'e': ((0.05, 0.42, 0.16), (0.002, 0.035, 0.022)), 'r': ((0.38, 0.12, 0.75), (0.022, 0.006, 0.065))}[kind]
    m = bpy.data.materials.new('back')
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    where, far, ramp_ = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeVectorMath'), n.new('ShaderNodeValToRGB')
    swirl, bend = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeVectorMath')
    swirl.inputs['Scale'].default_value, swirl.inputs['Distortion'].default_value = 0.42, 2.2
    far.operation, bend.operation = 'LENGTH', 'ADD'
    scale = n.new('ShaderNodeVectorMath')
    scale.operation = 'SCALE'
    scale.inputs['Scale'].default_value = 1.8
    link(where.outputs['Object'], swirl.inputs['Vector'])
    link(swirl.outputs['Color'], scale.inputs[0])
    link(where.outputs['Object'], bend.inputs[0])
    link(scale.outputs[0], bend.inputs[1])
    link(bend.outputs[0], far.inputs[0])
    size = n.new('ShaderNodeMath')
    size.operation, size.inputs[1].default_value = 'DIVIDE', 5.6
    link(far.outputs['Value'], size.inputs[0])
    link(size.outputs[0], ramp_.inputs[0])
    ramp_.color_ramp.elements[0].position, ramp_.color_ramp.elements[0].color = 0.12, (*(c * 1.6 for c in glow), 1)
    ramp_.color_ramp.elements[1].position, ramp_.color_ramp.elements[1].color = 0.92, (*deep, 1)
    ramp_.color_ramp.elements.new(0.45).color = (*(c * 0.45 for c in glow), 1)
    b = n['Principled BSDF']
    link(ramp_.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value, b.inputs['Base Color'].default_value = 1.0, (0, 0, 0, 1)
    box = [(-4, -4), (4, -4), (4, 4), (-4, 4)]
    plate('back', box, -1.2, -1.0, m, 0)
    rim('rim', box, 0.34, -1.0, 0.7, GOLD, 0.06)
    rim('lip', shrink(box, 0.34), 0.12, -1.0, 0.35, NAVY, 0.02)
    for sx in (-1, 1):
        for sy in (-1, 1):
            stud(sx * 3.83, sy * 3.83, 0.7, 0.30, GOLD, 4, 0, 1.0, SOLID)
    if kind == 'q':
        mark(0, 0.1, 6.3, 0.0, PALE)
    elif kind == 'w':
        path = bow([(-1.55, 1.05, 0, 0.46, 0.40), (-1.25, 2.20, 0, 0.52, 0.44), (0.05, 2.75, 0, 0.56, 0.46), (1.35, 2.15, 0, 0.58, 0.46), (1.45, 0.95, 0, 0.54, 0.44), (0.45, 0.05, 0, 0.48, 0.40), (0.05, -0.65, 0, 0.42, 0.36), (0.02, -1.15, 0, 0.30, 0.28)], 34)
        sweep('ask', path, PALE, 0.05, side=(0, 0, 1))
        stud(0.02, -2.25, 0.2, 0.66, FIRE, 4, 0, 1.12)
        for side in (-1, 1):
            for i in range(3):
                stud(side * (2.45 + 0.18 * i), -0.9 + i * 1.1, 0.0, 0.24 - i * 0.05, FIRE, 4, 0, 1.6)
    elif kind == 'e':
        body = bow([(-2.75, -1.75, 0, 0.55, 0.42), (-2.62, -0.35, 0, 1.00, 0.66), (-1.75, 0.55, 0, 1.12, 0.78), (0, 0.62, 0, 1.02, 0.80), (1.75, 0.55, 0, 1.12, 0.78), (2.62, -0.35, 0, 1.00, 0.66), (2.75, -1.75, 0, 0.55, 0.42)], 36)
        sweep('pad', body, NAVY, 0.10, side=(0, 0, 1))
        sweep('gilt', [((p[0] * 1.02, p[1] + a * 0.93, p[2] + 0.1), 0.13, 0.16) for p, a, b_ in body[8:28]], GOLD, 0.02, side=(0, 0, 1))
        for x, y in ((-0.95, -0.12), (0.95, -0.12)):
            ring('stick', 0.24, 0.50, 0.5, 0.95, GOLD, 32, (x, y, 0), 0.05)
            stud(x, y, 0.62, 0.26, NAVY, 12, 0, 1.0, SOLID)
        for dx, dy in ((0.40, 0), (-0.40, 0), (0, 0.40), (0, -0.40)):
            stud(2.0 + dx, 0.62 + dy, 0.78, 0.21, LEAF, 4, 0, 1.0)
            blocks('cross', [((-2.0 + dx * 0.72, 0.62 + dy * 0.72, 0.80), (0.32, 0.32, 0.26), 0, (0, 0))], GOLD, 0.04, 0)
        for i in range(5):
            stud(-1.9 + i * 0.95, 2.45 + 0.35 * math.cos(i - 2), 0, 0.22, LEAF, 4, 0, 1.6)
    else:
        for k in range(10):
            a = math.tau * k / 10
            blocks('tooth', [((*polar(2.42, a), -0.15), (0.72, 0.78, 0.55), a, (0, 0))], DIM, 0.08, 0)
        ring('gear', 1.45, 2.25, -0.5, 0.15, DIM, 60, round_=0.08)
        ring('gear', 1.10, 1.48, -0.5, 0.0, NAVY, 60, round_=0.04)
        turn = math.radians(-42)
        c, s = math.cos(turn), math.sin(turn)
        at = lambda x, y, z: (x * c - y * s, x * s + y * c, z)
        sweep('haft', [(at(0, -3.1, 0.6), 0.24, 0.26), (at(0, 1.6, 0.6), 0.22, 0.26)], NAVY, 0.04, side=(0, 0, 1))
        for y in (-3.0, -2.2, -1.4, 0.4):
            blocks('band', [(at(0, y, 0.6), (0.62, 0.20, 0.62), turn, (0, 0))], GOLD, 0.04, 0)
        blocks('head', [(at(0, 1.85, 0.7), (3.3, 1.45, 1.25), turn, (0, 0))], GOLD, 0.16, 0)
        blocks('face', [(at(sx * 1.62, 1.85, 0.7), (0.42, 1.75, 1.5), turn, (0, 0)) for sx in (-1, 1)], DIM, 0.10, 0)
        p = at(0, 1.85, 1.35)
        stud(p[0], p[1], p[2], 0.62, VIOLET, 4, turn, 1.0)
    return (8.0, 8.0), (0, 0)


wide_, centre = {'dial': dial, 'wheel': wheel, 'lock': lock, 'frame': frame, 'hoop': hoop, 'banner': banner}.get(kind, skill)()
kit.sky(((0.0, (0.02, 0.04, 0.06)), (0.35, (0.10, 0.15, 0.19)), (0.75, (0.80, 0.76, 0.66)), (1.0, (1.20, 1.05, 0.82))), 0.42)
lamp('SUN', 4.4, (1.0, 0.86, 0.62), (-5, 8, 6), (0, 0, 0), math.radians(6))
lamp('SUN', 0.9, (0.35, 0.65, 1.0), (7, -6, 5), (0, 0, 0), math.radians(12))
size = (wide * 2, round(wide * 2 * wide_[1] / wide_[0]))
ink.camera((centre[0], centre[1], 30), (centre[0], centre[1], 0), wide_[0], size)
bpy.context.scene.camera.rotation_euler = (0, 0, 0)
raw = out.replace('.png', '.exr')
ink.film(raw, 64)
finish(raw, out, wide, 5, 1.05)
