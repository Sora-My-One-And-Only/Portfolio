"""
バイオハザード RE:4 の世界に隠れている、頭巾をかぶったうさぎの人形たち：鐘が鳴ると教会に集まる村人と、武器商人。
体の形に布を落として、しわを作る（cloth.py）。顔は、麻袋を縫った人形で、目は、標志と同じ、ばつの字のボタン。
長さは m、足もとが原点、正面が -y。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_folk.py -- [名前 …]
できたら: node scripts/pack-models.mjs rescue
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from cloth import capsule, carve, drape, points, rims, shape, thin, union  # noqa: E402
from heap import Heap, R, S, T  # noqa: E402
from kit import arguments, mesh, start  # noqa: E402

TAU = math.tau
# 頭の真ん中と、半径（横・奥・縦）
HEAD, SIZE = np.array([0, -0.035, 1.60]), np.array([0.128, 0.128, 0.150])


def skins(h, cloak):
    h.skin('cloak', 'hessian_230', 0.42, cloak, 1.0, bump=0.8, vary=0.0, two=True)
    h.skin('sack', 'hessian_230', 0.16, (0.60, 0.47, 0.31), 1.0, bump=1.0, vary=0.0)
    h.skin('thread', None, tint=(0.030, 0.022, 0.018), rough=0.9, vary=0.0)
    h.skin('bone', None, tint=(0.66, 0.62, 0.52), rough=0.42, vary=0.0)
    h.skin('red', None, tint=(0.42, 0.012, 0.012), rough=0.35, vary=0.0, glow=((1.0, 0.045, 0.030), 1.0))


def ball(middle, size, name='body'):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=22, radius=1, location=middle)
    made = bpy.context.object
    made.name, made.scale = name, size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    return made


def ears(grow=0.0, droop=0.0):
    """長い耳。droop は、右の耳の先が折れる深さ"""
    out = []
    for s in (-1, 1):
        foot, knee = np.array([s * 0.058, -0.010, 1.70]), np.array([s * 0.092, 0.022, 1.93])
        tip = np.array([s * 0.108, 0.030, 2.10])
        if s > 0 and droop:
            tip = np.array([s * (0.108 + 0.10 * droop), -0.10 * droop, 2.10 - 0.16 * droop])
        out += [capsule(foot, knee, 0.034 + grow, 0.046 + grow, (1.0, 0.42)), capsule(knee, tip, 0.046 + grow, 0.022 + grow, (1.0, 0.42))]
    return out


def robe(arms, wide=0.50, seed=0, around=128, down=76):
    """肩から床まで垂れる長い衣。arms は、左右の（肩・ひじ・手）"""
    body = [capsule((0, 0.0, 0.10), (0, 0.0, 1.22), 0.150, 0.172, (1.0, 0.74)), capsule((-0.135, 0.004, 1.325), (0.135, 0.004, 1.325), 0.082, 0.082, (1, 1)), capsule((0, 0, 1.30), (0, -0.01, 1.52), 0.085, 0.066)]
    for shoulder, elbow, hand in arms:
        body += [capsule(shoulder, elbow, 0.068, 0.052), capsule(elbow, hand, 0.052, 0.040)]
    inner = union(body, 0.018, 3)
    rng = np.random.default_rng(seed)
    phase = rng.uniform(0, TAU, 5)
    reach = max(abs(p[1]) for arm in arms for p in arm)
    front = max(0, -min(p[1] for arm in arms for p in arm) - 0.16)

    def place(u, v):
        t = TAU * u
        # 首もとから肩の上を通り、すそへ広がる
        k = min(1, v / 0.13)
        s = max(0, (v - 0.13) / 0.87)
        a = 0.092 + 0.215 * math.sin(k * math.pi / 2) + (wide - 0.30) * s
        b = 0.088 + 0.120 * math.sin(k * math.pi / 2) + (wide - 0.20) * s
        z = 1.505 - 0.10 * (1 - math.cos(k * math.pi / 2)) - 1.30 * s
        ripple = 1 + 0.045 * s * sum(math.sin(t * n + phase[i]) for i, n in enumerate((3, 5, 8, 11, 17))) / 2
        x, y = a * math.cos(t) * ripple, b * math.sin(t) * ripple
        # 前へ出した腕の上も、またぐ
        if y < 0:
            y -= front * min(1, k) * (-math.sin(t)) ** 0.7
        return x, y, z + (0.055 * max(0, -math.sin(t)) if front else 0) * k

    verts = [place(i / around, j / down) for j in range(down + 1) for i in range(around)]
    faces = [(j * around + i, (j + 1) * around + i, (j + 1) * around + (i + 1) % around, j * around + (i + 1) % around) for j in range(down) for i in range(around)]
    cloth = mesh('robe', verts, faces, [], smooth=True)
    made = drape(cloth, [inner], frames=52, loose=0.0, bend=1.6, stiff=16, pinned=lambda at: np.clip((at[:, 2] - 1.488) / 0.014, 0, 1), floor=0.0, gap=0.007)
    return made, inner


def hood(inner, droop, seed=0):
    """耳まで包む頭巾。肩にかぶさる短い前かけまで、ひと続き"""
    # 前かけは、衣の肩の上に載る。衣のしわの分だけ、ふくらませた肩にぶつける
    core = union([ball(HEAD, SIZE), *ears(0, droop), capsule((-0.165, 0.006, 1.325), (0.165, 0.006, 1.325), 0.118, 0.118), capsule((0, 0.0, 1.10), (0, 0.0, 1.30), 0.225, 0.215, (1.0, 0.80))], 0.014, 2)
    collar = capsule((0, 0.008, 1.20), (0, 0.0, 1.50), 0.355, 0.125, (1.0, 0.72), 48)
    shell = union([ball(HEAD + (0, 0.012, 0.004), SIZE + 0.022), *ears(0.016, droop), collar], 0.015, 6)
    # 顔の穴と、前かけの下
    face = lambda at: (at[:, 1] < -0.055) & (((at[:, 0]) / 0.100) ** 2 + ((at[:, 2] - 1.588) / 0.135) ** 2 < 1)
    carve(shell, lambda at: face(at) | (at[:, 2] < 1.185 + 0.018 * np.sin(np.arctan2(at[:, 1], at[:, 0]) * 3 + seed)))
    return drape(shell, [core], frames=34, loose=0.06, bend=0.9, stiff=16, floor=None, gap=0.005, themselves=False), core


def face(h):
    """麻袋の顔：ばつの字のボタンの目（向かって左は骨、右は赤）と、縫い合わせた口"""
    verts, faces, seats = [], [], []
    n, m = 30, 22
    for j in range(m + 1):
        for i in range(n + 1):
            a, b = math.pi * (0.10 + 0.80 * i / n), math.pi * (0.06 + 0.88 * j / m)
            way = np.array([-math.cos(a) * math.sin(b), -math.sin(a) * math.sin(b), math.cos(b)])
            # 詰め物の、でこぼこ
            lump = 1 + 0.018 * math.sin(way[0] * 21 + 1) * math.sin(way[2] * 17) + 0.012 * math.sin(way[2] * 34 + way[0] * 13)
            verts.append(HEAD + way * SIZE * 0.985 * lump)
            seats.append((a * SIZE[0], -b * SIZE[2]))
    faces = [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(m) for i in range(n)]
    h.add('sack', verts, faces, uv=seats)

    def on(x, z, out=0.0):
        """顔の面の上の点"""
        u, w = x / SIZE[0], (z - HEAD[2]) / SIZE[2]
        return np.array([x, HEAD[1] - SIZE[1] * math.sqrt(max(0.02, 1 - u * u - w * w)) - out, z])

    for s, key in ((-1, 'bone'), (1, 'red')):
        spot = on(s * 0.052, 1.612, 0.001)
        with h.at(T(*spot), R('Z', s * 23), R('X', 90)):
            h.lathe(key, [(0.0, 0.0035), (0.0190, 0.0035), (0.0215, 0.0065), (0.0262, 0.0065), (0.0285, 0.0040), (0.0285, 0.0)][::-1], 26)
        # 糸のばつ
        with h.at(T(*spot), R('Z', s * 23)):
            for t in (-1, 1):
                h.pipe('thread' if key == 'bone' else 'thread', [(-0.0125 * t, -0.0050, -0.0125), (-0.006 * t, -0.0082, -0.006), (0.006 * t, -0.0082, 0.006), (0.0125 * t, -0.0050, 0.0125)], 0.0027, 7)
    # 口：ゆるい弧と、縦の縫い目
    arc = [on(x, 1.520 + 0.26 * x * x / 0.07 + 0.004, 0.0005) for x in np.linspace(-0.066, 0.066, 15)]
    h.pipe('thread', arc, 0.0020, 6)
    for k in (1, 3, 5, 7, 9, 11, 13):
        x, z = arc[k][0], arc[k][2]
        lean = 0.0025 * math.sin(k * 2.1)
        h.pipe('thread', [on(x - lean, z - 0.0115, -0.001), on(x - lean / 2, z - 0.006, 0.0018), on(x + lean / 2, z + 0.006, 0.0018), on(x + lean, z + 0.0115, -0.001)], 0.0018, 6)
    # 額から鼻へ、袋の縫い合わせ
    seam = [on(0.004 * math.sin(z * 90), z, 0.0006) for z in np.linspace(1.548, 1.735, 16)]
    h.pipe('thread', seam, 0.0014, 5)


def dressed(h, arms, droop, seed, robe_faces, hood_faces, wide=0.50):
    """衣と頭巾と顔を、1 つにまとめる"""
    skirt, inner = robe(arms, wide, seed)
    top, core = hood(inner, droop, seed)
    ring = rims(top)
    thin(skirt, robe_faces)
    thin(top, hood_faces)
    h.add('cloak', *shape(skirt), loose=False)
    h.add('cloak', *shape(top), loose=False, tone=0.94)
    # 顔のまわりの、折り返した縁
    rim = min((one for one in ring if len(one) > 12), key=lambda one: np.mean(np.array(one)[:, 1]))
    rim = np.array(rim)
    for _ in range(3):
        rim = (np.roll(rim, 1, 0) + rim * 2 + np.roll(rim, -1, 0)) / 4
    h.pipe('cloak', [tuple(p) for p in rim[::2]], 0.0072, 6, closed=True, tone=0.85)
    face(h)
    for one in (skirt, top, inner, core):
        bpy.data.objects.remove(one)


# 前で手を組み、袖の中に入れている
PRAYS = [((s * 0.170, 0.010, 1.335), (s * 0.235, 0.055, 1.080), (s * 0.055, -0.175, 1.030)) for s in (-1, 1)]
# 台に手を置いている
LEANS = [((s * 0.170, 0.000, 1.330), (s * 0.255, -0.110, 1.120), (s * 0.200, -0.330, 1.060)) for s in (-1, 1)]


def villager(name, droop, seed, wide):
    start()
    h = Heap(3 + seed)
    skins(h, (0.150, 0.118, 0.098))
    dressed(h, PRAYS, droop, seed, 3600, 3000, wide)
    h.send(name, far=0.30, depth=1.0, floor=0.0, angle=80, views=((205, 12), (18, 8)), samples=64, size=700)


def paw(h, x, y, z, s):
    """台に載せた、縫いぐるみの手"""
    n, m = 18, 12
    verts = []
    for j in range(m + 1):
        for i in range(n):
            a, b = TAU * i / n, math.pi * j / m
            way = np.array([math.cos(a) * math.sin(b), math.sin(a) * math.sin(b), math.cos(b)])
            # 指先は太く、手首へ細くなる。底は平ら
            fat = 1 + 0.16 * -way[1]
            verts.append((way[0] * 0.047 * fat, way[1] * 0.064, max(-0.022, way[2] * 0.034 * fat)))
    faces = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m) for i in range(n)]
    with h.at(T(x, y, z), R('Z', -10 * s)):
        h.add('sack', verts, faces)
        for k in (-1, 0, 1):
            h.pipe('thread', [(k * 0.021, -0.069 + 0.004 * abs(k), -0.004), (k * 0.020, -0.066 + 0.004 * abs(k), 0.014), (k * 0.018, -0.046, 0.0315), (k * 0.016, -0.022, 0.0345)], 0.0019, 5)


def dealer():
    """武器商人。口もとを隠す布と、背中の大きな荷。手は、台のふちに載せる"""
    start()
    h = Heap(9)
    skins(h, (0.150, 0.088, 0.190))
    h.skin('scarf', 'hessian_230', 0.22, (0.40, 0.085, 0.055), 1.0, vary=0.0, two=True)
    h.skin('bag', 'hessian_230', 0.30, (0.34, 0.22, 0.13), 1.0, vary=0.06)
    h.skin('strap', None, tint=(0.075, 0.040, 0.022), rough=0.7, vary=0.05)
    h.skin('brass', None, tint=(0.55, 0.36, 0.13), rough=0.38, metal=0.9, vary=0.0)
    dressed(h, LEANS, 0.55, 7, 2600, 3400, 0.46)
    # 巻いた布：頭の下をひと回りし、前で重なって、端が垂れる
    for turn, (low, wide, fat) in enumerate(((1.468, 0.176, 0.040), (1.505, 0.166, 0.034))):
        ring = []
        for k in range(40):
            a = TAU * k / 40
            front = max(0, -math.sin(a))
            ring.append((math.cos(a + turn) * wide, HEAD[1] + 0.012 + math.sin(a + turn) * wide * 1.02, low + 0.016 * math.sin(a * 2 + turn * 2) + 0.010 * front))
        h.pipe('scarf', ring, [fat * (1 + 0.16 * math.sin(k * 0.9 + turn * 2)) for k in range(40)], 12, closed=True, flat=(0.72, 1.0), wobble=0.05)
    h.grid('scarf', lambda u, v: (0.052 + (u - 0.5) * (0.090 + 0.03 * v) + 0.012 * math.sin(v * 5), HEAD[1] - 0.196 - 0.03 * v + 0.010 * math.sin(u * 9 + v * 4), 1.470 - 0.24 * v), 8, 10, uv=lambda u, v: (u * 0.1, v * 0.24))
    # 背中の荷：ふくらんだ袋と、巻いた毛布、ぶら下げた小びん
    n, m = 28, 18
    verts = []
    for j in range(m + 1):
        for i in range(n):
            a, b = TAU * i / n, math.pi * j / m
            c = lambda v, p: math.copysign(abs(v) ** p, v)
            lump = 1 + 0.035 * math.sin(a * 3 + b * 2) + 0.03 * math.sin(a * 5 - b * 4)
            verts.append((c(math.cos(a), 0.6) * c(math.sin(b), 0.55) * 0.290 * lump, 0.315 + c(math.sin(a), 0.6) * c(math.sin(b), 0.55) * 0.155 * lump, 1.255 + c(math.cos(b), 0.7) * 0.300))
    h.add('bag', verts, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m) for i in range(n)])
    h.pipe('scarf', [(x, 0.300 + 0.008 * math.sin(x * 9), 1.625 - 0.02 * math.cos(x * 5)) for x in np.linspace(-0.345, 0.345, 12)], 0.078, 16, wobble=0.05, tone=0.55)
    for s in (-1, 1):
        h.pipe('strap', [(s * 0.170 + 0.082 * math.cos(a) * 0, 0.300 + 0.084 * math.cos(a), 1.624 + 0.084 * math.sin(a)) for a in np.linspace(0, TAU, 16)[:-1]], 0.010, 6, closed=True, flat=(1.9, 0.5))
        h.pipe('strap', [(s * 0.140, 0.180, 1.52), (s * 0.150, 0.060, 1.475), (s * 0.160, -0.100, 1.43), (s * 0.165, -0.185, 1.33), (s * 0.170, -0.170, 1.16)], 0.016, 6, flat=(1.6, 0.4))
    for x, tall in ((0.33, 0.12), (0.37, 0.09), (-0.335, 0.11)):
        with h.at(T(x, 0.25, 1.36)):
            h.lathe('brass' if tall < 0.1 else 'strap', [(0.0, 0.0), (0.030, 0.003), (0.034, 0.02), (0.034, tall * 0.62), (0.014, tall * 0.82), (0.014, tall), (0.0, tall)], 14)
    for s in (-1, 1):
        paw(h, s * 0.215, -0.395, 1.030, s)
    h.send('re-dealer', far=0.30, depth=1.0, angle=80, views=((18, 6), (-35, 14)), samples=64, size=700)


MODELS = {'folk-a': lambda: villager('re-folk-a', 0.0, 1, 0.48), 'folk-b': lambda: villager('re-folk-b', 0.8, 4, 0.54), 'dealer': dealer}
for one in arguments() or MODELS:
    MODELS[one]()
