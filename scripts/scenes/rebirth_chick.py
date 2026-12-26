"""
ファイナルファンタジー VII の世界の彩蛋：花の丘に隠れている、黄色い鳥のひな。うさぎの耳のように長い飾り羽が 2 本ある。
綿毛も、羽の枝も、1 本ずつ本物の毛で作る。撮るのは rebirth_eggs.py。長さは m、足もとが原点、正面は -y
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

import kit
from cloth import capsule
from kit import material
from kratos_raven import horn
from pelt import QUICK, SIDES, ball, bar, coat, fur, lump, moved

HEAD = Vector((0, -0.020, 0.318))
WIDE = (0.134, 0.126, 0.122)

# 姿ごとの、頭の向き（左右・うなずき・かしげ）・目・くちばしの開き・翼・足・耳
MOODS = {
    'idle': dict(head=(0.10, 0.02, 0.0), eyes='open', gape=0.0, wings='in', legs='stand', ears=0.12),
    'blink': dict(head=(0.10, 0.02, 0.0), eyes='shut', gape=0.0, wings='in', legs='stand', ears=0.12),
    'tilt': dict(head=(0.22, -0.06, 0.42), eyes='open', gape=0.0, wings='in', legs='stand', ears=0.02),
    'happy': dict(head=(0.05, -0.16, 0.10), eyes='happy', gape=0.05, wings='half', legs='stand', ears=0.62),
    'chirp': dict(head=(0.12, -0.34, 0.0), eyes='open', gape=0.62, wings='half', legs='stand', ears=0.40),
    'hop': dict(head=(0.16, -0.12, 0.0), eyes='open', gape=0.30, wings='out', legs='tucked', ears=0.80),
    'awe': dict(head=(0.10, -0.40, 0.0), eyes='open', gape=0.22, wings='in', legs='stand', ears=0.22),
}


def colours():
    down = coat('down', (0.96, 0.36, 0.0), (1.0, 0.66, 0.008), (1.0, 0.83, 0.20), 0.58, 0.42)
    return dict(
        skin=material('skin', (0.80, 0.34, 0.03), 0.9), down=down,
        plume=coat('plume', (1.0, 0.44, 0.0), (1.0, 0.66, 0.006), (0.97, 0.24, 0.0), 0.7, 0.50),
        shaft=material('shaft', (1.0, 0.62, 0.10), 0.5),
        beak=material('beak', (0.95, 0.20, 0.010), 0.26, bump=((30, 30, 30), 0.10), spots=((1.0, 0.36, 0.03), (9, 9, 9), 0.40, 0.66)),
        gum=material('gum', (0.55, 0.05, 0.05), 0.4),
        leg=material('leg', (0.92, 0.24, 0.015), 0.42, bump=((22, 22, 95), 0.55)),
        claw=material('claw', (0.16, 0.07, 0.04), 0.3),
        eye=material('eye', (0.016, 0.008, 0.006), 0.03), iris=material('iris', (0.20, 0.070, 0.018), 0.10),
        lid=material('lid', (0.42, 0.13, 0.014), 0.6), shine=kit.light_material('shine', (1, 1, 1), 5.0),
    )


def along(line, count):
    """折れ線を、なめらかな曲線にして、count 個の点に割る"""
    pts = [Vector(p) for p in line]
    pts = [pts[0] * 2 - pts[1], *pts, pts[-1] * 2 - pts[-2]]
    out = []
    for u in np.linspace(0, len(pts) - 3 - 1e-6, count):
        k, t = int(u), u - int(u)
        a, b, c, d = pts[k:k + 4]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out


def feathers(name, items, c, barbs=230, thick=0.00095, seed=1):
    """
    羽を、軸（管）と、1 本ずつの羽枝（毛）で作る。items は（軸の道すじ, 片がわの幅, 表の向き, 先の色の濃さ）。
    羽枝は、となりどうしで束になり、ところどころ割れる
    """
    rng = np.random.default_rng(seed)
    points, tints = [], []
    barbs = barbs // 2 if QUICK else barbs
    for line, wide, face, tip in items:
        line = along(line, 40)
        long_ = sum((b - a).length for a, b in zip(line, line[1:]))
        bar(f'{name}-shaft', line, list(np.linspace(0.0016, 0.0003, 40)), c['shaft'], 6)
        for side in SIDES:
            # 束ごとの、向きのずれ
            sheaf = rng.normal(0, 0.16, 26)
            for t in np.sort(rng.uniform(0.07, 1.0, barbs)):
                k = min(38, int(t * 39))
                at, way = line[k].lerp(line[k + 1], t * 39 - k), (line[k + 1] - line[k]).normalized()
                up = (Vector(face) - way * way.dot(Vector(face))).normalized()
                out = way.cross(up) * side
                w = wide * math.sin(math.pi * min(1, (0.10 + 0.90 * t) ** 0.80)) ** 0.62 * rng.uniform(0.84, 1.05) + 0.0025
                a = 0.62 + 0.55 * t + sheaf[min(25, int(t * 26))]
                points.append([tuple(at + (out * math.cos(a) * u + way * (math.sin(a) * u + 0.35 * u * u) - up * 0.24 * u * u) * w) for u in (0, 0.3, 0.6, 0.85, 1.0)])
                tints.append(tip * max(0.0, (t - 0.45) / 0.55))
    data = bpy.data.hair_curves.new(name)
    data.add_curves([5] * len(points))
    data.points.foreach_set('position', np.array(points, np.float32).ravel())
    data.points.foreach_set('radius', np.tile(np.array([1.0, 0.95, 0.85, 0.6, 0.25]) * thick * (1.6 if QUICK else 1), len(points)).astype(np.float32))
    data.attributes.new('tint', 'FLOAT', 'CURVE').data.foreach_set('value', np.array(tints, np.float32))
    data.materials.append(c['plume'])
    made = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(made)
    return made


def on_face(x, z, lift=0.0):
    deep = math.sqrt(max(0.03, 1 - (x / WIDE[0]) ** 2 - (z / WIDE[2]) ** 2))
    return HEAD + Vector((x, -WIDE[1] * deep - lift, z))


def face(c, p):
    for s in SIDES:
        at, way = on_face(s * 0.060, 0.012, -0.004), Vector((s * 0.42, -1, 0.05)).normalized()
        if p['eyes'] == 'open':
            turn = (0, 0, s * 0.40)
            ball('socket', tuple(at), 1, c['lid'], (0.0325, 0.016, 0.0355), turn)
            ball('eye', tuple(at + way * 0.0055), 1, c['eye'], (0.0292, 0.0165, 0.0322), turn)
            ball('iris', tuple(at + way * 0.0085 + Vector((0, 0, -0.010))), 1, c['iris'], (0.0190, 0.0142, 0.0150), turn)
            ball('shine', tuple(at + way * 0.0215 + Vector((-0.0085, 0, 0.0125))), 0.0064, c['shine'])
            ball('shine', tuple(at + way * 0.0225 + Vector((0.0085, 0, -0.0100))), 0.0028, c['shine'])
        else:
            # 閉じた目。ごきげんのときは、上へ弓なり
            k = -13 if p['eyes'] == 'happy' else 10
            bar('lid', [at + way * 0.020 + Vector((x, 0.16 * abs(x), (0.012 if k < 0 else -0.006) + k * x * x * 1.0)) for x in np.linspace(-0.030, 0.030, 11)], [0.0022, *[0.0052] * 9, 0.0022], c['eye'])
    # くちばし：短くて、丸い。+x 向きに作って、正面へ回す
    with moved(Matrix.Translation(HEAD + Vector((0, -0.112, -0.026))) @ Matrix.Rotation(-math.pi / 2, 4, 'Z')):
        g = p['gape']
        tip = lambda x: -4.2 * x * x
        with moved(Matrix.Rotation(-g * 0.35, 4, 'Y')):
            horn('upper', [((x, 0, 0.006 + tip(x)), 0.0195 * (1 - (x / 0.058) ** 1.9) + 0.0012, 0.0270 * (1 - (x / 0.058) ** 1.7) + 0.0014) for x in np.linspace(0, 0.0575, 12)], c['beak'])
            for s in SIDES:
                ball('nostril', (0.026, s * 0.0135, 0.0165), 1, c['claw'], (0.0045, 0.0016, 0.0016), (0, 0, 0))
        with moved(Matrix.Rotation(g * 0.75, 4, 'Y')):
            horn('lower', [((x, 0, -0.009 + 0.4 * tip(x)), 0.0105 * (1 - (x / 0.049) ** 1.9) + 0.0010, 0.0220 * (1 - (x / 0.049) ** 1.7) + 0.0012) for x in np.linspace(0, 0.0485, 10)], c['beak'])
        if g > 0.1:
            ball('tongue', (0.018, 0, -0.004), 1, c['gum'], (0.024, 0.0125, 0.006))


def head(c, p):
    """頭と、耳の形の飾り羽"""
    skull = lump('skull', [ball('s', tuple(HEAD), 1, c['skin'], WIDE), *[ball('s', tuple(HEAD + Vector((s * 0.062, -0.052, -0.050))), 1, c['skin'], (0.066, 0.066, 0.058)) for s in SIDES]], c['skin'], 0.007, 3)

    def bald(q):
        x, z, front = abs(q.x) - 0.060, q.z - HEAD.z, q.y < -0.045
        if not front:
            return 1.0
        # 目を閉じている間は、まぶたの上まで毛が生える
        k = 1.0 if p['eyes'] == 'open' else 0.52
        near = min(math.hypot(x / (0.034 * k), (z - 0.012) / (0.037 * k)), math.hypot(q.x / 0.032, (z + 0.028) / 0.026))
        return min(1.0, max(0.0, (near - 0.94) / 0.60)) * (0.42 + 0.58 * min(1, abs(q.x) / 0.115 + max(0, z - 0.02) * 9))

    pale = lambda q: max(0.0, min(0.85, 1.5 - 16 * math.hypot(q.x * 0.62, q.z - HEAD.z + 0.040))) if q.y < -0.02 else 0.0
    fur('head-down', skull, c['down'], 150000, 0.030, (0, 0.75, -0.30), bald, 0.85, pale, 0.016, 5, 0.00062)
    fur('head-wisps', skull, c['down'], 9000, 0.052, (0, 0.8, 0.2), lambda q: bald(q) * (1.0 if q.z > HEAD.z - 0.02 else 0.55), 1.0, pale, 0.010, 6, 0.00050)
    lay, items = p['ears'], []
    for s in SIDES:
        root = HEAD + Vector((s * 0.040, 0.020, 0.105))
        lean = lay + (0.10 if s > 0 else 0.0)
        # lay が大きいほど、うしろへ寝る
        tip = lambda u, k: root + Vector((s * (0.026 + 0.075 * k) * u + s * 0.040 * u * u, 0.26 * lean * u + 0.10 * u * u, 0.335 * u * (1 - 0.40 * lean) - 0.075 * u ** 3))
        for k, (long_, wide, tint) in enumerate(((1.0, 0.050, 0.80), (0.92, 0.042, 0.50), (0.80, 0.036, 0.35), (0.62, 0.030, 0.15), (0.44, 0.026, 0.0))):
            items.append(([tip(u * long_, k * 0.34 - 0.10) + Vector((0, -0.005 * k, 0)) for u in np.linspace(0, 1, 7)], wide, (s * 0.25, -1, 0.15), tint))
    feathers('ears', items, c, 420, 0.00080, 3)
    # 額の、短い前髪
    feathers('fringe', [([HEAD + Vector((x, -0.030, 0.108)), HEAD + Vector((x * 1.5, -0.055, 0.148)), HEAD + Vector((x * 2.1, -0.092, 0.160))], 0.010, (0, -0.5, 1), 0.3) for x in (-0.018, 0.0, 0.018)], c, 120, 0.0008, 4)
    face(c, p)


def wing(c, s, pose):
    """小さな翼。綿毛の先に、短い羽がのぞく"""
    if pose == 'out':
        a, b = Vector((s * 0.120, 0.000, 0.225)), Vector((s * 0.215, -0.015, 0.285))
        rows = [(b.lerp(a, k / 6), Vector((s * (1.0 - 0.10 * k), 0.10, 1.02 - 0.27 * k)), 0.142 - 0.008 * k) for k in range(8)]
    elif pose == 'half':
        a, b = Vector((s * 0.128, 0.000, 0.210)), Vector((s * 0.205, 0.010, 0.165))
        rows = [(b.lerp(a, k / 6), Vector((s * (0.95 - 0.10 * k), 0.35, -0.25 - 0.09 * k)), 0.105 - 0.006 * k) for k in range(8)]
    else:
        a, b = Vector((s * 0.128, -0.020, 0.205)), Vector((s * 0.156, 0.060, 0.150))
        rows = [(b.lerp(a, k / 7), Vector((-s * 0.10, 1.0, -0.42 - 0.05 * k)), 0.072 - 0.004 * k) for k in range(6)]
    pad = lump('pad', [capsule(tuple(a), tuple(b), 0.046, 0.030, (1, 0.72))], c['skin'], 0.007, 3)
    fur('wing-down', pad, c['down'], 22000, 0.026, tuple(rows[3][1]), lambda q: 1.0, 0.35, lambda q: 0.0, 0.014, 8, 0.00062)
    front = (s * 0.15, -1, 0.1) if pose != 'in' else (s, -0.1, 0.15)
    feathers('wing', [([at, at + way.normalized() * long_ * 0.55, at + way.normalized() * long_ + Vector((0, 0, -0.006))], 0.13 * long_ + 0.004, front, 0.35) for at, way, long_ in rows], c, 170, 0.0008, 9)


def leg(c, s, pose):
    hip = Vector((s * 0.055, -0.004, 0.100))
    if pose == 'tucked':
        ankle, down = Vector((s * 0.062, -0.030, 0.040)), Vector((0, -0.35, -1))
    else:
        ankle, down = Vector((s * 0.060, -0.004, 0.016)), Vector((0, 0, -1))
    bar('leg', [hip, hip.lerp(ankle, 0.5) + Vector((0, 0.006, 0)), ankle], [0.0105, 0.0085, 0.0100], c['leg'], 12)
    for a, l in ((-0.55, 0.042), (0.0, 0.050), (0.55, 0.042), (math.pi, 0.026)):
        way = Vector((math.sin(a + s * 0.12), -math.cos(a + s * 0.12), 0))
        if pose == 'tucked':
            way = (way * 0.55 + down * 0.8).normalized()
        line = [ankle, ankle + way * l * 0.55 + Vector((0, 0, 0.004 if pose != 'tucked' else 0)), ankle + way * l + Vector((0, 0, -0.008 if pose != 'tucked' else 0))]
        bar('toe', line, [0.0092, 0.0078, 0.0056], c['leg'], 10)
        bar('claw', [line[2], line[2] + way * 0.010 + Vector((0, 0, -0.004))], [0.0040, 0.0006], c['claw'], 8)


def chick(mood, turn=0.0):
    """turn は、体ごとの向き（ラジアン。左回り）"""
    c, p = colours(), MOODS[mood]
    with moved(Matrix.Rotation(turn, 4, 'Z')):
        for s in SIDES:
            leg(c, s, p['legs'])
    with moved(Matrix.Translation((0, 0, 0.022)) @ Matrix.Rotation(turn, 4, 'Z')):
        trunk = lump('trunk', [ball('t', (0, 0.014, 0.160), 1, c['skin'], (0.146, 0.150, 0.118)), ball('t', (0, -0.050, 0.180), 1, c['skin'], (0.112, 0.095, 0.100)), ball('t', (0, 0.110, 0.185), 1, c['skin'], (0.076, 0.070, 0.066)),
                               ball('t', (0, -0.010, 0.245), 1, c['skin'], (0.096, 0.090, 0.060)), *[ball('t', (s * 0.056, -0.002, 0.098), 0.044, c['skin']) for s in SIDES]], c['skin'], 0.008, 3)
        belly = lambda q: max(0.0, min(0.9, 1.6 - 11 * math.hypot(q.x * 0.8, q.z - 0.135))) if q.y < 0.0 else 0.0
        fur('trunk-down', trunk, c['down'], 230000, 0.033, (0, 0.35, -0.85), lambda q: 1.0, 0.85, belly, 0.015, 2, 0.00058)
        fur('trunk-wisps', trunk, c['down'], 12000, 0.050, (0, 0.5, -0.7), lambda q: 1.0, 1.0, belly, 0.012, 3, 0.00050)
        for s in SIDES:
            wing(c, s, p['wings'])
        feathers('tail', [([Vector((a * 0.030, 0.150, 0.200)), Vector((a * 0.055, 0.200, 0.240)), Vector((a * 0.085, 0.235, 0.300 - 0.020 * abs(a)))], 0.015, (0, -0.7, 0.7), 0.5) for a in (-1.4, -0.7, 0, 0.7, 1.4)], c, 150, 0.0009, 7)
        yaw, nod, roll = p['head']
        neck = HEAD + Vector((0, 0.010, -0.085))
        with moved(Matrix.Translation(neck) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(nod, 4, 'X') @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Translation(-neck)):
            head(c, p)


def fluff(seed=4):
    """抜けた綿毛"""
    c = colours()
    rng = np.random.default_rng(seed)
    points = []
    for k in range(230):
        t = k / 230
        at = Vector((0.010 * math.sin(t * 2.4), 0, -0.030 + 0.045 * t))
        a = rng.uniform(0, math.tau)
        way = Vector((math.cos(a), 0.35 * math.sin(a), rng.uniform(0.1, 0.9)))
        long_ = 0.030 * math.sin(math.pi * (0.12 + 0.80 * t)) * rng.uniform(0.6, 1.1)
        points.append([tuple(at + way * long_ * u + Vector((0, 0, -0.006 * u * u * rng.uniform(-1, 1)))) for u in (0, 0.3, 0.6, 0.85, 1.0)])
    data = bpy.data.hair_curves.new('fluff')
    data.add_curves([5] * len(points))
    data.points.foreach_set('position', np.array(points, np.float32).ravel())
    data.points.foreach_set('radius', np.tile(np.array([1.0, 0.9, 0.8, 0.6, 0.25]) * 0.0009, len(points)).astype(np.float32))
    data.attributes.new('tint', 'FLOAT', 'CURVE').data.foreach_set('value', np.full(len(points), 0.4, np.float32))
    data.materials.append(c['down'])
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('fluff', data))
