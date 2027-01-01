"""
ゼルダの世界のうさぎ：標志と同じ、綿を詰めた粗い麻布の人形。胴・頭・腕・足に分けて作り、サイトの側（src/lib/stage/zelda/hare.ts）が、関節で動かす。
長い耳と、首巻きの垂れは、あちらで毎コマ曲げるので、ここには入れない。腕と足は 1 本だけ作り、左右で裏返して使う。
この台本の中の座標は、サイトと同じ（x が右、y が上、前は -z）。頂点の色は、赤が陰り、緑が色の組の選び方、青がすり減った所。
"""
import math

import numpy as np

from heap import TAU, Heap, R, T
from kit import arguments, start
from make_gear import bar, plank

# 並べる順と間（src/lib/stage/zelda/hare.ts の PIECES・APART と同じ）
PIECES, APART = ('body', 'head', 'arm', 'leg'), 1.5
# 布の色の選び方：砂色・生成り・葉の緑
SAND, PALE, LEAF = 0.0, 0.5, 1.0


def piece(h, name):
    return h.at(T(PIECES.index(name) * APART))


def turned(spots):
    """サイトの向きから、Blender の向きへ"""
    x, y, z = np.moveaxis(np.asarray(spots, float), -1, 0)
    return np.stack([x, -z, y], -1)


def lumps(p, seed, fine=9.0):
    """綿の、ゆるいでこぼこ（-1〜1）"""
    rng, out = np.random.default_rng(seed), 0
    for k in range(4):
        way = rng.normal(size=3)
        out = out + np.sin((p @ (way / np.linalg.norm(way))) * fine * (1 + k * 0.45) + rng.uniform(0, 6)) / (1 + k * 0.5)
    return out / 2.2


def patch(h, key, spots, seats, tones, inner):
    """升目（行, 列, 3）に並べた 1 枚の面。inner は、内側の点（1 つか、行ごと）。そこから見て外が、表になる。seats（絵の場所）が 1 組だけなら、絵は使わない"""
    spots = turned(spots)
    rows, n = spots.shape[:2]
    faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(rows - 1) for i in range(n - 1)]
    flat, f = spots.reshape(-1, 3), np.array(faces)
    way = np.cross(flat[f[:, 2]] - flat[f[:, 0]], flat[f[:, 3]] - flat[f[:, 1]])
    core = np.broadcast_to(turned(inner), (rows, 3))
    if ((flat[f].mean(1) - np.repeat(core[:-1], n - 1, 0)) * way).sum() < 0:
        faces = [face[::-1] for face in faces]
    tones = np.broadcast_to(tones, spots.shape).reshape(-1, 3)
    seats, bare = np.broadcast_to(seats, (*spots.shape[:2], 2)).reshape(-1, 2).astype(float), np.ndim(seats) == 1
    if bare:
        # 重なった点（輪の継ぎ目と、すぼんだ先）を 1 つにまとめる。まとめないと、なめらかな明暗が、そこで切れて筋になる
        first, same = np.unique(np.round(flat, 5), axis=0, return_index=True, return_inverse=True)[1:]
        faces = [tuple(dict.fromkeys(same.reshape(-1)[list(face)].tolist())) for face in faces]
        faces, flat, tones, seats = [face for face in faces if len(face) > 2], flat[first], tones[first], seats[first]
    h.add(key, flat, faces, None, False, tones.copy(), seats)


def lid(h, key, ring, tone, up):
    """開いた口を、1 枚でふさぐ"""
    ring = turned(ring)
    way = sum(np.cross(a - ring.mean(0), b - ring.mean(0)) for a, b in zip(ring, np.roll(ring, -1, 0)))
    face = tuple(range(len(ring)))
    h.add(key, ring, [face if way @ turned(up) > 0 else face[::-1]], None, False, np.tile(tone, (len(ring), 1)), ring[:, :2])


