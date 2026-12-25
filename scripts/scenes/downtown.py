"""
人のいなくなったアメリカの町に、くり返し使う部品：れんがの壁と窓・軒の飾り・シャッター・ベニヤでふさいだ店先・日よけ・非常階段・看板の字・信号・消火栓。
どの部品も、手前（-y）が表。置く場所は heap.py の at() と face() で決める
"""
import math

import numpy as np

from heap import R, T, TAU
from make_church import sweep

WAY = lambda a, b: math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


def face(a, b):
    """a から b へ立つ壁の、表を手前（-y）に見る置き方。表は、a から b を見て右側"""
    return T(a[0], a[1], 0) @ R('Z', WAY(a, b))


def skins(h):
    """この町の質感"""
    h.skin('brick', 'church_bricks_03', 1.9, (0.70, 0.53, 0.47), 1.0, bump=1.3, vary=0.04)
    h.skin('umber', 'church_bricks_03', 1.9, (0.46, 0.37, 0.34), 1.0, bump=1.3, vary=0.04)
    h.skin('cream', 'church_bricks_03', 1.9, (1.0, 1.15, 1.20), 1.0, bump=1.1, vary=0.04)
    h.skin('plaster', 'worn_plaster_wall', 3.4, (0.74, 0.70, 0.62), 1.0, vary=0.05)
    h.skin('stone', 'white_plaster_02', 1.7, (0.66, 0.61, 0.53), 1.0, vary=0.09)
    h.skin('concrete', 'concrete_wall_008', 3.6, (0.70, 0.69, 0.64), 1.0, vary=0.08)
    h.skin('cement', 'scuffed_cement', 2.2, (0.74, 0.72, 0.66), 1.0, bump=1.3, vary=0.12)
    h.skin('road', 'asphalt_02', 3.0, (0.62, 0.61, 0.58), 1.0, bump=1.4, vary=0.05)
    h.skin('ply', 'plywood', 1.5, (0.56, 0.52, 0.47), 1.0, vary=0.16)
    h.skin('wood', 'rough_wood', 0.95, (0.42, 0.37, 0.31), 1.0, bump=1.3, vary=0.18)
    h.skin('green', 'green_metal_rust', 2.4, (0.72, 0.78, 0.76), 1.0, 0.25, vary=0.08)
    h.skin('blue', 'blue_metal_plate', 2.4, (1.0, 0.86, 0.74), 1.0, 0.25, vary=0.08)
    h.skin('iron', 'rust_coarse_01', 0.9, (0.34, 0.27, 0.235), 1.0, 0.45, vary=0.14)
    h.skin('zinc', 'painted_concrete_02', 1.4, (0.86, 0.90, 0.88), 0.8, 0.35, vary=0.10)
    h.skin('cloth', 'hessian_230', 0.42, (0.80, 0.76, 0.68), 1.0, bump=0.7, vary=0.05, two=True)
    h.skin('sash', None, tint=(0.40, 0.385, 0.34), rough=0.75, vary=0.14)
    h.skin('glass', None, tint=(0.020, 0.028, 0.029), rough=0.10, vary=0.25)
    h.skin('dust', None, tint=(0.105, 0.115, 0.105), rough=0.34, vary=0.20)
    h.skin('dark', None, tint=(0.011, 0.011, 0.012), rough=1.0, vary=0)
    h.skin('pale', None, tint=(0.62, 0.58, 0.49), rough=0.8, vary=0.08)
    h.skin('red', None, tint=(0.42, 0.062, 0.040), rough=0.65, vary=0.10)
    h.skin('yellow', None, tint=(0.62, 0.36, 0.045), rough=0.6, vary=0.08)
    h.skin('black', None, tint=(0.030, 0.030, 0.031), rough=0.6, vary=0.10)
    return h


# ---- 字：マス目に引いた線を、同じ太さの帯にする ----

