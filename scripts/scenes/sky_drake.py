"""
碧の空の世界の彩蛋：船のそばを飛んでいる、赤い子。毛の生えた、耳の長い、うさぎそのものの姿で、自分は竜だと言いはる。
体（姿ごと）と、片方の翼、口から出る煙を、別々に組む（翼は、画面の側で、肩を軸に羽ばたかせる）。撮るのは sky_eggs.py。長さは m、足もとが原点
"""
import math

import numpy as np
from mathutils import Matrix, Vector

import kit
from cloth import capsule
from kit import material, tube
from pelt import SIDES, ball, bar, coat, fur, lump, moved
from sky_crab import grid

HEAD = Vector((0, 0, 0.64))
# 毛の生えた部品の番号は、ここから上にする（縁の線を引かないため）
FURRY = 200
RED, CREAM = (0.72, 0.050, 0.028), (0.95, 0.70, 0.42)


def colours():
    leather = material('leather', (0.36, 0.030, 0.030), 0.42, through=0.22, bump=((26, 26, 26), 0.5), spots=((0.62, 0.110, 0.040), (3.4, 3.4, 3.4), 0.36, 0.70))
    return dict(
        skin=material('skin', (0.50, 0.032, 0.020), 0.9),
        fur=coat('fur', (0.27, 0.013, 0.012), RED, CREAM, 0.55),
        leather=leather, vein=material('vein', (0.26, 0.018, 0.020), 0.45),
        horn=material('horn', (0.93, 0.76, 0.48), 0.35, spots=((0.70, 0.46, 0.22), (3, 3, 14), 0.45, 0.62)),
        dark=material('dark', (0.018, 0.012, 0.020), 0.08),
        blue=material('blue', (0.05, 0.22, 0.62), 0.12),
        white=material('white', (0.96, 0.95, 0.92), 0.25),
        shine=kit.light_material('shine', (1, 1, 1), 6.0),
        pink=material('pink', (0.90, 0.27, 0.24), 0.55),
        mouth=material('mouth', (0.22, 0.012, 0.020), 0.5),
    )


# 耳の道すじ（右）と太さ。up はごきげん、back は怒って、うしろへ寝かせる
EARS = {
    'up': (((0.085, 0.020, 0.80), (0.140, 0.040, 0.96), (0.215, 0.050, 1.11), (0.325, 0.040, 1.22)), (0.046, 0.070, 0.074, 0.022)),
    'back': (((0.105, 0.040, 0.79), (0.205, 0.080, 0.89), (0.325, 0.110, 0.925), (0.450, 0.120, 0.885)), (0.046, 0.070, 0.074, 0.022)),
}
# 腕（ひじ・手）
ARMS = {
    'calm': ((0.265, -0.080, 0.330), (0.215, -0.175, 0.385)),
    'hips': ((0.335, -0.030, 0.330), (0.195, -0.110, 0.235)),
    'out': ((0.310, -0.070, 0.480), (0.385, -0.120, 0.640)),
}
MOODS = {
    'idle': dict(ears='up', arms='calm', eyes='open', mouth='smile', brow=0.10, puff=0.0),
    'blink': dict(ears='up', arms='calm', eyes='shut', mouth='smile', brow=0.10, puff=0.0),
    'huff': dict(ears='back', arms='hips', eyes='glare', mouth='pout', brow=-0.62, puff=1.0),
    'shout': dict(ears='back', arms='out', eyes='glare', mouth='open', brow=-0.55, puff=0.2),
}


def on_face(x, z, lift=0.0):
    """頭の前の面。x・z は、頭の真ん中から"""
    deep = math.sqrt(max(0.03, 1 - (x / 0.285) ** 2 - (z / 0.245) ** 2))
    return HEAD + Vector((x, -0.255 * deep - lift, z))