def curl(s, deep, wide=0.016):
    """縫い目までの長さ s（m）での、面の上下。縫い目で落ちこみ、すぐ外は、綿でふくらむ"""
    return -deep * np.exp(-(s / (wide * 0.5)) ** 2) + deep * 0.30 * np.exp(-((s - wide * 1.2) / (wide * 0.8)) ** 2)


def dim(s, much, wide=0.016):
    return 1 - much * np.exp(-(s / (wide * 0.6)) ** 2)


def thread(h, key, points, thick=0.0046, kind=0.0, sides=6):
    h.pipe(key, turned(points), thick, sides, tone=np.array([1.0, kind, 0.35]))


def ring(h, key, place, around, across, kind, inner):
    """輪になった布や革。place(θ, ψ) は場所と（陰り, すり減り）"""
    spots, seats, tones = [], [], []
    for a in around:
        for b in across:
            p, seat, shade, rim = place(a, b)
            spots.append(p), seats.append(seat), tones.append((shade, shade * kind, rim))
    size = (len(around), len(across))
    patch(h, key, np.array(spots).reshape(*size, 3), np.array(seats).reshape(*size, 2), np.array(tones).reshape(*size, 3), inner)


# ---- 頭 ----

SKULL = np.array([0.255, 0.236, 0.241])


def skull(turn, drop, lift=0.0):
    """頭の面。turn は、うしろ（+z）からの向き、drop は、てっぺんからの角度"""
    turn, drop = np.broadcast_arrays(np.asarray(turn, float), np.asarray(drop, float))
    way = np.stack([np.sin(drop) * np.sin(turn), np.cos(drop), np.sin(drop) * np.cos(turn)], -1)
    return way * (SKULL + np.asarray(lift)[..., None] if np.ndim(lift) else SKULL + lift)


def head(h):
    # 4 枚の布を、前・うしろ・両脇で縫い合わせた玉。うしろの縫い目だけ、太い糸で、ざっくりとかがってある
    drops, cols = np.linspace(0.05, math.pi - 0.05, 28), np.array([-1, -0.94, -0.83, -0.66, -0.35, 0, 0.35, 0.66, 0.83, 0.94, 1])
    deep = {0: 0.013, 1: 0.005, 2: 0.006, 3: 0.005}
    for k in range(4):
        t, drop = np.meshgrid(cols, drops)
        turn = (k + 0.5 + t * 0.5) * math.pi / 2
        gap = (1 - np.abs(t)) * math.pi / 4 * 0.246 * np.sin(drop)
        seam = np.where(t < 0, deep[k], deep[(k + 1) % 4]) * np.sin(drop) ** 0.5
        spots = skull(turn, drop, curl(gap, seam))
        spots = spots * (1 + 0.016 * lumps(spots, 3))[..., None]
        shade = dim(gap, seam * 42) * (1 - 0.16 * np.clip((drop - 2.3) / 0.8, 0, 1))
        rim = 0.5 * np.exp(-((gap - 0.018) / 0.008) ** 2) * seam / 0.013
        seats = np.stack([t * math.pi / 4 * 0.246 * np.sin(drop) + k * 0.6, drop * 0.239], -1)
        patch(h, 'headcloth', spots, seats, np.stack([shade, shade * SAND, rim], -1), (0, 0, 0))
    for drop, up in ((0.05, (0, 1, 0)), (math.pi - 0.05, (0, -1, 0))):
        lid(h, 'headcloth', skull(np.arange(12) * TAU / 12, drop, -0.001), (0.8, 0, 0), up)
    for i in range(10):
        # うしろの縫い目：向きを替えながら渡した、太い糸
        drop, lean = 0.26 + i * 0.245, 0.5 if i % 2 else -0.5
        t = np.linspace(-1, 1, 7)
        across, along = t * 0.033 * math.cos(lean), t * 0.033 * math.sin(lean)
        lift = np.where(np.abs(t) > 0.99, -0.008, 0.005 * (1 - t * t) + 0.0035)
        thread(h, 'headthread', skull(across / (0.246 * math.sin(drop)), drop + along / 0.239, lift), 0.0058)
    for s in (-1, 1):
        with h.at(T(s * 0.098, 0.216, 0.028), R('Z', -s * 24), R('X', 4)):
            button(h)
    # 鼻と口は、糸で刺してある
    a, b = np.meshgrid(np.linspace(0, TAU, 15), np.linspace(0.12, math.pi - 0.12, 8))
    nose = np.stack([0.040 * np.sin(b) * np.cos(a), -0.036 + 0.025 * np.cos(b), -0.236 - 0.022 * np.sin(b) * np.sin(a)], -1)
    patch(h, 'headbutton', nose, np.stack([a, b], -1) * 0.03, np.array([1.0, 1.0, 0.1]), (0, -0.036, -0.236))
    mouth = lambda x, y: skull(math.pi + x / 0.24, math.pi / 2 - y / 0.236, 0.003)
    thread(h, 'headthread', [mouth(0, y) for y in (-0.056, -0.066, -0.076)], 0.0034, 0.25, 5)
    for s in (-1, 1):
        thread(h, 'headthread', [mouth(s * x, -0.076 - 0.020 * math.sin(x / 0.045 * math.pi) ** 0.8) for x in np.linspace(0, 0.045, 7)], 0.0034, 0.25, 5)