GLYPHS = {
    'A': (4, [[(0, 0), (0, 4), (2, 6), (4, 4), (4, 0)], [(0, 2.2), (4, 2.2)]]),
    'B': (4, [[(0, 0), (0, 6), (3, 6), (4, 5), (4, 4), (3, 3), (4, 2), (4, 1), (3, 0), (0, 0)], [(0, 3), (3, 3)]]),
    'C': (4, [[(4, 5), (3, 6), (1, 6), (0, 5), (0, 1), (1, 0), (3, 0), (4, 1)]]),
    'D': (4, [[(0, 0), (0, 6), (3, 6), (4, 5), (4, 1), (3, 0), (0, 0)]]),
    'E': (3.4, [[(3.4, 6), (0, 6), (0, 0), (3.4, 0)], [(0, 3), (2.8, 3)]]),
    'F': (3.4, [[(3.4, 6), (0, 6), (0, 0)], [(0, 3), (2.8, 3)]]),
    'G': (4, [[(4, 5), (3, 6), (1, 6), (0, 5), (0, 1), (1, 0), (3, 0), (4, 1), (4, 3), (2.4, 3)]]),
    'H': (4, [[(0, 0), (0, 6)], [(4, 0), (4, 6)], [(0, 3), (4, 3)]]),
    'I': (0, [[(0, 0), (0, 6)]]),
    'K': (4, [[(0, 0), (0, 6)], [(4, 6), (0, 2.4)], [(1.5, 3.6), (4, 0)]]),
    'L': (3.4, [[(0, 6), (0, 0), (3.4, 0)]]),
    'M': (5, [[(0, 0), (0, 6), (2.5, 2.6), (5, 6), (5, 0)]]),
    'N': (4, [[(0, 0), (0, 6), (4, 0), (4, 6)]]),
    'O': (4, [[(2, 0), (3, 0), (4, 1), (4, 5), (3, 6), (1, 6), (0, 5), (0, 1), (1, 0), (2, 0)]]),
    'P': (4, [[(0, 0), (0, 6), (3, 6), (4, 5), (4, 4), (3, 3), (0, 3)]]),
    'R': (4, [[(0, 0), (0, 6), (3, 6), (4, 5), (4, 4), (3, 3), (0, 3)], [(2.2, 3), (4, 0)]]),
    'S': (4, [[(4, 5), (3, 6), (1, 6), (0, 5), (0, 4), (1, 3), (3, 3), (4, 2), (4, 1), (3, 0), (1, 0), (0, 1)]]),
    'T': (4, [[(0, 6), (4, 6)], [(2, 6), (2, 0)]]),
    'U': (4, [[(0, 6), (0, 1), (1, 0), (3, 0), (4, 1), (4, 6)]]),
    'V': (4, [[(0, 6), (2, 0), (4, 6)]]),
    'W': (5.6, [[(0, 6), (1.2, 0), (2.8, 4.4), (4.4, 0), (5.6, 6)]]),
    'Y': (4, [[(0, 6), (2, 3), (4, 6)], [(2, 3), (2, 0)]]),
    '0': (4, [[(2, 0), (3, 0), (4, 1), (4, 5), (3, 6), (1, 6), (0, 5), (0, 1), (1, 0), (2, 0)]]),
    '1': (1.4, [[(0, 4.8), (1.4, 6), (1.4, 0)]]),
    '2': (4, [[(0, 5), (1, 6), (3, 6), (4, 5), (4, 4), (0, 0), (4, 0)]]),
    '3': (4, [[(0, 5), (1, 6), (3, 6), (4, 5), (4, 4), (3, 3), (4, 2), (4, 1), (3, 0), (1, 0), (0, 1)], [(1.6, 3), (3, 3)]]),
    '9': (4, [[(0, 1), (1, 0), (3, 0), (4, 1), (4, 5), (3, 6), (1, 6), (0, 5), (0, 4), (1, 3), (4, 3)]]),
}


def letters(h, text, key, tall, at=(0, 0), weight=1.05, deep=0.02, gap=1.7, lost=(), slip=(), tone=None, squeeze=1.0):
    """text を、真ん中が at（x, 下の高さ）に来るように並べる。lost は抜け落ちた字、slip は傾いて垂れた字の番号。書き終わりの幅を返す"""
    k = tall / 6
    kx = k * squeeze
    wide = sum(2.4 if c == ' ' else GLYPHS[c][0] + gap for c in text) - gap
    x = at[0] - wide * kx / 2
    for i, c in enumerate(text):
        if c == ' ':
            x += 2.4 * kx
            continue
        width, lines = GLYPHS[c]
        if i not in lost:
            hang = [T(x + width * kx, 0, at[1] + tall), R('Y', h.rng.uniform(9, 20)), T(-x - width * kx, 0, -at[1] - tall)] if i in slip else []
            with h.at(*hang):
                w = weight * k / 2
                for line in lines:
                    path = [(x + px * kx, at[1] + pz * k) for px, pz in line]
                    # ほかの線の中に端が埋まる線は、2 点だけだと、陰りが全体に広がって黒くなる。途中にも点を打つ
                    path = [tuple(np.array(p) + (np.array(q) - np.array(p)) * i / 5) for p, q in zip(path, path[1:]) for i in range(5)] + [path[-1]]
                    sweep(h, key, path, [(-w, 0), (-w, deep), (w, deep), (w, 0)], tone=tone)
                    for (p, q) in ((path[0], path[1]), (path[-1], path[-2])):
                        way = np.array(p) - np.array(q)
                        way /= np.linalg.norm(way)
                        side = np.array([-way[1], way[0]]) * w
                        ring = [(p[0] + side[0], 0, p[1] + side[1]), (p[0] + side[0], -deep, p[1] + side[1]), (p[0] - side[0], -deep, p[1] - side[1]), (p[0] - side[0], 0, p[1] - side[1])]
                        h.add(key, ring, [(0, 1, 2, 3)], None, True, tone)
        x += (width + gap) * kx
    return wide * kx


# ---- 壁と飾り ----

