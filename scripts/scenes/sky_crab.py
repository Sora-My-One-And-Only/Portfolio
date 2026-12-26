"""
碧の空の世界の彩蛋：島ごとに 1 匹ずつ隠れている、うさぎの耳が生えた小さな蟹。姿（POSES）と、隠れる物・落下傘（THINGS）を組む。
撮って絵に仕上げるのは sky_eggs.py。長さは、甲羅の横幅がだいたい 1 m
"""
import math
import random

import numpy as np
from mathutils import Matrix, Vector

import kit
from kit import material, mesh, tube
from pelt import SIDES, ball, bar, lump, moved

# 甲羅の真ん中と、半分の大きさ
SHELL, HALF = Vector((0, 0, 0.36)), Vector((0.50, 0.37, 0.285))


def colours():
    return dict(
        shell=material('shell', (0.60, 0.040, 0.022), 0.22, spots=((0.80, 0.105, 0.030), (2.0, 2.0, 2.6), 0.34, 0.74)),
        belly=material('belly', (0.90, 0.62, 0.36), 0.55),
        limb=material('limb', (0.58, 0.038, 0.022), 0.28, spots=((0.78, 0.100, 0.030), (3, 3, 3), 0.34, 0.74)),
        tip=material('tip', (0.95, 0.78, 0.52), 0.40),
        dark=material('dark', (0.022, 0.010, 0.014), 0.10),
        shine=kit.light_material('shine', (1, 1, 1), 6.0),
        pink=material('pink', (0.86, 0.23, 0.20), 0.75),
        tooth=material('tooth', (0.97, 0.95, 0.90), 0.35),
    )


def grid(name, rows, mats, part=0, faces=None):
    n, m = len(rows), len(rows[0])
    made = mesh(name, [tuple(p) for row in rows for p in row], [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)], mats if isinstance(mats, list) else [mats], smooth=True, face_mats=faces)
    if part:
        made['part'] = part
    return made


def carapace(c):
    """上は丸く、前のふちに小さなとげの並ぶ甲羅。下は、白っぽい腹"""
    rows, tones = [], []
    n, m = 40, 72
    for i in range(n + 1):
        t = math.pi * i / n
        row = []
        for j in range(m + 1):
            a = math.tau * j / m
            wide = 1 + 0.10 * math.sin(t) ** 2 * max(0, math.cos(t) + 0.35)
            rim = math.exp(-((t - 1.62) / 0.13) ** 2) * max(0, -math.sin(a)) ** 0.6 * max(0, math.sin(a * 11)) * 0.055
            x, y, z = math.sin(t) * math.cos(a) * wide, math.sin(t) * math.sin(a), math.cos(t)
            z = z if z > 0 else z * 0.80
            k = 1 + rim
            row.append(SHELL + Vector((x * HALF.x * k, y * HALF.y * k, z * HALF.z)))
        rows.append(row)
    for i in range(n):
        for j in range(m):
            tones.append(1 if (i + 0.5) / n > 0.56 else 0)
    grid('shell', rows, [c['shell'], c['belly']], 1, tones)


def ear(c, side, lean, droop, part):
    """甲羅から生えた、うさぎの耳。lean は外への傾き、droop は先のほうの垂れ具合"""
    base = SHELL + Vector((side * 0.17, 0.05, HALF.z * 0.86))
    line, a, at = [], lean, Vector(base)
    n, long_ = 14, 0.66
    for k in range(n + 1):
        line.append((Vector(at), a))
        a += droop * (k / n) ** 1.3 / n * 3.0
        at = at + Vector((side * math.sin(a), 0.05 * math.sin(k), math.cos(a))) * long_ / n
    wide = lambda u: 0.115 * (0.62 + 0.75 * math.sin(math.pi * min(1, u * 0.92 + 0.06)) ** 0.8) * (1 if u < 0.86 else math.sqrt(max(0, 1 - ((u - 0.86) / 0.15) ** 2)))
    for name, mat, k_wide, thick, front in (('ear', c['shell'], 1.0, 0.055, 0.0), ('inner', c['pink'], 0.58, 0.018, -0.050)):
        rows = []
        for i, (p, a) in enumerate(line):
            u = i / n
            if name == 'inner' and not 0.10 < u < 0.93:
                continue
            across, w = Vector((math.cos(a), 0, -side * math.sin(a))), wide(u) * k_wide
            rows.append([p + across * math.cos(t) * w + Vector((0, front * min(1, w / 0.05) + math.sin(t) * thick * min(1, w / 0.05), 0)) for t in np.linspace(0, math.tau, 19)])
        grid(name, rows, mat, part + (name == 'inner') * 2)


