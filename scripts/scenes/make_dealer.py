"""
バイオハザード RE:4 の世界の、武器商人の兎：金の縁取りの外套・編んだえり巻き・胸の弾帯・品物をくくりつけた大きな荷。
いつも、台の向こうに正面を向いて立つので、外套の背中と、台に隠れるすそは書き出さない。体と頭巾の作り方は make_folk.py。
長さは m、足もとが原点、正面が -y。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_dealer.py
できたら: node scripts/pack-models.mjs rescue dealer
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
from cloth import points, rims, shape, thin  # noqa: E402
from heap import Heap, R, S, T, TAU  # noqa: E402
from kit import start  # noqa: E402
from make_folk import HEAD, face, hood, robe, skins  # noqa: E402

# 台に手を置いている（肩・ひじ・手）
LEANS = [((s * 0.170, 0.000, 1.330), (s * 0.255, -0.110, 1.120), (s * 0.200, -0.330, 1.060)) for s in (-1, 1)]
# 外套の布の升目（ひと回り・縦）と、台に隠れる高さ
AROUND, DOWN, HIDDEN = 128, 76, 0.80
# 毛布の色（灰色の毛織物に掛ける）
TAN, WINE, MILK, INK = np.array([0.86, 0.60, 0.34]), np.array([0.62, 0.085, 0.060]), np.array([1.25, 1.10, 0.84]), np.array([0.12, 0.155, 0.27])


def materials(h):
    skins(h, (0.046, 0.026, 0.060), 'twill_wool', 0.26)
    h.skin('scarf', 'knit_yarn', 0.20, (0.34, 0.036, 0.022), 1.0, bump=1.3, vary=0.0, two=True)
    h.skin('wool', 'twill_wool', 0.17, (0.56, 0.56, 0.56), 1.0, bump=1.4, vary=0.0, two=True)
    h.skin('patch', 'wool_felt', 0.10, (0.26, 0.12, 0.062), 1.0, vary=0.0)
    h.skin('bag', 'hessian_230', 0.30, (0.36, 0.25, 0.145), 1.0, bump=1.4, vary=0.0)
    h.skin('hide', 'saddle_leather', 0.16, (0.46, 0.40, 0.37), 1.0, vary=0.08, two=True)
    h.skin('brass', 'aged_brass', 0.10, (0.95, 0.90, 0.82), 0.85, 1.0, vary=0.08)
    h.skin('gilt', 'hessian_230', 0.12, (0.46, 0.235, 0.050), 0.85, 0.15, bump=1.2, vary=0.0)
    h.skin('yarn', 'rope_yarn', 0.05, (0.60, 0.48, 0.32), 1.0, vary=0.08)
    h.skin('rope', 'rope_yarn', 0.085, (0.56, 0.43, 0.26), 1.0, vary=0.06)
    h.skin('glass', None, tint=(0.010, 0.060, 0.030), rough=0.06, vary=0.0)
    h.skin('tin', None, tint=(0.34, 0.34, 0.33), rough=0.34, metal=0.9, vary=0.05)
    h.skin('cork', None, tint=(0.34, 0.21, 0.11), rough=0.9, vary=0.05)
    h.skin('felt', 'wool_felt', 0.10, (0.26, 0.28, 0.15), 1.0, vary=0.0)
    h.skin('leaf', None, tint=(1, 1, 1), rough=0.62, vary=0.0, two=True)
    h.skin('shell', None, tint=(0.36, 0.016, 0.012), rough=0.38, vary=0.10)


def worn(obj, seed=0, low=0.34, high=0.55):
    """ひだの山は、こすれて白っぽく、谷は暗い。ところどころ、日に焼けて、色がむらになる"""
    at, n = points(obj), len(obj.data.vertices)
    way = np.empty(n * 3)
    obj.data.vertices.foreach_get('normal', way)
    edge = np.array([e.vertices for e in obj.data.edges])

    def near(v):
        out, count = np.zeros((n, v.shape[1])), np.zeros((n, 1))
        for a, b in (edge.T, edge.T[::-1]):
            np.add.at(out, a, v[b])
            np.add.at(count, a, 1)
        return out / np.maximum(count, 1)

    wide = at
    for _ in range(5):
        wide = near(wide)
    k = ((at - wide) * way.reshape(-1, 3)).sum(1, keepdims=True)
    for _ in range(2):
        k = (k + near(k)) / 2
    k = np.clip(k / (2.0 * k.std() + 1e-9), -1, 1)
    rng = np.random.default_rng(seed)
    sun = sum(np.sin(at @ rng.normal(0, 9, 3) + rng.uniform(0, TAU)) for _ in range(5))[:, None] / 5
    return (1 + np.where(k > 0, high, low) * k * np.array([1.0, 0.98, 0.90])) * (1 + 0.16 * sun)


def surface(*objs):
    """正面から見た、いちばん手前の面。on(x, z, out) は、その上の点（out は、手前へ浮かせる長さ）"""
    trees = [BVHTree.FromPolygons(points(one).tolist(), [tuple(p.vertices) for p in one.data.polygons]) for one in objs]

    def on(x, z, out=0.0):
        hits = [hit[0].y for hit in (tree.ray_cast((x, -2, z), (0, 1, 0)) for tree in trees) if hit[0]]
        return np.array([x, (min(hits) if hits else 0.0) - out, z])
    return on


def taut(line, wide=3):
    """ぴんと張った帯：ひだの山から山へ渡るように、へこみをならす"""
    line = np.array(line)
    y, n = line[:, 1].copy(), len(line)
    y = np.array([y[max(0, k - wide):k + wide + 1].min() for k in range(n)])
    for _ in range(wide):
        y = np.convolve(np.pad(y, 1, 'edge'), (0.25, 0.5, 0.25), 'valid')
    line[:, 1] = np.minimum(y, line[:, 1] + 0.006)
    return line


def ribbon(h, key, line, out, wide, thick, tone=None, closed=False):
    """線に沿った、厚みのある帯。out は、表の向き（1 つか、点ごと）"""
    line = np.array(line)
    if closed:
        line = np.vstack([line, line[:1]])
    way = np.gradient(line, axis=0)
    if closed:
        way[0] = way[-1] = line[1] - line[-2]
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    out = np.broadcast_to(np.asarray(out, float), (len(line) - closed, 3))
    out = np.vstack([out, out[:1]]) if closed else out
    side = np.cross(way, out)
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    out = np.cross(side, way)
    e = 0.5 - 0.35 * thick / wide
    # 広い帯は、間にも点を置く（縁だけだと、縁に重ねた飾りの陰りが、真ん中まで広がる）
    cut = [(-0.5, 0), (-0.5, 0.6), *((x, 1) for x in ((-e, e) if wide < 0.05 else (-e, -0.27, 0, 0.27, e))), (0.5, 0.6), (0.5, 0)]
    reach = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])
    n = len(cut)
    verts = [line[k] + side[k] * a * wide + out[k] * b * thick for k in range(len(line)) for a, b in cut]
    faces = [(k * n + m, k * n + m + 1, (k + 1) * n + m + 1, (k + 1) * n + m) for k in range(len(line) - 1) for m in range(n - 1)]
    h.add(key, verts, faces, None, True, tone, [(a * wide, s) for s in reach for a, _ in cut])


def buckle(h, at, way, out, size=(0.040, 0.034)):
    """帯を留める、真鍮の金具：角の丸い枠と、針"""
    way, out = np.array(way, float) / np.linalg.norm(way), np.array(out, float)
    side = np.cross(way, out)
    spot = Matrix((side, way, -np.cross(side, way))).transposed().to_4x4()
    spot.translation = at
    w, t = size[0] / 2, size[1] / 2
    with h.at(spot):
        h.pipe('brass', [(w * x, t * y, -0.006) for x, y in ((-1, -0.7), (-0.8, -1), (0.8, -1), (1, -0.7), (1, 0.7), (0.8, 1), (-0.8, 1), (-1, 0.7))], 0.0033, 6, closed=True)
        h.pipe('brass', [(0, -t, -0.006), (0, 0, -0.010), (0, t * 1.1, -0.008)], 0.0022, 5)


def coat(h, made):
    """外套の正面と脇だけを、升目のまま書き出す（布目が、ひだに沿って流れる）"""
    at, tone = points(made).reshape(DOWN + 1, AROUND, 3), worn(made, 3).reshape(DOWN + 1, AROUND, 3)
    cols = np.arange(int(AROUND * 0.45), int(AROUND * 1.05) + 1)
    # ひだは縦に走るので、縦の升目は 1 つおきで足りる
    rows = [j for j in range(0, DOWN + 1, 2) if at[max(0, j - 2), cols % AROUND, 2].max() > HIDDEN]
    n = len(cols)
    pick = lambda a: a[rows][:, cols % AROUND].reshape(-1, 3)
    # あごの下へ張り出す襟は、えり巻きの上にのぞくので、外す
    bare = (pick(at)[:, 1] < -0.12) & (pick(at)[:, 2] > 1.462)
    faces = [f for f in ((j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(len(rows) - 1) for i in range(n - 1)) if not bare[list(f)].all()]
    h.add('cloak', pick(at), faces, None, False, pick(tone), [(i / AROUND * 1.9, j / DOWN * 1.45) for j in rows for i in cols])


def trims(h, on):
    """外套の合わせ目：重なった前立てと、金の縁取り、真鍮のボタン"""
    zs = np.linspace(1.405, HIDDEN, 40)
    sway = lambda z: 0.010 * math.sin(z * 17)
    for x, wide, key, lift in ((0.0, 0.070, 'cloak', 0.004), (-0.037, 0.018, 'gilt', 0.006), (0.037, 0.018, 'gilt', 0.006)):
        ribbon(h, key, taut([on(x + sway(z), z, lift) for z in zs], 2), (0, -1, 0), wide, 0.005, tone=1.0)
    for z in np.arange(1.315, HIDDEN, -0.105):
        with h.at(T(*on(sway(z), z, 0.010)), R('X', 90)):
            h.lathe('brass', [(0.0150, 0.0), (0.0165, 0.0020), (0.0150, 0.0045), (0.0095, 0.0075), (0.0, 0.0088)], 18)


def bandolier(h, on):
    """右の肩から左の脇へ渡した革の弾帯と、散弾"""
    a, b = np.array([-0.188, 1.408]), np.array([0.238, 1.073])
    line = taut([on(*(a + (b - a) * t), 0.006) for t in np.linspace(0, 1, 38)], 4)
    over = np.array([(-0.196, 0.090, 1.430), (-0.198, 0.010, 1.440), (-0.196, line[0][1] * 0.50, 1.432)])
    ribbon(h, 'hide', np.vstack([over, line]), np.vstack([[(0, 0.2, 1), (0, -0.3, 1), (0, -0.8, 0.8)], np.repeat([[0, -1.0, 0]], 38, 0)]), 0.046, 0.0045)
    for lift in (-0.019, 0.019):
        h.pipe('yarn', [p + (lift * 0.62, -0.0052, lift * 0.78) for p in line[1:-1]], 0.0012, 4)
    way = (line[-1] - line[0]) / np.linalg.norm(line[-1] - line[0])
    up = np.cross(way, (0, -1, 0))
    for k in range(10):
        at = line[1 + k * 3]
        spot = Matrix((way, np.cross(up, way), up)).transposed().to_4x4()
        spot.translation = at + np.array([0, -0.0115, 0]) - up * (0.030 + h.rng.uniform(-0.002, 0.002))
        with h.at(spot):
            h.lathe('brass', [(0.0, 0.060), (0.0108, 0.060), (0.0112, 0.0585), (0.0112, 0.0570), (0.0100, 0.0560), (0.0100, 0.0420)][::-1], 9)
            h.lathe('shell', [(0.0, 0.002), (0.0070, 0.0), (0.0097, 0.003), (0.0097, 0.043)], 9)
            h.lathe('hide', [(0.0100, 0.018), (0.0122, 0.0185), (0.0122, 0.0375), (0.0100, 0.038)], 9)
    buckle(h, line[-7] + (0, -0.004, 0), way, (0, -1, 0), (0.060, 0.036))


def stitched(h, on, x, z, size, turn, key='patch'):
    """当て布。四辺を、太い糸で縫い留めてある"""
    c, s, n = math.cos(math.radians(turn)), math.sin(math.radians(turn)), 6
    place = lambda a, b, out: on(x + a * c - b * s, z + a * s + b * c, out)
    w, t = size[0] / 2, size[1] / 2
    h.grid(key, lambda u, v: place((u * 2 - 1) * w, (1 - v * 2) * t, 0.005), n, n, tone=1.0, uv=lambda u, v: (u * size[0], v * size[1]), flip=True)
    for (ax, ay), (bx, by) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
        long_ = math.hypot((bx - ax) * w, (by - ay) * t)
        for k in range(count := max(3, round(long_ / 0.024))):
            f = (k + 0.5) / count
            p, q = (ax + (bx - ax) * f) * w, (ay + (by - ay) * f) * t
            o = (0, ay * 0.010) if ay == by else (ax * 0.010, 0)
            h.pipe('yarn', [place(p - o[0], q - o[1], 0.005), place(p, q, 0.011), place(p + o[0], q + o[1], 0.002)], 0.0022, 4)


def scarf(h, on):
    """太い毛糸で編んだえり巻き：首を 2 周して、片方の端が胸へ垂れる。頭に隠れる、うしろ側は作らない"""
    for turn, (low, wide, deep, fat) in enumerate(((1.447, 0.212, 0.262, 0.044), (1.495, 0.174, 0.206, 0.037))):
        ring = []
        for a in np.linspace(math.radians(150), math.radians(390), 42):
            front = max(0, -math.sin(a))
            ring.append((math.cos(a) * wide, HEAD[1] + 0.012 + math.sin(a) * deep, low + 0.012 * math.sin(a * 2 + turn) + (0.006, -0.012)[turn] * front))
        h.pipe('scarf', ring, [fat * (1 + 0.13 * math.sin(k * 0.64 + turn * 2) + 0.05 * math.sin(k * 1.7)) for k in range(42)], 14, flat=(0.72, 1.0), wobble=0.03, caps=False)
    # 垂れた端は、外套のひだの山に載り、先に房を付ける
    n, m = 12, 16
    spot = lambda u, v: (0.092 + (u - 0.5) * (0.086 + 0.018 * v) + 0.012 * math.sin(v * 4), 1.452 - 0.235 * v)
    deep = np.array([[on(*spot(i / n, j / m))[1] for i in range(n + 1)] for j in range(m + 1)])
    # 上の端は、巻いた所の下から出てくる
    deep[:3] = np.maximum(deep[:3], deep[3] + np.linspace(0.030, 0.004, 3)[:, None])
    deep = np.repeat(np.minimum(deep, np.roll(deep, 1, 0)).min(1, keepdims=True), n + 1, 1) * 0.6 + deep * 0.4
    for _ in range(3):
        deep[1:-1] = (deep[:-2] + deep[1:-1] * 2 + deep[2:]) / 4
    lay = lambda u, v: (spot(u, v)[0], deep[round(v * m), round(u * n)] - 0.018 * math.sin(math.pi * u) ** 0.35, spot(u, v)[1])
    h.grid('scarf', lay, n, m, tone=1.0, uv=lambda u, v: (u * 0.1, v * 0.24), flip=True)
    for k in range(10):
        foot = np.array(lay(round((k + 0.5) / 10 * n) / n, 1)) + (h.rng.uniform(-0.003, 0.003), 0.004, 0)
        h.pipe('scarf', [foot, foot + (h.rng.uniform(-0.004, 0.004), -0.004, -0.020), foot + (h.rng.uniform(-0.008, 0.008), -0.002, -0.048)], [0.0046, 0.0052, 0.0030], 5)


def hand(h, s):
    """台に載せた、麻袋の手。指の出る革手袋をはめ、袖口は折り返してある"""
    def skin(a, b, grow=0.0):
        # b は、指先（0）から手首（π）へ。指先のほうが太く、底は平ら
        fat = 1 + 0.17 * math.cos(b)
        return np.array([math.cos(a) * math.sin(b) * 0.053 * fat, -math.cos(b) * 0.070, max(-0.024, math.sin(a) * math.sin(b) * 0.040 * fat)]) * (1 + grow)

    with h.at(T(s * 0.212, -0.400, 1.030), R('Z', -12 * s)):
        h.grid('sack', lambda u, v: skin(-TAU * u, math.pi * (0.002 + 0.60 * v)), 22, 10, closed=True)
        h.grid('hide', lambda u, v: skin(-TAU * u, math.pi * (0.43 + 0.56 * v), 0.07), 22, 8, closed=True)
        h.pipe('hide', [skin(TAU * k / 22, math.pi * 0.43, 0.085) for k in range(22)], 0.0030, 5, closed=True, tone=0.8)
        for a in (55, 90, 125):
            h.pipe('thread', [skin(math.radians(a), math.pi * b, 0.012) for b in (0.06, 0.14, 0.24, 0.33, 0.41)], 0.0021, 5)
        with h.at(T(-s * 0.050, 0.004, -0.004), R('Z', s * 24), S(0.019, 0.036, 0.019)):
            h.lathe('sack', [(math.sin(t), -math.cos(t)) for t in np.linspace(0.02, math.pi - 0.02, 8)], 10)
        # 袖：手首をくるみ、折り返しの縁に、金のひもを縫い付けてある
        with h.at(T(0, 0.056, 0.004), R('X', -90), S(1, 0.86, 1)):
            h.lathe('cloak', [(0.050, 0.030), (0.057, 0.002), (0.066, 0.000), (0.070, 0.006), (0.072, 0.050), (0.066, 0.056), (0.072, 0.120), (0.082, 0.190)], 26, tone=0.9, wobble=0.03)
            h.pipe('gilt', [(0.0715 * math.cos(a), 0.0715 * math.sin(a), 0.012) for a in np.linspace(0, TAU, 27)[:-1]], 0.0036, 5, closed=True)


def pillow(h, key, middle, size, part=(0.0, 1.0), grow=0.0, lumps=0.03, seed=0.0, grid=(16, 10), tone=None):
    """詰め物をした、角の丸い袋。part は、上から下への、描く範囲。うしろの面は見えないので、作らない"""
    bend = lambda v, p: math.copysign(abs(v) ** p, v)

    def place(u, v):
        a, b = math.radians(165 + 210 * u), math.pi * (part[0] + (part[1] - part[0]) * v)
        k = (1 + lumps * math.sin(a * 3 + b * 2 + seed) + lumps * 0.8 * math.sin(a * 5 - b * 4 + seed)) * (1 + grow)
        return (middle[0] + bend(math.cos(a), 0.6) * bend(math.sin(b), 0.55) * size[0] * k, middle[1] + bend(math.sin(a), 0.6) * bend(math.sin(b), 0.55) * size[1] * k, middle[2] + bend(math.cos(b), 0.7) * size[2] * (1 + grow))
    h.grid(key, place, *grid, flip=True, tone=tone)
    return place


def pack(h):
    """背中の荷：帆布の袋と、両脇の革の物入れ"""
    pillow(h, 'bag', (0, 0.315, 1.245), (0.285, 0.150, 0.300), grid=(24, 18))
    for s in (-1, 1):
        at, size = (s * 0.315, 0.245, 1.190), (0.082, 0.085, 0.118)
        pillow(h, 'hide', at, size, seed=s, tone=0.85)
        # ふた。縁は、糸でかがってある
        lid = pillow(h, 'hide', at, size, (0.0, 0.47), 0.055, seed=s, grid=(16, 6), tone=1.1)
        h.pipe('hide', [lid(u, 1) for u in np.arange(17) / 16], 0.0042, 5, tone=0.75)
        front = np.array([s * 0.318, at[1] - size[1] * 1.07, at[2]])
        ribbon(h, 'hide', [front + (0, 0.022, 0.075), front + (0, 0.002, 0.045), front + (0, -0.004, 0.010), front + (0, -0.003, -0.030), front + (0.002 * s, 0.004, -0.068)], (0, -1, 0), 0.024, 0.0036, tone=0.7)
        buckle(h, front + (0, -0.006, -0.012), (0, 0, 1), (0, -1, 0), (0.036, 0.032))


def roll(h):
    """荷の上に締めた、巻いた毛布。革の帯の所だけ細く、両端には、巻いた層が見える"""
    belts, end, r = (-0.205, 0.205), 0.420, 0.084
    fat = lambda x: r * (1 - 0.17 * sum(math.exp(-((x - b) / 0.030) ** 2) for b in belts) + 0.022 * math.sin(x * 27) + 0.05 * (abs(x) / end) ** 6)
    spot = lambda x, a, k=1.0: (x, math.cos(a) * fat(x) * k, math.sin(a) * fat(x) * k * (1 + 0.03 * math.sin(a * 2 + x * 6)) - 0.055 * x * x)
    with h.at(T(0, 0.290, 1.640), R('Z', 11), R('Y', 3)):
        cuts = [(-end, -0.375, TAN), (-0.375, -0.335, WINE), (-0.335, -0.322, MILK), (-0.322, -0.270, INK), (-0.270, -0.257, MILK), (-0.257, 0.257, TAN), (0.257, 0.270, MILK), (0.270, 0.322, INK), (0.322, 0.335, MILK), (0.335, 0.375, WINE), (0.375, end, TAN)]
        for x0, x1, tone in cuts:
            h.grid('wool', lambda u, v: spot(x0 + (x1 - x0) * u, math.radians(300 - 244 * v)), max(1, round((x1 - x0) / 0.027)), 22, tone=tone, uv=lambda u, v: (v * 0.38, x0 + (x1 - x0) * u), flip=True)
        # 両端の層：らせんに巻いた布の、切り口
        for s in (-1, 1):
            steps, rings, skin_ = 76, 4.0, 0.0055
            verts = []
            for k in range(steps + 1):
                a, k_ = TAU * rings * k / steps, 0.10 + 0.84 * k / steps
                for side, deep in ((-1, 0.030), (-1, 0), (1, 0), (1, 0.030)):
                    verts.append(spot(s * (end - deep), s * a, k_ + side * skin_ / r))
            h.add('wool', verts, [(k * 4 + m, k * 4 + m + 1, (k + 1) * 4 + m + 1, (k + 1) * 4 + m) for k in range(steps) for m in range(3)], None, False, TAN * 0.9)
        for b in belts:
            ring = [spot(b, a, 1.02) for a in np.linspace(0, TAU, 31)[:-1]]
            ribbon(h, 'hide', ring, [(0, math.cos(a), math.sin(a)) for a in np.linspace(0, TAU, 31)[:-1]], 0.028, 0.0045, tone=0.85, closed=True)
            a = math.radians(188)
            at = np.array(spot(b, a, 1.07))
            buckle(h, at, (0, math.sin(a), -math.cos(a)), (0, math.cos(a), math.sin(a)), (0.042, 0.036))
            ribbon(h, 'hide', [at + (0, 0.001, -0.004), at + (0.002, -0.010, -0.034), at + (0.005, -0.006, -0.070), at + (0.008, 0.002, -0.100)], (0, -1, 0), 0.022, 0.0035, tone=0.9)


def wares(h):
    """荷に下げた品物：綱の輪・ブリキの湯のみ・薬草の束・酒びん・水筒"""
    for k in range(4):
        h.pipe('rope', [(-0.395 + math.cos(a) * 0.066, 0.175 + 0.020 * k + 0.006 * math.sin(a * 2), 1.300 + math.sin(a) * (0.088 + 0.004 * k)) for a in np.linspace(0, TAU, 23)[:-1]], 0.0115, 7, closed=True, tone=0.85 + 0.08 * k)
    h.pipe('rope', [(-0.395, 0.195 + 0.034 * math.cos(a), 1.392 + 0.020 * math.sin(a) + 0.002 * a) for a in np.linspace(0, TAU * 2.6, 24)], 0.0085, 7)
    with h.at(T(-0.402, 0.150, 1.075), R('Y', 14), R('Z', 200)):
        h.lathe('tin', [(0.0, 0.004), (0.036, 0.002), (0.039, 0.006), (0.040, 0.076), (0.0425, 0.079), (0.0415, 0.0815), (0.038, 0.079), (0.037, 0.010), (0.0, 0.009)], 22)
        h.pipe('tin', [(0.039, 0, 0.066), (0.060, 0, 0.064), (0.068, 0, 0.044), (0.058, 0, 0.022), (0.039, 0, 0.018)], 0.0032, 6)
    # 薬草は、根もとをくくって、逆さに下げる。緑の中に、赤いのを 1 枝
    tie = np.array([-0.262, 0.120, 1.545])
    for k in range(17):
        a, far = TAU * k / 17 * 2.618, h.rng.uniform(0.2, 1.0)
        way = np.array([math.cos(a) * 0.55 * far, math.sin(a) * 0.45 * far - 0.15, -1])
        way /= np.linalg.norm(way)
        side = np.cross(way, (0, -1, 0))
        side /= np.linalg.norm(side)
        long_, wide, stem = h.rng.uniform(0.070, 0.105), h.rng.uniform(0.018, 0.026), h.rng.uniform(0.02, 0.07)
        tone = np.array([0.38, 0.030, 0.018] if k % 6 == 2 else [0.060, 0.170, 0.040]) * h.rng.uniform(0.75, 1.35)
        tip = tie + way * stem
        h.pipe('leaf', [tie, tip], 0.0016, 4, tone=tone * 0.6)
        h.grid('leaf', lambda u, v: tip + way * long_ * v + side * (u - 0.5) * 2 * wide * math.sin(math.pi * min(1, v * 0.96 + 0.04)) ** 0.8 + np.array([0, -0.020 * v * v + 0.012 * abs(u - 0.5) * 2, 0]), 2, 5, tone=tone)
    h.pipe('yarn', [tie + (0.013 * math.cos(a), 0.013 * math.sin(a), 0.004 - 0.0015 * a) for a in np.linspace(0, TAU * 3, 26)], 0.0026, 5)
    h.pipe('yarn', [tie + (0, 0, 0.004), tie + (0.004, 0.03, 0.035), tie + (0.010, 0.08, 0.060)], 0.0026, 5)
    with h.at(T(0.408, 0.170, 1.215), R('Y', -6)):
        h.lathe('glass', [(0.0, 0.006), (0.030, 0.0), (0.037, 0.005), (0.038, 0.016), (0.038, 0.118), (0.033, 0.140), (0.018, 0.160), (0.0145, 0.172), (0.0145, 0.206), (0.0172, 0.208), (0.0172, 0.216), (0.0, 0.216)], 24)
        h.lathe('patch', [(0.0385, 0.036), (0.0387, 0.036), (0.0387, 0.098), (0.0385, 0.098)], 24, tone=np.array([1.5, 2.4, 2.9]))
        h.lathe('cork', [(0.0120, 0.212), (0.0125, 0.234), (0.0, 0.235)], 12)
        h.pipe('yarn', [(0.0185 * math.cos(a), 0.0185 * math.sin(a), 0.190 + 0.0015 * a) for a in np.linspace(0, TAU * 2.5, 22)], 0.0024, 5)
        h.pipe('yarn', [(0.018, 0, 0.205), (0.005, 0.02, 0.270), (-0.030, 0.06, 0.350)], 0.0024, 5)
    # 羊毛の布でくるんだ、丸い水筒。ふたは真鍮
    with h.at(T(0.398, 0.150, 1.085), R('Y', 9)):
        with h.at(R('X', 90)):
            h.lathe('felt', [(0.053, -0.020), (0.061, -0.010), (0.063, 0.0), (0.061, 0.010), (0.053, 0.020), (0.036, 0.0265), (0.0, 0.029)], 26)
        h.pipe('yarn', [(0.0635 * math.cos(a), 0, 0.0635 * math.sin(a)) for a in np.linspace(0, TAU, 27)[:-1]], 0.0026, 5, closed=True)
        h.pipe('hide', [(0.0665 * math.cos(a), 0, 0.0665 * math.sin(a)) for a in np.radians(np.linspace(130, 410, 24))], 0.0085, 6, flat=(1.0, 0.35), tone=0.8)
        h.lathe('brass', [(0.0135, 0.058), (0.0135, 0.072), (0.0175, 0.073), (0.0175, 0.088), (0.0140, 0.091), (0.0, 0.0915)], 16)


def dealer():
    start()
    h = Heap(9)
    materials(h)
    skirt, inner = robe(LEANS, 0.46, 7, AROUND, DOWN)
    top, core = hood(inner, 0.55, 7)
    ring = min((one for one in rims(top) if len(one) > 12), key=lambda one: np.mean(np.array(one)[:, 1]))
    on = surface(skirt, top)
    coat(h, skirt)
    thin(top, 4600)
    h.add('cloak', *shape(top), loose=False, tone=worn(top, 5), uv=points(top)[:, [0, 2]])
    # 顔のまわりの、折り返した縁と、金のひも
    ring = np.array(ring)
    for _ in range(3):
        ring = (np.roll(ring, 1, 0) + ring * 2 + np.roll(ring, -1, 0)) / 4
    h.pipe('cloak', ring[::2], 0.0085, 7, closed=True, tone=0.85)
    mid = ring.mean(0)
    h.pipe('gilt', [mid + (p - mid) * 1.085 + (0, -0.004, 0) for p in ring[::2]], 0.0034, 5, closed=True)
    face(h)
    trims(h, on)
    bandolier(h, on)
    stitched(h, on, -0.118, 1.085, (0.092, 0.080), 9)
    stitched(h, on, 0.088, 1.790, (0.044, 0.058), -8)
    scarf(h, on)
    # 荷の帯は、肩を越えて、脇の下へ回る
    for s in (-1, 1):
        front = taut([on(s * (0.192 + 0.105 * t * t), 1.418 - 0.285 * t, 0.004) for t in np.linspace(0, 1, 16)], 2)
        over, under = [(s * 0.192, 0.190, 1.480), (s * 0.192, 0.100, 1.478), (s * 0.192, 0.020, 1.458)], front[-1] + np.array([(s * 0.018, 0.045, -0.022), (s * 0.022, 0.110, -0.030)])
        out = np.vstack([[(0, 0, 1), (0, -0.1, 1), (0, -0.6, 1)], [(s * 0.9 * t ** 4, -1.0, 0.12) for t in np.linspace(0, 1, 16)], [(s, -0.5, 0), (s, -0.2, 0)]])
        ribbon(h, 'hide', np.vstack([over, front, under]), out, 0.038, 0.005)
        buckle(h, front[6] + (0, -0.006, 0), front[7] - front[5], (0, -1, 0), (0.050, 0.034))
        hand(h, s)
    pack(h)
    roll(h)
    wares(h)
    for one in (skirt, top, inner, core):
        bpy.data.objects.remove(one)
    h.send('re-dealer', far=0.22, depth=1.0, angle=70, views=((4, 4), (-32, 12)), samples=64, size=900)


if __name__ == '__main__':
    dealer()
