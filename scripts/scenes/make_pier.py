"""
バイオハザード RE:4 の世界の、最後の海辺を、はじめから自分で作る：古い木の桟橋（杭・横木・板・綱・消し忘れの明かり）と、波に洗われた岩。
水面が z = 0。桟橋は、サイトで置く場所のまま（カメラは手前の (0.4, -5, 1.25) から、奥の +y を見る）。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_pier.py -- [名前 …]
できたら: node scripts/pack-models.mjs rescue pier crag shoal
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, start  # noqa: E402
from heap import Heap, R, T, TAU  # noqa: E402
from rocks import coarse, rock  # noqa: E402

DECK, WIDE, MID = 0.66, 1.02, -2.9  # 板の高さ・幅の半分・桟橋の真ん中の x


def skins(h):
    h.skin('plank', 'weathered_planks', 1.5, (0.62, 0.55, 0.49), 1.0, bump=1.4, vary=0.24)
    h.skin('post', 'rough_wood', 0.85, (0.44, 0.37, 0.315), 1.0, bump=1.5, vary=0.16)
    h.skin('rope', 'hessian_230', 0.16, (0.62, 0.52, 0.38), 1.0, vary=0.08)
    h.skin('iron', 'rust_coarse_01', 0.6, (0.42, 0.34, 0.30), 1.0, 0.35, vary=0.1)
    h.skin('flame', None, tint=(1.0, 0.62, 0.28), rough=0.4, vary=0, glow=((1.0, 0.46, 0.13), 5.0))
    h.skin('glass', None, tint=(0.75, 0.70, 0.60), rough=0.08, vary=0, clear=0.22)
    return h


def wet(z, dry=0.55):
    """水ぎわほど濡れて黒く、少し緑がかる"""
    k = float(np.clip((z - 0.02) / dry, 0, 1))
    return np.array([0.34, 0.38, 0.33]) * (1 - k) + np.ones(3) * k


def post(h, x, y, top, r=0.125):
    """丸い杭。上は切り口のまま、水ぎわは細って黒い"""
    zs = [-2.3, -0.5, -0.05, 0.12, 0.35, DECK - 0.1, top - 0.05, top]
    lean = h.rng.normal(0, 0.018, 2)
    sides, n = 12, len(zs)
    own = 1 + 0.06 * h.rng.uniform(-1, 1, sides)
    verts, tones, seats = [], [], []
    for z in zs:
        k = r * (0.90 if -0.1 < z < 0.2 else 1.0) * (0.90 if z == top else 1)
        for i in range(sides + 1):
            a = TAU * i / sides
            verts.append((x + lean[0] * z + math.cos(a) * k * own[i % sides], y + lean[1] * z + math.sin(a) * k * own[i % sides], z))
            tones.append(wet(z) * h.tone('post')[0])
            seats.append((i / sides * TAU * r, z))
    faces = [(j * (sides + 1) + i, j * (sides + 1) + i + 1, (j + 1) * (sides + 1) + i + 1, (j + 1) * (sides + 1) + i) for j in range(n - 1) for i in range(sides)]
    h.add('post', verts, faces, None, True, np.array(tones), seats)
    ring = verts[-(sides + 1):-1]
    h.add('post', ring, [tuple(range(sides))], None, True, 0.82)
    return x + lean[0] * top, y + lean[1] * top


def slack(a, b, drop, n=12):
    """たるんだ綱"""
    return [tuple(np.array(a) + (np.array(b) - np.array(a)) * t - np.array([0, 0, drop * 4 * t * (1 - t)])) for t in np.linspace(0, 1, n + 1)]


def lantern(h):
    """手さげの明かり。つるした輪が原点"""
    h.pipe('iron', [(0, 0, 0), (0.05, 0, -0.05), (0.075, 0, -0.14), (0.07, 0, -0.20)], 0.004, 5)
    h.pipe('iron', [(0, 0, 0), (-0.05, 0, -0.05), (-0.075, 0, -0.14), (-0.07, 0, -0.20)], 0.004, 5)
    h.lathe('iron', [(0.075, -0.40), (0.082, -0.395), (0.082, -0.35), (0.055, -0.335), (0.045, -0.33), (0.045, -0.32), (0, -0.32)], 18)
    h.lathe('glass', [(0.045, -0.325), (0.062, -0.28), (0.060, -0.24), (0.042, -0.19)], 18)
    h.lathe('flame', [(0.004, -0.315), (0.016, -0.29), (0.012, -0.262), (0, -0.232)], 10)
    h.lathe('iron', [(0.050, -0.195), (0.052, -0.18), (0.028, -0.16), (0.032, -0.13), (0.018, -0.115), (0, -0.112)], 18)


def pier():
    h = skins(Heap(12))
    rng, step = h.rng, 2.55
    rows = [-7.4 + step * i for i in range(8)]
    tops = {}
    for i, y in enumerate(rows):
        for s in (-1, 1):
            tall = DECK + (0.98 if (i + (s > 0)) % 2 == 0 else 0.10) + rng.uniform(-0.05, 0.10)
            if i == len(rows) - 1:
                tall = DECK + 1.15
            tops[i, s] = (*post(h, MID + s * WIDE, y, tall), tall)
        # 杭に渡した横木と、筋かい
        h.beam('post', (MID - WIDE - 0.28, y - 0.13, DECK - 0.26), (MID + WIDE + 0.28, y - 0.13, DECK - 0.25), 0.12, 0.19, round_=0.015, tone=0.8, crook=0.012)
        if i % 2 == 0:
            h.beam('post', (MID - WIDE, y + 0.13, -0.30), (MID + WIDE, y + 0.13, DECK - 0.35), 0.09, 0.06, up=(0, 1, 0), tone=0.6, over=0.12)
        if i < len(rows) - 1:
            for s in (-1, 1):
                h.beam('post', (MID + s * (WIDE + 0.13), y, -0.12 if i % 2 else DECK - 0.42), (MID + s * (WIDE + 0.13), y + step, DECK - 0.42 if i % 2 else -0.12), 0.05, 0.11, tone=0.62, over=0.08)
    for s in (-0.72, 0, 0.72):
        for i in range(len(rows) - 1):
            h.beam('post', (MID + s, rows[i], DECK - 0.11), (MID + s, rows[i + 1], DECK - 0.11 + rng.uniform(-0.01, 0.01)), 0.13, 0.14, tone=0.75, over=0.1, crook=0.008)
    # 板：1 枚ずつ、長さもすき間も少し違う。ところどころ抜け、折れている
    y = rows[0] - 0.25
    while y < rows[-1] + 0.35:
        w = rng.uniform(0.15, 0.215)
        l, r = MID - WIDE - rng.uniform(0.04, 0.16), MID + WIDE + rng.uniform(0.04, 0.16)
        chance = rng.random()
        if chance > 0.055:
            if chance > 0.94:
                r = MID + rng.uniform(-0.2, 0.5)
            with h.at(T((l + r) / 2, y + w / 2, DECK - 0.018), R('Z', rng.normal(0, 0.8)), R('Y', rng.normal(0, 0.35)), R('X', rng.normal(0, 1.2))):
                h.box('plank', (-(r - l) / 2, -w / 2 + 0.007, -0.022), ((r - l) / 2, w / 2 - 0.007, 0.022), 0.008, 0, crook=0.006)
                for x in (-0.72, 0, 0.72):
                    if abs(x) < (r - l) / 2:
                        h.box('iron', (x - 0.008, -0.030, 0.018), (x + 0.008, -0.014, 0.026), 0.002)
        y += w
    # 高い杭どうしを結ぶ綱と、杭に巻いた綱
    for s in (-1, 1):
        tall = [tops[i, s] for i in range(len(rows)) if tops[i, s][2] > DECK + 0.6]
        for (x0, y0, z0), (x1, y1, z1) in zip(tall, tall[1:]):
            if s < 0 or y0 > 2:
                h.pipe('rope', slack((x0, y0, z0 - 0.16), (x1, y1, z1 - 0.16), 0.42 + rng.uniform(-0.08, 0.1), 16), 0.017, 7, caps=False)
        for x0, y0, z0 in tall:
            for k in range(3):
                h.pipe('rope', [(x0 + math.cos(a) * 0.135, y0 + math.sin(a) * 0.135, z0 - 0.13 - k * 0.032 + 0.006 * math.sin(a)) for a in np.linspace(0, TAU, 15)[:-1]], 0.017, 6, closed=True)
    # 板の上の、輪に巻いた綱
    with h.at(T(MID + 0.52, 2.1, DECK + 0.02)):
        path = [(math.cos(a) * (0.30 - 0.012 * a / TAU * 2), math.sin(a) * (0.30 - 0.012 * a / TAU * 2), 0.02 + 0.026 * a / TAU) for a in np.linspace(0, TAU * 5, 90)]
        h.pipe('rope', path, 0.019, 6)
    # いちばん先の杭の、明かり
    x, y, z = tops[len(rows) - 1, 1]
    h.pipe('iron', [(x, y, z - 0.20), (x + 0.12, y, z - 0.10), (x + 0.24, y, z - 0.09), (x + 0.28, y, z - 0.13)], 0.011, 6)
    with h.at(T(x + 0.28, y, z - 0.135)):
        lantern(h)
    print('LANTERN', [round(float(v), 2) for v in (x + 0.28, z - 0.135 - 0.28, -y)])
    h.send('re-pier', far=0.9, views=((-20, 8), (30, 25)))


def heapful(name, seed, stones, tint):
    """いくつもの岩を寄せた、ひとかたまり。stones は（場所, 半径 x・y・z, 種, 回す角度）"""
    h = Heap(seed)
    h.skin('rock', 'rock_face_03', 2.6, tint, 1.0, bump=1.7, vary=0.10)
    for (x, y, z), size, own, turn in stones:
        made = rock('one', None, size, own, 6, 14, 0.045, 0.06, 0.012)
        low = coarse(made, 3400 if max(size) > 1.6 else 1300)
        mesh = low.data
        at = np.empty(len(mesh.vertices) * 3)
        mesh.vertices.foreach_get('co', at)
        at = at.reshape(-1, 3)
        c, s = math.cos(turn), math.sin(turn)
        at = at @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]) + (x, y, z)
        faces = [tuple(p.vertices) for p in mesh.polygons]
        base = h.tone('rock')
        # 潮の届く高さは、場所ごとに揺れる
        line = 0.42 + 0.10 * np.sin(at[:, 0] * 2.1 + own) + 0.08 * np.sin(at[:, 1] * 3.3)
        k = np.clip((at[:, 2] - line) / 0.35, 0, 1)[:, None]
        tones = (np.array([0.30, 0.33, 0.28]) * (1 - k) + k) * base
        keep = [f for f in faces if max(at[i, 2] for i in f) > -0.7]
        h.add('rock', at, keep, None, True, tones)
        for one in (made, low):
            bpy.data.objects.remove(one)
    h.send(name, far=1.6, angle=38, views=((10, 6), (120, 12)))


def crag():
    """沖の、高い岩"""
    heapful('re-crag', 3, [
        ((0, 0, 0.5), (3.6, 2.6, 2.5), 3, 0.2), ((3.1, 0.7, 0.2), (2.4, 2.0, 1.6), 8, 1.1), ((-3.0, 0.5, 0.1), (2.2, 1.9, 1.25), 12, 2.0),
        ((1.2, -1.9, 0.0), (1.7, 1.2, 0.95), 15, 0.4), ((5.2, 0.2, -0.1), (1.3, 1.1, 0.7), 21, 2.6), ((-4.9, -0.3, -0.1), (1.0, 0.9, 0.55), 5, 0.9),
        ((-1.9, -2.2, -0.05), (0.8, 0.7, 0.5), 9, 1.7), ((3.7, -1.8, -0.1), (0.7, 0.6, 0.42), 17, 0.3), ((-6.2, 0.6, -0.1), (0.55, 0.5, 0.32), 2, 2.2)], (0.86, 0.76, 0.66))


def shoal():
    """手前の、低い岩"""
    heapful('re-shoal', 6, [
        ((0, 0, 0.0), (1.25, 0.95, 0.62), 4, 0.5), ((1.5, 0.4, -0.05), (0.8, 0.7, 0.42), 11, 1.4), ((-1.3, 0.5, -0.05), (0.7, 0.55, 0.34), 19, 2.4),
        ((0.8, -0.95, -0.05), (0.42, 0.38, 0.26), 7, 0.1), ((-0.6, -1.0, -0.05), (0.32, 0.30, 0.20), 14, 1.0), ((2.6, 0.1, -0.05), (0.34, 0.30, 0.20), 23, 0.7)], (0.80, 0.71, 0.62))


MAKERS = {one.__name__: one for one in (pier, crag, shoal)}

if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        MAKERS[name]()