def button(h):
    """目のボタン（+y を向く）。太い糸で、ばつに留めてある"""
    rows, sides = [(0.053, -0.014, 0.6, 0), (0.056, -0.004, 1, 0.2), (0.0555, 0.006, 1, 0.9), (0.050, 0.0105, 1, 0.9), (0.043, 0.0085, 0.9, 0.3), (0.038, 0.0035, 0.55, 0), (0.0, 0.0035, 0.8, 0)], 22
    spots = [(r * math.cos(TAU * i / sides), y, r * math.sin(TAU * i / sides)) for r, y, *_ in rows[:-1] for i in range(sides)] + [(0, rows[-1][1], 0)]
    tones = [(shade, 0, rim) for _, _, shade, rim in rows[:-1] for _ in range(sides)] + [(rows[-1][2], 0, 0)]
    faces = [(j * sides + i, (j + 1) * sides + i, (j + 1) * sides + (i + 1) % sides, j * sides + (i + 1) % sides) for j in range(len(rows) - 2) for i in range(sides)]
    last = (len(rows) - 2) * sides
    h.add('headbutton', spots, faces + [(last + i, len(spots) - 1, last + (i + 1) % sides) for i in range(sides)], None, False, np.array(tones, float), np.zeros((len(spots), 2)))
    for s in (-1, 1):
        t = np.linspace(-1, 1, 7)
        h.pipe('headthread', np.stack([t * 0.029, np.where(np.abs(t) > 0.99, 0.000, 0.0095 + 0.004 * (1 - t * t) + (0.004 if s > 0 else 0) * np.exp(-(t / 0.25) ** 2)), t * 0.029 * s], -1), 0.0066, 6, tone=np.array([1.0, 1.0, 0.3]))


# ---- 胴 ----

BELT = lambda z: 0.13 + 0.12 * z
_y = np.array([0.0, 0.006, 0.05, 0.12, 0.22, 0.32, 0.40, 0.445])
_r = np.array([0.100, 0.125, 0.176, 0.190, 0.169, 0.135, 0.105, 0.090])


def girth(y):
    """胴の太さ。折れ線の表を、なめらかにして読む"""
    near = np.linspace(-0.022, 0.022, 9)
    return np.mean([np.interp(y + d, _y, _r) for d in near], 0)


