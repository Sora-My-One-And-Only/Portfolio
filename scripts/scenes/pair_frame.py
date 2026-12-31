"""
It Takes Two の世界の、作品の絵の額ぶち。左の半分は、小刀で削った木、右の半分は、指でこねた粘土。ふたつは真ん中で出会い、上から毛糸で縫い合わせる（sewn が、その縫い目のひと目）。
表紙の標志の、木の人形と粘土の人形と、同じ質感（GPT に描かせた「lime-carved」「clay-teal」の組）を着せる。
長さは m。絵の真ん中が原点で、表は -y（こちら）を向く。横が WIDE、縦が TALL。
"""
import math

import numpy as np

import stuffed
from paintwork import noise, pick_at, tile
from stuffed import FINE, TAU, Bag, lin, material, sheet, unit
from pair_buttons import yarn

WIDE, TALL, BAND = 1.60, 0.94, 0.047
_seen = {}

wood = lambda: material('wood', 0.52, coat=0.06, shine=0.3)
clay = lambda: material('clay', 0.56, coat=0.05, shine=0.32)


def ease(a, b, x):
    x = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


def stuff(name):
    """質感の組：色（光の計算に使う値）と、高さ"""
    if name not in _seen:
        folder = stuffed.ART / name
        _seen[name] = np.concatenate([lin(tile(folder / 't-base.png')), tile(folder / 't-data.png', False)[..., :1]], -1)
    return _seen[name]


def wear(bag, kind, mat, metre, relief, bright=1.0, shift=(0.0, 0.0), shape=None, dark=0.45, fine=FINE):
    """かたまりに、質感の組を着せる。shape は、場所（周り u・芯に沿って v・立体の場所）から、足す高さと、色に掛ける値を返す"""
    nu, nv = int(bag.around / fine) + 3, int(bag.long / fine) + 3
    s = np.linspace(0, 1, nv)
    far = min(0.12, 0.05 / bag.long)
    # 両端の丸みは、細かく刻む
    v = np.interp(s, [0, 0.12, 0.88, 1], [0, far, 1 - far, 1])
    u, v = np.meshgrid(np.linspace(0, 1, nu), v)
    at = bag.place(u, v)
    out = unit(np.cross(np.gradient(at, axis=1), np.gradient(at, axis=0)))
    for row, end in ((0, -1), (-1, 1)):
        out[row] = bag.way[row] * end
    x, y = (u - 0.5) * bag.around / metre + shift[0], v * bag.long / metre + shift[1]
    seen = pick_at(stuff(kind), x.ravel(), y.ravel()).reshape(*u.shape, 4)
    high = seen[..., 3]
    more, tone = shape(u, v, at) if shape else (0.0, 1.0)
    # 輪郭になる横腹では、起伏を抑える（縁が、ちぎれて見えるため）。端の丸みでも、模様が 1 点に集まるので抑える
    calm = (0.22 + 0.78 * np.abs(np.cos((u - 0.5) * TAU)) ** 0.8) * ease(0.0, 0.022, v * bag.long) * ease(0.0, 0.022, (1 - v) * bag.long)
    colour = seen[..., :3] * bright * (dark + (1 - dark) * ease(0.05, 0.42, high))[..., None] * np.asarray(tone)[..., None]
    return sheet(kind, at + out * ((high - 0.5) * relief * calm + more)[..., None], colour, mat)


def stave(a, b, seed, wide=BAND * 0.5, deep=0.026):
    """小刀で削った、まっすぐな木。太さが、削った所ごとに少し違う"""
    rng = np.random.default_rng(seed)
    a, b = np.array(a, float), np.array(b, float)
    n = 9
    line = [a + (b - a) * k / (n - 1) + np.array([rng.normal(0, 0.0009), 0, rng.normal(0, 0.0009)]) for k in range(n)]
    table = lambda size: [(k / 12, size * (1 + rng.normal(0, 0.035))) for k in range(13)]
    bag = Bag(line, table(wide), table(deep), (0.016, 0.016), 3.4, (), 0)
    # 端の切り口は、少し濃く
    shade = lambda u, v, at: (0.0, 1 - 0.28 * (ease(0.020, 0.004, v * bag.long) + ease(0.020, 0.004, (1 - v) * bag.long)))
    return wear(bag, 'lime-carved', wood(), 0.40, 0.0120, 1.12, (seed * 0.37, seed * 0.61), shade, 0.42, FINE * 0.42)