def claw(c, side, elbow, wrist, turn, spread, part):
    """腕と、大きなはさみ。turn は、はさみの向く角度（0 が真上、正が外）、spread は開き具合（0〜1）"""
    root = SHELL + Vector((side * 0.40, -0.16, 0.00))
    elbow, wrist = (Vector((side * v[0], v[1], v[2])) for v in (elbow, wrist))
    tube('arm', [(tuple(root), 0.062), (tuple(elbow), 0.070), (tuple(elbow.lerp(wrist, 0.5)), 0.060), (tuple(wrist), 0.066)], c['limb'], 14)
    ball('elbow', tuple(elbow), 0.078, c['limb'])
    here = Matrix.Translation(wrist) @ Matrix.Rotation(turn * side, 4, 'Y')
    with moved(here):
        lump('palm', [ball('p', (0, 0, 0.12), 1, c['limb'], (0.165, 0.130, 0.165)), ball('p', (side * 0.035, 0, 0.22), 1, c['limb'], (0.185, 0.130, 0.140))], c['limb'], 0.012, 3)['part'] = part
        # 外の太い指と、内の細い指。先は、内へ曲がって向かい合う
        for hand, long_, thick in ((side, 0.42, 0.118), (-side, 0.36, 0.092)):
            base, open_ = Vector((hand * 0.085 + side * 0.03, 0, 0.215)), (0.04 + 0.50 * spread) * hand
            line = [(hand * (0.085 * math.sin(u * 2.5) - 0.075 * u * u), 0, u * long_) for u in np.linspace(0, 1, 15)]
            size = [thick * (1 - 0.90 * u ** 2.0) for u in np.linspace(0, 1, 15)]
            with moved(Matrix.Translation(base) @ Matrix.Rotation(open_, 4, 'Y')):
                bar('finger', line[:11], size[:11], c['limb'], 16)['part'] = part + 1 + (hand == side)
                bar('point', line[10:], size[10:], c['tip'], 16)['part'] = part + 1 + (hand == side)


def leg(c, side, k, lift, reach):
    """k は、手前から 0・1・2。奥の脚ほど、外へ広げて、3 本とも見えるようにする"""
    y = (-0.12, 0.04, 0.20)[k]
    root = SHELL + Vector((side * (0.26 + 0.07 * k), y, -0.12 + 0.03 * k))
    knee = SHELL + Vector((side * (0.46 + 0.14 * k + reach * 0.5), y * 1.3, -0.06 + 0.075 * k + lift))
    foot = Vector((side * (0.50 + 0.20 * k + reach), y * 1.6 - 0.05, 0.010 + lift * 1.3))
    tube('leg', [(tuple(root), 0.058), (tuple(root.lerp(knee, 0.5)), 0.060), (tuple(knee), 0.056), (tuple(knee.lerp(foot, 0.62)), 0.040)], c['limb'], 12)['part'] = 40 + k
    tube('foot', [(tuple(knee.lerp(foot, 0.58)), 0.043), (tuple(foot), 0.012)], c['dark'], 12)['part'] = 40 + k


def face(c, eyes, mouth):
    """甲羅の前の顔。eyes は open・shut・up・wide、mouth は smile・open・flat"""
    front = lambda x, z: SHELL + Vector((x, -HALF.y * math.sqrt(max(0.05, 1 - (x / HALF.x / 1.06) ** 2 - (z / HALF.z) ** 2)), z))
    for s in SIDES:
        at = front(s * 0.175, 0.065)
        if eyes == 'shut':
            bar('lid', [at + Vector((x, -0.02, 0.030 - 7 * x * x)) for x in np.linspace(-0.070, 0.070, 9)], 0.016, c['dark'])
        else:
            big = 1.22 if eyes == 'wide' else 1.0
            ball('eye', tuple(at + Vector((0, 0.010, 0))), 1, c['dark'], (0.082 * big, 0.050, 0.098 * big))
            ball('shine', tuple(at + Vector((-0.024, -0.042, 0.042 * big + 0.012 * (eyes == 'up')))), 0.031 * big, c['shine'])
            ball('shine', tuple(at + Vector((0.030, -0.042, -0.036 * big))), 0.015, c['shine'])
        ball('blush', tuple(front(s * 0.325, -0.040) + Vector((0, 0.012, 0))), 1, c['pink'], (0.064, 0.020, 0.040))
    low = front(0, -0.055)
    if mouth == 'open':
        ball('mouth', tuple(low + Vector((0, 0.004, -0.024))), 1, c['dark'], (0.074, 0.030, 0.062))
        for s in SIDES:
            ball('tooth', tuple(low + Vector((s * 0.022, -0.026, 0.012))), 1, c['tooth'], (0.023, 0.012, 0.028))
    else:
        for s in SIDES:
            bar('mouth', [low + Vector((s * x, -0.012, -0.020 * math.sin(x / 0.070 * math.pi) if mouth == 'smile' else 0)) for x in np.linspace(0, 0.070, 7)], 0.013, c['dark'])
            ball('tooth', tuple(low + Vector((s * 0.021, -0.010, -0.036))), 1, c['tooth'], (0.021, 0.012, 0.026))


