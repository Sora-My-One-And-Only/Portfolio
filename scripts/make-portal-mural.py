"""
Portal 2 の世界の彩蛋：壁の裏の隠れ家に描かれた絵と、その絵の中を走る小さなうさぎ。
筆を 1 本ずつ動かして塗る：筆の毛ごとのかすれ・絵の具の減り・壁のざらつきに引っかかる塗り残し・垂れ・はね。
左の壁（1.3 m）・奥の壁（2.4 m）・右の壁（1.3 m）を、ひと続きの絵にする。下地の壁は、サイトの側で貼る（透けた絵で書き出す）。
絵は、ほかの彩蛋の手がかりにもなっている：左に、3 回おじぎをする番人、右上に、扉の開いた月、右に、少しずつ減っていくケーキ。

使い方: python scripts/make-portal-mural.py [確かめるための絵の置き場所]
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'src/assets/scenes/portal'
TAU = math.tau
INK, BONE, OCHRE, RUST, BLUE, ORANGE, PINK, SLATE = [np.array(tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)), float) / 255 for h in ('16161a', 'ddd2b8', 'bd7c2c', '7a2d19', '1a84d6', 'ea6f17', 'cb5870', '3a4854')]


class Wall:
    """塗る面。単位は m（左下が原点）。色は、透け具合を掛けた値で持つ"""

    def __init__(self, wide, high, across, up, seed=1):
        self.wide, self.high, self.across, self.up = wide, high, across, up
        self.sx, self.sy = wide / across, high / up
        self.colour, self.alpha = np.zeros((high, wide, 3)), np.zeros((high, wide))
        self.rng = np.random.default_rng(seed)
        # 壁のざらつき。どの筆も、同じ所で引っかかる
        self.grain = 0.55 * self.noise(high, wide, 5) + 0.45 * self.noise(high, wide, 2.2)

    def noise(self, rows, columns, step, stretch=1.0):
        """なめらかなむら（0〜1）。step は 1 つの大きさ（画素）、stretch は、横への伸び"""
        small = self.rng.random((max(2, int(rows / step) + 2), max(2, int(columns / step / stretch) + 2)))
        made = np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((columns, rows), Image.BICUBIC), float) / 255
        return made

    def lay(self, box, alpha, colour):
        """塗り重ねる。colour は、1 色か、画素ごとの色"""
        x0, y0, x1, y1 = box
        part = self.colour[y0:y1, x0:x1]
        self.colour[y0:y1, x0:x1] = part * (1 - alpha[..., None]) + colour * alpha[..., None]
        self.alpha[y0:y1, x0:x1] = self.alpha[y0:y1, x0:x1] * (1 - alpha) + alpha

    def stroke(self, points, wide, colour, load=1.05, dry=0.55, ends=(0.05, 0.12), opacity=0.96, streaks=1.0, shake=0.0):
        """筆を 1 度走らせる。points は m、wide は筆の幅（m）。load は絵の具の量、dry は、走るほど減る量"""
        at = curve(points)
        if shake:
            at = at + np.stack([np.interp(np.arange(len(at)), np.linspace(0, len(at), max(3, len(at) // 9)), self.rng.normal(0, shake, max(3, len(at) // 9))) for _ in range(2)], 1)
        at = np.stack([at[:, 0] * self.sx, self.high - at[:, 1] * self.sy], 1)
        w = wide * (self.sx + self.sy) / 2
        x0, y0 = np.floor(at.min(0) - w * 0.7 - 2).astype(int).clip(0)
        x1, y1 = min(self.wide, int(at[:, 0].max() + w * 0.7 + 3)), min(self.high, int(at[:, 1].max() + w * 0.7 + 3))
        if x1 <= x0 or y1 <= y0:
            return self
        gx, gy = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5)
        best, side, along, gone = np.full(gx.shape, 1e9), np.zeros(gx.shape), np.zeros(gx.shape), 0.0
        for a, b in zip(at, at[1:]):
            way = b - a
            size = max(1e-6, math.hypot(*way))
            ux, uy = way / size
            t = ((gx - a[0]) * ux + (gy - a[1]) * uy).clip(0, size)
            dx, dy = gx - a[0] - ux * t, gy - a[1] - uy * t
            far = np.hypot(dx, dy)
            near = far < best
            best[near], along[near] = far[near], (gone + t)[near]
            side[near] = (np.sign(ux * dy - uy * dx) * far)[near]
            gone += size
        s = along / max(gone, 1e-6)
        shape = np.minimum(1, (s + 0.02) / max(ends[0], 1e-3)) ** 0.6 * np.minimum(1, (1.02 - s) / max(ends[1], 1e-3)) ** 0.6
        rough = 1 + 0.10 * (np.interp(along, np.linspace(0, gone + 1, 40), self.rng.random(40)) - 0.5)
        u = side / np.maximum(0.5, w / 2 * shape * rough)
        # 毛 1 本ずつの、かすれの筋。長い向きに伸びている
        hairs = max(4, int(w * 0.55))
        comb = self.noise(256, 256, 256 / hairs, 14.0) * 0.6 + self.noise(256, 256, 256 / hairs / 2.2, 9.0) * 0.4
        lane = comb[(np.clip(u * 0.5 + 0.5, 0, 1) * 255).astype(int), (along / 3.2 % 256).astype(int) % 256]
        wet = load - dry * s ** 1.25 - 0.32 * np.abs(u).clip(0, 1) ** 4
        soft = np.clip((1 - np.abs(u)) * w / 2 / 1.6, 0, 1)
        alpha = np.clip((wet - streaks * (0.52 * lane + 0.34 * self.grain[y0:y1, x0:x1])) / 0.16, 0, 1) * soft * opacity
        # 太い筆は、毛ごとに、壁に着く所がずれる（丸い端のままだと、印刷した線に見える）
        if w > 16:
            alpha *= np.clip((along / w - 0.02 - 0.42 * lane ** 1.5) / 0.07, 0, 1)
        tone = (colour * (0.84 + 0.32 * comb[(np.clip(u * 0.5 + 0.5, 0, 1) * 255).astype(int), (along / 9 % 256).astype(int) % 256])[..., None]).clip(0, 1)
        self.lay((x0, y0, x1, y1), alpha, tone)
        return self

    def fill(self, points, colour, angle=20.0, load=0.98, opacity=0.95, ragged=0.30, smooth=True):
        """形の中を、一定の向きの筆で塗りつぶす。縁は、少しがたつく"""
        at = curve([*points, points[0]]) if smooth else np.array(points, float)
        spots = [(x * self.sx, self.high - y * self.sy) for x, y in at]
        xs, ys = zip(*spots)
        x0, y0, x1, y1 = max(0, int(min(xs)) - 6), max(0, int(min(ys)) - 6), min(self.wide, int(max(xs)) + 7), min(self.high, int(max(ys)) + 7)
        if x1 <= x0 or y1 <= y0:
            return self
        big = Image.new('L', ((x1 - x0) * 2, (y1 - y0) * 2))
        ImageDraw.Draw(big).polygon([((x - x0) * 2, (y - y0) * 2) for x, y in spots], fill=255)
        mask = np.asarray(big.filter(ImageFilter.GaussianBlur(4)).resize((x1 - x0, y1 - y0), Image.BOX), float) / 255
        a = math.radians(angle)
        gx, gy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
        u, v = gx * math.cos(a) + gy * math.sin(a), -gx * math.sin(a) + gy * math.cos(a)
        comb = self.noise(256, 256, 4.0, 12.0) * 0.5 + self.noise(256, 256, 13.0, 5.0) * 0.5
        lane = comb[(v * 0.9).astype(int) % 256, (u * 0.35).astype(int) % 256]
        edge = np.clip((mask + ragged * (lane - 0.5) - 0.5) / 0.16 + 0.5, 0, 1)
        alpha = edge * np.clip((load - 0.42 * lane - 0.34 * self.grain[y0:y1, x0:x1]) / 0.16, 0, 1) * opacity
        self.lay((x0, y0, x1, y1), alpha, (colour * (0.82 + 0.36 * lane)[..., None]).clip(0, 1))
        return self

    def drip(self, x, y, long, wide, colour):
        rng = self.rng
        line = [(x + rng.normal(0, 0.0015) * k, y - long * k / 6) for k in range(7)]
        self.stroke(line, wide, colour, 1.2, 0.35, (0.02, 0.02), 0.92, 0.5)
        return self.dot(line[-1][0], line[-1][1], wide * 0.75, colour)

    def dot(self, x, y, r, colour, opacity=0.95):
        n = 14
        lumps = self.rng.uniform(0.8, 1.2, n)
        return self.fill([(x + math.cos(i / n * TAU) * r * lumps[i], y + math.sin(i / n * TAU) * r * lumps[i]) for i in range(n)], colour, self.rng.uniform(0, 180), 1.15, opacity, 0.12)

    def splash(self, x, y, reach, count, colour, size=0.008):
        for _ in range(count):
            a, far = self.rng.uniform(0, TAU), abs(self.rng.normal(0, reach))
            self.dot(x + math.cos(a) * far, y + math.sin(a) * far, size * self.rng.uniform(0.25, 1.3) * (1 - 0.5 * min(1, far / reach / 2)), colour)
        return self

    def oval(self, x, y, rx, ry, wide, colour, turns=2, a0=-0.3, load=1.1, dry=0.5):
        """ひと筆で、何周も回した輪"""
        for k in range(turns):
            shift, grow = self.rng.normal(0, 0.006, 2), 1 + self.rng.normal(0, 0.03)
            start = a0 + self.rng.uniform(-0.6, 0.6)
            self.stroke([(x + shift[0] + math.cos(start + i / 22 * TAU * 1.07) * rx * grow, y + shift[1] + math.sin(start + i / 22 * TAU * 1.07) * ry * grow) for i in range(23)], wide, colour, load, dry, (0.03, 0.10))
        return self

    def save(self, file, quality=84):
        rgb = np.where(self.alpha[..., None] > 1e-4, self.colour / np.maximum(self.alpha[..., None], 1e-4), 0.4)
        whole = np.concatenate([rgb.clip(0, 1), self.alpha[..., None].clip(0, 1)], 2)
        Image.fromarray((whole * 255 + 0.5).astype(np.uint8), 'RGBA').save(file, quality=quality, alpha_quality=88, method=6)
        return whole


def curve(points, step=0.012):
    """点の間を、なめらかにつなぐ"""
    p = np.array(points, float)
    if len(p) < 3:
        n = max(2, int(np.hypot(*(p[-1] - p[0])) / step))
        return p[0] + (p[-1] - p[0]) * np.linspace(0, 1, n)[:, None]
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
        t = np.linspace(0, 1, max(2, int(np.hypot(*(c - b)) / step)), endpoint=False)[:, None]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack([*out, p[-1:]])


def cross(w, x, y, r, wide, colour):
    for s in (1, -1):
        w.stroke([(x - r, y - s * r), (x + r, y + s * r)], wide, colour, 1.25, 0.25, (0.02, 0.05))


def saint(w, x, y):
    """真ん中の大きなうさぎ：後光を背に、兔の印の箱を抱いている"""
    rng = w.rng
    for k in range(30):
        a = k / 30 * TAU + rng.normal(0, 0.03)
        r0, r1 = 0.34 + rng.uniform(-0.02, 0.02), rng.uniform(0.44, 0.62)
        w.stroke([(x + math.cos(a) * r0, y + math.sin(a) * r0), (x + math.cos(a) * r1, y + math.sin(a) * r1)], rng.uniform(0.018, 0.036), (OCHRE, ORANGE, BONE)[k % 3 if k % 7 else 2], 1.0, 0.65, (0.03, 0.4))
    w.oval(x, y, 0.32, 0.32, 0.034, BONE, 2).oval(x, y, 0.30, 0.30, 0.014, OCHRE, 2)
    # 体と、耳と、頭
    w.fill([(x - 0.24, y - 0.62), (x - 0.27, y - 0.40), (x - 0.17, y - 0.17), (x, y - 0.12), (x + 0.17, y - 0.17), (x + 0.27, y - 0.40), (x + 0.24, y - 0.62)], INK, 80, 1.15)
    for ear in ([(x - 0.13, y + 0.10), (x - 0.17, y + 0.30), (x - 0.155, y + 0.50), (x - 0.10, y + 0.55), (x - 0.055, y + 0.46), (x - 0.045, y + 0.28), (x - 0.03, y + 0.14)], [(x + 0.03, y + 0.14), (x + 0.06, y + 0.30), (x + 0.14, y + 0.43), (x + 0.27, y + 0.42), (x + 0.36, y + 0.31), (x + 0.345, y + 0.25), (x + 0.25, y + 0.31), (x + 0.17, y + 0.27), (x + 0.13, y + 0.10)]):
        w.fill(ear, INK, 75, 1.18)
    w.fill([(x + math.cos(i / 16 * TAU) * 0.215, y + math.sin(i / 16 * TAU) * 0.175) for i in range(16)], INK, 15, 1.25)
    w.stroke([(x - 0.115, y + 0.20), (x - 0.125, y + 0.35), (x - 0.105, y + 0.48)], 0.026, PINK, 1.0, 0.5)
    w.stroke([(x + 0.10, y + 0.22), (x + 0.17, y + 0.35), (x + 0.27, y + 0.365)], 0.024, PINK, 1.0, 0.5)
    # 白い縁取りは、塗った形から少しずれている
    w.stroke([(x - 0.20, y - 0.09), (x - 0.225, y + 0.02), (x - 0.17, y + 0.13), (x - 0.18, y + 0.30), (x - 0.165, y + 0.50), (x - 0.10, y + 0.565), (x - 0.045, y + 0.47)], 0.013, BONE, 1.15, 0.6)
    w.stroke([(x + 0.20, y - 0.10), (x + 0.228, y + 0.01), (x + 0.165, y + 0.13), (x + 0.20, y + 0.28), (x + 0.27, y + 0.29), (x + 0.36, y + 0.235)], 0.012, BONE, 1.15, 0.6)
    w.stroke([(x - 0.26, y - 0.42), (x - 0.20, y - 0.21), (x - 0.10, y - 0.15)], 0.015, BONE, 1.1, 0.7).stroke([(x + 0.26, y - 0.42), (x + 0.20, y - 0.21), (x + 0.10, y - 0.15)], 0.015, BONE, 1.1, 0.7)
    for s, hue in ((-1, BLUE), (1, ORANGE)):
        w.oval(x + s * 0.092, y + 0.012, 0.056, 0.056, 0.018, hue, 2).drip(x + s * 0.105, y - 0.035, 0.15 + 0.05 * s, 0.009, hue)
        cross(w, x + s * 0.092, y + 0.012, 0.028, 0.014, BONE)
    w.stroke([(x - 0.03, y - 0.075), (x, y - 0.062), (x + 0.03, y - 0.075)], 0.012, PINK, 1.2, 0.3)
    # 抱いている箱
    bx, by, h = x, y - 0.40, 0.145
    w.fill([(bx - h, by - h), (bx + h, by - h), (bx + h, by + h), (bx - h, by + h)], BONE, 5, 1.12, smooth=False)
    for a, b in (((-h, -h), (-h, h)), ((-h, h), (h, h)), ((h, h), (h, -h)), ((h, -h), (-h, -h))):
        w.stroke([(bx + a[0] * 1.06, by + a[1] * 1.06), (bx + b[0] * 1.04, by + b[1] * 1.04)], 0.019, SLATE, 1.15, 0.45, shake=0.002)
    w.oval(bx, by, 0.092, 0.092, 0.024, PINK, 2)
    w.fill([(bx + math.cos(i / 12 * TAU) * 0.040, by - 0.014 + math.sin(i / 12 * TAU) * 0.031) for i in range(12)], INK, 20, 1.3)
    w.stroke([(bx - 0.020, by), (bx - 0.026, by + 0.052)], 0.017, INK, 1.3, 0.2).stroke([(bx + 0.018, by), (bx + 0.036, by + 0.044)], 0.017, INK, 1.3, 0.2)
    for s in (-1, 1):
        w.stroke([(x + s * 0.24, y - 0.24), (x + s * 0.235, y - 0.40), (x + s * 0.14, y - 0.47), (x + s * 0.075, y - 0.485)], 0.062, INK, 1.25, 0.3)
        w.stroke([(x + s * 0.27, y - 0.26), (x + s * 0.262, y - 0.41), (x + s * 0.15, y - 0.505)], 0.011, BONE, 1.1, 0.6)
        w.stroke([(x, y - 0.205), (x + s * 0.07, y - 0.175), (x + s * 0.072, y - 0.235), (x, y - 0.205)], 0.024, ORANGE, 1.2, 0.3)


def moon(w, x, y, r):
    """扉の開いた月。だれかが、杵をふるっている"""
    w.fill([(x + math.cos(i / 20 * TAU) * r, y + math.sin(i / 20 * TAU) * r) for i in range(20)], BONE, 35, 1.12)
    for dx, dy, k in ((-0.45, 0.35, 0.20), (0.40, 0.45, 0.14), (-0.55, -0.30, 0.13), (0.10, 0.62, 0.10), (0.62, 0.0, 0.10)):
        w.oval(x + dx * r, y + dy * r, k * r, k * r * 0.8, 0.010, SLATE, 1, load=0.95)
    w.oval(x, y, r * 1.03, r * 1.03, 0.014, INK, 2, load=1.0, dry=0.6)
    w.fill([(x + 0.10 * r + math.cos(i / 14 * TAU) * r * 0.20, y - 0.30 * r + math.sin(i / 14 * TAU) * r * 0.33) for i in range(14)], INK, 80, 1.25).oval(x + 0.10 * r, y - 0.30 * r, r * 0.21, r * 0.34, 0.017, ORANGE, 2)
    # 月の上の、小さなうさぎと臼
    hx, hy = x - 0.12 * r, y + r * 1.02
    w.stroke([(hx, hy), (hx + 0.004, hy + 0.055)], 0.042, INK, 1.3, 0.1, (0.1, 0.1)).dot(hx + 0.004, hy + 0.085, 0.026, INK)
    for dx in (-0.012, 0.016):
        w.stroke([(hx + 0.004 + dx * 0.6, hy + 0.10), (hx + 0.004 + dx * 1.5, hy + 0.150)], 0.013, INK, 1.3, 0.1, (0.1, 0.2))
    w.stroke([(hx + 0.012, hy + 0.05), (hx + 0.075, hy + 0.105)], 0.009, INK, 1.3, 0.1).stroke([(hx + 0.058, hy + 0.125), (hx + 0.096, hy + 0.088)], 0.021, INK, 1.3, 0.1)
    w.stroke([(hx + 0.082, hy - 0.004), (hx + 0.128, hy - 0.014)], 0.034, INK, 1.3, 0.1, (0.05, 0.05))


def guard(w, x, y, size, lean=0.0, away=0.0):
    """番人：白い卵の体に、垂れた耳と 3 本の脚。lean は傾き（度）"""
    a = math.radians(lean)
    at = lambda px, py: (x + (px * math.cos(a) + py * math.sin(a)) * size, y + (-px * math.sin(a) + py * math.cos(a)) * size)
    for px in (-0.20, 0.20, 0.02):
        w.stroke([at(px * 0.35, 0.38), at(px, 0.33), at(px * 1.15, 0.0)], 0.030 * size, INK, 1.25, 0.2)
    w.fill([at(math.cos(i / 18 * TAU) * 0.20, 0.68 + math.sin(i / 18 * TAU) * 0.335) for i in range(18)], BONE, 70, 1.15)
    w.stroke([at(math.cos(i / 20 * TAU + 1.2) * 0.205, 0.68 + math.sin(i / 20 * TAU + 1.2) * 0.34) for i in range(22)], 0.024 * size, INK, 1.2, 0.5)
    w.fill([at(math.cos(i / 14 * TAU) * 0.125, 0.76 + math.sin(i / 14 * TAU) * 0.125) for i in range(14)], INK, 20, 1.3)
    for s, hue in ((-1, BLUE), (1, ORANGE)):
        cross(w, *at(s * 0.055, 0.775), 0.026 * size, 0.018 * size, hue)
        w.stroke([at(s * 0.13, 0.95), at(s * 0.26, 0.93), at(s * 0.30, 0.74), at(s * 0.26, 0.58)], 0.065 * size, BONE, 1.2, 0.3).stroke([at(s * 0.15, 0.985), at(s * 0.29, 0.95), at(s * 0.335, 0.74), at(s * 0.28, 0.55)], 0.018 * size, INK, 1.15, 0.5)
        w.stroke([at(0, 0.545), at(s * 0.085, 0.58), at(s * 0.085, 0.51), at(0, 0.545)], 0.030 * size, ORANGE, 1.2, 0.3)


def sweet(w, x, y, size, left):
    """ケーキ。left は、残っている分（0〜1）"""
    hw, hh = 0.19 * size, 0.085 * size
    x1 = x - hw + 2 * hw * left
    w.fill([(x - hw, y - hh), (x1, y - hh), (x1, y + hh), (x - hw, y + hh)], RUST, 5, 1.2, smooth=False)
    for dy in (-0.028, 0.028):
        w.stroke([(x - hw, y + dy * size), (x1, y + dy * size)], 0.016 * size, BONE, 1.1, 0.3, (0.02, 0.03))
    w.stroke([(x - hw * 1.03, y + hh), (x1, y + hh)], 0.034 * size, INK, 1.25, 0.2, (0.02, 0.02))
    for k in range(5):
        cx = x - hw * 0.85 + k * hw * 0.425
        if cx < x1 - 0.01:
            w.dot(cx, y + hh + 0.030 * size, 0.019 * size, PINK)
    w.stroke([(x - hw * 1.35, y - hh - 0.014 * size), (x + hw * 1.35, y - hh - 0.014 * size)], 0.018 * size, SLATE, 1.1, 0.4)


def tally(w, x, y, groups, colour):
    for k in range(groups):
        gx, gy = x + (k % 5) * 0.115, y - (k // 5) * 0.105
        for i in range(4):
            j = w.rng.normal(0, 0.003, 4)
            w.stroke([(gx + i * 0.018 + j[0], gy + j[1]), (gx + i * 0.018 + j[2], gy + 0.072 + j[3])], 0.008, colour, 1.1, 0.4, (0.03, 0.2))
        w.stroke([(gx - 0.014, gy + 0.012), (gx + 0.070, gy + 0.062)], 0.008, colour, 1.1, 0.4, (0.03, 0.2))


# 走るうさぎの骨組み（m。鼻先が左、足もとが 0）：背の線・頭・耳・前足と後ろ足（手前・奥）。蹴り出す → 伸びる → 着く → 縮む
HOPS = [
    dict(up=0.00, back=[(0.150, 0.120), (0.070, 0.190), (-0.050, 0.165), (-0.120, 0.150)], head=(-0.190, 0.185), ears=[(-0.150, 0.235), (-0.060, 0.300), (0.030, 0.320)], fore=[(-0.110, 0.130), (-0.175, 0.090), (-0.205, 0.045)], hind=[(0.130, 0.110), (0.080, 0.050), (0.165, 0.004)]),
    dict(up=0.05, back=[(0.170, 0.130), (0.070, 0.165), (-0.060, 0.170), (-0.135, 0.165)], head=(-0.215, 0.195), ears=[(-0.170, 0.235), (-0.070, 0.270), (0.030, 0.270)], fore=[(-0.130, 0.145), (-0.215, 0.125), (-0.275, 0.095)], hind=[(0.160, 0.120), (0.215, 0.080), (0.285, 0.055)]),
    dict(up=0.04, back=[(0.150, 0.150), (0.060, 0.185), (-0.060, 0.165), (-0.130, 0.150)], head=(-0.205, 0.165), ears=[(-0.165, 0.215), (-0.080, 0.275), (0.010, 0.300)], fore=[(-0.125, 0.125), (-0.185, 0.070), (-0.215, 0.010)], hind=[(0.145, 0.135), (0.190, 0.090), (0.225, 0.035)]),
    dict(up=0.00, back=[(0.100, 0.150), (0.030, 0.215), (-0.060, 0.185), (-0.110, 0.150)], head=(-0.180, 0.170), ears=[(-0.145, 0.225), (-0.085, 0.300), (-0.010, 0.340)], fore=[(-0.100, 0.120), (-0.100, 0.060), (-0.090, 0.004)], hind=[(0.095, 0.130), (0.020, 0.075), (-0.040, 0.012)]),
]


def runner(w, x, y, pose, seed):
    """絵の中を走る、小さなうさぎ。コマごとに、筆の跡が少しずつ違う"""
    rng = np.random.default_rng(seed)
    at = lambda p, dx=0.0, dy=0.0: (x + p[0] + dx + rng.normal(0, 0.0025), y + p[1] + pose['up'] + dy + rng.normal(0, 0.0025))
    for dx, tone in ((0.026, SLATE), (0.0, INK)):
        w.stroke([at(p, dx, 0.004) for p in pose['hind']], 0.030, tone, 1.25, 0.2, (0.02, 0.15))
        w.stroke([at(p, dx * 0.8, 0.004) for p in pose['fore']], 0.024, tone, 1.25, 0.2, (0.02, 0.15))
    w.stroke([at(p) for p in pose['back']], 0.125, INK, 1.35, 0.15, (0.22, 0.16))
    hx, hy = at(pose['head'])
    w.fill([(hx + math.cos(i / 14 * TAU) * 0.066, hy + math.sin(i / 14 * TAU) * 0.054) for i in range(14)], INK, 10, 1.35)
    for k in (0, 1):
        w.stroke([at(p, 0.012 * k, -0.034 * k * (0.4 + i * 0.5)) for i, p in enumerate(pose['ears'])], 0.031, INK, 1.3, 0.2, (0.05, 0.25))
    w.dot(*at(pose['back'][0], 0.050, 0.030), 0.026, BONE)
    cross(w, hx - 0.018, hy + 0.008, 0.015, 0.0095, ORANGE)
    w.stroke([(hx + 0.052, hy - 0.052), (hx + 0.030, hy - 0.080), (hx + 0.078, hy - 0.078), (hx + 0.052, hy - 0.052)], 0.016, ORANGE, 1.2, 0.2)


def mural():
    w = Wall(2048, 1024, 5.0, 2.4, 7)
    rng = w.rng
    # 下塗り：暗い色を、大きな刷毛で、壁の角をまたいで重ねる
    for k in range(20):
        x, y = rng.uniform(1.35, 3.65), rng.uniform(1.25, 2.30)
        w.stroke([(x - rng.uniform(0.3, 0.8), y + rng.normal(0, 0.05)), (x, y), (x + rng.uniform(0.3, 0.8), y + rng.normal(0, 0.06))], rng.uniform(0.13, 0.24), (SLATE, SLATE, INK, RUST, SLATE)[k % 5] * rng.uniform(0.75, 1.1), 0.92, 0.55, (0.04, 0.1), 0.88)
    for k in range(9):
        x, y = rng.choice([rng.uniform(0.15, 1.0), rng.uniform(4.0, 4.85)]), rng.uniform(0.9, 2.1)
        w.stroke([(x - 0.3, y), (x + 0.3, y + rng.normal(0, 0.08))], rng.uniform(0.12, 0.2), (OCHRE, SLATE, RUST)[k % 3] * 0.8, 0.80, 0.6, (0.04, 0.1), 0.72)
    # うさぎの走る道：明るい帯と、地面の線
    for y in (0.82, 0.93, 1.04, 1.14):
        w.stroke([(1.40 + rng.uniform(-0.08, 0.05), y), (2.5, y + rng.normal(0, 0.02)), (3.62 + rng.uniform(-0.05, 0.08), y + rng.normal(0, 0.02))], 0.145, BONE * rng.uniform(0.9, 1.02), 1.10, 0.42, (0.02, 0.05), 0.93)
    w.stroke([(1.30, 0.735), (1.8, 0.752), (2.5, 0.728), (3.1, 0.750), (3.70, 0.735)], 0.026, INK, 1.15, 0.45, shake=0.003)
    for k in range(26):
        x = rng.uniform(1.35, 3.65)
        w.stroke([(x, 0.735), (x + rng.normal(0, 0.02), 0.735 - rng.uniform(0.03, 0.10))], 0.008, INK, 1.0, 0.6)
    saint(w, 2.50, 1.72)
    for x, hue in ((1.68, BLUE), (3.32, ORANGE)):
        w.fill([(x + math.cos(i / 18 * TAU) * 0.105, 1.00 + math.sin(i / 18 * TAU) * 0.255) for i in range(18)], INK, 82, 1.25)
        w.oval(x, 1.00, 0.125, 0.285, 0.034, hue, 3).oval(x, 1.00, 0.108, 0.262, 0.010, BONE, 1, dry=0.8)
        for _ in range(3):
            w.drip(x + rng.uniform(-0.09, 0.09), 0.76, rng.uniform(0.08, 0.24), 0.009, hue)
        w.splash(x, 1.0, 0.16, 14, hue, 0.007)
    moon(w, 3.40, 1.92, 0.175)
    # 左下から月へ、ひと筋の点線
    for k in range(9):
        t = k / 9
        px, py = 2.98 + 0.27 * t, 1.36 + 0.40 * t ** 0.8
        w.stroke([(px, py), (px + 0.015, py + 0.022)], 0.012, BLUE, 1.2, 0.1)
    # 左の壁：番人が、よけて、よけて、転ぶ
    for (x, y, lean) in ((0.36, 1.46, 0), (0.66, 1.42, 12), (0.99, 1.40, 74)):
        guard(w, x, y, 0.40, lean)
    for x in (0.46, 0.76):
        w.stroke([(x, 1.35), (x + 0.06, 1.33), (x + 0.12, 1.35)], 0.010, ORANGE, 1.1, 0.3).stroke([(x + 0.095, 1.375), (x + 0.12, 1.35), (x + 0.092, 1.325)], 0.010, ORANGE, 1.1, 0.3)
    w.stroke([(0.18, 1.36), (0.6, 1.375), (1.22, 1.355)], 0.015, INK, 1.1, 0.5)
    w.oval(0.38, 2.02, 0.135, 0.075, 0.014, BONE, 2).stroke([(0.36, 1.95), (0.345, 1.90), (0.40, 1.948)], 0.012, BONE, 1.1, 0.3)
    for k in range(3):
        w.dot(0.325 + 0.055 * k, 2.02, 0.013, BONE)
    tally(w, 0.24, 1.10, 9, BONE)
    # 右の壁：減っていくケーキと、数えた印
    for k, (x, y, left) in enumerate(((4.10, 1.92, 1.0), (4.10, 1.60, 0.74), (4.10, 1.28, 0.36))):
        sweet(w, x, y, 1.0, left)
        if k:
            w.stroke([(4.44, y + 0.27), (4.485, y + 0.16), (4.44, y + 0.05)], 0.011, ORANGE, 1.1, 0.3).stroke([(4.475, y + 0.075), (4.44, y + 0.05), (4.462, y + 0.098)], 0.011, ORANGE, 1.1, 0.3)
    tally(w, 4.06, 1.00, 7, BONE)
    # はねと、手についた絵の具
    for x, y, hue in ((2.0, 1.3, OCHRE), (3.0, 1.45, BONE), (2.5, 2.2, OCHRE), (0.7, 1.7, BONE), (4.3, 1.5, RUST), (1.35, 1.9, ORANGE), (3.75, 1.2, BLUE)):
        w.splash(x, y, 0.20, 12, hue, 0.007)
    for _ in range(14):
        w.drip(rng.uniform(1.5, 3.5), rng.uniform(1.22, 1.30), rng.uniform(0.08, 0.30), 0.008, (INK, SLATE, OCHRE)[_ % 3])
    return w


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    wall = mural().save(OUT / 'mural.webp')
    # 8 コマ：4 つの姿勢を、筆の跡を変えて 2 度ずつ
    wide, high, cell = 0.70, 0.45, 224
    frames = []
    for k in range(8):
        w = Wall(cell, int(cell * high / wide), wide, high, 40 + k)
        runner(w, wide / 2, 0.030, HOPS[k % 4], 60 + k)
        frames.append(w)
    strip = Wall(cell * 8, frames[0].high, 1, 1)
    strip.colour, strip.alpha = np.concatenate([one.colour for one in frames], 1), np.concatenate([one.alpha for one in frames], 1)
    run = strip.save(OUT / 'runner.webp', 88)
    for name in ('mural', 'runner'):
        print(name, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')
    if len(sys.argv) > 1:
        base = np.array((0.50, 0.49, 0.46))
        for name, one in (('mural', wall), ('runner', run)):
            ground = base * (0.9 + 0.2 * np.random.default_rng(1).random(one.shape[:2]))[..., None]
            Image.fromarray(((one[..., :3] * one[..., 3:] + ground * (1 - one[..., 3:])) * 255).clip(0, 255).astype(np.uint8)).save(Path(sys.argv[1]) / f'{name}.png')


if __name__ == '__main__':
    main()
