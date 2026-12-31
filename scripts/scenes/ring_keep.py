"""
ELDEN RING の世界の建物：岩の上の城と、谷に残る崩れた塔、丘の上の折れた柱。
1 つ 1 つの部品（控え壁・持ち送り・狭間・尖った窓・屋根の稜線と飾り）を、実寸（m）で組む。
"""
import math

import numpy as np

import kit
from hextech import SOLID, tag

rng = np.random.default_rng(63)
TAU = math.tau
CORNERS = np.array([(-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)])


class Pile:
    """同じ質感の部品をためて、最後に 1 つの形にする"""

    def __init__(self):
        self.verts, self.faces = [], []

    def add(self, verts, faces):
        base = len(self.verts)
        self.verts += [tuple(v) for v in verts]
        self.faces += [tuple(base + i for i in f) for f in faces]

    def box(self, at, size, turn=0.0, top=1.0, lean=0.0, rough=0.0):
        """箱。at は底の真ん中、top は上の面の大きさ（0 で、とがる）、lean は、上を（向きの手前へ）ずらす長さ"""
        c, s = math.cos(turn), math.sin(turn)
        rows = []
        for k, z in ((1.0, 0.0), (max(top, 0.01), size[2])):
            for x, y in CORNERS:
                px, py = x * size[0] * k, y * size[1] * k + (lean if z else 0.0)
                j = rng.uniform(-rough, rough, 3) if rough else (0, 0, 0)
                rows.append((at[0] + px * c - py * s + j[0], at[1] + px * s + py * c + j[1], at[2] + z + j[2]))
        self.add(rows, kit.BOX)

    def turn(self, at, profile, sides, spin=0.0):
        """（半径, 高さ）の列を回した、角ばった柱"""
        a = spin + np.arange(sides) * TAU / sides
        verts = [(at[0] + r * c, at[1] + r * s, at[2] + z) for r, z in profile for c, s in zip(np.cos(a), np.sin(a))]
        faces = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(len(profile) - 1) for k in range(sides)]
        self.add(verts, faces + [tuple((len(profile) - 1) * sides + k for k in range(sides))])

    def wheel(self, at, rows, own, wear, n=112):
        """（半径, 高さ）の列を回した、すり減った丸い石。wear は、むらと欠けの大きさ、own は乱数"""
        a, lines = np.arange(n) * TAU / n, []
        for m, h in rows:
            bumps = sum(own.normal() * np.cos(j * a + own.uniform(0, TAU)) / j ** 0.8 for j in (2, 3, 5, 7, 11, 17, 26)) * wear * 0.4
            chip = np.clip(np.cos(a * own.integers(2, 6) + own.uniform(0, TAU)) - own.uniform(0.75, 0.97), 0, 1) * wear * 5
            lines.append(np.stack([at[0] + (m + bumps - chip) * np.cos(a), at[1] + (m + bumps - chip) * np.sin(a), np.full(n, at[2] + h) + bumps * 0.5], 1))
        i, k = np.arange(len(rows) - 1)[:, None] * n, np.arange(n)
        faces = np.stack([i + k, i + (k + 1) % n, i + n + (k + 1) % n, i + n + k], -1).reshape(-1, 4)
        self.add(np.concatenate(lines), [*map(tuple, faces), tuple((len(rows) - 1) * n + j for j in range(n))])

    def beam(self, a, b, wide, deep=None, out=None):
        """a から b への、四角い棒。out は、厚み（deep）を向ける方"""
        a, b = np.array(a, float), np.array(b, float)
        way = (b - a) / (np.linalg.norm(b - a) + 1e-9)
        side = np.cross(way, out if out is not None else (0, 0, 1.0) if abs(way[2]) < 0.95 else (1.0, 0, 0))
        side /= np.linalg.norm(side)
        up = np.cross(side, way)
        ring = [side * x * wide + up * y * (deep or wide) for x, y in CORNERS]
        self.add([a + p for p in ring] + [b + p for p in ring], kit.BOX)

    def done(self, name, mat):
        return tag(kit.mesh(name, self.verts, self.faces, [mat]), SOLID)


