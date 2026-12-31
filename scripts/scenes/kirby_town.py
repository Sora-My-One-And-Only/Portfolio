"""
だれもいなくなって、草と花におおわれた、海辺の商店街。角の丸い、おもちゃのような店を 1 軒ずつ撮る（うしろは透ける）。はじめから自分で組む。
通りの置き場（src/lib/stage/kirby/street.ts）ごとに 1 枚で、日の色も、その置き場の時刻に合わせる。看板の字は、だれにも読めない、自分で考えた字。

使い方: blender -b --factory-startup -P scripts/scenes/kirby_town.py -- <書き出す所> <shop0 … shop8> [small]
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from downtown import awning, wire  # noqa: E402
from heap import Heap, R, S, T  # noqa: E402
from kirby_green import Patch, TAU, clusters, flower, leafy, tufts  # noqa: E402
from kit import arguments, film, lamp, sky, start  # noqa: E402
from mario_city import painted  # noqa: E402

WIDE, HIGH, FAR, EYE = 7.6, 5.7, 9.0, 0.65      # 写す幅と高さ（m）・カメラまでの距離・目の高さ（どれも street.ts の PIECE とそろえる）
CLOTH = {'coral': ((0.90, 0.84, 0.72), (0.86, 0.20, 0.12)), 'sea': ((0.90, 0.86, 0.76), (0.04, 0.36, 0.56)), 'sun': ((0.92, 0.86, 0.72), (0.95, 0.56, 0.06)), 'mint': ((0.90, 0.87, 0.78), (0.10, 0.52, 0.38))}
# 読めない字：1 文字は、幅 1・高さ 1.2 の中の線の列（src/lib/kirby/script.ts と、同じ形）
GLYPHS = [[[(0, 1.2), (0, 0), (0.8, 0)], [(0.8, 1.2), (0.8, 0.6)]], [[(0.4, 1.2), (0.8, 0.7), (0.4, 0.2), (0, 0.7), (0.4, 1.2)], [(0.4, 0.2), (0.4, 0)]], [[(0, 1.2), (0.8, 1.2), (0, 0.5), (0.8, 0)]], [[(0, 0), (0, 0.8), (0.4, 1.2), (0.8, 0.8), (0.8, 0)], [(0, 0.45), (0.8, 0.45)]], [[(0, 1.2), (0.8, 1.2)], [(0.4, 1.2), (0.4, 0)], [(0, 0.55), (0.8, 0.55)]], [[(0.8, 1.2), (0, 0.9), (0, 0.2), (0.8, 0)], [(0.35, 0.6), (0.8, 0.6)]], [[(0, 0), (0.4, 1.2), (0.8, 0)]], [[(0, 1.2), (0, 0.6), (0.8, 0.6), (0.8, 0)], [(0.8, 1.2), (0.8, 1.05)]]]


def skins(h):
    plain = lambda key, tint, rough=0.62, **more: h.skin(key, None, tint=tint, rough=rough, vary=more.pop('vary', 0.04), **more)
    plain('coral', (0.82, 0.235, 0.150)); plain('cream', (0.88, 0.745, 0.520)); plain('mint', (0.40, 0.735, 0.570)); plain('sea', (0.235, 0.545, 0.760)); plain('sun', (0.93, 0.610, 0.130)); plain('white', (0.88, 0.865, 0.800)); plain('stone', (0.64, 0.640, 0.590))
    plain('wood', (0.47, 0.250, 0.110)); plain('navy', (0.040, 0.105, 0.260)); plain('dark', (0.020, 0.040, 0.050), 1.0, vary=0); plain('iron', (0.80, 0.78, 0.71), 0.5); plain('black', (0.80, 0.78, 0.71), 0.5); plain('rust', (0.42, 0.170, 0.070)); plain('gold', (0.95, 0.66, 0.16), 0.35)
    plain('cloth', (1, 1, 1), 0.85, two=True); h.skin('glass', None, tint=(0.045, 0.150, 0.200), rough=0.06, vary=0.1); h.skin('dust', None, tint=(0.10, 0.22, 0.26), rough=0.12, vary=0.1); h.skin('bark', None, tint=(0.23, 0.130, 0.070), rough=0.9, vary=0.1)
    return h


class Plants:
    """店 1 軒に生える草木。日の当たる所から、たれ、はい、しげる"""

    def __init__(self, seed):
        r = self.rng = np.random.default_rng(seed)
        self.grass, self.leaves, self.deep = Patch(leafy('grass', (0.235, 0.460, 0.042)), seed), Patch(leafy('leaf', (0.185, 0.430, 0.050), 0.44, 0.05), seed + 1), Patch(leafy('deep', (0.110, 0.330, 0.062), 0.40, 0.05), seed + 2)
        self.petals, self.blush = Patch(leafy('petal', (0.94, 0.91, 0.85), 0.35, 0.02), seed + 3), Patch(leafy('blush', (0.95, 0.33, 0.44), 0.35, 0.02), seed + 4)
        self.tuft, self.ivy, self.crown = tufts(r, 0.24, 0.018, 20, 0.09, 6, 0.6), clusters(r, 0.105, 5, 6, 0.82), clusters(r, 0.135, 9, 6, 0.70); self.bloom = [flower(r, 0.055, 7, 0.034, 0.2)]

    def lawn(self, x0, x1, y0, y1, z, thick=70, tall=1.0, blooms=3):
        """平らな所の草"""
        r = self.rng
        for _ in range(int((x1 - x0) * (y1 - y0) * thick)):
            self.grass.put(self.tuft, (r.uniform(x0, x1), r.uniform(y0, y1), z), size=tall * r.uniform(0.6, 1.25), tone=r.uniform(0.85, 1.15))
        for _ in range(int((x1 - x0) * blooms)):
            (self.petals if r.random() < 0.6 else self.blush).put(self.bloom, (r.uniform(x0, x1), r.uniform(y0, (y0 + y1) / 2), z + tall * r.uniform(0.18, 0.30)), size=r.uniform(0.7, 1.1), up=(r.uniform(-0.4, 0.4), -1, 0.8))

    def drape(self, x0, x1, y, z, long_, thick=9):
        """ひさしや屋上の縁から、すだれのようにたれる、つた"""
        r = self.rng
        for _ in range(int((x1 - x0) * thick)):
            x, end, k = r.uniform(x0, x1), long_ * r.uniform(0.25, 1.0) ** 1.4, 0.0
            while k < end:
                self.leaves.put(self.ivy, (x + 0.05 * math.sin(k * 5 + x * 9), y - r.uniform(0, 0.07), z - k), size=r.uniform(0.55, 1.05) * (1.15 - 0.5 * k / end), tone=r.uniform(0.75, 1.2), up=(r.uniform(-0.5, 0.5), -1.0, r.uniform(0.0, 0.7))); k += 0.062

    def creep(self, x0, x1, y, z0, z1, seed, much=0.5, thick=95):
        """壁をはう、つた。かたまりになって、縁がぎざぎざに広がる"""
        r = self.rng; spots = [(r.uniform(x0, x1), z0 + (z1 - z0) * r.random() ** 1.5, r.uniform(0.35, 0.95)) for _ in range(max(2, int((x1 - x0) * (z1 - z0) * much)))]
        for _ in range(int((x1 - x0) * (z1 - z0) * thick)):
            x, z = r.uniform(x0, x1), r.uniform(z0, z1); near = max(1 - math.hypot(x - a, (z - b) * 0.85) / c for a, b, c in spots)
            if near + 0.18 * math.sin(x * 13 + seed) * math.sin(z * 11) > r.uniform(0.02, 0.35):
                self.deep.put(self.ivy, (x, y - r.uniform(0.0, 0.06), z), size=r.uniform(0.7, 1.15), tone=r.uniform(0.75, 1.25), up=(r.uniform(-0.45, 0.45), -1, r.uniform(0.0, 0.6)))

    def bush(self, at, size, kind='leaves', tone=1.0, thick=1.0):
        """だ円のしげみ。外側に葉の束を並べ、中は暗いまま"""
        r, (sx, sy, sz) = self.rng, size; many = int(230 * thick * (sx * sz + sy * sz + sx * sy) * 1.6)
        for _ in range(many):
            v = r.normal(size=3); v /= np.linalg.norm(v)
            if v[2] < -0.75 or v[1] > 0.55:
                continue
            k = r.uniform(0.80, 1.04); lit = 0.62 + 0.42 * max(0, v[2] * 0.6 - v[1] * 0.35 - v[0] * 0.25)
            getattr(self, kind).put(self.crown, (at[0] + v[0] * sx * k, at[1] + v[1] * sy * k, at[2] + v[2] * sz * k), size=r.uniform(0.75, 1.2), tone=tone * lit * r.uniform(0.85, 1.15), up=v + np.array([0, -0.15, 0.25]))

    def tree(self, h, x, y, z, tall, size, lean=0.0, kind='leaves'):
        """丸くしげった木"""
        r, top = self.rng, z + tall; h.pipe('bark', [(x, y, z - 0.2), (x + lean * 0.3, y, z + tall * 0.4), (x + lean, y, top)], [0.15 * size, 0.11 * size, 0.07 * size], 10)
        for a, b, c, k in ((0, 0, 0.35, 0.80), (-0.62, -0.05, -0.02, 0.60), (0.66, 0.0, 0.05, 0.62), (0.18, -0.25, -0.20, 0.52), (-0.22, 0.1, 0.72, 0.52)):
            p = (x + lean + a * size, y + b * size, top + c * size); h.pipe('bark', [(x + lean * 0.8, y, top - 0.3 * size), p], 0.035 * size, 6); self.bush(p, (k * size, k * size * 0.85, k * size * 0.78), kind, r.uniform(0.92, 1.1))

    def build(self):
        for k, patch in enumerate((self.grass, self.leaves, self.deep, self.petals, self.blush)):
            patch.build(f'green{k}')


def glyphs(h, key, n, tall, seed, thick=0.030):
    """読めない字を n 文字、まんなかが原点に来るように並べる"""
    r, w = np.random.default_rng(seed), tall * 0.98
    for i in range(n):
        x0 = (i - n / 2) * w + w * 0.12
        for line in GLYPHS[(seed * 3 + i * 5 + int(r.integers(2))) % len(GLYPHS)]:
            h.pipe(key, [(x0 + a * tall * 0.80, -0.02, (b / 1.2 - 0.5) * tall) for a, b in line], thick, 8)


def pane(h, l, r, d, u, frame='white', bars=(1, 1), deep=0.16, y=0.0):
    """角の丸い枠の窓。まんなかに、桟"""
    f = 0.075; h.box('glass', (l + 0.02, y + deep * 0.6, d + 0.02), (r - 0.02, y + deep * 0.7, u - 0.02), 0.0)
    for lo, hi in (((l - f, y - 0.05, d - f), (r + f, y + 0.12, d + 0.02)), ((l - f, y - 0.05, u - 0.02), (r + f, y + 0.12, u + f)), ((l - f, y - 0.05, d), (l + 0.02, y + 0.12, u)), ((r - 0.02, y - 0.05, d), (r + f, y + 0.12, u))):
        h.box(frame, lo, hi, 0.030)
    for i in range(bars[0]):
        x = l + (r - l) * (i + 1) / (bars[0] + 1); h.box(frame, (x - 0.022, y + 0.02, d), (x + 0.022, y + 0.09, u), 0.012)
    for i in range(bars[1]):
        z = d + (u - d) * (i + 1) / (bars[1] + 1); h.box(frame, (l, y + 0.02, z - 0.022), (r, y + 0.09, z + 0.022), 0.012)


def shop(h, g, x0, x1, body, trim, cloth=None, base=3.0, upper=1.9, sign=None, wins=2, door=None, seed=1, y=0.0, garden=True):
    """店 1 軒：1 階の大きな窓・ひさし・看板・2 階・屋上の草。y は、表の壁の奥行き"""
    w, r = x1 - x0, np.random.default_rng(seed); head = base - 0.78
    with h.at(T(x0, y, 0)):
        h.box(body, (0, 0.55, -0.3), (w, 4.0, base), 0.10); h.box('dark', (0.30, 0.52, 0.4), (w - 0.30, 0.56, head), 0)
        for lo, hi in (((0, 0, -0.3), (0.42, 0.7, base)), ((w - 0.42, 0, -0.3), (w, 0.7, base)), ((0.2, 0.014, head), (w - 0.2, 0.7, base)), ((0.2, 0.03, -0.3), (w - 0.2, 0.7, 0.55))):
            h.box(body, lo, hi, 0.085)
        d0, d1 = door or (9, 9)
        for a, b in ((0.46, min(w - 0.46, d0 - 0.06)), (d1 + 0.06, w - 0.46)):
            if b - a > 0.4:
                pane(h, a, b, 0.62, head - 0.04, trim, (max(0, round((b - a) / 1.2) - 1), 0), 0.30, 0.10)
        if door:
            pane(h, d0, d1, 0.0, head - 0.04, 'wood', (0, 1), 0.30, 0.14); h.box('gold', (d1 - 0.17, 0.02, 0.95), (d1 - 0.12, 0.10, 1.25), 0.02)
        h.box(trim, (-0.14, -0.34, base - 0.02), (w + 0.14, 4.1, base + 0.20), 0.075)
        if cloth:
            with h.at(T(0.30, 0.0, head + 0.12)):
                awning(h, w - 0.6, 1.05, 0.52, CLOTH[cloth], torn=0, stripe=0.36)
        if sign:
            n, back = sign; sw = min(w - 1.0, n * 0.50 + 0.5); h.box(back, (w / 2 - sw / 2, -0.42, base + 0.16), (w / 2 + sw / 2, -0.24, base + 0.90), 0.075); h.box('white', (w / 2 - sw / 2 + 0.07, -0.45, base + 0.23), (w / 2 + sw / 2 - 0.07, -0.41, base + 0.83), 0.05)
            with h.at(T(w / 2, -0.45, base + 0.53)):
                glyphs(h, 'navy' if back != 'navy' else 'coral', n, 0.40, seed)
        top = base + 0.2
        if upper:
            top = base + 0.2 + upper; h.box(body, (0.22, 0.42, base), (w - 0.22, 3.9, top), 0.10); step = (w - 0.44) / wins
            for i in range(wins):
                m = 0.22 + step * (i + 0.5); pane(h, m - 0.42, m + 0.42, base + 0.66, base + 0.66 + min(0.95, upper - 0.85), trim, (1, 1), 0.05, 0.36)
            h.box(trim, (0.10, 0.28, top - 0.04), (w - 0.10, 4.0, top + 0.17), 0.070); top += 0.17
    if garden:
        g.lawn(x0 + 0.05, x1 - 0.05, y - 0.26, y + 0.36, base + 0.18, 85, 0.85); g.lawn(x0 + 0.2, x1 - 0.2, y + (0.30 if upper else 0.0), y + 1.6, top - 0.02, 60, 1.35, 5)
        g.drape(x0 - 0.05, x0 + w * r.uniform(0.25, 0.42), y - 0.36, base + 0.16, r.uniform(0.7, 1.5)); g.drape(x1 - w * r.uniform(0.15, 0.3), x1 + 0.05, y - 0.36, base + 0.16, r.uniform(0.5, 1.2))
        if upper:
            g.drape(x0 + 0.2 + w * r.uniform(0.3, 0.5), x1 - 0.25, y + 0.26, top - 0.05, r.uniform(0.5, 1.0), 7)
        g.creep(x0, x0 + 0.95, y, -0.1, base - 0.2, seed, 1.0); g.creep(x1 - 0.7, x1, y, -0.1, base * 0.7, seed + 3, 0.9)
    return top


def fence(h, x0, x1, y=0.0, tall=1.0, key='white'):
    for x in np.arange(x0, x1, 0.20):
        h.box(key, (x, y, -0.1), (x + 0.11, y + 0.05, tall), 0.022)
    for z in (0.28, 0.74):
        h.box(key, (x0 - 0.05, y + 0.05, z), (x1, y + 0.10, z + 0.09), 0.02)


def pole(h, x, y, tall, lean=0.0):
    """電柱"""
    top = (x + lean, y, tall); h.pipe('wood', [(x, y, -0.3), top], [0.115, 0.080], 12)
    for k, (z, w) in enumerate(((0.35, 0.95), (0.95, 0.75))):
        c = (x + lean * (1 - z / tall), y - 0.10, tall - z); h.box('wood', (c[0] - w, c[1] - 0.04, c[2] - 0.05), (c[0] + w, c[1] + 0.05, c[2] + 0.06), 0.02)
        for s in (-0.8, -0.35, 0.35, 0.8):
            with h.at(T(c[0] + s * w, c[1], c[2] + 0.05)):
                h.lathe('white', [(0.02, 0), (0.05, 0.02), (0.035, 0.05), (0.05, 0.08), (0.02, 0.13)], 12)


def bench(h, x, y):
    for z, d in ((0.45, 0.0), (0.45, 0.14), (0.45, 0.28)):
        h.box('sea', (x - 0.75, y + d, z), (x + 0.75, y + d + 0.11, z + 0.05), 0.018)
    for z in (0.66, 0.82):
        h.box('sea', (x - 0.75, y + 0.42, z), (x + 0.75, y + 0.47, z + 0.11), 0.018)
    for s in (-0.6, 0.6):
        h.pipe('iron', [(x + s, y, -0.1), (x + s, y + 0.02, 0.44), (x + s, y + 0.40, 0.44), (x + s, y + 0.50, 0.98)], 0.026, 8)


def scene(i, h, g):
    """置き場ごとの、うしろの町なみ。文章の来る側は、空けておく"""
    if i == 0:
        shop(h, g, -0.95, 3.2, 'coral', 'cream', 'sun', sign=(4, 'navy'), door=(2.85, 3.62), seed=3); pole(h, -1.6, 0.6, 4.75, -0.12); g.tree(h, -2.75, 1.4, 0, 1.25, 0.72); g.bush((-2.0, 0.3, 0.2), (0.6, 0.4, 0.42), 'deep')
    elif i == 1:
        shop(h, g, -3.3, 0.9, 'mint', 'white', 'coral', upper=0, sign=(5, 'coral'), seed=5); g.tree(h, 2.0, 1.2, 0, 1.0, 0.62); g.bush((1.35, 0.2, 0.25), (0.55, 0.4, 0.45), 'deep')
    elif i == 2:
        shop(h, g, -1.6, 3.3, 'sea', 'cream', 'mint', upper=1.6, sign=(5, 'sun'), wins=3, seed=8); g.tree(h, -2.5, 1.0, 0, 1.5, 0.66, 0.1)
    elif i == 3:
        fence(h, -2.9, 3.6, 0.5, 0.95); g.tree(h, 2.35, 1.0, 0, 1.9, 1.15, -0.15); g.tree(h, -1.9, 1.3, 0, 1.5, 0.82, 0.1, 'deep'); g.creep(-2.9, 0.2, 0.5, 0.0, 0.95, 4, 1.4); g.bush((0.3, 0.3, 0.15), (0.75, 0.4, 0.45)); pole(h, 0.55, 1.8, 4.9, 0.1)
    elif i == 4:
        shop(h, g, -1.7, 3.6, 'sun', 'white', None, base=3.4, upper=0, sign=(6, 'coral'), door=(0.6, 2.2), seed=11); g.tree(h, -2.7, 0.9, 0, 1.1, 0.62, 0, 'deep')
    elif i == 5:
        shop(h, g, -2.0, 1.6, 'cream', 'mint', 'sea', sign=(4, 'mint'), seed=14); g.tree(h, 2.65, 0.9, 0, 1.75, 0.98)
    elif i == 6:
        shop(h, g, -1.0, 3.2, 'white', 'sea', 'coral', upper=1.7, sign=(4, 'sea'), wins=2, door=(0.5, 1.3), seed=17); pole(h, -1.6, 0.7, 4.7, 0.12); g.bush((-2.4, 0.3, 0.2), (0.7, 0.4, 0.5), 'deep'); g.tree(h, -2.9, 1.5, 0, 1.0, 0.6)
    elif i == 7:
        # 駅の屋根：細い柱と、波を打った長い板
        for x in (-3.2, -0.2, 2.8):
            h.box('stone', (x - 0.09, 0.4, -0.2), (x + 0.09, 0.58, 3.1), 0.03); h.beam('stone', (x, 0.49, 2.4), (x + 0.75, 0.2, 3.1), 0.08, 0.08); h.beam('stone', (x, 0.49, 2.4), (x - 0.75, 0.2, 3.1), 0.08, 0.08)
        h.box('cream', (-3.75, -0.7, 3.1), (3.45, 1.9, 3.32), 0.08); h.box('coral', (-3.78, -0.75, 3.05), (3.48, -0.65, 3.37), 0.04); h.box('cream', (-3.6, 1.6, -0.2), (3.2, 1.9, 1.15), 0.06)
        g.lawn(-3.7, 3.4, -0.6, 1.0, 3.3, 70, 1.3, 5); g.drape(-3.7, -1.9, -0.77, 3.3, 1.2); g.drape(1.2, 3.4, -0.77, 3.3, 0.9); g.creep(-3.6, 3.2, 1.6, 0, 1.15, 6, 1.1); g.tree(h, 2.4, 2.6, 0, 1.9, 0.9)
        with h.at(T(0.2, -0.78, 3.62)):
            h.box('sea', (-1.35, -0.04, -0.27), (1.35, 0.06, 0.27), 0.06); h.box('white', (-1.27, -0.06, -0.20), (1.27, -0.03, 0.20), 0.04)
            with h.at(T(0, -0.06, 0)):
                glyphs(h, 'navy', 6, 0.30, 4, 0.022)
    elif i == 8:
        h.box('stone', (-0.6, 0.6, -0.3), (3.7, 1.0, 1.7), 0.07); h.box('white', (-0.68, 0.52, 1.66), (3.78, 1.08, 1.84), 0.05); g.creep(-0.6, 3.7, 0.6, 0, 1.75, 9, 1.1); g.lawn(-0.6, 3.6, 0.55, 1.0, 1.82, 80, 0.9, 5); g.drape(0.2, 2.3, 0.5, 1.82, 0.9)
        g.tree(h, 2.5, 2.2, 0.4, 2.0, 1.15, -0.2); g.tree(h, -1.75, 1.6, 0, 1.3, 0.72, 0.1, 'deep'); bench(h, -1.35, 0.1)


# 置き場ごとの光：空の色（下・中・上）と、日の色と強さ（hours.ts の時刻に合わせる）
NOON, LATE, GOLD, PINK = [(((0.80, 0.90, 0.92), (0.45, 0.74, 0.96), (0.12, 0.42, 0.92)), (1.0, 0.92, 0.76), 4.4), (((0.92, 0.88, 0.70), (0.52, 0.76, 0.88), (0.16, 0.45, 0.85)), (1.0, 0.84, 0.58), 4.4), (((1.0, 0.70, 0.36), (0.80, 0.72, 0.58), (0.28, 0.48, 0.72)), (1.0, 0.66, 0.34), 4.6), (((1.0, 0.58, 0.32), (0.86, 0.50, 0.44), (0.42, 0.36, 0.66)), (1.0, 0.50, 0.28), 3.9)]
LIGHT = [NOON, NOON, NOON, NOON, LATE, LATE, LATE, GOLD, PINK]

if __name__ == '__main__':
    out, *names = arguments(); small = 'small' in names
    for name in [n for n in names if n != 'small']:
        i = int(name[4:]); start(); h, g = skins(Heap(20 + i)), Plants(40 + i); scene(i, h, g); g.lawn(-3.7, 3.7, -0.55, 0.1, -0.02, 60, 1.1, 1); h.whole('town'); painted(); g.build()
        (low, mid, high), sun, power = LIGHT[i]; sky([(-1.0, (0.24, 0.32, 0.10)), (0.0, low), (0.25, mid), (1.0, high)], 1.0); lamp('SUN', power, sun, (-5.2, -6.2, 8.0), (0, 0, 0), math.radians(1.4))
        size = (760, 570) if small else (1330, 998)
        film(f'{out}/{name}.npz', size, (0, -FAR, EYE), (0, 0, EYE), 36 * FAR / WIDE, 24 if small else 96, None, (0, (-0.25 + HIGH / 2 - EYE) / WIDE), clear=True)
