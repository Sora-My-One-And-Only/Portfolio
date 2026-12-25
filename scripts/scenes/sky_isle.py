"""
雲の海に浮かぶ島（碧の空の世界）。ほかの人の素材は使わず、ぜんぶ式と手で組む。
使い方: blender -b --factory-startup -P scripts/scenes/sky_isle.py -- 種類 横の画素数 書き出し先
  種類: town（城と港町）・mill（風車と畑）・ruin（遺跡と大樹）・rock（小さな岩）
"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from mathutils import Vector

import ink
import kit
from kit import lamp, material, mesh, tube

kind, wide, out = kit.arguments()[:3]
wide = int(wide)
kit.start()
SEED = {'town': 7, 'mill': 21, 'ruin': 33, 'rock': 5}[kind]
random.seed(SEED)
wave = kit.Hills(SEED, (0.22, 0.6), (0.55, 0.28), (1.3, 0.12))
ridge = kit.Hills(SEED + 1, (0.9, 0.5), (2.1, 0.32), (4.6, 0.14))

GRASS = material('grass', (0.20, 0.43, 0.09), 0.9, spots=((0.36, 0.55, 0.12), (0.5, 0.5, 0.5), 0.42, 0.62))
ROCK = material('rock', (0.60, 0.42, 0.27), 0.9, spots=((0.42, 0.27, 0.17), (0.5, 0.5, 2.6), 0.44, 0.62))
WALL = material('wall', (0.86, 0.80, 0.68), 0.8, spots=((0.68, 0.60, 0.48), (1.5, 1.5, 1.5), 0.5, 0.7))
STONE = material('stone', (0.70, 0.67, 0.60), 0.85, spots=((0.50, 0.48, 0.45), (1, 1, 2), 0.45, 0.65))
SLATE = material('slate', (0.055, 0.20, 0.50), 0.6, spots=((0.03, 0.12, 0.34), (2, 2, 6), 0.5, 0.62))
TILE = material('tile', (0.62, 0.21, 0.08), 0.7, spots=((0.45, 0.13, 0.05), (2, 2, 6), 0.5, 0.62))
WOOD = material('wood', (0.30, 0.16, 0.08), 0.8)
LEAF = material('leaf', (0.11, 0.33, 0.07), 0.9, spots=((0.22, 0.47, 0.10), (1.2, 1.2, 1.2), 0.42, 0.62))
PINE = material('pine', (0.05, 0.21, 0.10), 0.9, spots=((0.09, 0.30, 0.13), (1.2, 1.2, 1.2), 0.42, 0.62))
GOLDLEAF = material('goldleaf', (0.78, 0.44, 0.07), 0.9, spots=((0.90, 0.60, 0.14), (1.2, 1.2, 1.2), 0.42, 0.62))
FIELD = material('field', (0.86, 0.63, 0.17), 0.9, spots=((0.70, 0.45, 0.10), (0.4, 6, 1), 0.45, 0.6))
WATER = material('water', (0.62, 0.86, 0.97), 0.3, spots=((0.95, 0.99, 1.0), (5, 5, 0.35), 0.42, 0.58))
PATH = material('path', (0.80, 0.68, 0.46), 0.9)
DOOR = material('door', (0.14, 0.09, 0.07), 0.8)
CLOTH = material('cloth', (0.06, 0.22, 0.60), 0.8)

# 島の輪郭（角度ごとの半径）。横長にする
R = {'town': 10.5, 'mill': 8.5, 'ruin': 8.5, 'rock': 3.6}[kind]
lobes = [(k, random.uniform(0.02, 0.10), random.random() * math.tau) for k in (2, 3, 4, 5, 7)]


def rim(a):
    return R * (1 + sum(s * math.sin(k * a + p) for k, s, p in lobes)) * math.hypot(math.cos(a) * 1.12, math.sin(a) * 0.86)


HILL = {'town': 1.7, 'mill': 1.0, 'ruin': 1.3, 'rock': 0.5}[kind]


def ground(x, y):
    """島の上の高さ"""
    r = math.hypot(x, y) / rim(math.atan2(y, x))
    return float(wave(x, y)) * 0.7 * min(1, max(0, 1 - r) * 3) + HILL * max(0, 1 - r * r) ** 1.2 * (1.2 if kind == 'town' else 1)


# ---- 上の草地 ----
rows, N = [], 200
for r in [*np.linspace(0, 0.965, 24), 0.975, 0.985, 0.993, 1.0]:
    row = []
    for k in range(N + 1):
        a = math.tau * k / N
        d = rim(a) * r
        x, y = d * math.cos(a), d * math.sin(a)
        z = ground(x * 0.999, y * 0.999)
        if r > 0.965:
            hang = 0.55 + 0.45 * max(-0.6, math.sin(a * 23) * 0.6 + math.sin(a * 41 + 1) * 0.5)
            z -= hang * ((r - 0.965) / 0.035) ** 1.4 * (1.5 if kind != 'rock' else 0.8)
            x, y = x * (1 + 0.012 * (r - 0.965) / 0.035), y * (1 + 0.012 * (r - 0.965) / 0.035)
        row.append((x, y, z))
    rows.append(row)


def grid(name, rows, mat, part=0):
    n, m = len(rows), len(rows[0])
    made = mesh(name, [p for row in rows for p in row], [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)], [mat], smooth=True)
    if part:
        made['part'] = part
    return made


grid('grass', rows, GRASS, 1)
# ---- 下の岩。平らな面で削り出した、長さの違う岩がいくつも垂れ下がる ----
DEEP = {'town': 9.5, 'mill': 8.0, 'ruin': 8.6, 'rock': 4.4}[kind]


def crag(name, ring, levels, tip, seed):
    """ring(a) は上の輪郭（x, y, z）。levels は（深さ, 細り方）の列"""
    r = np.random.default_rng(seed)
    n = len(ring)
    verts = [tuple(p) for p in ring]
    top = np.array(ring)
    mid = top.mean(0)
    push = r.uniform(0.86, 1.12, n)
    for depth, narrow in levels:
        push = push * 0.55 + r.uniform(0.84, 1.14, n) * 0.45
        for k in range(n):
            p = mid + (top[k] - mid) * narrow * push[k]
            verts.append((p[0] + (tip[0] - mid[0]) * (1 - narrow), p[1] + (tip[1] - mid[1]) * (1 - narrow), top[k][2] - depth * r.uniform(0.86, 1.14)))
    verts.append(tip)
    faces, last = [], len(levels) * n
    for i in range(len(levels)):
        for k in range(n):
            q, w = i * n + k, i * n + (k + 1) % n
            faces += [(q, w, w + n), (q, w + n, q + n)] if (k + i) % 2 else [(q, w, q + n), (w, w + n, q + n)]
    faces += [(last + k, last + (k + 1) % n, len(verts) - 1) for k in range(n)]
    mesh(name, verts, faces, [ROCK])['part'] = seed % 40 + 5


parts = 40 if kind != 'rock' else 18
edge = []
for k in range(parts):
    a = math.tau * (k + random.uniform(-0.25, 0.25)) / parts
    x, y = rim(a) * math.cos(a), rim(a) * math.sin(a)
    edge.append((x * 1.005, y * 1.005, ground(x, y) * 0.0 - 0.30 + random.uniform(-0.08, 0.08)))
crag('bowl', edge, [(0.55, 1.0), (DEEP * 0.16, 0.93), (DEEP * 0.32, 0.74), (DEEP * 0.52, 0.50), (DEEP * 0.76, 0.27)], (0.8, 0.0, -DEEP), 11 + SEED)
for k in range(11 if kind != 'rock' else 4):
    a = math.tau * (k + random.uniform(-0.3, 0.3)) / (11 if kind != 'rock' else 4)
    far, big = random.uniform(0.50, 0.80), random.uniform(0.13, 0.24) * R
    cx, cy = rim(a) * far * math.cos(a), rim(a) * far * math.sin(a)
    z = -0.5 - DEEP * 0.30 * (1 - far) * 1.5
    ring = [(cx + math.cos(t) * big * random.uniform(0.85, 1.15), cy + math.sin(t) * big * random.uniform(0.85, 1.15), z) for t in np.linspace(0, math.tau, 11, endpoint=False)]
    long_ = DEEP * random.uniform(0.35, 0.75) * (1.15 - 0.55 * far)
    crag(f'spike{k}', ring, [(long_ * 0.30, 0.92), (long_ * 0.62, 0.62), (long_ * 0.84, 0.32)], (cx * 0.96 + 0.2, cy * 0.96, z - long_), 100 + k * 7 + SEED)


# ---- 木・家・塔 ----
def ball(where, size, mat, part, squash=0.85, bumps=0.16):
    n, m, turn = 9, 16, random.random() * 9
    rows = []
    for i in range(n + 1):
        t = math.pi * i / n
        rows.append([tuple(Vector(where) + Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t) * squash)) * size * (1 + bumps * math.sin(a * 5 + turn + t * 4) * math.sin(t * 3 + turn))) for a in np.linspace(0, math.tau, m + 1)])
    grid('ball', rows, mat, part)


def tree(x, y, size, mat=None, part=None):
    z = ground(x, y)
    part = part or random.randrange(60, 250)
    tube('trunk', [((x, y, z - 0.2), 0.13 * size), ((x, y, z + 0.9 * size), 0.09 * size)], WOOD, 7)
    for _ in range(6):
        a, d = random.random() * math.tau, random.uniform(0.0, 0.5) * size
        ball((x + math.cos(a) * d, y + math.sin(a) * d, z + random.uniform(1.0, 1.75) * size), random.uniform(0.42, 0.66) * size, mat or LEAF, part)


def pine(x, y, size):
    z, part = ground(x, y), random.randrange(60, 250)
    tube('trunk', [((x, y, z - 0.2), 0.09 * size), ((x, y, z + 0.5 * size), 0.07 * size)], WOOD, 6)
    for k in range(4):
        lo, r = z + (0.35 + 0.48 * k) * size, (0.62 - 0.13 * k) * size
        rows = [[(x + math.cos(a) * r * u * (1 + 0.13 * math.cos(a * 8)), y + math.sin(a) * r * u * (1 + 0.13 * math.cos(a * 8)), lo + (1 - u) * 0.85 * size - 0.10 * size * u ** 3) for a in np.linspace(0, math.tau, 33)] for u in (0.0, 0.35, 0.7, 1.0)]
        grid('pine', rows, PINE, part)


def house(x, y, w, d, h, turn, roof, chimney=False):
    z, c, s = ground(x, y) - 0.25, math.cos(turn), math.sin(turn)
    put = lambda p: (x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c, z + p[2])
    a, b = w / 2, d / 2
    top = h + w * 0.55
    mesh('body', [put(p) for p in ((-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, -b, h), (a, -b, h), (a, b, h), (-a, b, h), (0, -b, top), (0, b, top))], [(0, 1, 5, 8, 4), (3, 7, 9, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)], [WALL])
    e, g = a + 0.16 * w, b + 0.12 * w
    dip = h - 0.16 * w * 1.1
    for side in (-1, 1):
        mesh('roof', [put(p) for p in ((0, -g, top + 0.10), (0, g, top + 0.10), (side * e, g, dip + 0.06), (side * e, -g, dip + 0.06), (0, -g, top - 0.02), (0, g, top - 0.02), (side * e, g, dip - 0.06), (side * e, -g, dip - 0.06))], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 3, 7, 4), (1, 5, 6, 2), (3, 2, 6, 7)], [roof])
    for at, half, tall, low in (((0, -b - 0.02), 0.14 * w, 0.42 * h + 0.2, 0.0), ((-0.30 * w, -b - 0.02), 0.09 * w, 0.24 * h, 0.45 * h), ((0.30 * w, -b - 0.02), 0.09 * w, 0.24 * h, 0.45 * h)):
        mesh('hole', [put(p) for p in ((at[0] - half, at[1], low), (at[0] + half, at[1], low), (at[0] + half, at[1], low + tall), (at[0] - half, at[1], low + tall))], [(0, 1, 2, 3)], [DOOR])
    for q in (-0.25, 0.25):
        mesh('hole', [put(p) for p in ((a + 0.02, q * d - 0.09 * w, 0.45 * h), (a + 0.02, q * d + 0.09 * w, 0.45 * h), (a + 0.02, q * d + 0.09 * w, 0.72 * h), (a + 0.02, q * d - 0.09 * w, 0.72 * h))], [(0, 1, 2, 3)], [DOOR])
    if chimney:
        tube('chimney', [(put((0.25 * w, 0.2 * d, h)), 0.10 * w), (put((0.25 * w, 0.2 * d, top + 0.25)), 0.10 * w)], STONE, 4)


def tower(x, y, r, h, roof, base=None, ring=True):
    z = (ground(x, y) if base is None else base) - 0.4
    tube('tower', [((x, y, z), r * 1.08), ((x, y, z + h * 0.1), r), ((x, y, z + h), r * 0.94)], WALL, 20)
    if ring:
        tube('ring', [((x, y, z + h - 0.35), r * 1.0), ((x, y, z + h - 0.15), r * 1.18), ((x, y, z + h + 0.12), r * 1.18)], STONE, 20)
    tube('cone', [((x, y, z + h + 0.05), r * 1.30), ((x, y, z + h + r * 1.0), r * 0.72), ((x, y, z + h + r * 3.2), 0.03)], roof, 20)
    tube('pole', [((x, y, z + h + r * 3.0), 0.03), ((x, y, z + h + r * 3.2 + 0.8), 0.02)], WOOD, 5)
    f = z + h + r * 3.2 + 0.75
    grid('flag', [[(x - 0.9 * u, y + 0.1 * math.sin(u * 6), f - 0.32 * w * (1 - u) + 0.08 * math.sin(u * 6)) for u in np.linspace(0, 1, 8)] for w in (0, 1)], CLOTH)
    for k in range(3):
        a = -math.pi / 2 + 0.35 + 0.0 * k
        zz = z + h * (0.35 + 0.22 * k)
        ax, ay = x + math.cos(a) * r * 1.0, y + math.sin(a) * r * 1.0
        n = Vector((math.cos(a), math.sin(a), 0))
        t = Vector((-math.sin(a), math.cos(a), 0)) * r * 0.16
        o = Vector((ax, ay, zz)) + n * 0.03
        mesh('slit', [tuple(o - t), tuple(o + t), tuple(o + t + Vector((0, 0, r * 0.55))), tuple(o - t + Vector((0, 0, r * 0.55)))], [(0, 1, 2, 3)], [DOOR])


def wall(a, b, h, thick=0.35):
    a, b = Vector(a), Vector(b)
    za, zb = ground(*a), ground(*b)
    n = Vector((-(b - a).y, (b - a).x)).normalized() * thick / 2
    lo = min(za, zb) - 0.6
    hi = max(za, zb) + h
    v = [(a - n), (b - n), (b + n), (a + n)]
    mesh('wall', [(p.x, p.y, lo) for p in v] + [(p.x, p.y, hi) for p in v], kit.BOX, [WALL])
    parts = max(2, round((b - a).length / 0.55))
    for k in range(parts):
        if k % 2 == 0:
            p, q = a.lerp(b, k / parts), a.lerp(b, (k + 1) / parts)
            w = [(p - n * 1.15), (q - n * 1.15), (q + n * 1.15), (p + n * 1.15)]
            mesh('merlon', [(c.x, c.y, hi) for c in w] + [(c.x, c.y, hi + 0.30) for c in w], kit.BOX, [WALL])


def fall(a, w, drop, lean=0.5):
    """縁から落ちる滝。下で霧になって消える（消え方は、画面の側で付ける）"""
    r = rim(a)
    n, t = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
    rows = []
    for i in range(26):
        v = i / 25
        o = n * (r * (0.90 + 0.10 * min(1, v * 4)) + 0.55 * min(1, v * 3) ** 0.5 + lean * v) + Vector((0, 0, ground(*(n * r * 0.88).xy) + 0.10 - drop * max(0, v - 0.10) ** 1.25 / 0.9 ** 1.25))
        rows.append([tuple(o + t * w * (u - 0.5) * (1 - 0.30 * v) + n * 0.10 * math.sin(u * 9 + v * 2)) for u in np.linspace(0, 1, 9)])
    grid('fall', rows, WATER, 3)
    # 滝へ流れこむ川
    path = [n * r * 0.92, n * r * 0.70 + t * 0.6, n * r * 0.45 - t * 0.5, n * r * 0.22]
    rows = []
    for p in path:
        rows.append([(p.x + t.x * w * k, p.y + t.y * w * k, ground(p.x + t.x * w * k, p.y + t.y * w * k) + 0.06) for k in (-0.5, 0, 0.5)])
    grid('river', rows, WATER, 3)


def scatter(n, put, lo, hi, keep=lambda x, y: True, near=0.0):
    """縁のあたりに多く、まばらに置く"""
    done = 0
    while done < n:
        a, r = random.random() * math.tau, random.uniform(near, 0.93)
        x, y = math.cos(a) * rim(a) * r, math.sin(a) * rim(a) * r
        if keep(x, y):
            put(x, y, random.uniform(lo, hi))
            done += 1


front = -math.pi / 2
if kind == 'town':
    # 奥に城、手前に町。まん中の道が、手前の港へ下りる
    for x, y, r, h in ((-1.6, 2.6, 0.95, 6.4), (1.9, 2.9, 0.85, 5.2), (0.2, 3.6, 1.15, 8.4), (3.6, 1.7, 0.62, 3.6), (-3.5, 1.4, 0.62, 3.6)):
        tower(x, y, r, h, SLATE)
    kit.slab('keep', (-1.6, 1.9, ground(0, 2.4) - 0.6), (1.9, 3.9, ground(0, 2.4) + 3.3), WALL, 0.0)
    mesh('gate', [(-0.45, 1.86, ground(0, 1.9) - 0.3), (0.75, 1.86, ground(0, 1.9) - 0.3), (0.75, 1.86, ground(0, 1.9) + 1.0), (0.15, 1.86, ground(0, 1.9) + 1.5), (-0.45, 1.86, ground(0, 1.9) + 1.0)], [(0, 1, 2, 3, 4)], [DOOR])
    wall((-3.5, 1.4), (-0.7, 1.0), 1.25)
    wall((1.0, 1.0), (3.6, 1.7), 1.25)
    for x, y, w, d, h, turn, roof in ((-4.6, -1.0, 1.5, 1.9, 1.1, 0.25, TILE), (-2.5, -1.6, 1.4, 1.7, 1.25, -0.12, TILE), (-0.9, -3.0, 1.25, 1.5, 1.05, 0.10, SLATE), (1.8, -1.5, 1.5, 1.8, 1.25, 0.15, TILE), (3.7, -0.9, 1.35, 1.6, 1.1, -0.25, TILE), (2.9, -3.2, 1.2, 1.5, 1.0, 0.3, TILE), (-3.6, -3.6, 1.2, 1.5, 1.0, 0.2, SLATE), (5.6, -2.0, 1.2, 1.4, 1.0, -0.2, TILE), (-6.6, 0.2, 1.2, 1.5, 1.0, 0.4, TILE)):
        house(x, y, w, d, h, turn, roof, random.random() < 0.6)
    road = [(0.15, 1.7), (0.35, 0.2), (0.0, -1.4), (0.75, -3.2), (0.4, -5.0), (0.5, -7.2)]
    grid('road', [[(x + k, y, ground(x + k, y) + 0.05) for k in (-0.38, 0, 0.38)] for x, y in road], PATH, 4)
    # 桟橋と、小さな船だまり
    for k in range(7):
        kit.slab('plank', (0.0, -8.6 - 0.36 * k, ground(0.5, -7.4) - 0.35), (1.1, -8.32 - 0.36 * k, ground(0.5, -7.4) - 0.22), WOOD, 0.0)
    fall(front - 0.98, 1.5, 11.0)
    fall(front + 1.18, 1.0, 9.0)
    busy = lambda x, y: (math.hypot(x, y) > 6.3 or y > 4.4) and abs(x - 0.4) > 1.0 and abs(math.atan2(y, x) - (front - 0.98)) > 0.24 and abs(math.atan2(y, x) - (front + 1.18)) > 0.2
    scatter(20, tree, 0.8, 1.35, busy, 0.55)
    scatter(9, pine, 0.9, 1.5, busy, 0.6)
elif kind == 'mill':
    z = ground(-1.6, 1.4) - 0.3
    tube('mill', [((-1.6, 1.4, z), 1.35), ((-1.6, 1.4, z + 0.6), 1.2), ((-1.6, 1.4, z + 4.4), 0.86)], WALL, 20)
    tube('cap', [((-1.6, 1.4, z + 4.3), 1.12), ((-1.6, 1.4, z + 5.0), 0.80), ((-1.6, 1.4, z + 5.9), 0.06)], SLATE, 20)
    hub = Vector((-1.45, 0.35, z + 4.75))
    tube('axle', [(tuple(hub + Vector((-0.1, 0.9, 0))), 0.16), (tuple(hub), 0.16)], WOOD, 8)
    for k in range(4):
        a = math.tau * k / 4 + 0.42
        way, side = Vector((math.cos(a), -0.05, math.sin(a))), Vector((-math.sin(a), 0, math.cos(a)))
        tube('arm', [(tuple(hub), 0.07), (tuple(hub + way * 3.5), 0.045)], WOOD, 6)
        grid('vane', [[tuple(hub + way * (0.7 + 2.7 * u) + side * (0.08 + 0.72 * w) + Vector((0, -0.05 - 0.16 * math.sin(math.pi * u) * w, 0))) for u in np.linspace(0, 1, 10)] for w in (0, 0.5, 1)], CLOTH if k % 2 else WALL)
    kit.slab('door', (-1.9, 0.02, z + 0.4), (-1.3, 0.22, z + 1.75), DOOR, 0.0)
    for x0, y0, w, d in ((1.0, -3.9, 2.6, 2.2), (4.0, -2.9, 2.3, 2.3), (1.4, -1.2, 2.3, 1.8), (-4.9, -3.4, 2.6, 2.0)):
        rows = [[(x0 + w * u, y0 + d * v, ground(x0 + w * u, y0 + d * v) + 0.17 + 0.03 * math.sin(u * 40)) for u in np.linspace(0, 1, 60)] for v in np.linspace(0, 1, 8)]
        rows = [[(x, y, z_ - 0.25) for x, y, z_ in rows[0]]] + rows + [[(x, y, z_ - 0.25) for x, y, z_ in rows[-1]]]
        grid('field', rows, FIELD)
    for x, y, w, d, h, turn, roof in ((2.6, 2.0, 1.6, 2.0, 1.2, 0.2, TILE), (4.9, 1.1, 1.3, 1.6, 1.05, -0.3, TILE), (-4.6, -0.2, 1.3, 1.6, 1.05, 0.35, SLATE)):
        house(x, y, w, d, h, turn, roof, True)
    fall(front - 0.55, 1.0, 8.5)
    busy = lambda x, y: (math.hypot(x, y) > 6.0 and y > -3.5) or y > 3.8
    scatter(16, tree, 0.8, 1.35, busy, 0.6)
elif kind == 'ruin':
    # 大樹と、崩れた柱の輪
    base = ground(1.2, 1.0)
    for k in range(7):
        a = math.tau * k / 7
        tube('root', [((1.2 + math.cos(a) * 1.7, 1.0 + math.sin(a) * 1.7, base - 0.35), 0.10), ((1.2 + math.cos(a) * 0.7, 1.0 + math.sin(a) * 0.7, base + 0.35), 0.28), ((1.2, 1.0, base + 1.6), 0.42)], WOOD, 8)
    tube('trunk', [((1.2, 1.0, base), 0.72), ((1.1, 1.0, base + 1.8), 0.52), ((1.35, 1.0, base + 3.6), 0.42), ((1.2, 1.0, base + 5.2), 0.24)], WOOD, 12)
    for k in range(9):
        a, r = math.tau * k / 9, random.uniform(1.6, 2.7)
        tip = Vector((1.25 + math.cos(a) * r, 1.0 + math.sin(a) * r, base + random.uniform(4.3, 6.0)))
        tube('limb', [((1.25, 1.0, base + 3.2), 0.22), (tuple(tip), 0.08)], WOOD, 7)
        for _ in range(3):
            ball(tip + Vector((random.uniform(-0.8, 0.8), random.uniform(-0.8, 0.8), random.uniform(-0.2, 1.0))), random.uniform(0.85, 1.25), LEAF, 60 + k)
    for _ in range(7):
        ball((1.25 + random.uniform(-1.6, 1.6), 1.0 + random.uniform(-1.4, 1.4), base + random.uniform(5.8, 7.3)), random.uniform(1.0, 1.4), LEAF, random.randrange(70, 90))
    for k in range(9):
        a = math.tau * k / 9 + 0.2
        x, y = -2.6 + math.cos(a) * 2.7, -1.6 + math.sin(a) * 2.1
        z, h = ground(x, y) - 0.2, random.choice((0.7, 1.5, 2.6, 3.1, 3.1))
        tube('foot', [((x, y, z), 0.40), ((x, y, z + 0.32), 0.40)], STONE, 10)
        tube('column', [((x, y, z + 0.3), 0.27), ((x, y, z + h), 0.24)], STONE, 14)
        if h > 3:
            kit.slab('capital', (x - 0.36, y - 0.36, z + h), (x + 0.36, y + 0.36, z + h + 0.26), STONE, 0.0)
    # 門の跡（アーチ）
    x0, y0 = 4.9, -2.3
    z = ground(x0, y0) - 0.3
    for s in (-1, 1):
        kit.slab('pier', (x0 + s * 1.15 - 0.32, y0 - 0.34, z), (x0 + s * 1.15 + 0.32, y0 + 0.34, z + 2.3), STONE, 0.0)
    for k in range(9):
        a0, a1 = math.pi * k / 9, math.pi * (k + 0.94) / 9
        if k in (6,):
            continue
        ring = [(x0 + math.cos(a) * r, y, z + 2.3 + math.sin(a) * r) for y in (y0 - 0.32, y0 + 0.32) for a, r in ((a0, 0.86), (a1, 0.86), (a1, 1.45), (a0, 1.45))]
        mesh('voussoir', ring, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [STONE])
    fall(front - 0.75, 1.7, 10.0)
    busy = lambda x, y: math.hypot(x, y) > 5.6 and not (x > 3 and y < -1)
    scatter(13, tree, 0.7, 1.2, busy, 0.62)
    scatter(5, lambda x, y, s: tree(x, y, s, GOLDLEAF), 0.7, 1.1, busy, 0.62)
else:
    scatter(3, tree, 0.8, 1.2, near=0.1)
    scatter(2, pine, 0.9, 1.3, near=0.2)

kit.sky([(0.0, (0.80, 0.74, 0.78)), (0.5, (0.72, 0.80, 0.96)), (1.0, (0.55, 0.74, 1.0))], 0.8)
lamp('SUN', 4.2, (1.0, 0.93, 0.80), (24, -26, 34), (0, 0, 0), 0.03)
span = {'town': 27, 'mill': 22, 'ruin': 23, 'rock': 9.5}[kind]
size = (round(wide * 2), round(wide * 2 * 1.06))
mid = {'town': 0.9, 'mill': 0.3, 'ruin': 0.6, 'rock': -0.9}[kind]
ink.lens((0, -92, 25 if kind != 'rock' else 16), (0, 0, mid), 36 * 95 / span, size)
raw = Path(bpy.app.tempdir) / 'isle.exr'
ink.film(raw, 48)
ink.draw(raw, out, wide, gain=1.12, brush=4 if wide > 700 else 3, bend=0.62, fades=[(3, 0.58, 0.80)])
