"""
バイオハザード RE:4 の世界の、武器商人の台：骨組みにかけた幌・厚い布をかけた台・うしろの棚。
布は、2 枚とも、ほんとうに落として計算する（cloth.py）。台の布は、縁に打った鋲のあいだでたるみ、そのまま足もとまで折り目が下りる。幌は、垂木のあいだで、重さのぶんだけ腹が出る。
品物は、別のモデルを上に置く。原点は、台の真ん中の足もと、手前が表。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_stall.py
できたら: node scripts/pack-models.mjs rescue
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from cloth import Sheet  # noqa: E402
from craft import QUICK  # noqa: E402
from heap import Heap, R, T, TAU  # noqa: E402
from kit import slab, start  # noqa: E402
from rustic import barrel, crate, lamp, lights_on  # noqa: E402

# 台の布：横幅・台の上の奥行き・前へ垂れる長さ・台の面の高さ・手前の縁
WIDE, DEEP, HANG, TOP, FRONT = 2.44, 0.84, 0.76, 0.928, -0.474
# 幌：半幅・うしろの柱・梁の高さ（手前と奥）・手前の梁・前へ垂れる長さ
HALF, BACK, LOW, HIGH, EAVE, FLAP = 1.80, 1.30, 2.06, 2.57, -0.80, 0.34
RAFTERS = (-1.55, -0.50, 0.54, 1.55)


def web(h, sheet, us, vs, key, lift=0.0, grain=1.0, tone=None):
    """布の一部を、しわに沿って張る。key(i, j, 半分) は、升目の、対角線で分けた 2 枚それぞれの質感（None なら張らない）"""
    spots = [sheet.at(u, v, lift) for v in vs for u in us]
    seats = [(u * grain, v * grain) for v in vs for u in us]
    n, lots = len(us), {}
    for j in range(len(vs) - 1):
        for i in range(n - 1):
            a, b, c, d = j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i
            # 対角線は、2 升ごとに向きを変える（ひし形の模様が、三角 4 枚で描ける）
            halves = ((a, d, b), (b, d, c)) if (i + j) % 2 == 0 else ((a, c, b), (a, d, c))
            keys = [key(i, j, k) for k in (0, 1)]
            if keys[0] == keys[1]:
                halves, keys = ((a, d, c, b),), keys[:1]
            for face, one in zip(halves, keys):
                if one:
                    lots.setdefault(one, []).append(face)
    for one, faces in lots.items():
        used = sorted({i for f in faces for i in f})
        seat = {i: k for k, i in enumerate(used)}
        h.add(one, [spots[i] for i in used], [tuple(seat[i] for i in f) for f in faces], None, False, tone, [seats[i] for i in used])


def cord(h, sheet, line, thick, key, lift=0.0):
    """布の縁をくるむ、太いひも"""
    h.pipe(key, [tuple(sheet.at(u, v, lift)) for u, v in line], thick, 5, tone=1.0)


def patch(h, sheet, middle, size, turn, key, lift=0.004):
    """当て布。四辺を、大きな針目で縫い留めてある"""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    place = lambda x, y: (middle[0] + x * c - y * s, middle[1] + x * s + y * c)
    n = 6
    grid = [place((i / n - 0.5) * size[0], (j / n - 0.5) * size[1]) for j in range(n + 1) for i in range(n + 1)]
    h.add(key, [sheet.at(u, v, lift) for u, v in grid], [(j * 7 + i, j * 7 + i + 7, j * 7 + i + 8, j * 7 + i + 1) for j in range(n) for i in range(n)], None, True, None, grid)
    for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
        long_ = math.hypot((b[0] - a[0]) * size[0], (b[1] - a[1]) * size[1]) / 2
        for k in range(count := max(3, round(long_ / 0.055))):
            t = (k + 0.5) / count
            x, y = (a[0] + (b[0] - a[0]) * t) * size[0] / 2, (a[1] + (b[1] - a[1]) * t) * size[1] / 2
            out = (0, a[1] * 0.016) if a[1] == b[1] else (a[0] * 0.016, 0)
            h.pipe('yarn', [tuple(sheet.at(*place(x - out[0], y - out[1]), lift + 0.002)), tuple(sheet.at(*place(x, y), lift + 0.006)), tuple(sheet.at(*place(x + out[0], y + out[1]), 0.003))], 0.0035, 4)


def emblem(h, sheet, middle, size):
    """店のしるしの、兔の刺しゅう：片方の耳は立ち、片方は垂れて、目は × 。布の折り目に沿うよう、細かく分けて置く"""
    def blob(rx, ry, x, y, turn, key, lift, inner=0.0):
        rings = [1.0, 0.72, 0.44, 0.18] if not inner else [1.0, inner]
        sides = 28 if not inner else 44
        spots = [(x + k * (math.cos(t) * rx * math.cos(turn) - math.sin(t) * ry * math.sin(turn)), y + k * (math.cos(t) * rx * math.sin(turn) + math.sin(t) * ry * math.cos(turn))) for k in rings for t in np.arange(sides) / sides * TAU]
        faces = [(r * sides + i, r * sides + (i + 1) % sides, (r + 1) * sides + (i + 1) % sides, (r + 1) * sides + i) for r in range(len(rings) - 1) for i in range(sides)]
        if not inner:
            faces.append(tuple(range((len(rings) - 1) * sides, len(rings) * sides)))
        put(spots, faces, key, lift)

    def put(spots, faces, key, lift):
        uv = [(middle[0] + x * size, middle[1] - y * size) for x, y in spots]
        h.add(key, [sheet.at(u, v, lift) for u, v in uv], faces, None, False, 1.0, uv)

    blob(0.36, 0.29, 0, -0.12, 0, 'gilt', 0.006)
    blob(0.105, 0.31, 0.20, 0.34, -0.28, 'gilt', 0.006)
    blob(0.105, 0.28, -0.40, 0.08, -0.55, 'gilt', 0.006)
    for x in (-0.15, 0.15):
        for turn in (45, -45):
            c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
            put([(x + a * c - b * s, -0.11 + a * s + b * c) for a, b in ((-0.085, -0.020), (0.085, -0.020), (0.085, 0.020), (-0.085, 0.020))], [(0, 1, 2, 3)], 'drape', 0.0085)
    for rim, width in ((0.80, 0.955), (0.72, 0.975)):
        blob(rim, rim, 0, 0.06, 0, 'gilt', 0.006, width)


def counter(h):
    """台と、かけた布"""
    for x in (-1.15, 1.15):
        for y in (-0.36, 0.36):
            h.beam('timber', (x + 0.10 * math.copysign(1, x), y * 1.25, 0), (x, y, 0.86), 0.075, 0.075, (0, 1, 0), 0.01)
        h.box('timber', (x - 0.05, -0.40, 0.80), (x + 0.05, 0.40, 0.88), 0.01, 1)
    h.box('timber', (-1.2, -0.03, 0.28), (1.2, 0.04, 0.36), 0.01, 0)
    for i in range(4):
        h.box('plank', (-1.40, -0.46 + i * 0.232, 0.88), (1.40, -0.232 + i * 0.232, 0.92), 0.006, 0, crook=0.004)

    bend = 0.022
    def laid(u, v):
        x, far = u - WIDE / 2, v - DEEP + bend
        if far < 0:
            return x, FRONT + DEEP - v, TOP
        if far < bend * math.pi / 2:
            return x, FRONT + bend - bend * math.sin(far / bend), TOP - bend + bend * math.cos(far / bend)
        # まっすぐ垂れた布だと、折り目の寄る向きが決まらないので、はじめから、わずかに波打たせておく
        down = far - bend * math.pi / 2
        return x, FRONT - 0.006 * math.sin(u * 19 + 1.7 * math.sin(u * 5)) * min(1, down * 8), TOP - bend - down

    # 鋲は、手で打ったので、間がそろわない
    nails = np.linspace(0.035, WIDE - 0.035, 8) + np.array([0, 0.03, -0.045, 0.02, -0.02, 0.05, -0.03, 0])
    table = slab('table', (-1.40, FRONT + 0.010, 0.60), (1.40, 0.47, TOP - 0.008), None, 0.018)
    step = 0.026 if QUICK else 0.0165
    def pinned(at):
        near = np.abs(at[:, 0, None] + WIDE / 2 - nails[None]).min(1) < step * 0.6
        return ((at[:, 1] > FRONT + 0.075) | (near & (np.abs(at[:, 2] - (TOP - bend)) < step))).astype(float)
    sheet = Sheet('drape', WIDE, DEEP + HANG, step, laid).drop([table], frames=46 if QUICK else 64, loose=0.13, bend=0.8, stiff=20, mass=0.5, pinned=pinned, gap=0.005)
    import bpy
    bpy.data.objects.remove(table)
    # 台の上にも、置いた物の下へ引っぱられた、低いしわを少し寄せる
    p = sheet.p
    flat = np.clip((p[..., 1] - FRONT - 0.06) / 0.10, 0, 1)
    x, y = p[..., 0], p[..., 1]
    p[..., 2] += flat * 0.0022 * (np.sin(x * 9 + y * 21 + 2 * np.sin(x * 3.1)) + np.sin(x * 23 - y * 13 + 1.0) * 0.6 + 0.6)
    sheet.keep(p)

    us = np.linspace(0, WIDE, 81)
    whole = DEEP + HANG
    band = [0.0, 0.020, 0.032, 0.0625, 0.093, 0.105]
    front = np.linspace(DEEP - 0.03, whole - band[-1], 24)
    vs = np.concatenate([np.linspace(0, DEEP - 0.09, 9), [DEEP - 0.055], front, whole - np.array(band[-2::-1])])
    first = len(vs) - len(band)

    def key(i, j, half):
        """裾の織り模様：金の線 2 本のあいだに、ひし形を並べる"""
        row = j - first
        if row in (0, 3):
            return 'gilt'
        if row in (1, 2):
            inner = 1 if (i + j) % 2 == 0 else 0
            # 2×2 升の真ん中に触れる三角だけを、金にする
            at = (i % 2, row - 1)
            touch = {(0, 0): 1, (1, 0): 1, (0, 1): 0, (1, 1): 0}[at]
            return 'gilt' if half == touch else 'dusk'
        return 'drape'
    web(h, sheet, us, vs, key)
    cord(h, sheet, [(u, whole) for u in np.linspace(0, WIDE, 76)], 0.0065, 'gilt')
    for u in (0, WIDE):
        cord(h, sheet, [(u, v) for v in np.linspace(DEEP - 0.25, whole, 26)], 0.0055, 'gilt')
    for u in nails:
        spot, out = sheet.at(u, DEEP + 0.012), sheet.at(u, DEEP + 0.012, 1.0)
        with h.at(T(*spot), R('X', 90)):
            h.lathe('stud', [(0.0125, -0.002), (0.0120, 0.003), (0.0085, 0.0068), (0, 0.0085)], 9)
    for u in (0, WIDE):
        x, y, z = sheet.at(u, whole)
        with h.at(T(x, y, z - 0.085)):
            h.lathe('gilt', [(0, 0.095), (0.006, 0.092), (0.012, 0.080), (0.008, 0.068), (0.013, 0.058), (0.019, 0.030), (0.021, 0.0), (0, 0.002)], 9, wobble=0.06)
    # 店のしるしは、手前の木箱に隠れない高さで、ランタンの明かりが届く左寄りに置く（2 本の鋲のあいだの、布が平らな所）
    emblem(h, sheet, (WIDE / 2 - 0.37, DEEP + 0.185), 0.175)


def canopy(h):
    """骨組みと、幌"""
    for x in (-1.55, 1.55):
        h.box('timber', (x - 0.045, BACK - 0.05, 0), (x + 0.045, BACK + 0.04, 2.60), 0.012, 2)
        h.box('timber', (x - 0.045, -0.85, 0), (x + 0.045, -0.76, 2.05), 0.012, 2)
    rise = (HIGH - LOW) / (BACK - EAVE)
    for x in RAFTERS:
        # 幌を受ける計算上の棒より、少し細く、低くする（そうしないと、角が布を突き抜ける）
        h.beam('timber', (x, EAVE - 0.035, LOW + 0.022 - rise * 0.035), (x, BACK + 0.08, HIGH + 0.022 + rise * 0.08), 0.05, 0.05, (0, 0, 1), 0.01)
    for y, z in ((EAVE, LOW), (BACK, HIGH)):
        h.box('timber', (-1.72, y - 0.04, z - 0.02), (1.72, y + 0.04, z + 0.06), 0.012, 0)

    slope = math.hypot(BACK - EAVE + 0.16, HIGH - LOW)
    edge = EAVE - 0.055
    def laid(u, v):
        x = u - HALF
        if v < slope:
            k = v / slope
            y = BACK + 0.10 + (edge - BACK - 0.10) * k
            return x, y, LOW + 0.112 + rise * (y - EAVE) + 0.01
        down = v - slope
        return x, edge - 0.012 - 0.008 * math.sin(u * 13 + 1.3 * math.sin(u * 4)) * min(1, down * 6), LOW + 0.112 + rise * (edge - EAVE) - down

    import bpy
    bars = []
    for x in RAFTERS:
        bars.append(slab('bar', (x - 0.032, -1.2, -0.03), (x + 0.032, 1.3, 0.03), None, 0.012))
        bars[-1].rotation_euler.x, bars[-1].location = math.atan(rise), (0, (BACK + EAVE) / 2, (LOW + HIGH) / 2 + 0.050)
    for y, z in ((EAVE, LOW), (BACK, HIGH)):
        bars.append(slab('bar', (-1.75, y - 0.045, z - 0.05), (1.75, y + 0.045, z + 0.065), None, 0.014))
    for one in bars:
        bpy.context.view_layer.update()
        one.data.transform(one.matrix_world)
        one.matrix_world.identity()
    ties = np.linspace(0.05, HALF * 2 - 0.05, 12) + np.array([0, 0.02, -0.03, 0.03, 0.01, -0.03, 0.03, 0.0, -0.02, 0.03, -0.01, 0])
    step = 0.045 if QUICK else 0.029
    def pinned(at):
        x = at[:, 0] + HALF
        tack = np.abs(x[:, None] - ties[None]).min(1) < step * 0.6
        return ((at[:, 1] > BACK + 0.02) | (tack & (np.abs(at[:, 1] - edge) < step * 0.8) & (at[:, 2] > LOW + 0.05))).astype(float)
    sheet = Sheet('hood', HALF * 2, slope + FLAP, step, laid).drop(bars, frames=40 if QUICK else 60, loose=0.032, bend=1.6, stiff=20, mass=0.45, pinned=pinned, gap=0.006, themselves=False)
    for one in bars:
        bpy.data.objects.remove(one)

    # 垂木の両わきには、かならず点を置く（粗くすると、尾根が下がって、垂木が突き出る）
    ribs = np.array([x + HALF + s for x in RAFTERS for s in (-0.036, 0.036)])
    us = np.array(sorted([u for u in np.linspace(0, HALF * 2, 57) if np.abs(ribs - u).min() > 0.034] + list(ribs)))
    web(h, sheet, us, np.linspace(0, slope, 27), lambda i, j, k: 'hood')
    # 垂れた縁は、山形に切って、濃い布で縁取る。山の大きさは、少しずつ違う
    teeth = 9
    def reach(u):
        k = u / (HALF * 2) * teeth
        one = int(min(k, teeth - 1e-6))
        t = k - one
        size = (0.30, 0.285, 0.31, 0.295, 0.30, 0.28, 0.305, 0.29, 0.30)[one]
        return 0.150 + (size - 0.150) * math.sin(math.pi * t) ** 0.72
    us = np.linspace(0, HALF * 2, teeth * 14 + 1)
    spots, seats, rows = [], [], 7
    for j in range(rows + 1):
        for u in us:
            v = slope + reach(u) * j / rows
            spots.append(sheet.at(u, v))
            seats.append((u, v))
    n = len(us)
    h.add('hood', spots, [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(rows) for i in range(n - 1)], None, False, None, seats)
    cord(h, sheet, [(u, slope + reach(u)) for u in us], 0.0080, 'bound')
    cord(h, sheet, [(u, slope + reach(u) - 0.030) for u in us], 0.0030, 'bound', 0.002)
    for u, v, size, turn, key in ((0.74, slope - 0.62, (0.34, 0.26), 8, 'mend'), (2.52, slope - 0.95, (0.26, 0.30), -11, 'hood'), (1.62, slope + 0.10, (0.15, 0.12), -6, 'mend')):
        patch(h, sheet, (u, v), size, turn, key)
    # 手前の梁へ、輪にした縄でくくる
    for u in ties[::2]:
        x = u - HALF
        loop = [(x + 0.012 * math.sin(a * 2), EAVE + math.cos(a) * 0.066, LOW + 0.030 + math.sin(a) * 0.082) for a in np.linspace(0, TAU, 11)[:-1]]
        h.pipe('yarn', loop, 0.0075, 5, closed=True)
    for x in (-1.55, 1.55):
        for k in range(4):
            z = 1.93 + k * 0.021
            h.pipe('yarn', [(x + sx * 0.056, -0.805 + sy * 0.056, z + 0.004 * sx) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 0.0095, 5, closed=True)


def stall():
    # うしろの棚までの奥行き（BACK）は、台との間に、武器商人が立てるだけ空けてある
    h = lights_on(Heap(12))
    h.skin('drape', 'hessian_230', 0.27, (0.115, 0.062, 0.150), 1.0, bump=0.8, vary=0, two=True)
    h.skin('dusk', 'hessian_230', 0.27, (0.050, 0.026, 0.068), 1.0, bump=0.8, vary=0, two=True)
    h.skin('gilt', 'hessian_230', 0.16, (0.40, 0.255, 0.085), 0.85, bump=0.9, vary=0.03, two=True)
    h.skin('hood', 'hessian_230', 0.7, (0.24, 0.20, 0.17), 1.0, vary=0.04, two=True)
    h.skin('mend', 'hessian_230', 0.35, (0.30, 0.17, 0.12), 1.0, vary=0.06, two=True)
    h.skin('bound', 'hessian_230', 0.20, (0.105, 0.060, 0.105), 1.0, vary=0.04)
    h.skin('yarn', 'hessian_230', 0.10, (0.46, 0.37, 0.25), 1.0, vary=0.10)
    h.skin('stud', None, tint=(0.34, 0.22, 0.09), rough=0.42, metal=0.8, vary=0.15)
    counter(h)
    canopy(h)
    # うしろの板と棚。小瓶や箱が並ぶ
    for i in range(16):
        x = -1.52 + i * 0.19
        h.box('board', (x + 0.003, BACK, 0.10 + h.rng.uniform(-0.05, 0.03)), (x + 0.187, BACK + 0.025, 2.44 + h.rng.uniform(-0.05, 0.05)), 0.005, 2, tone=0.7)
    for z in (1.22, 1.68):
        h.box('plank', (-1.45, BACK - 0.24, z), (1.45, BACK, z + 0.03), 0.006, 0)
        for x in (-1.2, 0, 1.2):
            h.beam('timber', (x, BACK, z - 0.16), (x, BACK - 0.20, z), 0.03, 0.03, (1, 0, 0), 0.004)
    # 台の上の、青い火をたく鉄の鉢（火は、サイトの側で置く）
    with h.at(T(0.04, -0.12, 0.925)):
        h.lathe('iron', [(0, 0.035), (0.075, 0.038), (0.118, 0.066), (0.132, 0.100), (0.140, 0.102), (0.138, 0.092), (0.124, 0.056), (0.080, 0.024), (0, 0.020)], 26)
        for i in range(3):
            a = TAU * i / 3 + 0.4
            h.pipe('iron', [(math.cos(a) * 0.075, math.sin(a) * 0.075, 0.034), (math.cos(a) * 0.105, math.sin(a) * 0.105, 0.0)], [0.010, 0.007], 6)
        for i in range(16):
            a, r = h.rng.uniform(0, TAU), h.rng.uniform(0, 0.085)
            with h.at(T(math.cos(a) * r, math.sin(a) * r, 0.066), R('Z', h.rng.uniform(0, 180)), R('X', h.rng.uniform(-30, 30))):
                h.box('dark', (-0.028, -0.020, -0.012), (0.028, 0.020, 0.016), 0.006, crook=0.006)
    # 縁につるした明かりと、足もとの荷
    h.pipe('iron', [(-1.25, -0.82, 2.04), (-1.25, -0.82, 1.92)], 0.006, 5)
    with h.at(T(-1.25, -0.82, 1.52)):
        lamp(h)
    with h.at(T(1.95, -0.10, 0), R('Z', -12)):
        crate(h, (0.62, 0.55, 0.50))
    with h.at(T(-2.05, 0.15, 0)):
        barrel(h, 0.80, 0.30)
    h.send('stall', 0.7, 0.9, 0.0, views=((0, 6), (24, 12)), size=1100)


if __name__ == '__main__':
    start()
    stall()
