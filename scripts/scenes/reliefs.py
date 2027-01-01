"""
ゼルダの世界の遺跡（石の壁と塔）に、共通で使う彫り方。どれも正面（-y）へ向けて彫る。場所は（x, z）の平面の上で決める。
点の色には、明るさではなく、3 つの値を入れる：赤＝明るさ、緑＝刻みの光の映りこみ、青＝欠けた角。色は、サイトの側（src/lib/stage/zelda/stone.ts）が付ける。
模様は、標志のうさぎの石像とそろえる：光る溝・うず巻き・ばつの目・水の流れのように、丸をよけて走る筋。
"""
import math

import bmesh
import numpy as np

STONE, LINE = 'stone', 'line'


def web(h, key, spots, tones, closed=False):
    """升目に並べた点（行, 列, 3）をつなぐ。表は「列の向き × 行の向き」の側"""
    spots, tones = np.asarray(spots, float), np.asarray(tones, float)
    rows, n = spots.shape[:2]
    faces = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows - 1) for i in range(n if closed else n - 1)]
    h.add(key, spots.reshape(-1, 3), faces, None, False, np.broadcast_to(tones, spots.shape).reshape(-1, 3).copy())


def sides(path):
    """点の列の、進む向きと、その左"""
    path = np.asarray(path, float)
    way = np.gradient(path, axis=0)
    way /= np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-9)
    return path, way, np.stack([-way[:, 1], way[:, 0]], -1)