def face(c, p):
    for s in SIDES:
        at = on_face(s * 0.118, 0.030, 0.018)
        if p['eyes'] == 'shut':
            bar('lid', [at + Vector((x, -0.012, 0.030 - 8 * x * x)) for x in np.linspace(-0.062, 0.062, 9)], 0.0135, c['dark'])
        else:
            tall = 0.078 if p['eyes'] == 'open' else 0.066
            ball('white', tuple(at + Vector((0, 0.012, 0))), 1, c['white'], (0.066, 0.034, tall + 0.008))
            ball('iris', tuple(at + Vector((-s * 0.008, -0.006, 0))), 1, c['blue'], (0.052, 0.028, tall * 0.86))
            ball('pupil', tuple(at + Vector((-s * 0.009, -0.018, 0.006))), 1, c['dark'], (0.036, 0.020, tall * 0.62))
            ball('shine', tuple(at + Vector((-0.020, -0.034, 0.030))), 0.0175, c['shine'])
        # まゆ
        if p['puff'] > 0.5:
            ball('blush', tuple(HEAD + Vector((s * 0.205, -0.235, -0.085))), 1, c['pink'], (0.046, 0.020, 0.030), (0, 0, s * 0.5), FURRY)
        tilt = p['brow'] * s
        middle = on_face(s * 0.122, 0.135 - 0.030 * (p['brow'] < 0), 0.030)
        bar('brow', [middle + Vector((x * math.cos(tilt), -0.004, -x * math.sin(tilt) - 1.6 * x * x)) for x in np.linspace(-0.052, 0.052, 7)], [0.008, 0.014, 0.017, 0.018, 0.017, 0.013, 0.007], c['dark'])
    nose = HEAD + Vector((0, -0.292, -0.045))
    ball('nose', tuple(nose), 1, c['pink'], (0.032, 0.020, 0.022))
    low = HEAD + Vector((0, -0.286, -0.095))
    if p['mouth'] == 'open':
        ball('mouth', tuple(low + Vector((0, 0.012, -0.022))), 1, c['mouth'], (0.078, 0.032, 0.066))
        ball('tongue', tuple(low + Vector((0, -0.006, -0.056))), 1, c['pink'], (0.045, 0.022, 0.024))
        for s in SIDES:
            ball('tooth', tuple(low + Vector((s * 0.018, -0.022, 0.022))), 1, c['white'], (0.017, 0.010, 0.024))
    elif p['mouth'] == 'pout':
        bar('lip', [low + Vector((x, 0.0, 0.006 - 7 * x * x)) for x in np.linspace(-0.040, 0.040, 7)], 0.0100, c['dark'])
    else:
        # 口を開けて、にっと笑う。上の半分は、くちびるの線で切る
        rows = [[low + Vector((0.074 * math.cos(a) * k, 0.006 * k, 0.016 + 0.060 * math.sin(a) * k)) for a in np.linspace(math.pi, math.tau, 17)] for k in (0.0, 0.5, 1.0)]
        grid('grin', rows, c['mouth'], 14)
        ball('tongue', tuple(low + Vector((0, 0.004, -0.024))), 1, c['pink'], (0.034, 0.010, 0.014))
        bar('lip', [low + Vector((x, 0.0, 0.020 + 2.2 * x * x)) for x in np.linspace(-0.084, 0.084, 9)], 0.0085, c['dark'])
        for s in SIDES:
            ball('tooth', tuple(low + Vector((s * 0.0165, -0.006, 0.006))), 1, c['white'], (0.0155, 0.010, 0.021))


