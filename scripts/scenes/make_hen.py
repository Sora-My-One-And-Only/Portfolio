"""
バイオハザード RE:4 の世界の、たき火のそばにいる、めんどり。体の形を作ってから、羽根を 1 枚ずつ、流れに沿って重ねていく。
動かす部分（頭・左右の翼・左右の脚）は、質感の名前の前半（head- や wingl- など）で分けておき、サイトの側で組み立て直す。
長さは m、足もとが原点、正面が -y。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_hen.py
できたら: node scripts/pack-models.mjs rescue hen
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from cloth import capsule, shape, thin, union  # noqa: E402
from heap import Heap, R, T  # noqa: E402
from kit import start  # noqa: E402

TAU = math.tau
RNG = np.random.default_rng(12)
CREAM, PALE, DARK, SHADE = np.array([0.74, 0.66, 0.53]), np.array([0.92, 0.87, 0.76]), np.array([0.050, 0.040, 0.034]), np.array([0.30, 0.22, 0.14])
unit = lambda v: v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))


def ball(middle, size, turn=0.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=1, location=middle, rotation=(turn, 0, 0))
    made = bpy.context.object
    made.scale = size
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return made


def scatter(skin, gap, tries=26000):
    """皮の上に、間を空けて点を打つ。gap（場所の列 → 間隔）は、場所ごとの羽根の間隔。場所と、面の向きを返す"""
    at, faces = shape(skin)
    tri = np.array([t for f in faces for t in ([f[0], f[1], f[2]], [f[0], f[2], f[3]]) if len(f) == 4] + [f for f in faces if len(f) == 3])
    a, b, c = at[tri[:, 0]], at[tri[:, 1]], at[tri[:, 2]]
    cross = np.cross(b - a, c - a)
    area = np.linalg.norm(cross, axis=1)
    pick = RNG.choice(len(tri), tries, p=area / area.sum())
    u, v = RNG.random((2, tries))
    over = u + v > 1
    u[over], v[over] = 1 - u[over], 1 - v[over]
    spots = a[pick] + (b - a)[pick] * u[:, None] + (c - a)[pick] * v[:, None]
    normals = unit(cross[pick])
    far = gap(spots)
    kept, seats, ways = [], np.empty((0, 3)), []
    for i in range(tries):
        if len(seats) and np.min(np.sum((seats - spots[i]) ** 2, 1)) < far[i] ** 2:
            continue
        seats = np.vstack([seats, spots[i]])
        ways.append(normals[i])
        kept.append(i)
    return seats, np.array(ways)


def plume(h, key, root, way, up, long_, wide, low, high, lift=0.24, curl=0.0, rows=3):
    """羽根 1 枚。way は伸びる向き、up は体から離れる向き。low・high は、根もとと先の色。lift は、先の浮き、curl は、先の曲がり"""
    side = unit(np.cross(way, up))
    line = [(0.0, 0.40), (0.50, 0.98), (0.86, 0.80), (1.0, 0.0)] if rows == 3 else [(0.0, 0.6), (0.72, 1.0), (1.0, 0.0)]
    verts, tones, faces = [], [], []
    for t, w in line:
        mid = root + way * long_ * t + up * long_ * (lift * t + curl * t * t)
        tone = low + (high - low) * t ** 0.8
        if w == 0:
            verts.append(mid)
            tones.append(tone)
            continue
        # 真ん中の軸が、少し高い
        verts += [mid - side * wide * w / 2 - up * wide * 0.10 * w, mid + up * wide * 0.05, mid + side * wide * w / 2 - up * wide * 0.10 * w]
        tones += [tone * 0.92, tone * 1.06, tone * 0.92]
    for k in range(len(line) - 2):
        o = k * 3
        faces += [(o, o + 1, o + 4, o + 3), (o + 1, o + 2, o + 5, o + 4)]
    o = (len(line) - 2) * 3
    faces += [(o, o + 1, o + 3), (o + 1, o + 2, o + 3)]
    h.add(key, verts, faces, loose=False, tone=np.array(tones), uv=np.zeros((len(verts), 2)))


def coat(h, key, skin, gap, long_, wide, colours, flow, keep=lambda p: True, lift=0.24, rows=3, under=900, tone=None):
    """皮の上に、羽根を敷きつめる。羽根のすき間から見える皮も、少ない面で残す（面の数は under）"""
    seats, ways = scatter(skin, gap)
    at, faces = shape(thin(skin, under))
    h.add(key, at, faces, loose=False, tone=np.array([(tone or (lambda p: CREAM * 0.5))(p) for p in at]), uv=np.zeros((len(at), 2)))
    bpy.data.objects.remove(skin)
    for p, n in zip(seats, ways):
        if not keep(p):
            continue
        f = flow(p)
        way = unit(f - n * (f @ n) + RNG.normal(0, 0.07, 3))
        way = unit(way - n * (way @ n))
        size = RNG.uniform(0.86, 1.14)
        low, high = colours(p)
        shade = RNG.uniform(0.86, 1.12)
        plume(h, key, p - n * 0.002, way, n, long_(p) * size, wide(p) * size, low * shade, high * shade, lift * RNG.uniform(0.7, 1.3), rows=rows)


def hen():
    start()
    h = Heap(5)
    # 色をほんの少しずつ変えておく（まったく同じ質感は、縮めるときに 1 つにまとめられ、部分に分けられなくなる）
    for k, part in enumerate(('body', 'head', 'wingl', 'wingr')):
        h.skin(f'{part}-plume', None, tint=(1 - k * 0.002,) * 3, rough=0.82, vary=0.0, two=True)
    h.skin('head-red', None, tint=(0.52, 0.035, 0.030), rough=0.46, vary=0.0)
    h.skin('head-horn', None, tint=(0.46, 0.30, 0.13), rough=0.45, vary=0.0)
    h.skin('head-eye', None, tint=(0.010, 0.008, 0.006), rough=0.06, vary=0.0)
    h.skin('head-iris', None, tint=(0.62, 0.22, 0.03), rough=0.25, vary=0.0)
    for k, part in enumerate(('legl', 'legr')):
        h.skin(f'{part}-scale', None, tint=(0.52, 0.34, 0.12 + k * 0.002), rough=0.55, vary=0.05)

    # ---- 体 ----
    trunk = union([ball((0, 0.012, 0.212), (0.084, 0.132, 0.084), 0.16), ball((0, -0.072, 0.212), (0.077, 0.076, 0.082)), capsule((0, 0.055, 0.238), (0, 0.160, 0.300), 0.066, 0.028, (1.0, 0.9)),
                   *[capsule((s * 0.044, 0.012, 0.170), (s * 0.047, 0.002, 0.108), 0.038, 0.013) for s in (-1, 1)]], 0.0075, 5)
    back = lambda p: np.array([p[0] * 0.8, 1.0, -0.42 + 0.9 * max(0, p[1] / 0.16) - 1.2 * max(0, -p[1] - 0.05) / 0.1 * (p[2] < 0.23) - 1.6 * (p[2] < 0.15)])

    def body_tone(p):
        dirty = max(0, 0.17 - p[2]) * 5
        speck = 0.35 if RNG.random() < 0.10 else 1.0
        base = CREAM * (1 - dirty) + SHADE * dirty
        return base * 0.42, (PALE * (1 - dirty * 0.7) + CREAM * dirty * 0.7) * speck

    coat(h, 'body-plume', trunk, lambda q: 0.0100 + 0.0022 * (q[:, 2] > 0.2), lambda p: 0.036 if p[2] > 0.15 else 0.024, lambda p: 0.0205 if p[2] > 0.15 else 0.014, body_tone, back, lift=0.20,
         keep=lambda p: not (abs(p[0]) > 0.052 and -0.045 < p[1] < 0.095 and 0.195 < p[2] < 0.265))
    # しっぽ：立ち上がる黒い羽根の扇
    for row, (count, low, high, size) in enumerate(((7, 24, 62, 0.128), (7, 34, 72, 0.108), (6, 40, 80, 0.082))):
        for s in (-1, 1):
            for k in range(count):
                a = math.radians(low + (high - low) * k / (count - 1))
                out = 0.20 + 0.16 * (1 - k / count)
                way = unit(np.array([s * out, math.cos(a), math.sin(a)]))
                plume(h, 'body-plume', np.array([s * (0.007 + 0.005 * row), 0.132 - 0.012 * row, 0.292 + 0.004 * k]), way, unit(np.array([s * 1.0, -0.25 * math.sin(a), 0.25 * math.cos(a)])), size * RNG.uniform(0.92, 1.06), 0.030, DARK * 1.4, DARK * 2.6, 0.03, -0.10)
    # 脚
    for s, part in ((-1, 'legr'), (1, 'legl')):
        key, x = f'{part}-scale', s * 0.047
        h.pipe(key, [(x, 0.004, 0.118), (x, 0.010, 0.080), (x, 0.014, 0.045), (x, 0.012, 0.016)], [0.0080, 0.0062, 0.0058, 0.0074], 9, wobble=0.08)
        for turn, long_ in ((-32, 0.050), (0, 0.058), (32, 0.050), (172, 0.028)):
            a = math.radians(turn)
            way = np.array([math.sin(a), -math.cos(a), 0])
            foot = np.array([x, 0.012, 0.010])
            h.pipe(key, [tuple(foot), tuple(foot + way * long_ * 0.5 + (0, 0, 0.003)), tuple(foot + way * long_ * 0.86 + (0, 0, -0.003)), tuple(foot + way * long_ * 1.12 + (0, 0, -0.008))], [0.0056, 0.0048, 0.0040, 0.0008], 7, wobble=0.10)

    # ---- 首と頭 ----
    neck = union([capsule((0, -0.082, 0.235), (0, -0.122, 0.352), 0.058, 0.029), ball((0, -0.136, 0.378), (0.0245, 0.032, 0.0265))], 0.006, 4)
    down = lambda p: np.array([p[0] * 2.2, 0.42 + (0.8 if p[2] > 0.37 else 0), -1.0 if p[2] < 0.37 else -0.25])

    def neck_tone(p):
        k = np.clip((p[2] - 0.225) / 0.10, 0, 1) * np.clip((0.372 - p[2]) / 0.03, 0, 1)
        k = k * (0.55 + 0.45 * RNG.random())
        return (CREAM * (1 - k) + DARK * 1.2 * k) * 0.55, PALE * (1 - k) + DARK * 2.2 * k

    coat(h, 'head-plume', neck, lambda q: np.where(q[:, 2] > 0.362, 0.0052, 0.0082), lambda p: 0.0098 if p[2] > 0.362 else 0.036, lambda p: 0.0070 if p[2] > 0.362 else 0.0115, neck_tone, down, lift=0.13, rows=2, under=500, tone=lambda p: CREAM * 0.8 if p[2] > 0.362 else DARK * 1.6)
    # とさか：ぎざぎざの薄い板
    comb = [(-0.158, 0.394), (-0.154, 0.412), (-0.149, 0.404), (-0.144, 0.426), (-0.137, 0.411), (-0.129, 0.434), (-0.122, 0.414), (-0.113, 0.431), (-0.108, 0.410), (-0.096, 0.418), (-0.098, 0.400), (-0.112, 0.394), (-0.135, 0.398)]
    with h.at(T(0.0028, 0, 0), R('Z', 90)):
        h.prism('head-red', comb, 0.0056, round_=0.0018)
    for s in (-1, 1):
        # 肉垂と、ほお
        with h.at(T(s * 0.0085, -0.156, 0.352), R('Z', s * 14), R('Y', s * 7)):
            lobe = [(math.sin(t) * 0.0088 * (1 - 0.25 * math.cos(t)), 0.0135 * math.cos(t)) for t in np.linspace(0, TAU, 15)[:-1]]
            h.prism('head-red', lobe, 0.0042, round_=0.0014)
        n, m = 12, 7
        patch = [(s * (0.0215 + 0.0040 * math.cos(math.pi / 2 * j / m)), -0.146 + 0.0135 * math.sin(math.pi / 2 * j / m) * math.cos(TAU * i / n), 0.379 + 0.0115 * math.sin(math.pi / 2 * j / m) * math.sin(TAU * i / n)) for j in range(m + 1) for i in range(n)]
        quads = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)]
        h.add('head-red', patch, quads if s < 0 else [q[::-1] for q in quads])
        for key, r, x in (('head-iris', 0.0050, 0.0247), ('head-eye', 0.0036, 0.0262)):
            with h.at(T(s * x, -0.1475, 0.3815), R('Y', s * 90)):
                h.lathe(key, [(r, -0.002), (r * 0.92, 0.0004), (r * 0.62, 0.0014), (0.0, 0.0019)], 14)
    # くちばし：上下 2 枚
    for low, z, tall, long_ in ((0, 0.3785, 0.0092, 0.026), (1, 0.3705, 0.0052, 0.020)):
        path = [(0, -0.160, z), (0, -0.160 - long_ * 0.45, z + 0.0005), (0, -0.160 - long_ * 0.8, z - 0.0025), (0, -0.160 - long_, z - 0.0062 + 0.003 * low)]
        h.pipe('head-horn', path, [tall * 0.92, tall * 0.74, tall * 0.42, 0.0006], 9)

    # ---- 翼 ----
    for s, part in ((-1, 'wingr'), (1, 'wingl')):
        key = f'{part}-plume'
        pad = union([ball((s * 0.079, 0.018, 0.228), (0.015, 0.082, 0.044), 0.10)], 0.006, 3)
        along = lambda p: np.array([0, 1.0, -0.16])
        coat(h, key, pad, lambda q: np.full(len(q), 0.0100), lambda p: 0.036, lambda p: 0.0200, lambda p: (CREAM * 0.42, PALE * (0.32 if RNG.random() < 0.12 else 1.0)), along, keep=lambda p: p[0] * s > 0.074, lift=0.12, under=260)
        # 風切り羽根：うしろへそろって重なる。先だけ黒い
        for k in range(9):
            z = 0.258 - 0.0088 * k
            root = np.array([s * (0.090 - 0.0008 * k), 0.040 - 0.002 * k, z])
            way = unit(np.array([-s * 0.17, 1.0, -0.10 + 0.012 * k]))
            plume(h, key, root, way, np.array([s * 0.97, 0.12, 0.2 - 0.02 * k]), 0.112 - 0.0045 * k, 0.022, CREAM * 0.6, DARK * 3.0 if k > 3 else PALE * 0.9, 0.015, -0.03)
    h.send('re-hen', far=0.045, depth=0.95, angle=180, views=((40, 14), (120, 10)), samples=48, size=800)


hen()
