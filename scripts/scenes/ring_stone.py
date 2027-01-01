"""
ELDEN RING の世界の、積み石・石畳・がれき。箱を並べただけに見えないように、1 つずつ、角を欠き、面をうねらせる。
長さは m。
"""
import functools
import math

import numpy as np

from goldtree import quick_mesh
from hextech import SOLID
from ring_kit import lintel, rng, voussoirs
from ring_skin import adder, mix, picture, ramp, sums
from ring_wild import Lumps


# ---- 石の肌 ----
def weathered(mat, size=1.0, deep=0.02, mossy=0.0):
    """
    石の肌：風化したくぼみ・はがれた割れ口・雨の筋・地衣を、描いた材質（ring_skin.py）から写し、まれに走る割れ目を足す。つながった石 1 つごとに、場所をずらす。
    size は模様の大きさ、deep は凹凸の深さ（m）、mossy は、上を向いた石のふちから広がる、こけの多さ（0〜1）
    """
    add, b, link = adder(mat), mat.node_tree.nodes['Principled BSDF'], mat.node_tree.links.new
    own, here = add('NewGeometry', out='Random Per Island'), add('TexCoord', out='Object')
    at = add('VectorMath', {0: add('VectorMath', {0: here, 3: 1 / size}, operation='SCALE'), 1: sums(add, 'MULTIPLY', own, 57.0)}, operation='ADD')
    tile = add('VectorMath', {0: at, 3: 1 / 1.6}, operation='SCALE')
    # くぼみや割れ口が、どの石にも同じだけ並ぶと、模様に見える。荒れた石と、すり減ってなめらかな石を、まぜる
    worn = ramp(add, sums(add, 'ADD', own, sums(add, 'MULTIPLY', add('TexNoise', {'Vector': at, 'Scale': 1.1, 'Detail': 2.0}), 0.9)), 0.62, 1.25, 0.16, 1.0)
    skin = lambda kind, calm: mix(add, worn, calm, picture(add, 'stone', kind, tile, 0.2)) if kind == 'diff' else add('Mix', {'Factor': worn, 'A': calm, 'B': picture(add, 'stone', kind, tile, 0.2)}, 'Result', data_type='FLOAT')
    cloud = add('TexNoise', {'Vector': at, 'Scale': 1.3, 'Detail': 4.0})
    wave = add('TexNoise', {'Vector': at, 'Scale': 2.6, 'Detail': 7.0, 'Roughness': 0.55})
    # 割れ目は、所々にだけ走る
    bent = add('VectorMath', {0: at, 1: add('VectorMath', {0: add('TexNoise', {'Vector': at, 'Scale': 3.0, 'Detail': 5.0}, 'Color'), 1: (0.45, 0.45, 0.45)}, operation='MULTIPLY')}, operation='ADD')
    split = sums(add, 'MAXIMUM', ramp(add, add('TexVoronoi', {'Vector': bent, 'Scale': 0.85}, feature='DISTANCE_TO_EDGE'), 0.0, 0.022), ramp(add, add('TexNoise', {'Vector': at, 'Scale': 0.9}), 0.52, 0.60, 1.0, 0.0))
    tall = sums(add, 'ADD', sums(add, 'ADD', sums(add, 'MULTIPLY', skin('disp', 0.71), 1.45), sums(add, 'MULTIPLY', wave, 0.7)), sums(add, 'MULTIPLY', split, 0.7))
    # 平均が灰色の絵なので、2 倍して掛ける。湿った所は、暗く、つやが出る
    colour = mix(add, 1.0, b.inputs['Base Color'].links[0].from_socket, add('VectorMath', {0: skin('diff', (0.5, 0.5, 0.5)), 3: 2.0}, operation='SCALE'), 'MULTIPLY')
    damp = ramp(add, cloud, 0.58, 0.40)
    colour = mix(add, sums(add, 'MULTIPLY', damp, 0.55), colour, mix(add, 1.0, colour, (0.46, 0.50, 0.46), 'MULTIPLY'))
    dry = sums(add, 'SUBTRACT', ramp(add, skin('rough', 0.73), 0.10, 0.95, 0.55, 0.98), sums(add, 'MULTIPLY', damp, 0.16))
    if mossy:
        rim = add('AmbientOcclusion', {'Distance': 0.15}, 'AO', samples=8, inside=True)
        creep = sums(add, 'ADD', rim, sums(add, 'MULTIPLY', add('TexNoise', {'Vector': here, 'Scale': 3.1, 'Detail': 8.0, 'Roughness': 0.65}), 0.9))
        up = ramp(add, add('SeparateXYZ', {0: add('NewGeometry', out='Normal')}, 2), 0.35, 0.80)
        moss = sums(add, 'MULTIPLY', ramp(add, creep, 0.92 + 0.34 * mossy, 0.78 + 0.34 * mossy), up)
        cushion = picture(add, 'moss', 'disp', add('VectorMath', {0: here, 3: 1 / 0.7}, operation='SCALE'), 0.2)
        tuft = sums(add, 'ADD', sums(add, 'MULTIPLY', cushion, 0.6), sums(add, 'MULTIPLY', add('TexNoise', {'Vector': here, 'Scale': 34.0, 'Detail': 3.0}), 0.5))
        colour = mix(add, moss, colour, mix(add, ramp(add, tuft, 0.25, 0.80), (0.014, 0.019, 0.006), (0.100, 0.108, 0.030)))
        tall = add('Mix', {'Factor': moss, 'A': tall, 'B': sums(add, 'ADD', tuft, 1.9)}, 'Result', data_type='FLOAT')
        dry = add('Mix', {'Factor': moss, 'A': dry, 'B': 1.0}, 'Result', data_type='FLOAT')
    link(colour, b.inputs['Base Color'])
    link(dry, b.inputs['Roughness'])
    link(add('Bump', {'Strength': 1.0, 'Distance': deep, 'Height': tall}), b.inputs['Normal'])
    return mat