def body(mood):
    c, p = colours(), MOODS[mood]
    skin, limb = c['skin'], []
    line, thick = EARS[p['ears']]
    for s in SIDES:
        side = [np.array((x * s, y, z)) for x, y, z in line]
        limb += [capsule(a, b, ra, rb, (1.0, 0.50)) for a, b, ra, rb in zip(side, side[1:], thick, thick[1:])]
    puff = p['puff']
    cheeks = [ball('cheek', (s * (0.128 + 0.030 * puff), -0.095, HEAD.z - 0.070), 1, skin, (0.128 + 0.034 * puff, 0.120, 0.108 + 0.028 * puff)) for s in SIDES]
    head = lump('head', [ball('skull', tuple(HEAD), 1, skin, (0.272, 0.240, 0.232)), *cheeks, ball('muzzle', tuple(HEAD + Vector((0, -0.185, -0.082))), 1, skin, (0.112, 0.088, 0.072)), *limb], skin, 0.013, 3)
    head['part'] = FURRY
    torso = lump('torso', [ball('t', (0, 0.015, 0.30), 1, skin, (0.180, 0.160, 0.215)), ball('t', (0, 0.0, 0.205), 1, skin, (0.200, 0.175, 0.150)), *[ball('t', (s * 0.120, -0.055, 0.115), 1, skin, (0.090, 0.110, 0.080)) for s in SIDES]], skin, 0.013, 3)
    torso['part'] = FURRY + 1
    (elbow, hand), arms = ARMS[p['arms']], []
    for i, s in enumerate(SIDES):
        points = [np.array(v) * (s, 1, 1) for v in ((0.150, -0.030, 0.430), elbow, hand)]
        arm = lump('arm', [capsule(points[0], points[1], 0.062, 0.055), capsule(points[1], points[2], 0.055, 0.050), ball('hand', tuple(points[2]), 0.062, skin)], skin, 0.012, 3)
        arm['part'] = FURRY + 2 + i
        foot = lump('foot', [ball('f', (s * 0.135, -0.125, 0.045), 1, skin, (0.068, 0.095, 0.052))], skin, 0.012, 2)
        foot['part'] = FURRY + 4 + i
        arms += [arm, foot]
        for k in (-1, 0, 1):
            ball('toe', (s * 0.135 + k * 0.036, -0.208, 0.040), 0.017, c['pink'])
    # 竜らしく長いしっぽ。先だけが、うさぎの丸いしっぽ
    path = [Vector(v) for v in ((0.02, 0.14, 0.16), (0.16, 0.20, 0.06), (0.30, 0.20, 0.02), (0.42, 0.15, 0.08), (0.48, 0.10, 0.19))]
    tail = lump('tail', [capsule(a, b, ra, rb) for a, b, ra, rb in zip(path, path[1:], (0.085, 0.066, 0.050, 0.040), (0.066, 0.050, 0.040, 0.034))], skin, 0.013, 3)
    tail['part'] = FURRY + 6
    pom = ball('pom', (0.495, 0.09, 0.245), 0.070, skin)
    pom['part'] = FURRY + 7

    cream = lambda q: max(0.0, min(1.0, 1.9 - 1.9 * math.hypot(q.x / 0.150, (q.z - 0.235) / 0.195))) if q.y < 0.02 else 0.0
    snout = lambda q: max(0.0, min(1.0, 2.2 - 2.0 * math.hypot(q.x / 0.150, (q.z - HEAD.z + 0.095) / 0.100))) if q.y < -0.10 else 0.0
    # 毛を刈っておく所：目・鼻・口
    spots = [(s * 0.118, 0.030, 0.070, 0.090) for s in SIDES] + [(0, -0.045, 0.036, 0.028), (0, -0.105, *{'open': (0.085, 0.080), 'smile': (0.088, 0.052)}.get(p['mouth'], (0.050, 0.030)))]

    def bald(q):
        x, z = q.x, q.z - HEAD.z
        if z > 0.20:
            # 耳の内側は、毛を生やさない
            k = min(((abs(x) - (a[0] + (b[0] - a[0]) * u)) ** 2 + (q.z - (a[2] + (b[2] - a[2]) * u)) ** 2) ** 0.5 for a, b in zip(line, line[1:]) for u in (0.0, 0.33, 0.66))
            return 0.0 if q.y < line[1][1] - 0.012 and k < 0.040 else 0.8
        if q.y > -0.05:
            return 1.0
        near = min(math.hypot((x - a) / w, (z - b) / h) for a, b, w, h in spots)
        return min(1.0, max(0.0, (near - 0.95) / 0.55)) * (0.45 + 0.55 * min(1, abs(x) / 0.20 + max(0, z) * 3))

    fur('head-fur', head, c['fur'], 110000, 0.058, (0, 0.55, -0.85), bald, 0.50, snout, 0.050, 5, 0.0026)
    fur('body-fur', torso, c['fur'], 70000, 0.062, (0, 0.1, -1), lambda q: 1.0, 0.45, cream, 0.040, 6, 0.0024)
    for i, one in enumerate(arms):
        fur(f'limb-fur{i}', one, c['fur'], 15000, 0.036, (0, -0.4, -1), lambda q: 0.0 if q.y < -0.190 and q.z < 0.09 else 1.0, 0.45, lambda q: 0.0, 0.030, 7 + i, 0.0022)
    fur('tail-fur', tail, c['fur'], 26000, 0.045, (0.9, 0, 0.1), lambda q: 1.0, 0.45, lambda q: 0.0, 0.030, 20, 0.0022)
    fur('pom-fur', pom, c['fur'], 16000, 0.075, (0, 0, -0.2), lambda q: 1.0, 1.0, lambda q: 1.0, 0.030, 21, 0.0022)
    # 胸の、ふさふさの毛
    chest = ball('chest', (0, -0.120, 0.415), 1, skin, (0.105, 0.045, 0.060), part=FURRY + 8)
    fur('chest-fur', chest, c['fur'], 9000, 0.120, (0, -0.25, -1), lambda q: 1.0, 0.55, lambda q: 1.0, 0.050, 22, 0.0026)
    # 耳の内側
    for s in SIDES:
        side = [Vector((x * s, y, z)) for x, y, z in line]
        rows = []
        for u in np.linspace(0.16, 0.90, 12):
            k = u * 3
            i = min(2, int(k))
            at = side[i].lerp(side[i + 1], k - i)
            way = (side[i + 1] - side[i]).normalized()
            across = way.cross(Vector((0, 1, 0))).normalized()
            w = 0.046 * math.sin(math.pi * min(1, u * 1.02)) ** 0.6
            rows.append([at + Vector((0, -0.046, 0)) + across * w * t + Vector((0, 0.020 * t * t, 0)) for t in np.linspace(-1, 1, 7)])
        grid('inner', rows, c['pink'], 13)
    face(c, p)
    for s in SIDES:
        bar('horn', [HEAD + Vector((s * x, y, z)) for x, y, z in ((0.055, -0.080, 0.205), (0.070, -0.070, 0.270), (0.078, -0.040, 0.325), (0.074, 0.000, 0.365))], [0.036, 0.031, 0.021, 0.004], c['horn'], 12)


