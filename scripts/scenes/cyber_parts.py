"""
2077 の街の壁（cyber_walls.py）に取り付ける部品：窓・空調・換気扇・配管・手すり・よろい戸・皿アンテナ・洗濯物・鉢植え・灯り。
部品は、どれも、壁の面（WALL）から手前へ出るか、奥へくぼむ。glass はガラス（ページでは、向こうに部屋が見える）、lamp は光る所。
"""
import math

import numpy as np

from cyber_heap import Heap, sagging
from craft import Skin

# 1 枚の壁は、幅 BAY・4 階ぶん。ページで見える奥行きは DEEP まで
BAY, STOREY, DEEP = 3.25, 3.25, 1.3
WALL, GLASS = 0.86, 1.08

# 名前: 色, 雨だれの濃さ, 角のはげ（下の色）
PAINTS = {
    'concrete': ((0.27, 0.265, 0.25), 0.55, None), 'pale': ((0.42, 0.41, 0.38), 0.6, None), 'stone': ((0.17, 0.175, 0.18), 0.45, None),
    'teal': ((0.075, 0.175, 0.17), 0.5, (0.20, 0.10, 0.06)), 'ochre': ((0.46, 0.27, 0.05), 0.5, (0.12, 0.10, 0.09)), 'red': ((0.34, 0.05, 0.04), 0.5, (0.13, 0.10, 0.09)),
    'steel': ((0.085, 0.09, 0.098), 0.4, (0.22, 0.22, 0.22)), 'zinc': ((0.33, 0.35, 0.36), 0.55, (0.20, 0.12, 0.07)), 'white': ((0.56, 0.55, 0.50), 0.6, (0.22, 0.14, 0.09)),
    'rust': ((0.20, 0.085, 0.04), 0.4, None), 'rubber': ((0.022, 0.023, 0.025), 0.1, None), 'wood': ((0.23, 0.13, 0.065), 0.4, None), 'black': ((0.018, 0.02, 0.022), 0.0, None),
    'leaf': ((0.045, 0.15, 0.035), 0.0, None), 'cloth-a': ((0.55, 0.52, 0.45), 0.1, None), 'cloth-b': ((0.09, 0.16, 0.33), 0.1, None), 'cloth-c': ((0.48, 0.10, 0.08), 0.1, None),
    'print': ((0.60, 0.11, 0.10), 0.7, None), 'ink': ((0.66, 0.62, 0.52), 0.7, None),
    'glass': ((0.02, 0.025, 0.03), 0.0, None), 'lamp': ((0.8, 0.8, 0.8), 0.0, None),
}


def skins():
    """塗り。細かいざらつきは付けず、大きなむら・雨だれ・すき間の汚れ・角のはげだけにする（遠くで、ちらついて見えないように）"""
    made = {}
    for name, (colour, rain, under) in PAINTS.items():
        s = Skin(name, colour)
        if rain:
            deep, light = tuple(c * 0.45 for c in colour), tuple(min(1, c * 1.5) for c in colour)
            s.tint(0.22)
            s.paint(light, s.math('MULTIPLY', s.ramp(s.noise((0.9, 0.9, 0.7), 3), 0.50, 0.74), 0.38))
            s.paint(deep, s.math('MULTIPLY', s.ramp(s.noise((7.0, 7.0, 0.32), 3), 0.50, 0.70), rain))
            s.paint((0.12, 0.06, 0.03), s.math('MULTIPLY', s.ramp(s.noise((4.0, 4.0, 0.5), 4), 0.62, 0.74), rain * 0.45))
            if under:
                s.worn(under, 0.018, 0.8, grain=9.0)
            s.grime(tuple(c * 0.28 for c in colour), 0.30, 0.9, grain=2.0)
        made[name] = s.done()
    return made


def minus(rect, hole):
    """四角（x0, x1, z0, z1）から、穴を引いた残り"""
    x0, x1, z0, z1 = rect
    a, b, c, d = hole
    if a >= x1 or b <= x0 or c >= z1 or d <= z0:
        return [rect]
    parts = [(x0, x1, z0, c), (x0, x1, d, z1), (x0, a, max(z0, c), min(z1, d)), (b, x1, max(z0, c), min(z1, d))]
    return [p for p in parts if p[1] - p[0] > 0.01 and p[3] - p[2] > 0.01]