def trunk(turn, y, lift=0.0, soft=True):
    """胴の面。帯で締めた所がくびれ、上と下に、縦のしわが寄る"""
    turn, y = np.broadcast_arrays(np.asarray(turn, float), np.asarray(y, float))
    r = girth(y)
    off = y - BELT(r * np.cos(turn))
    fold = np.sin(turn * 13 + 1.3 * np.sin(turn * 3)) * np.exp(-(off / 0.045) ** 2)
    r = r - 0.012 * np.exp(-(off / 0.017) ** 2) + (0.0045 * fold if soft else 0) + lift
    p = np.stack([r * np.sin(turn), y, r * 0.97 * np.cos(turn)], -1)
    return (p if not soft else p * np.array([1, 0, 1]) * (1 + 0.020 * lumps(p, 8))[..., None] + p * np.array([0, 1, 0])), fold


def body(h):
    levels = np.concatenate([[0.0, 0.006, 0.022, 0.045, 0.072], np.linspace(0.095, 0.205, 10), np.linspace(0.225, 0.435, 10)])
    for k in range(2):
        # 前とうしろの 2 枚を、両脇で縫う
        t, y = np.meshgrid(np.concatenate([[-1, -0.965, -0.91], np.linspace(-0.83, 0.83, 25), [0.91, 0.965, 1]]), levels)
        turn = k * math.pi + t * math.pi / 2
        gap = (1 - np.abs(t)) * math.pi / 2 * girth(y)
        spots, fold = trunk(turn, y, curl(gap, 0.007))
        shade = dim(gap, 0.35) * (1 + 0.16 * np.minimum(fold, 0)) * np.clip(0.72 + y / 0.05 * 0.28, 0, 1)
        patch(h, 'bodycloth', spots, np.stack([t * math.pi / 2 * 0.172 + k * 0.7, y * 1.1], -1), np.stack([shade, shade * SAND, 0.25 * np.maximum(fold, 0)], -1), np.stack([0 * levels, levels, 0 * levels], -1))
    lid(h, 'bodycloth', trunk(np.arange(16) * TAU / 16, 0.0)[0], (0.6, 0, 0), (0, -1, 0))
    mend(h)
    tail(h)
    scarf(h)
    belt(h)
    slate(h)


def mend(h):
    """背中の継ぎ当て：耳の裏と同じ緑の布を、荒く縫い付けてある"""
    wide, high, seat, tilt = 0.100, 0.086, (-0.50, 0.245), 0.14
    spot = lambda u, v, lift: trunk(seat[0] + (u * math.cos(tilt) - v * math.sin(tilt)) / 0.165, seat[1] + u * math.sin(tilt) + v * math.cos(tilt), lift)[0]
    u, v = np.meshgrid(np.array([-1, -0.93, -0.4, 0.1, 0.5, 0.94, 1]) * wide / 2, np.array([-1, -0.92, -0.35, 0.3, 0.93, 1]) * high / 2)
    edge = (np.abs(u) > wide / 2 - 1e-6) | (np.abs(v) > high / 2 - 1e-6)
    near = (np.abs(u) > wide * 0.45) | (np.abs(v) > high * 0.45)
    patch(h, 'bodycloth', spot(u, v, np.where(edge, -0.002, 0.0055)), np.stack([u, v], -1), np.stack([np.where(edge, 0.55, 1.0), np.where(edge, 0.55, 1.0) * LEAF, np.where(near & ~edge, 0.6, 0)], -1), (0, 0.245, 0))
    for side in range(4):
        for at in np.linspace(-0.34, 0.34, 4):
            long_, out = (wide, high) if side % 2 == 0 else (high, wide)
            t = np.linspace(-1, 1, 5)
            a, b, s = np.full(5, at * long_), out / 2 + t * 0.0085, 1 if side < 2 else -1
            lift = np.where(np.abs(t) > 0.99, -0.003, 0.0085)
            thread(h, 'bodythread', spot(a, b * s, lift) if side % 2 == 0 else spot(b * s, a, lift), 0.0032, 1.0, 5)