def molding(h, key, x0, x1, z, profile, tone=None, cell=1.1, ends=True):
    """横に走る飾り。profile は（手前へ出る長さ, 高さ）の、下から上への列"""
    n = max(1, math.ceil((x1 - x0) / cell))
    m = len(profile)
    reach = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.array(profile, float), axis=0), axis=1))])
    verts, seats = [], []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        for j, (out, up) in enumerate(profile):
            verts.append((x, -out, z + up))
            seats.append((x, z + reach[j]))
    h.add(key, verts, [(i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1) for i in range(n) for j in range(m - 1)], None, True, tone, seats)
    if ends:
        for x, turn in ((x0, 1), (x1, -1)):
            ring = [(x, -out, z + up) for out, up in profile] + [(x, 0, z + profile[-1][1]), (x, 0, z + profile[0][1])]
            h.add(key, ring, [tuple(range(len(ring)))[::turn]], None, True, tone)


CROWN = [(0.0, 0.0), (0.06, 0.02), (0.06, 0.16), (0.14, 0.24), (0.14, 0.46), (0.30, 0.56), (0.44, 0.60), (0.46, 0.74), (0.38, 0.80), (0.0, 0.84)]
BAND = [(0.0, 0.0), (0.07, 0.03), (0.07, 0.17), (0.11, 0.21), (0.11, 0.27), (0.0, 0.31)]
COPING = [(0.0, 0.0), (0.07, 0.0), (0.07, 0.12), (-0.30, 0.15)]


def cornice(h, key, x0, x1, z, step=0.62, scale=1.0, profile=CROWN):
    """軒の飾り。下に、同じ間隔で受けの石が並ぶ"""
    molding(h, key, x0, x1, z, [(a * scale, b * scale) for a, b in profile])
    n = max(2, round((x1 - x0) / step))
    for i in range(n + 1):
        x = x0 + 0.06 + (x1 - x0 - 0.12) * i / n
        if h.rng.random() > 0.06:
            h.box(key, (x - 0.065 * scale, -0.30 * scale, z + 0.24 * scale), (x + 0.065 * scale, -0.10 * scale, z + 0.53 * scale), 0.012)


def broken(h, w, t, y=0.0, key='glass', much=0.5):
    """割れ残ったガラス。縁から、とがったかけらが伸びる"""
    for x, z, sx, sz in ((0, 0, 1, 1), (w, 0, -1, 1), (w, t, -1, -1), (0, t, 1, -1)):
        if h.rng.random() < much:
            a, b, c = h.rng.uniform(0.25, 0.95) * w, h.rng.uniform(0.2, 0.75) * t, h.rng.uniform(0.15, 0.45)
            ring = [(x, y, z), (x + sx * a, y, z), (x + sx * a * c, y, z + sz * b * c * 0.8), (x, y, z + sz * b)]
            h.add(key, ring, [(0, 1, 2, 3) if sx * sz > 0 else (3, 2, 1, 0)])


def sash(h, w, t, state='mixed', deep=0.20, frame='sash', bars=1, dark='dark'):
    """上げ下げ窓。穴の左下が原点で、手前が壁の表。state は whole・mixed・gone・boards・ply・curtain"""
    y0, f = deep * 0.45, 0.055
    for lo, hi in (((0, y0, 0), (f, deep, t)), ((w - f, y0, 0), (w, deep, t)), ((f, y0, 0), (w - f, deep, f)), ((f, y0, t - f), (w - f, deep, t))):
        h.box(frame, lo, hi, 0)
    # 窓の奥の暗がり。斜めから見ても、すき間から外の明かりがもれないよう、穴より広く張る
    h.add(dark, [(-0.25, deep + 0.10, -0.2), (w + 0.25, deep + 0.10, -0.2), (w + 0.25, deep + 0.10, t + 0.2), (-0.25, deep + 0.10, t + 0.2)], [(0, 1, 2, 3)])
    if state == 'ply':
        n = max(1, round(w / 1.2))
        for i in range(n):
            h.box('ply', (w * i / n + 0.004, y0 - 0.02, 0.005), (w * (i + 1) / n - 0.004, y0, t - 0.005), 0.003, 2)
        return
    mid = t * 0.52
    slide = h.rng.uniform(0, 0.55) if state == 'mixed' and h.rng.random() < 0.25 else 0
    h.box(frame, (f, y0 - 0.012, mid - 0.028), (w - f, y0 + 0.035, mid + 0.028), 0)
    for part, (low, top, y) in enumerate(((f, mid - 0.028, y0 + 0.03), (mid + 0.028, t - f, y0 + 0.055))):
        for i in range(bars):
            l, r = f + (w - 2 * f) * i / bars, f + (w - 2 * f) * (i + 1) / bars
            if i:
                h.box(frame, (l - 0.012, y - 0.01, low), (l + 0.012, y + 0.015, top), 0)
            draw = h.rng.random()
            if state == 'gone' or (state == 'mixed' and (draw < 0.26 or (slide and not part))):
                continue
            with h.at(T(l, y, low)):
                if state == 'mixed' and draw < 0.52:
                    broken(h, r - l, top - low, 0, 'dust' if draw < 0.40 else 'glass')
                else:
                    h.add('dust' if h.rng.random() < 0.35 else 'glass', [(0, 0, 0), (r - l, 0, 0), (r - l, 0, top - low), (0, 0, top - low)], [(0, 1, 2, 3)])
    if state == 'boards':
        for i in range(3):
            with h.at(T(w / 2, -0.02 - 0.025 * (i % 2), t * (0.2 + 0.3 * i)), R('Y', h.rng.uniform(-9, 9))):
                h.box('wood', (-w / 2 - 0.16, -0.024, -0.075), (w / 2 + 0.16, 0, 0.075), 0.004, 0)
    if state == 'curtain':
        x = 0.05 if h.rng.random() < 0.5 else w * 0.5
        drop = h.rng.uniform(0.6, 0.95) * t
        h.grid('cloth', lambda u, v: (x + u * w * 0.42 * (1 - 0.12 * math.sin(v * 5)), deep + 0.05 + 0.025 * math.sin(u * 21), t - drop + v * drop), 12, 4, tone=h.rng.uniform(0.5, 0.9))


