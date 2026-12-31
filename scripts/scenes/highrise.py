"""
通りの奥に立つ、2 つの高い建物（make_street.py の far が置く）：寄りかかって、首の折れた塔と、それを屋根のかどで受けとめた塔。
霧の向こうでも、紙の箱に見えないように、床・柱・窓わくを実寸で組み、こわれた所では、中の階までのぞかせる（こわれ方は wreckage.py）。
原点は、建物の底の真ん中。カメラから見えるのは、表（-y）と左（-x）だけなので、細かい物はその 2 面にだけ作る
"""
import math

import numpy as np

from heap import R, T, TAU
from wreckage import BACK, BAY, FRONT, LEFT, STEP, Harm, beams, bristles, bush, drape, flap, paint, plate, storeys, vine, worn


def skins(h):
    """高い建物だけで使う質感：色ガラスの板・金属の桟・遠くのつたの葉"""
    h.skin('panel', None, tint=(0.070, 0.112, 0.104), rough=0.42, vary=0.22)
    h.skin('fin', None, tint=(0.34, 0.30, 0.235), rough=0.62, vary=0.10)
    h.skin('leaf', None, tint=(0.120, 0.200, 0.036), rough=0.95, vary=0.24, two=True)
    return h


# ---- 外の壁 ----

def cast(h, key, w, tone, shade):
    """
    打ち放しの窓わく 1 ます。窓は 0.5 m 引っこみ、下の台は、外へ斜めに落ちる。
    shade は、日のほうを向いた面だけに掛ける暗さ
    """
    t = STEP
    outer, front = [(0, 0), (w, 0), (w, t), (0, t)], [(0.20, 0.55), (w - 0.20, 0.55), (w - 0.20, t - 0.28), (0.20, t - 0.28)]
    rear = [(0.33, 1.00), (w - 0.33, 1.00), (w - 0.33, t - 0.42), (0.33, t - 0.42)]
    verts = [(x, 0, z) for x, z in outer] + [(x, 0, z) for x, z in front] + [(x, 0.5, z) for x, z in rear]
    faces = [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4 + i, 4 + (i + 1) % 4, 8 + (i + 1) % 4, 8 + i) for i in range(4)]
    h.add(key, verts, faces[:5] + faces[6:], None, False, tone)
    h.add(key, [verts[i] for i in faces[5]], [(0, 1, 2, 3)], None, False, tone * shade)
    return rear[0][0], rear[1][0], rear[0][1], rear[2][1]


def sheet(h, key, l, r, d, u, y, tone=None):
    paint(h, key, [(l, y, d), (r, y, d), (r, y, u), (l, y, u)], [(0, 1, 2, 3)], tone)


def pane(h, l, r, d, u, y, lost):
    """窓 1 枚：曇ったガラス・割れ残り・下がったままのブラインド・何もない。lost は、ガラスのない割合"""
    if h.rng.random() > lost:
        return sheet(h, 'dust' if h.rng.random() < 0.3 else 'glass', l, r, d, u, y)
    dice = h.rng.random()
    if dice < 0.34:
        xs, hs = np.linspace(l, r, 5), h.rng.uniform(0.05, 0.75, 5) * (u - d) * h.rng.uniform(0.4, 1)
        paint(h, 'dust', [p for x, high in zip(xs, hs) for p in ((x, y, d), (x, y, d + high))], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(4)])
    elif dice < 0.52:
        drop, slope = h.rng.uniform(0.3, 0.9) * (u - d), h.rng.normal(0, 0.16)
        paint(h, 'pale', [(l, y + 0.08, u - drop - slope), (r, y + 0.08, u - drop + slope), (r, y + 0.08, u), (l, y + 0.08, u)], [(0, 1, 2, 3)], 0.8)


def frames(h, key, harm, wide, deep, floors, turn, glazed=True):
    """彫りの深い窓わくの壁。1 ますが 1 枚の板で、こわれた所では、ますごと落ち、そのまわりでは、傾いてぶら下がる"""
    n, spin = round(wide / BAY), np.array(R('Z', turn))[:3, :3]
    w = wide / n
    spots = [(k, floor) for floor in floors for k in range(n)]
    much = harm([spin @ (-wide / 2 + (k + 0.5) * w, -deep / 2, (floor + 0.5) * STEP) for k, floor in spots])
    with h.at(R('Z', turn), T(-wide / 2, -deep / 2, 0)):
        for (k, floor), v in zip(spots, much):
            if v > h.rng.uniform(-0.9, 0.1):
                continue
            loose = v > -1.9 and h.rng.random() < 0.3
            swing = (T(w / 2, -0.12, STEP), R('Y', h.rng.normal(0, 7)), R('X', -h.rng.uniform(2, 9)), T(-w / 2, 0, -STEP)) if loose else ()
            with h.at(T(k * w, 0, floor * STEP), *swing):
                l, r, d, u = cast(h, key, w, worn(spin @ (-wide / 2 + k * w, -deep / 2, floor * STEP)) * (0.9 if turn == LEFT else 1.22), 0.45 if turn == FRONT else 0.8)
                if glazed:
                    pane(h, l, r, d, u, 0.5, np.clip(0.42 + 0.16 * (v + 4), 0.38, 1))
                    if h.rng.random() < 0.8:
                        sheet(h, 'sash', (l + r) / 2 - 0.045, (l + r) / 2 + 0.045, d, u, 0.46)