def tail(h):
    """毛糸の玉のしっぽ。短い房を、四方へ向けて束ねる"""
    rng, n, mid = np.random.default_rng(4), 120, np.array([0, 0.082, 0.198])
    for k in range(n):
        y = 1 - 2 * (k + 0.5) / n
        a = k * 2.39996
        way = np.array([math.sqrt(1 - y * y) * math.cos(a), y, math.sqrt(1 - y * y) * math.sin(a)])
        if way[2] < -0.55:
            continue
        side = np.cross(way, (0.3, 1, 0.2))
        side /= np.linalg.norm(side)
        up, far = np.cross(way, side), rng.uniform(0.060, 0.074)
        base = [mid + way * 0.034 + (side * math.cos(q) + up * math.sin(q)) * 0.0135 for q in np.arange(5) * TAU / 5]
        tip = [mid + way * far + (side * math.cos(q) + up * math.sin(q)) * 0.0065 + rng.normal(0, 0.002, 3) for q in np.arange(5) * TAU / 5]
        top = mid + way * (far + 0.006)
        spots = turned(base + tip + [top])
        faces = [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)] + [(5 + i, 5 + (i + 1) % 5, 10) for i in range(5)]
        if np.cross(spots[1] - spots[0], spots[5] - spots[0]) @ (spots[0] - turned(mid + way * 0.034)) < 0:
            faces = [f[::-1] for f in faces]
        tones = np.array([(0.42, 0.42, 0)] * 5 + [(1.0, 1.0, 0.1)] * 5 + [(1.08, 1.08, 0.5)])
        h.add('bodythread', spots, faces, None, False, tones, np.zeros((11, 2)))


def scarf(h):
    """首巻き：ひだの寄った毛糸の布を、ひと巻きして、うしろで結ぶ"""
    knot = math.atan2(-0.07, 0.115)
    def wrap(a, b):
        fold = math.cos(3 * b + 2 * (a - knot))
        r = 0.043 * (1 + 0.17 * fold) * (1 - 0.25 * math.exp(-((a - knot) % TAU) / 0.3) - 0.25 * math.exp(-(TAU - (a - knot) % TAU) / 0.3))
        out = 0.118 + r * math.cos(b)
        return (out * math.sin(a), 0.387 + 0.95 * r * math.sin(b), out * math.cos(a)), (a * 0.14, b * 0.047), 0.78 + 0.22 * fold, 0.35 * max(0, fold)
    ring(h, 'bodywool', wrap, knot + np.linspace(0, TAU, 45), math.pi + np.linspace(0, TAU, 19), 0, np.array([(0.118 * math.sin(a), 0.387, 0.118 * math.cos(a)) for a in knot + np.linspace(0, TAU, 45)]))
    mid = np.array([-0.071, 0.364, 0.140])
    def tie(a, b):
        pinch = math.cos(2 * a + 0.6) * math.sin(b)
        r = np.array([0.045, 0.041, 0.036]) * (1 + 0.13 * pinch)
        return mid + r * (math.sin(b) * math.cos(a), math.cos(b), math.sin(b) * math.sin(a)), (a * 0.04, b * 0.042), 0.80 + 0.20 * pinch, 0.4 * max(0, pinch)
    ring(h, 'bodywool', tie, np.linspace(0, TAU, 17) - 1.5, np.linspace(0.08, math.pi - 0.08, 11), 0, np.tile(mid, (17, 1)))


