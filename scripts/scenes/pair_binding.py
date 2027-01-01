"""
It Takes Two の世界の、プロフィールの絵本。赤い布を張った表紙に、手縫いの糸と真ちゅうの角金具。開いた紙の束は、真ん中の谷へ落ちて、赤い糸で綴じてある。
ページの側では、縁を残して引き伸ばして使う（border-image）ので、縦の真ん中あたりは、上下で変わらない形にする。
長さは m（ページの 1px が 1mm）。本の真ん中が原点で、表は -y（こちら）を向く。
"""
import math

import numpy as np

from pair_buttons import yarn
from pair_frame import ease
from pair_skins import brass
from paintwork import QUICK, noise, pick_at
from stuffed import art, cloth, lin, material, sheet

RED, PAPER, CREAM, BRASS = '#a3241b', '#fff6e6', '#fff1d8', '#e0a93c'
# 紙の目は、ここでは付けない。紙は、中身の長さに合わせて引き伸ばされるので、ページの側で、上から重ねる（scripts/make-pair-cloth.py の paper）
paper = lambda: material('paper', 0.88, sheen=0.05, shine=0.18)
STEP = 0.003 if QUICK else 0.0012


def inside(x, z, half, tall, r):
    """角の丸い四角の縁までの距離（内側が正）と、いちばん近い縁へ向かう向き"""
    a, b = np.abs(x) - (half - r), np.abs(z) - (tall - r)
    out = np.hypot(np.maximum(a, 0), np.maximum(b, 0))
    corner = (a > 0) & (b > 0)
    d = r - np.where(corner, out, np.maximum(a, b))
    wx = np.where(corner, np.maximum(a, 0) / np.maximum(out, 1e-9), (a > b).astype(float)) * np.sign(x)
    wz = np.where(corner, np.maximum(b, 0) / np.maximum(out, 1e-9), (a <= b).astype(float)) * np.sign(z)
    return d, wx, wz


def field(name, half, tall, r, high, tint, mat, step=STEP, low=-0.012):
    """角の丸い板。high（x, z, 縁までの距離）が表の高さ、tint が色。縁より外の点は、縁へ寄せて、下へ落とす"""
    n, m = int(half * 2 / step) + 5, int(tall * 2 / step) + 5
    x, z = np.meshgrid(np.linspace(-half - step * 2, half + step * 2, n), np.linspace(-tall - step * 2, tall + step * 2, m))
    d, wx, wz = inside(x, z, half, tall, r)
    x, z = x + wx * np.minimum(d, 0), z + wz * np.minimum(d, 0)
    y = np.where(d < 0, low, high(x, z, np.maximum(d, 0)))
    return sheet(name, np.stack([x, -y, z], -1), tint(x, z, np.maximum(d, 0), y), mat)


round_ = lambda d, e, high: high * np.sqrt(np.clip(1 - np.clip(1 - d / e, 0, 1) ** 2, 0, 1))


def cover(half, tall, spine):
    """布を張った表紙。spine があれば、真ん中に背と、その両脇の溝"""
    def woven(x, z):
        return pick_at(art('cloth-canvas'), (x / 0.118).ravel(), (z / 0.118).ravel()).reshape(*x.shape, 3)

    def high(x, z, d):
        y = round_(d, 0.007, 0.010) + 0.0013 * woven(x, z)[..., 1]
        if spine:
            y = y - 0.0060 * np.exp(-((np.abs(x) - 0.030) / 0.0052) ** 2) + 0.0030 * ease(0.024, 0.0, np.abs(x))
        # 布の張りの、ゆるいむら
        return y + 0.0007 * noise(np.stack([x, z, 0 * x], -1).reshape(-1, 3), 9.0, 2, 3.0).reshape(x.shape)

    def tint(x, z, d, y):
        rub = 0.16 * ease(0.010, 0.0, d)
        colour = lin(RED) * np.clip(woven(x, z)[..., :1], 0, 2) ** 0.8
        return colour + (lin('#e8836a') - colour) * rub[..., None]

    return field('cover', half, tall, 0.018, high, tint, cloth())


def leaves(half, tall, down, spine, thick=0.0095, spread=0.010):
    """紙の束。縁は、少しずつずれて重なる紙の段になり、真ん中は、谷へ落ちる。down は、真ん中を下げる長さ（下の縁を広く見せる）"""
    steps = 6

    def page(x):
        """ページの丸み：谷から立ち上がり、外へ向かって、ゆるく下がる"""
        if not spine:
            return np.zeros_like(x)
        k = np.abs(x)
        return 0.0165 * (1 - np.exp(-k / 0.030)) - 0.0060 * np.clip(k / half, 0, 1) ** 1.5 - 0.0100

    def high(x, z, d):
        stair = np.clip(d / spread, 0, 1) * steps
        k = np.floor(stair) + ease(0.72, 1.0, stair % 1)
        return 0.0172 + thick * np.clip(k / steps, 0, 1) + page(x) * ease(0, 0.03, d)

    def tint(x, z, d, y):
        stair = np.clip(d / spread, 0, 1) * steps
        line = np.where(d < spread, 0.58 + 0.42 * ease(0.0, 0.60, stair % 1), 1.0)
        # 谷の奥は、向かいのページの陰になる
        if spine:
            line = line * (1 - 0.26 * np.exp(-np.abs(x) / 0.024))
        warm = 1 + 0.012 * noise(np.stack([x, z, 0 * x], -1).reshape(-1, 3), (6.0, 4.0, 1.0), 3, 8.0).reshape(x.shape)
        return lin(PAPER) * (line * warm)[..., None]

    one = field('leaves', half, tall, 0.012, high, tint, paper(), low=0.0)
    one.location.z = -down
    return one


