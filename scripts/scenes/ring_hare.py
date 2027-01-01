"""
ELDEN RING の世界の、赤い外套の兔（表紙の丘に立つ旅人を、前から見た姿）。頭巾の長い耳で、気持ちを表す。
外套と頭巾は、体の形に布を落として、しわを作る。長さは m、足もとが原点、正面が -y。
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import kit
from cloth import capsule, carve, drape, rims, union
from hextech import SOLID, painted, tag
from pelt import SIDES, ball, bar, coat, fur, loop, lump, moved, on_ball, smooth
from ring_kit import standing
from ring_skin import adder, mix, picture, ramp, sums

HEAD = (0.205, 0.190, 0.190)
# 外套の赤（くぼみ・面・角）
RED = ((0.028, 0.003, 0.005), (0.195, 0.013, 0.018), (0.43, 0.088, 0.068))


def velvet(m, amount=0.5, fine=26.0):
    """布の、ふちが淡く光る艶と、細かなよれ"""
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n['Principled BSDF']
    b.inputs['Sheen Weight'].default_value, b.inputs['Sheen Roughness'].default_value = amount, 0.45
    where, noise, relief = (n.new(f'ShaderNode{k}') for k in ('TexCoord', 'TexNoise', 'Bump'))
    noise.inputs['Scale'].default_value, noise.inputs['Detail'].default_value = fine, 4
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = 0.55, 0.012
    link(where.outputs['Object'], noise.inputs['Vector'])
    link(noise.outputs[0], relief.inputs['Height'])
    link(relief.outputs[0], b.inputs['Normal'])
    return m


def worn(m, muddy=0.0):
    """着古した厚い毛織：起毛のよれ・日に焼けて色の抜けた上の側・ぬれて乾いたしみ。muddy は、すそから上がった泥の高さ（m）"""
    add, b = adder(m), m.node_tree.nodes['Principled BSDF']
    here, colour = add('TexCoord', out='Object'), b.inputs['Base Color'].links[0].from_socket
    cloud = lambda scale, low, high, a=0.0, c=1.0: ramp(add, add('TexNoise', {'Vector': here, 'Scale': scale, 'Detail': 5.0}), low, high, a, c)
    up = ramp(add, add('SeparateXYZ', {0: add('NewGeometry', out='Normal')}, 2), -0.05, 0.85)
    colour = mix(add, sums(add, 'MULTIPLY', up, cloud(6.0, 0.38, 0.62, 0.20, 0.72)), colour, (0.300, 0.074, 0.058))
    colour = mix(add, cloud(3.7, 0.52, 0.66, 0.0, 0.70), colour, mix(add, 1.0, colour, (0.40, 0.36, 0.42), 'MULTIPLY'))
    if muddy:
        low = sums(add, 'ADD', add('SeparateXYZ', {0: here}, 2), sums(add, 'MULTIPLY', add('TexNoise', {'Vector': here, 'Scale': 9.0, 'Detail': 6.0}), -1.1 * muddy))
        colour = mix(add, ramp(add, low, 0.25 * muddy, -0.35 * muddy, 0.0, 0.88), colour, (0.105, 0.074, 0.043))
    nap = picture(add, 'felt', 'disp', add('VectorMath', {0: here, 3: 1 / 0.34}, operation='SCALE'), 0.3)
    link = m.node_tree.links.new
    link(colour, b.inputs['Base Color'])
    link(add('Bump', {'Strength': 0.65, 'Distance': 0.012, 'Height': nap, 'Normal': b.inputs['Normal'].links[0].from_socket}), b.inputs['Normal'])
    b.inputs['Sheen Tint'].default_value = (1.0, 0.50, 0.42, 1)
    return m


def dyes():
    return {
        'cloth': worn(velvet(painted('cloth', *RED, 0.92, edge=0.010, grime=0.50, vary=0.0, grain=(7, 7, 2.5), mottle=0.40))),
        'cloak': worn(velvet(painted('cloak', *RED, 0.92, edge=0.010, grime=0.50, vary=0.0, grain=(7, 7, 2.5), mottle=0.40)), 0.24),
        'twine': painted('twine', (0.060, 0.040, 0.022), (0.420, 0.300, 0.165), (0.62, 0.47, 0.29), 0.85, edge=0.003, grime=0.4, vary=0.15),
        'hem': velvet(painted('hem', (0.050, 0.022, 0.008), (0.330, 0.170, 0.055), (0.86, 0.56, 0.22), 0.62, 0.25, edge=0.008, grime=0.35, vary=0.0, grain=(18, 18, 18)), 0.2),
        'leather': painted('leather', (0.012, 0.008, 0.006), (0.090, 0.050, 0.030), (0.34, 0.20, 0.11), 0.55, edge=0.010, grime=0.5, vary=0.08, grain=(9, 9, 9), mottle=0.6),
        'strap': painted('strap', (0.006, 0.004, 0.003), (0.036, 0.021, 0.014), (0.19, 0.11, 0.06), 0.60, edge=0.008, grime=0.5, vary=0.0, grain=(9, 9, 9), mottle=0.4),
        'wool': velvet(painted('wool', (0.012, 0.014, 0.013), (0.085, 0.098, 0.082), (0.30, 0.31, 0.24), 0.95, edge=0.010, grime=0.5, vary=0.0, grain=(9, 9, 3)), 0.35),
        'linen': velvet(painted('linen', (0.030, 0.026, 0.022), (0.200, 0.170, 0.135), (0.50, 0.43, 0.33), 0.95, edge=0.010, grime=0.45, vary=0.05, grain=(12, 12, 4)), 0.3),
        'steel': painted('steel', (0.016, 0.016, 0.016), (0.130, 0.128, 0.122), (0.62, 0.56, 0.44), 0.36, 0.85, edge=0.008, vary=0.05),
        'gold': painted('gold', (0.100, 0.044, 0.010), (0.700, 0.400, 0.115), (1.00, 0.84, 0.48), 0.30, 0.9, edge=0.008, vary=0.05),
        'skin': painted('skin', (0.50, 0.46, 0.44), (0.80, 0.77, 0.72), (0.90, 0.87, 0.80), 1.0, edge=0.006, grime=0.2, vary=0.0, mottle=0.1),
        'pink': painted('pink', (0.26, 0.08, 0.10), (0.74, 0.32, 0.31), (0.96, 0.66, 0.58), 0.65, edge=0.010, grime=0.3, vary=0.0, mottle=0.1),
        'eye': painted('eye', (0.003, 0.003, 0.004), (0.016, 0.013, 0.012), (0.12, 0.10, 0.08), 0.20, edge=0.010, grime=0.1, vary=0.0, mottle=0.0),
        'thread': kit.light_material('thread', (1.0, 0.86, 0.60), 0.85),
        'mouth': painted('mouth', (0.04, 0.004, 0.006), (0.13, 0.014, 0.018), (0.30, 0.06, 0.05), 0.6, edge=0.01, grime=0.4, vary=0.0, mottle=0.0),
        'fur': coat('fur', (0.40, 0.37, 0.35), (0.97, 0.94, 0.87)),
    }


# 頭の真ん中から見た、右の耳の道すじと太さ
EARS = {
    'droop': (((0.085, 0.010, 0.130), (0.175, 0.012, 0.245), (0.272, 0.004, 0.215), (0.318, -0.008, 0.055), (0.305, -0.018, -0.130)), (0.046, 0.066, 0.078, 0.078, 0.036)),
    'up': (((0.080, 0.010, 0.130), (0.112, 0.022, 0.300), (0.138, 0.028, 0.460), (0.170, 0.010, 0.610)), (0.046, 0.066, 0.066, 0.026)),
    'fold': (((0.088, 0.000, 0.140), (0.128, -0.085, 0.215), (0.108, -0.212, 0.140), (0.082, -0.258, 0.030), (0.074, -0.250, -0.080)), (0.048, 0.064, 0.080, 0.080, 0.044)),
    'back': (((0.080, 0.020, 0.130), (0.125, 0.085, 0.245), (0.175, 0.165, 0.260), (0.225, 0.235, 0.180)), (0.046, 0.066, 0.070, 0.030)),
}


def ear(kind, s, grow=0.0):
    line, thick = EARS[kind]
    line = [np.array((x * s, y, z)) for x, y, z in line]
    flat = (1.0, 0.46) if kind == 'fold' else (1.0, 0.55)
    return [capsule(a, b, ra + grow, rb + grow, flat) for a, b, ra, rb in zip(line, line[1:], thick, thick[1:])]


def globe(grow, lift=0.0, back=0.0):
    r = [v + grow for v in HEAD]
    return ball('globe', (0, back, lift), 1, None, r)


def hood(m, kinds, seed):
    """耳まで包む頭巾。すこし大きい布をかぶせて、重さでしわを寄せる"""
    ears = lambda grow: [part for s, kind in zip(SIDES, kinds) for part in ear(kind, s, grow)]
    core = union([globe(0.014), *ears(0.0)], 0.018, 2)
    shell = union([globe(0.036, 0.006, 0.016), *ears(0.013), capsule((0, 0.08, 0.10), (0, 0.19, 0.06), 0.13, 0.05)], 0.0155, 4)
    carve(shell, lambda at: ((at[:, 1] < -0.02) & ((at[:, 0] / 0.146) ** 2 + ((at[:, 2] + 0.006) / 0.132) ** 2 < 1) & ((at[:, 1] > -0.232) if 'fold' in kinds else True)) | (at[:, 2] < -0.178))
    top = drape(shell, [core], frames=26, loose=0.075, bend=0.7, stiff=14, gap=0.006, themselves=False, steps=5, hits=2)
    round_ = top.modifiers.new('round', 'SUBSURF')
    round_.levels = round_.render_levels = 1
    rim = min((one for one in rims(top) if len(one) > 20), key=lambda one: np.mean(np.array(one)[:, 1]))
    rim = np.array(rim)
    for _ in range(4):
        rim = (np.roll(rim, 1, 0) + rim * 2 + np.roll(rim, -1, 0)) / 4
    smooth(top, m['cloth'])
    thick = top.modifiers.new('thick', 'SOLIDIFY')
    thick.thickness = 0.010
    # 顔の毛に埋もれないよう、金のふちは、すこし外へ、前へ出す
    rim = rim.mean(0) + (rim - rim.mean(0)) * 1.045 + (0, -0.010, 0)
    loop('hood-hem', [tuple(p) for p in rim[::3]], 0.0135, m['hem'], 8)
    core.hide_render = True
    # 右と左の布を縫い合わせた、まん中の縫い目。額から、うなじまで
    tree, heart = BVHTree.FromObject(top, bpy.context.evaluated_depsgraph_get()), Vector((0, 0.02, 0.0))
    found = [tree.ray_cast(heart + Vector((0, math.cos(a), math.sin(a))) * 0.5, -Vector((0, math.cos(a), math.sin(a)))) for a in np.linspace(math.radians(112), math.radians(-28), 60)]
    line = [(at, way) for at, way, *_ in found if at]
    bar('seam', [tuple(at + way * 0.001) for at, way in line], 0.0075, m['cloth'], 8)
    for at, way in line[1:-1:4]:
        side = Vector((1, 0.35, 0.0)).normalized() * 0.019
        bar('stitch', [tuple(at - side - way * 0.002), tuple(at + way * 0.011), tuple(at + side - way * 0.002)], 0.0066, m['twine'], 6)


def face(m, kind):
    """頭巾の中の顔。目は、標志と同じ、ばつの字のボタン"""
    r = tuple(v + 0.010 for v in HEAD)
    on = on_ball((0, 0, 0), r)
    skin = ball('head', (0, 0, 0), 1, m['skin'], HEAD)
    shut = kind in ('sleep', 'smile')
    # 毛を刈っておく所：目・鼻・口（笑うと、まぶたの弧は上へ、眠ると下へふくらむ）
    spots = [(s * 0.090, {'smile': 0.056, 'sleep': 0.026}.get(kind, 0.038), 0.056, 0.031 if shut else 0.054) for s in SIDES] + [(0, -0.028, 0.030, 0.024), (0, -0.078, 0.036, 0.030)]

    def bald(p):
        if p.y > 0.03:
            return 0.0
        near = min(math.hypot((p.x - x) / w, (p.z - z) / h) for x, z, w, h in spots)
        out = math.hypot(p.x / 0.158, (p.z + 0.006) / 0.146)
        # 頭巾のふちの外へは、はみ出させない
        return 0.0 if out > 1 else min(1.0, max(0.0, (near - 0.92) / 0.45)) * (0.55 + 0.45 * out * out) * (1 - 0.55 * min(1, max(0, (-0.070 - p.z) / 0.05)))

    cheek = lambda p: 0.75 * max(0.0, 1 - (min(math.hypot(p.x - s * 0.128, p.z + 0.038) for s in SIDES) / 0.048) ** 2)
    fur('face-fur', skin, m['fur'], 90000, 0.026, (0, 0.05, -1), bald, 0.42, cheek, 0.016, 5, 0.0011)
    for s in SIDES:
        p, way = on(s * 0.090, 0.040, 0.022)
        turn = way.to_track_quat('Z', 'Y')
        if shut:
            bend = -1 if kind == 'sleep' else 1
            bar('lid', [tuple(p + turn @ Vector((math.cos(a) * 0.042, bend * math.sin(a) * 0.030, 0.006))) for a in np.linspace(0.2, math.pi - 0.2, 11)], [0.004] + [0.0110] * 9 + [0.004], m['eye'])
            continue
        wide = 0.050 if kind == 'wide' else 0.043
        with moved(Matrix.Translation(p) @ turn.to_matrix().to_4x4()):
            eye = lump('eye', [capsule((0, 0, -0.012), (0, 0, 0.004), wide, wide)], m['eye'], 0.004, 2)
            eye.scale.z = 0.36
            for t in SIDES:
                q = wide * 0.46
                bar('cross', [(q * t, -q, 0.0165), (0, 0, 0.0195), (-q * t, q, 0.0165)], 0.0072, m['thread'], 6)
    p, _ = on(0, -0.026, 0.026)
    ball('nose', p, 0.021, m['pink'], (1.25, 0.8, 0.85))
    if kind == 'wide':
        p, way = on(0, -0.088, 0.010)
        ball('mouth', p, 0.026, m['mouth'], (0.85, 0.5, 1.15), way.to_track_quat('Y', 'Z').to_euler())
    elif kind == 'worry':
        bar('lip', [tuple(on(x, z, 0.026)[0]) for x, z in ((-0.042, -0.082), (-0.024, -0.070), (-0.008, -0.082), (0.010, -0.070), (0.026, -0.082), (0.042, -0.072))], [0.003, 0.006, 0.006, 0.006, 0.006, 0.003], m['eye'])
    else:
        for s in SIDES:
            bar('lip', [tuple(on(s * x, z, 0.026)[0]) for x, z in ((0, -0.048), (0.014, -0.064), (0.032, -0.064), (0.044, -0.052))], [0.004, 0.0062, 0.0062, 0.003], m['eye'])


def cloak(m, body, neck, foot, open_, wide, seed):
    """肩から垂れる外套。前だけ、open_（右と左の角度）で開ける。すそは、足もとの foot を真ん中に広がる"""
    around, down = 92, 46
    rng = np.random.default_rng(seed)
    phase = rng.uniform(0, math.tau, 6)
    (nx, ny, nz), (fx, fy), (left, right) = neck, foot, open_

    def place(u, v):
        t = -math.pi / 2 + right + (math.tau - left - right) * u
        k, s = min(1, v / 0.17), max(0, (v - 0.17) / 0.83)
        a = 0.086 + 0.142 * math.sin(k * math.pi / 2) + (wide[0] - 0.228) * s
        b = 0.080 + 0.112 * math.sin(k * math.pi / 2) + (wide[1] - 0.192) * s
        z = nz - 0.080 * (1 - math.cos(k * math.pi / 2)) - (nz - 0.092) * s
        ripple = 1 + 0.055 * s * sum(math.sin(t * n + phase[i]) for i, n in enumerate((3, 5, 7, 11, 16, 23))) / 2
        return nx + (fx - nx) * s + a * math.cos(t) * ripple, ny + (fy - ny) * s + b * math.sin(t) * ripple, z

    verts = [place(i / around, j / down) for j in range(down + 1) for i in range(around + 1)]
    n = around + 1
    # すそは、所々で裂けている（i は横、k は幅、j は、裂け目の深さ。どれも、ます目の数）
    tears = [(round(around * u) + rng.integers(-1, 2), k, j) for u, k, j in ((0.13, 2, 5), (0.31, 3, 8), (0.46, 2, 4), (0.58, 4, 6), (0.74, 2, 9), (0.88, 3, 5))]
    torn = lambda i, j: any(abs(i - at) <= k * (1 - (down - 1 - j) / deep) for at, k, deep in tears if down - 1 - j < deep)
    cells = [(i, j) for j in range(down) for i in range(around) if not torn(i, j)]
    faces = [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for i, j in cells]
    marks = [1 if j >= down - 2 or i < 1 or i >= around - 1 else 0 for i, j in cells]
    sheet = kit.mesh('cloak', verts, faces, [m['cloak'], m['hem']], True, marks)
    made = drape(sheet, [body], frames=44, loose=0.02, bend=1.0, stiff=15, pinned=lambda at: np.clip((at[:, 2] - nz + 0.014) / 0.012, 0, 1), floor=0.0, gap=0.008, steps=5, hits=2)
    round_ = made.modifiers.new('round', 'SUBSURF')
    round_.levels = round_.render_levels = 2
    made['part'] = 3
    thick = made.modifiers.new('thick', 'SOLIDIFY')
    thick.thickness, thick.offset = 0.010, 1
    # 首に巻いた、たるんだ布
    for low, r, fat in ((0.004, 0.128, 0.050), (0.046, 0.112, 0.042)):
        ring = [(nx + math.cos(a) * r, ny - 0.012 + math.sin(a) * r * 0.95, nz + low + 0.012 * math.sin(a * 2 + low * 90) - 0.020 * max(0, -math.sin(a))) for a in np.linspace(0, math.tau, 36, endpoint=False)]
        loop('cowl', ring, [fat * (1 + 0.20 * math.sin(k * 0.8 + low * 70) * math.sin(k * 0.31)) for k in range(36)], m['cloth'], 14)
    ball('brooch', (nx, ny - 0.170, nz - 0.030), 0.030, m['gold'], (1, 0.5, 1))
    ball('stone', (nx, ny - 0.184, nz - 0.030), 0.016, m['mouth'], (1, 0.6, 1))


def arm(m, points, paw=True, finger=None, seed=1):
    """そで・革のこて・毛の手。points は（肩・ひじ・手首）。finger は、立てた指の先"""
    a, b, c = (np.array(p, float) for p in points)
    way = (c - b) / np.linalg.norm(c - b)
    lump('sleeve', [capsule(a, b, 0.056, 0.050), capsule(b, c, 0.052, 0.044)], m['linen'], 0.009, 2)
    lump('bracer', [capsule(b + (c - b) * 0.36, c - way * 0.004, 0.052, 0.049)], m['leather'], 0.006, 2)
    for k in (0.50, 0.80):
        at = b + (c - b) * k
        side = np.cross(way, (0.1, 0.2, 1.0))
        side /= np.linalg.norm(side)
        over = np.cross(way, side)
        loop('strap', [tuple(at + (side * math.cos(t) + over * math.sin(t)) * 0.053) for t in np.linspace(0, math.tau, 18, endpoint=False)], 0.0065, m['gold'], 6)
    if paw:
        hand = c + way * 0.050
        parts = [capsule(c, hand, 0.043, 0.052)]
        if finger is not None:
            parts.append(capsule(hand, finger, 0.030, 0.020))
        skin = lump('paw', parts, m['skin'], 0.007, 2)
        fur('paw-fur', skin, m['fur'], 14000, 0.018, tuple(way), stand=0.45, clumps=0.014, seed=seed, thick=0.0012)


def outfit(m, hip, chest, sit):
    """外套の下：ひだのある胴着・たすきの革帯・腰の袋・布を巻いた足"""
    up = chest - hip
    around, rows = 84, 26
    verts = []
    for j in range(rows + 1):
        v = j / rows
        # 上の 6 割が胴、その下が、腰から広がるすそ
        k = min(1, v / 0.62)
        loose = max(0, (v - 0.62) / 0.38)
        at = chest + (0, 0, 0.030) - up * k * (0.72 if not sit else 0.86) - np.array((0, 0, 0.165 if not sit else 0.050)) * loose
        r = 0.094 + 0.046 * math.sin(k * 1.9) + (0.060 if not sit else 0.030) * loose ** 0.8
        for i in range(around):
            a = math.tau * i / around
            fold = 1 + 0.018 * k * math.sin(a * 9 + v * 5) + loose * (0.075 * math.sin(a * 11 + 0.7) + 0.040 * math.sin(a * 23 + 2.0))
            verts.append((at[0] + math.cos(a) * r * fold, at[1] + math.sin(a) * r * 0.90 * fold, at[2] + 0.006 * loose * math.sin(a * 5)))
    faces = [(j * around + i, (j + 1) * around + i, (j + 1) * around + (i + 1) % around, j * around + (i + 1) % around) for j in range(rows) for i in range(around)]
    coat_ = tag(kit.mesh('tunic', verts, faces, [m['wool'], m['hem']], True, [1 if j == rows - 1 else 0 for j in range(rows) for _ in range(around)]), SOLID)
    coat_.modifiers.new('thick', 'SOLIDIFY').thickness = 0.008
    waist = chest + (0, 0, 0.030) - up * (0.72 if not sit else 0.86)
    ring = lambda r, z, n=30: [(waist[0] + math.cos(a) * r, waist[1] + math.sin(a) * r * 0.92, waist[2] + z) for a in np.linspace(0, math.tau, n, endpoint=False)]
    for z in (-0.013, 0.013):
        loop('belt', ring(0.149, z), 0.0165, m['leather'], 8)
    standing('buckle', [((waist[0], waist[1] - 0.156, waist[2]), (0.066, 0.020, 0.058), 0)], 0, m['gold'], 0.008, 0)
    standing('hole', [((waist[0], waist[1] - 0.164, waist[2]), (0.034, 0.012, 0.030), 0)], 0, m['leather'], 0.004, 0)
    # 肩から腰へ、たすきに掛けた革帯
    line = []
    for u in np.linspace(0, 1, 12):
        x, z = -0.100 + 0.205 * u, 0.045 - (up[2] * 0.80 + 0.02) * u
        line.append((chest[0] + x, chest[1] - 0.006 - math.sqrt(max(0.001, 0.142 ** 2 - x * x)) * 0.94 - up[1] * u, chest[2] + z))
    for d in (-0.012, 0.012):
        bar('baldric', [(x + d * 0.7, y - 0.002, z + d) for x, y, z in line], 0.0125, m['leather'], 8)
    for p in line[2:-1:2]:
        ball('stud', (p[0], p[1] - 0.013, p[2]), 0.0078, m['gold'])
    # 腰の袋
    x = waist[0] - 0.128
    ball('pouch', (x, waist[1] - 0.108, waist[2] - 0.058), 0.050, m['leather'], (1.0, 0.72, 1.05))
    ball('flap', (x, waist[1] - 0.116, waist[2] - 0.034), 0.048, m['leather'], (1.06, 0.72, 0.52))
    ball('button', (x, waist[1] - 0.153, waist[2] - 0.050), 0.011, m['gold'])
    for s in SIDES:
        if sit:
            lump('leg', [capsule((s * 0.075, 0.0, 0.125), (s * 0.150, -0.235, 0.215), 0.074, 0.062), capsule((s * 0.150, -0.235, 0.215), (s * 0.120, -0.300, 0.075), 0.060, 0.050)], m['wool'], 0.010, 2)
            knee, foot = np.array((s * 0.150, -0.238, 0.205)), np.array((s * 0.120, -0.302, 0.080))
        else:
            lump('leg', [capsule((s * 0.074, 0.01, 0.36), (s * 0.088, 0.0, 0.10), 0.070, 0.050)], m['wool'], 0.010, 2)
            knee, foot = np.array((s * 0.082, 0.004, 0.215)), np.array((s * 0.090, 0.0, 0.085))
        # すねに巻いた布
        for k in range(7):
            at = knee + (foot - knee) * k / 6
            loop('wrap', [(at[0] + math.cos(a) * 0.056, at[1] + math.sin(a) * 0.056, at[2] + 0.010 * math.cos(a + k)) for a in np.linspace(0, math.tau, 18, endpoint=False)], 0.0125, m['linen'], 7)
        toe = np.array((s * 0.120, -0.345, 0.0) if sit else (s * 0.096, -0.050, 0.0))
        # 先のまるい革の長靴。底は、一段張り出した厚い革
        lump('boot', [capsule(tuple(toe + (0, 0.052, 0.060)), tuple(toe + (0, -0.046, 0.052)), 0.050, 0.052), capsule(tuple(toe + (0, 0.050, 0.05)), tuple(toe + (0, 0.048, 0.125)), 0.050, 0.055)], m['leather'], 0.007, 2)
        lump('sole', [capsule(tuple(toe + (0, 0.054, 0.016)), tuple(toe + (0, -0.050, 0.016)), 0.057, 0.061, (1, 0.28))], m['strap'], 0.006, 2)
        bar('instep', [(toe[0] + math.cos(a) * 0.054, toe[1] - 0.004 - 0.014 * math.sin(a), 0.052 + math.sin(a) * 0.056) for a in np.linspace(0.05, math.pi - 0.05, 12)], 0.0085, m['strap'], 7)
        ball('clasp', (toe[0], toe[1] - 0.024, 0.108), 0.0125, m['gold'], (1.2, 0.6, 1.0))
        loop('cuff', [(toe[0] + math.cos(a) * 0.058, toe[1] + 0.048 + math.sin(a) * 0.058, 0.118) for a in np.linspace(0, math.tau, 18, endpoint=False)], 0.0105, m['leather'], 7)


def sword(m, lean=0.62, up=0.0):
    """背負った大剣。肩の向こうに、柄がのぞく"""
    put = lambda u: (math.sin(lean) * u - 0.05, 0.215, 0.46 + up + math.cos(lean) * u)
    standing('blade', [(put(0.0), (0.105, 0.030, 0.92), -lean)], 0, m['steel'], 0.010, 0)
    standing('fuller', [(put(0.0), (0.030, 0.036, 0.90), -lean)], 0, m['leather'], 0.006, 0)
    standing('guard', [(put(0.49), (0.30, 0.050, 0.044), -lean)], 0, m['gold'], 0.012, 0)
    bar('grip', [put(0.50), put(0.72)], 0.0195, m['leather'], 10)
    for k in range(6):
        ball('wrap', put(0.525 + k * 0.034), 0.0225, m['linen'], (1, 1, 0.42), (0, lean, 0))
    ball('pommel', put(0.745), 0.036, m['gold'])


both = lambda *points: [tuple((x * s, y, z) for x, y, z in points) for s in SIDES]
# 頭は（場所, （うなずき・ふり向き・かしげ）度）。arms は（向かって左, 右）の（肩・ひじ・手首）
POSES = {
    # 小さな祝福のそばで、うたた寝
    'nap': dict(sit=True, head=((0.0, -0.095, 0.625), (24, 0, 11)), ears=('droop', 'droop'), face='sleep', arms=both((0.120, -0.040, 0.440), (0.205, -0.150, 0.330), (0.095, -0.270, 0.300))),
    'start': dict(sit=True, head=((0.0, -0.030, 0.705), (-9, 0, 0)), ears=('up', 'up'), face='wide', arms=both((0.120, -0.040, 0.450), (0.225, -0.165, 0.420), (0.215, -0.225, 0.560)), open_=(1.05, 1.05)),
    'hide': dict(sit=True, head=((0.0, -0.075, 0.655), (12, 0, 0)), ears=('fold', 'fold'), face='worry', arms=both((0.120, -0.050, 0.450), (0.245, -0.205, 0.450), (0.190, -0.325, 0.580)), open_=(1.1, 1.1)),
    'hush': dict(head=((0.0, -0.040, 0.965), (6, -8, 7)), ears=('droop', 'back'), face='calm', arms=[((-0.125, -0.02, 0.69), (-0.20, -0.06, 0.52), (-0.13, -0.19, 0.44)), ((0.125, -0.04, 0.69), (0.205, -0.19, 0.60), (0.075, -0.290, 0.715))], finger=(None, (0.018, -0.300, 0.865)), open_=(0.7, 1.1)),
    'point': dict(head=((0.0, -0.030, 0.965), (2, 24, -5)), ears=('droop', 'up'), face='calm', arms=[((-0.125, -0.02, 0.69), (-0.21, -0.05, 0.52), (-0.15, -0.19, 0.46)), ((0.125, -0.03, 0.70), (0.275, -0.13, 0.66), (0.415, -0.20, 0.70))], finger=(None, (0.580, -0.285, 0.735)), open_=(0.7, 1.75)),
    'cheer': dict(head=((0.0, -0.010, 0.975), (-12, 0, 0)), ears=('up', 'up'), face='smile', arms=both((0.125, -0.020, 0.715), (0.265, -0.090, 0.810), (0.305, -0.120, 1.000)), open_=(1.2, 1.2), lift=0.10),
    'bow': dict(head=((0.0, -0.300, 0.780), (34, 0, 0)), ears=('droop', 'droop'), face='smile', arms=[((-0.125, -0.13, 0.63), (-0.215, -0.22, 0.49), (-0.050, -0.285, 0.435)), ((0.125, -0.12, 0.63), (0.270, -0.02, 0.56), (0.400, 0.02, 0.62))], open_=(0.95, 1.5), neck=(0, -0.160, 0.690)),
    # 表紙の丘に立って、大樹を見上げる旅人（場面の中に、うしろ姿で置く）
    'watch': dict(head=((0.0, -0.01, 1.000), (-12, 8, 5)), ears=('up', 'droop'), face=None, arms=both((0.125, -0.02, 0.69), (0.200, -0.10, 0.55), (0.100, -0.19, 0.50)), open_=(0.45, 0.45)),
    'back': dict(sit=True, head=((0.0, -0.020, 0.680), (-4, 0, 6)), ears=('droop', 'up'), face=None, arms=both((0.120, -0.040, 0.440), (0.205, -0.150, 0.330), (0.095, -0.270, 0.300)), open_=(0.5, 0.5), turn=180),
}


def hare(pose):
    p, m = POSES[pose], dyes()
    sit = p.get('sit', False)
    neck = p.get('neck', (0, 0.0, 0.485 if sit else 0.745))
    lean = np.array(neck, float)
    legs = []
    for s in SIDES:
        if sit:
            legs += [capsule((s * 0.075, 0.0, 0.125), (s * 0.150, -0.235, 0.225), 0.078, 0.066), capsule((s * 0.150, -0.235, 0.225), (s * 0.120, -0.290, 0.065), 0.062, 0.052)]
        else:
            legs.append(capsule((s * 0.074, 0.01, 0.36), (s * 0.090, 0.0, 0.07), 0.074, 0.056))
    hip = (0, 0.045, 0.130) if sit else (0, 0.025, 0.350)
    chest = tuple(lean + (0, 0.010, -0.085))
    trunk = [capsule(hip, chest, 0.132, 0.112, (1.0, 0.88)), capsule(tuple(lean + (-0.105, 0.0, -0.055)), tuple(lean + (0.105, 0.0, -0.055)), 0.066, 0.066), capsule(tuple(lean + (0, 0, -0.06)), tuple(lean + (0, -0.02, 0.10)), 0.070, 0.070)]
    sleeves = [capsule(a, b, 0.060, 0.056) for one in p['arms'] for a, b in zip(one, one[1:])]
    body = union([*trunk, *legs, *sleeves], 0.022, 2)
    cloak(m, body, neck, (0, -0.075) if sit else (0, 0.0), p.get('open_', (0.62, 0.62)), (0.500, 0.480) if sit else (0.390, 0.350), len(pose))
    body.hide_render = True
    # うしろ姿では、外套の下は見えない（組むと、布から突き出す）
    if p['face']:
        outfit(m, np.array(hip), np.array(chest), sit)
    for one, tip, k in zip(p['arms'], p.get('finger', (None, None)), (3, 4)):
        arm(m, one, True, tip, k)
    if not sit:
        sword(m)
    place, (nod, look, tip) = p['head'][0], p['head'][1]
    head = Matrix.Translation(place) @ Matrix.Rotation(math.radians(look), 4, 'Z') @ Matrix.Rotation(math.radians(nod), 4, 'X') @ Matrix.Rotation(math.radians(tip), 4, 'Y')
    with moved(head):
        hood(m, p['ears'], 3)
        if p['face']:
            face(m, p['face'])
    # 耳を立てた姿は、上に余分に取る
    tall = 'up' in p['ears']
    return (1.72 if tall else 1.50), (0, 0, (0.60 if tall else 0.47) if sit else (0.79 if tall else 0.66)), p.get('turn', 0)