class Works:
    """城を組む人。stone・roof・dark（窓の奥）・warm（明かりのともる窓）に、部品を分けてためる"""

    def __init__(self):
        self.stone, self.roof, self.dark, self.warm = Pile(), Pile(), Pile(), Pile()

    def window(self, at, face, wide, tall, lit=0.0, bars=1):
        """尖った窓。at は敷居の真ん中、face は窓の向き（z 回り、0 で +x）"""
        out = np.array((math.cos(face), math.sin(face), 0))
        side = np.array((-out[1], out[0], 0))
        spring, half = tall * 0.68, wide / 2
        arch = [(half * math.cos(t) ** 0.8, spring + (tall - spring) * math.sin(t) ** 0.9) for t in np.linspace(0, math.pi / 2, 5)]
        shape = [(-half, 0), (half, 0), *arch[:-1], (0, tall), *[(-u, v) for u, v in arch[:-1][::-1]]]
        at = np.array(at, float)
        put = lambda u, v, w: at + side * u + out * w + np.array((0, 0, v))
        (self.warm if rng.random() < lit else self.dark).add([put(u, v, 0.06) for u, v in shape], [tuple(range(len(shape)))])
        # 縁の石・敷居・真ん中の柱
        edge = shape[1:] + [shape[0]]
        band = min(0.34, wide * 0.24)
        for (u0, v0), (u1, v1) in zip(edge, edge[1:]):
            if v0 or v1:
                self.stone.beam(put(u0 * 1.06, v0, 0.16), put(u1 * 1.06, v1, 0.16), band, 0.5, out)
        self.stone.box(put(0, -0.35, 0.2), (0.55, wide * 1.5, 0.35), face)
        for k in range(bars):
            u = wide * ((k + 1) / (bars + 1) - 0.5)
            self.stone.beam(put(u, 0, 0.12), put(u, tall * 0.92, 0.12), 0.16, 0.3, out)

    def pinnacle(self, at, wide, tall, turn=0.0):
        """控え壁の上に立つ、小さな尖塔"""
        self.stone.box(at, (wide, wide, tall * 0.34), turn)
        self.stone.box((at[0], at[1], at[2] + tall * 0.34), (wide * 1.3, wide * 1.3, tall * 0.05), turn)
        self.stone.box((at[0], at[1], at[2] + tall * 0.39), (wide * 1.02, wide * 1.02, tall * 0.61), turn, 0.02)

    def crown(self, x, y, z, r, sides, spin):
        """塔の上の、張り出した見張り台：持ち送り・床・狭間のある手すり"""
        n = sides * 3
        for k in range(n):
            a = spin + TAU * (k + 0.5) / n
            if rng.random() < 0.08:
                continue
            self.stone.box((x + r * 1.05 * math.cos(a), y + r * 1.05 * math.sin(a), z - 1.5), (r * 0.10 + 0.25, r * 0.10, 1.5), a, 1.0)
        self.stone.turn((x, y, z), [(r * 1.02, -0.5), (r * 1.20, 0.0), (r * 1.20, 0.55), (r * 1.16, 0.62), (r * 1.16, 1.25)], sides, spin)
        for k in range(n):
            if k % 3 != 1 and rng.random() > 0.17:
                a = spin + TAU * (k + 0.5) / n
                self.stone.box((x + r * 1.09 * math.cos(a), y + r * 1.09 * math.sin(a), z + 1.2), (0.55, r * 0.26, 1.15 * rng.choice((1, 1, 1, 0.55))), a, rough=0.05)

    def stump(self, x, y, z, r, tall, sides, spin):
        """途中で折れた屋根。破れた板の先が不ぞろいに残り、骨組みの木が突き出す"""
        size = lambda t: r * (1.06 - 0.26 * min(t / 0.13, 1) - 0.30 * max(t - 0.13, 0) / 0.27)
        self.roof.turn((x, y, z), [(size(0), 0), (size(0.13), tall * 0.13), (size(0.24), tall * 0.24), (size(0.24) * 0.86, tall * 0.24), (size(0.10) * 0.8, tall * 0.10)], sides, spin)
        for k in range(sides * 2):
            a = spin + TAU * (k + 0.5) / sides / 2
            flat = math.cos(math.pi / sides)
            c, s, up = math.cos(a), math.sin(a), 0.25 + max(0.0, 0.10 + 0.12 * math.cos(a - 0.8) + rng.uniform(-0.05, 0.09))
            low, high = size(0.22) * flat, size(up) * flat
            self.roof.beam((x + low * c, y + low * s, z + tall * 0.22), (x + high * c, y + high * s, z + tall * up), TAU * high / sides / 2 * 0.96, 0.24, (c, s, 0))
            if k % 3 == 0:
                end = rng.uniform(0.34, 0.58)
                self.stone.beam((x + low * 0.9 * c, y + low * 0.9 * s, z + tall * 0.2), (x + size(end) * 0.9 * c, y + size(end) * 0.9 * s, z + tall * end), 0.30)

    def spire(self, x, y, z, r, tall, sides, spin, ears=False):
        """急な屋根：稜線の飾り・小さな屋根窓・てっぺんの飾り"""
        shape = [(1.06, 0), (0.80, 0.13), (0.50, 0.40), (0.24, 0.70), (0.035, 1.0)]
        self.roof.turn((x, y, z), [(r * k, tall * h) for k, h in shape], sides, spin)
        for k in range(sides):
            a = spin + TAU * k / sides
            c, s = math.cos(a), math.sin(a)
            line = [np.array((x + r * m * 1.02 * c, y + r * m * 1.02 * s, z + tall * h)) for m, h in shape]
            for p, q in zip(line, line[1:]):
                self.stone.beam(p, q, max(0.16, r * 0.05))
            # 稜線に並ぶ、葉の形の飾り
            for t in np.arange(0.06, 0.94, max(0.05, 1.9 / tall)):
                if rng.random() < 0.15:
                    continue
                m = np.interp(t, [h for _, h in shape], [v for v, _ in shape])
                self.stone.box((x + r * m * 1.06 * c, y + r * m * 1.06 * s, z + tall * t), (0.62 * (1.1 - t * 0.6), 0.22, 0.55), a, 0.35, 0.0)
        for k in range(0, sides, 2):
            a = spin + TAU * (k + 0.5) / sides
            m = r * 0.80 * math.cos(math.pi / sides)
            at = (x + m * math.cos(a), y + m * math.sin(a), z + tall * 0.085)
            w = max(0.9, r * 0.24)
            self.stone.box(at, (w * 1.6, w, w * 1.5), a)
            self.roof.box((at[0], at[1], at[2] + w * 1.5), (w * 1.7, w * 1.2, w * 1.5), a, 0.05)
            self.dark.box((at[0] + w * 0.79 * math.cos(a), at[1] + w * 0.79 * math.sin(a), at[2] + w * 0.35), (0.06, w * 0.5, w * 0.95), a, 0.6)
        tip = (x, y, z + tall)
        self.stone.turn(tip, [(0.10, -0.6), (0.42, -0.1), (0.46, 0.15), (0.12, 0.5), (0.10, 1.5), (0.30, 1.7), (0.05, 2.0)], 8)
        if ears:
            # いちばん高い塔の先は、2 枚の葉。遠くからは、うさぎの耳に見える
            for side in (-1, 1):
                self.stone.beam((x, y, z + tall + 1.7), (x + 0.75 * side, y, z + tall + 3.4), 0.55, 0.22)
                self.stone.beam((x + 0.75 * side, y, z + tall + 3.3), (x + 0.95 * side, y, z + tall + 5.6), 0.42, 0.18)

    def tower(self, x, y, z, r, tall, cap=2.0, sides=8, spin=0.0, ears=False, lit=0.16, foot=3.0):
        """城の塔。段ごとに少しずつ細くなり、角には控え壁が立つ。cap は屋根の高さ（0 は見張り台、負は折れた屋根）、foot は、地面の下へ伸ばす長さ"""
        spin += math.pi / sides
        stages = np.array((0.0, 0.26, 0.48, 0.70, 1.0)) * tall
        width = r * np.array((1.06, 1.0, 0.965, 0.93))
        shape = [(r * 1.42, -foot), (r * 1.30, 0), (width[0], stages[1] * 0.42)]
        for k in range(4):
            top = stages[k + 1]
            shape += [(width[k], top - 0.55), (width[k] + 0.34, top - 0.30), (width[k] + 0.34, top - 0.05), (width[min(k + 1, 3)], top + 0.32)]
        self.stone.turn((x, y, z), shape, sides, spin)
        for k in range(sides):
            a = spin + TAU * k / sides
            c, s = math.cos(a), math.sin(a)
            # 控え壁：上へ行くほど、段を付けて引っこむ
            for i, (deep, wide) in enumerate(((0.34, 0.25), (0.26, 0.21), (0.17, 0.17))):
                low, high = stages[i] - (foot if not i else 0), stages[i + 1]
                m = width[i] + r * deep * 0.5 - 0.1
                self.stone.box((x + m * c, y + m * s, z + low), (r * deep + 0.3, r * wide, high - low - 1.2), a)
                self.stone.box((x + m * c, y + m * s, z + high - 1.2), (r * deep + 0.45, r * wide + 0.2, 1.5), a, 0.45, 0.0)
            m = width[2] + r * 0.09
            self.pinnacle((x + m * c, y + m * s, z + stages[3] + 0.2), r * 0.15, r * 0.95, a)
            # 面ごとの窓。いちばん上の段は、鐘楼のように大きく開ける
            a += math.pi / sides
            c, s = math.cos(a), math.sin(a)
            side = np.array((-s, c))
            for i in range(4):
                flat = (width[i] + (0.02 if i else 0.05)) * math.cos(math.pi / sides)
                room = stages[i + 1] - stages[i]
                # 少しだけ飛び出した石。大きな壁が、のっぺりしない
                for _ in range(int(room * r * 0.16)):
                    u, h = rng.uniform(-0.62, 0.62) * width[i] * math.tan(math.pi / sides), stages[i] + room * rng.uniform(0.05 if i else 0.45, 0.90)
                    self.stone.box((x + flat * c + side[0] * u, y + flat * s + side[1] * u, z + h), (0.22, rng.uniform(0.7, 1.5), rng.uniform(0.38, 0.62)), a)
                if i == 3:
                    high = min(room * 0.60, 7.5)
                    self.window((x + flat * c, y + flat * s, z + stages[i] + room * 0.14), a, min(r * 0.42, 2.3), high, lit * 0.5, 1)
                elif rng.random() < (0.45, 0.72, 0.8)[i]:
                    high = min(room * 0.40, 4.4)
                    self.window((x + flat * c, y + flat * s, z + stages[i] + room * rng.uniform(0.34, 0.46)), a, high * 0.30, high, lit, 0)
        self.crown(x, y, z + tall, r * 0.93, sides, spin)
        if cap < 0:
            self.stump(x, y, z + tall + 0.6, r * 0.98, -r * cap * 3.0, sides, spin)
        elif cap:
            self.spire(x, y, z + tall + 0.6, r * 0.98, r * cap * 3.0, sides, spin, ears)

    def hall(self, x, y, z, face, long_, wide, wall, roof, lit=0.3):
        """切妻の大広間。face は、正面（ばら窓のある妻）の向き"""
        c, s = math.cos(face), math.sin(face)
        put = lambda u, v, w=0.0: (x + u * c - v * s, y + u * s + v * c, z + w)
        self.stone.box(put(0, 0, -6), (long_, wide, wall + 6), face)
        for k, h in ((1.03, wall - 0.3), (1.015, wall * 0.55)):
            self.stone.box(put(0, 0, h), (long_ * k, wide * k + 0.5, 0.55), face)
        half, run = wide / 2 + 0.5, long_ / 2
        self.roof.add([put(-run, -half, wall), put(run, -half, wall), put(run, half, wall), put(-run, half, wall), put(-run, 0, wall + roof), put(run, 0, wall + roof)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)])
        for u in np.arange(-run + 0.8, run, 1.5):
            self.stone.box(put(u, 0, wall + roof - 0.3), (0.35, 0.25, 1.3), face, 0.3)
        bays = max(2, round(long_ / 5.2))
        for side in (-1, 1):
            for k in range(bays + 1):
                u = -run + long_ * k / bays
                self.stone.box(put(u, side * (wide / 2 + 0.8), -6), (1.1, 1.9, wall * 0.72 + 6), face)
                self.stone.box(put(u, side * (wide / 2 + 0.6), wall * 0.72), (1.0, 1.4, wall * 0.22), face, 0.5)
                self.pinnacle(put(u, side * (wide / 2 + 0.6), wall * 0.9), 0.85, 5.2, face)
                if k < bays:
                    self.window(put(u + long_ / bays / 2, side * (wide / 2), wall * 0.24), face + side * math.pi / 2, 1.9, wall * 0.62, lit, 1)
        # 正面：妻壁・ばら窓・入口・両わきの小塔
        front = run + 0.35
        self.stone.add([put(front, -half, -6), put(front, half, -6), put(front, half, wall), put(front, 0, wall + roof + 1.2), put(front, -half, wall)], [(0, 1, 2, 3, 4)])
        middle, big = wall + roof * 0.10, wide * 0.24
        (self.warm if lit else self.dark).add([put(front + 0.08, big * math.cos(t), middle + big * math.sin(t)) for t in np.arange(20) * TAU / 20], [tuple(range(20))])
        for k in range(20):
            t, u = TAU * k / 20, TAU * (k + 1) / 20
            self.stone.beam(put(front + 0.15, big * math.cos(t), middle + big * math.sin(t)), put(front + 0.15, big * math.cos(u), middle + big * math.sin(u)), 0.42, 0.5)
            if k % 2 == 0:
                self.stone.beam(put(front + 0.12, big * 0.24 * math.cos(t), middle + big * 0.24 * math.sin(t)), put(front + 0.12, big * math.cos(t), middle + big * math.sin(t)), 0.15)
        for v, w, h in ((-wide * 0.27, 1.2, wall * 0.42), (0, 2.2, wall * 0.50), (wide * 0.27, 1.2, wall * 0.42)):
            self.window(put(front, v, wall * 0.10), face, w, h, 0.0, 0)
        for side in (-1, 1):
            at = put(run, side * (wide / 2 + 0.4), 0)
            self.tower(at[0], at[1], at[2], wide * 0.13, wall + roof * 0.55, 2.2, 8, 0, False, 0.0)

    def rampart(self, a, b, foot, top, deep=2.6):
        """塔と塔をつなぐ城壁：裾の広がり・控え壁・狭間"""
        a, b = np.array(a, float), np.array(b, float)
        long_ = float(np.linalg.norm(b - a))
        face = math.atan2(*(b - a)[::-1])
        out = np.array((math.sin(face), -math.cos(face)))
        mid = (a + b) / 2
        spot = lambda t, off, z: (*(a + (b - a) * t + out * off), z)
        self.stone.box((*mid, foot), (long_, deep, top - foot), face)
        self.stone.box((*(mid + out * 0.5), foot), (long_, deep + 1.0, (top - foot) * 0.38), face, 1.0, -0.5)
        self.stone.box((*(mid + out * 0.35), top - 0.5), (long_, deep + 0.9, 0.6), face)
        for _ in range(int(long_ * (top - foot) * 0.10)):
            self.stone.box(spot(rng.uniform(0.02, 0.98), deep / 2 + 0.02, foot + (top - foot) * rng.uniform(0.42, 0.92)), (rng.uniform(0.8, 1.7), 0.2, rng.uniform(0.4, 0.65)), face)
        for t in np.arange(0.45, long_, 0.95) / long_:
            self.stone.box(spot(t, deep / 2 + 0.25, top - 1.5), (0.42, 0.8, 1.1), face)
        for t in np.arange(0.9, long_, 1.75) / long_:
            if rng.random() < 0.14:
                continue
            self.stone.box(spot(t, deep / 2 + 0.35, top + 0.05), (1.05, 0.6, 1.5), face, rough=0.05)
        for t in np.arange(3.2, long_ - 2, 6.4) / long_:
            self.stone.box(spot(t, deep / 2 + 0.7, foot), (1.5, 1.9, (top - foot) * 0.80), face)
            self.stone.box(spot(t, deep / 2 + 0.55, foot + (top - foot) * 0.80), (1.4, 1.5, 1.7), face, 0.5, 0.35)
            if t * long_ + 3.2 < long_:
                self.window(spot(t + 3.2 / long_, deep / 2, foot + (top - foot) * 0.52), math.atan2(out[1], out[0]), 0.6, 2.6, 0.12, 0)