def curtain(h, harm, wide, deep, floors, turn):
    """色ガラスと金属の桟の壁。床の前の板と、2 枚ずつの窓を、縦の桟がつなぐ"""
    n, spin = round(wide / BAY), np.array(R('Z', turn))[:3, :3]
    w, spot = wide / n, lambda k, floor: spin @ (-wide / 2 + k * w, -deep / 2, (floor + 0.5) * STEP)
    cells = {(k, floor): v for (k, floor), v in zip([(k, f) for f in floors for k in range(n)], harm([spot(k + 0.5, f) for f in floors for k in range(n)]))}
    bars = {(k, floor): v for (k, floor), v in zip([(k, f) for f in floors for k in range(n + 1)], harm([spot(k, f) for f in floors for k in range(n + 1)]))}
    with h.at(R('Z', turn), T(-wide / 2, -deep / 2, 0)):
        for (k, floor), v in cells.items():
            if v > h.rng.uniform(-0.8, 0.2):
                continue
            with h.at(T(k * w, 0, floor * STEP)):
                if h.rng.random() > 0.06:
                    sheet(h, 'panel', 0, w, -0.25, 0.95, 0)
                for z in (-0.28, 0.95):
                    paint(h, 'fin', [(0, 0, z), (w, 0, z), (w, -0.09, z), (0, -0.09, z), (w, -0.09, z + 0.11), (0, -0.09, z + 0.11)], [(1, 0, 3, 2), (3, 2, 4, 5)], 0.8)
                lost = np.clip(0.34 + 0.13 * (v + 4), 0.26, 1)
                for l, r in ((0, w / 2), (w / 2, w)):
                    pane(h, l, r, 1.06, STEP - 0.28, 0.02, lost)
                sheet(h, 'fin', w / 2 - 0.035, w / 2 + 0.035, 1.06, STEP - 0.28, -0.03)
        # 縦の桟。日のほうを向いた面は、cast と同じわけで、暗く塗っておく。すれすれに見える左の面では、細かすぎてちらつくので、間引く
        for (k, floor), v in bars.items():
            if v < 0.3 and (turn == FRONT or k % 2 == 0):
                x, z = k * w, floor * STEP
                at = [(x - 0.09, 0, z), (x - 0.09, -0.36, z), (x + 0.09, -0.36, z), (x + 0.09, 0, z), (x - 0.09, 0, z + STEP), (x - 0.09, -0.36, z + STEP), (x + 0.09, -0.36, z + STEP), (x + 0.09, 0, z + STEP)]
                paint(h, 'fin', at, [(1, 2, 6, 5), (2, 3, 7, 6)], 1.0 if turn == FRONT else 0.6)
                paint(h, 'fin', at, [(0, 1, 5, 4)], 0.36)


# ---- 2 つの建物 ----

def leaning(h):
    """寄りかかった塔。受けとめられた所で首が折れ、上の 4 階は、もう一段かたむいて、左側が口を開けている"""
    wide, neck = 15.4, 17
    half = wide / 2
    harm = Harm(3.0, [((-2.4, -half, 35), (5.6, 4.4, 4.6)), ((half + 1.0, 0, 56), (4.4, 10, 3.6)), ((-half - 1.2, 0, 57.2), (6.0, 14, 3.6)), ((-half - 0.5, -half, 53.5), (6.5, 8, 5.6)),
                      ((4.4, -half, 46), (2.2, 1.0, 4.6)), ((3.4, -half, 24), (1.8, 1.0, 3.2)), ((-half, -2, 45), (1.0, 2.6, 4)), ((-half, 3, 24), (1.0, 2.6, 5))],
                lambda x, y: 66.8 + 0.42 * (x + half) + 0.10 * y + 1.3 * np.sin(1.15 * x + 0.6) + 0.9 * np.sin(2.3 * x + 2.0))
    for floors, steps in ((range(0, neck), ()), (range(neck, 21), (T(half, 0, neck * STEP), R('Y', 9), T(-half, 0, -neck * STEP)))):
        with h.at(*steps):
            edges = storeys(h, 'cement', harm, wide, wide, floors, (2.6, 2.0))
            for turn in (FRONT, LEFT):
                frames(h, 'cement', harm, wide, wide, floors, turn)
            # 裏の窓わくは、穴の向こうに空が透ける階にだけ作る
            frames(h, 'cement', harm, wide, wide, floors if steps else range(7, 14), BACK, False)
            if steps:
                ring, torn = harm.ring(h.rng, wide, wide, 21 * STEP, (6.4, 4.0))
                plate(h, 'cement', ring, 21 * STEP)
                beams(h, 'cement', ring, 21 * STEP)
                bristles(h, ring, torn, 21 * STEP, 0.7)
                # 折れた首からのぞく、昇降機の壁
                h.box('cement', (-1.6, -2.4, neck * STEP - 3.2), (4.0, 3.4, neck * STEP - 0.3), 0, tone=0.72, crook=0.3)
            else:
                flap(h, 'cement', (-2.6, -4.2, 11 * STEP), 4, (6.0, 3.6), 52)
                flap(h, 'cement', (-0.6, -4.8, 10 * STEP), -8, (4.2, 2.6), 30)
                h.box('cement', (-1.6, -2.4, 16 * STEP), (4.0, 3.4, neck * STEP - 0.9), 0, tone=0.72, crook=0.4)
            drape(h, edges, 5, (4, 11), (-0.4, -1, 0.25))
            for k in h.rng.permutation(len(edges))[:12]:
                bush(h, edges[k], h.rng.uniform(0.6, 1.4), 22)


