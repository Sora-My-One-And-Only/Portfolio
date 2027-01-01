"""
バイオハザード RE:4 の世界の、村の教会を、はじめから自分で組む：八角形の半分の内陣・束ねた柱・尖った拱の列・窓の飾り格子・長椅子・祭壇・燭台。
色ガラスは、別に描いた絵（scripts/make-rescue-glass.py）を、サイトの側で貼る。質感の名前は glass-intro・glass-qa・glass-playlog・glass-skills と pane。
カメラは (0, 0) から奥（+y）を見る。床が z = 0。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_church.py
できたら: node scripts/pack-models.mjs rescue church
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from kit import start  # noqa: E402
from heap import Heap, R, T, TAU  # noqa: E402

HALF, SIDE, BAY = 5.55, 4.596, 6.2  # 身廊の半分の幅・内陣の 1 辺・柱と柱の間
END, TURN = 22.0, 18.75             # 正面の壁と、ななめの壁の始まり
SPRING, CROWN = 13.0, 18.3          # 天井の拱の、立ち上がりと頂


# ---- 尖った拱 ----

def rise(u, b, h):
    """幅の半分が b、高さが h の尖った拱の、真ん中から u の所の高さ"""
    r = (b * b + h * h) / (2 * b)
    return math.sqrt(max(0.0, r * r - (min(abs(u), b) + r - b) ** 2))


def arc(b, h, n=9, foot=None):
    """左の足もとから、頂を通って、右の足もとまで。foot を書くと、その深さまで、まっすぐ下ろす"""
    r = (b * b + h * h) / (2 * b)
    end = math.atan2(h, r - b)
    left = [(r - b - r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, end, n)]
    whole = left + [(-x, z) for x, z in left[-2::-1]]
    if foot:
        steps = [-foot + foot * k / max(1, round(foot / 0.7)) for k in range(max(1, round(foot / 0.7)))]
        whole = [(-b, z) for z in steps] + whole + [(b, z) for z in steps[::-1]]
    return whole


def sweep(h, key, path, profile, at=(0, 0), tone=None):
    """壁の面（x・z）に描いた線に沿って、断面を引く。profile は（穴から離れる長さ, 手前へ出る長さ）の列。角は、つなぎ目で合わせる"""
    p = np.array(path, float) + at
    way = np.diff(p, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    ahead, behind = np.vstack([way, way[-1:]]), np.vstack([way[:1], way])
    mid = ahead + behind
    mid /= np.linalg.norm(mid, axis=1)[:, None]
    side = np.stack([-mid[:, 1], mid[:, 0]], 1) / np.clip((mid * ahead).sum(1), 0.3, 1)[:, None]
    reach = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    q = np.array(profile, float)
    around = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    verts, seats, n = [], [], len(q)
    for i in range(len(p)):
        for j in range(n):
            verts.append((p[i, 0] + side[i, 0] * q[j, 0], -q[j, 1], p[i, 1] + side[i, 1] * q[j, 0]))
            seats.append((around[j], reach[i]))
    faces = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(len(p) - 1) for j in range(n - 1)]
    h.add(key, verts, faces, None, False, tone, seats)


def strip(h, key, l, r, low, top, cell=0.6, tone=None):
    """壁の面の、下と上の縁が曲線の 1 切れ"""
    low, top = (v if callable(v) else (lambda u, z=v: z) for v in (low, top))
    nu = max(1, math.ceil((r - l) / cell))
    nv = max(1, math.ceil((top((l + r) / 2) - low((l + r) / 2)) / cell))
    seat = lambda u, v: (l + (r - l) * u, low(l + (r - l) * u) + (top(l + (r - l) * u) - low(l + (r - l) * u)) * v)
    h.grid(key, lambda u, v: (seat(u, v)[0], 0, seat(u, v)[1]), nu, nv, tone, uv=seat)


ROLL = lambda x, y, r, a=200, b=-20, n=6: [(x + math.cos(math.radians(t)) * r, y + math.sin(math.radians(t)) * r) for t in np.linspace(a, b, n)]
# 拱のまわりの、段の付いた繰り形：奥の面 → 角の丸い棒 → くぼみ → 外の細い帯
DEEP = [(0, -0.80), (0, -0.30), *ROLL(0.055, -0.265, 0.055, 200, 20, 5), (0.13, -0.20), (0.13, -0.06), *ROLL(0.195, -0.045, 0.065, 190, 0, 6), (0.27, -0.03), (0.27, 0.0)]
HOOD = [(0.30, 0.0), (0.30, 0.045), (0.345, 0.085), (0.40, 0.085), (0.43, 0.03), (0.43, 0.0)]


def wall(h, wide, door=None, window=None, top=CROWN + 0.2, sill=8.0):
    """
    柱と柱の間の 1 面。door は（幅の半分, 立ち上がり, 拱の高さ）、window は（幅の半分, 下, 立ち上がり, 拱の高さ）。
    真ん中の下が原点、手前が表
    """
    half = wide / 2
    if door:
        b, spring, up = door
        out = b + 0.27
        for l, r in ((-half, -out), (out, half)):
            strip(h, 'ashlar', l, r, 0, sill)
        strip(h, 'ashlar', -out, out, lambda u: spring + rise(u, out, up + 0.33), sill, 0.45)
        sweep(h, 'dress', arc(b, up, 9, spring), DEEP, (0, spring))
        sweep(h, 'dress', arc(b, up, 9), HOOD, (0, spring))
    else:
        strip(h, 'ashlar', -half, half, 0, sill)
    if window:
        b, low, spring, up = window
        out = b + 0.27
        for l, r in ((-half, -out), (out, half)):
            strip(h, 'ashlar', l, r, sill, top)
        strip(h, 'ashlar', -out, out, sill, low, 0.5)
        strip(h, 'ashlar', -out, out, lambda u: spring + rise(u, out, up + 0.33), top, 0.45)
        sweep(h, 'dress', arc(b, up, 11, spring - low), DEEP, (0, spring))
        sweep(h, 'dress', arc(b, up, 11), HOOD, (0, spring))
        # 窓の下の、水を切る傾いた台
        h.box('dress', (-out - 0.10, -0.10, low - 0.20), (out + 0.10, 0.0, low - 0.04), 0.03)
        h.add('dress', [(-b, 0.80, low + 0.10), (b, 0.80, low + 0.10), (b, -0.06, low - 0.05), (-b, -0.06, low - 0.05)], [(3, 2, 1, 0)], None, True)
    else:
        strip(h, 'ashlar', -half, half, sill, top)
    # 段の境の、張り出した帯
    for z, k in ((sill - 0.15, 1.0),):
        profile = [(0, 0), (0.05 * k, 0.03), (0.09 * k, 0.12), (0.14 * k, 0.13), (0.15 * k, 0.20), (0.21 * k, 0.20), (0.27 * k, 0.05), (0.32 * k, 0.0)]
        n = len(profile)
        h.add('dress', [(x, -q, z + p) for x in np.linspace(-half, half, 6) for p, q in profile], [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(5) for j in range(n - 1)], None, False)


# ---- 窓の飾り格子 ----

def foil(x, z, d, q, lobes=4, n=7, turn=0.0):
    """花の形の穴。d は花びらの中心までの長さ、q は花びらの半径"""
    out, half = [], math.pi / lobes
    for i in range(lobes):
        for a in np.linspace(-half, half, n + 1)[:-1]:
            r = d * math.cos(a) + math.sqrt(max(0, q * q - (d * math.sin(a)) ** 2))
            t = turn + TAU * i / lobes + a
            out.append((x + math.cos(t) * r, z + math.sin(t) * r))
    return out


def lancet(x, low, spring, b, n=7):
    """細い窓の穴。頭は尖る"""
    return [(x - b, low)] + [(x + p, spring + q) for p, q in arc(b, b * 1.62, n)] + [(x + b, low)]


def tracery(h, b, tall, up, lights, foils, y=0.36, thick=0.17):
    """石の格子。b・tall・up は、窓の幅の半分・まっすぐな所の高さ・拱の高さ。lights は（真ん中, 半分の幅, 立ち上がり）、foils は（x, z, 半径）"""
    outline = [(-b, 0)] + [(p, tall + q) for p, q in arc(b, up, 13)] + [(b, 0)]
    holes = [lancet(x, 0.10, s, w) for x, w, s in lights] + [[(x + math.cos(a) * r, z + math.sin(a) * r) for a in np.linspace(0, TAU, 29)[:-1]] for x, z, r in foils]
    with h.at(T(0, y + thick, 0)):
        h.prism('trace', outline, thick, holes, 0.035, loose=False, back=False)
    # 奥の薄い板が、円の中に花の形を、細い窓の頭に、とがった飾りを抜く
    inner = [lancet(x, 0.10, s - 0.02, w - 0.035) for x, w, s in lights] + [foil(x, z, r * 0.44, r * 0.47, 4, 7, math.pi / 4) for x, z, r in foils]
    with h.at(T(0, y + thick, 0)):
        h.prism('trace', outline, thick * 0.42, inner, 0.018, loose=False, back=False)
    # 横に渡した、細い鉄の棒
    for x, w, s in lights:
        for z in np.arange(0.9, s, 0.92):
            h.pipe('iron', [(x - w, y + thick - 0.02, z), (x + w, y + thick - 0.02, z)], 0.012, 5, caps=False)


def pane(h, key, b, high, y=0.56):
    """ガラス。絵の左下が (0, 0)"""
    h.add(key, [(-b, y, 0), (b, y, 0), (b, y, high), (-b, y, high)], [(0, 1, 2, 3)], None, False, None, [(0, 0), (1, 0), (1, 1), (0, 1)])


# ---- 柱 ----

def shaft(h, x, y, r, low, high, sides=14, base=True, cap=True):
    """丸い細柱。根もとの繰り形と、葉の形に開く柱頭"""
    prof = []
    if base:
        prof += [(r * 1.75, low), (r * 1.75, low + 0.07), (r * 1.60, low + 0.13), (r * 1.25, low + 0.17), (r * 1.42, low + 0.23), (r * 1.12, low + 0.29)]
    end = high - (0.46 if cap else 0)
    prof += [(r, z) for z in np.linspace(low + (0.33 if base else 0), end, max(2, round((end - low) / 1.2)))]
    if cap:
        prof += [(r * 1.22, end + 0.03), (r * 1.22, end + 0.07), (r * 1.0, end + 0.10), (r * 1.10, end + 0.22), (r * 1.62, end + 0.35), (r * 1.80, end + 0.37), (r * 1.80, end + 0.46), (0, end + 0.46)]
    with h.at(T(x, y, 0)):
        h.lathe('dress', prof, sides)
        if cap and r > 0.1:
            # 柱頭の葉
            for i in range(8):
                with h.at(R('Z', i * 45 + 22.5), T(r * 1.02, 0, end + 0.10)):
                    spots = [(0.0, w, z, o) for z, w, o in ((0, r * 0.30, 0), (0.10, r * 0.42, 0.02), (0.20, r * 0.36, r * 0.42), (0.27, r * 0.16, r * 0.80), (0.24, r * 0.10, r * 0.98))]
                    verts = [(o, s * w, z) for _, w, z, o in spots for s in (-1, 1)]
                    h.add('dress', verts, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(4)], None, True)


def pier(h, high=SPRING, big=0.25, small=0.13):
    """壁の合わせ目に立つ、束ねた柱。原点は壁の面、手前が表"""
    # 台座は八角で 2 段
    for r, z0, z1 in ((0.86, 0, 0.42), (0.74, 0.42, 0.62)):
        ring = [(math.cos(a) * r, z) for a in (0,) for z in (0,)]
        outline = [(math.cos(a) * r, math.sin(a) * r) for a in np.linspace(-math.pi, 0, 5) + 0.0]
        spots = [(x, y + 0.05) for x, y in outline]
        verts = [(x, y, z) for z in (z0, z1 - 0.05) for x, y in spots] + [(x * 0.95, y * 0.95, z1) for x, y in spots]
        n = len(spots)
        faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(2) for i in range(n - 1)] + [tuple(range(2 * n, 3 * n))]
        h.add('dress', verts, faces, None, True)
    for x, y, r in ((0, -0.36, big), (-0.40, -0.17, small), (0.40, -0.17, small), (-0.20, -0.20, 0.10), (0.20, -0.20, 0.10)):
        shaft(h, x, y, r, 0.62, high, 18 if r > 0.2 else 12)


# ---- 天井 ----

def curve(a, boss, n=10):
    """柱の上から、天井の真ん中の留め石まで、尖った拱の線"""
    a, boss = np.array([*a, SPRING]), np.array(boss, float)
    return [np.array([*(a[:2] + (boss[:2] - a[:2]) * t), SPRING + (boss[2] - SPRING) * math.sqrt(max(0, 1 - (1 - t) ** 2.0)) ** 0.9]) for t in np.linspace(0, 1, n + 1)]


def web(h, a, b, boss, peak=CROWN - 0.35, n=8):
    """隣り合う 2 本の肋の間に張る面。壁ぎわでは、尖った拱の形になる"""
    left, right = curve(a, boss, n), curve(b, boss, n)

    def place(u, v):
        k = v * n
        i = min(n - 1, int(k))
        p, q = (one[i] + (one[i + 1] - one[i]) * (k - i) for one in (left, right))
        s = 2 * u - 1
        at = p + (q - p) * u
        crown = peak + (boss[2] - peak) * v
        at[2] += (crown - at[2]) * rise(s, 1, 1.15) / 1.15
        return at
    long_ = math.dist(a, b)
    h.grid('web', place, 10, n, uv=lambda u, v: (u * long_, v * 6), flip=True)


def rib(h, points, r=0.13):
    h.pipe('dress', [tuple(p - np.array([0, 0, r * 0.5])) for p in points], r, 8, caps=False, flat=(0.8, 1.25))


# ---- 置いてある物 ----

def pew(h, long_=3.5):
    """長椅子。横の板は、頭の丸い、古い形"""
    side = [(-0.27, 0), (0.25, 0), (0.25, 0.40), (0.20, 0.46), (0.29, 0.92), (0.26, 1.06), (0.17, 1.10), (0.09, 1.03), (0.04, 0.62), (-0.06, 0.50), (-0.24, 0.47), (-0.27, 0.40)]
    for x in (-long_ / 2, long_ / 2 - 0.07, 0):
        with h.at(T(x + 0.07, 0, 0), R('Z', 90)):
            h.prism('pew', side, 0.07, round_=0.008)
    h.box('pew', (-long_ / 2, -0.26, 0.42), (long_ / 2, 0.14, 0.46), 0.008)
    for z, y in ((0.60, 0.125), (0.80, 0.165), (0.98, 0.205)):
        h.box('pew', (-long_ / 2, y, z - 0.085), (long_ / 2, y + 0.028, z + 0.085), 0.006)
    h.box('pew', (-long_ / 2 + 0.04, 0.33, 0.12), (long_ / 2 - 0.04, 0.46, 0.155), 0.006)


FLAMES = []


def candle(h, x, y, z, tall, r=0.028):
    """ろうそく。火の場所（サイトの座標）を覚えておく"""
    with h.at(T(x, y, z)):
        h.lathe('wax', [(r * 1.5, -0.004), (r * 1.25, 0.012), (r, 0.03), (r * 0.97, tall * 0.6), (r * 1.02, tall - 0.012), (r * 0.8, tall), (r * 0.4, tall - 0.012), (0, tall - 0.014)], 10, wobble=0.05)
        h.pipe('dark', [(0, 0, tall - 0.016), (0.002, 0, tall + 0.014)], 0.003, 5)
        spot = np.array(h.spot) @ (0, 0, tall + 0.012, 1)
    FLAMES.append([round(float(v), 2) for v in (spot[0], spot[2], -spot[1])])


def stand(h, arms=5):
    """鉄の、背の高い燭台"""
    for i in range(3):
        a = TAU * i / 3 + 0.5
        x, y = math.cos(a), math.sin(a)
        h.pipe('iron', [(x * 0.03, y * 0.03, 0.30), (x * 0.12, y * 0.12, 0.26), (x * 0.24, y * 0.24, 0.10), (x * 0.32, y * 0.32, 0.015), (x * 0.38, y * 0.38, 0.03)], 0.016, 7)
    h.lathe('iron', [(0.020, 0.22), (0.030, 0.30), (0.018, 0.36), (0.016, 0.80), (0.045, 0.86), (0.045, 0.90), (0.016, 0.96), (0.016, 1.40), (0.034, 1.45), (0.016, 1.52), (0.014, 1.74), (0.05, 1.78), (0.06, 1.81), (0, 1.81)], 12)
    h.pipe('iron', [(math.cos(a) * 0.30, math.sin(a) * 0.30, 1.62) for a in np.linspace(0, TAU, 25)[:-1]], 0.012, 7, closed=True)
    candle(h, 0, 0, 1.81, 0.30)
    for i in range(arms):
        a = TAU * i / arms + 0.3
        x, y = math.cos(a), math.sin(a)
        h.pipe('iron', [(x * 0.016, y * 0.016, 1.46), (x * 0.14, y * 0.14, 1.44), (x * 0.26, y * 0.26, 1.52), (x * 0.30, y * 0.30, 1.62)], 0.009, 6)
        with h.at(T(x * 0.30, y * 0.30, 1.63)):
            h.lathe('iron', [(0, 0), (0.030, 0.002), (0.062, 0.020), (0.064, 0.026), (0.030, 0.014), (0.030, 0.05), (0, 0.05)], 12)
        candle(h, x * 0.30, y * 0.30, 1.66, 0.15 + 0.10 * h.rng.random())


def rabbit(h, key, s, deep=0.012):
    """マークのうさぎの顔を、布に縫い付けた形。真ん中が原点、手前が表"""
    ear = [(52, 43), (47, 34), (40, 31), (33, 32), (28, 37), (24.5, 46), (23, 58), (23.8, 74), (26, 88), (29, 93), (34, 93.5), (37, 89), (37.8, 78), (39, 67), (42, 58.5), (47, 51)]
    for m in (1, -1):
        h.prism(key, [((60 - x) * m * s, (62 - y) * s) for x, y in ear], deep)
        h.prism(key, [((x - 60) * m * s, (62 - y) * s) for x, y in ((60, 88), (74, 81), (75, 88), (74, 95))], deep)
    holes = [foil(m * 9.5 * s, 2 * s, 3.4 * s, 2.6 * s, 4, 4, math.pi / 4) for m in (1, -1)]
    h.prism(key, [(math.cos(a) * 21 * s, math.sin(a) * 19 * s) for a in np.linspace(0, TAU, 33)[:-1]], deep * 1.4, holes)


def altar(h):
    """祭壇：石の台に、ひだの寄った赤い布。前の布に、金の糸のうさぎ"""
    wide, deep, tall = 1.45, 0.50, 1.02
    h.box('dress', (-wide, -deep, 0), (wide, deep, 0.14), 0.03)
    h.box('dress', (-wide + 0.12, -deep + 0.10, 0.14), (wide - 0.12, deep - 0.10, tall - 0.12), 0.02)
    h.box('dress', (-wide, -deep, tall - 0.12), (wide, deep, tall), 0.025)
    h.box('linen', (-wide - 0.012, -deep - 0.012, tall), (wide + 0.012, deep + 0.012, tall + 0.012), 0.004)
    for x0, x1, low, key in ((-wide - 0.01, wide + 0.01, tall - 0.24, 'linen'), (-0.66, 0.66, 0.20, 'cloth')):
        out = deep + (0.022 if key == 'linen' else 0.040)
        fold = 0.010 if key == 'linen' else 0.008
        h.grid(key, lambda u, v: (x0 + (x1 - x0) * u, -out - fold * math.sin(u * (90 if key == 'linen' else 40)) * (1 - v), low + (tall + 0.014 - low) * v), 60, 6, uv=lambda u, v: (u * (x1 - x0), v))
    for z in (0.225, 0.30):
        h.box('gold', (-0.655, -deep - 0.056, z), (0.655, -deep - 0.044, z + (0.018 if z > 0.25 else 0.035)), 0.003)
    with h.at(T(0, -deep - 0.044, 0.60)):
        rabbit(h, 'gold', 0.0066)
    for x in (-1.18, -0.92, 0.92, 1.18):
        with h.at(T(x, 0.1, tall + 0.012)):
            h.lathe('gold', [(0.075, 0), (0.07, 0.015), (0.022, 0.03), (0.016, 0.09), (0.030, 0.12), (0.016, 0.15), (0.018, 0.22), (0.045, 0.25), (0.045, 0.26), (0, 0.26)], 14)
        candle(h, x, 0.1, tall + 0.27, 0.22 + 0.10 * h.rng.random(), 0.024)
    # 開いた本
    with h.at(T(0, -0.12, tall + 0.012), R('X', 18)):
        for m in (-1, 1):
            h.grid('linen', lambda u, v: (m * u * 0.24, -0.17 + v * 0.34, 0.03 + 0.045 * math.sin(math.pi * min(1, u * 1.1)) * (1 - u * 0.5)), 8, 2, flip=m < 0, uv=lambda u, v: (u * 0.2, v * 0.3))
        h.box('dark', (-0.255, -0.18, 0), (0.255, 0.18, 0.024), 0.006)


def slabs(h, x0, x1, y0, y1, size=0.92, z=0.0):
    """敷石。1 枚ずつ、わずかに沈んだり傾いたりしている"""
    rows = round((y1 - y0) / (size * 0.72))
    for j in range(rows):
        a, b = y0 + (y1 - y0) * j / rows, y0 + (y1 - y0) * (j + 1) / rows
        x = x0 - (size * 0.5 if j % 2 else 0)
        while x < x1 - 0.05:
            w = size * h.rng.uniform(0.82, 1.2)
            l, r = max(x0, x) + 0.008, min(x1, x + w) - 0.008
            if r - l > 0.12:
                h.box('slab', (l, a + 0.008, z - 0.12), (r, b - 0.008, z + h.rng.uniform(-0.005, 0.003)), 0.014, crook=0.003)
            x += w


def church():
    h = Heap(4)
    h.skin('ashlar', 'red_sandstone_wall', 2.9, (0.46, 0.43, 0.40), 1.0, bump=1.5, vary=0.04)
    h.skin('dress', 'scuffed_cement', 1.9, (0.66, 0.60, 0.54), 1.0, bump=1.2, vary=0.07)
    h.skin('trace', 'scuffed_cement', 1.7, (0.52, 0.48, 0.44), 1.0, bump=1.0, vary=0.04)
    h.skin('web', 'white_plaster_02', 2.6, (0.36, 0.34, 0.31), 1.0, vary=0.05)
    h.skin('slab', 'scuffed_cement', 1.5, (0.33, 0.305, 0.28), 0.80, bump=1.3, vary=0.22)
    h.skin('pew', 'rough_wood', 0.95, (0.36, 0.235, 0.155), 0.85, bump=1.1, vary=0.18)
    h.skin('iron', 'rust_coarse_01', 0.7, (0.13, 0.12, 0.12), 0.8, 0.6, vary=0.1)
    h.skin('cloth', 'hessian_230', 0.35, (0.34, 0.030, 0.030), 1.0, vary=0.03, two=True)
    h.skin('linen', 'hessian_230', 0.22, (1.05, 1.02, 1.0), 1.0, bump=0.6, vary=0.03, two=True)
    h.skin('gold', None, tint=(0.52, 0.32, 0.085), rough=0.42, metal=0.9, vary=0.06)
    h.skin('wax', None, tint=(0.80, 0.68, 0.48), rough=0.5, vary=0.05, glow=((1.0, 0.42, 0.12), 0.10))
    h.skin('dark', None, tint=(0.012, 0.010, 0.009), rough=1.0, vary=0)
    # 色を少しずつ変えておく（まったく同じ質感は、まとめるときに 1 つにされてしまう）
    for i, name in enumerate(('glass-intro', 'glass-qa', 'glass-playlog', 'glass-skills', 'pane')):
        h.skin(name, None, tint=(0.02, 0.02, 0.02), rough=0.3, vary=0, glow=((0.10 + i * 0.02, 0.16, 0.30), 1.0), drawn=True)

    # ---- 内陣の 3 面：下は拱、上は高い窓 ----
    mid = (HALF + SIDE / 2) / 2
    faces = {'intro': (T(-mid, (END + TURN) / 2), R('Z', 45)), 'qa': (T(0, END), R('Z', 0)), 'playlog': (T(mid, (END + TURN) / 2), R('Z', -45))}
    lights = [(-1.09, 0.455, 4.42), (0, 0.475, 5.05), (1.09, 0.455, 4.42)]
    foils = [(-0.80, 6.25, 0.50), (0.80, 6.25, 0.50), (0, 7.15, 0.55)]
    for name, seat in faces.items():
        with h.at(*seat):
            wall(h, SIDE, (1.62, 4.1, 2.9), (1.65, 8.9, 14.3, 2.858))
            with h.at(T(0, 0, 8.9)):
                tracery(h, 1.65, 5.4, 2.858, lights, foils)
                pane(h, f'glass-{name}', 1.65, 8.3)
            # 拱の向こうの小部屋
            for m in (-1, 1):
                with h.at(T(m * 2.05, 2.6), R('Z', -90 * m)):
                    strip(h, 'ashlar', -1.8, 1.8, 0, 9.2)
            with h.at(T(0, 4.4)):
                if name == 'qa':
                    wall(h, 4.1, None, (1.45, 1.75, 4.15, 2.511), 9.2, 0.6)
                    with h.at(T(0, 0, 1.75)):
                        tracery(h, 1.45, 2.4, 2.511, [(-0.72, 0.60, 1.62), (0.72, 0.60, 1.62)], [(0, 3.42, 0.80)])
                        pane(h, 'glass-skills', 1.45, 4.95)
                else:
                    wall(h, 4.1, None, (0.80, 2.2, 4.8, 1.386), 9.2, 0.9)
                    with h.at(T(0, 0, 2.2)):
                        tracery(h, 0.80, 2.6, 1.386, [(-0.40, 0.33, 2.30), (0.40, 0.33, 2.30)], [(0, 3.28, 0.30)])
                        pane(h, 'pane', 0.80, 4.0)
            h.add('slab', [(-2.1, 0.0, 0.32), (2.1, 0.0, 0.32), (2.1, 4.5, 0.32), (-2.1, 4.5, 0.32)], [(0, 1, 2, 3)], None, False)

    # ---- 身廊の壁と、その外の側廊 ----
    for m in (-1, 1):
        for i in range(3):
            y = TURN - BAY * (i + 0.5)
            with h.at(T(m * HALF, y), R('Z', -90 * m)):
                wall(h, BAY, (2.35, 4.1, 3.2), (1.05, 9.6, 14.2, 1.82))
                with h.at(T(0, 0, 9.6)):
                    tracery(h, 1.05, 4.6, 1.82, [(-0.53, 0.44, 4.05), (0.53, 0.44, 4.05)], [(0, 5.42, 0.42)])
                    pane(h, 'pane', 1.05, 6.5)
            with h.at(T(m * 9.6, y), R('Z', -90 * m)):
                wall(h, BAY, None, (0.85, 2.4, 5.0, 1.472), 9.0, 1.1)
                with h.at(T(0, 0, 2.4)):
                    tracery(h, 0.85, 2.6, 1.472, [(-0.43, 0.36, 2.25), (0.43, 0.36, 2.25)], [(0, 3.32, 0.32)])
                    pane(h, 'pane', 0.85, 4.1)
        with h.at(T(m * 7.98, TURN + 0.10)):
            wall(h, 3.3, None, (0.85, 2.4, 5.0, 1.472), 9.0, 1.1)
            with h.at(T(0, 0, 2.4)):
                tracery(h, 0.85, 2.6, 1.472, [(-0.43, 0.36, 2.25), (0.43, 0.36, 2.25)], [(0, 3.32, 0.32)])
                pane(h, 'pane', 0.85, 4.1)
        h.add('slab', [(m * 7.6 - 2.1, -1, 0), (m * 7.6 + 2.1, -1, 0), (m * 7.6 + 2.1, 19, 0), (m * 7.6 - 2.1, 19, 0)], [(0, 1, 2, 3)], None, False)

    # ---- 柱 ----
    for m in (-1, 1):
        for i in range(4):
            with h.at(T(m * HALF, TURN - BAY * i), R('Z', -90 * m if i else -67.5 * m)):
                pier(h)
        with h.at(T(m * SIDE / 2, END), R('Z', -22.5 * m)):
            pier(h, SPRING, 0.19, 0.11)

    # ---- 天井 ----
    corners = [(-HALF, TURN), (-SIDE / 2, END), (SIDE / 2, END), (HALF, TURN)]
    boss = (0, 16.45, CROWN)
    for a, b in zip(corners, corners[1:]):
        web(h, a, b, boss)
    for a in corners:
        rib(h, curve(a, boss))
    for i in range(3):
        y1, y0 = TURN - BAY * i, TURN - BAY * (i + 1)
        ring, top = [(-HALF, y0), (-HALF, y1), (HALF, y1), (HALF, y0)], (0, (y0 + y1) / 2, CROWN)
        for a, b in zip(ring, ring[1:] + ring[:1]):
            web(h, a, b, top)
        for a in ring:
            rib(h, curve(a, top))
        half = curve((-HALF, y0), (0, y0, CROWN))
        rib(h, half + [np.array([-p[0], p[1], p[2]]) for p in half[-2::-1]], 0.18)

    # ---- 床と段 ----
    slabs(h, -HALF - 0.4, HALF + 0.4, 3.5, 17.30)
    for z, y in ((0.16, 17.30), (0.32, 17.75)):
        x = -HALF - 0.4
        while x < HALF + 0.4:
            w = min(h.rng.uniform(1.3, 1.9), HALF + 0.4 - x)
            h.box('slab', (x + 0.005, y, z - 0.20), (x + w - 0.005, y + 0.50, z), 0.02)
            x += w
    slabs(h, -HALF - 0.4, HALF + 0.4, 18.22, 22.9, 0.80, 0.32)

    # ---- 長椅子 ----
    for i in range(8):
        for m in (-1, 1):
            turn, slip = h.rng.normal(0, 1.1), h.rng.uniform(-0.05, 0.05)
            if (i, m) == (6, -1):
                turn, slip = 9, 0.16
            with h.at(T(m * 2.85 + slip, 8.0 + i * 1.12, 0), R('Z', 180 + turn)):
                pew(h)
    with h.at(T(0, 20.5, 0.32)):
        altar(h)
    for m in (-1, 1):
        with h.at(T(m * 2.15, 19.1, 0.32)):
            stand(h)
        for k, (x, y) in enumerate(((3.55, 18.6), (3.75, 18.75), (3.36, 18.80), (3.62, 18.95))):
            candle(h, m * x, y, 0.33, (0.26, 0.16, 0.12, 0.20)[k], 0.034)
    h.send('re-church', far=2.2, depth=1.0, views=((4, 10), (-14, 4)))
    print('FLAMES', FLAMES)


if __name__ == '__main__':
    start()
    church()