def stitches(half, tall, inset, long_=0.0135, gap=0.0092, skip=0.075):
    """表紙の縁を回る、手縫いの糸。角金具と、背の所は、縫わない"""
    rng = np.random.default_rng(4)

    def run(a, b, flat, across, avoid=()):
        n = max(1, round((b - a) / (long_ + gap)))
        for k in range(n):
            mid = a + (b - a) * (k + 0.5) / n
            if any(abs(mid - spot) < 0.036 for spot in avoid):
                continue
            tilt = rng.normal(0, 0.0007)
            line = [(mid + long_ * t * 0.5, across + tilt * t, -0.0100 - 0.0030 * (1 - t ** 4) + 0.0036 * max(0.0, abs(t) - 0.8) * 5) for t in (-1, -0.7, 0, 0.7, 1)]
            yarn([(p, h, q) if flat else (q, h, p) for p, q, h in line], 0.00155, CREAM, 2, 5.4, 26)

    x, z = half - inset, tall - inset
    for s in (-1, 1):
        run(-half + skip, half - skip, True, s * z, (0.0,) if half > 0.4 else ())
        run(-tall + skip, tall - skip, False, s * x)


def corner(half, tall, sx, sz, size):
    """真ちゅうの角金具。斜めに切った三角の板を、角にかぶせて、鋲で留める"""
    n = 90 if QUICK else 170
    k = np.linspace(0, 1, n)
    u, v = np.meshgrid(k * size, k * size)
    reach = 0.0022
    # 角からの距離 u, v。斜めの縁より外は、縁へ寄せる
    over = np.maximum(u + v - size, 0) / 2
    u, v = u - over, v - over
    x, z = half + reach - u, tall + reach - v
    d, wx, wz = inside(x, z, half + reach, tall + reach, 0.019)
    x, z = x + wx * np.minimum(d, 0), z + wz * np.minimum(d, 0)
    slant = (size - u - v) / math.sqrt(2)
    y = np.minimum(round_(np.maximum(d, 0), 0.005, 0.0148), 0.0100 + round_(np.maximum(slant, 0), 0.0024, 0.0048))
    y = np.where((d < 0) | (over > 0), -0.004, y)
    # 縁に沿った、細い溝
    y = y - 0.0011 * np.exp(-((np.minimum(d, slant) - 0.0062) / 0.0011) ** 2)
    q = np.hypot(u - size * 0.30, v - size * 0.30)
    y = np.maximum(y, np.where(q < 0.0042, 0.0148 + round_(0.0042 - q, 0.0042, 0.0028), -1))
    made = sheet('corner', np.stack([sx * x, -y, sz * z], -1), lin(BRASS), brass())
    return made


def headband(z, s):
    """背の上と下の、縞の飾り布"""
    n, m = 90, 16
    a, t = np.meshgrid(np.linspace(-math.pi / 2, math.pi / 2, m), np.linspace(-1, 1, n))
    at = np.stack([t * 0.024, -0.0140 - 0.0040 * np.cos(a), z + 0.0040 * np.sin(a)], -1)
    stripe = 0.5 + 0.5 * np.tanh(6 * np.sin(t * 21 + a * 0.5))
    return sheet('headband', at, lin(CREAM) * stripe[..., None] + lin('#1f6d88') * (1 - stripe)[..., None], cloth())


def binding(tall, down):
    """谷の底の、綴じ糸"""
    long_, gap = 0.044, 0.018
    n = round((tall * 2 - 0.05) / (long_ + gap))
    for k in range(n):
        mid = -tall + 0.025 + (tall * 2 - 0.05) * (k + 0.5) / n - down
        yarn([(0.0004 * (-1) ** k, h, mid + long_ * 0.5 * t) for t, h in ((-1, -0.0128), (-0.9, -0.0184), (0, -0.0198), (0.9, -0.0184), (1, -0.0128))], 0.0018, '#c4352a', 2, 5.4, 70)


# 表紙の外の大きさ（半分）と、紙の束までの幅（左右・上・下）
BOOK, EDGES = (0.600, 0.330), (0.026, 0.024, 0.032)
PAD, RIM = (0.180, 0.300), (0.012, 0.012, 0.018)


def volume(size, edges, spine):
    half, tall = size
    side, top, foot = edges
    cover(half, tall, spine)
    down = (foot - top) / 2
    leaves(half - side + 0.009, tall - (top + foot) / 2 + 0.004, down, spine)
    if spine:
        stitches(half, tall, 0.0098)
        binding(tall - (top + foot) / 2, down)
        for s in (-1, 1):
            headband(s * (tall - (top + foot) / 2 + 0.006) - down, s)
        for sx in (-1, 1):
            for sz in (-1, 1):
                corner(half, tall, sx, sz, 0.056)


book = lambda: volume(BOOK, EDGES, True)
# 1 列に積む、せまい画面のための、谷のない 1 枚
pad = lambda: volume(PAD, RIM, False)