def peg(at, seed):
    """角を留める、木の栓"""
    r, n = 0.0098, 40
    a = np.linspace(0, TAU, n, endpoint=False)
    rows = np.array([(0, 0.0120), (0.35, 0.0118), (0.70, 0.0106), (0.90, 0.0076), (1.0, 0.002), (1.0, -0.010)])
    d, h = rows[:, :1] * r, rows[:, 1:]
    spot = np.stack([at[0] + np.cos(a + seed) * d, np.broadcast_to(at[1] - h, (len(rows), n)), at[2] + np.sin(a + seed) * d], -1)
    ring = 0.86 + 0.10 * np.cos(rows[:, :1] * 9)
    return sheet('peg', spot, lin('#8a5a30') * ring[..., None] * np.ones((1, n, 1)), wood(), closed=True)


def path(side, corner=0.062):
    """右の半分の、額の真ん中を通る線（上の真ん中から、外の角を回って、下の真ん中へ）"""
    x, z = WIDE / 2 - BAND / 2, TALL / 2 - BAND / 2
    turn = [(x - corner + corner * math.sin(a), z - corner + corner * math.cos(a)) for a in np.linspace(0, math.pi / 2, 7)]
    top = [(k, z) for k in np.linspace(-0.010, x - corner - 0.03, 12)]
    down = [(x, k) for k in np.linspace(z - corner - 0.03, -(z - corner - 0.03), 9)]
    line = [*top, *turn, *down, *[(p, -q) for p, q in reversed(turn)], *[(p, -q) for p, q in reversed(top)]]
    return [(side * p, 0.0, q) for p, q in line]


def dough():
    """指でこねた粘土の棒。角は曲げ、ところどころを親指で押さえてある"""
    rng = np.random.default_rng(5)
    line = [np.array(p) + np.array([rng.normal(0, 0.0014), 0, rng.normal(0, 0.0014)]) for p in path(1)]
    table = lambda size, by: [(k / 26, size * (1 + rng.normal(0, by))) for k in range(27)]
    bag = Bag(line, table(BAND * 0.53, 0.055), table(0.029, 0.05), (0.020, 0.020), 2.5, (), 0)
    spots = [(rng.uniform(0.40, 0.60), (k + rng.uniform(0.2, 0.8)) / 30, rng.uniform(0.6, 1.0)) for k in range(30)]

    def pressed(u, v, at):
        """親指の跡：楕円にへこみ、まわりが少し盛り上がる"""
        more = 0.0020 * noise(at.reshape(-1, 3), 13.0, 2, 4.0).reshape(u.shape)
        for a, b, k in spots:
            q = np.hypot((u - a) * bag.around / 0.017, (v - b) * bag.long / 0.024)
            more = more - 0.0062 * k * ease(1.0, 0.15, q) + 0.0022 * k * np.exp(-((q - 1.18) / 0.22) ** 2)
        return more, 1 + 0.10 * noise(at.reshape(-1, 3), 5.0, 2, 9.0).reshape(u.shape)

    return wear(bag, 'clay-teal', clay(), 0.34, 0.0036, 2.0, (0.15, 0.40), pressed, 0.60)


def frame():
    x, z = WIDE / 2 - BAND / 2, TALL / 2 - BAND / 2
    # 横木は、柱の内側へ少しもぐる
    stave((0.012, 0.004, z), (-x + BAND * 0.40, 0.004, z), 3)
    stave((0.012, 0.004, -z), (-x + BAND * 0.40, 0.004, -z), 7)
    stave((-x, -0.004, z + BAND * 0.46), (-x, -0.004, -z - BAND * 0.46), 5)
    for s in (-1, 1):
        peg((-x, -0.030, s * z), 0.4 * s)
    dough()


CELL = (0.044, 0.040)


def sewn():
    """縫い目のひと目：交差した 2 本の毛糸。上下に並べると、つながって見える"""
    w, h = CELL
    for k, s in enumerate((1, -1)):
        lift = 0.0045 if k else 0.0
        # となりの目へ続くよう、少し外まで伸ばす
        yarn([(-s * w * 0.40 * t, -0.002 - lift - 0.0050 * max(0.0, 1 - t * t), h * 0.5 * t) for t in (-1.16, -0.8, -0.4, 0, 0.4, 0.8, 1.16)], 0.0046, '#fff4dc')