def facade(h, long_, base, floors, wins, wide=1.12, tall=1.92, sill=0.80, wall='brick', trim='stone', deep=0.20, states=(0.55, 0.12, 0.10, 0.10, 0.13), keys=True, top=0.95, crown=True, cell=0.9, bars=1, skip=lambda x, z: False, bands=(0,), hood='flat', aircon=0.10):
    """
    2 階から上の、窓の並ぶ壁。long_ は横の長さ、base は始まりの高さ、floors は階の高さの列、wins は窓の真ん中の x の列。
    states は mixed・whole・gone・boards・curtain の割合。返すのは、窓の穴（左, 右, 下, 上）
    """
    holes, z = [], base
    for i, one in enumerate(floors):
        for x in wins:
            if not skip(x, z + sill + tall / 2):
                holes.append((x - wide / 2, x + wide / 2, z + sill, z + sill + min(tall, one - sill - 0.35)))
        z += one
    h.wall(wall, (0, 0), (long_, 0), base, z + top, holes, cell, deep, wall)
    names = ('mixed', 'whole', 'gone', 'boards', 'curtain')
    for l, r, d, u in holes:
        with h.at(T(l, 0, d)):
            state = names[h.rng.choice(5, p=np.array(states) / sum(states))]
            sash(h, r - l, u - d, state, deep, bars=bars)
        h.box(trim, (l - 0.12, -0.10, d - 0.11), (r + 0.12, 0.04, d), 0.014)
        if hood == 'flat':
            h.box(trim, (l - 0.15, -0.035, u), (r + 0.15, 0.05, u + 0.24), 0.012)
            if keys:
                m = (l + r) / 2
                with h.at(T(m, -0.02, 0)):
                    h.prism(trim, [(-0.075, u - 0.03), (0.075, u - 0.03), (0.115, u + 0.31), (-0.115, u + 0.31)], 0.055, round_=0.01, back=False)
        elif hood == 'arch':
            # 浅い弓形に、れんがを立てて並べる
            n = 9
            for k in range(n):
                a = math.radians(-26 + 52 * k / (n - 1))
                rr = (r - l + 0.24) / 2 / math.sin(math.radians(28))
                with h.at(T((l + r) / 2 + math.sin(a) * rr, 0, u - rr * math.cos(math.radians(26)) + math.cos(a) * rr - 0.02), R('Y', math.degrees(a))):
                    h.box(wall, (-0.068, -0.045, 0), (0.068, 0.04, 0.24), 0.008)
        if h.rng.random() < aircon:
            with h.at(T((l + r) / 2, 0, d)):
                h.box('zinc', (-0.30, -0.34, 0.0), (0.30, 0.10, 0.40), 0.012)
                for k in range(6):
                    h.box('dark', (-0.25, -0.343, 0.06 + k * 0.05), (0.25, -0.338, 0.085 + k * 0.05), 0)
    z = base
    for i, one in enumerate(floors):
        if i in bands:
            molding(h, trim, 0, long_, z - 0.02, BAND)
        z += one
    if crown:
        cornice(h, trim, -0.06, long_ + 0.06, z + 0.02)
    molding(h, trim, 0, long_, z + top, COPING)
    return holes


def hull(h, wide, deep, tall, key='umber', shop=4.4, low=-0.4):
    """
    表だけの建物を、閉じた箱にする。窓のすき間から空が見えず、うしろから差す日も、ちゃんとさえぎる。
    裏と横はほとんど見えないので、粗い面で足りる。shop は店先の高さで、そこだけ、暗がりを奥に引く
    """
    h.wall(key, (wide, deep), (0, deep), low, tall, cell=3)
    h.wall(key, (0, deep), (0, 0.03), low, tall, cell=3)
    h.wall(key, (wide, 0.03), (wide, deep), low, tall, cell=3)
    h.add('cement', [(0, 0.03, tall - 0.55), (wide, 0.03, tall - 0.55), (wide, deep, tall - 0.55), (0, deep, tall - 0.55)], [(0, 1, 2, 3)])
    h.wall('dark', (0, 1.66), (wide, 1.66), low, shop, cell=4)
    h.wall('dark', (0, 0.42), (wide, 0.42), shop, tall - 0.6, cell=4)
    h.add('dark', [(0, 0.03, shop), (wide, 0.03, shop), (wide, 1.7, shop), (0, 1.7, shop)], [(3, 2, 1, 0)])


