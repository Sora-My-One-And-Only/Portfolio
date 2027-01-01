"""
ゼルダの世界の道具：道しるべの板（board0〜3）と柱（pole）、たき火の薪（logs）、鍋（pot・中身は soup）、池に沈んだ箱（box・lid を、木と鉄に分ける）、作品の絵を張る鉄の板（plate）。
どれも、動かす軸を原点にして作り、陰りを焼くために、間を空けて並べる（サイトの src/lib/stage/zelda/gear.ts が、真ん中へ戻す）。
頂点の色は、赤が陰り、緑が 2 組の色の混ざりぐあい（木は樹皮と割れ目、鉄は黒い鉄と青銅）、青がすり減った角。
"""
import math

import bmesh
import numpy as np

from heap import TAU, Heap, R, T
from kit import arguments, start
from reliefs import worn

# 並べる順と間（src/lib/stage/zelda/gear.ts の PIECES・APART と同じ。いちばん広い鉄の板が、となりに触れない間）
APART = 5.0
PIECES = ('board0', 'board1', 'board2', 'board3', 'pole', 'logs', 'pot', 'box', 'lid', 'plate')
# 道しるべの板（camp.ts の BOARD_W・BOARD_H）と、作品の絵の大きさ（iron.ts の PLATE_W・PLATE_H）
BOARD, PLATE = (1.86, 0.33), (5.3, 2.981)


def piece(h, name):
    return h.at(T(PIECES.index(name) * APART))


def plank(h, key, outline, lo, hi, kind=0.0, shade=1.0, soft=0.009, inset=0.018, long=0, segments=2, slices=()):
    """輪郭（x, z）を、y = lo〜hi の厚みにした板。縁はすり減っている"""
    bm = bmesh.new()
    front, back = ([bm.verts.new((x, y, z)) for x, z in outline] for y in (lo, hi))
    bm.faces.new(front)
    bm.faces.new(back[::-1])
    for i in range(len(outline)):
        j = (i + 1) % len(outline)
        bm.faces.new((front[i], back[i], back[j], front[j]))
    worn(h, bm, key, shade, soft, inset, slices, kind, long, segments, sharp=0.35, even=False)


def bar(h, key, lo, hi, rng, kind=0.0, shade=1.0, soft=0.008, crook=0.0, long=None, segments=1, inset=0.016):
    """角のすり減った、まっすぐな棒。木目は、いちばん長い辺に走る"""
    lo, hi = np.array(lo, float), np.array(hi, float)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = (lo + hi) / 2 + np.array(v.co) * (hi - lo) + rng.uniform(-crook, crook, 3)
    worn(h, bm, key, shade * rng.uniform(0.94, 1.05), soft, inset, kind=kind, long=int(np.argmax(hi - lo)) if long is None else long, segments=segments)


def rivet(h, key, x, y, z, r, kind=0.0, turn=None, sides=7):
    """打った鋲の、丸い頭。手前（-y）を向く"""
    rows = [(r, 0.0, 0.55, 0.0), (r * 0.94, r * 0.34, 1.0, 0.25), (r * 0.52, r * 0.66, 1.0, 0.8)]
    spots, tones = [], []
    for wide, high, shade, rim in rows:
        for i in range(sides):
            a = TAU * i / sides + 0.3
            spots.append((wide * math.cos(a), -high, wide * math.sin(a)))
            tones.append((shade, shade * kind, rim))
    faces = [(j * sides + i, j * sides + (i + 1) % sides, (j + 1) * sides + (i + 1) % sides, (j + 1) * sides + i) for j in range(2) for i in range(sides)] + [tuple(range(2 * sides, 3 * sides))]
    with h.at(T(x, y, z), *([turn] if turn is not None else [])):
        h.add(key, spots, faces, 0, True, np.array(tones))


# ---- 道しるべ ----