def standing(h):
    """受けとめた塔。左の手前のかどは、つぶれて、床が垂れ下がっている。屋上には、機械の部屋と、折れたアンテナ"""
    wide, tall = 17.6, 16
    half, roof = wide / 2, tall * STEP
    harm = Harm(8.0, [((-half - 0.6, -4.5, roof + 0.6), (7.0, 9.5, 7.4)), ((2.6, -half, 38), (2.6, 1.0, 5.8)), ((6.2, -half, 19), (1.6, 1.0, 4.4)), ((-half, 0, 30), (1.0, 3.4, 5.5))])
    edges = storeys(h, 'concrete', harm, wide, wide, range(tall), (2.6, 3.0))
    ring, torn = harm.ring(h.rng, wide, wide, roof, (3.0, 3.0))
    plate(h, 'concrete', ring, roof)
    beams(h, 'concrete', ring, roof)
    bristles(h, ring, torn, roof, 0.7)
    for turn in (FRONT, LEFT):
        curtain(h, harm, wide, wide, range(tall), turn)
        # 屋上のふち
        spin = np.array(R('Z', turn))[:3, :3]
        for k in range(8):
            if harm(spin @ (-half + (k + 0.5) * BAY, -half, roof + 0.4))[0] < -0.4:
                with h.at(R('Z', turn), T(-half + k * BAY, -half, roof)):
                    h.box('fin', (0, -0.42, -0.3), (BAY, 0, 0.75), 0, tone=0.92)
    for at, turn, size, tilt in (((-3.4, -4.6, roof - 0.2), -58, (6.5, 4.4), 48), ((-4.2, -5.4, 15 * STEP), -40, (5.6, 3.6), 38), ((-5.6, -5.6, 14 * STEP), -52, (4.4, 2.6), 62)):
        flap(h, 'concrete', at, turn, size, tilt)
    # 機械の部屋と、冷やす筒
    h.box('concrete', (-1.5, -2.6, roof), (6.4, 5.0, roof + 3.6), 0, tone=0.85)
    for i in range(9):
        h.box('dark', (0.2, -2.66, roof + 0.7 + i * 0.27), (4.6, -2.6, roof + 0.85 + i * 0.27), 0)
    for x in (2.2, 5.0):
        with h.at(T(x, 1.4, 0)):
            h.lathe('zinc', [(0.95, roof + 3.6), (0.95, roof + 4.9), (0.75, roof + 5.2)], 12)
    mast(h, (-0.4, 1.0, roof + 3.6))
    drape(h, edges, 5, (4, 11), (-0.5, -1, 0.25))
    # 屋上のふちから垂れるつたは、右寄りに 1 かたまり
    for x in h.rng.normal(5.2, 1.5, 26):
        if x < half:
            vine(h, (x, -half - 0.5, roof + 0.7), max(1.5, 9 - 2.6 * abs(x - 5.2) + h.rng.normal(0, 1.4)))
    for x in h.rng.uniform(-1, half, 8):
        bush(h, (x, -half + 0.6, roof + 0.4), h.rng.uniform(0.7, 1.5), 24)


def mast(h, at, tall=9.0, wide=0.55):
    """格子のアンテナ。上の 3 分の 1 で折れて、垂れている"""
    knee = 0.62
    def leg(a, t):
        low = np.array([math.cos(a) * wide * (1 - 0.35 * t), math.sin(a) * wide * (1 - 0.35 * t), tall * t])
        if t > knee:
            low[0] -= (t - knee) * tall * 0.75
            low[2] = tall * (knee + (t - knee) * 0.35)
        return low + at
    turns = (0.4, 0.4 + TAU / 3, 0.4 + TAU * 2 / 3)
    for a in turns:
        h.pipe('iron', [leg(a, t) for t in (0, 0.3, knee, 0.8, 1)], 0.06, 4, caps=False)
    for k in range(9):
        for a, b in zip(turns, turns[1:] + turns[:1]):
            h.pipe('iron', [leg(a, k / 9), leg(b, (k + 1) / 9)], 0.035, 3, caps=False)