def belt(h):
    """革の帯と、前の留め金"""
    turns = np.linspace(0, TAU, 49) + math.pi
    cut = [(-0.016, -0.002, 0.6, 0), (-0.016, 0.0055, 1, 1), (-0.0125, 0.0085, 1, 0.8), (-0.008, 0.0085, 1, 0), (0.008, 0.0085, 1, 0), (0.0125, 0.0085, 1, 0.8), (0.016, 0.0055, 1, 1), (0.016, -0.002, 0.6, 0)]
    def strap(a, c):
        off, lift, shade, rim = cut[c]
        z = 0.18 * math.cos(a)
        return trunk(a, BELT(z), lift, False)[0] + (0, off, 0), (a * 0.18, off + lift), shade, rim
    ring(h, 'bodyhide', strap, turns, range(len(cut)), 0, np.array([(0, BELT(0.18 * math.cos(a)), 0) for a in turns]))
    rng = np.random.default_rng(2)
    with h.at(T(0, 0.187, 0.108), R('X', -7)):
        for s in (-1, 1):
            bar(h, 'bodyiron', (-0.026, -0.004, s * 0.021 - 0.0035), (0.026, 0.007, s * 0.021 + 0.0035), rng, kind=1, soft=0.0022, inset=0.003)
            bar(h, 'bodyiron', (s * 0.0245 - 0.0035, -0.004, -0.021), (s * 0.0245 + 0.0035, 0.007, 0.021), rng, kind=1, soft=0.0022, inset=0.003)


def slate(h):
    """腰にさげた、光る石板。額の中に、淡く光る面"""
    rng = np.random.default_rng(6)
    with h.at(T(0.163, -0.110, 0.108), R('X', 5.7), R('Z', 54.4), R('Y', -6.9)):
        rim = [(-0.055, -0.066), (-0.045, -0.079), (0.045, -0.079), (0.055, -0.066), (0.055, 0.060), (0.041, 0.078), (-0.041, 0.078), (-0.055, 0.060)]
        plank(h, 'bodyiron', rim, -0.0125, 0.0125, 0, 1.0, 0.0045, 0.006, None, 2)
        for s in (-1, 1):
            bar(h, 'bodyiron', (s * 0.0445 - 0.005, -0.0165, -0.060), (s * 0.0445 + 0.005, -0.010, 0.056), rng, kind=1, soft=0.0025, inset=0.004)
        bar(h, 'bodyiron', (-0.018, -0.006, 0.076), (0.018, 0.006, 0.090), rng, kind=1, soft=0.003, inset=0.004)
        face = [(-0.035, -0.0132, -0.055), (0.035, -0.0132, -0.055), (0.035, -0.0132, 0.050), (-0.035, -0.0132, 0.050)]
        h.add('bodyscreen', face, [(0, 1, 2, 3)], None, False, np.tile((1.0, 0, 0), (4, 1)), np.zeros((4, 2)))


# ---- 腕と足 ----

def limb(h, key, levels, radii, rows, cols, crease, seed, seam=0.0):
    """布の管（y に沿う）。seam の向きで縫い、crease（高さ, 幅, 深さ）に、関節のしわが寄る"""
    t, y = np.meshgrid(np.linspace(0, 1, cols), np.linspace(levels[0], levels[-1], rows))
    turn, r = seam + t * TAU, np.interp(y, levels[::-1], radii[::-1]) if levels[0] > levels[-1] else np.interp(y, levels, radii)
    at, wide, deep = crease
    fold = np.sin((y - at) * TAU / 0.030 + 0.6 * np.sin(turn)) * np.exp(-((y - at) / wide) ** 2) * (0.45 + 0.55 * np.cos(turn - math.pi))
    gap = np.minimum(t, 1 - t) * TAU * r
    r = r + curl(gap, 0.005) + deep * fold
    spots = np.stack([r * np.sin(turn), y, r * np.cos(turn)], -1)
    spots = spots * (1 + 0.022 * lumps(spots, seed, 22.0))[..., None] * np.array([1, 0, 1]) + spots * np.array([0, 1, 0])
    shade = dim(gap, 0.35) * (1 + 0.22 * np.minimum(fold, 0))
    patch(h, key, spots, np.stack([t * TAU * np.max(radii), y], -1), np.stack([shade, shade * SAND, 0.2 * np.maximum(fold, 0)], -1), np.stack([0 * y[:, 0], y[:, 0], 0 * y[:, 0]], -1))


