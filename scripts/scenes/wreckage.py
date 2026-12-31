"""
こわれた高い建物の部品（highrise.py が使う）：割れた床・梁・折れた柱・鉄筋・部屋の奥・垂れたつた。
どの部品も、同じ 1 つの「こわれ方」（Harm）に合わせて欠けるので、床も柱も外の板も、同じ所で割れて見える
"""
import math
from contextlib import contextmanager

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

from heap import R, S, T, TAU
from paintwork import noise

STEP = 3.4                                      # 1 階分の高さ
BAY = 2.2                                       # 柱と柱の間
FRONT, RIGHT, BACK, LEFT = 0, 90, 180, 270      # 面の向き


class Harm:
    """
    こわれた所を決める式。blobs は（真ん中, 3 方向の半径）の列、over(x, y) は、そこから上がなくなっている高さ。
    値は、割れ口からの長さ（m）で、正なら、なくなっている所
    """

    def __init__(self, seed, blobs, over=None, rough=0.85):
        self.seed, self.over, self.rough = seed, over, rough
        self.blobs = [(np.array(at, float), np.array(size, float)) for at, size in blobs]

    def __call__(self, points):
        p = np.atleast_2d(np.asarray(points, float))
        much = np.max([(1 - np.linalg.norm((p - at) / size, axis=1)) * size.min() for at, size in self.blobs], 0)
        if self.over:
            much = np.maximum(much, p[:, 2] - self.over(p[:, 0], p[:, 1]))
        return much + self.rough * noise(p, 0.30, 3, self.seed)

    def ring(self, rng, wide, deep, z, heart=(0.0, 0.0), turns=84):
        """高さ z の床の輪郭：heart から四方へ、こわれた所に当たるまで伸ばす。返すのは、点の列と、割れ口かどうかの列"""
        half, heart = np.array([wide, deep]) / 2, np.array(heart, float)
        corners = [math.atan2(b * half[1] - heart[1], a * half[0] - heart[0]) % TAU for a in (-1, 1) for b in (-1, 1)]
        angles = np.array(sorted([TAU * (k + 0.37) / turns for k in range(turns)] + corners))
        ways = np.stack([np.cos(angles), np.sin(angles)], 1)
        far = np.min((half * np.sign(ways) - heart) / np.where(np.abs(ways) < 1e-9, 1e-9, ways), 1)
        steps = np.linspace(0, 1, 70)
        at = heart + ways[:, None] * (far[:, None] * steps)[..., None]
        lost = self(np.dstack([at, np.full(at.shape[:2], z)]).reshape(-1, 3)).reshape(len(angles), -1) > 0
        torn = lost.any(1)
        reach = np.where(torn, np.maximum(0.06, steps[lost.argmax(1)] - rng.uniform(0, 0.045, len(angles))), 1.0)
        keep = torn | np.roll(torn, 1) | np.roll(torn, -1) | np.isin(angles, corners)
        return (heart + ways * (far * reach)[:, None])[keep], torn[keep]


def shade(obj, sun):
    """
    日の当たらない面の向きを、日からそらす。遠くの物には影が落ちないので、そのままだと、建物のうしろから差す日が、手前の細い面まで光らせて、白い線がちらつく。
    sun は、日のある向き
    """
    made, sun = obj.data, Vector(sun).normalized()
    tree = BVHTree.FromPolygons([v.co for v in made.vertices], [tuple(f.vertices) for f in made.polygons])
    ways = np.empty(len(made.loops) * 3, np.float32)
    made.corner_normals.foreach_get('vector', ways)
    ways = ways.reshape(-1, 3)
    for face in made.polygons:
        if face.normal.dot(sun) > 0 and tree.ray_cast(face.center + face.normal * 0.02 + sun * 0.02, sun)[0]:
            loops = list(face.loop_indices)
            turned = ways[loops] - np.outer(ways[loops] @ np.array(sun) + 0.15, sun)
            ways[loops] = turned / np.linalg.norm(turned, axis=1)[:, None]
    made.normals_split_custom_set(ways.tolist())