def panels(w: Heap, mat, xs, zs, holes=(), y=WALL, gap=0.014, soft=0.012, thick=0.3):
    """目地のある板張りの壁。穴の所は、よけて張る"""
    w.box('black', (min(xs), y + 0.035, min(zs)), (max(xs), y + 0.05, max(zs)), 0.001) if not holes else None
    rects = [(a, b, c, d) for a, b in zip(xs, xs[1:]) for c, d in zip(zs, zs[1:])]
    for hole in holes:
        rects = [p for r in rects for p in minus(r, hole)]
    w.boxes(mat, [(a + gap / 2, y, c + gap / 2) for a, _, c, _ in rects], [(b - gap / 2, y + thick, d - gap / 2) for _, b, _, d in rects], soft)
    if holes:
        back = [(min(xs), max(xs), min(zs), max(zs))]
        for hole in holes:
            back = [p for r in back for p in minus(r, hole)]
        w.boxes('black', [(a, y + 0.035, c) for a, _, c, _ in back], [(b, y + 0.05, d) for _, b, _, d in back], 0.001)


def window(w: Heap, x0, x1, z0, z1, cols=2, rows=1, y=GLASS, mat='steel', bar=0.045, sill='concrete', wall=WALL):
    w.box('glass', (x0, y, z0), (x1, y + 0.01, z1), 0.001)
    xs, zs = np.linspace(x0, x1, cols + 1), np.linspace(z0, z1, rows + 1)
    upright = [((x - bar / 2 if 0 < i < cols else x - (bar if i else 0), y - 0.05, z0), (x + bar / 2 if 0 < i < cols else x + (0 if i else bar), y + 0.005, z1)) for i, x in enumerate(xs)]
    level = [((x0, y - 0.045, z - bar / 2 if 0 < i < rows else z - (bar if i else 0)), (x1, y + 0.005, z + bar / 2 if 0 < i < rows else z + (0 if i else bar))) for i, z in enumerate(zs)]
    w.boxes(mat, *zip(*upright, *level), 0.008)
    if sill:
        w.box(sill, (x0 - 0.09, wall - 0.09, z0 - 0.07), (x1 + 0.09, y, z0), 0.014)


def cage(w: Heap, x0, x1, z0, z1, out=0.24, gap=0.15, mat='steel', wall=WALL):
    """窓に付けた、格子の柵"""
    y = wall - out
    n, m = max(2, round((x1 - x0) / gap)), max(2, round((z1 - z0) / 0.36))
    w.boxes(mat, [(x - 0.009, y, z0) for x in np.linspace(x0, x1, n + 1)], [(x + 0.009, y + 0.018, z1) for x in np.linspace(x0, x1, n + 1)], 0.003)
    w.boxes(mat, [(x0, y - 0.006, z - 0.013) for z in np.linspace(z0, z1, m + 1)], [(x1, y + 0.02, z + 0.013) for z in np.linspace(z0, z1, m + 1)], 0.003)
    w.box(mat, (x0, y, z0 - 0.02), (x1, wall, z0), 0.004)