# ---- 店先 ----

def shutter(h, w, t, key='green', dents=3, lift=0.0, tone=None):
    """巻き上げ式のシャッター。細い羽根が横に走り、ところどころへこんでいる。lift は、下のすき間"""
    n = round((t - lift) / 0.085)
    marks = [(h.rng.uniform(0.15, 0.85) * w, h.rng.uniform(0.2, 0.7) * t, h.rng.uniform(0.25, 0.6), h.rng.uniform(0.02, 0.06)) for _ in range(dents)]

    def place(u, v):
        k = v * n * 2
        x, z = u * w, lift + (t - lift) * v
        push = sum(d * math.exp(-(((x - a) / r) ** 2 + ((z - b) / r) ** 2)) for a, b, r, d in marks)
        return x, 0.10 + push - (0.018 if round(k) % 2 else 0), z
    h.grid(key, place, max(4, round(w / 0.5)), n * 2, uv=lambda u, v: (u * w, v * t), tone=tone)
    h.box(key, (0, 0.05, lift - 0.06), (w, 0.13, lift + 0.02), 0.006)
    for x in (0, w):
        h.box('iron', (x - 0.05, 0.02, 0), (x + 0.05, 0.16, t), 0.006)
    if lift:
        h.box('dark', (0, 0.5, 0), (w, 0.52, lift + 0.1), 0)


def plied(h, w, t, sheets=3, key='ply', tone=None):
    """ベニヤ板でふさいだ店先。板は少しずつ、ずれて重なる"""
    rows = [0, min(2.44, t * 0.56), t]
    h.box('dark', (0, 0.14, 0), (w, 0.16, t), 0)
    for j, (low, top) in enumerate(zip(rows, rows[1:])):
        for i in range(sheets):
            off = h.rng.uniform(0, 0.016)
            with h.at(T(w * (i + 0.5) / sheets, 0.10 - off, (low + top) / 2), R('Y', h.rng.normal(0, 0.35))):
                a, b = w / sheets / 2 - 0.004, (top - low) / 2 - 0.004
                h.box(key, (-a, -0.016, -b), (a, 0, b), 0.003, 2, tone=tone)
                for x in (-a + 0.06, 0, a - 0.06):
                    for z in np.linspace(-b + 0.08, b - 0.08, 4):
                        h.box('iron', (x - 0.008, -0.020, z - 0.008), (x + 0.008, -0.015, z + 0.008), 0)
    for z in (rows[1], ):
        h.box('wood', (-0.02, 0.045, z - 0.05), (w + 0.02, 0.085, z + 0.05), 0.005, 0)


def shopfront(h, w, t, door=None, riser=0.62, frame='sash', state=0.6):
    """大きな一枚ガラスの店先。door は（左, 幅）。ガラスは、ほとんど割れて、縁にかけらが残る"""
    f = 0.07
    parts = [(0, w)] if not door else [p for p in ((0, door[0]), (door[0] + door[1], w)) if p[1] - p[0] > 0.3]
    h.box('dark', (0, 1.5, 0), (w, 1.52, t), 0)
    for x in (0, w):
        h.add('dark', [(x, 0.1, 0), (x, 1.5, 0), (x, 1.5, t), (x, 0.1, t)], [(0, 1, 2, 3) if x else (3, 2, 1, 0)])
    transom = t - 0.75
    for l, r in parts:
        h.box('wood', (l, 0.06, 0), (r, 0.14, riser), 0.01, 0)
        h.box(frame, (l, 0.02, riser), (r, 0.18, riser + f), 0.008)
        for x in np.linspace(l, r, max(2, round((r - l) / 1.7) + 1)):
            h.box(frame, (x - f / 2, 0.05, riser), (x + f / 2, 0.14, t), 0.006)
        cuts = np.linspace(l, r, max(2, round((r - l) / 1.7) + 1))
        for a, b in zip(cuts, cuts[1:]):
            for low, top in ((riser + f, transom), (transom + f, t)):
                with h.at(T(a + f / 2, 0.10, low)):
                    if h.rng.random() < state:
                        broken(h, b - a - f, top - low, 0, 'dust', 0.8)
                    else:
                        h.add('dust', [(0, 0, 0), (b - a - f, 0, 0), (b - a - f, 0, top - low), (0, 0, top - low)], [(0, 1, 2, 3)])
    h.box(frame, (0, 0.03, transom), (w, 0.16, transom + f), 0.008)
    if door:
        a, dw = door
        with h.at(T(a + 0.05, 0.12, 0), R('Z', h.rng.uniform(14, 40))):
            tall = transom - 0.04
            for lo, hi in (((0, 0, 0), (0.11, 0.045, tall)), ((dw - 0.21, 0, 0), (dw - 0.10, 0.045, tall)), ((0, 0, 0), (dw - 0.10, 0.045, 0.24)), ((0, 0, tall - 0.12), (dw - 0.10, 0.045, tall)), ((0, 0, 0.95), (dw - 0.10, 0.045, 1.06))):
                h.box(frame, lo, hi, 0.008)
            with h.at(T(0.11, 0.02, 1.06)):
                broken(h, dw - 0.32, tall - 1.18, 0, 'dust', 0.7)