@contextmanager
def plumb(h, at):
    """傾いた建物の中の点 at を原点にして、まっすぐな向きで置く。つたも電線も、建物が傾いていても、まっすぐ下へ垂れるので、傾きが目で分かる"""
    before = h.spot
    h.spot = T(*(before @ Vector(at))) @ S(before.to_scale().x)
    yield h
    h.spot = before


def paint(h, key, verts, faces, tone=None):
    """1 色の面。絵を貼らないので、絵の場所は 0 にそろえておく（ファイルが小さくなる）"""
    h.add(key, verts, faces, None, False, tone, np.zeros((len(verts), 2)))


def worn(p):
    """雨と日で、場所ごとに違ってきた壁の明るさ"""
    return 0.94 + 0.24 * float(noise(np.array([p], float), (0.16, 0.16, 0.07), 2, 5.0)[0])


def plate(h, key, ring, z, thick=0.36, both=False, tone=None):
    """水平の床。上の面が z。陰りは頂点に焼くので、真ん中にも点を置く。通りからは見上げるだけなので、both でなければ、上の面は作らない"""
    n, (lo, hi) = len(ring), (np.min(ring, 0), np.max(ring, 0))
    inner = [(x, y) for x in np.arange(lo[0] + BAY / 2, hi[0], BAY) for y in np.arange(lo[1] + BAY / 2, hi[1], BAY)]
    at, _, tris, *_ = delaunay_2d_cdt([Vector(p) for p in [*ring, *inner]], [(i, (i + 1) % n) for i in range(n)], [], 1, 1e-4)
    at = np.array([tuple(p) for p in at])
    turned = lambda t: t if np.cross(at[t[1]] - at[t[0]], at[t[2]] - at[t[0]]) > 0 else t[::-1]
    tris = [turned(tuple(t)) for t in tris]
    flat = lambda height: np.hstack([at, np.full((len(at), 1), height)])
    h.add(key, flat(z - thick), [t[::-1] for t in tris], None, False, tone)
    if both:
        h.add(key, flat(z), tris, None, False, tone)
    ring = np.asarray(ring)
    rim = np.vstack([np.hstack([ring, np.full((n, 1), z - thick)]), np.hstack([ring, np.full((n, 1), z)])])
    h.add(key, rim, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], None, False, tone)


def beams(h, key, ring, z, thick=0.36):
    """割れて見える床の裏の、梁。升目に走る"""
    ring = np.asarray(ring)
    after = np.roll(ring, -1, 0)
    for axis in (0, 1):
        for at in np.arange(math.ceil(ring[:, 1 - axis].min() / BAY) * BAY, ring[:, 1 - axis].max(), BAY):
            a, b = ring[:, 1 - axis] - at, after[:, 1 - axis] - at
            hit = np.flatnonzero((a > 0) != (b > 0))
            cuts = np.sort(ring[hit, axis] + (after[hit, axis] - ring[hit, axis]) * a[hit] / (a[hit] - b[hit]))
            for lo, hi in zip(cuts[::2], cuts[1::2]):
                if hi - lo > 1.2:
                    ends = np.array([[lo + 0.2, at - 0.16], [hi - 0.2, at + 0.16]])[:, ::1 if axis == 0 else -1]
                    h.box(key, (*ends[0], z - thick - (0.46, 0.34)[axis]), (*ends[1], z - thick), 0, tone=0.9)


def bristles(h, ring, torn, z, share=0.42, long_=(0.5, 1.7)):
    """割れ口から出た鉄筋。先へ行くほど、重さで垂れる"""
    heart = np.mean(ring, 0)
    for p, cut in zip(ring, torn):
        if cut and h.rng.random() < share:
            way = (p - heart) / max(0.1, np.linalg.norm(p - heart)) + h.rng.normal(0, 0.25, 2)
            reach, drop = h.rng.uniform(*long_), h.rng.uniform(0.1, 0.9)
            line = [(*(p + way * reach * t), z - 0.18 - drop * reach * t ** 2) for t in (-0.1, 0.5, 1)]
            h.pipe('iron', line, 0.036, 3, caps=False)


