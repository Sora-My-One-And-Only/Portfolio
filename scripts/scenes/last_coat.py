"""
キリンの毛並み：場所ごとの色・凹凸・つやを計算する（last_giraffe.py から使う）。
首は、大きさのちがうぶちを、クリーム色の細い線が区切る。ぶちのいくつかは、うさぎの顔の形。ほおは、小さな点々。鼻先は、白っぽい灰色
"""
import numpy as np

from paintwork import away, hue, mix, noise
from sculpt import ease

RNG = np.random.default_rng(21)
CREAM, WARM = hue('#dfcca6'), hue('#c9ab7a')
DEEP, BROWN, PALE = hue('#7a4522'), hue('#96592c'), hue('#b87c45')
FACE, CROWN, MUZZLE = hue('#c39a68'), hue('#8a5a34'), hue('#c4b29b')
LIP, SKIN, TUFT = hue('#63524a'), hue('#2e221d'), hue('#2a1c15')
# 首の左右に隠れている、うさぎの顔（首の付け根からの長さ・たてがみへの高さ・大きさ・傾き・左右）
HARES = [(0.34, -0.012, 0.050, 8, 1), (0.80, 0.030, 0.066, -14, 1), (1.24, -0.045, 0.080, 10, 1), (0.56, 0.010, 0.056, 12, -1), (1.05, -0.020, 0.072, -8, -1)]


def hare(s, h, side, x):
    """うさぎの顔の形までの距離（m。負なら中）。ほおのふくらんだ顔と、少し開いた 2 本の耳"""
    best = np.full(len(s), 9.0, np.float32)
    for at, up, size, turn, face in HARES:
        a = np.radians(turn)
        u, v = (s - at) / size, (h - up) / size
        u, v = u * np.cos(a) + v * np.sin(a), v * np.cos(a) - u * np.sin(a)

        def oval(cu, cv, ru, rv, lean=0.0):
            b = np.radians(lean)
            p, q = u - cu, v - cv
            p, q = (p * np.cos(b) + q * np.sin(b)) / ru, (q * np.cos(b) - p * np.sin(b)) / rv
            return (np.sqrt(p * p + q * q) - 1) * min(ru, rv)
        one = np.minimum.reduce([oval(0, -0.36, 0.60, 0.50), oval(-0.25, 0.46, 0.155, 0.56, 9), oval(0.27, 0.44, 0.155, 0.54, -13)]) * size
        best = np.where(np.sign(x) == face, np.minimum(best, one), best)
    return best


def strands(flow, seed):
    """毛の筋（-1〜1 くらい）。細い筋が、少しずつ途切れながら、流れに沿って並ぶ。flow は（横, 横, 流れの向き）"""
    thin = 1 - 3.2 * np.abs(noise(flow, (430, 430, 22), 2, seed))
    return np.clip(thin * 0.62 + noise(flow, (900, 900, 46), 2, seed + 1) * 0.9, -1.2, 1.2)


def seeds(at, gap, tries=60000):
    """面の上に、間を空けて、ぶちの芯を打つ。gap は、場所ごとの間"""
    some = RNG.choice(len(at), min(tries, len(at)), replace=False)
    spots, far = at[some], gap[some]
    kept = np.empty((0, 3), np.float32)
    sizes = np.empty(0, np.float32)
    for p, r in zip(spots, far):
        if len(kept) and np.any(((kept - p) ** 2).sum(1) < (np.minimum(sizes, r) * 0.96) ** 2):
            continue
        kept, sizes = np.vstack([kept, p]), np.append(sizes, r)
    return kept, sizes


def cells(at, kept, sizes, lot=20000, far=False):
    """いちばん近い芯の番号と、となりの芯との境までの距離（m）。far なら、いちばん近い芯までの距離だけ"""
    who, rim = np.empty(len(at), np.int32), np.empty(len(at), np.float32)
    square = (kept ** 2).sum(1)
    for a in range(0, len(at), lot):
        p = at[a:a + lot]
        off = np.sqrt(np.maximum((p ** 2).sum(1)[:, None] + square - 2 * p @ kept.T, 0)) / sizes
        if far:
            rim[a:a + lot] = off.min(1) * sizes[0]
            continue
        two = np.argpartition(off, 1, axis=1)[:, :2]
        d = np.take_along_axis(off, two, 1)
        order = np.argsort(d, 1)
        two, d = np.take_along_axis(two, order, 1), np.take_along_axis(d, order, 1)
        who[a:a + lot], rim[a:a + lot] = two[:, 0], (d[:, 1] - d[:, 0]) * sizes[two[:, 0]] * 0.5
    return rim if far else (who, rim)