def lean(path, near=0.0022, gap=1.3):
    """まっすぐに近い所の、要らない点を省く。gap より長くは空けない（陰りが、なめらかに付くように）"""
    path = np.asarray(path, float)
    keep, todo = {0, len(path) - 1}, [(0, len(path) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2:
            continue
        d, e = path[a + 1:b] - path[a], path[b] - path[a]
        far = np.abs(d[:, 0] * e[1] - d[:, 1] * e[0]) / max(np.linalg.norm(e), 1e-9)
        k = a + 1 + int(np.argmax(far)) if far.max() > near else (a + b) // 2 if np.linalg.norm(e) > gap else None
        if k:
            keep.add(k)
            todo += [(a, k), (k, b)]
    return path[sorted(keep)]


def along(h, key, path, y, profile, closed=False):
    """断面（左へのずれ, 手前への高さ, 明るさ, 映りこみ, 角）を、線に沿って走らせる。断面は、左から右へ並べる"""
    path, _, left = sides(path)
    if closed:
        ring = np.roll(path, -1, 0)[:-1] - np.roll(path, 1, 0)[:-1]
        path, way = path[:-1], ring / np.linalg.norm(ring, axis=1, keepdims=True)
        left = np.stack([-way[:, 1], way[:, 0]], -1)
        path, left = np.concatenate([path, path[:1]]), np.concatenate([left, left[:1]])
    profile = np.asarray(profile, float)
    flat = path[:, None] + left[:, None] * profile[None, :, :1]
    spots = np.stack([flat[..., 0], np.broadcast_to(y - profile[None, :, 1], flat.shape[:2]), flat[..., 1]], -1)
    web(h, key, spots, np.broadcast_to(profile[None, :, 2:5], spots.shape))


# 光る溝の、片側の断面：まわりの面に付ける薄い縁（陰りと、光の映りこみを持つ）・土手・溝の壁
BANK = ((0.170, 0.004, 1.0, 0.0, 0.0), (0.086, 0.004, 0.80, 0.42, 0.0), (0.078, 0.012, 0.86, 0.40, 0.3), (0.066, 0.036, 1.0, 0.22, 1.0), (0.044, 0.038, 1.0, 0.55, 0.8), (0.031, 0.008, 0.75, 1.0, 0.0))


def rail(h, path, y, size=1.0, closed=False, skirt=True):
    """光る溝。両側に、丸い土手が付く"""
    bank = np.array(BANK[0 if skirt else 1:])
    bank[:, :2] *= size
    other = bank[::-1] * (-1, 1, 1, 1, 1)
    path = path if closed else lean(path)
    along(h, STONE, path, y, bank, closed)
    along(h, STONE, path, y, other, closed)
    w = 0.031 * size
    along(h, LINE, path, y, ((w, 0.010 * size, 1, 1, 1), (-w, 0.010 * size, 1, 1, 1)), closed)


def ridge(h, path, y, size=1.0, closed=False):
    """光らない、細い筋"""
    w, t = 0.020 * size, 0.017 * size
    along(h, STONE, path if closed else lean(path), y, ((w, 0.003, 0.82, 0, 0), (w * 0.35, t, 1, 0, 0.9), (-w * 0.35, t, 1, 0, 0.9), (-w, 0.003, 0.82, 0, 0)), closed)


def circle(x, z, r, steps=40, start=0.0, turn=360.0, end=None):
    """円か、うず巻き（end は、終わりの半径）の線。start からの角度は、右が 0 で、上へ回る"""
    a = np.radians(start + np.linspace(0, turn, steps + 1))
    far = np.linspace(r, r if end is None else end, steps + 1)
    return np.stack([x + far * np.cos(a), z + far * np.sin(a)], -1)


def boss(h, x, z, y, rings, steps=36, key=STONE):
    """丸い台。rings は（半径, 手前への高さ, 明るさ, 映りこみ, 角）を、外から内へ"""
    a = np.arange(steps) * math.tau / steps
    rings = np.asarray(rings, float)
    spots = np.stack([x + rings[:, :1] * np.cos(a), np.broadcast_to(y - rings[:, 1:2], (len(rings), steps)), z + rings[:, :1] * np.sin(a)], -1)
    web(h, key, spots, np.broadcast_to(rings[:, None, 2:5], spots.shape), True)


def disc(h, x, z, y, r, rise, rim=0.10, steps=36):
    """縁の高い、丸い台。真ん中は、平らにくぼむ"""
    boss(h, x, z, y, ((r + 0.10, 0.004, 1, 0, 0), (r + 0.005, 0.004, 0.72, 0, 0), (r, rise * 0.75, 0.95, 0, 0.4), (r - 0.022, rise, 1, 0, 1), (r - rim, rise, 1, 0, 0.55), (r - rim - 0.016, rise * 0.62, 0.78, 0, 0), (r * 0.45, rise * 0.62, 1, 0, 0), (0.0, rise * 0.62, 1, 0, 0)), steps)


def pad(h, outline, y, rise, bevel=0.016, key=STONE, spill=0.0):
    """平らな輪郭（上から見て左回り）を、手前へ厚くした小さな台。縁に角が付く。spill は、まわりの溝の光の映りこみ"""
    ring = np.asarray(outline, float)
    before, after = ring - np.roll(ring, 1, 0), np.roll(ring, -1, 0) - ring
    norm = lambda e: np.stack([-e[:, 1], e[:, 0]], -1) / np.linalg.norm(e, axis=1, keepdims=True)
    m = norm(before) + norm(after)
    m = m / np.maximum((m * m).sum(1, keepdims=True) / 2, 0.3)
    rows = ((0.0, 0.0, 0.75, spill, 0.0), (0.0, rise - bevel * 0.8, 0.95, spill * 0.5, 0.5), (bevel, rise, 1.0, spill * 0.25, 1.0), (bevel * 2.6, rise, 1.0, 0.0, 0.1))
    spots = np.stack([np.stack([ring[:, 0] + m[:, 0] * i, np.full(len(ring), y - d), ring[:, 1] + m[:, 1] * i], -1) for i, d, *_ in rows])
    web(h, key, spots, np.broadcast_to(np.array(rows)[:, None, 2:5], spots.shape), True)
    h.add(key, spots[-1], [tuple(range(len(ring)))], None, False, np.broadcast_to(np.array(rows[-1][2:5]), (len(ring), 3)).copy())


def eye(h, x, z, y, r, rise, size=1.0):
    """ばつの目：丸い台の中に、4 つの扇を残して、ばつの形の溝を光らせる。まわりを、光る輪が囲む"""
    disc(h, x, z, y, r, rise, rim=r * 0.20)
    floor, inner = y - rise * 0.62, r * 0.80 - 0.016
    rail(h, circle(x, z, inner * 0.80, 40), floor, size * 0.72, True, False)
    far, gap = inner * 0.80 - 0.066 * size, 0.030 * size
    for k in range(4):
        half = math.asin(min(0.9, gap / far))
        arc = np.radians(k * 90) + np.linspace(-math.pi / 4 + half, math.pi / 4 - half, 7)
        tip = np.array([math.cos(math.radians(k * 90)), math.sin(math.radians(k * 90))]) * gap * math.sqrt(2)
        pad(h, np.concatenate([[tip], np.stack([np.cos(arc), np.sin(arc)], -1) * far]) + (x, z), floor, 0.040 * size, 0.012 * size, spill=0.8)
    for s in (-1, 1):
        d = np.array([s, 1]) / math.sqrt(2) * far
        along(h, LINE, [(x - d[0], z - d[1]), (x, z), (x + d[0], z + d[1])], floor, ((gap, 0.008 + 0.002 * s, 1, 1, 1), (-gap, 0.008 + 0.002 * s, 1, 1, 1)))


def node(h, x, z, y, r=0.10, size=1.0):
    """線の途中の、光る点：低い台の真ん中に、丸い光。size は、彫りの大きさ（r には掛けない）"""
    k = size
    boss(h, x, z, y, ((r + 0.07 * k, 0.004, 1, 0, 0), (r + 0.004 * k, 0.004, 0.76, 0.3, 0), (r, 0.040 * k, 0.95, 0.2, 0.5), (r - 0.018 * k, 0.052 * k, 1, 0.3, 1), (r - 0.040 * k, 0.052 * k, 1, 0.6, 0.6), (r - 0.050 * k, 0.030 * k, 0.8, 1, 0)), 20)
    a = np.arange(20) * math.tau / 20
    h.add(LINE, np.stack([x + (r - 0.048 * k) * np.cos(a), np.full(20, y - 0.032 * k), z + (r - 0.048 * k) * np.sin(a)], -1), [tuple(range(20))], None, False, np.ones((20, 3)))


def stream(path, off, stones, swell=0.11):
    """まっすぐな線の横に並ぶ筋。stones（線の上の場所, 半径）の丸を、水の流れのようによける"""
    path, _, left = sides(path)
    reach = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    push = sum(np.sign(off) * max(0.0, r + swell * 0.35 - abs(off) * 0.55) * np.exp(-((reach - s) / (r * 1.5)) ** 2) for s, r in stones) if stones else 0
    return path + left * (off + push)[..., None] if np.ndim(push) else path + left * off


def loaf(h, outline, y, rise, rows, key=STONE):
    """平らな輪郭を、手前へ厚くした、丸みのあるかたまり。rows は（縁から内への寄り, 手前への割合, 明るさ, 角）を、奥から手前へ"""
    ring = np.asarray(outline, float)
    before, after = ring - np.roll(ring, 1, 0), np.roll(ring, -1, 0) - ring
    norm = lambda e: np.stack([-e[:, 1], e[:, 0]], -1) / np.linalg.norm(e, axis=1, keepdims=True)
    m = norm(before) + norm(after)
    m = m / np.maximum((m * m).sum(1, keepdims=True) / 2, 0.3)
    spots = np.stack([np.stack([ring[:, 0] + m[:, 0] * i, np.full(len(ring), y - d * rise), ring[:, 1] + m[:, 1] * i], -1) for i, d, *_ in rows])
    tones = np.array([(tone, 0, worn) for *_, tone, worn in rows], float)
    web(h, key, spots, np.broadcast_to(tones[:, None], spots.shape), True)
    h.add(key, spots[-1], [tuple(range(len(ring)))], None, False, np.broadcast_to(tones[-1], (len(ring), 3)).copy())


def oval(x, z, a, b, steps=32, power=2.5):
    """角の張った楕円（上から見て左回り）"""
    t = np.arange(steps) * math.tau / steps
    c, s = np.cos(t), np.sin(t)
    return np.stack([x + a * np.sign(c) * np.abs(c) ** (2 / power), z + b * np.sign(s) * np.abs(s) ** (2 / power)], -1)


def worn(h, bm, key, shade, soft, inset, slices=(), kind=0.0, long=None, segments=2, sharp=0.0, even=True):
    """縁を丸め、すり減った角に印（青）を付けて、山に足す。kind は緑（木と鉄では、2 組の色の混ざりぐあい）、long は木目の走る軸、sharp は、丸める縁の、いちばん浅い角度。even を切ると、深い切れこみでも、内側の輪が飛び出さない"""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    edges = [e for e in bm.edges if e.calc_face_angle(4.0) > sharp]
    rim = {f for f in bmesh.ops.bevel(bm, geom=edges, offset=soft, segments=segments, affect='EDGES', profile=0.6, clamp_overlap=True)['faces']}
    wide = [f for f in bm.faces if f not in rim and f.calc_area() > (inset * 3) ** 2]
    bmesh.ops.inset_individual(bm, faces=wide, thickness=inset, use_even_offset=even)
    for axis, at in slices:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=[at if k == axis else 0 for k in range(3)], plane_no=[float(k == axis) for k in range(3)])
    bm.normal_update()
    bm.verts.index_update()
    near = {v.index for f in bm.faces if f in rim for v in f.verts}
    tones = np.array([(shade, shade * kind, 1.0 if v.index in near else 0.0) for v in bm.verts])
    h.add(key, [tuple(v.co) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], long, long is not None, tones)
    bm.free()


def block(h, lo, hi, rng, chips=3, soft=0.030, crook=0.012, cut=(0.05, 0.20), inset=0.07, step=1.5, tone=1.0, key=STONE, taper=0.0, corners=0.0, **more):
    """積んだ石 1 つ：少しゆがんだ箱の、角が欠けて、縁がすり減ったもの。taper は、上へ行くほど細くなる割合、corners は、縦の角を落とす長さ"""
    lo, hi = np.minimum(lo, hi).astype(float), np.maximum(lo, hi).astype(float)
    mid = (lo + hi) / 2
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        p = np.array(v.co)
        v.co = mid + p * (hi - lo) * (1 - taper * (p[2] + 0.5) * np.array([1, 0, 0])) + rng.uniform(-crook, crook, 3)
    slice_ = lambda seat, way: (bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=seat, plane_no=way, clear_outer=True), bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]))
    if corners:
        for sx in (-1, 1):
            for sy in (-1, 1):
                slice_((mid[0] + sx * ((hi - lo)[0] / 2 - corners), mid[1] + sy * (hi - lo)[1] / 2, 0), (sx, sy, 0))
    for _ in range(chips):
        # 手前の角を、斜めの平らな面で欠く
        corner = np.array([rng.choice((-1, 1)), -1 if rng.random() < 0.85 else 1, rng.choice((-1, 1))])
        way = corner * rng.uniform(0.35, 1.0, 3)
        way /= np.linalg.norm(way)
        seat = max((np.array(v.co) for v in bm.verts), key=lambda p: p @ way) - way * rng.uniform(*cut)
        slice_(seat, way)
    bmesh.ops.dissolve_limit(bm, angle_limit=0.02, verts=bm.verts, edges=bm.edges)
    slices = [(axis, at) for axis in range(3) for at in np.linspace(lo[axis], hi[axis], int((hi[axis] - lo[axis]) / step) + 2)[1:-1]]
    worn(h, bm, key, tone * rng.uniform(0.90, 1.08), soft, inset, slices, **more)