def castle(at, stone, roof, dark, warm):
    """岩の上の城。奥の高い塔から、手前の城壁へ、段々に下りてくる。at は、岩の上の真ん中"""
    x0, y0, z0 = at
    made = Works()
    # 塔：位置・半径・高さ・屋根の高さ（0 は、屋根のない見張り台。負は、折れた屋根）
    plan = [(0, 0, 7.0, 58, 2.3), (-12.5, 4.5, 4.6, 46, 2.3), (12, 7, 4.9, 43, 2.4), (6.5, -11, 3.6, 34, 2.4), (-9.5, -13.5, 3.4, 29, 2.2), (21, -4.5, 3.9, 30, 2.3), (-22, -3, 4.1, 28, -2.2),
            (-32.5, -12, 3.9, 20, 0), (32, -12, 4.0, 21, 2.1), (-16.5, -21, 3.3, 17.5, 0), (13.5, -22.5, 3.4, 18.5, 0), (41.5, 1.5, 3.4, 16, 2.0), (-43, 3, 3.3, 15, 0), (1.5, 12, 3.5, 52, 2.8)]
    for i, (x, y, r, tall, cap) in enumerate(plan):
        made.tower(x0 + x, y0 + y, z0 - 4.5, r, tall, cap, 8, rng.uniform(0, 0.7), i == 0, foot=12.0 if y < -10 or abs(x) > 40 else 3.0)
    # 大広間：1 つは正面を手前へ、1 つは横へ長く
    made.hall(x0 - 1.5, y0 - 13.0, z0 - 4, -math.pi / 2, 20, 9.5, 14, 9.5)
    made.hall(x0 + 12.5, y0 - 2.0, z0 - 4, 0.0, 18, 8.5, 17, 8.0, 0.2)
    made.hall(x0 - 15.5, y0 - 5.5, z0 - 4, math.pi, 15, 8.0, 13, 8.0, 0.2)
    order = [(-43, 3), (-32.5, -12), (-16.5, -21), (13.5, -22.5), (32, -12), (41.5, 1.5)]
    for k, (a, b) in enumerate(zip(order, order[1:])):
        made.rampart((x0 + a[0], y0 + a[1]), (x0 + b[0], y0 + b[1]), z0 - 13, z0 + (5.0, 7.5, 8.5, 7.5, 5.5)[k])
    # 高い塔どうしをつなぐ、空中の渡り廊下
    for (ax, ay), (bx, by), h in (((0, 0), (-12.5, 4.5), 27), ((0, 0), (12, 7), 30), ((12, 7), (21, -4.5), 19)):
        a, b = np.array((x0 + ax, y0 + ay, z0 + h)), np.array((x0 + bx, y0 + by, z0 + h - 2))
        made.stone.beam(a, b, 2.4, 1.3)
        made.stone.beam(a + (0, 0, 1.4), b + (0, 0, 1.4), 2.7, 0.4)
    for pile, name, mat in ((made.stone, 'castle', stone), (made.roof, 'castle-roof', roof), (made.dark, 'castle-dark', dark), (made.warm, 'castle-warm', warm)):
        if pile.verts:
            pile.done(name, mat)