def awning(h, w, out=1.35, drop=0.75, colours=((0.62, 0.52, 0.40), (0.24, 0.34, 0.30)), torn=0.16, stripe=0.32):
    """店先の布の日よけ。骨の間で布がたるみ、ところどころ破れている。原点は、壁の付け根の左の端"""
    n = max(4, round(w / stripe))
    ribs = max(2, round(w / 1.5))
    sag = lambda u: abs(math.sin(math.pi * u * ribs)) ** 0.8
    gone = {(i, j) for i in range(n) for j in range(3) if h.rng.random() < torn * (0.6 + 0.4 * j)}
    for i in range(n):
        tone = np.array(colours[i % len(colours)]) * h.rng.uniform(0.85, 1.1)
        for j in range(4):
            if (i, j) in gone or (j == 3 and (i, 2) in gone):
                continue
            verts = []
            for v in (j / 3, (j + 1) / 3) if j < 3 else (1.0, 1.32):
                for k in range(3):
                    u = (i + k / 2) / n
                    s = sag(u) * math.sin(math.pi * min(1, v)) * 0.13
                    if j < 3:
                        verts.append((u * w, -out * v, -drop * v - s))
                    else:
                        # 前に垂れた、波形の縁
                        verts.append((u * w, -out - 0.01, -drop - (0 if v == 1.0 else 0.24 + 0.05 * math.sin(math.pi * k / 2))))
            h.add('cloth', verts, [(0, 3, 4, 1), (1, 4, 5, 2)], None, True, tone)
    for i in range(ribs + 1):
        x = w * i / ribs
        h.pipe('iron', [(x, 0, 0), (x, -out, -drop)], 0.014, 5)
        h.pipe('iron', [(x, 0, -drop - 0.12), (x, -out, -drop)], 0.012, 5)
    h.pipe('iron', [(0, -out, -drop), (w, -out, -drop)], 0.016, 6)


def fascia(h, w, tall, text=None, key='green', ink='pale', deep=0.16, size=0.62, lost=(), slip=()):
    """店の名の入った、横長の看板"""
    # 表の面は、ふちの材に隠れない所から始める（隠れた角は、陰りを焼くと真っ黒になり、面全体が沈む）
    h.wall(key, (0, -deep), (w, -deep), 0.045, tall - 0.045, cell=0.5, tone=0.62)
    for x in (0, w):
        h.box(key, (x - 0.012, -deep - 0.004, 0.045), (x + 0.012, 0.02, tall - 0.045), 0)
    for z in (0, tall):
        h.box('wood', (-0.03, -deep - 0.035, z - 0.04), (w + 0.03, 0.02, z + 0.04), 0.01, 0)
    if text:
        with h.at(T(0, -deep, 0)):
            letters(h, text, ink, tall * size, (w / 2, tall * (1 - size) / 2), lost=lost, slip=slip)


# ---- 鉄の物 ----

def rail(h, a, b, tall=0.95, step=0.20, key='iron'):
    """手すり：上と下の横棒と、細い縦棒"""
    a, b = np.array(a, float), np.array(b, float)
    for z, s in ((tall, 0.036), (tall * 0.52, 0.022), (0.08, 0.022)):
        h.beam(key, a + (0, 0, z), b + (0, 0, z), s, s, round_=0)
    n = max(1, round(np.linalg.norm(b - a) / step))
    for i in range(n + 1):
        p = a + (b - a) * i / n
        s = 0.017 if i in (0, n) else 0.008
        h.box(key, p + (-s, -s, 0), p + (s, s, tall), 0)