def boards(h):
    """4 枚の板。片方の端は矢印の形、もう片方は、割れた木口。板ごとに、欠け方が違う"""
    half, high = BOARD[0] / 2, BOARD[1] / 2
    for i in range(4):
        rng, way = np.random.default_rng(40 + i), -1 if i % 2 else 1
        outline = []
        # 割れた木口：幅の違う木っ端が、ばらばらの長さで残っている
        cuts = np.concatenate([[-0.96], np.sort(rng.uniform(-0.74, 0.74, 3)), [0.96]]) * high
        for k, (a, b) in enumerate(zip(cuts, cuts[1:])):
            out, slant = rng.uniform(-0.030, 0.034), rng.uniform(-0.012, 0.012)
            outline += [(-half + out + slant, a + 0.005), (-half + out - slant, b - 0.005)]
            if k < 3:
                notch = -half + out + rng.uniform(0.022, 0.060)
                outline += [(notch, b - 0.003), (notch - 0.003, b + 0.003)]
        # 長い縁は、手で引いたので、まっすぐではない
        for x in np.linspace(-half + 0.34, half - 0.42, 4):
            outline.append((x, high * rng.uniform(0.945, 1.0)))
        tip = high * rng.uniform(-0.08, 0.10)
        outline += [(half - 0.165, high * 0.97), (half - 0.02, high * 0.50), (half + 0.118, tip + 0.022), (half + 0.126, tip - 0.016), (half - 0.03, -high * 0.52), (half - 0.175, -high * 0.99)]
        for x in np.linspace(half - 0.42, -half + 0.34, 4):
            outline.append((x, -high * rng.uniform(0.945, 1.0)))
        kind, turn = (0.10, 0.62, 0.0, 0.85)[i], [(x * way, z) for x, z in outline]
        with piece(h, f'board{i}'):
            key = f'board{i}'
            plank(h, key, turn[::way], -0.036, 0.022, kind, soft=0.010, inset=0.016, slices=[(0, x) for x in np.linspace(-0.72, 0.72, 7)])
            # 木口から入った、細い割れ目
            for _ in range(2):
                z, reach = rng.uniform(-0.7, 0.7) * high, rng.uniform(0.16, 0.38)
                points = [(-half + 0.05, z + 0.0035), (-half + 0.05 + reach * 0.5, z + 0.004), (-half + 0.05 + reach, z + 0.006), (-half + 0.05 + reach * 0.5, z), (-half + 0.05, z - 0.0035)]
                h.add(key, [(x * way, -0.0368, b) for x, b in points][::-way], [tuple(range(5))], 0, True, np.tile((0.20, 0.0, 0.0), (5, 1)))
            # 釘は、真ん中の文字に重ならないよう、上下の縁に打つ
            for x in (-0.055, 0.055):
                with h.at(T(x - 0.16 * way, 0, rng.uniform(-0.006, 0.006))):
                    rivet(h, key, 0, -0.034, 0.127, 0.0155, sides=6)
                    rivet(h, key, 0, -0.034, -0.127, 0.0155, sides=6)
                    for v in h.tones[-2:]:
                        # 木の色を着るので、暗くして鉄に見せる
                        v[:] = v * (0.26, 0, 0.4)


