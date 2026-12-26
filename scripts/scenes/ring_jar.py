"""
ELDEN RING の世界の、手足の生えた大きな壺。取っ手が、兔の耳の形をしている。
素焼きの肌に、肩から流れた深い緑の釉薬、割れ目を金で継いだ跡、首に巻いた縄。土にはまっていた下のほうは、泥だらけ。
長さは m、壺の底が原点、正面（顔のある側）が -y。
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

import kit
from cloth import capsule
from hextech import SOLID, painted, tag
from pelt import SIDES, ball, bar, loop, lump, moved

# 壺の横顔：（半径, 高さ）
OUTLINE = [(0.0, 0.0), (0.205, 0.0), (0.262, 0.018), (0.345, 0.095), (0.440, 0.215), (0.512, 0.360), (0.545, 0.525), (0.535, 0.690), (0.478, 0.850), (0.380, 0.965), (0.292, 1.030), (0.262, 1.075), (0.270, 1.125), (0.322, 1.170), (0.345, 1.205), (0.330, 1.232), (0.278, 1.222), (0.250, 1.170)]


def clay(name, dirt, glaze=True):
    """素焼き。dirt より下は、泥をかぶっている。glaze は、肩から垂れた釉薬"""
    m = painted(name, (0.050, 0.022, 0.012), (0.330, 0.150, 0.078), (0.68, 0.40, 0.22), 0.88, edge=0.022, grime=0.55, vary=0.0, grain=(5, 5, 5), mottle=0.55)
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n['Principled BSDF']
    base = b.inputs['Base Color'].links[0].from_socket
    where, split = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ')
    link(where.outputs['Object'], split.inputs[0])

    def noise(scale, detail=3.0, stretch=(1, 1, 1)):
        one, sized = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMapping')
        sized.inputs['Scale'].default_value = stretch
        one.inputs['Scale'].default_value, one.inputs['Detail'].default_value = scale, detail
        link(where.outputs['Object'], sized.inputs[0])
        link(sized.outputs[0], one.inputs['Vector'])
        return one.outputs[0]

    def maths(kind, a, c):
        one = n.new('ShaderNodeMath')
        one.operation = kind
        for k, v in enumerate((a, c)):
            if isinstance(v, (int, float)):
                one.inputs[k].default_value = v
            else:
                link(v, one.inputs[k])
        return one.outputs[0]

    def ramp(x, lo, hi, a=0.0, c=1.0):
        one = n.new('ShaderNodeMapRange')
        one.interpolation_type = 'SMOOTHSTEP'
        for key, value in (('From Min', lo), ('From Max', hi), ('To Min', a), ('To Max', c)):
            one.inputs[key].default_value = value
        link(x, one.inputs[0])
        return one.outputs[0]

    def mix(a, c, f):
        one = n.new('ShaderNodeMix')
        one.data_type = 'RGBA'
        for key, v in (('A', a), ('B', c)):
            if isinstance(v, tuple):
                one.inputs[key].default_value = (*v, 1)
            else:
                link(v, one.inputs[key])
        link(f, one.inputs['Factor'])
        return one.outputs['Result']

    rough = None
    height = maths('MULTIPLY', noise(38, 5), 0.5)
    if glaze:
        # 釉薬のふちは、ところどころ、しずくの形に長く垂れる
        runs = maths('ADD', split.outputs['Z'], maths('MULTIPLY', noise(3.4, 1.0, (1, 1, 0.10)), 0.62))
        mask = ramp(runs, 1.125, 1.142)
        deep = mix((0.010, 0.034, 0.026), (0.052, 0.128, 0.082), ramp(noise(9, 3, (1, 1, 0.25)), 0.35, 0.65))
        base = mix(base, deep, mask)
        rough = mask
        # 釉薬は、肌より一段ふくらむ
        height = maths('ADD', maths('MULTIPLY', height, ramp(runs, 1.10, 1.15, 1.0, 0.12)), maths('MULTIPLY', ramp(runs, 1.118, 1.160), 1.6))
    mud = ramp(maths('ADD', split.outputs['Z'], maths('MULTIPLY', noise(6, 4), 0.34)), dirt + 0.20, dirt + 0.06)
    base = mix(base, mix((0.030, 0.022, 0.014), (0.115, 0.082, 0.046), ramp(noise(14, 4), 0.3, 0.7)), mud)
    link(base, b.inputs['Base Color'])
    if rough is not None:
        dry = ramp(mud, 0.0, 0.6, 0.13, 0.9)
        one = n.new('ShaderNodeMix')
        link(rough, one.inputs['Factor'])
        one.inputs['A'].default_value = 0.86
        link(dry, one.inputs['B'])
        link(one.outputs['Result'], b.inputs['Roughness'])
    height = maths('ADD', height, maths('MULTIPLY', maths('MULTIPLY', mud, noise(24, 5)), 1.3))
    relief = n.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = 0.8, 0.014
    link(height, relief.inputs['Height'])
    link(relief.outputs[0], b.inputs['Normal'])
    return m


def dyes(dirt):
    return {
        'clay': clay('clay', dirt),
        'limb': clay('limb', -9, False),
        'gold': painted('gold', (0.110, 0.050, 0.012), (0.780, 0.460, 0.130), (1.00, 0.86, 0.50), 0.26, 0.92, edge=0.006, vary=0.0),
        'rope': painted('rope', (0.040, 0.026, 0.012), (0.270, 0.190, 0.095), (0.62, 0.48, 0.27), 0.95, edge=0.008, grime=0.6, vary=0.10, grain=(30, 30, 30)),
        'lid': painted('lid', (0.018, 0.018, 0.016), (0.150, 0.142, 0.122), (0.42, 0.38, 0.30), 0.9, edge=0.015, grime=0.5, vary=0.0, grain=(6, 6, 6), mottle=0.7),
        'dark': painted('dark', (0.006, 0.004, 0.003), (0.030, 0.018, 0.012), (0.12, 0.07, 0.04), 0.7, edge=0.006, vary=0.0),
        'pale': painted('pale', (0.20, 0.13, 0.07), (0.72, 0.56, 0.36), (0.95, 0.82, 0.58), 0.8, edge=0.006, vary=0.0),
        'seal': painted('seal', (0.060, 0.006, 0.006), (0.330, 0.030, 0.024), (0.75, 0.26, 0.16), 0.38, edge=0.008, vary=0.0),
    }


def radius(z):
    r, h = zip(*OUTLINE[1:15])
    return float(np.interp(z, h, r))


def on(a, z, lift=0.0):
    """壺の肌の上の点。a は、正面（-y）から右へ測った角度"""
    r = radius(z) + lift
    return Vector((math.sin(a) * r, -math.cos(a) * r, z))


def pot(m):
    around, line = 120, []
    # 角のない横顔にする
    p = np.array(OUTLINE)
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for f in np.linspace(0, 1, 5, endpoint=False):
            line.append(0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    line.append(p[-1])
    verts = []
    for r, z in line:
        for k in range(around):
            a = math.tau * k / around
            # ろくろの、わずかなゆがみと、指の跡
            hand = 1 + 0.010 * math.sin(a * 2 + z * 3) + 0.006 * math.sin(a * 3 - z * 7) + 0.0035 * math.sin(z * 95)
            verts.append((max(r, 0) * hand * math.cos(a), max(r, 0) * hand * math.sin(a), z))
    n = len(line)
    faces = [(j * around + k, j * around + (k + 1) % around, (j + 1) * around + (k + 1) % around, (j + 1) * around + k) for j in range(n - 1) for k in range(around)]
    tag(kit.mesh('pot', verts, faces, [m['clay']], True), SOLID)
    # ふた：石の丸い板を、縄で十字に縛って、封をしてある
    ball('lid', (0, 0, 1.215), 1, m['lid'], (0.272, 0.272, 0.052))
    for t in (0.4, 0.4 + math.pi / 2):
        cord(m, [(math.cos(t) * x, math.sin(t) * x, 1.215 + 0.060 * math.sqrt(max(0, 1 - (x / 0.30) ** 2)) - 0.9 * max(0, abs(x) - 0.285)) for x in np.linspace(-0.335, 0.335, 24)], 0.016)
    ball('seal', (0, 0, 1.280), 0.062, m['seal'], (1, 1, 0.42))
    # 首の縄。二重に巻き、右の前に結び目
    for z in (1.062, 1.098):
        cord(m, [tuple(on(a, z, 0.016)) for a in np.linspace(0, math.tau, 64)], 0.021)
    knot = on(0.95, 1.075, 0.040)
    ball('knot', knot, 0.043, m['rope'], (1.1, 0.8, 0.9))
    for d, long_ in ((-0.035, 0.20), (0.040, 0.26)):
        tail = [tuple(knot + Vector((d * u * 1.6, -0.030 * u, -0.02 - long_ * u + 0.02 * math.sin(u * 5)))) for u in np.linspace(0, 1, 9)]
        tail = [tuple(Vector((x, y, z)) if math.hypot(x, y) > radius(z) + 0.012 else on(math.atan2(x, -y), z, 0.016)) for x, y, z in tail]
        cord(m, tail, 0.014)
        ball('end', tail[-1], 0.024, m['rope'], (1, 1, 1.3))


def cord(m, line, thick):
    """よった縄：2 本のひもを、らせんにからめる"""
    line = [Vector(p) for p in line]
    total = sum((b - a).length for a, b in zip(line, line[1:]))
    steps = max(12, int(total / 0.012))
    walk, marks = 0.0, [0.0]
    for a, b in zip(line, line[1:]):
        walk += (b - a).length
        marks.append(walk)
    at = [Vector([float(np.interp(s, marks, [p[k] for p in line])) for k in range(3)]) for s in np.linspace(0, total, steps)]
    for start in (0, math.pi):
        path = []
        for i, p in enumerate(at):
            way = (at[min(i + 1, steps - 1)] - at[max(i - 1, 0)]).normalized()
            side = way.cross(Vector((0.31, 0.22, 0.92))).normalized()
            t = start + i * 0.012 / thick * 1.05
            path.append(tuple(p + (side * math.cos(t) + way.cross(side) * math.sin(t)) * thick * 0.50))
        bar('cord', path, thick * 0.62, m['rope'], 7)


def marks(m):
    """肌の飾り：刻んだ帯・駆ける兔の代わりの、耳の形の連なり・金で継いだ割れ目"""
    for z, thick in ((0.800, 0.0125), (0.765, 0.0085), (0.335, 0.0110)):
        loop('band', [tuple(on(a, z, 0.004)) for a in np.linspace(0, math.tau, 90, endpoint=False)], thick, m['clay'], 7)
    count = 20
    for k in range(count):
        a = math.tau * (k + 0.5) / count
        for s in SIDES:
            bar('ears', [tuple(on(a + s * x, z, 0.004)) for x, z in ((0.018, 0.665), (0.048, 0.700), (0.052, 0.740))], [0.006, 0.0125, 0.005], m['pale'], 7)
        ball('dot', on(a, 0.645, 0.004), 0.014, m['pale'], (1, 1, 1))
    for path in ([(2.55, 0.790), (2.66, 0.735), (2.60, 0.660), (2.76, 0.585), (2.71, 0.500), (2.86, 0.425)], [(2.76, 0.585), (2.93, 0.605), (3.05, 0.560)], [(2.60, 0.660), (2.46, 0.625), (2.40, 0.560)],
                 [(-0.95, 0.775), (-0.86, 0.700), (-0.93, 0.625), (-0.80, 0.545), (-0.84, 0.470)], [(-0.80, 0.545), (-0.66, 0.520)]):
        bar('seam', [tuple(on(a, z, 0.002)) for a, z in path], [0.004] + [0.0088] * (len(path) - 2) + [0.003], m['gold'], 7)


def back(m):
    """背中の大きな印：渦を巻く、兔のしっぽ"""
    line = []
    for u in np.linspace(0, 1, 46):
        t, r = u * 3.1 * math.tau, 0.018 + 0.125 * u
        line.append(tuple(on(math.pi + math.cos(t) * r / radius(0.52), 0.520 + math.sin(t) * r, 0.003)))
    bar('whirl', line, [0.0085 + 0.006 * u for u in np.linspace(0, 1, 46)], m['pale'], 7)


def features(m, kind='calm'):
    """顔：標志と同じ、ばつの字の目。素焼きに、溝を彫ってある"""
    for s in SIDES:
        p = on(s * 0.30, 0.565, 0.002)
        way = Vector((math.sin(s * 0.30), -math.cos(s * 0.30), 0.02)).normalized()
        turn = way.to_track_quat('Z', 'Y')
        with moved(Matrix.Translation(p) @ turn.to_matrix().to_4x4()):
            if kind == 'smile':
                bar('lid', [(math.cos(a) * 0.066, math.sin(a) * 0.052 - 0.015, 0.008) for a in np.linspace(0.15, math.pi - 0.15, 11)], [0.005] + [0.0155] * 9 + [0.005], m['dark'])
                continue
            eye = lump('eye', [capsule((0, 0, -0.010), (0, 0, 0.004), 0.070, 0.070)], m['dark'], 0.005, 2)
            eye.scale.z = 0.24
            for t in SIDES:
                bar('cross', [(0.036 * t, -0.036, 0.0180), (0, 0, 0.0200), (-0.036 * t, 0.036, 0.0180)], 0.0100, m['pale'], 6)
    ball('nose', on(0, 0.478, 0.006), 0.027, m['seal'], (1.3, 0.7, 0.85))
    for s in SIDES:
        bar('lip', [tuple(on(s * x, z, 0.004)) for x, z in ((0.0, 0.445), (0.045, 0.418), (0.105, 0.420), (0.140, 0.442))], [0.005, 0.0095, 0.0095, 0.004], m['dark'])


def handles(m, perk=0.0):
    """兔の耳の形をした、2 つの取っ手。perk は、立ち具合"""
    for s, tip in zip(SIDES, ((0.300, 0.02, 1.690), (0.430, -0.02, 1.520 + 0.12 * perk))):
        line = [np.array(q, float) for q in ((s * 0.215, 0, 1.170), (s * 0.262, 0.0, 1.350), (s * (tip[0] - 0.02), tip[1], tip[2] - 0.12), (s * tip[0], tip[1], tip[2]))]
        if s > 0:
            line[2] = np.array((0.345, -0.005, 1.500 + 0.06 * perk))
        lump('ear', [capsule(a, b, ra, rb, (1, 0.52)) for a, b, ra, rb in zip(line, line[1:], (0.062, 0.082, 0.074), (0.082, 0.074, 0.034))], m['limb'], 0.011, 3)
        for y in SIDES:
            bar('lining', [tuple(q + (0, y * 0.034, 0)) for q in (line[0] * 0.35 + line[1] * 0.65, line[1] * 0.55 + line[2] * 0.45, line[2] * 0.7 + line[3] * 0.3)], [0.012, 0.036, 0.010], m['dark'], 12)


def limb(m, points, thick, fist=None, seed=0):
    """石のように太い、素焼きの手足。手首と足首に、縄を巻いている"""
    line = [np.array(p, float) for p in points]
    parts = [capsule(a, b, ra, rb) for a, b, ra, rb in zip(line, line[1:], thick, thick[1:])]
    way = (line[-1] - line[-2]) / np.linalg.norm(line[-1] - line[-2])
    if fist:
        hand = line[-1] + way * fist * 0.62
        parts.append(capsule(hand, hand + way * fist * 0.35, fist, fist * 0.92))
        side = np.cross(way, (0.2, 0.3, 1.0))
        side /= np.linalg.norm(side)
        over = np.cross(way, side)
        # 握った指のふくらみ
        for k in range(4):
            q = hand + way * fist * 0.85 + side * fist * (k - 1.5) * 0.46 + over * fist * 0.42
            parts.append(capsule(q, q - over * fist * 0.75, fist * 0.27, fist * 0.27))
    lump('limb', parts, m['limb'], 0.012, 2)
    at = line[-2] + (line[-1] - line[-2]) * 0.86
    side = np.cross(way, (0.3, 0.9, 0.2))
    side /= np.linalg.norm(side)
    over, r = np.cross(way, side), thick[-1] * 1.10
    for k in (-0.5, 0.5):
        cord(m, [tuple(at + way * 0.030 * k + (side * math.cos(t) + over * math.sin(t)) * r) for t in np.linspace(0, math.tau, 22)], 0.0165)


def leg(m, s, foot, knee=None):
    """foot は足首。足の裏は、その 9 cm 下"""
    foot = np.array(foot, float)
    knee = np.array(knee if knee is not None else (s * 0.225, -0.02, -0.10), float)
    limb(m, [(s * 0.185, 0.0, 0.085), knee, foot], (0.128, 0.112, 0.098))
    lump('foot', [capsule(tuple(foot + (0, 0.040, -0.022)), tuple(foot + (s * 0.016, -0.130, -0.030)), 0.122, 0.112, (1, 0.58)), *[capsule(tuple(foot + (s * 0.016 + k * 0.068, -0.190, -0.040)), tuple(foot + (s * 0.016 + k * 0.070, -0.225, -0.044)), 0.045, 0.040) for k in (-1, 0, 1)]], m['limb'], 0.012, 2)


mirror = lambda *points: [[(x * s, y, z) for x, y, z in points] for s in SIDES]
SHOULDER = (0.470, 0.0, 0.800)
STAND = [((s * 0.235, -0.01, -0.235), None) for s in SIDES]
# up は、壺の底の高さ（はまっているときは、地面より下）。lean は（前へ・横へ）の傾き。arms は、左右の（肩・ひじ・手首）
POSES = {
    # 土にはまった背中。両手で地面を押している
    'stuck': dict(up=-0.40, face=None, arms=mirror(SHOULDER, (0.735, 0.020, 0.665), (0.700, 0.080, 0.475)), rear=True),
    'strain': dict(up=-0.27, face=None, arms=mirror(SHOULDER, (0.690, 0.020, 0.590), (0.735, 0.100, 0.355)), rear=True, perk=1),
    # 抜けて、飛び上がる
    'free': dict(up=0.33, face=None, arms=mirror(SHOULDER, (0.735, -0.02, 0.985), (0.655, -0.05, 1.250)), legs=[((-0.330, 0.03, -0.175), (-0.265, -0.04, -0.06)), ((0.300, -0.05, -0.215), (0.250, -0.06, -0.08))], rear=True, perk=1, dirt=0.42),
    'front': dict(up=0.33, face='calm', arms=mirror(SHOULDER, (0.800, 0.020, 0.560), (0.610, -0.165, 0.370)), legs=STAND, dirt=0.40),
    'flex': dict(up=0.33, face='smile', arms=mirror(SHOULDER, (0.800, -0.02, 0.830), (0.720, -0.090, 1.110)), legs=STAND, perk=1, dirt=0.24),
    'bow': dict(up=0.33, lean=30, face='smile', arms=[[(-0.470, 0, 0.800), (-0.700, -0.24, 0.640), (-0.330, -0.440, 0.395)], [(0.470, 0, 0.800), (0.740, 0.06, 0.700), (0.860, 0.16, 0.880)]], legs=STAND, dirt=0.10),
    # 向こうへ歩いていく、背中
    'walk-a': dict(up=0.33, side=5, face=None, arms=[[(-0.470, 0, 0.800), (-0.690, -0.150, 0.600), (-0.610, -0.310, 0.440)], [(0.470, 0, 0.800), (0.690, 0.150, 0.610), (0.640, 0.300, 0.450)]], legs=[((-0.235, 0.16, -0.235), None), ((0.235, -0.17, -0.150), (0.235, -0.15, -0.04))], rear=True, dirt=0.06),
    'walk-b': dict(up=0.33, side=-5, face=None, arms=[[(-0.470, 0, 0.800), (-0.690, 0.150, 0.610), (-0.640, 0.300, 0.450)], [(0.470, 0, 0.800), (0.690, -0.150, 0.600), (0.610, -0.310, 0.440)]], legs=[((-0.235, -0.17, -0.150), (-0.235, -0.15, -0.04)), ((0.235, 0.16, -0.235), None)], rear=True, dirt=0.06),
    # 岸に腰かけて、大樹を見ている背中
    'seat': dict(up=0.02, face=None, arms=mirror(SHOULDER, (0.730, 0.060, 0.560), (0.690, 0.100, 0.230)), rear=True, dirt=-0.2),
}


def jar(pose):
    p = POSES[pose]
    # 土の下に隠れる所の泥は、抜けてから見える
    m = dyes(p.get('dirt', -p['up'] + 0.02))
    pot(m)
    marks(m)
    back(m)
    handles(m, p.get('perk', 0))
    if p['face']:
        features(m, p['face'])
    for k, points in enumerate(p['arms']):
        limb(m, points, (0.110, 0.098, 0.086), 0.112, k)
    for s, (foot, knee) in zip(SIDES, p.get('legs', ())):
        leg(m, s, foot, knee)
    bpy.context.view_layer.update()
    put = Matrix.Translation((0, 0, p['up'])) @ Matrix.Rotation(math.radians(p.get('lean', 0)), 4, 'X') @ Matrix.Rotation(math.radians(p.get('side', 0)), 4, 'Y')
    for one in bpy.data.objects:
        one.matrix_world = put @ one.matrix_world
    if p['up'] < 0:
        # 地面から下は、写さない
        bury = bpy.data.materials.new('bury')
        bury.use_nodes = True
        n = bury.node_tree.nodes
        bury.node_tree.links.new(n.new('ShaderNodeHoldout').outputs[0], n['Material Output'].inputs['Surface'])
        kit.mesh('bury', [(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [(0, 1, 2, 3)], [bury])['part'] = 9
    return 2.30, (0, 0, {True: 0.98, False: 0.70}[p['up'] > 0.1]), 180 if p.get('rear') else 0
