"""
The Last of Us の世界の大通りを、はじめから自分で作る：水につかった道と歩道・両側のれんがの建物・角のくずれた建物・傾いた高い建物・映画館・道に残った物（壁をはう つた は make_overgrowth.py、車は make_wrecks.py）。
座標は、サイトで置く場所のまま（x が右、y が通りの奥、z が上。サイトでは（x, z, -y））。水面は z = -0.06、歩道は z = 0。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_street.py -- [west | east | ruin | far | cinema | ground | gear | kerb | perch …]
できたら: node scripts/pack-models.mjs last
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from cloth import thin  # noqa: E402
from craft import QUICK  # noqa: E402
from kit import arguments, start  # noqa: E402
from paintwork import noise  # noqa: E402
from sculpt import Clay, points  # noqa: E402
from downtown import (BAND, awning, barrier, escape, facade, face, fascia, hull, hydrant, letters, mailbox, meter, molding, newsbox, plied, pole, rubble, sash, shopfront,
                      shutter, signal, skins, streetlamp, wire)
from heap import Heap, R, S, T, TAU  # noqa: E402

LEFT, RIGHT = 0.25, 14.0        # 両側の壁の x
KERB = (2.6, 11.4)              # 歩道のふちの x
BAY = 4.47                      # 左の建物の、店先 1 つ分の幅。作品の写真は、1 つの店先に 1 枚ずつ貼られる（LastWorks.tsx の SLOTS）
WEST = -3.89                    # 左の建物の始まりの y
CORNER = 27.4                   # 交差点の手前の角の y
ISLES = [(5.8, 0.9, 3.4), (4.4, 9.5, 1.7), (9.6, 17.0, 2.2), (3.6, 21.0, 2.4), (11.0, 7.4, 1.3), (6.6, 29.0, 2.6), (3.0, 45.0, 4.0)]  # 盛り上がった道（x, y, 半径）。street.ts の ISLES と同じ。はじめの 1 つに、最後の章のギターが立つ


def pier(h, x, tall, key, wide=0.36, out=0.14):
    """店先と店先の間の柱"""
    # 台座と笠石に角が隠れると、陰りで柱ごと黒くなるので、すき間を空けて、縦にも割る
    for low, top in zip(np.linspace(0.53, tall - 0.25, 4), np.linspace(0.53, tall - 0.25, 4)[1:]):
        h.box(key, (x - wide, -out, low), (x + wide, 0.02, top), 0, loose=False, tone=1.0)
    h.box('stone', (x - wide - 0.05, -out - 0.05, -0.02), (x + wide + 0.05, 0.02, 0.52), 0.02)
    h.box('stone', (x - wide - 0.05, -out - 0.05, tall - 0.24), (x + wide + 0.05, 0.02, tall), 0.02)


def west():
    """左の建物。1 階は、ふさがれた店先が 7 つ並ぶ。秋の章は、ここを横へ歩く"""
    h = skins(Heap(5))
    base, open_ = 5.2, 4.42
    first, second = 4 * BAY, 7 * BAY
    with h.at(face((LEFT, WEST), (LEFT, CORNER))):
        for key, l, r in (('brick', 0, 4), ('cream', 4, 7)):
            with h.at(T(l * BAY, 0, 0)):
                h.wall(key, (0, 0), ((r - l) * BAY, 0), 0, base, [(k * BAY + 0.31, (k + 1) * BAY - 0.31, 0, open_) for k in range(r - l)], 0.75, 0.30, key)
        for k in range(8):
            pier(h, k * BAY, open_ + 0.06, 'brick' if k < 5 else 'cream')
        w = BAY - 0.62
        fill = [lambda: shutter(h, w, open_, 'green', 2, tone=0.72),
                lambda: plied(h, w, open_),
                lambda: shutter(h, w, open_, 'blue', 3, tone=0.80),
                lambda: h.wall('plaster', (0, 0.10), (w, 0.10), 0, open_, cell=0.6),
                lambda: plied(h, w, open_, 3, tone=0.86),
                lambda: shutter(h, w, open_, 'green', 4, tone=0.9),
                lambda: plied(h, w, open_, 3)]
        for k, make in enumerate(fill):
            with h.at(T(k * BAY + 0.31, 0.10, 0)):
                make()
        names = {0: ('HARDWARE', 'green', (), ()), 1: ('RADIO REPAIR', 'blue', (8,), (3,)), 3: ('BARBER', 'green', (4,), ()), 4: ('DINER', 'red', (), (2,)), 6: ('LAUNDRY', 'blue', (1,), ())}
        for k in range(7):
            with h.at(T(k * BAY + 0.36, -0.03, open_ + 0.10)):
                if k in names:
                    text, key, lost, slip = names[k]
                    fascia(h, BAY - 0.72, 0.60, text, key, lost=lost, slip=slip, size=0.56)
                else:
                    h.box('wood', (0, -0.05, 0.02), (BAY - 0.72, 0.02, 0.56), 0.01, 0)
        molding(h, 'stone', 0, second, base - 0.05, BAND)
        wins = lambda n: [BAY * (k + 0.5) + s * 0.98 for k in range(n) for s in (-1, 1)]
        facade(h, first, base, (3.5, 3.4, 3.2), wins(4), 1.14, 1.95, bands=(1, 2))
        with h.at(T(first, 0, 0)):
            facade(h, second - first, base, (3.3, 3.1), wins(3), 1.05, 1.75, wall='cream', hood='arch', states=(0.5, 0.05, 0.25, 0.1, 0.1), bands=(1,))
        with h.at(T(BAY * 1 + 0.25, 0, 0)):
            escape(h, 3.97, [base + 0.62, base + 4.12, base + 7.52], ladder=2.2)
        hull(h, first, 10.8, 16.2, 'umber', open_ + 0.3)
        with h.at(T(first, 0, 0)):
            hull(h, second - first, 10.8, 12.5, 'cream', open_ + 0.3)
        # 雨どい
        for x, top in ((first - 0.18, 15.2), (0.2, 15.2)):
            h.pipe('iron', [(x, -0.19, 0.6), (x, -0.19, open_), (x, -0.30, base + 0.2), (x, -0.14, base + 0.7), (x, -0.12, top)], 0.055, 8)
    # 奥の低い建物の上に見える、手前の建物の横の壁
    h.wall('umber', (LEFT, WEST + first), (LEFT - 11, WEST + first), 11, 16.25, cell=1.2)
    h.send('last-west', far=1.6, views=((75, 6), (40, 14)), floor=0)


def east():
    """右の建物：手前の 4 階建てと、2 階建ての楽器店"""
    h = skins(Heap(6))
    south, mid, north = -6.0, 9.0, 20.0
    with h.at(face((RIGHT, mid), (RIGHT, south))):
        long_, base = mid - south, 4.5
        cut = long_ / 3
        holes = [(k * cut + 0.38, (k + 1) * cut - 0.38, 0, 3.72) for k in range(3)]
        h.wall('umber', (0, 0), (long_, 0), 0, base, holes, 0.8, 0.25, 'umber')
        for k in range(4):
            pier(h, k * cut, 3.8, 'umber', 0.42)
        w = cut - 0.76
        for k, make in enumerate((lambda: shopfront(h, w, 3.72, (w - 1.3, 1.15)), lambda: shutter(h, w, 3.72, 'blue', 3, 0.7), lambda: shopfront(h, w, 3.72))):
            with h.at(T(k * cut + 0.38, 0.06, 0)):
                make()
        with h.at(T(0.42, -0.03, 3.86)):
            fascia(h, cut - 0.84, 0.56, 'COFFEE', 'red', lost=(3,), size=0.58)
        with h.at(T(cut * 2 + 0.42, -0.03, 3.86)):
            fascia(h, cut - 0.84, 0.56, 'PHARMACY', 'green', size=0.54)
        with h.at(T(0.35, -0.16, 3.80)):
            awning(h, cut - 0.7, 1.35, 0.85)
        molding(h, 'stone', 0, long_, base - 0.04, BAND)
        facade(h, long_, base, (3.5, 3.4, 3.2), [long_ * (k + 0.5) / 6 for k in range(6)], 1.2, 1.95, wall='umber', bands=(1, 2, 3))
        with h.at(T(long_ / 6 * 2 + 0.25, 0, 0)):
            escape(h, 4.5, [base + 0.6, base + 4.1, base + 7.5], ladder=2.0)
        hull(h, long_, 10.8, 15.5, 'umber', 3.95)
    # 低い店の上に見える、横の壁。色あせた広告が残っている
    h.wall('umber', (RIGHT + 11, mid), (RIGHT, mid), 7.0, 15.55, cell=1.2)
    with h.at(face((RIGHT + 11, mid), (RIGHT, mid))):
        letters(h, 'SORA', 'pale', 2.3, (5.6, 11.6), deep=0.004, weight=1.25, tone=(0.52, 0.50, 0.45))
        letters(h, 'RADIO MUSIC', 'pale', 0.95, (5.6, 9.9), deep=0.004, weight=1.1, tone=(0.40, 0.39, 0.36))

    with h.at(face((RIGHT, north), (RIGHT, mid))):
        long_, base = north - mid, 4.3
        h.wall('brick', (0, 0), (long_, 0), 0, base + 0.1, [(0.6, long_ - 0.6, 0, 3.45)], 0.8, 0.30, 'brick')
        hull(h, long_, 10.8, 8.15, 'brick', 3.7)
        for x in (0.25, long_ - 0.25):
            pier(h, x, 3.55, 'brick', 0.32)
        with h.at(T(0.6, 0.06, 0)):
            shopfront(h, long_ - 1.2, 3.45, (4.2, 1.3), state=0.7)
        with h.at(T(0.55, -0.03, 3.56)):
            fascia(h, long_ - 1.1, 0.78, 'SORA MUSIC', 'green', size=0.62, slip=(8,))
        with h.at(T(0.5, -0.17, 3.50)):
            awning(h, long_ - 1.0, 1.45, 0.80, ((0.50, 0.43, 0.33), (0.34, 0.085, 0.060)), torn=0.22)
        molding(h, 'stone', 0, long_, base + 0.06, BAND)
        facade(h, long_, base + 0.1, (3.0,), [long_ * (k + 0.5) / 5 for k in range(5)], 1.25, 1.75, hood='arch', states=(0.5, 0.1, 0.2, 0.1, 0.1), bands=(), top=0.8, aircon=0.25)
    h.send('last-east', far=1.6, views=((285, 6), (250, 14)), floor=0)


def ruin():
    """右の角の建物。こちら側の角がくずれ落ちて、部屋の中が見える"""
    h = skins(Heap(7))
    a, b, deep = 20.0, CORNER, 7.5
    base, floors = 4.6, [4.6, 8.0, 11.3, 14.5]
    rng = h.rng

    def lost(u, v, z):
        """くずれた所。u は通り沿いの y、v は通りから奥への長さ。下から上へ、大きく口を開ける"""
        return (u - a) * 0.95 + v * 0.75 < (z - 5.2) * 0.62 + 0.55 * math.sin(z * 2.1 + u) + 0.3 * math.sin(z * 5.3 + v * 3)

    def torn(key, start_, end, seat, wins=(), outward=1):
        """くずれた縁が、れんがの段のまま残る壁。seat(s) は、壁に沿った長さから（y, 奥への長さ）"""
        s0, s1 = np.array(start_, float), np.array(end, float)
        long_ = np.linalg.norm(s1 - s0)
        us = np.unique(np.round(np.concatenate([np.arange(0, long_, 0.36), [long_], *[(l, r) for l, r, _, _ in wins]]), 3))
        vs = np.unique(np.round(np.concatenate([np.arange(0, 15.2, 0.36), [15.2], *[(d, u) for _, _, d, u in wins]]), 3))
        with h.at(face(s0, s1)):
            keep = np.zeros((len(us) - 1, len(vs) - 1), bool)
            for i in range(len(us) - 1):
                for j in range(len(vs) - 1):
                    u, z = (us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2
                    keep[i, j] = not lost(*seat(u), z) and not any(l < u < r and d < z < t for l, r, d, t in wins)
            verts = [(u, 0, z) for z in vs for u in us]
            n = len(us)
            faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for i in range(len(us) - 1) for j in range(len(vs) - 1) if keep[i, j]]
            h.add(key, verts, faces, None, False, None, [(u, z) for z in vs for u in us])
            # 壁の厚みと、裏（部屋の側）
            t = 0.32
            for i in range(len(us) - 1):
                for j in range(len(vs) - 1):
                    if not keep[i, j]:
                        continue
                    u0, u1, z0, z1 = us[i], us[i + 1], vs[j], vs[j + 1]
                    h.add('plaster', [(u0, t, z0), (u1, t, z0), (u1, t, z1), (u0, t, z1)], [(3, 2, 1, 0)], None, False, 0.62)
                    for di, dj, p, q in ((-1, 0, (u0, z1), (u0, z0)), (1, 0, (u1, z0), (u1, z1)), (0, -1, (u0, z0), (u1, z0)), (0, 1, (u1, z1), (u0, z1))):
                        ii, jj = i + di, j + dj
                        if 0 <= ii < len(us) - 1 and 0 <= jj < len(vs) - 1 and keep[ii, jj]:
                            continue
                        h.add(key, [(p[0], 0, p[1]), (q[0], 0, q[1]), (q[0], t, q[1]), (p[0], t, p[1])], [(3, 2, 1, 0)], None, True, 0.75)

    wide = b - a
    spots = [(wide * (k + 0.5) / 3 - 0.55, wide * (k + 0.5) / 3 + 0.55, z + 0.85, z + 2.65) for z in floors[:3] for k in range(3)]
    front = [s for s in spots if not lost(b - (s[0] + s[1]) / 2, 0, s[2] + 0.4) and not lost(b - s[1], 0, s[3])]
    shop = [(0.5, wide - 0.5, 0, 3.5)]
    torn('umber', (RIGHT, b), (RIGHT, a), lambda u: (b - u, 0), front + shop)
    # 低い店の上に出た、手前の横の壁
    torn('umber', (RIGHT, a), (RIGHT + deep, a), lambda u: (a, u), [(3.6, 4.7, z + 0.85, z + 2.55) for z in floors[1:3]])
    with h.at(face((RIGHT, b), (RIGHT, a))):
        for l, r, d, t in front:
            with h.at(T(l, 0, d)):
                sash(h, r - l, t - d, 'mixed', 0.24)
            h.box('stone', (l - 0.12, -0.10, d - 0.11), (r + 0.12, 0.04, d), 0.014)
            h.box('stone', (l - 0.15, -0.035, t), (r + 0.15, 0.05, t + 0.24), 0.012)
        with h.at(T(0.5, 0.06, 0)):
            shopfront(h, wide - 1.0, 3.5, (2.2, 1.2))
        with h.at(T(0.45, -0.03, 3.62)):
            fascia(h, wide - 0.9, 0.66, 'BOOKS', 'blue', size=0.58)
        molding(h, 'stone', 0, wide, base - 0.24, BAND)
        h.wall('dark', (0, 1.7), (wide, 1.7), -0.4, base - 0.24, cell=2)
    # 床板。くずれた縁は、ぎざぎざに欠けて、鉄筋が垂れる
    for z in floors:
        cells = 0.42
        nx, ny = int(deep / cells), int(wide / cells)
        for i in range(nx):
            for j in range(ny):
                v, u = (i + 0.5) * cells, a + (j + 0.5) * cells
                if lost(u, v, z + 0.4):
                    continue
                h.box('cement', (RIGHT + 0.3 + i * cells, a + 0.25 + j * cells, z - 0.24), (RIGHT + 0.3 + (i + 1) * cells + 0.002, a + 0.25 + (j + 1) * cells + 0.002, z), 0, loose=False, tone=0.85)
                if lost(u - cells, v, z + 0.4) or lost(u, v - cells, z + 0.4):
                    for _ in range(2):
                        x0, y0 = RIGHT + 0.3 + (i + rng.random()) * cells, a + 0.25 + (j + rng.random()) * cells
                        way = np.array([-0.5 + rng.normal(0, 0.3), -0.8 + rng.normal(0, 0.3), 0])
                        reach = rng.uniform(0.25, 0.85)
                        h.pipe('iron', [(x0, y0, z - 0.12), tuple(np.array([x0, y0, z - 0.12]) + way * reach * 0.6 + (0, 0, -0.04)), tuple(np.array([x0, y0, z - 0.12]) + way * reach + (0, 0, -reach * 0.55))], 0.011, 4, caps=False)
    # 部屋の奥の壁と仕切り。階ごとに、色あせた壁紙の色が違う
    tints = [(0.66, 0.70, 0.58), (0.78, 0.60, 0.48), (0.60, 0.68, 0.70), (0.76, 0.72, 0.58)]
    for z, top, tint in zip(floors[:3], floors[1:], tints):
        for p, q in (((RIGHT + 4.6, a + 0.4), (RIGHT + 4.6, b)), ((RIGHT + 0.3, a + 4.5), (RIGHT + 4.6, a + 4.5))):
            with h.at(face(q, p)):
                l = math.dist(p, q)
                door = (l * 0.35, l * 0.35 + 0.95, z, z + 2.1)
                h.wall('plaster', (0, 0), (l, 0), z, top - 0.24, [door], 0.8, 0.12, 'sash', tone=tint)
                h.add('dark', [(door[0] - 0.2, 0.5, z), (door[1] + 0.2, 0.5, z), (door[1] + 0.2, 0.5, z + 2.3), (door[0] - 0.2, 0.5, z + 2.3)], [(0, 1, 2, 3)])
    # 残った家具：傾いた寝台と、たんす
    with h.at(T(RIGHT + 3.2, a + 3.4, floors[1]), R('Z', 14), R('X', -6)):
        h.box('sash', (-0.95, -0.7, 0.22), (0.95, 0.7, 0.34), 0.02)
        h.box('cloth', (-0.93, -0.68, 0.34), (0.93, 0.68, 0.52), 0.06, tone=0.8)
        for x in (-0.95, 0.95):
            h.box('iron', (x - 0.02, -0.7, 0), (x + 0.02, 0.7, 0.75 if x > 0 else 0.5), 0.01)
    with h.at(T(RIGHT + 3.9, a + 5.6, floors[2])):
        h.box('wood', (-0.3, -0.5, 0), (0.3, 0.5, 1.15), 0.015)
    # 足もとの、がれき
    for x, y, n, r in ((RIGHT - 0.9, a - 0.2, 240, 1.9), (RIGHT - 1.6, a + 1.6, 110, 1.5)):
        with h.at(T(x, y, 0)):
            rubble(h, n, r, 0.75, 'umber', slabs=7)
    h.send('last-ruin', far=2.2, views=((285, 10), (225, 16)), floor=0)


def tower(h, wide, deep, floors, key='concrete', step=3.4, broken_=0.22):
    """高い建物。階ごとに、壁の帯と窓の帯が重なる。窓の奥は暗く、割れた所は空が抜けない"""
    for turn, w, d in ((0, wide, deep), (90, deep, wide), (180, wide, deep), (270, deep, wide)):
        with h.at(R('Z', turn), T(-w / 2, -d / 2, 0)):
            n = round(w / 2.2)
            for i in range(floors):
                z = i * step
                h.wall(key, (0, 0), (w, 0), z, z + 1.25, cell=5, tone=h.rng.uniform(0.86, 1.05))
                h.add('dark', [(0, 0.35, z + 1.25), (w, 0.35, z + 1.25), (w, 0.35, z + step), (0, 0.35, z + step)], [(0, 1, 2, 3)])
                h.add(key, [(0, 0, z + 1.25), (w, 0, z + 1.25), (w, 0.35, z + 1.25), (0, 0.35, z + 1.25)], [(0, 1, 2, 3)])
                h.add(key, [(0, 0, z + step), (w, 0, z + step), (w, 0.35, z + step), (0, 0.35, z + step)], [(3, 2, 1, 0)])
                for k in range(n):
                    if h.rng.random() > broken_ + 0.3 * (math.sin(k * 0.9 + i * 0.35 + turn) > 0.7):
                        l, r = w * k / n + 0.14, w * (k + 1) / n - 0.14
                        h.add('dust' if h.rng.random() < 0.6 else 'glass', [(l, 0.16, z + 1.25), (r, 0.16, z + 1.25), (r, 0.16, z + step), (l, 0.16, z + step)], [(0, 1, 2, 3)])
            for k in range(n + 1):
                x = w * k / n
                h.wall(key, (max(0, x - 0.16), -0.10), (min(w, x + 0.16), -0.10), 0, floors * step + 0.9, cell=16, tone=0.94)
            h.wall(key, (0, 0), (w, 0), floors * step, floors * step + 0.9, cell=5)
    top = floors * step
    h.add(key, [(-wide / 2, -deep / 2, top + 0.4), (wide / 2, -deep / 2, top + 0.4), (wide / 2, deep / 2, top + 0.4), (-wide / 2, deep / 2, top + 0.4)], [(0, 1, 2, 3)])


def far():
    """通りの奥：交差点の向こうの建物と、となりの建物に寄りかかった、高い建物"""
    h = skins(Heap(8))
    with h.at(face((LEFT, 37), (LEFT, 63))):
        long_ = 26
        h.wall('brick', (0, 0), (long_, 0), 0, 4.4, [(k * 5.2 + 0.5, k * 5.2 + 4.7, 0, 3.5) for k in range(5)], 1.6, 0.3, 'brick')
        for k in range(5):
            with h.at(T(k * 5.2 + 0.5, 0.1, 0)):
                h.box('dark', (0, 0.4, 0), (4.2, 0.42, 3.5), 0) if k % 2 else h.box('ply', (0, 0, 0), (4.2, 0.03, 3.5), 0)
        facade(h, long_, 4.4, (3.4, 3.3), [long_ * (k + 0.5) / 12 for k in range(12)], 1.1, 1.8, cell=1.8, keys=False, bands=(0,), aircon=0)
        hull(h, long_, 8.9, 12.0, 'brick', 3.7)
    h.wall('brick', (LEFT - 9, 37), (LEFT, 37), 0, 11.95, cell=2)
    # 高い建物は、霧に溶けきらないよう、見た目の大きさを変えずに、入口のカメラのほうへ寄せて縮める
    near = (T(5.4, -3, 0.9), S(0.62), T(-5.4, 3, -0.9))
    with h.at(*near, T(39, 158, -1)):
        tower(h, 17, 17, 16)
    # 寄りかかった建物。根もとは、くずれた階にうずもれている
    with h.at(*near, T(6.0, 150, -5), R('Y', 17), R('Z', 4)):
        tower(h, 15, 15, 21, 'cement', broken_=0.38)
    for x, y, w, d, n in ((-26, 120, 18, 14, 9), (72, 138, 20, 18, 12), (58, 96, 16, 16, 6), (-14, 178, 16, 16, 14)):
        with h.at(*near, T(x, y, -1)):
            tower(h, w, d, n, 'concrete' if n % 2 else 'cement')
    h.send('last-far', far=2.5, views=((5, 5), (30, 12)), floor=-1)


def cinema():
    """春の章でふり返ると見える、通りの突き当たりの映画館。表は +y（通りの奥）を向く"""
    h = skins(Heap(9))
    y, left, right = -14.0, 23.0, -1.0
    with h.at(face((left, y), (right, y))):
        long_ = left - right
        mid = 12.6
        l, r = mid - 6.2, mid + 6.2
        # 両わきの低い棟と、真ん中の高い正面
        for a, b in ((0, l), (r, long_)):
            with h.at(T(a, 0, 0)):
                w = b - a
                h.wall('cream', (0, 0), (w, 0), 0, 4.4, [(0.5, w - 0.5, 0, 3.4)], 0.9, 0.3, 'cream')
                with h.at(T(0.5, 0.08, 0)):
                    plied(h, w - 1.0, 3.4, max(2, round((w - 1) / 1.3)))
                facade(h, w, 4.4, (3.4, 3.2), [w * (k + 0.5) / 3 for k in range(3)], 1.1, 1.9, wall='cream', hood='arch', bands=(0, 1))
                hull(h, w, 9.0, 11.9, 'cream', 3.7)
        with h.at(T(l, -0.6, 0)):
            w = r - l
            h.wall('stone', (0, 0), (w, 0), 0, 15.6, [(0.7, w - 0.7, 0, 3.9)], 0.9, 1.6, 'stone')
            for x in (0, w):
                h.wall('stone', *(((0, 0.6), (0, 0)) if x == 0 else ((w, 0), (w, 0.6))), 0, 15.6, cell=0.9)
            # 縦に走る溝のある柱形と、段になった上の縁
            for k in range(7):
                x = 0.5 + (w - 1.0) * k / 6
                top = 15.2 + 1.5 * (1 - abs(k - 3) / 3)
                for s, o in ((0.34, 0.16), (0.20, 0.26), (0.08, 0.34)):
                    h.box('stone', (x - s, -o, 6.4), (x + s, 0.02, top - (0.34 - s)), 0.02)
            for k, (s, t) in enumerate(((w / 2, 15.9), (w * 0.36, 16.6), (w * 0.2, 17.3))):
                h.box('stone', (w / 2 - s, -0.02, 15.4), (w / 2 + s, 0.5, t), 0.03)
            molding(h, 'stone', 0, w, 6.1, BAND)
            hull(h, w, 9.6, 15.6, 'cement', 4.2)
            # 入口の奥の扉と、切符売り場
            h.box('dark', (0.7, 1.55, 0), (w - 0.7, 1.58, 3.9), 0)
            for k in range(4):
                x = 1.3 + k * (w - 2.6 - 1.7) / 3 + (0.0)
                with h.at(T(x, 1.4, 0)):
                    for d in (0, 0.86):
                        h.box('red', (d + 0.02, 0, 0), (d + 0.84, 0.05, 2.5), 0.012, tone=0.7)
                        h.box('dust', (d + 0.16, -0.012, 1.0), (d + 0.70, 0, 2.2), 0.02)
                        h.box('yellow', (d + (0.74 if d == 0 else 0.08), -0.05, 0.9), (d + (0.78 if d == 0 else 0.12), 0, 1.5), 0.01, tone=0.6)
            with h.at(T(w / 2, 0.35, 0)):
                h.lathe('green', [(0.95, 0), (0.95, 1.0), (1.0, 1.04), (0.9, 1.06)], 10, start=180, end=360)
                h.lathe('dust', [(0.88, 1.06), (0.88, 2.3)], 6, start=180, end=360)
                h.lathe('yellow', [(0.9, 2.3), (1.05, 2.36), (1.05, 2.5), (0.6, 2.72), (0, 2.8)], 10, start=180, end=360, tone=0.7)
            # ひさし：三方に、上映中の題名の字
            z, out, t = 4.25, 3.1, 1.55
            h.box('black', (0.2, -out, z), (w - 0.2, 0, z + 0.12), 0.02)
            h.box('red', (0.2, -out, z + t), (w - 0.2, 0, z + t + 0.22), 0.03)
            for p, q in (((0.3, -0.02), (0.3, -out + 0.1)), ((0.3, -out + 0.1), (w - 0.3, -out + 0.1)), ((w - 0.3, -out + 0.1), (w - 0.3, -0.02))):
                h.wall('pale', p, q, z + 0.13, z + t - 0.01, cell=0.8, tone=1.15)
            for edge in (z + 0.06, z + t + 0.11):
                for k in range(46):
                    x = 0.4 + (w - 0.8) * k / 45
                    if h.rng.random() < 0.72:
                        with h.at(T(x, -out - 0.005, edge), R('X', 90)):
                            h.lathe('pale', [(0.038, 0), (0.034, 0.03), (0, 0.045)], 6)
            with h.at(T(0, -out + 0.095, 0)):
                letters(h, 'SORA STUDIO', 'black', 0.50, (w / 2, z + 0.92), deep=0.012, gap=2.0)
                letters(h, 'GAME PLANNER', 'black', 0.42, (w / 2, z + 0.28), deep=0.012, gap=2.0, lost=(7,), slip=(10,))
                for zz in (z + 0.22, z + 0.80, z + 1.48):
                    h.box('zinc', (0.3, -0.012, zz), (w - 0.3, 0, zz + 0.022), 0)
            for x in (1.2, w - 1.2):
                h.pipe('iron', [(x, -out + 0.4, z + t + 0.2), (x, -0.1, z + 4.2)], 0.028, 6)
            # ひさしの上に立てた、大きな名前。うしろは鉄の骨で支え、最後の 1 字は傾いている
            for k, c in enumerate('SORA'):
                with h.at(T(w / 2 - 3.6 + k * 2.4, -out + 0.35, z + t + 0.26)):
                    letters(h, c, 'red', 2.3, (0, 0), deep=0.22, weight=1.35, slip=(0,) if k == 3 else ())
                    letters(h, c, 'pale', 2.3, (0, 0), deep=0.235, weight=0.45, slip=(0,) if k == 3 else ()) if k < 3 else None
                    for x in (-0.55, 0.55):
                        h.beam('iron', (x, 0.05, 0), (x, 0.05, 2.0), 0.05, 0.05, round_=0)
                        h.beam('iron', (x, 0.05, 1.8), (x, 1.5, 0.0), 0.04, 0.04, round_=0)
    h.send('last-cinema', far=1.8, views=((180, 4), (150, 12)), floor=0)


def ground():
    """割れて水につかった道と、歩道"""
    h = skins(Heap(10))
    rng = h.rng
    bump = lambda x, y: 0.030 * math.sin(x * 1.3 + 0.7 * math.sin(y * 0.5)) + 0.022 * math.sin(y * 1.9 + x * 0.6) + 0.012 * math.sin(x * 4.1 - y * 3.3)

    def height(x, y):
        rise = max((max(0, 1 - math.hypot(x - a, y - b) / r) ** 0.75 for a, b, r in ISLES), default=0)
        return -0.33 + 0.36 * rise + bump(x, y) * (1 + rise)
    x0, x1, y0, y1 = -26, 42, -28, 84
    xs = np.unique(np.concatenate([np.arange(x0, 0, 2.0), np.arange(0, 14.1, 0.5), np.arange(16, x1 + 1, 2.0)]))
    ys = np.unique(np.concatenate([np.arange(y0, -8, 2.0), np.arange(-8, 32, 0.5), np.arange(32, y1 + 1, 1.6)]))
    spots = [(x, y, height(x, y)) for y in ys for x in xs]
    n = len(xs)
    h.add('road', spots, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], None, False, None, [(x, y) for x, y, _ in spots])
    # 盛り上がった所の、割れてめくれた舗装
    for a, b, r in ISLES[:6]:
        for _ in range(9):
            t, q = rng.uniform(0, TAU), rng.uniform(0.35, 1.0) * r
            x, y = a + math.cos(t) * q, b + math.sin(t) * q
            if not KERB[0] + 0.3 < x < KERB[1] - 0.3:
                continue
            with h.at(T(x, y, height(x, y) + 0.03), R('Z', rng.uniform(0, 360)), R('X', rng.uniform(4, 22)), R('Y', rng.uniform(-14, 14))):
                w, d = rng.uniform(0.25, 0.62), rng.uniform(0.2, 0.5)
                h.box('road', (-w, -d, -0.09), (w, d, 0.0), 0.02, crook=0.09)
    # 歩道の板。根に押し上げられて、少しずつ傾く
    for l, r in ((LEFT - 0.05, KERB[0] - 0.16), (KERB[1] + 0.16, RIGHT + 0.05)):
        cols = 2
        for y in np.arange(-7.5 if l > 5 else WEST - 1.6, CORNER, 1.42):
            for c in range(cols):
                w = (r - l) / cols
                with h.at(T(l + w * (c + 0.5), y + 0.71, 0), R('X', rng.normal(0, 0.9)), R('Y', rng.normal(0, 0.9))):
                    h.box('cement', (-w / 2 + 0.008, -0.70, -0.14), (w / 2 - 0.008, 0.70, rng.uniform(-0.012, 0.012)), 0.012, crook=0.006)
    for x in KERB:
        for y in np.arange(-7.5 if x > 5 else WEST - 1.6, CORNER, 1.8):
            with h.at(T(x, y + 0.9, 0), R('Z', rng.normal(0, 0.7)), R('X', rng.normal(0, 0.5))):
                h.box('stone', (-0.15, -0.89, -0.45), (0.15, 0.89, rng.uniform(-0.01, 0.02)), 0.03, tone=0.82)
    h.send('last-ground', far=0.8, views=((10, 30), (0, 70)), samples=32)


def gear():
    """道に残った物：信号・街灯・電線・消火栓・ポスト・防護柵"""
    h = skins(Heap(11))
    # 交差点の角の柱から、道の上へ伸びる信号の腕。名前の札と、信号が 2 つ
    with h.at(T(11.9, CORNER - 0.7, 0)):
        pole(h, 6.6, 0.115)
        arm = [(0, 0, 5.7), (-2.0, 0, 6.05), (-5.0, 0, 6.18), (-8.3, 0, 6.12)]
        h.pipe('zinc', arm, [0.085, 0.075, 0.062, 0.045], 9)
        h.pipe('iron', [(0, 0, 6.5), (-3.2, 0, 6.16)], 0.014, 5)
        for x, tilt in ((-3.6, 3), (-7.4, -7)):
            with h.at(T(x, 0, 6.08), R('Y', tilt)):
                signal(h)
        with h.at(T(-1.6, -0.05, 5.42), R('Y', 2)):
            h.box('green', (-0.92, -0.012, 0), (0.92, 0.012, 0.36), 0.01, tone=0.9)
            for back in (0, 180):
                with h.at(R('Z', back), T(0, -0.012, 0)):
                    letters(h, 'SORA ST', 'pale', 0.20, (0, 0.08), deep=0.004)
    with h.at(T(11.75, 3.2, 0), R('Z', -90), R('X', -2)):
        streetlamp(h)
    # 通りをまたぐ電線
    for a, b, sag in (((LEFT, 11.0, 10.4), (RIGHT, 9.4, 9.6), 0.9), ((LEFT, 11.4, 10.2), (RIGHT, 9.6, 9.3), 1.2), ((LEFT, 26.0, 10.8), (RIGHT, 26.8, 8.0), 1.0), ((LEFT, 1.0, 9.2), (RIGHT, 3.4, 10.4), 1.0)):
        wire(h, a, b, sag)
    # 歩道の物
    with h.at(T(11.85, 13.4, 0), R('Z', -80)):
        hydrant(h)
    for x, y, turn in ((11.7, 5.2, -90), (11.7, 8.0, -90), (11.72, 17.2, -90)):
        with h.at(T(x, y, 0), R('Z', turn), R('X', h.rng.normal(0, 4))):
            meter(h)
    with h.at(T(12.1, 10.6, 0), R('Z', -84)):
        mailbox(h)
    for k, key in enumerate(('red', 'blue', 'yellow')):
        with h.at(T(12.05, 9.7 - k * 0.56, 0), R('Z', -90 + h.rng.normal(0, 5)), R('X', (0, -3, 0)[k])):
            newsbox(h, key)
    # 防護柵。右の 1 つに、無線機が置いてある（street.ts）
    for x, y, turn, tilt in ((4.35, 8.35, 6, 0), (4.0, 10.4, 78, 2.5), (10.0, 11.95, -5, 0), (7.4, 33.0, 4, 0), (4.1, 33.4, -5, 2)):
        with h.at(T(x, y, -0.23), R('Z', turn), R('X', tilt)):
            barrier(h)
    # 立ち入り禁止の札
    with h.at(T(4.2, 8.04, -0.15), R('Z', 6), R('X', -13)):
        h.box('ply', (-0.52, -0.02, 0.12), (0.52, 0, 0.78), 0.004, tone=1.1)
        letters(h, 'ROAD', 'red', 0.20, (0, 0.50), deep=0.003)
        letters(h, 'CLOSED', 'red', 0.20, (0, 0.20), deep=0.003)
    h.send('last-gear', far=0.8, views=((12, 6), (60, 12)), floor=-0.1)


def kerb():
    """左の歩道の物。秋の章では、壁の写真の前に立ってしまうので、別の 1 つにして、しまえるようにする"""
    h = skins(Heap(12))
    for x, y, lean in ((2.25, 12.6, 6), (2.3, -2.6, 0)):
        with h.at(T(x, y, 0), R('Z', 90), R('X', lean)):
            streetlamp(h)
    with h.at(T(2.05, 16.2, 0), R('Z', 95)):
        hydrant(h, 'yellow')
    for x, y in ((2.28, 7.4), (2.28, 19.0)):
        with h.at(T(x, y, 0), R('Z', 90), R('X', h.rng.normal(0, 4))):
            meter(h)
    h.send('last-kerb', far=0.8, views=((12, 6), (60, 12)), floor=-0.1)


def perch():
    """
    表紙の右手前、縫いぐるみのうさぎが腰かける、折れた防護柵（last_reader.py）。長い向きが x で、左の端が折れて、鉄筋がのぞく。
    原点は、うさぎの座る所。すぐそばから見えるので、欠けた角と割れ口まで、形で作る
    """
    h = skins(Heap(31))
    c = Clay((-0.56, -0.36, -0.86), (1.30, 0.36, 0.06), 0.012 if QUICK else 0.0075)
    lo, hi = (-0.56, -0.36, -0.86), (1.30, 0.36, 0.06)
    cut, at = c._part(lo, hi)
    x, y, z = np.moveaxis(at, -1, 0)
    rough = lambda scale, seed: noise(at.reshape(-1, 3), scale, 4, seed).reshape(x.shape)

    def both(a, b, soft):
        """2 つの面の、重なった所。角は、soft（m）だけ丸める"""
        k = np.clip(0.5 + 0.5 * (a - b) / soft, 0, 1)
        return b * (1 - k) + a * k + soft * k * (1 - k)
    # 下ほど広がる両側・上の面・割れた左の端
    wide = np.interp(-z, [0.0, 0.45, 0.52, 0.77, 0.83], [0.092, 0.168, 0.185, 0.300, 0.310])
    snapped = -0.335 - x - 0.10 * z + 0.055 * rough(7, 3.0) + 0.020 * rough(26, 5.0)
    far = both(both(np.abs(y) - wide, z, 0.022), snapped, 0.006)
    # 角の欠けと、表面のでこぼこ。うさぎの座る所は、平らなまま
    far += 0.045 * np.clip(rough(9, 8.0) - 0.05, 0, 1) * np.clip(1 - np.hypot(np.abs(y) - 0.092, z) / 0.06, 0, 1) * np.clip((np.abs(x) - 0.12) / 0.05, 0, 1)
    c.far[cut] = np.maximum.reduce([far + 0.0022 * rough(30, 1.0), -0.83 - z, x - 1.26])
    made = c.smooth(1).whole('perch')
    thin(made, 1200 if QUICK else 5200)
    at = points(made)
    h.add('cement', at, [tuple(f.vertices) for f in made.data.polygons], None, False, 1.05)
    bpy.data.objects.remove(made)
    for y, z, reach, bend in ((-0.045, -0.055, 0.13, 0.05), (0.050, -0.060, 0.08, -0.03), (-0.075, -0.24, 0.15, -0.06), (0.085, -0.26, 0.10, 0.02)):
        h.pipe('iron', [(-0.26 - reach * t * 1.0 - 0.02, y + bend * t ** 2, z - 0.10 * max(0, bend) * t ** 2 * 8 * reach) for t in np.linspace(0, 1, 7)], 0.0062, 7, wobble=0.06)
    h.send('last-perch', far=0.25, views=((0, 8), (-35, 14)), floor=None)


if __name__ == '__main__':
    makers = {one.__name__: one for one in (west, east, ruin, far, cinema, ground, gear, kerb, perch)}
    for name in arguments() or makers:
        start()
        makers[name]()