def pole(h):
    """手斧で面を取った柱。頭は斜めに落としてある"""
    rng, sides = np.random.default_rng(7), 9
    turns = np.arange(sides) * TAU / sides + rng.uniform(-0.10, 0.10, sides)
    levels = np.concatenate([np.linspace(-0.20, 2.64, 11), [2.70]])
    spots, tones, seats = [], [], []
    ridge = np.column_stack([turns + d for d in (-0.13, -0.05, 0.05, 0.13)]).ravel()
    for k, z in enumerate(levels):
        r = (0.108 - 0.030 * max(0, z) / 2.7) * (1 if k < len(levels) - 1 else 0.86)
        dent = np.repeat(1 + 0.045 * rng.uniform(-1, 1, sides), 4)
        # 板の下と、地面の近くは暗い
        dark = 1 - 0.36 * max(math.exp(-((z - (seat - 0.19)) / 0.07) ** 2) for seat in (2.22, 1.78, 1.34, 0.90)) - 0.30 * math.exp(-max(0, z - 0.05) / 0.16)
        for j, a in enumerate(ridge):
            x, y = r * dent[j] * math.cos(a), r * dent[j] * math.sin(a)
            spots.append((x + 0.012 * math.sin(z * 1.7), y + 0.085 + 0.010 * math.cos(z * 1.2), z + (0.55 * x if k >= len(levels) - 2 else 0)))
            tones.append((dark, 0.0, 0.85 if j % 4 in (1, 2) or k == len(levels) - 1 else 0.0))
            seats.append((z, r * a))
    n = len(ridge)
    faces = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(len(levels) - 1) for j in range(n)]
    with piece(h, 'pole'):
        h.add('pole', spots, faces, None, True, np.array(tones), seats)
        ring = spots[-n:]
        h.add('pole', ring, [tuple(range(n))], 0, True, np.tile((1.0, 1.0, 0.0), (n, 1)))
        # 乾いて入った、縦の割れ目
        for a, lo, hi in ((-1.35, 1.96, 2.60), (-1.9, 0.30, 0.66), (-1.2, 0.12, 0.44)):
            at = lambda z, off: ((0.108 - 0.030 * z / 2.7) * 1.02 * math.cos(a + off) + 0.012 * math.sin(z * 1.7), (0.108 - 0.030 * z / 2.7) * 1.02 * math.sin(a + off) + 0.085 + 0.010 * math.cos(z * 1.2), z)
            mid = (lo + hi) / 2
            h.add('pole', [at(lo, 0), at(mid, 0.045), at(hi, 0.02), at(mid, -0.03)], [(0, 1, 2, 3)], 2, True, np.tile((0.16, 0.0, 0.0), (4, 1)))


# ---- たき火 ----

def log(h, rng, long_, r, quarter=False):
    """割った薪（x に沿う）。丸い側は樹皮、平らな面は割れた木。先（x = long_）は、焦げて細い"""
    arc = np.linspace(-0.25 * math.pi, 0.25 * math.pi, 5) if quarter else np.linspace(-0.5 * math.pi, 0.5 * math.pi, 7)
    ring = [(r * math.cos(a), r * math.sin(a), 0.0, 0.0) for a in arc]
    ring[0], ring[-1] = ring[0][:3] + (0.5,), ring[-1][:3] + (0.5,)
    heart = [(r * 0.08, r * 0.10), (-r * 0.03, 0.0), (r * 0.08, -r * 0.10)] if quarter else [(-r * 0.05, r * 0.45), (r * 0.06, r * 0.02), (-r * 0.04, -r * 0.5)]
    ring += [ring[-1][:2] + (1.0, 0.9)] + [(*p, 1.0, 0.0) for p in heart] + [ring[0][:2] + (1.0, 0.9)]
    levels, n = np.linspace(0, 1, 7), len(ring)
    spots, tones, seats = [], [], []
    for k, t in enumerate(levels):
        char = np.clip((t - 0.45) / 0.5, 0, 1) ** 1.3
        thin, off = (1 - 0.35 * char) * (1 + rng.uniform(-0.04, 0.04)), rng.uniform(-0.05, 0.05, 2) * r
        for j, (y, z, kind, rim) in enumerate(ring):
            wob = 1 + rng.uniform(-0.03, 0.03) * (1 - kind)
            spots.append((t * long_, (y - r * 0.4) * thin * wob + off[0], z * thin * wob + off[1]))
            shade = 1 - 0.90 * char
            tones.append((shade, shade * kind, rim * (1 - char)))
            seats.append((t * long_, j * r * 0.5))
    # 同じ場所に重ねた点（樹皮と割れ目の境）は、ゆれもそろえる
    for k in range(len(levels)):
        a = k * n
        spots[a + n - 1] = spots[a]
        spots[a + len(arc)] = spots[a + len(arc) - 1]
    faces = [(k * n + j, (k + 1) * n + j, (k + 1) * n + j + 1, k * n + j + 1) for k in range(len(levels) - 1) for j in range(n - 1)]
    h.add('logs', spots, [f[::-1] for f in faces], None, True, np.array(tones), seats)
    for row, shade, turn in ((0, 1.05, 1), (len(levels) - 1, 0.10, -1)):
        cap = [spots[row * n + j] for j in range(n) if j not in (len(arc), n - 1)]
        h.add('logs', cap, [tuple(range(len(cap)))[::turn]], 1, True, np.tile((shade, shade, 0.0), (len(cap), 1)))