def ruin(x, y, high, r, tall, mat, seed):
    """崩れた丸い塔。石を 1 段ずつ積み、上はぎざぎざに欠け、中はからっぽ"""
    own, pile = np.random.default_rng(seed), Pile()
    z = float(high(np.array(x), np.array(y))) - 2
    waves = [(k, own.uniform(0.3, 1.0) / k ** 0.6, own.uniform(0, TAU)) for k in (1, 2, 3, 5, 8)]
    ragged = lambda a: tall * np.clip(0.80 + 0.17 * sum(w * math.cos(k * a + p) for k, w, p in waves), 0.42, 1.04)
    slots = [(own.uniform(0, TAU), h * tall) for h in (0.24, 0.40, 0.55, 0.70, 0.84) for _ in range(2)]
    h, row = -3.0, 0
    while h < tall * 1.05:
        course = own.uniform(0.62, 0.86)
        wide = r * (1.20 - 0.17 * np.clip((h + 2) / (tall * 0.22), 0, 1)) + (0.42 if abs(h - tall * 0.62) < 0.45 else 0)
        n = max(10, round(TAU * wide / own.uniform(1.0, 1.6)))
        for k in range(n):
            a = TAU * (k + 0.5 * (row % 2)) / n
            if h > ragged(a) + own.uniform(-0.6, 0.6) or any(abs((a - b + math.pi) % TAU - math.pi) * wide < 0.45 and 0 < h - at < 2.3 for b, at in slots):
                continue
            m = wide - 0.45 + own.uniform(-0.06, 0.06)
            pile.box((x + m * math.cos(a), y + m * math.sin(a), z + h), (0.95, TAU * wide / n * 0.955, course * 0.945), a + own.uniform(-0.03, 0.03), own.uniform(0.95, 1.0), 0.0, 0.05)
        h += course
        row += 1
    # 足もとに落ちた石
    for _ in range(26):
        a, m, s = own.uniform(0, TAU), r * own.uniform(1.2, 2.5), own.uniform(0.4, 1.2)
        px, py = x + m * math.cos(a), y + m * math.sin(a)
        pile.box((px, py, float(high(np.array(px), np.array(py))) - s * 0.25), (s * 1.3, s, s * 0.8), own.uniform(0, 3), 0.9, 0.0, 0.14)
    return pile.done('ruin', mat)


