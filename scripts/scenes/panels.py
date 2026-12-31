"""
機械の外板と骨組みを作る道具：曲がった体の上に、角の丸い板を 1 枚ずつ置く（板と板の間が、そのまま継ぎ目になる）・太さの変わる腕・ねじ・蛇腹。
板のふちは、絵ではなく形で丸めるので、近くで見ても、光が角に沿って走る。
"""
import math

import numpy as np
from mathutils import Matrix, Vector

from kit import mesh
from shapes import lathe

TAU = math.tau


def border(hu, hv, r, long=(12, 8), corner=5):
    """角の丸い四角のふち（中心が 0、左回り）。long は、横の辺と縦の辺を分ける数"""
    r = max(1e-6, min(r, hu, hv))
    out = []
    for k, (cu, cv) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        # 角の丸み → 次の角までのまっすぐな辺
        for i in range(corner + 1):
            a = (k + i / corner) * math.pi / 2
            out.append((cu * (hu - r) + r * math.cos(a), cv * (hv - r) + r * math.sin(a)))
        n = long[k % 2]
        a, b = out[-1], ((-(hu - r), hv) if k == 0 else (-hu, -(hv - r)) if k == 1 else (hu - r, -hv) if k == 2 else (hu, hv - r))
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n)]
    return np.array(out)


def panel(name, place, hu, hv, mat, thick=0.004, r=0.012, soft=0.0014, long=(16, 10), corner=6, rings=7, closed=False, crown=0.0):
    """
    角の丸い板を、面に沿わせて置く。place(u, v, h) は、板の上の場所（中心が 0、m）と、面からの高さから、空間の点を返す。
    soft は、ふちの丸み。crown は、真ん中のふくらみ。closed なら、裏もふさぐ（くり抜くとき）
    """
    steps = [(0.0, -thick), *[(soft * (1 - math.cos(a)), -soft * (1 - math.sin(a))) for a in np.linspace(0, math.pi / 2, 4)], (soft * 2.6, 0.0)]
    loops = [(border(hu - d, hv - d, r - d, long, corner), h) for d, h in steps]
    last = loops[-1][0]
    for k in range(1, rings):
        s = 1 - k / rings
        loops.append((last * s, crown * (1 - s * s)))
    n = len(last)
    verts = [place(u, v, h) for loop, h in loops for u, v in loop] + [place(0, 0, crown)]
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(loops) - 1) for i in range(n)]
    faces += [((len(loops) - 1) * n + i, (len(loops) - 1) * n + (i + 1) % n, len(loops) * n) for i in range(n)]
    if closed:
        faces.append(tuple(reversed(range(n))))
    made = mesh(name, verts, faces, [mat], smooth=True)
    # 外を向いているかは、真ん中の面と、面からの高さで確かめる
    made.data.update()
    out = Vector(place(0, 0, 0.001)) - Vector(place(0, 0, 0))
    if made.data.polygons[(len(loops) - 1) * n].normal.dot(out) < 0:
        made.data.flip_normals()
    return made


class Hull:
    """軸（y）に沿った、卵の形の体。うしろ（+y）と前（-y）で、すぼまり方を変えられる"""

    def __init__(self, middle, back, front, radius, power=(2.2, 2.2), wide=1.0, high=1.0):
        self.middle, self.back, self.front, self.radius, self.power, self.wide, self.high = middle, back, front, radius, power, wide, high

    def swell(self, y):
        t, p = ((y - self.middle) / self.back, self.power[0]) if y > self.middle else ((self.middle - y) / self.front, self.power[1])
        return self.radius * math.sqrt(max(1e-6, 1 - min(1.0, abs(t)) ** p))

    def spot(self, y, angle, h=0.0):
        def on(y, a):
            k = self.swell(y)
            return Vector((k * self.wide * math.cos(a), y, k * self.high * math.sin(a)))
        p = on(y, angle)
        if not h:
            return p
        e = 1e-4
        way = (on(y, angle + e) - on(y, angle - e)).cross(on(y + e, angle) - on(y - e, angle)).normalized()
        if way.dot(Vector((p.x, 0, p.z))) < 0:
            way = -way
        return p + way * h

    def plate(self, name, y0, y1, a0, a1, mat, lift=0.0, **more):
        """前後 y0〜y1、回り a0〜a1（度）を覆う板。y0 と y1 は、角度から決まる式でもよい"""
        a0, a1 = math.radians(a0), math.radians(a1)
        hv = (a1 - a0) / 2 * self.radius
        far = lambda v, a: v(a) if callable(v) else v
        middle = (a0 + a1) / 2
        hu = abs(far(y1, middle) - far(y0, middle)) / 2

        def place(u, v, h):
            a = middle + v / self.radius
            t = (u / hu + 1) / 2
            return tuple(self.spot(far(y0, a) + (far(y1, a) - far(y0, a)) * t, a, h + lift))
        return panel(name, place, hu, hv, mat, **more)


