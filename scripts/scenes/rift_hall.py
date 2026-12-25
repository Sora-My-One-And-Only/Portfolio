"""
青の陣地の広場（リーグ・オブ・レジェンドの世界の、表紙とお礼）。ほかの人の素材は使わず、ぜんぶ式と手で組む。
厚塗りの絵に見せるため、石は「くぼみを暗く、角を明るく」塗り、面ごとに色を散らす。
使い方: blender -b --factory-startup -P scripts/scenes/rift_hall.py -- 横の画素数 書き出し先.exr [サンプル数]
書き出した .exr（色・奥行き・部品の番号）は、scripts/make-rift-art.py が絵に仕上げる
"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mathutils import Vector

import ink
import kit
from hextech import GLOW, LEAFY, SOLID, blocks, bow, crystal, gem, lathe, painted, sweep, tag, wedges
from kit import lamp, mesh

wide, out, *rest = kit.arguments()
wide = int(wide)
kit.start()
random.seed(12)

STONE = painted('stone', (0.016, 0.034, 0.055), (0.150, 0.180, 0.205), (0.42, 0.46, 0.46), 0.8)
PALE = painted('pale', (0.030, 0.050, 0.070), (0.285, 0.300, 0.295), (0.74, 0.70, 0.58), 0.75, vary=0.22)
FLOOR = painted('floor', (0.016, 0.030, 0.042), (0.190, 0.200, 0.195), (0.52, 0.50, 0.42), 0.6, edge=0.04, vary=0.42)
SLATE = painted('slate', (0.006, 0.014, 0.034), (0.022, 0.060, 0.125), (0.16, 0.30, 0.44), 0.42, vary=0.3)
GOLD = painted('gold', (0.120, 0.050, 0.012), (0.760, 0.420, 0.110), (1.00, 0.86, 0.52), 0.32, 0.85, edge=0.03, vary=0.15)
CLOTH = painted('cloth', (0.010, 0.020, 0.060), (0.030, 0.085, 0.260), (0.12, 0.26, 0.55), 0.9, vary=0.1)
EARTH = painted('earth', (0.040, 0.045, 0.030), (0.170, 0.155, 0.090), (0.40, 0.36, 0.20), 0.95)
TURF = painted('turf', (0.010, 0.045, 0.030), (0.070, 0.190, 0.060), (0.24, 0.42, 0.12), 0.95, grain=(0.6, 0.6, 0.6))
LEAF = painted('leaf', (0.006, 0.045, 0.042), (0.040, 0.200, 0.095), (0.26, 0.52, 0.16), 0.9, edge=0.10, vary=0.45, grain=(0.5, 0.5, 0.5))
PINE = painted('pine', (0.004, 0.030, 0.045), (0.018, 0.120, 0.105), (0.13, 0.38, 0.23), 0.9, edge=0.10, vary=0.40, grain=(0.5, 0.5, 0.5))
BLADE = painted('blade', (0.008, 0.060, 0.030), (0.075, 0.300, 0.070), (0.42, 0.66, 0.20), 0.9, edge=0.02, vary=0.45)
BARK = painted('bark', (0.018, 0.015, 0.020), (0.105, 0.070, 0.055), (0.32, 0.22, 0.15), 0.95, grain=(3, 3, 0.8))
GEM = crystal('gem', (0.003, 0.060, 0.26), (0.28, 0.86, 1.00), 1.55)
RUNE = crystal('rune', (0.03, 0.42, 0.72), (0.30, 0.92, 1.00), 1.9)


# ---- 地面：道と、円い広場 ----
bumps = kit.Hills(4, (0.16, 0.5), (0.45, 0.18), (1.2, 0.05))


def road(y):
    """道の半分の幅"""
    return 2.6 + 0.35 * math.sin(y * 0.5) + max(0, -y - 9) * 0.10


def high(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    out_ = np.clip((np.abs(x) - 3.0) / 6, 0, 1)
    ring = np.clip((np.hypot(x, y) - 7.4) / 3, 0, 1)
    return (bumps(x, y) * 0.9 + 0.55) * np.minimum(out_ * 1.5, 1) * ring - 0.10 + np.clip((np.abs(x) - 11) / 14, 0, 1) ** 1.3 * 5 * ring


tag(kit.terrain('turf', high, (-46, 46, -16, 60), (260, 200), TURF), SOLID)
stones = []
y = -15.0
while y < -5.6:
    deep = random.uniform(0.62, 0.95)
    x = -road(y) + random.uniform(-0.3, 0.2)
    while x < road(y):
        w = random.uniform(0.6, 1.35)
        stones.append(((x + w / 2, y + random.uniform(-0.06, 0.06), -0.12 + random.uniform(-0.035, 0.035)), (w - 0.07, deep - 0.07, 0.34), random.uniform(-0.05, 0.05), (random.uniform(-0.03, 0.03), random.uniform(-0.03, 0.03))))
        x += w
    y += deep
blocks('road', stones, FLOOR, 0.045)
for r0, r1, count, z in ((3.3, 4.15, 22, -0.16), (4.15, 5.2, 26, -0.18), (5.2, 6.1, 34, -0.2), (6.1, 7.2, 38, -0.22)):
    wedges('plaza', r0, r1, count, z, 0.26, FLOOR, start=random.random(), round_=0.04, uneven=0.025)
# 石の輪のあいだに、青く光る溝と金の輪
wedges('groove', 5.14, 5.26, 60, -0.05, 0.10, RUNE, gap=0.16, round_=0.0, uneven=0, part=GLOW)
wedges('rim', 7.2, 7.5, 40, -0.2, 0.42, PALE, round_=0.05)

# ---- 真ん中の台：段になった石と、標志を抱く金の爪 ----
lathe('step', [(3.35, -0.1), (3.35, 0.30), (3.18, 0.38)], 16, PALE, turn=math.pi / 16)
lathe('step', [(2.75, 0.30), (2.75, 0.72), (2.60, 0.80)], 16, STONE, turn=math.pi / 16)
lathe('trim', [(2.82, 0.56), (2.86, 0.62), (2.82, 0.68)], 16, GOLD, turn=math.pi / 16, round_=0.012)
lathe('step', [(2.15, 0.70), (2.05, 1.20), (1.80, 1.36), (1.45, 1.40)], 8, SLATE, turn=math.pi / 8)
lathe('trim', [(2.16, 1.02), (2.22, 1.12), (2.10, 1.20)], 8, GOLD, turn=math.pi / 8, round_=0.012)
lathe('bowl', [(1.30, 1.34), (1.46, 1.52), (1.20, 1.56)], 8, GOLD, turn=math.pi / 8, round_=0.02)
gem((0, 0, 1.55), 0.95, 0.55, 0.4, GEM, 8)
for k in range(8):
    a = math.pi / 8 + math.tau * (k + 0.5) / 8
    c, s = math.cos(a), math.sin(a)
    gem((2.0 * c, 2.0 * s, 0.98), 0.13, 0.22, 0.22, GEM, 4, a)
for a, big in ((-0.26, 1.16), (math.pi + 0.26, 1.16), (0.66, 0.98), (math.pi - 0.66, 0.98)):
    c, s = math.cos(a), math.sin(a)
    at = lambda r, z: (r * c * big, r * s * big, z * big)
    side = (-s, c, 0)
    spine = [(*at(2.3, 0.5), 0.46, 0.40), (*at(3.15, 1.3), 0.50, 0.36), (*at(3.62, 2.8), 0.44, 0.30), (*at(3.45, 4.5), 0.34, 0.24), (*at(2.85, 6.0), 0.20, 0.15), (*at(2.25, 6.9), 0.03, 0.03)]
    sweep('claw', bow(spine, 18), SLATE, 0.03, side=side)
    # 外側に沿う、金の縁
    edge = [(*at(2.55, 0.35), 0.13, 0.26), (*at(3.52, 1.15), 0.13, 0.24), (*at(4.02, 2.8), 0.11, 0.20), (*at(3.78, 4.6), 0.09, 0.16), (*at(3.05, 6.2), 0.06, 0.10), (*at(2.28, 7.2), 0.01, 0.02)]
    sweep('gilt', bow(edge, 18), GOLD, 0.014, side=side)
    for u, r, w in ((1.15, 3.02, 0.62), (2.35, 3.55, 0.60), (4.0, 3.56, 0.47)):
        blocks('band', [(at(r, u), (w * 1.35 * big, 0.92 * w * 1.35 * big, 0.10 * big), a, (0, (0.62, 0.22, -0.18)[(1.15, 2.35, 4.0).index(u)]))], GOLD, 0.02, 0)
    for u, r in ((1.9, 3.30), (3.3, 3.42), (4.6, 3.10)):
        gem(at(r - 0.36, u), 0.15 * big, 0.36 * big, 0.36 * big, RUNE, 4, a)


# ---- 砦の塔 ----
def tower(x, y, big=1.0, face=0.0):
    group = []
    p = lambda z: (x, y, z * big)
    lathe('foot', [(1.75 * big, -0.4), (1.70 * big, 0.5 * big), (1.45 * big, 0.75 * big)], 8, PALE, (x, y, 0), face)
    lathe('trim', [(1.50 * big, 0.72 * big), (1.58 * big, 0.84 * big), (1.44 * big, 0.95 * big)], 8, GOLD, (x, y, 0), face, 0.015)
    # 胴は、大きな石を少しずつずらして積む
    z = 0.92
    for i, (r0, r1, tall) in enumerate(((1.28, 1.18, 0.95), (1.14, 1.05, 0.95), (1.02, 0.95, 0.90), (0.94, 0.90, 0.85))):
        lathe('shaft', [(r0 * big, z * big), (r1 * big, (z + tall - 0.05) * big)], 8, STONE if i % 2 else PALE, (x, y, 0), face, 0.05)
        z += tall
    lathe('trim', [(0.95 * big, z * big), (1.10 * big, (z + 0.14) * big), (0.98 * big, (z + 0.26) * big)], 8, GOLD, (x, y, 0), face, 0.015)
    lathe('head', [(0.92 * big, (z + 0.2) * big), (1.42 * big, (z + 0.85) * big), (1.46 * big, (z + 1.10) * big), (1.05 * big, (z + 1.24) * big)], 8, SLATE, (x, y, 0), face, 0.04)
    lathe('trim', [(1.44 * big, (z + 0.96) * big), (1.55 * big, (z + 1.06) * big), (1.44 * big, (z + 1.16) * big)], 8, GOLD, (x, y, 0), face, 0.015)
    for k in range(4):
        a = face + math.pi / 8 + math.tau * (k + 0.0) / 4 + math.pi / 4
        c, s = math.cos(a), math.sin(a)
        at = lambda r, h: (x + r * c * big, y + r * s * big, (z + h) * big)
        side = (-s, c, 0)
        sweep('fin', bow([(*at(1.28, 0.7), 0.24 * big, 0.20 * big), (*at(1.62, 1.6), 0.26 * big, 0.18 * big), (*at(1.48, 2.6), 0.17 * big, 0.12 * big), (*at(0.95, 3.5), 0.02, 0.02)], 12), STONE, 0.02, side=side)
        sweep('gilt', bow([(*at(1.48, 0.7), 0.07 * big, 0.13 * big), (*at(1.86, 1.6), 0.07 * big, 0.12 * big), (*at(1.66, 2.7), 0.05 * big, 0.08 * big), (*at(0.94, 3.72), 0.01, 0.01)], 12), GOLD, 0.01, side=side)
        # 胴の角に沿う、金の帯と、縦の光る溝
        b = face + math.tau * (k * 2 + 1) / 8 + math.pi / 8
        c, s = math.cos(b), math.sin(b)
        blocks('slot', [((x + 1.10 * c * big, y + 1.10 * s * big, 2.35 * big), (0.10 * big, 0.12 * big, 1.35 * big), b, (0, -0.06))], RUNE, 0.0, 0, GLOW)
        blocks('frame', [((x + 1.05 * c * big, y + 1.05 * s * big, 2.35 * big), (0.16 * big, 0.34 * big, 1.70 * big), b, (0, -0.06))], GOLD, 0.02, 0)
    gem(p(z + 2.05), 0.62 * big, 1.15 * big, 0.95 * big, GEM, 6, 0.3)
    light = lamp('POINT', 260 * big, (0.25, 0.80, 1.0), (x, y - 0.9, (z + 2.1) * big), (x, y, 0), 0.5)
    return light


tower(-8.9, 1.2, 1.08, 0.22)
tower(8.9, 1.2, 1.08, -0.22)
tower(-8.2, 17.5, 0.9, 0.1)
tower(8.2, 17.5, 0.9, -0.1)

# ---- うしろの、崩れた石の壁と垂れ幕 ----
for turn in (-1, 1):
    for k in range(7):
        a = math.pi / 2 + turn * (0.36 + k * 0.155)
        r = 13.6
        x, y = r * math.cos(a), r * math.sin(a) - 1.5
        tall = 4.6 + 1.1 * math.sin(k * 2.3) - k * 0.12
        parts = []
        z = -0.2
        while z < tall:
            h = random.uniform(0.62, 0.85)
            for i in range(2):
                parts.append(((x + math.cos(a + math.pi / 2) * (i - 0.5) * 1.06, y + math.sin(a + math.pi / 2) * (i - 0.5) * 1.06, z + h / 2), (1.05 + random.uniform(-0.12, 0.05), 1.0, h - 0.04), a + math.pi / 2, (0, 0)))
            z += h
        blocks('wall', parts, STONE, 0.06, 0.035)
        if k in (1, 4):
            q = a + math.pi / 2
            fx, fy = x - math.cos(a) * 0.62, y - math.sin(a) * 0.62
            rows = []
            for i in range(13):
                u = i / 12
                row = []
                for j in range(9):
                    v = j / 8 * 2 - 1
                    down = u * 3.1 + (0.45 * (1 - abs(v)) if i == 12 else 0)
                    wave = 0.07 * math.sin(v * 4.5 + u * 2.4 + k)
                    row.append((fx + math.cos(q) * v * 0.72 - math.cos(a) * wave, fy + math.sin(q) * v * 0.72 - math.sin(a) * wave, 4.0 - down))
                rows.append(row)
            flat = [p for row in rows for p in row]
            faces = [(i * 9 + j, i * 9 + j + 1, i * 9 + 10 + j, i * 9 + 9 + j) for i in range(12) for j in range(8)]
            tag(mesh('banner', flat, faces, [CLOTH], smooth=True), SOLID)
            blocks('pole', [((fx, fy, 4.05), (1.75, 0.12, 0.12), q, (0, 0))], GOLD, 0.03, 0)
            gem((fx - math.cos(a) * 0.14, fy - math.sin(a) * 0.14, 2.9), 0.30, 0.52, 0.52, GOLD, 4, a, SOLID)


# ---- 木・茂み・草 ----
def clump(where, size, mat, squash=0.72, part=LEAFY):
    """葉のかたまり。小さな葉の面を、球の表面に重ねて置く"""
    count = int(170 * max(0.6, size))
    verts, faces = [], []
    for _ in range(count):
        a, b = random.random() * math.tau, math.acos(random.uniform(-0.75, 1))
        n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)))
        p = Vector(where) + Vector((n.x, n.y, n.z * squash)) * size * random.uniform(0.80, 1.04)
        u = n.cross(Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-0.4, 1)))).normalized()
        v = (n.cross(u) + n * random.uniform(-0.55, 0.15) + Vector((0, 0, -0.35))).normalized()
        s = random.uniform(0.17, 0.30) * size ** 0.5
        base = len(verts)
        verts += [tuple(p - v * s * 0.2), tuple(p + u * s * 0.55 + v * s * 0.6), tuple(p + v * s * 1.7 - n * s * 0.25), tuple(p - u * s * 0.55 + v * s * 0.6)]
        faces.append((base, base + 1, base + 2, base + 3))
    made = tag(mesh('clump', verts, faces, [mat]), part)
    rows, m = [], 14
    for i in range(8):
        t = math.pi * i / 7
        rows.append([tuple(Vector(where) + Vector((math.sin(t) * math.cos(q), math.sin(t) * math.sin(q), math.cos(t) * squash)) * size * 0.84) for q in np.linspace(0, math.tau, m + 1)])
    tag(mesh('core', [p for row in rows for p in row], [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(7) for j in range(m)], [mat], smooth=True), part)
    return made


def tree(x, y, size, mat=LEAF):
    z = float(high(x, y))
    lean = random.uniform(-0.3, 0.3)
    top = 3.4 * size
    tag(kit.tube('trunk', [((x, y, z - 0.4), 0.34 * size), ((x + lean * 0.3, y, z + top * 0.4), 0.24 * size), ((x + lean, y, z + top), 0.13 * size)], BARK, 9), SOLID)
    for k in range(9):
        a, d, h = random.random() * math.tau, random.uniform(0.2, 1.0) * size * 1.25, random.uniform(0.72, 1.5)
        clump((x + lean + math.cos(a) * d, y + math.sin(a) * d, z + top * h), random.uniform(0.72, 1.12) * size * (1.25 - 0.35 * h), mat)


def pine(x, y, size):
    z = float(high(x, y))
    tag(kit.tube('trunk', [((x, y, z - 0.3), 0.20 * size), ((x, y, z + 4.6 * size), 0.05 * size)], BARK, 7), SOLID)
    verts, faces = [], []
    for layer in range(9):
        lo, r = z + (0.9 + 0.50 * layer) * size, (1.55 - 0.155 * layer) * size
        for k in range(20):
            a = math.tau * (k + random.random()) / 20
            c, s = math.cos(a), math.sin(a)
            w = r * random.uniform(0.24, 0.34)
            far = r * random.uniform(0.82, 1.08)
            base = len(verts)
            verts += [(x, y, lo + 0.62 * size), (x + c * far * 0.62 - s * w, y + s * far * 0.62 + c * w, lo + 0.22 * size), (x + c * far, y + s * far, lo - 0.20 * size), (x + c * far * 0.62 + s * w, y + s * far * 0.62 - c * w, lo + 0.22 * size)]
            faces.append((base, base + 1, base + 2, base + 3))
    tag(mesh('pine', verts, faces, [PINE]), LEAFY)


def brush(x, y, size, blades=46):
    """茂み（隠れられる背の高い草）"""
    z = float(high(x, y)) - 0.05
    verts, faces = [], []
    for _ in range(blades):
        a, d = random.random() * math.tau, random.uniform(0, 0.55) * size
        px, py = x + math.cos(a) * d, y + math.sin(a) * d * 0.6
        b, tall, w = random.random() * math.tau, random.uniform(0.7, 1.25) * size, random.uniform(0.035, 0.065) * size
        bend = random.uniform(0.15, 0.55) * size
        c, s = math.cos(b), math.sin(b)
        base = len(verts)
        for u in (0, 0.4, 0.75, 1.0):
            k = w * (1 - u) ** 0.6 * (1.15 if u else 0.8)
            qx, qy, qz = px + c * bend * u * u, py + s * bend * u * u, z + tall * (u - 0.18 * u * u)
            verts += [(qx - s * k, qy + c * k, qz), (qx + s * k, qy - c * k, qz)]
        faces += [(base + i * 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2) for i in range(3)]
    tag(mesh('brush', verts, faces, [BLADE]), LEAFY)


for x, y, s in ((-12.6, 1.5, 1.25), (-16.5, 5.0, 1.5), (-12.6, 14.5, 1.35), (-17.5, 13.0, 1.6), (-5.6, 25, 1.4), (-22, 2, 1.7), (-14, 21, 1.8)):
    tree(x, y, s)
    tree(-x + random.uniform(-1, 1), y + random.uniform(-1, 1), s * random.uniform(0.9, 1.1))
for _ in range(70):
    side = random.choice((-1, 1))
    y = random.uniform(13, 44)
    pine(side * random.uniform(3.5 + (y - 13) * 0.12, 26), y, random.uniform(1.2, 2.3))
# 遠くの森。奥の列ほど背が高く、かすむ
for y, count, wide_ in ((46, 34, 40), (56, 40, 52), (68, 44, 64)):
    for k in range(count):
        x = (k + random.uniform(-0.3, 0.3)) / (count - 1) * 2 * wide_ - wide_
        if abs(x) > 5 + (y - 46) * 0.1:
            pine(x, y + random.uniform(-3, 3), random.uniform(2.0, 3.3) * (1 + 0.012 * min(abs(x), 40)))
for x, y, s in ((-5.0, -8.6, 1.05), (-6.1, -7.4, 1.25), (-4.4, -10.4, 0.9), (-9.6, -4.4, 1.15), (-10.6, -2.2, 1.2), (-5.4, -11.4, 1.0), (-10.4, 3.4, 1.2), (-7.4, 7.0, 1.0)):
    for sx in (1, -1):
        for _ in range(3):
            brush(x * sx + random.uniform(-0.6, 0.6), y + random.uniform(-0.5, 0.5), s * random.uniform(0.8, 1.15))
# 道のふちの、崩れた石
edge = []
for _ in range(46):
    y = random.uniform(-14, -6)
    side = random.choice((-1, 1))
    s = random.uniform(0.18, 0.55)
    x = side * (road(y) + random.uniform(0.0, 1.0))
    edge.append(((x, y, float(high(x, y)) + s * 0.1), (s, s * random.uniform(0.7, 1.2), s * 0.8), random.random() * 3, (random.uniform(-0.3, 0.3), random.uniform(-0.3, 0.3))))
blocks('rubble', edge, STONE, 0.05, 0.05)

# ---- 遠くの山 ----
for far, tall, seed, tint in ((62, 15, 3, (0.07, 0.16, 0.24)), (95, 27, 8, (0.12, 0.25, 0.34))):
    ridge = kit.Hills(seed, (0.05, 0.6), (0.13, 0.3), (0.36, 0.13))
    xs = np.linspace(-80, 80, 260)
    tops = (ridge(xs, np.zeros(260)) + 0.9) * tall * (0.35 + 0.65 * np.clip(np.abs(xs) / 34, 0, 1))
    verts = [(x, far, -2) for x in xs] + [(x, far + 6, t) for x, t in zip(xs, tops)]
    tag(mesh('peak', verts, [(i, i + 1, 261 + i, 260 + i) for i in range(259)], [kit.material('peak', tint, 1.0)]), SOLID)

# ---- 光：左の奥からの日ざしと、青い空の照り返し ----
kit.sky(((0.0, (0.98, 0.82, 0.55)), (0.10, (0.62, 0.74, 0.68)), (0.30, (0.22, 0.47, 0.60)), (1.0, (0.04, 0.15, 0.32))), 0.42)
sun = lamp('SUN', 5.6, (1.0, 0.78, 0.46), (-12, 7, 13), (0, 0, 0), math.radians(1.6))
lamp('AREA', 620, (0.35, 0.68, 1.0), (7, -13, 12), (0, 0, 2), 9)
lamp('POINT', 520, (0.25, 0.85, 1.0), (0, -0.2, 3.0), (0, 0, 0), 0.8)

height = round(wide * 9 / 16)
ink.lens((0, -17.2, 2.5), (0, 0, 4.0), 31, (wide, height))
ink.film(out, int(rest[0]) if rest else 64)
