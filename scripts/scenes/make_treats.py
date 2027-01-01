"""
ゼルダの世界の、うさぎの小さな持ち物：にんじん・きのこ・りんご・料理の皿・葉っぱのお面。絵は使わず、色も陰りも頂点に焼く。
並べる順は PIECES。陰りが移らないよう、APART（m）ずつ離して置く。サイトの側（src/lib/stage/zelda/gear.ts）が、真ん中へ戻す。
座標は make_hare.py と同じ、サイトの向き（x が右、y が上、前が -z）。
"""
import math

import numpy as np

from heap import TAU, Heap
from kit import arguments, start
from make_hare import lumps, patch, turned

PIECES, APART = ('carrot', 'mushroom', 'apple', 'dish', 'mask'), 1.5


def tint(code):
    """#rrggbb を、光の量（リニア）に"""
    c = np.array([int(code[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def blend(a, b, k):
    return a + (b - a) * np.clip(np.asarray(k, float), 0, 1)[..., None]


def turn(rings, n):
    return np.meshgrid(np.asarray(rings, float), np.linspace(0, TAU, n + 1), indexing='ij')


def leaf(h, key, root, way, side, long, wide, tone, pale, curl=0.25, fold=0.18, steps=7, cols=3, thick=0.004):
    """1 枚の葉。真ん中の筋で、ゆるく折れ、先は反っている"""
    root, way, side = (np.asarray(v, float) for v in (root, way, side))
    way = way / np.linalg.norm(way)
    side = side - way * (side @ way)
    side /= np.linalg.norm(side)
    face = np.cross(side, way)
    t, u = np.meshgrid(np.linspace(0, 1, steps), np.linspace(-1, 1, cols), indexing='ij')
    half = wide / 2 * np.sin(np.clip(t, 0, 1) ** 0.8 * math.pi) ** 0.8
    at = root + t[..., None] * way * long + (u * half)[..., None] * side + (np.abs(u) * half * fold * 2 - curl * long * t ** 2)[..., None] * face
    hue = blend(tone, pale, 0.9 * np.exp(-(u / 0.22) ** 2) + 0.25 * t)
    for s in (1, -1):
        patch(h, key, at + face * thick * s / 2, (0, 0), hue, at.mean(1) - face * s)


def carrot(h):
    rng = np.random.default_rng(5)
    y, a = turn(np.concatenate([np.linspace(-0.62, 0.20, 32), [0.235, 0.262, 0.278, 0.280, 0.268, 0.250]]), 20)
    k = (y + 0.62) / 0.90
    r = np.interp(y, [-0.62, -0.58, -0.48, -0.30, -0.08, 0.12, 0.20, 0.235, 0.262, 0.278, 0.280], [0.004, 0.018, 0.050, 0.092, 0.135, 0.166, 0.168, 0.158, 0.135, 0.100, 0.085])
    r[-1], r[-2] = 0.0, 0.045
    groove = np.zeros_like(r)
    for _ in range(34):
        # 横じわ。ひとまわりせず、途中で消える
        up, mid, wide = rng.uniform(-0.52, 0.20), rng.uniform(0, TAU), rng.uniform(0.35, 1.1)
        off = (a - mid + math.pi) % TAU - math.pi
        groove = np.maximum(groove, np.exp(-((y - up - 0.006 * np.sin(off * 3)) / 0.011) ** 2) * np.exp(-(off / wide) ** 4) * rng.uniform(0.5, 1.0))
    r = r * (1 - 0.075 * groove + 0.025 * np.sin(a * 3 + y * 5) * np.clip(k * 2, 0, 1))
    bend = 0.045 * (1 - k) ** 2
    spots = np.stack([r * np.cos(a) + bend * 1.4 - 0.02 * np.sin(y * 7), y, r * np.sin(a) + bend * 0.5], -1)
    hue = blend(blend(tint('#f07a24'), tint('#f9a24a'), 0.5 + 0.5 * np.sin(a * 2 + y * 9)), tint('#a8480f'), groove * 0.85)
    hue = blend(blend(hue, tint('#d9651a'), 1 - k * 2.2), tint('#6f7a2c'), np.exp(-(r / 0.065) ** 2) * (y > 0.2))
    patch(h, 'carrot', spots, (0, 0), hue, np.stack([spots[:, :-1, 0].mean(1), np.minimum(y[:, 0], 0.2), spots[:, :-1, 2].mean(1)], -1))
    # 葉：茎が 6 本、それぞれに、細かい葉が左右に並ぶ
    for i in range(6):
        b = i / 6 * TAU + 0.4
        out = np.array([math.cos(b), 0, math.sin(b)])
        t = np.linspace(0, 1, 9)
        long = 0.34 + 0.07 * (i % 3)
        stem = np.array([0, 0.255, 0]) + np.outer(t, [0, 1, 0]) * long * (1 - 0.20 * t)[:, None] + np.outer(t ** 1.7, out) * long * (0.30 + 0.16 * (i % 2)) + np.outer(1 - t, out) * 0.022
        h.pipe('carrot', turned(stem), list(0.0125 * (1 - 0.72 * t)), 6, tone=tint('#79a83e'))
        for j in range(3, 9):
            for s in (-1, 1):
                side = np.cross(out, (0, 1, 0)) * s
                way = side * 0.8 + np.array([0, 0.65, 0]) + out * 0.25
                leaf(h, 'carrot', stem[j], way, np.cross(way, out), 0.115 * (1.15 - 0.09 * j), 0.042, tint('#3f7d26'), tint('#8cc152'), 0.18, steps=5)
        leaf(h, 'carrot', stem[-1], stem[-1] - stem[-2], np.cross(out, (0, 1, 0)), 0.09, 0.045, tint('#3f7d26'), tint('#8cc152'), 0.15, steps=5)


def mushroom(h):
    # かさ：上は丸く、縁は内へ巻きこみ、裏には、ひだがある
    k, a = turn(np.concatenate([np.linspace(0, 0.56, 9), [0.60, 0.62, 0.64], np.linspace(0.69, 1, 6)]), 40)
    top = np.clip(k / 0.62, 0, 1)
    r = np.where(k <= 0.62, 0.245 * np.sin(top * 1.62), 0)
    y = np.where(k <= 0.62, 0.02 + 0.205 * np.cos(top * 1.62), 0)
    under = np.clip((k - 0.62) / 0.38, 0, 1)
    gill = 0.5 + 0.5 * np.cos(a * 20)
    r = np.where(k > 0.62, 0.2446 - 0.190 * under ** 1.1, r)
    y = np.where(k > 0.62, 0.010 - 0.022 * np.sin(under * math.pi) ** 0.6 + 0.020 * under - 0.011 * gill * np.sin(np.clip(under * 1.1, 0, 1) * math.pi) ** 0.5, y)
    wave = 1 + 0.022 * np.sin(a * 3 + 1) + 0.012 * np.sin(a * 7)
    hue = blend(blend(tint('#e25a3c'), tint('#b32c26'), 0.30 + 0.7 * top ** 2), tint('#f08a5c'), np.exp(-(top / 0.35) ** 2) * 0.5)
    hue = np.where((k > 0.64)[..., None], blend(tint('#c9a87c'), tint('#f6e6c6'), gill), hue)
    spots = np.stack([r * wave * np.cos(a), y, r * wave * np.sin(a)], -1)
    patch(h, 'mushroom', spots, (0, 0), hue, (0, 0.03, 0))
    # 白いいぼ。大きさはばらばらで、かさの面に沿って、低く盛り上がる
    rng = np.random.default_rng(9)
    for i, (tip, b, size) in enumerate([(0.0, 0, 0.050), (0.52, 0.3, 0.044), (0.50, 1.5, 0.036), (0.58, 2.6, 0.048), (0.50, 3.8, 0.040), (0.56, 5.0, 0.046), (0.86, 0.9, 0.032), (0.84, 2.0, 0.038), (0.88, 3.2, 0.030), (0.85, 4.4, 0.036), (0.86, 5.6, 0.030)]):
        e = tip * 1.62
        up = np.array([math.sin(e) * math.cos(b), math.cos(e), math.sin(e) * math.sin(b)])
        u = np.cross(up, (0.3, 0.1, 1.0))
        u /= np.linalg.norm(u)
        v = np.cross(up, u)
        ring, c = turn(np.linspace(0, 1, 5), 10)
        wide = size * np.sin(ring * 1.75) * (1 + 0.16 * np.sin(c * 3 + i) + 0.08 * np.sin(c * 5 + i * 2))
        at = np.array([0.245 * up[0], 0.02 + 0.205 * up[1], 0.245 * up[2]]) - up * 0.006
        spots = at + up * (0.022 * np.cos(ring * 1.5))[..., None] + u * (wide * np.cos(c))[..., None] + v * (wide * np.sin(c))[..., None]
        patch(h, 'mushroom', spots, (0, 0), blend(tint('#fff8e6'), tint('#e6d2ac'), ring ** 3), at - up * 0.03)
    # 柄：下がふくらみ、上に、うすい膜のつばが垂れる
    y, a = turn(np.concatenate([[-0.262, -0.262, -0.256], np.linspace(-0.245, 0.03, 8)]), 16)
    r = np.interp(y, [-0.262, -0.256, -0.235, -0.19, -0.10, 0.0, 0.03], [0.070, 0.090, 0.108, 0.106, 0.082, 0.070, 0.074]) * (1 + 0.02 * np.sin(a * 9 + y * 20))
    r[0] = 0
    hue = blend(tint('#fbf1da'), tint('#cdb48a'), np.clip((-0.16 - y) / 0.09, 0, 1) * 0.8 + 0.18 * (0.5 + 0.5 * np.sin(a * 9 + y * 20)))
    patch(h, 'mushroom', np.stack([r * np.cos(a), y, r * np.sin(a)], -1), (0, 0), hue, np.stack([0 * y[:, 0], y[:, 0].clip(-0.24), 0 * y[:, 0]], -1))
    k, a = turn(np.linspace(0, 1, 4), 30)
    r = 0.072 + 0.062 * k
    y = -0.030 - 0.052 * k ** 1.5 + 0.008 * np.sin(a * 10) * k
    for s in (1, -1):
        patch(h, 'mushroom', np.stack([r * np.cos(a), y + 0.003 * s, r * np.sin(a)], -1), (0, 0), blend(tint('#fff6e0'), tint('#dcc69c'), 0.5 - 0.5 * np.sin(a * 10)), (0, -0.05 - s, 0))


def apple(h):
    e, a = turn(np.linspace(0, math.pi, 21), 26)
    # 上と下のくぼみと、五つに分かれた底
    up = np.cos(e)
    r = 0.196 * np.sin(e) ** 0.86 * (1 + 0.10 * up) * (1 + 0.030 * np.cos(a * 5) * np.clip(-up, 0, 1))
    y = 0.178 * up - 0.085 * np.exp(-(r / 0.060) ** 2) * (up > 0) + 0.050 * np.exp(-(r / 0.050) ** 2) * (up < 0) + 0.006 * np.cos(a * 5) * np.clip(-up, 0, 1) ** 3
    streak = 0.5 + 0.5 * np.sin(a * 5 + 1) * np.sin(a * 3 + up * 1.5)
    hue = blend(tint('#b02a28'), tint('#d65a42'), streak * 0.8)
    hue = blend(hue, tint('#e8b04a'), np.clip(np.cos(a - 2.0), 0, 1) ** 2 * (0.45 + 0.4 * streak) * np.exp(-((up + 0.05) / 0.5) ** 2) * 0.7)
    hue = blend(blend(hue, tint('#d9b93f'), np.exp(-(r / 0.072) ** 2) * (up > 0)), tint('#5b3a20'), np.exp(-(r / 0.022) ** 2))
    patch(h, 'apple', np.stack([r * np.cos(a), y, r * np.sin(a)], -1), (0, 0), hue, (0, 0, 0))
    t = np.linspace(0, 1, 7)
    h.pipe('apple', turned(np.stack([0.045 * t ** 2, 0.085 + 0.165 * t, 0.012 * np.sin(t * 3)], -1)), list(0.0085 + 0.006 * t ** 4), 8, tone=tint('#6b4a2a'))
    leaf(h, 'apple', (0.012, 0.155, 0.004), (1.0, 0.55, 0.25), (-0.2, 0.1, 1.0), 0.175, 0.085, tint('#3f8a2c'), tint('#a5d46a'), 0.20, 0.20, 9, 5)


def dish(h):
    """木の椀のような、厚い陶器の皿。縁に、青い線が 1 本"""
    line = np.array([(0, 0.0), (0.16, 0.0), (0.19, -0.008), (0.215, -0.008), (0.225, 0.004), (0.30, 0.026), (0.362, 0.052), (0.377, 0.064), (0.378, 0.072), (0.370, 0.077), (0.355, 0.074), (0.325, 0.062), (0.285, 0.046), (0.262, 0.030), (0.235, 0.022), (0.12, 0.020), (0, 0.020)])
    k, a = turn(np.arange(len(line)), 32)
    i = k.astype(int)
    r, y = line[i, 0] * (1 + 0.006 * np.sin(a * 4 + 1)), line[i, 1]
    hue = blend(tint('#f4ead4'), tint('#d9c7a2'), 0.35 + 0.35 * np.sin(a * 3 + r * 20))
    hue = np.where(((i == 11) | (i == 12))[..., None], tint('#3f7f93'), hue)
    hue = np.where((i == 9)[..., None] | (i == 8)[..., None], tint('#b98f5c'), hue)
    patch(h, 'dish', np.stack([r * np.cos(a), y, r * np.sin(a)], -1), (0, 0), hue, np.stack([line[:, 0] * 0, np.full(len(line), 0.010), line[:, 0] * 0], -1))


def mask(h):
    """大きな葉のお面。筋が盛り上がり、縁は反って、虫くいがある。目は、うさぎと同じ、糸の十字"""
    # 升目の横の列を、斜めの葉脈に沿わせる（沿わせないと、葉脈がぎざぎざになる）
    rows = np.append(np.ravel([k + np.array([0, 0.35, 0.5, 0.65]) for k in range(-2, 7)]), 7.0)
    rows, u = np.meshgrid(rows, np.linspace(-1, 1, 19), indexing='ij')
    v = np.clip((rows + np.abs(u) * 1.5) / 6.4, 0, 1)
    half = np.interp(v, [0, 0.03, 0.12, 0.24, 0.34, 0.46, 0.60, 0.72, 0.82, 0.92, 1], [0.012, 0.075, 0.185, 0.250, 0.236, 0.268, 0.232, 0.176, 0.112, 0.046, 0.003])
    half = half * (1 + 0.028 * np.sin(v * 46) * np.abs(u) ** 6)
    x, y = u * half, -0.27 + 0.64 * v + 0.050 * np.abs(u) ** 2 * (1 - v)
    vein = np.maximum(np.exp(-(x / 0.0085) ** 2), np.exp(-((rows % 1 - 0.5) / 0.085) ** 2) * np.clip(1.1 - np.abs(u), 0, 1) ** 0.5)
    puff = 0.014 * np.sin(rows * math.pi) ** 2 * (1 - np.abs(u) ** 4)
    z = -0.020 - 0.055 * (1 - u ** 2) * np.sin(np.clip(v * 1.05, 0, 1) * math.pi) ** 0.6 - 0.006 * vein - puff + 0.030 * np.abs(u) ** 6 * np.sin(v * 21 + np.sign(u)) + 0.07 * np.clip(v - 0.8, 0, 1)
    at = np.stack([x, y, z], -1)
    hue = blend(blend(tint('#5d9a2f'), tint('#8fc24a'), 0.5 + 0.5 * np.sin(v * 9 + u * 3)), tint('#cfe58c'), vein * 0.8)
    hue = blend(hue, tint('#b98b3a'), np.clip(np.abs(u) ** 8 * (0.4 + 0.6 * np.sin(v * 15) ** 2) + np.clip(v - 0.86, 0, 1) * 4, 0, 0.85))
    patch(h, 'mask', at, (0, 0), hue, at.mean(1) + (0, 0, 1))
    patch(h, 'mask', at + (0, 0, 0.012), (0, 0), hue * 0.72, at.mean(1) - (0, 0, 1))
    # 柄
    t = np.linspace(0, 1, 6)
    h.pipe('mask', turned(np.stack([0.02 * t ** 2, -0.262 - 0.085 * t, -0.022 - 0.02 * t], -1)), list(0.011 - 0.003 * t), 7, tone=tint('#a9c763'))

    def on(px, py):
        """お面の面の上の、いちばん近い点"""
        return z.flat[np.argmin((x - px) ** 2 + (y - py) ** 2)]
    for s in (-1, 1):
        for k in (-1, 1):
            t = np.linspace(-1, 1, 7)
            path = np.stack([s * 0.105 + 0.047 * t, 0.045 + 0.047 * t * k, 0 * t], -1)
            path[:, 2] = [on(*p[:2]) - 0.013 + 0.014 * abs(q) ** 3 - (0.006 if k > 0 else 0) for p, q in zip(path, t)]
            h.pipe('mask', turned(path), 0.0115, 7, tone=tint('#2b3016'))
    # 口は、くり抜いた丸
    ring, c = turn([0, 0.6, 1, 1.15], 16)
    wide = 0.036 * np.minimum(ring, 1.0) * (1 + 0.05 * np.sin(c * 3))
    spots = np.stack([wide * np.cos(c), -0.115 + wide * 1.1 * np.sin(c), on(0, -0.115) - 0.006 + 0.012 * np.clip(ring - 1, 0, 1) * 6], -1)
    patch(h, 'mask', spots, (0, 0), tint('#20260f'), (0, -0.115, 0.3))


def treats():
    from heap import T
    h = Heap(11)
    for i, name in enumerate(PIECES):
        h.skin(name, None, rough=1.0 - 0.1 * i)
        with h.at(T(i * APART, 0, 0)):
            globals()[name](h)
    h.send('zelda-treats', far=0.5, depth=0.35, angle=50, samples=64, size=900)


if __name__ == '__main__':
    start()
    for name in arguments() or ['treats']:
        globals()[name]()
