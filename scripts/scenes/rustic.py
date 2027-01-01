"""村の建物や道具に、くり返し使う部品：縦板の壁・瓦の屋根・板戸・窓・樽・木箱・薪・石積みの角"""
import math

import numpy as np

from heap import R, T, TAU

WAY = lambda a, b: math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


def woods(h):
    """この村の質感。色は、夜の火と懐中電灯に照らされたときに、ちょうどよく見える濃さ"""
    h.skin('stone', 'medieval_blocks_05', 2.6, (0.40, 0.355, 0.30), 1.0, bump=1.5, vary=0.05)
    h.skin('block', 'rock_face_03', 1.7, (0.46, 0.43, 0.38), 1.0, bump=1.2, vary=0.20)
    h.skin('board', 'rough_wood', 1.25, (0.54, 0.45, 0.36), 1.0, bump=1.4, vary=0.30)
    h.skin('timber', 'rough_wood', 0.95, (0.36, 0.275, 0.205), 1.0, bump=1.4, vary=0.18)
    h.skin('plank', 'weathered_planks', 1.6, (0.72, 0.60, 0.50), 1.0, bump=1.3, vary=0.25)
    h.skin('cut', 'brown_planks_09', 0.8, (0.62, 0.46, 0.31), 1.0, vary=0.22)
    h.skin('tile', 'cracked_red_ground', 0.9, (1.0, 0.72, 0.56), 0.95, bump=0.9, vary=0.34, two=True)
    h.skin('iron', 'rust_coarse_01', 0.7, (0.30, 0.27, 0.26), 0.9, 0.55, vary=0.12)
    h.skin('straw', 'sparse_grass', 0.6, (1.3, 1.0, 0.62), 1.0, bump=1.4, vary=0.20)
    h.skin('cloth', 'hessian_230', 0.5, (0.42, 0.34, 0.26), 1.0, vary=0.1, two=True)
    h.skin('bark', 'bark_brown_02', 0.75, (0.62, 0.50, 0.40), 1.0, bump=1.3, vary=0.22)
    h.skin('dark', None, tint=(0.006, 0.005, 0.005), rough=1.0, vary=0)
    return h


def lights(h):
    """ろうそく・油の炎・明かりのガラス"""
    h.skin('candle', None, tint=(0.10, 0.05, 0.02), rough=0.5, glow=((1.0, 0.40, 0.085), 0.62), vary=0)
    h.skin('flame', None, tint=(0.2, 0.1, 0.04), rough=0.5, glow=((1.0, 0.62, 0.24), 5.0), vary=0)
    h.skin('pane', None, tint=(0.65, 0.60, 0.48), rough=0.12, clear=0.22, vary=0, two=True)


def lights_on(h):
    woods(h)
    lights(h)
    return h


def face(a, b):
    """a から b へ立つ壁の、表を手前（-y）に見る置き方"""
    return T(a[0], a[1], 0) @ R('Z', WAY(a, b))


def boards(h, a, b, low, top, holes=(), key='board', wide=(0.15, 0.25), thick=0.034, miss=0.03, rag=0.05, step=0.014, tone=None):
    """縦板を 1 枚ずつ並べた壁。top(u) は上の縁の高さ。穴（左, 右, 下, 上）の所は、上と下に分かれる。miss は、抜け落ちる割合"""
    top = top if callable(top) else (lambda u, z=top: z)
    long_, rng, u, i = math.hypot(b[0] - a[0], b[1] - a[1]), h.rng, 0.0, 0
    with h.at(face(a, b)):
        while u < long_ - 0.01:
            w = min(rng.uniform(*wide), long_ - u)
            if long_ - u - w < 0.07:
                w = long_ - u
            l, r = u + 0.004, u + w - 0.004
            spans = [(low + rng.uniform(-rag, rag * 0.2), None)]
            for hl, hr, hd, hu in holes:
                if l < hr - 0.02 and r > hl + 0.02:
                    spans = [part for lo, hi in spans for part in ([(lo, hd)] if hd > low + 0.05 else []) + [(hu, hi)]]
            deep, tilt = thick + (i % 2) * step + rng.uniform(0, step), rng.normal(0, 0.006)
            for lo, hi in spans:
                if rng.random() < miss:
                    continue
                tl, tr = (top(l), top(r)) if hi is None else (hi, hi)
                if hi is None and rng.random() < 0.10:
                    # 折れた板。先は、ぎざぎざに裂けている
                    cut = lo + (min(tl, tr) - lo) * rng.uniform(0.45, 0.9)
                    m = (l + r) / 2
                    outline = [(l, lo), (r, lo), (r, cut - rng.uniform(0, 0.14)), (m + 0.03, cut + 0.10), (m, cut - 0.05), (l, cut + rng.uniform(0, 0.16))]
                else:
                    outline = [(l, lo), (r, lo), (r + tilt, tr), (l + tilt, tl)]
                if min(tl, tr) - lo > 0.04:
                    h.prism(key, outline, deep, round_=0.006, long=2, tone=tone, back=False)
            u += w
            i += 1