def posts(h, key, harm, wide, deep, z, thick=0.52, close=4.2):
    """1 階分の柱。外の板が落ちて見える所にだけ立てる。こわれた所では途中で折れて、鉄筋が立っている"""
    across, along = round(wide / BAY), round(deep / BAY)
    spots = [(-wide / 2 + 0.5 + (wide - 1) * i / across, -deep / 2 + 0.5 + (deep - 1) * j / along)
             for i in range(across + 1) for j in range(along + 1) if (i in (0, across) or j in (0, along)) and (i + j) % 2 == 0]
    feet, bodies = harm([(x, y, z) for x, y in spots]), harm([(x, y, z + STEP * 0.55) for x, y in spots])
    r = thick / 2
    for (x, y), foot, body in zip(spots, feet, bodies):
        if body < -close or foot > 0:
            continue
        tall = STEP if body < 0 else h.rng.uniform(0.5, STEP * 0.8)
        h.box(key, (x - r, y - r, z), (x + r, y + r, z + tall), 0, crook=0.0 if body < 0 else 0.10)
        if body >= 0:
            for a, b in ((-1, -1), (1, -1), (1, 1)):
                lean = h.rng.normal(0, 0.35, 2)
                h.pipe('iron', [(x + a * r * 0.6, y + b * r * 0.6, z + tall - 0.1), (x + a * r * 0.6 + lean[0] * 0.4, y + b * r * 0.6 + lean[1] * 0.4, z + tall + 0.7),
                                (x + a * r * 0.6 + lean[0] * 1.6, y + b * r * 0.6 + lean[1] * 1.6, z + tall + h.rng.uniform(1.0, 1.7))], 0.036, 3, caps=False)


def inside(h, harm, wide, deep, z, room=3.6):
    """窓の奥：部屋 1 つ分だけ奥行きを見せて、その先は暗くする。ところどころに、間仕切りの壁が残る"""
    for turn, w, d in ((FRONT, wide, deep), (LEFT, deep, wide)):
        n, spin = round(w / BAY), np.array(R('Z', turn))[:3, :3]
        mid = harm([spin @ (-w / 2 + (k + 0.5) * w / n, -d / 2 + room, z + STEP / 2) for k in range(n)])
        with h.at(R('Z', turn), T(-w / 2, -d / 2, z)):
            for k in range(n):
                a, b = w * k / n, w * (k + 1) / n
                if mid[k] < -0.4:
                    paint(h, 'dark', [(a, room, 0), (b, room, 0), (b, room, STEP), (a, room, STEP)], [(0, 1, 2, 3)])
                    if k and h.rng.random() < 0.3:
                        h.box('plaster', (a - 0.07, 0.75, 0), (a + 0.07, room, STEP - 0.36), 0, tone=h.rng.uniform(0.6, 1.0))
    # 見えない右の壁は、空が抜けて見えないように、ふさいでおく
    with h.at(R('Z', RIGHT), T(-deep / 2, -wide / 2 + 0.6, z)):
        n = round(deep / BAY)
        for k, v in enumerate(harm([(wide / 2, (k + 0.5) * deep / n - deep / 2, z + STEP / 2) for k in range(n)])):
            if v < 0:
                paint(h, 'dark', [(deep * k / n, 0, 0), (deep * (k + 1) / n, 0, 0), (deep * (k + 1) / n, 0, STEP), (deep * k / n, 0, STEP)], [(0, 1, 2, 3)])


def leaves(h, centres, sizes, out=(0, -1, 0.25)):
    """向きのばらばらな葉。1 枚が 1 つの四角"""
    n = len(centres)
    way = np.array(out) + h.rng.normal(0, 0.55, (n, 3))
    way /= np.linalg.norm(way, axis=1)[:, None]
    side = np.cross(way, h.rng.normal(0, 1, (n, 3)))
    side /= np.linalg.norm(side, axis=1)[:, None]
    up = np.cross(way, side)
    size = np.asarray(sizes)[:, None]
    verts = np.stack([centres - up * size, centres + side * size * 0.62, centres + up * size, centres - side * size * 0.62], 1).reshape(-1, 3)
    tones = np.repeat(h.tone('leaf') * h.rng.uniform(0.6, 1.35, (n, 1)) * np.array([[1, 1, 1]]), 4, 0)
    paint(h, 'leaf', verts, [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(n)], tones)


