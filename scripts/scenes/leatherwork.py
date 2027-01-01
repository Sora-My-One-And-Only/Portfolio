"""
革張りの箱や物入れを、heap.py の上に組み立てる道具：角の丸い縁に沿わせた断面・鞍の縫い目・綿を入れた革の板・溝のあるねじ。
革・真鍮・布の質感は、サイトの側で着せる（src/assets/surfaces/）。ここでは、形と、こすれて明るくなった所だけを決める。
"""
import math

import numpy as np

from heap import R, TAU


class Track:
    """角の丸い長方形の縁。手前の辺の真ん中から、上から見て左回りに、長さ s で場所を数える"""

    def __init__(self, half_x, half_y, turn, middle=(0, 0)):
        self.x, self.y, self.turn, self.middle = half_x, half_y, turn, np.array(middle, float)
        arc, wide, tall = math.pi * turn / 2, 2 * (half_x - turn), 2 * (half_y - turn)
        # まっすぐな所と角が、交互に並ぶ（はじめと終わりは、手前の辺の半分ずつ）
        self.marks = np.cumsum([0, wide / 2, arc, tall, arc, wide, arc, tall, arc, wide / 2])
        self.long = self.marks[-1]

    def corner(self, k):
        """k 番目の角（手前の右・奥の右・奥の左・手前の左）の、真ん中"""
        return (self.marks[2 * k + 1] + self.marks[2 * k + 2]) / 2

    def span(self, x0, x1, far):
        """奥か手前の辺の、x0 から x1 までを、s の幅で返す"""
        x0, x1 = x0 - self.middle[0], x1 - self.middle[0]
        start = (self.marks[4] + self.marks[5]) / 2
        return (start - x1, start - x0) if far else (x0, x1)

    def stops(self, a=None, b=None, step=0.028, turns=10):
        """断面を置く所。a と b を書かなければ、ひと回り（終わりは、はじめと重なるので入れない）"""
        whole = a is None
        a, b = (0, self.long) if whole else (a, b)
        laps = range(math.floor(a / self.long), math.ceil(b / self.long) + 1)
        cuts = sorted({a, b, *(m + lap * self.long for lap in laps for m in self.marks if a < m + lap * self.long < b)})
        out = []
        for m, n in zip(cuts, cuts[1:]):
            part = int(np.searchsorted(self.marks, ((m + n) / 2) % self.long, 'right')) - 1
            count = math.ceil(turns * (n - m) / (self.marks[part + 1] - self.marks[part]) - 1e-6) if part % 2 else math.ceil((n - m) / step)
            out += list(np.linspace(m, n, max(1, count) + 1)[:-1])
        return np.array(out if whole else [*out, b])

    def seat(self, s, inset=0.0, z=0.0):
        """縁から内へ inset だけ入った所（m）"""
        s = s % self.long
        part = min(8, int(np.searchsorted(self.marks, s, 'right')) - 1)
        side, along = (part + 1) // 2 % 4, s - self.marks[part]
        half_x, half_y, r = self.x, self.y, self.turn
        if part % 2 == 0:
            if part == 0:
                along += half_x - r
            p = (-half_x + r + along, -half_y + inset) if side == 0 else (half_x - inset, -half_y + r + along) if side == 1 else (half_x - r - along, half_y - inset) if side == 2 else (-half_x + inset, half_y - r - along)
        else:
            k = (part - 1) // 2
            a = math.pi * (k - 1) / 2 + along / r
            hub = ((half_x - r, -half_y + r), (half_x - r, half_y - r), (-half_x + r, half_y - r), (-half_x + r, -half_y + r))[k]
            p = (hub[0] + (r - inset) * math.cos(a), hub[1] + (r - inset) * math.sin(a))
        return float(p[0] + self.middle[0]), float(p[1] + self.middle[1]), float(z)