def column(x, y, z, r, tall, mat, seed, whole=True):
    """すり減った石の柱。台座・縦溝のある胴（1 段ずつ、わずかにずれて積まれている）・葉を彫った柱頭。whole が偽なら、上は折れている"""
    own, pile = np.random.default_rng(seed), Pile()
    n = 112
    a = np.arange(n) * TAU / n
    turned = lambda rows, wear: pile.wheel((x, y, z), rows, own, wear, n)
    for side, low, high in ((3.1, -0.6, 0.22), (2.8, 0.20, 0.42)):
        pile.box((x, y, z + low), (r * side, r * side, high - low), 0.3, 0.985, rough=0.02)
    turned([(r * m, h) for m, h in ((1.30, 0.40), (1.40, 0.46), (1.42, 0.54), (1.34, 0.62), (1.20, 0.66), (1.18, 0.74), (1.27, 0.79), (1.27, 0.86), (1.14, 0.92), (1.06, 0.96))], 0.008)
    h, top = 0.95, tall - (r * 1.5 if whole else 0)
    flute = 1 - 0.055 * np.abs(np.cos(8 * a)) ** 2.5
    while h < top - 0.05:
        drum = min(own.uniform(0.62, 0.98), top - h)
        shift, turn, lines = own.normal(size=2) * 0.016, own.uniform(-0.03, 0.03), []
        gone = [(own.uniform(0, TAU), own.choice((0.0, 1.0)), own.uniform(0.10, 0.34)) for _ in range(5)]
        for t in np.linspace(0, 1, 15):
            m = r * (1 - 0.06 * (h + drum * t) / tall) * flute * (1 - 0.030 * max(0, 1 - min(t, 1 - t) / 0.05))
            for at, end, size in gone:
                near = np.hypot(((a - at + math.pi) % TAU - math.pi) * r, (t - end) * drum) / size
                m = m - 0.09 * np.clip(1 - near, 0, 1) ** 0.6
            m = m + 0.010 * np.sin(a * 13 + t * 9 + h * 5) * np.sin(a * 5 - t * 14 + h) + own.normal(size=n) * 0.0022
            rise = t * drum if whole or h + drum < top - 0.05 else t * drum * (0.55 + 0.45 * np.cos(a - 0.6) * 0.8 + 0.12 * np.sin(a * 5))
            lines.append(np.stack([x + shift[0] + m * np.cos(a + turn), y + shift[1] + m * np.sin(a + turn), z + h + rise * np.ones(n)], 1))
        i, k = np.arange(14)[:, None] * n, np.arange(n)
        faces = np.stack([i + k, i + (k + 1) % n, i + n + (k + 1) % n, i + n + k], -1).reshape(-1, 4)
        pile.add(np.concatenate(lines), [*map(tuple, faces), tuple(14 * n + j for j in range(n))])
        h += drum
    if whole:
        turned([(r * m, top + r * v) for m, v in ((0.98, 0), (1.08, 0.05), (1.08, 0.12), (0.96, 0.16), (1.00, 0.6), (1.16, 1.0), (1.42, 1.28))], 0.006)
        # 柱頭の葉：先が外へ反り返る
        for row, (count, foot, rise) in enumerate(((10, 0.16, 0.62), (10, 0.45, 0.80))):
            for k in range(count):
                t = TAU * (k + 0.5 * row) / count
                c, s, w = math.cos(t), math.sin(t), r * 0.27
                line = [(0.98, foot), (1.04, foot + rise * 0.55), (1.22, foot + rise * 0.92), (1.40, foot + rise * 0.90), (1.42, foot + rise * 0.74)]
                verts = []
                for j, (m, v) in enumerate(line):
                    wide = w * (0.9, 1.0, 0.85, 0.55, 0.15)[j]
                    for u, lift in ((-wide, 0), (0, 0.045 * r), (wide, 0)):
                        verts.append((x + r * (m + lift / r) * c - u * s, y + r * (m + lift / r) * s + u * c, z + top + r * v))
                pile.add(verts, [(j * 3 + i, j * 3 + i + 1, j * 3 + i + 4, j * 3 + i + 3) for j in range(4) for i in range(2)])
        pile.box((x, y, z + top + r * 1.26), (r * 3.0, r * 3.0, r * 0.30), 0.3, 1.04, rough=0.015)
    made = pile.done('column', mat)
    kit.bevel(made, 0.012, 2)
    return made