def blob(h, key, mid, size, kind, seed, n=(15, 11), seam=None, much=0.02):
    """綿を詰めた、小さな玉（手・親指）"""
    a, b = np.meshgrid(np.linspace(0, TAU, n[0]) + (seam or 0), np.linspace(0.10, math.pi - 0.10, n[1]))
    way = np.stack([np.sin(b) * np.sin(a), np.cos(b), np.sin(b) * np.cos(a)], -1)
    spots = np.array(mid) + way * np.array(size) * (1 + much * lumps(way, seed, 3.0))[..., None]
    gap = np.minimum(a - a[0, 0], TAU + a[0, 0] - a) * np.sin(b) * size[0]
    shade = dim(gap, 0.35) if seam is not None else np.ones_like(a)
    patch(h, key, spots, np.stack([a * size[0], b * size[1]], -1), np.stack([shade, shade * kind, 0 * a], -1), mid)
    for k, up in ((0, 1), (-1, -1)):
        lid(h, key, spots[k, :-1], (0.95, 0.95 * kind, 0), (0, up, 0))


def arm(h):
    """右の腕。付け根が原点で、下へ垂れる"""
    top = np.linspace(0, math.pi / 2, 5)
    levels = np.concatenate([0.046 * np.cos(top), [-0.06, -0.12, -0.20]])
    radii = np.concatenate([np.maximum(0.046 * np.sin(top), 0.004), [0.045, 0.042, 0.041]])
    limb(h, 'armcloth', levels, radii, 19, 14, (-0.105, 0.045, 0.0030), 5, -math.pi / 2)
    cuff = lambda a, b: (((0.041 + 0.0135 * (1 + 0.16 * math.cos(3 * b + 2 * a)) * math.cos(b)) * math.sin(a), -0.198 + 0.0175 * math.sin(b), (0.041 + 0.0135 * (1 + 0.16 * math.cos(3 * b + 2 * a)) * math.cos(b)) * math.cos(a)), (a * 0.05, b * 0.018), 0.8 + 0.2 * math.cos(3 * b + 2 * a), 0.3 * max(0, math.cos(3 * b + 2 * a)))
    turns = -math.pi / 2 + np.linspace(0, TAU, 19)
    ring(h, 'armwool', cuff, turns, math.pi + np.linspace(0, TAU, 10), 0, np.array([(0.041 * math.sin(a), -0.198, 0.041 * math.cos(a)) for a in turns]))
    blob(h, 'armcloth', (0, -0.249, -0.002), (0.045, 0.054, 0.049), PALE, 6, seam=math.pi / 2)
    blob(h, 'armcloth', (-0.022, -0.236, -0.042), (0.019, 0.030, 0.020), PALE, 7, (11, 8))


def leg(h):
    """右の足。付け根が原点。革の長靴をはいている"""
    top = np.linspace(0, math.pi / 2, 5)
    levels = np.concatenate([0.058 * np.cos(top), [-0.08, -0.19]])
    radii = np.concatenate([np.maximum(0.058 * np.sin(top), 0.004), [0.056, 0.053]])
    limb(h, 'legcloth', levels, radii, 17, 15, (-0.090, 0.050, 0.0035), 9, -math.pi / 2)
    boot(h)