def logs(h):
    rng = np.random.default_rng(19)
    with piece(h, 'logs'):
        for k, turn in enumerate((28, 146, 262)):
            # 寝かせた 3 本：焦げた先を、真ん中へ寄せる
            with h.at(R('Z', turn), T(0.43, 0, 0.055), R('Z', 180), R('X', (90, 200, 20)[k]), R('Y', -4)):
                log(h, rng, 0.41, 0.062, k == 1)
        for k, turn in enumerate((84, 172, 226, 318)):
            # 立てかけた 4 本
            with h.at(R('Z', turn), T(0.30, 0, 0.02), R('Z', 180), R('Y', -(48 + 4 * (k % 3))), R('X', (70, 160, 250, 110)[k])):
                log(h, rng, 0.43, 0.052, k % 2 == 0)


# ---- 鍋 ----

def pot(h):
    rng = np.random.default_rng(23)
    # （半径, 高さ, 陰り, すり減り）。底から腹へ、口の折り返し、内側へ
    rows = [(0.02, 0.400, .55, 0), (0.20, 0.404, .60, 0), (0.33, 0.445, .70, 0), (0.415, 0.530, .82, 0), (0.448, 0.600, .9, 0), (0.460, 0.612, 1, .9), (0.462, 0.640, 1, .5), (0.450, 0.652, .9, 0), (0.446, 0.720, 1, 0), (0.440, 0.752, .9, 0),
            (0.458, 0.770, 1, 0), (0.490, 0.782, 1, .5), (0.499, 0.798, 1, 1), (0.494, 0.814, 1, 1), (0.470, 0.820, 1, .7), (0.436, 0.814, 1, .9), (0.418, 0.792, .7, .1), (0.408, 0.745, .5, 0), (0.404, 0.690, .4, 0)]
    sides = 32
    with piece(h, 'pot'):
        tones = np.repeat(np.array([(s, 0, e) for _, _, s, e in rows], float), sides + 1, 0)
        h.lathe('pot', [(r, z) for r, z, *_ in rows], sides, tones)
        h.lathe('soup', [(0.406, 0.712), (0.30, 0.722), (0.0, 0.726)], 24, np.array([1.0, 0, 0]))
        for s in (-1, 1):
            # 耳：鋲で留めた座と、ぶら下がる輪
            with h.at(R('Z', 90 * s), T(0, -0.452, 0.705)):
                bar(h, 'pot', (-0.055, -0.016, -0.045), (0.055, 0.012, 0.040), rng, soft=0.007)
                rivet(h, 'pot', -0.036, -0.014, -0.022, 0.010)
                rivet(h, 'pot', 0.036, -0.014, -0.022, 0.010)
                h.pipe('pot', [(0.026 * math.cos(a), -0.018 - 0.026 * math.sin(a), 0.014) for a in np.linspace(0, math.pi, 7)], 0.0095, 6, tone=np.array([1.0, 0, 0.3]))
                ring = [(0.072 * math.sin(a), -0.046 - 0.010 * math.cos(a), -0.050 + 0.072 * math.cos(a)) for a in np.arange(18) * TAU / 18]
                h.pipe('pot', ring, 0.0125, 7, closed=True, tone=np.array([1.0, 0, 0.35]))
        for k in range(3):
            # 足：腹に沿わせて打ち付けた、平たい鉄
            with h.at(R('Z', 30 + 120 * k)):
                path = [(0.540, 0, -0.01), (0.515, 0, 0.02), (0.497, 0, 0.10), (0.480, 0, 0.30), (0.470, 0, 0.46), (0.474, 0, 0.56), (0.470, 0, 0.67)]
                h.pipe('pot', path, [0.030, 0.026, 0.022, 0.022, 0.025, 0.030, 0.026], 8, tone=np.array([1.0, 0, 0.18]), flat=(1.0, 0.55))
                with h.at(R('Z', 90)):
                    rivet(h, 'pot', 0, -0.488, 0.59, 0.011)
                    rivet(h, 'pot', 0, -0.484, 0.64, 0.011)