def paint(at, up, shade, form):
    """返すのは、色・荒さ・高さ（m）・毛の長さ（m）。form は、形を作ったときの数（last_giraffe.py）"""
    at, up = at.astype(np.float32), up.astype(np.float32)
    x, y, z = at.T
    s, h = (at - form.JOINT) @ form.AXIS, (at - form.JOINT) @ form.MANE
    neck = ease(-0.02, 0.14, s)
    # 毛の流れ：鼻先から、首の下へ。流れに沿って長くのばしたむらが、毛の束になる
    sway = 0.0016 * np.stack([noise(at, 42, 2, 20 + i) for i in range(2)], 1)
    flow = np.stack([x + sway[:, 0], h + sway[:, 1], s], 1)
    hairs = strands(flow, 1)
    tufts = noise(flow, (150, 150, 14), 3, 3)
    broad = noise(at, 9, 3, 4)

    # ---- 首のぶち ----
    side = np.abs(x)
    gap = 0.020 + 0.056 * ease(-0.06, 0.30, s) + 0.040 * ease(0.3, 1.5, s)
    kept, sizes = seeds(at[s > -0.30], gap[s > -0.30])
    bent = at + 0.0055 * np.stack([noise(at, 26, 2, 5 + i) for i in range(3)], 1) * (0.4 + neck)[:, None] + 0.0012 * hairs[:, None]
    who, rim = cells(bent, kept, sizes)
    sweet = hare(s, h, side, x) + 0.0010 * hairs + 0.0016 * tufts
    line = 0.0022 + 0.0042 * neck + 0.0012 * ease(0.4, 1.5, s) + 0.0007 * hairs
    spot = ease(-0.0011, 0.0011, rim - line)
    core = ease(0.0, 0.030, rim - line)
    ring = 0.0085
    spot = np.where(sweet < 0, 1.0, np.where(sweet < ring, 1 - ease(0, 0.0016, sweet) + ease(ring - 0.0016, ring, sweet) * spot, spot))
    core = np.where(sweet < 0, ease(0, 0.022, -sweet), core)
    tint = RNG.uniform(-1, 1, len(sizes)).astype(np.float32)[who]
    tint = np.where(sweet < ring, 0.35, tint)
    patch = mix(mix(PALE, BROWN, ease(0.0, 0.45, core)), DEEP, ease(0.35, 1.0, core) * 0.75)
    patch = patch * (1 + 0.13 * tint + 0.10 * broad)[:, None]
    ground = mix(CREAM, WARM, 0.35 + 0.35 * broad + 0.3 * ease(0.4, 1.6, s))
    # のどの側は、白っぽい
    ground = mix(ground, hue('#eadfc6'), ease(-0.03, -0.09, h) * neck * 0.6)

    # ---- 頭 ----
    top, front = ease(-0.02, 0.08, z - 0.35 * np.minimum(0, y + 0.02)), ease(-0.20, -0.36, y)
    cheek = ease(0.030, 0.052, side) * ease(-0.24, -0.12, y) * ease(0.030, -0.030, z)
    face = mix(FACE, CROWN, top * (1 - 0.35 * front))
    face = mix(face, hue('#e2d2b4'), ease(-0.10, -0.165, z - 0.10 * (y + 0.1)) * 0.75)
    dots = np.clip(spot * cheek, 0, 1)
    face = mix(mix(face, CREAM, cheek * 0.55), mix(PALE, BROWN, 0.55) * (1 + 0.10 * tint)[:, None], dots * 0.85)
    face = mix(face, MUZZLE, front * 0.85)
    colour = mix(face, mix(ground, patch, spot), neck)
    # 頭のうしろの、たてがみの下は濃い茶
    colour = mix(colour, CROWN, ease(0.045, 0.085, h) * neck * 0.55)

    # ---- 目・鼻・口・角・耳の付け根 ----
    ey, ez = (y - form.EYE[1] + 0.001) / 0.0315, (z - form.EYE[2] + 0.002 - 0.17 * y) / 0.0190
    eye = np.where(side > 0.075, np.sqrt(ey * ey + ez * ez), 9.0)
    colour = mix(colour, hue('#e6d8bd'), ease(1.95, 1.35, eye) * 0.55)
    colour = mix(colour, SKIN, ease(1.32, 1.10, eye))
    # くぼみの中は、まるごと暗い
    colour = mix(colour, SKIN * 0.6, ease(form.BALL + 0.0050, form.BALL + 0.0034, np.linalg.norm(np.stack([side, y, z], 1) - form.EYE, axis=1)))
    hole = away(np.stack([side, y, z], 1), form.NOSTRIL)
    mouth = away(np.stack([side, y, z], 1), form.MOUTH)
    colour = mix(colour, LIP, np.maximum(ease(0.024, 0.006, hole) * 0.80, ease(0.013, 0.003, mouth) * ease(-0.25, -0.33, y) * 0.75))
    colour = mix(colour, SKIN, np.maximum(ease(0.0085, 0.0045, hole), ease(0.0046, 0.0024, mouth)))
    horn = away(np.stack([side, y, z], 1), form.HORN[1:])
    colour = mix(colour, mix(CROWN, FACE, 0.45), ease(0.034, 0.026, horn))
    colour = mix(colour, TUFT, ease(0.158, 0.182, z + 0.004 * tufts) * ease(0.034, 0.026, horn))
    colour = mix(colour, mix(CREAM, FACE, 0.45), ease(0.044, 0.020, np.linalg.norm(np.stack([side, y, z], 1) - form.EAR, axis=1)) * 0.75)

    # ひげの生える小さな穴。上くちびると、下あごの先に並ぶ
    pores, size = seeds(at[(y < -0.34) & (z < -0.075)], np.full(int(((y < -0.34) & (z < -0.075)).sum()), 0.0105, np.float32), 9000)
    beard = np.full(len(at), 9.0, np.float32)
    near = (y < -0.33) & (z < -0.065)
    if len(pores):
        beard[near] = cells(at[near], pores, size, far=True)
    dot = ease(0.0017, 0.0007, beard)
    colour = mix(colour, LIP, dot * 0.42)
    # 鼻づらは、うすい灰色と、肌の赤みが、まだらに混ざる
    colour = colour * mix(np.ones(3, np.float32), np.array([0.90, 0.84, 0.80], np.float32), front * ease(-0.2, 0.7, noise(at, 38, 4, 18)))

    # ---- 毛の筋と、陰り ----
    bare = np.maximum.reduce([ease(1.34, 1.12, eye), ease(0.0100, 0.0050, hole), ease(0.0050, 0.0028, mouth)])
    colour = colour * (1 + (0.13 * hairs + (0.10 + 0.07 * neck) * tufts) * (1 - bare))[:, None]
    dim = 1 - (1 - shade) * 0.62
    colour = colour * mix(np.array([1.0, 0.94, 0.88], np.float32), np.ones(3, np.float32), dim) * dim[:, None]
    rough = 0.86 + 0.05 * hairs - 0.42 * bare - 0.18 * ease(0.026, 0.008, hole)
    # 目のまわりと、くちびるの、細かなしわ
    folds = np.sin(eye * 15 + 1.6 * noise(at, 45, 2, 17)) * ease(1.15, 1.3, eye) * ease(2.3, 1.5, eye) * 0.00022
    folds += np.sin(y * 900 + 3 * np.sin(z * 90)) * ease(0.016, 0.005, mouth) * ease(-0.30, -0.36, y) * 0.00018
    height = (0.00021 * hairs + 0.0011 * (1 - 0.62 * front) * tufts) * (1 - bare) + folds - 0.00016 * dot
    long_ = (0.0025 + 0.0055 * ease(-0.36, -0.05, y) + 0.0030 * neck) * (1 - ease(1.7, 1.2, eye)) * ease(0.006, 0.020, hole) * ease(0.003, 0.012, mouth)
    return np.clip(colour, 0, 1), np.clip(rough, 0.2, 1), height, long_