def escape(h, w, levels, out=1.12, ladder=2.9, key='iron'):
    """壁に付いた非常階段。原点は、左の端の壁ぎわ。levels は、踊り場の高さの列"""
    for i, z in enumerate(levels):
        with h.at(T(0, 0, z)):
            for y in (-0.02, -out):
                h.beam(key, (0, y, 0), (w, y, 0), 0.05, 0.09, round_=0)
            hole = (0.55, 1.45) if i % 2 == 0 else (w - 1.45, w - 0.55)
            for k in range(9):
                y = -0.10 - (out - 0.16) * k / 8
                for l, r in (((0, hole[0]), (hole[1], w)) if k > 3 else ((0, w),)):
                    h.box(key, (l, y - 0.028, 0.02), (r, y + 0.028, 0.032), 0)
            rail(h, (0, -out, 0.03), (w, -out, 0.03))
            for x in (0, w):
                rail(h, (x, -0.05, 0.03), (x, -out, 0.03))
                h.beam(key, (x, 0, -0.85), (x, -out + 0.1, -0.04), 0.04, 0.05, round_=0)
        if i + 1 < len(levels):
            up = levels[i + 1] - z
            x0, x1 = (w - 0.6, 1.0) if i % 2 == 1 else (0.6, w - 1.0)
            n = max(6, round(up / 0.27))
            for y in (-out + 0.12, -out + 0.66):
                h.beam(key, (x0, y, z + 0.03), (x1, y, z + up), 0.03, 0.16, round_=0)
                h.beam(key, (x0, y, z + 0.93), (x1, y, z + up + 0.9), 0.022, 0.022, round_=0)
            for k in range(1, n):
                x = x0 + (x1 - x0) * k / n
                h.box(key, (x - 0.10, -out + 0.12, z + up * k / n), (x + 0.10, -out + 0.66, z + up * k / n + 0.018), 0)
    if ladder:
        z = levels[0]
        x = 0.8
        for s in (-0.2, 0.2):
            h.beam(key, (x + s, -out - 0.03, z + 0.9), (x + s, -out - 0.03, z - ladder), 0.02, 0.045, (0, 1, 0), round_=0)
        for k in range(int((ladder + 0.8) / 0.30)):
            h.box(key, (x - 0.2, -out - 0.045, z + 0.8 - k * 0.30), (x + 0.2, -out - 0.025, z + 0.82 - k * 0.30), 0)


def signal(h, lights=3):
    """ぶら下がった信号機。原点は、上の付け根。表は -y"""
    t = 0.30 * lights + 0.10
    h.box('yellow', (-0.17, -0.11, -t - 0.10), (0.17, 0.11, -0.10), 0.02)
    h.pipe('iron', [(0, 0, 0.05), (0, 0, -0.12)], 0.03, 7)
    for back in (0, 180):
        with h.at(R('Z', back)):
            for k in range(lights):
                z = -0.28 - k * 0.30
                with h.at(T(0, -0.11, z), R('X', 90)):
                    h.lathe(('red', 'yellow', 'green')[k], [(0.105, 0.0), (0.08, 0.022), (0, 0.034)], 14, tone=0.55)
                    h.lathe('black', [(0.118, -0.01), (0.122, 0.16), (0.112, 0.16), (0.108, 0.0)], 12, start=-25, end=205)
            h.box('black', (-0.27, -0.10, -t - 0.20), (0.27, -0.092, 0.0), 0.01)


def pole(h, tall, r=0.075, key='zinc', base=True):
    """街灯や信号の柱。上ほど細い"""
    h.lathe(key, [(r * 1.2, 0.70), (r * 1.14, 1.4), (r, tall * 0.5), (r * 0.72, tall)], 12)
    if base:
        h.lathe(key, [(r * 2.4, 0), (r * 2.4, 0.10), (r * 1.9, 0.16), (r * 1.7, 0.55), (r * 1.2, 0.68)], 12)


def streetlamp(h, tall=6.4, reach=1.9):
    """腕の付いた街灯。腕は -y へ伸びる"""
    pole(h, tall, 0.085)
    arm = [(0, 0, tall - 0.1), (0, -reach * 0.25, tall + 0.32), (0, -reach * 0.65, tall + 0.50), (0, -reach, tall + 0.46)]
    h.pipe('zinc', arm, 0.038, 8)
    h.box('zinc', (-0.13, -reach - 0.55, tall + 0.36), (0.13, -reach + 0.10, tall + 0.52), 0.04)
    h.box('dust', (-0.10, -reach - 0.50, tall + 0.33), (0.10, -reach + 0.02, tall + 0.362), 0.02)


def hydrant(h, key='red'):
    """消火栓"""
    h.lathe(key, [(0.0, 0), (0.17, 0), (0.17, 0.035), (0.115, 0.05), (0.105, 0.10), (0.105, 0.46), (0.135, 0.475), (0.135, 0.515), (0.115, 0.53), (0.105, 0.60), (0.075, 0.665), (0.035, 0.695), (0.035, 0.735), (0, 0.735)], 16)
    for a, r, z, out in ((90, 0.045, 0.40, 0.16), (-90, 0.045, 0.40, 0.16), (0, 0.062, 0.36, 0.17)):
        with h.at(T(0, 0, z), R('Z', a), R('X', 90)):
            h.lathe(key, [(r, 0.05), (r, out - 0.03), (r * 1.28, out - 0.03), (r * 1.28, out + 0.015), (r * 0.5, out + 0.03), (r * 0.5, out + 0.06), (0, out + 0.06)], 10)


def meter(h):
    """パーキングメーター"""
    h.lathe('zinc', [(0.032, 0), (0.032, 1.05), (0.05, 1.06), (0.05, 1.12)], 10)
    with h.at(T(0, -0.055, 1.12)):
        dome = [(-0.085, 0), (0.085, 0), (0.095, 0.16)] + [(math.cos(a) * 0.095, 0.18 + math.sin(a) * 0.095) for a in np.linspace(0, math.pi, 9)] + [(-0.095, 0.16)]
        with h.at(T(0, 0.11, 0)):
            h.prism('zinc', dome, 0.11, round_=0.012)
        h.box('glass', (-0.055, -0.004, 0.13), (0.055, 0.004, 0.22), 0)