# ---- 池に沈んだ箱 ----

def chest(h):
    rng = np.random.default_rng(31)
    wood, iron = 'boxwood', 'boxiron'
    with piece(h, 'box'):
        for s in (-1, 1):
            for k, (lo, hi) in enumerate(((0.055, 0.195), (0.200, 0.345), (0.350, 0.492))):
                bar(h, wood, (-0.47, s * 0.315, lo), (0.47, s * 0.268, hi), rng, kind=rng.uniform(0.2, 0.9), crook=0.003)
                bar(h, wood, (s * 0.485, -0.268, lo), (s * 0.438, 0.268, hi), rng, kind=rng.uniform(0.2, 0.9), crook=0.003)
        bar(h, wood, (-0.45, -0.27, 0.05), (0.45, 0.27, 0.085), rng, shade=0.5)
        for lo, hi, out in ((0.0, 0.078, 0.020), (0.462, 0.522, 0.014)):
            # 底と口の枠
            for s in (-1, 1):
                bar(h, iron, (-0.50 - out, s * (0.325 + out), lo), (0.50 + out, s * 0.290, hi), rng, kind=1, soft=0.010)
                bar(h, iron, (s * (0.50 + out), -0.29, lo), (s * 0.465, 0.29, hi), rng, kind=1, soft=0.010)
        for x in (-0.445, 0.0, 0.445):
            for s in (-1, 1):
                bar(h, iron, (x - 0.047, s * 0.329, 0.07), (x + 0.047, s * 0.312, 0.47), rng, kind=1, soft=0.006)
                for z in (0.135, 0.27, 0.405):
                    if x or s > 0 or z < 0.2:
                        rivet(h, iron, x, s * 0.329, z, 0.0165, 1, R('Z', 180) if s > 0 else None)
        for s in (-1, 1):
            for y in (-0.255, 0.255):
                bar(h, iron, (s * 0.499, y - 0.045, 0.07), (s * 0.482, y + 0.045, 0.47), rng, kind=1, soft=0.006)
        # 錠：標志のうさぎと同じ、ばつの目
        h.add(iron, *dish(0.088, -0.327, 0.030, 18), 0, True, dish_tones(18, 1))
        with h.at(T(0, -0.3585, 0.355)):
            for a in (45, -45):
                with h.at(R('Y', a)):
                    bar(h, iron, (-0.050, -0.010, -0.0115), (0.050, 0.004, 0.0115), rng, kind=0, soft=0.004)
    wood, iron = 'lidwood', 'lidiron'
    with piece(h, 'lid'):
        # ふた：後ろの下の縁が、開く軸。y は 0 から手前（-0.66）へ
        deep, high, thick, staves = 0.315, 0.232, 0.040, 7
        spot = lambda a, r=0.0: (-0.33 - (deep + r) * math.cos(a), (high + r) * math.sin(a))
        for k in range(staves):
            a, b = math.pi * (k - 0.03) / staves, math.pi * (k + 1.03) / staves
            outline = [spot(a), spot((a + b) / 2, 0.003), spot(b), spot(b, -thick), spot(a, -thick)]
            with h.at(R('Z', 90)):
                # 回したあとの y が、輪郭の横になる
                plank(h, wood, [(y, z) for y, z in outline], -0.462, 0.462, rng.uniform(0.2, 0.9), rng.uniform(0.94, 1.04), 0.006, 0.014, long=1, segments=1)
        for s in (-1, 1):
            arch = [spot(a, -0.006) for a in np.linspace(0, math.pi, 13)]
            with h.at(R('Z', 90)):
                plank(h, wood, arch, s * 0.466 - 0.020, s * 0.466 + 0.020, 0.4, 0.95, 0.005, 0.014, long=0, segments=1)
            bar(h, iron, (-0.512, -0.33 + s * 0.345, -0.004), (0.512, -0.33 + s * 0.305, 0.048), rng, kind=1, soft=0.009)
            bar(h, iron, (s * 0.512, -0.64, -0.004), (s * 0.470, -0.02, 0.048), rng, kind=1, soft=0.009)
        for x in (-0.445, 0.0, 0.445):
            # 帯：(横, ふくらみ, 陰り, すり減り)
            edge = [(-0.050, -0.006, 0.8, 0), (-0.050, 0.014, 1, 0.9), (-0.042, 0.020, 1, 0.9), (-0.030, 0.020, 1, 0), (0.030, 0.020, 1, 0), (0.042, 0.020, 1, 0.9), (0.050, 0.014, 1, 0.9), (0.050, -0.006, 0.8, 0)]
            turns = np.linspace(0.05, math.pi - 0.05, 17)
            spots = [(x + o, *spot(a, r)) for a in turns for o, r, *_ in edge]
            tones = np.tile([(s, s, e) for *_, s, e in edge], (len(turns), 1))
            n = len(edge)
            h.add(iron, spots, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(turns) - 1) for i in range(n - 1)], 1, True, tones)
            for a in np.linspace(0.42, math.pi - 0.42, 4):
                y, z = spot(a, 0.020)
                with h.at(T(x, y, z), R('X', -math.degrees(math.atan2(math.sin(a) / high, math.cos(a) / deep)))):
                    rivet(h, iron, 0, 0, 0, 0.0165, 1)
        # 掛け金：ふたから、錠の上へ下がる
        bar(h, iron, (-0.052, -0.700, -0.090), (0.052, -0.676, 0.075), rng, kind=1, soft=0.008)
        rivet(h, iron, 0, -0.700, 0.040, 0.018, 0)