def leaf(at, up, shade):
    """耳。外は、先と縁が濃い茶色。内は、白っぽい毛と、うすく透ける肌"""
    at, up = at.astype(np.float32), up.astype(np.float32)
    x, y, z = at.T
    hairs = strands(at, 11)
    tufts = noise(at, (170, 170, 16), 3, 13)
    half = np.interp(z, [0, 0.045, 0.095, 0.15, 0.2, 0.24, 0.265], [0.012, 0.0225, 0.0345, 0.0385, 0.0345, 0.0235, 0.010]).astype(np.float32)
    rim = ease(0.80, 0.98, np.abs(x) / half + 0.05 * tufts)
    tip = ease(0.170, 0.262, z + 0.012 * tufts)
    front = ease(0.10, -0.25, up[:, 1])
    outer = mix(mix(FACE, CROWN, 0.25 + 0.4 * np.maximum(tip, rim * 0.6)), DEEP, tip * 0.55)
    # 根もとの外側は、クリーム色
    outer = mix(outer, CREAM, ease(0.060, 0.010, z) * 0.7)
    inner = mix(hue('#b98d78'), hue('#ecdfc8'), np.clip(0.35 + 0.75 * np.abs(x) / half + 0.35 * tufts, 0, 1))
    inner = mix(inner, CROWN, np.maximum(rim * 0.55, tip * 0.5))
    colour = mix(outer, inner, front) * (1 + 0.12 * hairs + 0.16 * tufts)[:, None]
    dim = 1 - (1 - shade) * 0.55
    colour = colour * mix(np.array([1.0, 0.92, 0.86], np.float32), np.ones(3, np.float32), dim) * dim[:, None]
    return np.clip(colour, 0, 1), np.clip(0.86 + 0.05 * hairs, 0.2, 1), 0.00018 * hairs + 0.0008 * tufts


def cover(at, up, shade, form):
    """上まぶた。縁は黒く、上へ行くほど、まわりの毛の色"""
    axis, out, high = form.LEAN @ (0, 1, 0), np.array([1.0, 0, 0]), form.LEAN @ (0, 0, 1)
    lift = np.degrees(np.arctan2(at @ high, at @ out)).astype(np.float32)
    hairs = noise(at, (700, 260, 700), 3, 14)
    colour = mix(SKIN, mix(hue('#a07a52'), CROWN, 0.35), ease(-33, -8, lift))
    folds = np.sin(np.radians(lift) * 26 + 1.5 * noise(at, 60, 2, 15)) * ease(-34, -20, lift)
    return np.clip(colour * (1 + 0.12 * hairs + 0.07 * folds)[:, None], 0, 1), np.clip(0.55 + 0.30 * ease(-33, -10, lift), 0.2, 1), 0.00022 * folds + 0.00018 * hairs