def boot(h):
    sole = lambda a, grow: (0.058 * grow * math.copysign(abs(math.sin(a)) ** 0.90, math.sin(a)) * (1 + 0.10 * (1 - math.cos(a)) / 2), -0.026 + 0.090 * grow * math.cos(a))
    turns = np.linspace(0, TAU, 27)
    # 甲から足首へ：下は足の形、上へ行くほど、足首の丸へ寄る。（高さ, 丸への寄り, 太り, 陰り）
    rows = [(-0.312, 0.00, 0.99, 0.55), (-0.300, 0.00, 1.045, 0.9), (-0.282, 0.05, 1.065, 1), (-0.262, 0.16, 1.03, 1), (-0.246, 0.38, 0.97, 1), (-0.234, 0.66, 0.93, 0.94), (-0.222, 0.88, 0.93, 0.90), (-0.205, 1.0, 0.95, 1), (-0.185, 1.0, 1.00, 1), (-0.166, 1.0, 1.02, 0.9)]
    def upper(j, a):
        y, near, grow, shade = rows[j]
        (x0, z0), (x1, z1) = sole(a, grow), (0.064 * grow * math.sin(a), 0.064 * grow * math.cos(a))
        # 足首の前で、革がたるむ
        crease = math.exp(-((y + 0.228) / 0.018) ** 2) * max(0, -math.cos(a)) * 0.005 * math.sin(y * 460)
        return (x0 + (x1 - x0) * near, y, z0 + (z1 - z0) * near - crease), (a * 0.075, y * 1.5), shade, 0.35 if j in (1, 2) else 0
    ring(h, 'leghide', lambda j, a: upper(j, a), range(len(rows)), turns, 0, np.array([(0, y, -0.026 * (1 - near)) for y, near, *_ in rows]))
    # 靴底
    base = [(-0.3205, 0.98, 0.5, 0), (-0.3205, 1.06, 0.7, 0.3), (-0.3165, 1.105, 1, 1), (-0.3070, 1.105, 1, 1), (-0.3030, 1.07, 0.85, 0.3), (-0.3030, 0.98, 0.5, 0)]
    def under(j, a):
        y, grow, shade, rim = base[j]
        x, z = sole(a, grow)
        return (x, y, z), (a * 0.075, j * 0.006), shade * 0.55, rim
    ring(h, 'leghide', under, range(len(base)), turns, 0, np.tile((0, -0.312, -0.026), (len(base), 1)))
    lid(h, 'leghide', [(sole(a, 0.99)[0], -0.3205, sole(a, 0.99)[1]) for a in turns[:-1]], (0.4, 0, 0), (0, -1, 0))
    # 折り返した口と、留めの帯
    roll = lambda a, b: (((0.064 + 0.010 * math.cos(b) + 0.0022 * math.sin(5 * a)) * math.sin(a), -0.172 + 0.0200 * math.sin(b), (0.064 + 0.010 * math.cos(b) + 0.0022 * math.sin(5 * a)) * math.cos(a)), (a * 0.07, b * 0.02), 0.85 + 0.15 * math.cos(b), 0.9 if abs(math.sin(b)) > 0.8 else 0.1)
    ring(h, 'leghide', roll, turns, math.pi + np.linspace(0, TAU, 11), 1, np.array([(0.064 * math.sin(a), -0.172, 0.064 * math.cos(a)) for a in turns]))


def skins(h):
    for k, (key, art) in enumerate([('bodycloth', 'canvas'), ('headcloth', 'canvas'), ('armcloth', 'canvas'), ('legcloth', 'canvas'), ('bodywool', 'knit'), ('armwool', 'knit'), ('bodyhide', 'hide'), ('leghide', 'hide'), ('bodyiron', 'iron'), ('bodythread', None), ('headthread', None), ('headbutton', None), ('bodyscreen', None)]):
        # まとめるときに、同じ質感として 1 つにされないよう、荒さを変えておく。tile は、絵 1 枚の幅（m）。糸の目が、遠くの画面でも見える粗さ
        h.skin(key, art, tile={'canvas': 0.40, 'knit': 0.36, 'hide': 0.22, 'iron': 0.16}.get(art, 1.0), rough=1.0 - k * 0.05, vary=0.0)


def hare():
    h = Heap(8)
    skins(h)
    for name, make in (('body', body), ('head', head), ('arm', arm), ('leg', leg)):
        with piece(h, name):
            make(h)
    h.send('zelda-hare', far=0.10, depth=0.80, angle=50, samples=64, size=600)


if __name__ == '__main__':
    start()
    for name in arguments() or ['hare']:
        globals()[name]()