def quoins(h, x, y, sx, sy, low, high, size=0.42, key='block'):
    """石積みの角。長い石と短い石を、互い違いに積む。sx・sy は、壁の表の向き"""
    z, i = low, 0
    while z < high - 0.05:
        tall = min(h.rng.uniform(0.22, 0.34), high - z)
        a, b = (size * h.rng.uniform(0.95, 1.3), size * h.rng.uniform(0.5, 0.7))[::1 if i % 2 else -1]
        p, o = h.rng.uniform(0.012, 0.045), 0.02
        h.box(key, (x + sx * p, y + sy * p, z + o / 2), (x - sx * a, y - sy * b, z + tall - o / 2), 0.03, crook=0.014)
        z += tall
        i += 1


def roof(h, eave, ridge, gap=0.215, step=0.34, key='tile', bare=()):
    """
    丸瓦の屋根の、片側。eave・ridge は、軒と棟の線の、左右の端（下から見上げて、左から右へ）。
    1 枚ずつ、少しずつ、ずれて重なる。bare は、瓦のはがれた所（横の割合, 縦の割合, 半径）
    """
    (a, b), (c, d) = np.array(eave, float), np.array(ridge, float)
    wide, long_ = np.linalg.norm(b - a), np.linalg.norm(c - a)
    along, up = (b - a) / wide, (c - a) / long_
    out = np.cross(along, up)
    cols, rows, rng = int(wide / gap), int(long_ / step), h.rng
    # 瓦の下の、へこんだ列
    sag = lambda u, v: -0.07 * math.sin(math.pi * u) * math.sin(math.pi * min(1, v * 1.2))
    h.grid(key, lambda u, v: a + along * wide * u + up * long_ * v + out * (sag(u, v) - 0.015), cols, max(4, rows // 2), tone=0.55, uv=lambda u, v: (u * wide, v * long_), loose=True)
    for i in range(cols + 1):
        for j in range(rows + 1):
            u, v = i / cols, j / rows
            if any(((u - x) * wide / long_) ** 2 + (v - y) ** 2 < r * r * rng.uniform(0.5, 1.4) for x, y, r in bare) or rng.random() < 0.012:
                continue
            slip, skew, lift = rng.normal(0, 0.012), rng.normal(0, 0.03), rng.uniform(0.0, 0.016)
            low = a + along * (wide * u + rng.normal(0, 0.006)) + up * (long_ * v - step * 0.18 + slip) + out * (sag(u, v) + lift)
            verts, seats = [], []
            for t in (0, 1):
                r = 0.092 - 0.016 * t
                mid = low + up * step * 1.32 * t + along * skew * t * step + out * (0.022 * (1 - t))
                for k in range(6):
                    q = math.pi * k / 5
                    verts.append(mid + along * math.cos(q) * r + out * math.sin(q) * r * 0.86)
                    seats.append((k * 0.055, t * step))
            h.add(key, verts, [(k, k + 1, k + 7, k + 6) for k in range(5)], None, True, None, seats)


def crest(h, a, b, key='tile'):
    """棟に伏せた丸瓦の列"""
    a, b = np.array(a, float), np.array(b, float)
    long_ = np.linalg.norm(b - a)
    n = int(long_ / 0.36)
    for i in range(n):
        p, q = a + (b - a) * i / n, a + (b - a) * min(1, (i + 1.18) / n)
        side = np.cross((b - a) / long_, (0, 0, 1))
        verts = [m + side * math.cos(math.pi * k / 6) * r + np.array([0, 0, math.sin(math.pi * k / 6) * r + 0.02 * (1 - t) + h.rng.uniform(0, 0.01)]) for t, (m, r) in enumerate(((p, 0.150), (q, 0.132))) for k in range(7)]
        h.add(key, verts, [(k, k + 1, k + 8, k + 7) for k in range(6)], None, True)


def door(h, wide, tall, key='plank', straps=True, ring=1):
    """縦の厚い板と、鉄の帯の戸。手前が表。原点は、左下"""
    n = max(3, round(wide / 0.19))
    for i in range(n):
        x0, x1 = wide * i / n + 0.003, wide * (i + 1) / n - 0.003
        h.box(key, (x0, -0.05 - h.rng.uniform(0, 0.008), h.rng.uniform(0, 0.03)), (x1, 0, tall - h.rng.uniform(0, 0.02)), 0.008, 2)
    for z in (tall * 0.16, tall * 0.80):
        h.box('timber', (0.03, 0, z - 0.07), (wide - 0.03, 0.045, z + 0.07), 0.008)
        if straps:
            h.box('iron', (0.0, -0.066, z - 0.032), (wide * 0.82, -0.05, z + 0.032), 0.004)
            for k in range(5):
                with h.at(T(0.06 + k * wide * 0.175, -0.066, z), R('X', 90)):
                    h.lathe('iron', [(0.019, 0), (0.014, 0.010), (0, 0.013)], 8)
    if ring:
        x = wide - 0.13 if ring > 0 else 0.13
        h.box('iron', (x - 0.05, -0.062, tall * 0.42), (x + 0.05, -0.05, tall * 0.42 + 0.17), 0.004)
        h.pipe('iron', [(x + math.sin(a) * 0.055, -0.080, tall * 0.42 + 0.075 - math.cos(a) * 0.055) for a in np.linspace(0, TAU, 13)[:-1]], 0.009, 6, closed=True)


def window(h, wide, tall, glass, bars=(2, 2), frame='timber', deep=0.10, shutters=0, sill=True):
    """窓：枠・桟・ガラス・雨戸。穴の左下が原点、手前が表"""
    t = 0.065
    for lo, hi in (((0, 0, 0), (t, deep, tall)), ((wide - t, 0, 0), (wide, deep, tall)), ((0, 0, 0), (wide, deep, t)), ((0, 0, tall - t), (wide, deep, tall))):
        h.box(frame, lo, hi, 0.006)
    h.quad = None
    h.add(glass, [(t, deep * 0.6, t), (wide - t, deep * 0.6, t), (wide - t, deep * 0.6, tall - t), (t, deep * 0.6, tall - t)], [(0, 1, 2, 3)])
    for i in range(1, bars[0]):
        x = wide * i / bars[0]
        h.box(frame, (x - 0.016, deep * 0.25, t), (x + 0.016, deep * 0.6, tall - t), 0.004)
    for i in range(1, bars[1]):
        z = tall * i / bars[1]
        h.box(frame, (t, deep * 0.28, z - 0.016), (wide - t, deep * 0.6, z + 0.016), 0.004)
    if sill:
        h.box(frame, (-0.08, -0.09, -0.07), (wide + 0.08, 0.05, 0.005), 0.01)
    if shutters:
        # 開いた雨戸。片方は、ちょうつがいがゆるんで、傾いている
        w = wide * 0.54
        for side in (-1, 1):
            hang = h.rng.uniform(0.5, 4.5) if side > 0 else h.rng.uniform(0, 1.0)
            with h.at(T(-0.03 if side < 0 else wide + 0.03, -0.045, tall), R('Z', side * h.rng.uniform(4, 16)), R('Y', side * hang)):
                x0, x1 = (-w, 0) if side < 0 else (0, w)
                for k in range(3):
                    a, b = x0 + (x1 - x0) * k / 3, x0 + (x1 - x0) * (k + 1) / 3
                    h.box('plank', (min(a, b) + 0.003, -0.028, -tall), (max(a, b) - 0.003, 0, 0), 0.005, 2)
                for z in (-tall * 0.2, -tall * 0.8):
                    h.box('timber', (x0 + 0.02, -0.05, z - 0.035), (x1 - 0.02, -0.028, z + 0.035), 0.005, 0)


def nailed(h, wide, tall, count=4, key='board'):
    """板を打ちつけて、ふさいだ窓や戸"""
    for i in range(count):
        z = tall * (i + 0.5) / count + h.rng.uniform(-0.04, 0.04)
        tilt = h.rng.uniform(-9, 9)
        with h.at(T(wide / 2, -0.03 - 0.028 * (i % 2), z), R('Y', tilt)):
            w = wide / 2 + h.rng.uniform(0.12, 0.30)
            h.box(key, (-w, -0.026, -0.085), (w, 0, 0.085), 0.006, 0, crook=0.008)
            for x in (-w + 0.09, w - 0.09):
                with h.at(T(x, -0.026, h.rng.uniform(-0.03, 0.03)), R('X', 90)):
                    h.lathe('iron', [(0.010, 0), (0.007, 0.005), (0, 0.006)], 6)


def barrel(h, tall=0.92, fat=0.34, staves=18, lid=True):
    """樽：ふくらんだ板を並べ、鉄の輪で締める"""
    r = lambda t: fat * (0.80 + 0.20 * math.sin(math.pi * t))
    for i in range(staves):
        a, b, off = TAU * i / staves + 0.008, TAU * (i + 1) / staves - 0.008, h.rng.uniform(-0.003, 0.003)
        verts, seats = [], []
        for k in range(7):
            t = k / 6
            for q in (a, b):
                verts.append((math.cos(q) * (r(t) + off), math.sin(q) * (r(t) + off), t * tall))
                seats.append((q * fat, t * tall))
        h.add('plank', verts, [(k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2) for k in range(6)], None, True, None, seats)
    for t in (0.06, 0.26, 0.74, 0.94):
        w, q = 0.024, r(t) + 0.004
        h.lathe('iron', [(r(t - 0.03) + 0.001, t * tall - w), (q, t * tall - w), (q, t * tall + w), (r(t + 0.03) + 0.001, t * tall + w)], staves)
    if lid:
        z = tall - 0.035
        h.lathe('plank', [(fat * 0.80, z), (0, z)], staves)
        h.lathe('plank', [(fat * 0.80 - 0.004, tall), (fat * 0.80 - 0.022, tall), (fat * 0.80 - 0.022, z)], staves)


def crate(h, size=(0.8, 0.6, 0.55), key='plank'):
    """板を打ちつけた木箱。原点は、底の真ん中"""
    x, y, z = size[0] / 2, size[1] / 2, size[2]
    h.box('dark', (-x + 0.03, -y + 0.03, 0.03), (x - 0.03, y - 0.03, z - 0.03), 0)
    for turn, w, d in ((0, x, y), (90, y, x), (180, x, y), (270, y, x)):
        with h.at(R('Z', turn), T(0, -d, 0)):
            n = max(3, round(z / 0.15))
            for i in range(n):
                h.box(key, (-w + 0.004, 0, z * i / n + 0.004), (w - 0.004, 0.024, z * (i + 1) / n - 0.004), 0.004, 0)
            for s in (-1, 1):
                h.box('timber', (s * w - 0.075 * (s > 0), -0.02, 0), (s * w + 0.075 * (s < 0), 0.004, z), 0.005, 2)
            h.beam('timber', (-w + 0.08, -0.01, 0.06), (w - 0.08, -0.01, z - 0.06), 0.07, 0.022, (0, 1, 0), 0.004)
    n = 5
    for i in range(n):
        h.box(key, (-x - 0.01, -y + 2 * y * i / n + 0.003, z), (x + 0.01, -y + 2 * y * (i + 1) / n - 0.003, z + 0.026), 0.004, 0)


def log(h, a, b, thick, sides=9, taper=0.92, tone=None):
    """樹皮の付いた丸太。切り口は、白い木の色"""
    a, b = np.array(a, float), np.array(b, float)
    bow = np.cross(b - a, h.rng.normal(size=3))
    bow = bow / max(1e-6, np.linalg.norm(bow)) * np.linalg.norm(b - a) * h.rng.uniform(0, 0.025)
    points = [a + (b - a) * t + bow * math.sin(math.pi * t) for t in (0, 0.33, 0.67, 1)]
    radii = [thick * (1 + (taper - 1) * t) for t in (0, 0.33, 0.67, 1)]
    h.pipe('bark', points, radii, sides, caps=False, wobble=0.06, tone=tone)
    way = (b - a) / np.linalg.norm(b - a)
    side = np.cross(way, (0.13, 0.31, 0.94))
    side /= np.linalg.norm(side)
    top = np.cross(way, side)
    for p, r, s in ((a - way * 0.004, radii[0], -1), (b + way * 0.004, radii[-1], 1)):
        ring = [p + (side * math.cos(TAU * k / sides) + top * math.sin(TAU * k / sides)) * r * 0.97 for k in range(sides)]
        h.add('cut', ring, [tuple(range(sides))[::s]], None, True)


def woodpile(h, long_, tall, deep=0.55, thick=(0.055, 0.095)):
    """割った薪を積んだ山。切り口が手前（-y）を向く。原点は、左下の手前"""
    z, row = 0.0, 0
    while z < tall:
        r = h.rng.uniform(*thick)
        x = r * (1 + row % 2 * 0.8)
        while x < long_ - r * 0.5:
            q = h.rng.uniform(*thick) * 0.98
            out = h.rng.uniform(-0.05, 0.05)
            if z + q < tall * (1 - 0.25 * abs(x / long_ - 0.5) * 2 * h.rng.uniform(0.6, 1.2)) + 0.1:
                if h.rng.random() < 0.45:
                    # 半分に割った薪
                    with h.at(T(x, out, z + q), R('Y', h.rng.uniform(0, 360))):
                        outline = [(math.cos(k * math.pi / 6) * q * 1.12, math.sin(k * math.pi / 6) * q * 1.12 - q * 0.35) for k in range(7)]
                        h.prism('cut', outline, deep, long=1, back=False)
                else:
                    log(h, (x, out, z + q), (x, out - deep, z + q), q, 8, 1.0)
            x += q * 2.02
        z += r * 1.72
        row += 1


def lamp(h, glow='flame'):
    """手さげの油の明かり。原点は、底の真ん中。高さは 0.42"""
    h.lathe('iron', [(0, 0), (0.085, 0), (0.092, 0.012), (0.086, 0.052), (0.058, 0.066), (0.046, 0.085), (0.0, 0.085)], 18)
    h.lathe('pane', [(0.044, 0.090), (0.062, 0.130), (0.064, 0.165), (0.050, 0.215), (0.040, 0.240)], 16)
    h.lathe(glow, [(0, 0.098), (0.010, 0.108), (0.015, 0.130), (0.009, 0.165), (0, 0.195)], 8)
    h.lathe('iron', [(0.044, 0.238), (0.060, 0.246), (0.060, 0.262), (0.040, 0.278), (0.046, 0.300), (0.030, 0.318), (0, 0.322)], 16)
    for s in (-1, 1):
        h.pipe('iron', [(s * 0.080, 0, 0.045), (s * 0.090, 0, 0.13), (s * 0.084, 0, 0.23), (s * 0.052, 0, 0.29)], 0.0055, 6)
    h.pipe('iron', [(math.cos(a) * 0.088, 0, 0.23 + math.sin(a) * 0.17) for a in np.linspace(0.05, math.pi - 0.05, 12)], 0.0035, 5)