def dish(r, y, rise, sides):
    """手前（-y）へ盛り上がった、丸い座（錠の台）。真ん中は z = 0.355"""
    rows = [(r, 0), (r * 0.97, rise * 0.7), (r * 0.88, rise), (r * 0.70, rise), (r * 0.64, rise * 0.72), (0.0, rise * 0.72)]
    spots = [(w * math.cos(TAU * i / sides), y - e, 0.355 + w * math.sin(TAU * i / sides)) for w, e in rows for i in range(sides)]
    faces = [(j * sides + i, j * sides + (i + 1) % sides, (j + 1) * sides + (i + 1) % sides, (j + 1) * sides + i) for j in range(len(rows) - 2) for i in range(sides)]
    k = (len(rows) - 2) * sides
    return spots, faces + [(k + i, k + (i + 1) % sides, k + sides) for i in range(sides)]


def dish_tones(sides, kind):
    rows = [(0.7, 0), (1, 0.9), (1, 0.9), (1, 0.5), (0.6, 0), (0.8, 0)]
    return np.repeat(np.array([(s, s * kind, e) for s, e in rows], float), sides, 0)


# ---- 作品の絵を張る鉄の板 ----

def plate(h):
    """池に沈んだ鉄の板。絵のまわりに、打ち出しの枠・角の当て板・鋲。裏には、筋交い"""
    rng, key = np.random.default_rng(53), 'plate'
    half, high, lip = PLATE[0] / 2 + 0.02, PLATE[1] / 2 + 0.02, 0.235
    with piece(h, 'plate'):
        bar(h, key, (-half - 0.10, -0.10, -high - 0.10), (half + 0.10, 0.07, high + 0.10), rng, shade=0.62, soft=0.02, inset=0.04)
        # 枠：何本かの鉄を、つないである
        for s in (-1, 1):
            for cuts, along in (((-half - lip, -0.92, 0.86, half + lip), 0), ((-high + 0.01, 0.16, high - 0.01), 2)):
                for a, b in zip(cuts, cuts[1:]):
                    side = (high if along == 0 else half)
                    lo, hi = np.zeros(3), np.zeros(3)
                    lo[along], hi[along] = a + 0.006, b - 0.006
                    lo[2 - along], hi[2 - along] = sorted((s * side, s * (side + lip - 0.012)))
                    lo[1], hi[1] = -0.155, 0.125
                    bar(h, key, lo, hi, rng, soft=0.022, crook=0.007, segments=2, inset=0.030)
                    for at in np.linspace(a, b, 4 if along == 0 else 3)[1:-1]:
                        spot = [0, -0.155, 0]
                        spot[along], spot[2 - along] = at + rng.uniform(-0.02, 0.02), s * (side + lip * 0.47)
                        rivet(h, key, *spot, 0.034)
        for x in (-1, 1):
            for z in (-1, 1):
                # 角の当て板：斜めに落とした角に、3 つの鋲
                reach, out = 0.50, lip + 0.028
                outline = [(x * (half + 0.004), z * (high + out)), (x * (half + 0.004), z * (high + out)), (0, 0)]
                outline = [(half + out - reach, high + 0.012), (half + out - reach - 0.045, high + out * 0.52), (half + out - reach, high + out), (half + out - 0.11, high + out), (half + out, high + out - 0.11), (half + out, high + out - reach), (half + out * 0.52, high + out - reach - 0.045), (half + 0.012, high + out - reach), (half + 0.012, high + 0.012)]
                turned = [(a * x, b * z) for a, b in outline]
                plank(h, key, turned[::x * z], -0.198, 0.150, soft=0.016, inset=0.030)
                for a, b in ((half + out * 0.52, high + out * 0.52), (half + out - reach + 0.07, high + out * 0.52), (half + out * 0.52, high + out - reach + 0.07)):
                    rivet(h, key, a * x, -0.198, b * z, 0.040, sides=8)
        # 裏の筋交い
        for a in (1, -1):
            with h.at(R('Y', a * math.degrees(math.atan2(high, half)))):
                bar(h, key, (-3.0, 0.066, -0.10), (3.0, 0.112, 0.10), rng, soft=0.014, segments=1)


def skins(h):
    for k, (key, art) in enumerate([(f'board{i}', 'wood') for i in range(4)] + [('pole', 'wood'), ('logs', 'wood'), ('pot', 'iron'), ('soup', None), ('boxwood', 'wood'), ('boxiron', 'iron'), ('lidwood', 'wood'), ('lidiron', 'iron'), ('plate', 'iron')]):
        # まとめるときに、同じ質感として 1 つにされないよう、荒さを変えておく。tile は、絵 1 枚の幅（m）
        h.skin(key, art, tile={'pole': 0.50, 'logs': 0.26, 'boxwood': 0.48, 'lidwood': 0.48, 'pot': 0.50, 'boxiron': 0.44, 'lidiron': 0.44, 'plate': 1.10}.get(key, 0.74), rough=1.0 - k * 0.05, vary=0.0)


def gear():
    h = Heap(5)
    skins(h)
    for make in (boards, pole, logs, pot, chest, plate):
        make(h)
    h.send('zelda-gear', far=0.35, depth=0.85, angle=40, samples=64, size=600)


if __name__ == '__main__':
    start()
    for name in arguments() or ['gear']:
        globals()[name]()
