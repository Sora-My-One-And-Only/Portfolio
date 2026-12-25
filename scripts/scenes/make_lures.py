"""
バイオハザード RE:4 の世界の、押すと何か起きる小物：教会の鐘の綱（rope）と、桟橋の釣りざお（rod）・うき（bob）。
長さは m。綱と、うきは、原点が下の端と水ぎわ。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_lures.py -- [名前 …]
できたら: node scripts/pack-models.mjs rescue rope rod bob
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from heap import Heap  # noqa: E402
from kit import arguments, start  # noqa: E402

TAU = math.tau
RED, CREAM = np.array([0.55, 0.035, 0.025]), np.array([0.86, 0.78, 0.60])


def strands(h, key, low, high, r, turns, gap=0.022, sides=6):
    """3 本をより合わせた綱"""
    n = int((high - low) / gap)
    for k in range(3):
        path = []
        for i in range(n + 1):
            z = low + (high - low) * i / n
            a = TAU * (k / 3 + (z - low) * turns)
            path.append((math.cos(a) * r * 0.58, math.sin(a) * r * 0.58, z))
        h.pipe(key, path, r * 0.60, sides, tone=0.94 + 0.06 * k)


def rope():
    h = Heap(3)
    h.skin('rope', 'hessian_230', 0.10, (0.60, 0.47, 0.30), 1.0, vary=0.06)
    h.skin('wool', 'hessian_230', 0.12, (1.0, 1.0, 1.0), 1.0, vary=0.02, bump=1.6)
    strands(h, 'rope', 0.16, 0.66, 0.021, 7)
    strands(h, 'rope', 1.40, 8.2, 0.021, 7, 0.028)
    # 握る所：紅白のらせんに巻いた毛糸。両端は、綱へすぼまる
    n, m = 18, 60
    verts, tones, seats = [], [], []
    for j in range(m + 1):
        t = j / m
        r = 0.052 * min(1, 1.6 * math.sin(math.pi * (0.03 + 0.94 * t)) ** 0.5) * (1 + 0.05 * math.sin(t * 63))
        for i in range(n + 1):
            a = TAU * i / n
            wool = 1 + 0.10 * h.rng.uniform(-1, 1) * (i % n != 0)
            verts.append((math.cos(a) * r * wool, math.sin(a) * r * wool, 0.60 + 0.86 * t))
            stripe = (i / n + t * 4.5) % 1
            tones.append((RED if stripe < 0.42 else CREAM) * h.rng.uniform(0.86, 1.06))
            seats.append((TAU * i / n * 0.05, 0.86 * t))
    faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]
    h.add('wool', verts, faces, loose=False, tone=np.array(tones), uv=seats)
    # 下の端の結び目と、ほつれた房
    for k in range(3):
        z = 0.185 + 0.024 * k
        h.pipe('rope', [(math.cos(a) * 0.030, math.sin(a) * 0.030, z + 0.010 * math.sin(a * 2 + k)) for a in np.linspace(0, TAU, 17)[:-1]], 0.017, 7, closed=True)
    for k in range(26):
        a, out = h.rng.uniform(0, TAU), h.rng.uniform(0.2, 1)
        h.pipe('rope', [(math.cos(a) * 0.014 * out, math.sin(a) * 0.014 * out, 0.18), (math.cos(a) * 0.030 * out, math.sin(a) * 0.030 * out, 0.10), (math.cos(a) * 0.042 * out, math.sin(a) * 0.042 * out, h.rng.uniform(0.0, 0.045))], [0.0065, 0.0055, 0.002], 5)
    h.send('re-rope', far=0.2, views=((20, 6),))


def rod():
    """竹のさお。根もとが原点で、まっすぐ上へ。傾きと、しなりは、サイトで付ける"""
    h = Heap(4)
    h.skin('cane', 'rough_wood', 0.5, (0.80, 0.56, 0.26), 0.7, vary=0.03, bump=0.6)
    h.skin('cord', 'hessian_230', 0.08, (0.50, 0.40, 0.28), 1.0)
    long_, joints = 2.75, [0.0, 0.16, 0.36, 0.60, 0.88, 1.18, 1.50, 1.82, 2.12, 2.40, 2.62, 2.75]
    path, thick = [], []
    thin = lambda z: 0.0165 * (1 - 0.80 * z / long_)
    for a, b in zip(joints, joints[1:]):
        # 節ごとに、少しふくらむ
        for t, k in ((0.0, 1.22), (0.06, 1.0), (0.5, 0.96), (0.94, 1.0)):
            z = a + (b - a) * t
            path.append((0.006 * math.sin(z * 5), 0.004 * math.sin(z * 7), z))
            thick.append(thin(z) * k)
    path.append((0, 0, long_))
    thick.append(thin(long_))
    h.pipe('cane', path, thick, 9)
    for k in range(9):
        h.pipe('cord', [(math.cos(a) * 0.0175, math.sin(a) * 0.0175, 0.20 + k * 0.0085) for a in np.linspace(0, TAU, 13)[:-1]], 0.0048, 6, closed=True)
    h.send('re-rod', far=0.2, views=((20, 6),))


def bob():
    """うき：上が赤、下が白の玉に、細い軸"""
    h = Heap(6)
    h.skin('red', None, tint=(0.62, 0.030, 0.018), rough=0.24, vary=0)
    h.skin('white', None, tint=(0.80, 0.76, 0.68), rough=0.28, vary=0)
    h.skin('stem', None, tint=(0.10, 0.07, 0.05), rough=0.5, vary=0)
    r = 0.062
    ball = lambda a, b, n: [(r * math.cos(t), r * math.sin(t) + 0.012) for t in np.linspace(a, b, n)]
    h.lathe('white', [(0, -r + 0.012), *ball(-math.pi / 2 + 0.12, 0.03, 9)], 28)
    h.lathe('red', [*ball(0.03, math.pi / 2 - 0.12, 9), (0, r + 0.012)], 28)
    h.lathe('stem', [(r * 1.004, 0.011), (r * 1.012, 0.014), (r * 1.004, 0.017)], 28)
    h.lathe('stem', [(0.0, -0.105), (0.0045, -0.102), (0.0055, 0.10), (0.0, 0.102)], 10)
    h.lathe('red', [(0.0065, 0.078), (0.0085, 0.082), (0.0085, 0.118), (0.0, 0.123)], 12)
    h.send('re-bob', far=0.1, views=((20, 10),))


MAKERS = {one.__name__: one for one in (rope, rod, bob)}

if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        MAKERS[name]()