def shafts(places, mat, seed=5):
    """聖堂の壁に沿う、束ねた柱。places は（x, y, 半径, 高さ）の列。どれも、台・積んだ石の継ぎ目・輪の飾りを持つ"""
    own, pile = np.random.default_rng(seed), Pile()
    for x, y, r, tall in places:
        rows = [(1.55, -0.20), (1.55, 0.30), (1.60, 0.33), (1.60, 0.42), (1.44, 0.50), (1.30, 0.54), (1.30, 0.60), (1.42, 0.64), (1.42, 0.71), (1.20, 0.78), (1.05, 0.83), (1.0, 0.90)]
        rows = [(r * m, h) for m, h in rows]
        h = 0.9 + own.uniform(0.7, 1.2)
        while h < tall - 0.5:
            rows += [(r * 0.995, h - 0.016), (r * 0.955, h - 0.004), (r * 0.955, h + 0.004), (r * own.uniform(0.975, 1.005), h + 0.016)]
            h += own.uniform(0.9, 1.5)
        ring = tall * 0.52
        rows = [one for one in rows if abs(one[1] - ring) > 0.12] + [(r, ring - 0.10), (r * 1.16, ring - 0.05), (r * 1.20, ring), (r * 1.16, ring + 0.05), (r, ring + 0.10), (r * 0.98, tall)]
        pile.wheel((x, y, 0), sorted(rows, key=lambda one: one[1]), own, 0.006, 72)
    made = pile.done('shafts', mat)
    for face in made.data.polygons:
        face.use_smooth = True
    edge = made.modifiers.new('edge', 'EDGE_SPLIT')
    edge.split_angle = 0.6
    return made