def wing():
    """右の翼。原点が肩。骨の間に、革の膜が張っている"""
    c = colours()
    root, wrist = Vector((0, 0, 0)), Vector((0.300, 0.02, 0.300))
    tips = [Vector((0.86, 0.03, 0.370)), Vector((0.800, 0.0, 0.020)), Vector((0.540, -0.02, -0.200)), Vector((0.080, 0.0, -0.170))]
    ribs = []
    for tip in tips[:3]:
        bend = Vector((0.03, 0, 0.055 if tip.z > 0 else 0.045))
        ribs.append([wrist.lerp(tip, u) + bend * math.sin(math.pi * u) for u in np.linspace(0, 1, 13)])
    ribs.append([root.lerp(tips[3], u) for u in np.linspace(0, 1, 13)])
    for k, (a, b) in enumerate(zip(ribs, ribs[1:])):
        rows = []
        for v in np.linspace(0, 1, 13):
            row = []
            for u in range(13):
                p = a[u].lerp(b[u], v)
                # 膜は、骨と骨の間で、うしろへふくらみ、ふちは内へえぐれる
                sag = math.sin(math.pi * v)
                centre = (wrist if k < 2 else wrist.lerp(root, v))
                row.append(p.lerp(centre, 0.24 * sag * (u / 12) ** 2) + Vector((0, 0.055 * sag * math.sin(math.pi * u / 12 * 0.9), 0)))
            rows.append(row)
        grid('membrane', rows, c['leather'], 30 + k)
    bar('bone', [root, Vector((0.10, -0.02, 0.17)), Vector((0.20, 0, 0.27)), wrist], [0.046, 0.044, 0.036, 0.034], c['skin'], 12)
    for rib, r in zip(ribs[:3], (0.026, 0.020, 0.018)):
        bar('rib', rib, list(np.linspace(r, 0.005, 13)), c['vein'], 10)
    # 膜を走る、細い筋
    for k, (a, b) in enumerate(zip(ribs[:2], ribs[1:3])):
        for v in (0.33, 0.66):
            bar('vein', [a[u].lerp(b[u], v).lerp(wrist, 0.20 * (u / 12) ** 2) + Vector((0, 0.030 * math.sin(math.pi * u / 12), 0)) for u in range(1, 11)], list(np.linspace(0.007, 0.002, 10)), c['vein'], 6)
    bar('nail', [wrist + Vector((-0.005, -0.01, 0.01)), wrist + Vector((-0.03, -0.02, 0.07)), wrist + Vector((-0.01, -0.02, 0.12))], [0.024, 0.017, 0.003], c['horn'], 10)


def puff():
    """火のつもりだった、小さな煙"""
    smoke = material('smoke', (0.80, 0.79, 0.80), 0.95, spots=((0.62, 0.60, 0.64), (5, 5, 5), 0.42, 0.66))
    lump('smoke', [ball('s', (x, 0, z), r, smoke) for x, z, r in ((0, 0, 0.105), (0.115, 0.030, 0.080), (-0.110, 0.045, 0.085), (0.045, 0.105, 0.082), (-0.055, -0.070, 0.070), (0.180, -0.030, 0.045), (-0.170, 0.120, 0.040))], smoke, 0.010, 1)['part'] = 40


def flame():
    """ぽっと出る、小さな炎。原点が口で、左へ出る"""
    for k, (r, long, colour) in enumerate(((0.092, 0.42, (0.93, 0.24, 0.05)), (0.060, 0.27, (0.99, 0.62, 0.10)), (0.034, 0.15, (1.0, 0.92, 0.55)))):
        line = [Vector((-u * long, -0.05 * k, 0.035 * math.sin(u * 5) * u)) for u in np.linspace(0, 1, 13)]
        bar('flame', line, [max(0.003, r * math.sin(math.pi * min(1, (0.012 + 0.988 * u) ** 0.52))) for u in np.linspace(0, 1, 13)], material(f'fire{k}', colour, 0.7), 14)['part'] = 41 + k


SHAPES = {
    **{f'drake-{mood}': ((lambda mood=mood: body(mood)), 1.30, 1.45, 0.62, 300, 5, 5) for mood in MOODS},
    'wing': (wing, 2.0, 0.9, 0.08, 440, 6, 3), 'puff': (puff, 0.56, 0.44, 0.02, 90, 4, 2), 'flame': (flame, 1.1, 0.4, 0.0, 170, 4, 2),
}