def ac(w: Heap, x, z, wide=0.84, tall=0.60, deep=0.34, mat='white', wall=WALL, hose=None):
    """室外機。丸い吹き出し口・よこの通気口・受け金具・壁へ入る管"""
    y = wall - deep - 0.04
    w.box(mat, (x, y, z), (x + wide, wall - 0.04, z + tall), 0.022)
    r = min(tall * 0.42, wide * 0.31)
    cx, cz = x + r + 0.06, z + tall / 2
    w.disc('black', cx, cz, r, [(0, y - 0.004), (0.0, y - 0.006)])
    for k in range(5):
        a = k * math.tau / 5 + w.rng.random()
        blade = [(cx + math.cos(a + d) * q * r, cz + math.sin(a + d) * q * r) for d, q in ((0, 0.18), (0.10, 0.92), (0.72, 0.86), (0.75, 0.2))]
        w.prism('zinc', blade, y - 0.010, y - 0.007, 'y')
    for q in (0.24, 0.48, 0.73, 0.98):
        w.disc('steel', cx, cz, r * q + 0.009, [(0, y - 0.006), (0, y - 0.026), (0.016, y - 0.026), (0.016, y - 0.006)], cap=False)
    w.boxes('steel', [(cx - r, y - 0.03, cz - 0.008), (cx - 0.008, y - 0.03, cz - r)], [(cx + r, y - 0.018, cz + 0.008), (cx + 0.008, y - 0.018, cz + r)], 0.003)
    side = cx + r + 0.07
    if x + wide - side > 0.1:
        w.boxes('steel', [(side, y - 0.004, z + 0.10 + 0.055 * k) for k in range(5)], [(x + wide - 0.05, y + 0.01, z + 0.125 + 0.055 * k) for k in range(5)], 0.003)
        w.box('ochre', (side + 0.01, y - 0.003, z + tall - 0.13), (side + 0.09, y + 0.01, z + tall - 0.08), 0.002)
    for q in (0.16, 0.84):
        w.box('steel', (x + wide * q - 0.02, y + 0.02, z - 0.045), (x + wide * q + 0.02, wall, z), 0.004)
        w.prism('steel', [(wall - 0.03, z - 0.3), (wall, z - 0.3), (wall, z - 0.04), (y + 0.06, z - 0.04)], x + wide * q - 0.012, x + wide * q + 0.012)
    if hose:
        w.tube('pale', [(x + wide - 0.05, wall - 0.10, z + 0.12), (x + wide + 0.06, wall - 0.10, z + 0.12), (x + wide + 0.06, wall - 0.08, z + hose), (x + wide - 0.02, wall + 0.1, z + hose)], 0.025, 8, 0.05)


def fan(w: Heap, x, z, r, wall=WALL, out=0.22, mat='zinc'):
    """大きな換気扇。四角い箱・深い筒・羽根・同心円の網"""
    y = wall - out
    s = r + 0.10
    w.loft(mat, (x - s, x + s, z - s, z + s), 0.06, [(0, wall), (0, y + 0.02), (0.02, y)], cap=False)
    w.loft(mat, (x - s, x + s, z - s, z + s), 0.06, [(0.02, y), (0.10, y)], cap=False)
    w.disc('steel', x, z, r + 0.012, [(-0.03, y - 0.002), (0, y - 0.022), (0.03, y - 0.004), (0.035, y + 0.30)], cap=False, smooth=True)
    w.disc('black', x, z, r, [(0, y + 0.30), (0.01, y + 0.30)])
    turn = w.rng.random() * 6
    for k in range(7):
        a = turn + k * math.tau / 7
        points = [[(x + math.cos(a + d + 0.32 * q) * q * r, y + 0.13 + 0.10 * (d / 0.6), z + math.sin(a + d + 0.32 * q) * q * r) for d in (0, 0.2, 0.4, 0.6)] for q in (0.18, 0.45, 0.72, 0.94)]
        w.grid('steel', points)
    w.disc('ochre', x, z, r * 0.2, [(0, y + 0.2), (0, y + 0.06), (0.03, y + 0.03)], smooth=True)
    for q in np.linspace(0.25, 0.92, 5):
        w.disc('steel', x, z, r * q + 0.008, [(0, y + 0.012), (0, y - 0.006), (0.014, y - 0.006), (0.014, y + 0.012)], cap=False)
    for a in np.arange(3) * math.pi / 3 + 0.3:
        w.tube('steel', [(x - math.cos(a) * r, y + 0.006, z - math.sin(a) * r), (x + math.cos(a) * r, y + 0.006, z + math.sin(a) * r)], 0.009, 6)