# 姿：腕（ひじ・手首・はさみの向き・開き）を左右で、耳（傾き・垂れ）、脚（もち上げ・ひらき）、目、口、体の浮きと傾き
UP = ((0.70, -0.24, 0.52), (0.74, -0.27, 0.72), 0.10)
LOW = ((0.62, -0.28, 0.32), (0.62, -0.36, 0.44), -0.30)
POSES = {
    # 物の陰から、耳と目だけを出す
    'hide': dict(arms=[(*LOW, 0.1)] * 2, ears=[(0.16, 0.10), (0.34, 0.75)], legs=[(0, 0)] * 6, eyes='open', mouth='flat', sink=0.03, roll=0),
    'blink': dict(arms=[(*LOW, 0.1)] * 2, ears=[(0.16, 0.10), (0.34, 0.75)], legs=[(0, 0)] * 6, eyes='shut', mouth='flat', sink=0.03, roll=0),
    # はさみをふり上げて、カチカチ鳴らす
    'open': dict(arms=[(*UP, 1.0)] * 2, ears=[(0.10, 0.0), (0.12, 0.05)], legs=[(0.02, 0.03)] * 6, eyes='wide', mouth='open', sink=-0.05, roll=0),
    'shut': dict(arms=[(UP[0], UP[1], -0.06, 0.0)] * 2, ears=[(0.20, 0.10), (0.24, 0.16)], legs=[(0, 0)] * 6, eyes='wide', mouth='open', sink=0.01, roll=0),
    # 横走り。右へ進む姿で、左へは裏返して使う
    'run-a': dict(arms=[((0.68, -0.26, 0.44), (0.80, -0.30, 0.56), 0.55, 0.5), ((0.66, -0.22, 0.52), (0.60, -0.26, 0.74), -0.35, 0.2)], ears=[(-0.55, -0.35), (0.75, 0.35)], legs=[(0.10, -0.10), (0, 0.08), (0.10, -0.06), (0, 0.10), (0.11, -0.06), (0, 0.10)], eyes='wide', mouth='open', sink=0.0, roll=0.10),
    'run-b': dict(arms=[((0.66, -0.26, 0.50), (0.74, -0.30, 0.66), 0.35, 0.2), ((0.68, -0.22, 0.46), (0.68, -0.26, 0.66), -0.15, 0.5)], ears=[(-0.45, -0.45), (0.65, 0.50)], legs=[(0, 0.10), (0.11, -0.08), (0, 0.08), (0.10, -0.06), (0, 0.10), (0.10, -0.04)], eyes='wide', mouth='open', sink=-0.03, roll=0.05),
    # 落下傘のひもにつかまる
    'float': dict(arms=[((0.60, -0.10, 0.62), (0.42, -0.10, 0.84), -0.22, 0.0)] * 2, ears=[(0.55, 0.45), (0.55, 0.45)], legs=[(-0.10, -0.22), (-0.13, -0.18), (-0.10, -0.24)] * 2, eyes='up', mouth='smile', sink=0, roll=0),
    # 船の上でくつろぐ
    'rest': dict(arms=[(*UP, 0.5), ((0.62, -0.30, 0.32), (0.66, -0.40, 0.34), 0.35, 0.3)], ears=[(0.14, 0.05), (0.30, 0.55)], legs=[(0, 0)] * 6, eyes='shut', mouth='smile', sink=0.02, roll=0),
}