def ear(h, path, wide, y, deep, size=1.0, broken=False):
    """耳：線に沿って、幅を変えながら伸びる石。正面の真ん中に、光る溝が通る"""
    path, _, left = sides(path)
    wide = np.asarray(wide, float)[:, None]
    line = np.minimum(0.031 * size, wide * 0.26)
    half = [(wide, deep, 0.8, 0, 0), (wide, 0.055 * size, 0.95, 0, 0.3), (wide * 0.84, 0.0, 1, 0, 1), (np.maximum(line * 2.6, wide * 0.5), -0.004, 1, 0.1, 0), (line * 2.0, -0.030 * size, 1, 0.3, 1), (line * 1.35, -0.030 * size, 1, 0.6, 0.7), (line, 0.0, 0.75, 1, 0)]
    for s in (1, -1):
        rows = half if s > 0 else half[::-1]
        flat = np.stack([path + left * o * s for o, *_ in rows], 1)
        spots = np.stack([flat[..., 0], np.broadcast_to(np.array([y + d for _, d, *_ in rows]), flat.shape[:2]), flat[..., 1]], -1)
        web(h, STONE, spots, np.broadcast_to(np.array([row[2:] for row in rows], float)[None], spots.shape))
    flat = np.stack([path + left * line, path - left * line], 1)
    web(h, LINE, np.stack([flat[..., 0], np.full(flat.shape[:2], y - 0.004 * size), flat[..., 1]], -1), np.ones(3))
    back = np.stack([path - left * wide, path + left * wide], 1)
    web(h, STONE, np.stack([back[..., 0], np.full(back.shape[:2], y + deep), back[..., 1]], -1), np.array([0.7, 0, 0]))
    if broken:
        # 折れた先：ぎざぎざの断面
        tip, l, w = path[-1], left[-1], float(wide[-1, 0])
        rim = [(1, deep), (1, 0.05 * size), (0.84, 0), (0.3, -0.02 * size), (-0.3, -0.02 * size), (-0.84, 0), (-1, 0.05 * size), (-1, deep)]
        ring = [(tip[0] + l[0] * w * o, y + d, tip[1] + l[1] * w * o) for o, d in rim]
        mid = (tip[0] - l[0] * w * 0.2, y + deep * 0.45, tip[1] + 0.05 * size)
        h.add(STONE, [*ring, mid], [(i, (i + 1) % 8, 8) for i in range(8)], None, False, np.array([(1, 0, 0.9)] * 8 + [(0.85, 0, 0.5)]))