def pipe(w: Heap, points, r, mat='zinc', clamps=1.6, wall=WALL, flange=0.0, bend=None):
    """壁を這う管。留め金と、つなぎ目のつば"""
    w.tube(mat, points, r, 14, r * 2.2 if bend is None else bend)
    for a, b in zip(points, points[1:]):
        a, b = np.array(a, float), np.array(b, float)
        long = np.linalg.norm(b - a)
        way = (b - a) / max(long, 1e-6)
        for k in range(int(long / clamps)):
            at = a + way * (clamps * (k + 0.5))
            w.tube('steel', [at - way * 0.022, at + way * 0.022], r + 0.012, 14)
            if abs(way[1]) < 0.5:
                w.box('steel', (at[0] - 0.018, at[1], at[2] - 0.018), (at[0] + 0.018, wall, at[2] + 0.018), 0.003)
            if flange and k % 2 == 0:
                w.tube(mat, [at + way * 0.30, at + way * 0.37], r + flange, 14)


def cable(w: Heap, points, r=0.016, mat='rubber'):
    w.tube(mat, points, r, 6)


def bundle(w: Heap, a, b, n=5, sag=0.2, spread=0.06, r=0.015):
    """たるんで垂れる、線の束"""
    for _ in range(n):
        d = [w.rng.uniform(-spread, spread) for _ in range(3)]
        lift = np.array((0, d[0], d[1]))
        cable(w, sagging(np.array(a) + lift, np.array(b) + lift, sag * w.rng.uniform(0.6, 1.4)), r * w.rng.uniform(0.7, 1.3), 'rubber' if w.rng.random() < 0.8 else 'red')


def rail(w: Heap, x0, x1, z, y, tall=1.0, gap=0.12, mat='steel', middle=False):
    """手すり"""
    w.box(mat, (x0, y - 0.025, z + tall - 0.045), (x1, y + 0.03, z + tall), 0.01)
    w.box(mat, (x0, y - 0.012, z + 0.06), (x1, y + 0.018, z + 0.09), 0.005)
    if middle:
        w.box(mat, (x0, y - 0.012, z + tall * 0.55), (x1, y + 0.018, z + tall * 0.55 + 0.025), 0.005)
    n = max(1, round((x1 - x0) / gap))
    xs = np.linspace(x0, x1, n + 1)
    w.boxes(mat, [(x - 0.009, y - 0.008, z) for x in xs], [(x + 0.009, y + 0.012, z + tall - 0.03) for x in xs], 0.003)


def louvre(w: Heap, x0, x1, z0, z1, y=WALL, step=0.12, mat='zinc', frame='steel', deep=0.12):
    """よろい戸。斜めの羽根"""
    w.box('black', (x0, y + deep, z0), (x1, y + deep + 0.02, z1), 0.001)
    n = max(2, round((z1 - z0) / step))
    s = (z1 - z0) / n
    for k in range(n):
        z = z0 + s * k
        w.prism(mat, [(y - 0.02, z), (y - 0.02, z + 0.02), (y + deep - 0.02, z + s * 0.95), (y + deep - 0.02, z + s * 0.95 - 0.02)], x0, x1)
    b = 0.05
    w.boxes(frame, [(x0 - b, y - 0.05, z0 - b), (x1, y - 0.05, z0 - b), (x0 - b, y - 0.05, z0 - b), (x0 - b, y - 0.05, z1)],
            [(x0, y + deep, z1 + b), (x1 + b, y + deep, z1 + b), (x1 + b, y + deep, z0), (x1 + b, y + deep, z1 + b)], 0.01)


def corrugated(w: Heap, x0, x1, z0, z1, y, mat='zinc', wave=0.09, deep=0.025, along='z'):
    """波板。along は、山の続く向き"""
    span = (x1 - x0) if along == 'z' else (z1 - z0)
    n = max(4, round(span / wave * 8))
    t = np.linspace(0, 1, n + 1)
    off = y + deep * np.sin(t * span / wave * math.tau)
    if along == 'z':
        rows = [np.stack([x0 + (x1 - x0) * t, off, np.full(n + 1, z)], -1) for z in (z0, z1)]
    else:
        rows = [np.stack([np.full(n + 1, x), off, z0 + (z1 - z0) * t], -1) for x in (x0, x1)]
    w.grid(mat, rows)