def crab(pose):
    c, p = colours(), POSES[pose]
    lean = Matrix.Translation((0, 0, -p['sink'])) @ Matrix.Rotation(p['roll'], 4, 'Y')
    with moved(lean):
        carapace(c)
        face(c, p['eyes'], p['mouth'])
        for i, side in enumerate(SIDES):
            ear(c, side, *p['ears'][i], 10 + i)
            elbow, wrist, turn, spread = p['arms'][i]
            claw(c, side, elbow, wrist, turn, spread, 20 + i * 4)
    for i, side in enumerate(SIDES):
        for k in range(3):
            leg(c, side, k, *p['legs'][i * 3 + k])


# ---- 隠れる物と、落下傘 ----
def bush():
    """島の木と同じ葉の、丸い茂み"""
    leaf = material('leaf', (0.11, 0.33, 0.07), 0.9, spots=((0.22, 0.47, 0.10), (2.2, 2.2, 2.2), 0.42, 0.62))
    rng = random.Random(8)
    for x, z, r in ((-0.52, 0.16, 0.24), (0.50, 0.17, 0.25), (-0.24, 0.24, 0.29), (0.20, 0.25, 0.30), (0.0, 0.14, 0.26), (-0.72, 0.09, 0.15), (0.72, 0.09, 0.16)):
        rows, turn = [], rng.random() * 9
        for i in range(17):
            t = math.pi * i / 16
            rows.append([Vector((x, -0.1 + rng.uniform(-0.004, 0.004), z)) + Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t) * 0.9)) * r * (1 + 0.13 * math.sin(a * 6 + turn + t * 5) * math.sin(t * 4 + turn)) for a in np.linspace(0, math.tau, 33)])
        grid('leaves', rows, leaf, rng.randrange(60, 250))


def wheat():
    """実った麦のひとむら。下は、島の畑と同じ、黄色い帯"""
    field = material('field', (0.86, 0.63, 0.17), 0.9, spots=((0.70, 0.45, 0.10), (9, 1, 0.6), 0.40, 0.62))
    grain = material('grain', (0.92, 0.66, 0.19), 0.85, spots=((0.76, 0.48, 0.11), (5, 5, 5), 0.42, 0.62))
    rng = random.Random(5)
    edge = lambda x: 0.36 + 0.035 * math.sin(x * 17) - 0.10 * x * x
    grid('field', [[Vector((x, -0.16 - 0.03 * math.sin(x * 17 + 1), z * edge(x))) for x in np.linspace(-0.92, 0.92, 70)] for z in np.linspace(-0.05, 1, 6)], field, 50)
    for k in range(21):
        x = -0.86 + 1.72 * (k + rng.uniform(-0.25, 0.25)) / 20
        base = Vector((x, -0.18 - 0.05 * (k % 2), edge(x) - 0.08 - 0.05 * (k % 2)))
        way = Vector((x * 0.32 + rng.uniform(-0.22, 0.22), 0, 1)).normalized()
        bar('ear', [base + way * u * rng.uniform(0.27, 0.33) for u in np.linspace(0, 1, 9)], [0.026, 0.040, 0.056, 0.062, 0.062, 0.056, 0.045, 0.028, 0.006], grain, 10)['part'] = 60 + k


def wall():
    """城の壁の、上のぎざぎざ（2 つの山の間から、顔を出す）"""
    stone = material('wall', (0.86, 0.80, 0.68), 0.8, spots=((0.68, 0.60, 0.48), (1.5, 1.5, 1.5), 0.5, 0.7))
    for x0, x1, z in ((-0.92, 0.92, 0.17), (-0.92, -0.50, 0.46), (0.50, 0.92, 0.46)):
        kit.bevel(kit.slab('stone', (x0, -0.30, -0.02), (x1, -0.06, z), stone, 0.0), 0.022)


def flag():
    """見張りが持っている、青い小旗"""
    wood = material('wood', (0.30, 0.16, 0.08), 0.8)
    cloth = material('cloth', (0.06, 0.22, 0.60), 0.8)
    tube('pole', [((0, 0, -0.42), 0.022), ((0, 0, 0.86), 0.020)], wood, 8)
    ball('knob', (0, 0, 0.88), 0.040, material('gold', (0.86, 0.52, 0.13), 0.36, metal=0.45))
    grid('flag', [[Vector((0.02 + 0.62 * u, 0.05 * math.sin(u * 6), 0.80 - 0.34 * w * (1 - 0.86 * u) - 0.12 * u + 0.04 * math.sin(u * 6))) for u in np.linspace(0, 1, 16)] for w in (0, 0.5, 1)], cloth, 3)