def mailbox(h):
    """上が丸い、青い郵便ポスト"""
    w, d, t = 0.62, 0.56, 1.05
    side = [(-d / 2, 0.16), (d / 2, 0.16), (d / 2, t - 0.16)] + [(math.cos(a) * d / 2, t - 0.16 + math.sin(a) * d / 2 * 0.92) for a in np.linspace(0, math.pi, 13)][1:-1] + [(-d / 2, t - 0.16)]
    with h.at(T(-w / 2, 0, 0), R('Z', 90)):
        h.prism('blue', side, w, round_=0.014, loose=False)
    for x in (-w / 2 + 0.05, w / 2 - 0.05):
        for y in (-d / 2 + 0.05, d / 2 - 0.05):
            h.box('blue', (x - 0.03, y - 0.03, 0), (x + 0.03, y + 0.03, 0.18), 0.006)
    h.box('blue', (-w / 2 + 0.07, -d / 2 - 0.03, t - 0.24), (w / 2 - 0.07, -d / 2 + 0.03, t - 0.05), 0.02)
    h.box('zinc', (-0.10, -d / 2 - 0.055, t - 0.12), (0.10, -d / 2 - 0.03, t - 0.095), 0.006)


def newsbox(h, key='red'):
    """新聞の自動販売機"""
    h.box('black', (-0.05, -0.05, 0), (0.05, 0.05, 0.45), 0)
    h.box(key, (-0.24, -0.20, 0.42), (0.24, 0.20, 1.02), 0.02)
    h.box('dust', (-0.18, -0.206, 0.56), (0.18, -0.198, 0.90), 0.004)
    h.box(key, (-0.24, -0.16, 1.02), (0.24, 0.16, 1.16), 0.03)


def barrier(h, long_=3.05, tall=0.84, key='cement'):
    """道をふさぐ、コンクリートの防護柵。原点は、底の真ん中。長い向きが x"""
    side = [(0.305, 0), (0.305, 0.075), (0.18, 0.33), (0.085, tall), (-0.085, tall), (-0.18, 0.33), (-0.305, 0.075), (-0.305, 0)]
    n = max(3, round(long_ / 0.5))
    chips = [(h.rng.uniform(-long_ / 2, long_ / 2), h.rng.uniform(0.05, 0.14)) for _ in range(3)]
    verts, seats = [], []
    around = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.array(side), axis=0), axis=1))])
    for i in range(n + 1):
        x = -long_ / 2 + long_ * i / n
        bite = sum(d * max(0, 1 - abs(x - c) / 0.35) for c, d in chips)
        for j, (y, z) in enumerate(side):
            verts.append((x, y + h.rng.normal(0, 0.003), z - (bite if z == tall else 0) + h.rng.normal(0, 0.003)))
            seats.append((around[j], x))
    m = len(side)
    h.add(key, verts, [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n) for j in range(m - 1)], None, True, None, seats)
    for x, order in ((0, 1), (n, -1)):
        h.add(key, verts[x * m:(x + 1) * m], [tuple(range(m))[::-order]], None, True)
    for x in (-long_ * 0.3, long_ * 0.3):
        h.box('dark', (x - 0.17, -0.309, 0), (x + 0.17, 0.309, 0.07), 0)


def wire(h, a, b, sag=0.5, r=0.011, key='black', n=14):
    """たるんだ電線"""
    a, b = np.array(a, float), np.array(b, float)
    h.pipe(key, [a + (b - a) * t - (0, 0, sag * 4 * t * (1 - t)) for t in np.linspace(0, 1, n)], r, 4, caps=False)


def rubble(h, count, spread, high=0.5, key='brick', size=(0.21, 0.10, 0.065), slabs=0):
    """くずれ落ちた、れんがの山。原点は、山の真ん中"""
    for _ in range(count):
        r, a = abs(h.rng.normal(0, 0.45)), h.rng.uniform(0, TAU)
        z = high * math.exp(-(r / 0.45) ** 2) * h.rng.uniform(0.2, 1.0)
        with h.at(T(math.cos(a) * r * spread, math.sin(a) * r * spread, z), R('Z', h.rng.uniform(0, 360)), R('X', h.rng.normal(0, 30)), R('Y', h.rng.normal(0, 30))):
            k = h.rng.uniform(0.5, 1.0)
            h.box(key, (-size[0] / 2 * k, -size[1] / 2, -size[2] / 2), (size[0] / 2 * k, size[1] / 2, size[2] / 2), 0.006)
    for _ in range(slabs):
        r, a = h.rng.uniform(0.1, 0.8), h.rng.uniform(0, TAU)
        with h.at(T(math.cos(a) * r * spread, math.sin(a) * r * spread, high * 0.4), R('Z', h.rng.uniform(0, 360)), R('X', h.rng.uniform(-35, 35))):
            w, d = h.rng.uniform(0.3, 0.7), h.rng.uniform(0.2, 0.5)
            h.box('cement', (-w, -d, -0.07), (w, d, 0.07), 0.03, crook=0.06)