def dish(w: Heap, x, z, r=0.30, wall=WALL, out=0.34, turn=0.5):
    """皿アンテナ"""
    c, s = math.cos(turn), math.sin(turn)
    rows = []
    for q in np.linspace(0.02, 1, 7):
        a = np.linspace(0, math.tau, 25)
        u, v, d = np.cos(a) * q * r, np.sin(a) * q * r, np.full(25, 0.32 * r * (1 - q * q))
        rows.append(np.stack([x + u * c + d * s, wall - out + d * c - u * s, z + v + d * 0.25], -1))
    w.grid('white', rows)
    w.tube('steel', [(x, wall - out + 0.12, z), (x, wall, z - 0.12)], 0.022, 8)
    w.tube('steel', [(x, wall - out + 0.05, z - r * 0.8), (x - 0.10 * s, wall - out - 0.22, z)], 0.010, 6)
    w.box('steel', (x - 0.10 * s - 0.03, wall - out - 0.27, z - 0.03), (x - 0.10 * s + 0.03, wall - out - 0.19, z + 0.03), 0.01)


def cloth(w: Heap, x0, x1, z, y, long=0.8, mat='cloth-a', kind='sheet'):
    """干した布。シャツは、袖を付ける"""
    n, m, r = 18, 9, w.rng.random() * 6
    t, s = np.linspace(0, 1, n), np.linspace(0, 1, m)
    fold = lambda x, k: 0.035 * math.sin(x * 17 + r) * k + 0.02 * math.sin(x * 31 + r * 2) * k
    body = (x0 + 0.24 * (x1 - x0), x1 - 0.24 * (x1 - x0)) if kind == 'shirt' else (x0, x1)
    w.grid(mat, [[(body[0] + (body[1] - body[0]) * a, y + fold(a * (x1 - x0), 0.3 + b), z - long * b) for a in t] for b in s])
    if kind == 'shirt':
        for side in (0, 1):
            a, b = (x0, body[0] + 0.02) if side == 0 else (x1, body[1] - 0.02)
            w.grid(mat, [[(a + (b - a) * p, y + 0.012 * math.sin(p * 9 + q * 4), z - 0.02 - (1 - p) * 0.16 - q * long * 0.30) for p in np.linspace(0, 1, 5)] for q in np.linspace(0, 1, 4)])


def plant(w: Heap, x, z, y, tall=0.45, n=26):
    """鉢植え"""
    w.prism('rust', [(x - 0.09, z), (x + 0.09, z), (x + 0.12, z + 0.2), (x - 0.12, z + 0.2)], y - 0.10, y + 0.10, 'y')
    for _ in range(n):
        a, lean, k = w.rng.random() * math.tau, w.rng.uniform(0.15, 0.95), w.rng.uniform(0.55, 1.0) * tall
        way, side = np.array((math.cos(a) * lean, math.sin(a) * lean * 0.6, 1.0 - lean * 0.35)), np.array((-math.sin(a), math.cos(a) * 0.6, 0.0))
        foot = np.array((x, y, z + 0.18))
        w.grid('leaf', [[foot + way * k * t + np.array((0, 0, -0.22 * k * t * t * lean)) + side * 0.045 * math.sin(math.pi * (0.12 + 0.88 * t)) * s for s in (-1, 0, 1)] for t in np.linspace(0, 1, 5)])


def neon(w: Heap, points, r=0.024, bend=0.06):
    """光る管"""
    w.tube('lamp', points, r, 8, bend)


def bulkhead(w: Heap, x, z, wall=WALL, wide=0.26):
    """壁の灯り。箱の下の面が光る"""
    w.box('steel', (x - wide / 2, wall - 0.16, z), (x + wide / 2, wall, z + 0.09), 0.012)
    w.box('lamp', (x - wide / 2 + 0.02, wall - 0.145, z - 0.03), (x + wide / 2 - 0.02, wall - 0.02, z), 0.004)