def vine(h, at, long_, out=(0, -1, 0.25)):
    """床のふちから垂れたつた。先へ行くほど、葉は小さく、まばらになる"""
    n = max(4, int(long_ * 2.1))
    t = np.sort(h.rng.random(n) ** 1.25)
    bend = h.rng.normal(0, 0.06, 2) * long_
    line = np.stack([bend[0] * t ** 2 + 0.12 * np.sin(t * 9), bend[1] * t ** 2 - 0.1, -long_ * t + 0.15], 1)
    with plumb(h, at):
        leaves(h, line + h.rng.normal(0, 0.13, (n, 3)), h.rng.uniform(0.25, 0.50, n) * (1.15 - 0.55 * t), out)


def drape(h, edges, count, long_, out):
    """つたの幕。割れ口のところどころに、何本もまとまって垂れる。真ん中ほど長い"""
    for k in h.rng.permutation(len(edges))[:count]:
        near = [e for e in edges if math.dist(e, edges[k]) < 2.6]
        for e in near:
            for _ in range(2):
                vine(h, np.array(e) + (*h.rng.normal(0, 0.25, 2), 0), h.rng.uniform(0.35, 1) * h.rng.uniform(*long_) * (1.1 - math.dist(e, edges[k]) / 3.4), out)


def bush(h, at, size, count):
    """床のふちや屋根に根づいた茂み"""
    a, r = h.rng.uniform(0, TAU, count), np.sqrt(h.rng.random(count)) * size
    high = h.rng.random(count) * size * 0.9 * (1 - (r / size) ** 2 * 0.6)
    with plumb(h, at):
        leaves(h, np.stack([np.cos(a) * r, np.sin(a) * r, high], 1), h.rng.uniform(0.24, 0.46, count), (0, -0.7, 0.8))


def flap(h, key, at, turn, size, tilt):
    """割れて、つながったままぶら下がった床。at は、つながっている辺の真ん中（表のほうへ垂れる）"""
    w, d = size
    top = h.rng.uniform(-0.35, 0.35, 7)
    ring = [(-w / 2, 0), *[(-w / 2 + w * i / 6 + h.rng.normal(0, 0.12), -d * (0.8 + top[i])) for i in range(7)], (w / 2, 0)]
    with h.at(T(*at), R('Z', turn), R('X', tilt)):
        plate(h, key, np.array(ring), 0, 0.30, True)
        bristles(h, np.array(ring), [False] + [True] * 7 + [False], 0, 0.8, (0.4, 1.2))


def storeys(h, key, harm, wide, deep, floors, heart):
    """床・柱・部屋の奥。返すのは、床の割れ口のうち、表と左を向いた所（つたを垂らす）"""
    edges = []
    for floor in floors:
        z = floor * STEP
        ring, torn = harm.ring(h.rng, wide, deep, z, heart)
        plate(h, key, ring, z)
        # 下の階の外の板が落ちて、裏が見える床にだけ、梁を付ける
        rim = [(x, -deep / 2, z - STEP / 2) for x in np.linspace(-wide / 2, wide / 2, 9)] + [(-wide / 2, y, z - STEP / 2) for y in np.linspace(-deep / 2, deep / 2, 9)]
        if (harm(rim) > 0).sum() > 2:
            beams(h, key, ring, z)
        bristles(h, ring, torn, z)
        posts(h, key, harm, wide, deep, z)
        inside(h, harm, wide, deep, z)
        edges += [(*p, z) for p, cut in zip(ring, torn) if cut and (p[1] < heart[1] - 2 or p[0] < heart[0] - 3)]
    return edges
