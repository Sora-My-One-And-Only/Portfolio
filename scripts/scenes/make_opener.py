"""
Portal 2 の世界で手に持つ、穴を開ける道具。長さは m、握る所の上（体の真ん中）が原点、先が -y。
白い外板を 1 枚ずつ張り、背中の溝に光る管を寝かせ、先では 3 本の爪が開く。上の 2 本は、兔の耳の形にする（元の道具の写しにしない）。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_opener.py
できたら: node scripts/pack-models.mjs portal opener
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import mesh, slab, start  # noqa: E402
from craft import Skin, craft, painted, pipe, plain  # noqa: E402
from panels import Hull, bellows, bolt, limb, rolled, turned  # noqa: E402

TAU = math.tau
HULL = Hull(0.045, 0.150, 0.215, 0.104, (2.4, 2.2), 1.0, 0.96)
CORE = Hull(0.045, 0.142, 0.215, 0.091, (2.4, 2.4), 1.0, 0.96)


def shining(name, colour, power=1.0):
    # 地の色を暗くしておく。明るいままだと、光を足したときに白っぽく抜けて、色が残らない
    return Skin(name, tuple(c * 0.25 for c in colour), 0.4).done(glow=(colour, 1.0), power=power)


def smooth(points, parts=5):
    """点をなめらかにつなぐ（Catmull-Rom）"""
    p = [Vector(one) for one in points]
    p = [p[0] * 2 - p[1], *p, p[-1] * 2 - p[-2]]
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(parts):
            t = i / parts
            out.append((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) / 2)
    return out + [p[-2]]


def cut(obj, *tools):
    """くり抜く"""
    for one in tools:
        m = obj.modifiers.new('cut', 'BOOLEAN')
        m.operation, m.object, m.solver = 'DIFFERENCE', one, 'EXACT'
        one.hide_render = True
    return obj


def sticker(outline, y, angle, mat, lift=0.0005, turn=0.0):
    """外板に貼った印。outline は（前後, 回り）の m"""
    a, c, s = math.radians(angle), math.cos(turn), math.sin(turn)
    spots = [(0, 0)] + [(u * c - v * s, u * s + v * c) for u, v in outline]
    mid = (sum(u for u, _ in spots[1:]) / len(outline), sum(v for _, v in spots[1:]) / len(outline))
    spots[0] = mid
    verts = [tuple(HULL.spot(y + u, a + v / HULL.radius, lift)) for u, v in spots]
    n = len(outline)
    made = mesh('mark', verts, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], [mat], smooth=True)
    made.data.update()
    if made.data.polygons[0].normal.dot(Vector((math.cos(a), 0, math.sin(a)))) < 0:
        made.data.flip_normals()


def oval(ru, rv, u=0.0, v=0.0, turn=0.0, power=2.4, parts=28):
    out = []
    for i in range(parts):
        c, s = math.cos(i / parts * TAU), math.sin(i / parts * TAU)
        x, y = math.copysign(abs(c) ** (2 / power), c) * ru, math.copysign(abs(s) ** (2 / power), s) * rv
        out.append((u + x * math.cos(turn) - y * math.sin(turn), v + x * math.sin(turn) + y * math.cos(turn)))
    return out


def shells(pale, dark, metal, head):
    """外板：上の 2 枚・下の 2 枚・腹・うしろの蓋。前のふちは、上ほど先へ伸びる"""
    front = lambda a: -0.058 - 0.026 * abs(math.sin(a))
    for flip in (False, True):
        side = lambda a: 180 - a if flip else a
        span = lambda a, b: tuple(sorted((side(a), side(b))))
        top = HULL.plate('shell', front, 0.156, *span(2, 66), pale, thick=0.006, r=0.016, soft=0.0022, long=(16, 10), rings=8, closed=True)
        cut(top, *[HULL.plate('slot', y - 0.0026, y + 0.0026, *span(12, 27), dark, lift=0.008, thick=0.024, r=0.0026, soft=0.0002, long=(1, 8), corner=4, rings=2, closed=True) for y in (-0.030, -0.018, -0.006, 0.006)])
        HULL.plate('under', lambda a: -0.040 - 0.018 * abs(math.cos(a)), 0.150, *span(-58, -1.0), pale, thick=0.006, r=0.016, soft=0.0022, long=(14, 8), rings=7)
        for y, a in ((0.138, 12), (0.138, 56), (-0.052, 12), (-0.066, 57), (0.132, -12), (-0.036, -14)):
            a = math.radians(side(a))
            bolt(HULL.spot(y, a, 0.0003), HULL.spot(y, a, 1) - HULL.spot(y, a, 0), 0.0036, head, dark, 0.0009, y * 40 + a)
        # 溝の両側の、細い縁どり
        HULL.plate('rail', -0.074, 0.110, *span(68.2, 72.5), dark, lift=-0.003, thick=0.006, r=0.003, soft=0.001, long=(16, 2), corner=3, rings=3)
    HULL.plate('belly', -0.030, 0.118, -117, -63, dark, lift=-0.002, thick=0.006, r=0.014, soft=0.0016, long=(12, 8), rings=5)
    # うしろの蓋：輪・くぼんだ黒い盤・残りの力を見せる 3 つの目盛り
    back = (0, 1, 0)
    turned('rim', rolled(0.0665, 0.150, 0.1655, 0.003, inner=0.0530), metal, way=back)
    turned('cap', [(0.0535, 0.150), (0.0535, 0.1635), (0.0500, 0.1690), (0.0420, 0.1722), (0.0405, 0.1700), (0, 0.1700)], pale, way=back)
    turned('face', [(0.0398, 0.1690), (0.0390, 0.1712), (0.0300, 0.1745), (0.0150, 0.1762), (0, 0.1766)], dark, way=back)


def lamp(pale, dark, metal, amber, glow, glass):
    """背中の溝：放熱板の上に、光る管を寝かせる"""
    a, b = Vector((0, 0.092, 0.0925)), Vector((0, -0.082, 0.0795))
    way = (b - a).normalized()
    long = (b - a).length
    CORE.plate('tray', -0.086, 0.118, 69, 111, metal, lift=0.0005, thick=0.004, r=0.006, soft=0.001, long=(16, 8), rings=3)
    for i in range(13):
        y = 0.074 - i * 0.0118
        top = a.lerp(b, (0.092 - y) / 0.174).z
        slab('fin', (-0.0285, y - 0.0013, 0.060), (0.0285, y + 0.0013, top - 0.004), dark, 0.0007)
    turned('glass', [(0.0170, 0), (0.0185, 0.002), (0.0185, long - 0.002), (0.0170, long)], glass, a, way, 40)
    turned('heart', [(0.0052, 0.006), (0.0082, 0.014), (0.0092, 0.030), (0.0092, long - 0.030), (0.0082, long - 0.014), (0.0052, long - 0.006)], glow, a, way, 24)
    # 光る芯に、間を空けて巻いた細い針金
    side, turns, n = way.orthogonal().normalized(), 7, 7 * 18
    up = way.cross(side)
    pipe('spiral', [a + way * (0.010 + (long - 0.020) * k / n) + (side * math.cos(k / 18 * TAU) + up * math.sin(k / 18 * TAU)) * 0.0122 for k in range(n + 1)], 0.0011, metal, 6)
    for t, wide in ((0.0, 0.010), (0.335, 0.007), (0.665, 0.007), (1.0, 0.010)):
        spot = a.lerp(b, t)
        turned('band', rolled(0.0232, -wide, wide, 0.0016, inner=0.0182 if 0 < t < 1 else 0), metal if 0 < t < 1 else dark, spot, way, 40)
        turned('line', rolled(0.0238, -0.0016, 0.0016, 0.0006, inner=0.0225), amber if 0 < t < 1 else metal, spot, way, 40)
        for s in (-1, 1):
            slab('foot', (s * 0.0245 - 0.0045, spot.y - wide * 0.9, spot.z - 0.020), (s * 0.0245 + 0.0045, spot.y + wide * 0.9, spot.z + 0.001), metal, 0.0018)
    # 管のうしろを受ける白い箱と、前から首へもぐる 2 本の管
    HULL.plate('seat', 0.104, 0.146, 71, 109, pale, lift=0.0085, thick=0.024, r=0.010, soft=0.0036, long=(8, 8), rings=5)
    for s in (-1, 1):
        bolt(HULL.spot(0.125, math.radians(90 + s * 13), 0.0088), (0, 0, 1), 0.0032, metal, dark, 0.0009, s)
        pipe('feed', smooth([b + Vector((s * 0.008, 0.002, 0.002)), b + Vector((s * 0.012, -0.022, -0.001)), Vector((s * 0.017, -0.128, 0.067)), Vector((s * 0.019, -0.156, 0.054))]), 0.0052, dark, 12)
        turned('nut', rolled(0.0075, -0.006, 0.006, 0.0015), metal, b + Vector((s * 0.0105, -0.016, 0.0005)), (0, -1, -0.05), 6)


def neck(pale, dark, metal, rubber, amber, glow):
    """蛇腹の首と、爪を支える輪、奥で光る目"""
    turned('throat', [(0, 0.040), (0.070, 0.040), (0.073, 0.056), (0.066, 0.070), (0.050, 0.078), (0, 0.078)], dark)
    bellows('neck', 0.0600, 0.0520, 0.066, 0.152, 6, 0.0065, rubber)
    for a in (14, 166):
        x, z = math.cos(math.radians(a)), math.sin(math.radians(a))
        at = lambda r, long: (x * r, -long, z * r)
        pipe('rod', [at(0.0705, 0.045), at(0.0610, 0.168)], 0.0042, metal, 14)
        pipe('sleeve', [at(0.0702, 0.050), at(0.0672, 0.098)], 0.0070, dark, 14)
        turned('nut', rolled(0.0082, -0.004, 0.004, 0.001), metal, at(0.0671, 0.099), (0, -1, 0), 20)
    turned('collar', rolled(0.0610, 0.150, 0.184, 0.0045, 4, 0.0440), pale)
    turned('stripe', rolled(0.0616, 0.1625, 0.1665, 0.0006, 2, 0.0600), amber)
    turned('flange', rolled(0.0560, 0.182, 0.1905, 0.0015, inner=0.0360), metal)
    turned('mouth', [(0.0480, 0.186), (0.0465, 0.199), (0.0420, 0.2045), (0.0340, 0.2050), (0.0290, 0.1990), (0.0270, 0.1900), (0, 0.1890)], dark)
    turned('eye', [(0.0262, 0.190), (0.0250, 0.2000), (0.0190, 0.2065), (0.0100, 0.2100), (0, 0.2110)], glow, sides=40)
    for i in range(9):
        a = i / 9 * TAU
        bolt((math.cos(a) * 0.0415, -0.2046, math.sin(a) * 0.0415), (0, -1, 0), 0.0022, metal, dark, 0.0008, a)


def claw(angle, long, pale, dark, metal, amber, rubber, glow):
    """1 本の爪：付け根の箱・2 枚の腕・肘・先の指。long は、指の長さ（耳になる上の 2 本を長くする）"""
    a = math.radians(angle)
    out, side = Vector((math.cos(a), 0, math.sin(a))), Vector((-math.sin(a), 0, math.cos(a)))
    at = lambda r, y, s=0.0: out * r + Vector((0, -y, 0)) + side * s
    limb('hinge', [at(0.0600, 0.146), at(0.0655, 0.162), at(0.0665, 0.180), at(0.0610, 0.195)], [(0.024, 0.012), (0.031, 0.017), (0.031, 0.019), (0.025, 0.014)], pale, side, 0.32, 4)
    root, elbow = at(0.0665, 0.194), at(0.0985, 0.243)
    pipe('pin', [root - side * 0.0185, root + side * 0.0185], 0.0062, metal, 18)
    for s in (-1, 1):
        turned('knob', rolled(0.0088, 0.0165, 0.0205, 0.0012), amber, root, side * s, 28)
        limb('link', [root + side * s * 0.0118, (root + elbow) / 2 + side * s * 0.0118 + out * 0.004, elbow + side * s * 0.0118], [(0.0044, 0.0185), (0.0044, 0.0140), (0.0044, 0.0170)], dark, side, 0.3)
        turned('knob', rolled(0.0108, 0.0125, 0.0178, 0.0018), pale, elbow, side * s, 28)
        turned('stud', rolled(0.0040, 0.0170, 0.0190, 0.0006), metal, elbow, side * s, 16)
    pipe('ram', [root.lerp(elbow, 0.08) - out * 0.002, root.lerp(elbow, 0.62)], 0.0050, dark, 14)
    pipe('ram', [root.lerp(elbow, 0.55), elbow], 0.0028, metal, 12)
    pipe('pin', [elbow - side * 0.0150, elbow + side * 0.0150], 0.0056, metal, 18)
    # 指：付け根は細く、真ん中がいちばん広く、先は丸い（兔の耳）
    line = lambda t: at(0.0985 + 0.0265 * math.sin(min(1, t * 1.18) * math.pi * 0.62) - 0.047 * max(0, t - 0.42) ** 1.6 * 2.3, 0.243 + long * t)
    wide = lambda t: 0.0130 + 0.0185 * math.sin(min(1, 0.12 + t * 0.94) * math.pi) ** 0.8
    deep = lambda t: 0.0135 - 0.0070 * t
    steps = [i / 12 for i in range(13)]
    limb('finger', [line(t) for t in steps], [(wide(t), deep(t)) for t in steps], dark, side, 0.42, 4)
    over = [0.10 + 0.80 * i / 10 for i in range(11)]
    # 指の外側の白い覆いと、内側で光る細い筋
    face = lambda t, h: line(t) + (side.cross(line(min(1, t + 0.02)) - line(max(0, t - 0.02)))).normalized() * h
    turn = 1 if (face(0.5, 1) - line(0.5)).dot(out) > 0 else -1
    limb('cover', [face(t, turn * (deep(t) / 2 + 0.0008)) for t in over], [(wide(t) * 0.80, 0.0052) for t in over], pale, side, 0.46, 4)
    limb('strip', [face(t, -turn * (deep(t) / 2 - 0.0004)) for t in over[2:]], [(0.0050, 0.0022)] * 9, glow, side, 0.4, 2)
    tip = line(0.55)
    bolt(face(0.16, turn * (deep(0.16) / 2 + 0.0034)), out * 1.0 + Vector((0, 0.35, 0)), 0.0026, metal, dark, 0.0008, 0.4)
    return elbow, side, out, tip


def cables(ends, dark, metal, amber):
    """外板の前のふちから、爪の肘へわたる線"""
    for k, ((elbow, side, out, _), angle) in enumerate(zip(ends, (50, 130, -90))):
        for s in ((1, -1) if angle < 0 else (1,) if angle > 90 else (-1,)):
            a = math.radians(angle - s * (11 if angle > 0 else 24))
            begin = HULL.spot(-0.060 if angle > 0 else -0.034, a, -0.006)
            finish = elbow + side * s * 0.0085 + Vector((0, 0.008, 0)) + out * 0.004
            line = smooth([begin + Vector((0, 0.014, 0)), begin + Vector((0, -0.012, 0)) + out * 0.004, begin.lerp(finish, 0.42) + out * 0.022, begin.lerp(finish, 0.80) + out * 0.014, finish], 6)
            pipe('cable', line, 0.0036, dark, 10)
            pipe('sleeve', line[2:7], 0.0056, metal, 12)
            pipe('sleeve', line[-6:-2], 0.0050, amber if k < 2 else metal, 12)


def grip(dark, metal, rubber, amber):
    x = Vector((1, 0, 0))
    limb('grip', [(0, 0.026, -0.080), (0, 0.034, -0.110), (0, 0.040, -0.150), (0, 0.047, -0.190), (0, 0.050, -0.205)], [(0.044, 0.052), (0.036, 0.042), (0.037, 0.045), (0.036, 0.042), (0.038, 0.046)], rubber, x, 0.42, 4)
    for i in range(6):
        t = i / 5
        limb('ridge', [(-0.0150, 0.0135 + 0.012 * t, -0.112 - 0.066 * t), (0.0150, 0.0135 + 0.012 * t, -0.112 - 0.066 * t)], [(0.0046, 0.008)] * 2, dark, (0, 0, 1), 0.4, 2, 2)
    limb('trigger', [(0, 0.006, -0.090), (0, 0.000, -0.105), (0, 0.004, -0.120)], [(0.012, 0.007), (0.012, 0.007), (0.010, 0.005)], amber, x, 0.4)
    pipe('guard', smooth([(0, -0.030, -0.088), (0, -0.040, -0.110), (0, -0.026, -0.138), (0, 0.016, -0.143)]), 0.0042, metal, 10)


def opener():
    pale = painted('shell', (0.74, 0.75, 0.75), 0.30, dirty=0.42, vary=0.02, mottle=0.05, radius=0.0016, amount=0.35, reach=0.012, scale=3.0)
    dark = painted('frame', (0.030, 0.032, 0.036), 0.40, 0.15, amount=0.4, radius=0.0012, reach=0.012, scale=3.0)
    rubber = painted('rubber', (0.020, 0.021, 0.023), 0.72, 0.0, under=(0.05, 0.05, 0.055), under_metal=0.0, amount=0.3, radius=0.002, reach=0.010, scale=3.0)
    metal = painted('steel', (0.33, 0.345, 0.36), 0.30, 0.9, under=(0.62, 0.62, 0.62), amount=0.45, radius=0.0012, reach=0.010, scale=3.0)
    amber = painted('amber', (0.80, 0.25, 0.03), 0.38, amount=0.35, radius=0.0012, reach=0.010, scale=3.0)
    ink = painted('ink', (0.045, 0.048, 0.055), 0.42, amount=0.2, radius=0.001, scale=3.0)
    glow = shining('OpenerGlow', (1.0, 0.20, 0.015))
    glass = plain('OpenerGlass', (0.92, 0.95, 0.98), 0.06, 0.0, clear=0.20)
    CORE.plate('core', -0.060, 0.150, 0, 359.99, dark, thick=0.001, r=0.0001, soft=0.0001, long=(10, 30), corner=1, rings=5)
    shells(pale, dark, metal, metal)
    lamp(pale, dark, metal, amber, glow, glass)
    neck(pale, dark, metal, rubber, amber, glow)
    ends = [claw(a, long, pale, dark, metal, amber, rubber, glow) for a, long in ((56, 0.176), (124, 0.176), (270, 0.138))]
    cables(ends, dark, metal, amber)
    grip(dark, metal, rubber, amber)
    # うしろの蓋の目盛り（3 つの弧）と、外板の兔の印
    for i in range(3):
        a0 = math.radians(205 + i * 46)
        arc = [(math.cos(a0 + k / 8 * 0.62) * 0.0295, 0.1748, math.sin(a0 + k / 8 * 0.62) * 0.0295) for k in range(9)]
        pipe('mark', arc, 0.0021, glow, 8)
    turned('stud', rolled(0.0075, 0.1740, 0.1790, 0.0015), metal, way=(0, 1, 0), sides=28)
    for at, turn in ((36, 0.0), (144, 0.0)):
        for one in (oval(0.0102, 0.0130), oval(0.0128, 0.0040, -0.0208, 0.0062, 0.10), oval(0.0120, 0.0040, -0.0160, -0.0118, 0.75)):
            sticker(one, 0.070, at, ink, turn=turn)


if __name__ == '__main__':
    start()
    craft('opener', opener, 2048, ((165, 34), (40, 18), (-150, 30), (0, 5)), angle=40, shade=0.6, far=0.12)