def sweep(h, key, track, outline, stops, closed=True, tone=None):
    """断面（縁から内への深さ, 高さ）を、縁に沿って引きのばす。断面は、外の下から、上を通って、内へ下りる順。止まる所ごとに違う断面も渡せる"""
    stops = np.append(stops, stops[0] + track.long) if closed else np.asarray(stops)
    rows = np.broadcast_to(np.asarray(outline, float), (len(stops), *np.shape(outline)[-2:]))
    n, m = len(stops), rows.shape[1]
    reach = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(rows[n // 2], axis=0), axis=1))])
    # ひと回りして絵がつながるよう、絵の幅の整数倍に合わせる
    tile = h.skins[key]['tile']
    fit = max(1, round(track.long / tile)) * tile / track.long if closed else 1
    spots = [track.seat(stops[i], *rows[i, j]) for j in range(m) for i in range(n)]
    faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(m - 1) for i in range(n - 1)]
    h.add(key, spots, faces, None, True, tone(stops).reshape(-1, 3) if callable(tone) else tone, [(s * fit, v) for v in reach for s in stops])


def wear(h, track, amounts, low=0.76, high=1.22):
    """縁に沿った、こすれ。amounts は、断面の点ごとの、こすれやすさ。強さは、縁に沿って、ゆるやかに変わる（ひと回りしても、つながる）"""
    waves = [(k, h.rng.uniform(0, TAU), w) for k, w in ((3, 0.8), (8, 1.0), (19, 0.9), (43, 0.6), (71, 0.4))]

    def shade(stops):
        turn = np.asarray(stops) / track.long * TAU
        rub = np.clip(0.5 + sum(w * np.sin(k * turn + p) for k, p, w in waves) / 4.2, 0, 1)
        rub = 0.35 + 0.65 * rub * rub * (3 - 2 * rub)
        one = low + (high - low) * np.asarray(amounts)[:, None] * rub[None]
        return np.repeat(one[..., None], 3, 2)
    return shade


def stitches(h, track, inset, z, busy=(), warp=None, pitch=0.0098, long_=0.0070, thick=0.00062):
    """鞍の縫い目：革に引き締めた太い糸を、ひと針ずつ、少し斜めに。両端は穴へ沈む。busy は、縫い目を置かない所（金具に隠れる所・画面に入らない所。s の幅）"""
    count = round(track.long / pitch)
    spots, faces = [], []
    for k in range(count):
        s = (k + 0.5) * track.long / count
        if any((s - a) % track.long < b - a for a, b in busy):
            continue
        lean = 0.00045
        ends = [(s - long_ / 2, -lean, -0.0002), (s + long_ / 2, lean, -0.0002)]
        rings = [(s - long_ * 0.26, -lean * 0.5), (s + long_ * 0.26, lean * 0.5)]
        line_ = [ends[0], *[(a, d + e * thick, 0.0 if e else thick * 0.48) for a, d in rings for e in (-1, 0, 1)], ends[1]]
        i = len(spots)
        for a, d, up in line_:
            x, y, c = track.seat(a, inset + d, z + up)
            spots.append((*(warp(x, y) if warp else (x, y)), c))
        # 内へ行くほど番号が増えるので、上から見て左回りに並べる
        faces += [(i, i + 1, i + 2), (i, i + 2, i + 3), (i + 1, i + 4, i + 5, i + 2), (i + 2, i + 5, i + 6, i + 3), (i + 4, i + 7, i + 5), (i + 5, i + 7, i + 6)]
    tones = np.repeat(np.repeat(h.rng.uniform(0.80, 1.16, (len(spots) // 8, 1)), 8, 0), 3, 1)
    h.add('thread', spots, faces, None, True, tones)


def flap(h, key, lo, hi, turn, low, high, round_, puff, reach, tone=None, warp=None, cell=0.030):
    """
    角の丸い、革や布の板。low から high までの厚みで、縁は round_ だけ丸め、中は puff だけふくらむ（縁から reach 入った所で、平らになる）。
    返すのは、縁からの深さを渡すと、表の高さが分かる関数
    """
    (a0, b0), (a1, b1) = lo, hi
    ease = lambda t: t * t * (3 - 2 * t)
    top = lambda inset: high + puff * ease(min(1, max(0, (inset - round_) / max(1e-6, reach - round_))))
    rings = [(0, low), (0, high - round_), (round_ * 0.3, high - round_ * 0.3), (round_, high)]
    rings += [(round_ + (reach - round_) * t, None) for t in ((0.2, 0.4, 0.6, 0.8, 1) if puff else (1,))]
    nu, nv, arc = max(1, round((a1 - a0 - 2 * reach) / cell)), max(1, round((b1 - b0 - 2 * reach) / cell)), 6
    base = np.ones(3) * (1 if tone is None else tone)
    spots, seats, tones, seen = [], [], [], {}

    def point(a, b, c, uv, shade):
        name = (round(a, 6), round(b, 6), round(c, 6))
        if name not in seen:
            seen[name] = len(spots)
            spots.append((*(warp(a, b) if warp else (a, b)), c))
            seats.append(uv)
            tones.append(base * shade)
        return seen[name]

    def ring(inset, c):
        r, m = max(turn - inset, 0), max(turn, inset)
        c = top(inset) if c is None else c
        hubs = [(a1 - m, b0 + m), (a1 - m, b1 - m), (a0 + m, b1 - m), (a0 + m, b0 + m)]
        out = []
        for k in range(4):
            before, hub, face, n = hubs[k - 1], hubs[k], math.pi * (k - 1) / 2, nu if k % 2 == 0 else nv
            sides = [(before[0] + (hub[0] - before[0]) * i / n, before[1] + (hub[1] - before[1]) * i / n, face) for i in range(n)]
            for x, y, turn_ in [*sides, *[(*hub, face + math.pi / 2 * i / arc) for i in range(arc)]]:
                way = np.array([math.cos(turn_), math.sin(turn_)])
                at = np.array([x, y]) + way * r
                # 側面は、外へ開いた形で絵を割り当てる。縁は、こすれて少し明るい
                worn = 1 + (0.22 if inset <= round_ and c > low else 0) * (0.5 + 0.5 * math.sin(at[0] * 61 + at[1] * 47) * math.sin(at[0] * 23 - at[1] * 31))
                out.append(point(*at, c, tuple(at + way * max(0, high - c)), worn))
        return out

    loops = [ring(*one) for one in rings]
    faces = [(p[i], p[(i + 1) % len(p)], q[(i + 1) % len(p)], q[i]) for p, q in zip(loops, loops[1:]) for i in range(len(p))]
    at = lambda i, j: (a0 + reach + (a1 - a0 - 2 * reach) * i / nu, b0 + reach + (b1 - b0 - 2 * reach) * j / nv)
    inner = [[point(*at(i, j), top(reach), at(i, j), 1) for i in range(nu + 1)] for j in range(nv + 1)]
    faces += [(inner[j][i], inner[j][i + 1], inner[j + 1][i + 1], inner[j + 1][i]) for j in range(nv) for i in range(nu)]
    # 角が 1 点に集まった所は、三角形にするか、なくす
    faces = [tuple(dict.fromkeys(f)) for f in faces]
    h.add(key, spots, [f for f in faces if len(f) > 2], None, True, np.array(tones), seats)
    return top


def line(knots, count):
    """点の列をなめらかにつなぎ、同じ間隔で取り直す"""
    p = np.asarray(knots, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    t = np.linspace(0, 1, 24, endpoint=False)[:, None]
    dense = [0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p, p[1:], p[2:], p[3:])]
    dense = np.vstack([*dense, p[-2:-1]])
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(dense, axis=0), axis=1))])
    want = np.linspace(0, far[-1], count)
    return [tuple(np.interp(w, far, dense[:, k]) for k in range(dense.shape[1])) for w in want]


def screw(h, r, turn):
    """丸い頭に溝のあるねじ。turn は、溝の向き（度）"""
    dome = lambda x: 0.0004 + 0.0007 * (1 - (x / r) ** 2)
    h.lathe('trim', [(r, -0.0003), (r, 0.0003), *[(r * k, dome(r * k)) for k in (0.90, 0.55)], (0, dome(0))], 10, 1.08)
    xs, w = np.linspace(-0.84, 0.84, 5) * r, r * 0.13
    with h.at(R('Z', turn)):
        h.add('dark', [(x, y, dome(x) + 0.00006) for x in xs for y in (-w, w)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(4)])