def limb(name, path, sizes, mat, side, soft=0.3, corner=3, tip=3):
    """太さの変わる腕。path は芯の点、sizes は（幅, 厚み）、side は幅の向き。両端は丸くすぼめる"""
    path, side = [Vector(p) for p in path], Vector(side).normalized()
    n = len(path)
    loops = []

    def loop(at, way, w, t):
        up = side.cross(way).normalized()
        r = min(w, t) * soft
        return [tuple(at + side * u + up * v) for u, v in border(w / 2, t / 2, r, (2, 1), corner)]

    for k in range(n):
        way = (path[min(n - 1, k + 1)] - path[max(0, k - 1)]).normalized()
        w, t = sizes[k]
        if k == 0:
            for i in range(tip):
                a = i / tip * math.pi / 2
                loops.append(loop(path[0] - way * t / 2 * math.cos(a), way, w * (0.45 + 0.55 * math.sin(a)), max(1e-4, t * (0.12 + 0.88 * math.sin(a)))))
        loops.append(loop(path[k], way, w, t))
        if k == n - 1:
            for i in reversed(range(tip)):
                a = i / tip * math.pi / 2
                loops.append(loop(path[k] + way * t / 2 * math.cos(a), way, w * (0.45 + 0.55 * math.sin(a)), max(1e-4, t * (0.12 + 0.88 * math.sin(a)))))
    m = len(loops[0])
    verts = [p for one in loops for p in one]
    faces = [(k * m + i, k * m + (i + 1) % m, (k + 1) * m + (i + 1) % m, (k + 1) * m + i) for k in range(len(loops) - 1) for i in range(m)]
    faces += [tuple(reversed(range(m))), tuple(range((len(loops) - 1) * m, len(loops) * m))]
    made = mesh(name, verts, faces, [mat], smooth=True)
    made.data.update()
    centre = sum((Vector(p) for p in loops[len(loops) // 2]), Vector()) / m
    one = made.data.polygons[(len(loops) // 2) * m]
    if one.normal.dot(one.center - centre) < 0:
        made.data.flip_normals()
    return made


def turned(name, profile, mat, at=(0, 0, 0), way=(0, -1, 0), sides=48):
    """回して作る形を、way の向きへ寝かせて置く。profile は（半径, way に沿った長さ）"""
    made = lathe(name, profile, mat, sides)
    made.data.update()
    made.matrix_world = Matrix.Translation(at) @ Vector(way).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    return made


def rolled(r, a, b, soft=0.002, parts=2, inner=0.0):
    """角を丸めた円柱（inner があれば、輪）の、回す前の形"""
    out = [(inner, a)] if inner == 0 else []
    arc = lambda cr, cz, sr, sz, one, two: [(cr + sr * soft * math.sin(t), cz + sz * soft * math.cos(t)) for t in np.linspace(one, two, parts + 1)]
    out += arc(r - soft, a + soft, 1, -1, 0, math.pi / 2) + arc(r - soft, b - soft, 1, 1, math.pi / 2, 0)
    if inner == 0:
        return out + [(0, b)]
    out += arc(inner + soft, b - soft, -1, 1, 0, math.pi / 2) + arc(inner + soft, a + soft, -1, -1, math.pi / 2, 0)
    return out + [out[0]]


def bolt(at, way, radius, head, slot, deep=0.0012, turn=0.0, sides=14):
    """さら頭のねじ：まわりの細いすき間・低い頭・十字の溝"""
    at, way = Vector(at), Vector(way).normalized()
    turned('bolt', [(radius * 1.30, -0.002), (radius * 1.30, 0.0002), (radius * 0.98, 0.0003)], slot, at, way, sides)
    turned('bolt', [(radius, 0.0), (radius, deep * 0.4), (radius * 0.84, deep), (0, deep * 1.12)], head, at, way, sides)
    side = way.orthogonal().normalized()
    side = side * math.cos(turn) + way.cross(side) * math.sin(turn)
    for one in (side, way.cross(side)):
        over, wide = one * radius * 0.55, one.cross(way) * radius * 0.13
        top = at + way * deep * 1.20
        made = mesh('slot', [tuple(top - over - wide), tuple(top + over - wide), tuple(top + over + wide), tuple(top - over + wide)], [(0, 1, 2, 3)], [slot])
        made.data.update()
        if made.data.polygons[0].normal.dot(way) < 0:
            made.data.flip_normals()


def bellows(name, r0, r1, a, b, waves, deep, mat, at=(0, 0, 0), way=(0, -1, 0), sides=40):
    """ゴムの蛇腹"""
    n = waves * 6
    profile = []
    for i in range(n + 1):
        t = i / n
        fold = abs(math.sin(t * waves * math.pi)) ** 0.55
        profile.append((r0 + (r1 - r0) * t - deep * (1 - fold), a + (b - a) * t))
    return turned(name, profile, mat, at, way, sides)