def stone():
    """アーチの石のふりをするための、かぶりもの"""
    grey = material('stone', (0.70, 0.67, 0.60), 0.85, spots=((0.50, 0.48, 0.45), (1.6, 1.6, 3), 0.45, 0.65))
    moss = material('moss', (0.20, 0.43, 0.09), 0.9, spots=((0.36, 0.55, 0.12), (3, 3, 3), 0.42, 0.62))
    a, b = 0.62, 0.50
    verts = [(-a, -0.30, 0.0), (a, -0.30, 0.0), (a, 0.30, 0.0), (-a, 0.30, 0.0), (-b, -0.26, 0.34), (b, -0.26, 0.34), (b, 0.26, 0.34), (-b, 0.26, 0.34)]
    kit.bevel(mesh('stone', verts, kit.BOX, [grey]), 0.035)
    rng = random.Random(3)
    lump('moss', [ball('m', (x, -0.05 + rng.uniform(-0.12, 0.05), 0.33), 1, moss, (rng.uniform(0.12, 0.18), 0.16, 0.055)) for x in (-0.30, -0.10, 0.12, 0.30)] + [ball('m', (x, -0.27, z), 1, moss, (0.055, 0.035, 0.09)) for x, z in ((-0.26, 0.25), (-0.05, 0.20), (0.22, 0.26))], moss, 0.014, 2)


def chute():
    """うさぎの耳の付いた落下傘。原点は、蟹がつかまる所（はさみの高さ）"""
    white = material('canvas', (0.92, 0.90, 0.84), 0.85)
    blue = material('blue', (0.05, 0.24, 0.66), 0.85)
    pink = material('pink', (0.96, 0.52, 0.46), 0.8)
    rope = material('rope', (0.30, 0.17, 0.08), 0.9)
    top, wide, tall, n, m = 1.20, 0.92, 0.62, 16, 96
    rows, tones = [], []
    for i in range(n + 1):
        t = math.pi / 2 * i / n
        rows.append([Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a) * 0.9, 0)) * wide * (1 + 0.035 * abs(math.sin(a * 4)) * math.sin(t) ** 3) + Vector((0, 0, top - tall + 0.03 * abs(math.sin(a * 4)) * (i / n) ** 4 + math.cos(t) * tall)) for a in np.linspace(0, math.tau, m + 1)])
    for i in range(n):
        for j in range(m):
            tones.append(1 if (j * 8 // m) % 2 or i == n - 2 else 0)
    grid('canopy', rows, [white, blue], 3, tones)
    for s in SIDES:
        for name, mat, k, front in (('ear', white, 1.0, 0.0), ('inner', pink, 0.56, -0.05)):
            ear_rows = []
            for u in np.linspace(0.0 if name == 'ear' else 0.12, 1.0 if name == 'ear' else 0.90, 14):
                at = Vector((s * (0.24 + 0.22 * u + 0.12 * u * u), 0, top - 0.10 + 0.72 * u))
                w = 0.135 * k * (0.7 + 0.6 * math.sin(math.pi * min(1, u * 0.95))) * (1 if u < 0.84 else math.sqrt(max(0, 1 - ((u - 0.84) / 0.17) ** 2)))
                ear_rows.append([at + Vector((math.cos(a) * w, front + math.sin(a) * 0.045 * min(1, w / 0.04), -s * math.cos(a) * w * 0.35)) for a in np.linspace(0, math.tau, 19)])
            grid(name, ear_rows, mat, 12 + (s > 0) + (name == 'inner') * 2)
    for s in SIDES:
        for a in (0.10, 0.80, 1.40):
            x, y = math.cos(a) * wide * s, -math.sin(a) * wide * 0.9
            tube('string', [((s * 0.36, -0.06, 0.02), 0.009), ((x, y, top - tall + 0.03), 0.009)], rope, 5)


def scrap():
    """舞い散る紙きれ（色は、描くときに付ける）"""
    grid('scrap', [[Vector((x, 0.10 * math.sin(x * 5), z)) for x in np.linspace(-0.16, 0.16, 9)] for z in (-0.10, 0.10)], material('paper', (0.95, 0.95, 0.95), 0.9))


THINGS = {'bush': bush, 'wheat': wheat, 'wall': wall, 'flag': flag, 'stone': stone, 'chute': chute, 'scrap': scrap}