# ---- 石 1 つ ----
def spin(axis, a):
    c, s = math.cos(a), math.sin(a)
    return np.array({'x': ((1, 0, 0), (0, c, -s), (0, s, c)), 'y': ((c, 0, s), (0, 1, 0), (-s, 0, c)), 'z': ((c, -s, 0), (s, c, 0), (0, 0, 1))}[axis])


def upright(parts, face):
    """壁の面に立てた石。parts は（場所, （横, 奥行き, 縦）, 面の中での回り）、face は壁の向き"""
    return [(spin('z', face) @ spin('y', -roll), at, size) for at, size, roll in parts]


def lying(parts):
    """地面に置いた石。parts は（中心, 大きさ, 横の回り, 傾き）"""
    return [(spin('z', turn) @ spin('x', tilt[0]) @ spin('y', tilt[1]), at, size) for at, size, turn, tilt in parts]


@functools.lru_cache(None)
def shell(*n):
    """箱の表面だけの、点（3 つの向きの、何番目の分け目か）と、四角い面"""
    spots = np.indices(n).reshape(3, -1).T
    spots = spots[((spots == 0) | (spots == np.array(n) - 1)).any(1)]
    number = np.zeros(n, int)
    number[tuple(spots.T)] = np.arange(len(spots))
    faces = []
    for axis in range(3):
        for end in (0, -1):
            s = np.moveaxis(number, axis, 0)[end]
            quad = np.stack([s[:-1, :-1], s[1:, :-1], s[1:, 1:], s[:-1, 1:]], -1).reshape(-1, 4)
            faces.append(quad if (end == -1) ^ (axis == 1) else quad[:, ::-1])
    return spots, np.concatenate(faces)


def hewn(name, stones, mat, round_=0.028, chips=4, deep=0.075, uneven=0.011, cell=0.055, seed=5, cut=None):
    """切り出した石を、まとめて 1 つの形にする。deep は欠けの深さ、uneven は面のうねり、cell は網の細かさ、cut は、ぜんぶの点を動かして形を合わせる関数"""
    own, noise = np.random.default_rng(seed), Lumps(seed)
    all_, ways, faces, base = [], [], [], 0
    for turn, at, size in stones:
        half = np.asarray(size, float) / 2
        r = min(round_ * own.uniform(0.7, 1.5), half.min() * 0.6)
        lines = [np.concatenate([[-h, -h + r * 0.35], np.linspace(r - h, h - r, 1 + max(1, math.ceil(2 * (h - r) / max(cell, h / 14)))), [h - r * 0.35, h]]) for h in half]
        spots, quads = shell(*map(len, lines))
        p = np.stack([lines[a][spots[:, a]] for a in range(3)], 1)
        core = np.clip(p, r - half, half - r)
        way = (p - core) / np.linalg.norm(p - core, axis=1, keepdims=True)
        p = core + way * r
        # 欠け：角と辺を、斜めの平らな面で落とす
        for _ in range(own.integers(chips // 2, chips + 1)):
            lean = own.uniform(0.3, 1.0, 3)
            lean[own.integers(3)] *= own.choice((0.0, 0.2, 1.0))
            lean *= own.choice((-1.0, 1.0), 3) / np.linalg.norm(lean)
            over = np.maximum(p @ lean - (np.abs(lean) * half).sum() + min(deep, half.min() * 0.7) * own.uniform(0.25, 1.0) ** 1.6 * 1.7, 0)
            p -= over[:, None] * lean
        all_.append(p @ turn.T + np.asarray(at, float))
        ways.append(way @ turn.T)
        faces.append(quads + base)
        base += len(p)
    verts, way = np.concatenate(all_), np.concatenate(ways)
    if cut:
        verts = cut(verts)
    much = noise(verts * 3.1) + 0.45 * noise(verts * 8.7 + 11) + 0.22 * noise(verts * 21 + 23)
    return quick_mesh(name, verts + way * (much * uneven)[:, None], np.concatenate(faces), mat, None, SOLID, True)


# ---- 壁 ----
class Ring:
    """壁の穴のふちの、アーチの石が取る所。half は穴の半分の幅、spring は曲がり始める高さ、rise は浅いアーチの高さ（とがったアーチなら None）"""

    def __init__(self, a, b, half, spring, rise=None):
        self.a, self.b, self.half, self.spring, self.band = a, b, half, spring, 0.62 if rise else 0.42
        inner = (half * half + rise * rise) / (2 * rise) if rise else half * 2.0
        # 外のふちの円：中心は、とがったアーチでは反対の側の足もと、浅いアーチでは真ん中の下
        self.r, self.side, self.low = inner + self.band, 0.0 if rise else half, spring + rise - inner if rise else spring
        self.lean = half / math.sqrt(inner * inner - half * half) if rise else math.inf

    def width(self, v):
        """高さ v で、壁の石が近づける所まで（真ん中からの距離）。上を過ぎたら 0"""
        v = v - self.b
        if v < self.spring:
            return self.half + self.band
        if v >= self.low + self.r:
            return 0.0
        return max(0.0, min(math.sqrt(self.r ** 2 - (v - self.low) ** 2) - self.side, (v - self.low) * self.lean if self.lean < math.inf else math.inf))

    def push(self, u, v):
        """アーチの石に重なる点を、外のふちまで動かす"""
        x, y = u - self.a, v - self.b
        way = np.where(x < 0, -1.0, 1.0)
        # 窓の下の壁は、そのまま
        jamb = (y > -0.05) & (y < self.spring) & (np.abs(x) < self.half + self.band)
        px, py = x + way * self.side, y - self.low
        far = np.maximum(np.hypot(px, py), 1e-6)
        arc = (y >= self.spring) & (far < self.r) & (np.abs(px) < np.maximum(py, 1e-6) * self.lean)
        x = np.where(jamb, way * (self.half + self.band), np.where(arc, px * self.r / far - way * self.side, x))
        y = np.where(arc, py * self.r / far + self.low, y)
        return x + self.a, y + self.b


def wall(at, face, wide, tall, mat, holes=(), stone=(0.9, 0.42), deep=0.8, ragged=None, name='wall', seed=5):
    """石積みの壁。holes は（真ん中の u, 下の v, 半幅, 曲がり始め[, 浅いアーチの高さ]）、ragged(u) は、崩れたあとの高さ。アーチに当たる石は、当たる所で切ってある"""
    c, s = math.cos(face), math.sin(face)
    place = lambda u, v, w: (at[0] + u * c - w * s, at[1] + u * s + w * c, at[2] + v)
    rings = sorted((Ring(*hole) for hole in holes), key=lambda one: one.a)

    def cut(p):
        u, w, v = (p[:, 0] - at[0]) * c + (p[:, 1] - at[1]) * s, (p[:, 1] - at[1]) * c - (p[:, 0] - at[0]) * s, p[:, 2] - at[2]
        for ring in rings:
            u, v = ring.push(u, v)
        return np.stack([at[0] + u * c - w * s, at[1] + u * s + w * c, at[2] + v], 1)

    parts, joints, v, row = [], [], 0.0, 0
    while v < tall:
        h = stone[1] * rng.uniform(0.85, 1.15)
        # この段で、石を置ける所。アーチに少しでも掛からない高さがあれば置き、掛かる所は、あとで切る
        free, u = [], -wide / 2
        for ring in rings:
            w = min(ring.width(v + h * k) for k in (0, 0.25, 0.5, 0.75, 1)) if v >= ring.b - 0.1 else 0
            if w > 0:
                free.append((u, ring.a - w))
                u = ring.a + w
        for u0, u1 in [*free, (u, wide / 2)]:
            if u1 - u0 < 0.10:
                continue
            widths = [stone[0] * rng.uniform(0.30, 0.65)] if row % 2 else []
            while sum(widths) < u1 - u0 - stone[0] * 0.4:
                widths.append(stone[0] * rng.uniform(0.75, 1.3))
            widths = np.array(widths or [1.0]) * (u1 - u0) / sum(widths or [1.0])
            for w, mid in zip(widths, u0 + np.cumsum(widths) - widths / 2):
                top = ragged(mid) if ragged else tall
                if v + h / 2 > top or (ragged and v + h * 1.5 > top and rng.uniform() < 0.25):
                    continue
                back = rng.uniform(-0.05, 0.05) * deep + (rng.uniform(0.10, 0.22) if rng.uniform() < 0.02 else 0)
                parts.append((place(mid, v + h / 2, back), (w - 0.026, deep, h - 0.024), rng.uniform(-0.008, 0.008)))
                joints.append((place(mid, v + h / 2, 0.02), (w + 0.05, deep * 0.80, h + 0.05), 0))
        v += h
        row += 1
    hewn(name, upright(parts, face), mat, seed=seed, cut=cut)
    # 石のすき間から、向こうの光がもれないように、目地をつめる
    hewn(name + '-joints', upright(joints, face), mat, 0.004, 0, 0, 0, 0.25, cut=cut)
    for k, (a, b, half, spring, *rise) in enumerate(holes):
        shift = lambda u, v, w, a=a, b=b: place(u + a, v + b, w)
        hewn(name + '-arch', upright(lintel(shift, half, spring, *rise, 0.62, deep * 1.25) if rise else voussoirs(shift, half, spring, 0.42, deep * 1.25, mat), face), mat, deep=0.05, seed=seed + 7 + k)
    return place
