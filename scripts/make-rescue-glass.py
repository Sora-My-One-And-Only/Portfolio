"""
バイオハザード RE:4 の世界の、教会の色ガラスを描く。どれも、自分で考えた図柄：窓ごとに、プロフィールの項目を 1 つずつ描いた。
  intro   … 本と鉛筆を持った、うさぎの聖人
  qa      … トランプの絵札のように、上と下で向き合う 1 羽（自分で尋ねて、自分で答える）
  playlog … ゲームのコントローラーを捧げ、時計の文字盤を光背にした、うさぎ
  skills  … 仕事の道具（ペン・歯車・剣・立方体・サイコロ・台本）
  pane    … ほかの窓に入れる、色の薄い、ひし形のガラス
色のガラスを鉛の線でつなぐ、ほんもののステンドグラスの作り方をなぞる：形ごとに色を置く → 境目に鉛の線を引く →
線で囲まれた 1 枚ごとに、色の濃さを少しずつ変える → 鉛のそばの汚れ・ガラスのむら・筆で描いた線を重ねる。

使い方: python -X utf8 scripts/make-rescue-glass.py [名前 …]（numpy と Pillow だけ。絵の大きさは scripts/scenes/make_church.py の窓と同じ比）
"""
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'src/assets/scenes/rescue'
PPM, SS = 230, 2  # 1 m あたりの画素と、描くときの倍率
TAU = math.tau

RUBY, FLAME, WINE = (186, 16, 26), (222, 62, 30), (104, 10, 30)
BLUE, DEEP, SKY, ICE = (22, 60, 186), (12, 28, 112), (86, 148, 224), (170, 204, 226)
GREEN, MOSS = (24, 128, 66), (84, 126, 40)
GOLD, AMBER, HONEY = (240, 178, 44), (212, 120, 20), (248, 214, 120)
WHITE, PALE, ASH = (238, 232, 206), (204, 210, 192), (120, 126, 134)
VIOLET, NIGHT = (108, 46, 140), (22, 20, 44)

# 工作室のマーク（src/lib/mark-shape.ts と同じ形）
EAR = 'M52 43 C48 29 34 27 28 37 C22 47 22 70 26 88 C28 95 35.5 96 37 89 C38 78 38.5 64 45 54 C48 50 50 46.5 52 43 Z'


def smooth(points, closed=True, n=10):
    """点をなめらかにつなぐ（Catmull–Rom）"""
    p = [np.array(q, float) for q in points]
    m, out = len(p), []
    for i in range(m if closed else m - 1):
        a, b, c, d = (p[(i + k) % m] if closed else p[min(max(i + k, 0), m - 1)] for k in (-1, 0, 1, 2))
        for t in np.arange(n) / n:
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out if closed else out + [p[-1]]


def path(text, n=8):
    """M と C と Z だけの SVG の path を、点の列にする"""
    nums = [float(x) for x in re.findall(r'-?[\d.]+', text)]
    at = np.array(nums[:2])
    out = [at]
    for i in range(2, len(nums) - 5, 6):
        b, c, d = (np.array(nums[i + k:i + k + 2]) for k in (0, 2, 4))
        for t in np.arange(1, n + 1) / n:
            out.append((1 - t) ** 3 * at + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d)
        at = d
    return out[:-1]


def ring(x, y, r, n=48, start=0.0, end=TAU, ry=None):
    whole = abs(end - start - TAU) < 1e-6
    return [(x + math.cos(a) * r, y + math.sin(a) * (ry or r)) for a in np.linspace(start, end, n + 1)[:-1 if whole else None]]


def box(l, r, d, u):
    return [(l, d), (r, d), (r, u), (l, u)]


class Glass:
    def __init__(self, wide, high, seed):
        self.wide, self.high, self.rng = wide, high, np.random.default_rng(seed)
        self.size = (round(wide * PPM) * SS, round(high * PPM) * SS)
        self.hue, self.lead, self.ink = Image.new('RGB', self.size, DEEP), Image.new('L', self.size, 0), Image.new('L', self.size, 0)
        self.turn = lambda p: p

    def px(self, p):
        x, y = self.turn(p)
        return ((x + self.wide / 2) * PPM * SS, (self.high - y) * PPM * SS)

    def line(self, layer, points, wide, closed=False, tone=255):
        at = [self.px(p) for p in points]
        if closed:
            at += at[:2]
        w = max(1, round(wide * PPM * SS))
        draw = ImageDraw.Draw(layer)
        draw.line(at, fill=tone, width=w, joint='curve')
        for x, y in (at[0], at[-1]):
            draw.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=tone)

    def piece(self, points, colour, lead=0.022, cuts=(), ink=()):
        """1 つの形。前に描いたものは、下に隠れる。cuts は鉛の線で切り分ける所、ink は筆の線（どちらも、点の列か、（点の列, 太さ））"""
        at = [self.px(p) for p in points]
        xs, ys = zip(*at)
        pad = 8
        x0, y0 = max(0, int(min(xs)) - pad), max(0, int(min(ys)) - pad)
        x1, y1 = min(self.size[0], int(max(xs)) + pad), min(self.size[1], int(max(ys)) + pad)
        if x1 <= x0 or y1 <= y0:
            return
        mask = Image.new('L', (x1 - x0, y1 - y0), 0)
        ImageDraw.Draw(mask).polygon([(x - x0, y - y0) for x, y in at], fill=255)
        self.hue.paste(colour, (x0, y0), mask)
        for layer, lines, wide in ((self.lead, cuts, 0.016), (self.ink, ink, 0.010)):
            layer.paste(0, (x0, y0), mask)
            if lines:
                over = Image.new('L', self.size, 0)
                for one in lines:
                    points_, w = one if len(one) == 2 and np.isscalar(one[1]) else (one, wide)
                    self.line(over, points_, w)
                part = over.crop((x0, y0, x1, y1))
                layer.paste(255, (x0, y0), Image.composite(part, Image.new('L', part.size, 0), mask))
        if lead:
            self.line(self.lead, points, lead, True)

    def text(self, words, x, y, size, colour, font='georgiab.ttf', lead=0.010, turned=False):
        """文字の形のガラス。鉛の線で縁取る"""
        face = ImageFont.truetype(f'C:/Windows/Fonts/{font}', round(size * PPM * SS))
        l, t, r, b = face.getbbox(words)
        pad = 12
        mask = Image.new('L', (r - l + pad * 2, b - t + pad * 2), 0)
        ImageDraw.Draw(mask).text((pad - l, pad - t), words, font=face, fill=255)
        if turned:
            mask = mask.rotate(180)
        cx, cy = self.px((x, y))
        seat = (round(cx - mask.width / 2), round(cy - mask.height / 2))
        k = max(3, round(lead * PPM * SS) * 2 + 1)
        self.lead.paste(255, seat, mask.filter(ImageFilter.MaxFilter(k)))
        for layer, tone in ((self.hue, colour), (self.lead, 0), (self.ink, 0)):
            layer.paste(tone, seat, mask)

    # ---- 地の模様 ----

    def diaper(self, l, r, d, u, one, two, pitch=0.21, dot=None, lead=0.012):
        """ひし形をしきつめた地"""
        x0, y0 = self.px((l, u))
        x1, y1 = self.px((r, d))
        x0, y0, x1, y1 = (int(max(0, v)) for v in (min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)))
        yy, xx = np.mgrid[y0:min(y1, self.size[1]), x0:min(x1, self.size[0])].astype(np.float32) / (PPM * SS)
        a, b = (xx + yy * 0.72) / pitch, (xx - yy * 0.72) / pitch
        i, j = np.floor(a).astype(int), np.floor(b).astype(int)
        fa, fb = np.abs(a - np.round(a)) * pitch, np.abs(b - np.round(b)) * pitch
        img = np.where(((i + j) % 2 == 0)[..., None], np.array(one), np.array(two)).astype(np.uint8)
        near = np.maximum(fa, fb) < pitch * 0.17
        if dot is not None:
            img[near] = dot
        self.hue.paste(Image.fromarray(img), (x0, y0))
        line = np.minimum(fa, fb) < lead / 2
        if dot is not None:
            line = (line & ~near) | (np.abs(np.maximum(fa, fb) - pitch * 0.17) < lead / 2)
        self.lead.paste(Image.fromarray((line * 255).astype(np.uint8)), (x0, y0))
        self.ink.paste(0, (x0, y0, x0 + img.shape[1], y0 + img.shape[0]))

    def border(self, x, d, u, wide, colours, tall=0.20):
        """細い縁飾り：色を順に替えた、小さな板の列"""
        n = round((u - d) / tall)
        for i in range(n):
            a, b = d + (u - d) * i / n, d + (u - d) * (i + 1) / n
            self.piece(box(x - wide / 2, x + wide / 2, a, b), colours[i % len(colours)], 0.012)

    def rays(self, x, y, r0, r1, n, colours, lead=0.014, start=0.0):
        for i in range(n):
            a, b = start + TAU * i / n, start + TAU * (i + 1) / n
            self.piece(ring(x, y, r1, 4, a, b) + ring(x, y, r0, 4, a, b)[::-1], colours[i % len(colours)], lead)

    # ---- うさぎ ----

    def rabbit(self, x, y, s, fur=WHITE, inner=PALE, eye=RUBY, bow=RUBY, knot=GOLD):
        """マークのうさぎの顔。s は、マークの 1 目盛りの長さ（m）、（x, y）は頭の真ん中"""
        at = lambda p: (x + (p[0] - 60) * s, y - (p[1] - 62) * s)
        for flip in (False, True):
            m = (lambda p: (120 - p[0], p[1])) if flip else (lambda p: p)
            ear = [at(m(p)) for p in path(EAR)]
            fold = [at(m(p)) for p in ((44, 36), (34, 44), (30.5, 58), (30, 74), (32, 90))]
            cut = [[at(m(p)) for p in ((20, 62), (30, 64), (42, 61))]]
            self.piece(ear, fur, 0.024, cut, [(smooth(fold, False), 0.020)])
        self.piece([at(p) for p in ring(60, 62, 22, 56, ry=20)], fur, 0.026, ink=[[at(p) for p in ring(60, 60.5, 19.5, 30, 0.35, 2.8, ry=18.5)]])
        for ex in (50.5, 69.5):
            self.piece([at(p) for p in ring(ex, 60, 6.4, 30)], eye, 0.020, ink=[([at((ex - 3.2, 56.8)), at((ex + 3.2, 63.2))], 0.026), ([at((ex + 3.2, 56.8)), at((ex - 3.2, 63.2))], 0.026)])
        for side in (-1, 1):
            self.piece([at(p) for p in ((60, 88), (60 + side * 15, 80), (60 + side * 16, 88), (60 + side * 14, 96))], bow, 0.020, ink=[[at((60 + side * 3, 88)), at((60 + side * 12, 86))], [at((60 + side * 3, 89)), at((60 + side * 12, 92))]])
        self.piece([at(p) for p in ring(60, 88, 4.4, 20)], knot, 0.018)

    def saint(self, x, y, s, cloak, lining, gown, sash, low=None, wide=1.0):
        """頭の下の、衣をまとった体。（x, y）は首もと、s は大きさの倍率。low は、足もとまでの長さ"""
        low = low or 2.35
        at = lambda p: (x + p[0] * s * wide, y + p[1] * s)
        hem = -low
        out = [(-0.16, 0.06), (-0.44, -0.08), (-0.68, -0.42), (-0.80, -1.0), (-0.92, -1.6), (-1.02, hem + 0.12), (-0.80, hem - 0.01), (-0.55, hem + 0.05), (-0.28, hem - 0.02), (0, hem + 0.03)]
        whole = smooth([at(p) for p in out + [(-a, b) for a, b in out[-2::-1]]], True, 6)
        folds = []
        for k, (a, b, c) in enumerate(((-0.40, -0.62, -0.78), (-0.33, -0.44, -0.54), (0.33, 0.44, 0.54), (0.40, 0.62, 0.78))):
            folds.append(smooth([at((a, -0.20)), at((b, -1.0)), at(((b + c) / 2 + 0.03 * (-1) ** k, -1.55)), at((c, hem))], False))
        marks = [smooth([at((a, -0.5 - 0.1 * i)), at((a * 1.25, -1.3)), at((a * 1.42, hem + 0.1))], False) for i, a in enumerate((-0.58, -0.50, -0.38, 0.38, 0.50, 0.58))]
        self.piece(whole, cloak, 0.026, folds, [(m, 0.013) for m in marks])
        for side in (-1, 1):
            self.piece(smooth([at((side * a, b)) for a, b in ((0.10, 0.0), (0.30, -0.5), (0.33, -1.2), (0.46, hem + 0.02), (0.30, hem + 0.02), (0.20, -1.2), (0.14, -0.5))], True, 6), lining, 0.020)
        front = [(-0.12, 0.02), (-0.20, -0.6), (-0.24, -1.3), (-0.33, hem + 0.02), (0.33, hem + 0.02), (0.24, -1.3), (0.20, -0.6), (0.12, 0.02)]
        pleats = [[at((a * 0.6, -0.72)), at((a, -1.4)), at((a * 1.35, hem + 0.05))] for a in (-0.15, -0.05, 0.06, 0.16)]
        self.piece([at(p) for p in front], gown, 0.022, [[at((-0.4, -1.36)), at((0.4, -1.30))]], [(p, 0.011) for p in pleats])
        self.piece([at(p) for p in ((-0.22, -0.60), (0.22, -0.60), (0.23, -0.72), (-0.23, -0.72))], sash, 0.018)
        self.piece([at(p) for p in ((-0.07, -0.70), (0.05, -0.70), (0.12, -1.42), (-0.02, -1.46))], sash, 0.016)

    def arm(self, a, b, c, cloak, paw, thick=0.17, s=1.0):
        """肩から、ひじ、手先へ。袖口の広い袖と、手"""
        a, b, c = (np.array(p, float) for p in (a, b, c))
        way = (c - b) / np.linalg.norm(c - b)
        side = np.array([-way[1], way[0]])
        t = thick * s
        self.piece(smooth([a + side * t * 0.6, b + side * t * 0.9, c + side * t * 1.0, c - side * t * 1.0, b - side * t * 1.3, a - side * t * 0.7], True, 6), cloak, 0.022, ink=[[tuple(b), tuple(c - way * 0.05)]])
        hand = c + way * t * 0.55
        self.piece(ring(*hand, t * 0.72, 24), paw, 0.020, ink=[[tuple(hand + way * t * 0.1 + side * k * t * 0.25), tuple(hand + way * t * 0.6 + side * k * t * 0.25)] for k in (-1, 0, 1)])

    # ---- 仕上げ ----

    def done(self, name):
        rng, (w, h) = self.rng, (self.size[0] // SS, self.size[1] // SS)
        lead = np.asarray(self.lead.resize((w, h), Image.LANCZOS), np.float32) / 255
        hue = np.asarray(self.hue.resize((w, h), Image.LANCZOS), np.float32) / 255
        ink = np.asarray(self.ink.resize((w, h), Image.LANCZOS), np.float32) / 255

        def noise(cells, octaves=3):
            total, k = np.zeros((h, w), np.float32), 1.0
            for o in range(octaves):
                n = cells * 2 ** o
                small = rng.uniform(-1, 1, (max(2, round(n * h / w)) + 3, n + 3)).astype(np.float32)
                total += k * np.asarray(Image.fromarray(small).resize((w, h), Image.BICUBIC))
                k *= 0.5
            return total

        tag = pieces(lead < 0.45)
        n = tag.max() + 1
        shade = rng.normal(1.0, 0.16, n).clip(0.62, 1.40)
        tint = 1 + rng.normal(0, 0.055, (n, 3))
        # 1 枚の中でも、片側が濃い（手で吹いたガラスの、厚みの違い）
        lean = rng.normal(0, 1, (n, 2))
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32) / PPM
        many = np.bincount(tag.ravel(), minlength=n).clip(1)
        mid = [np.bincount(tag.ravel(), v.ravel(), n) / many for v in (xx, yy)]
        c = hue ** 2.2
        c = c * (shade[tag][..., None] * tint[tag])
        c *= (1 + 0.55 * (lean[tag, 0] * (xx - mid[0][tag]) + lean[tag, 1] * (yy - mid[1][tag])))[..., None].clip(0.6, 1.5)
        c *= (1 + 0.16 * noise(26, 3) + 0.10 * noise(150, 2))[..., None].clip(0.35, 1.7)
        # 外の明るさ：上のほうが明るく、下は木立の陰
        c *= (0.72 + 0.36 * (1 - np.arange(h) / h)[:, None, None] + 0.20 * noise(4, 2)[..., None]).clip(0.4, 1.5)
        near = np.asarray(Image.fromarray((lead * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.026 * PPM)), np.float32) / 255
        c *= (1 - 0.95 * near.clip(0, 0.62))[..., None]
        c *= (1 - 0.86 * ink)[..., None]
        # 小さな汚れと、気泡
        specks = noise(260, 1)
        c *= (1 - 0.35 * np.clip(specks - 0.62, 0, 1) * 2.4)[..., None]
        c = c * (1 - lead)[..., None] + 0.0025 * lead[..., None]
        img = Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8))
        img.save(OUT / f'glass-{name}.webp', quality=88, method=6)
        print(name, img.size, (OUT / f'glass-{name}.webp').stat().st_size // 1024, 'KB', n, 'pieces')
        return img


def pieces(open_):
    """鉛の線で囲まれた 1 枚ごとに、番号を振る（行ごとの続きを、上の行とつなぐ）"""
    h, w = open_.shape
    parent, rows = [], []

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    before = []
    for y in range(h):
        edge = np.flatnonzero(np.diff(np.concatenate([[0], open_[y].view(np.int8), [0]])))
        now = []
        k = 0
        for a, b in zip(edge[::2].tolist(), edge[1::2].tolist()):
            me = None
            while k < len(before) and before[k][1] <= a:
                k += 1
            q = k
            while q < len(before) and before[q][0] < b:
                other = root(before[q][2])
                if me is None:
                    me = other
                elif other != me:
                    parent[other] = me
                q += 1
            if me is None:
                me = len(parent)
                parent.append(me)
            now.append((a, b, me))
        rows.append(now)
        before = now
    names, tag = {}, np.zeros((h, w), np.int32)
    for y, now in enumerate(rows):
        for a, b, i in now:
            tag[y, a:b] = names.setdefault(root(i), len(names) + 1)
    return tag


# ---- 高い窓（3.3 × 8.3 m。3 つの細い窓と、上の 3 つの花の形の穴） ----

TALL = (3.3, 8.3)
LIGHTS = ((-1.62, -0.55), (-0.55, 0.55), (0.55, 1.62))
FOILS = ((-0.80, 6.25), (0.80, 6.25), (0, 7.15))


def ground(g, one, two, dot, edge):
    """高い窓の、共通の地：ひし形の地・縁飾り・上の花・下の台"""
    g.diaper(-1.65, 1.65, 0, 8.3, one, two, 0.205, dot)
    for l, r in LIGHTS:
        for x in (l + 0.10, r - 0.10):
            g.border(x, 0, 6.0, 0.085, edge)
    for i, (x, y) in enumerate(FOILS):
        g.piece(ring(x, y, 0.62, 40), one, 0.02)
        g.rays(x, y, 0.27, 0.60, 12, (edge[0], GOLD, two))
        g.piece(ring(x, y, 0.27, 28), HONEY if i < 2 else edge[0], 0.022)


def plinth(g, words, colour, back, high=0.95):
    """足もとの台：文字の帯と、丸い飾り"""
    for l, r in LIGHTS:
        g.piece(box(l + 0.145, r - 0.145, 0.10, high), back, 0.022)
    for side in (-1, 1):
        x = side * 1.085
        g.piece(ring(x, 0.52, 0.31, 32), GOLD, 0.02)
        g.rays(x, 0.52, 0.10, 0.25, 8, (colour, WHITE))
        g.piece(ring(x, 0.52, 0.10, 20), HONEY, 0.018)
    g.piece(box(-0.40, 0.40, 0.33, 0.72), WHITE, 0.022)
    g.text(words, 0, 0.525, 0.152 if len(words) < 8 else 0.126, NIGHT, lead=0.0)


def canopy(g, x, y, wide, colour=HONEY):
    """頭の上の、尖った屋根の飾り"""
    h = wide * 0.95
    g.piece([(x - wide / 2, y), (x, y + h), (x + wide / 2, y), (x + wide / 2 - 0.09, y), (x, y + h - 0.21), (x - wide / 2 + 0.09, y)], colour, 0.018, [[(x - wide * 0.25, y + h * 0.35), (x - wide * 0.25, y + h * 0.62)], [(x + wide * 0.25, y + h * 0.35), (x + wide * 0.25, y + h * 0.62)]])
    for side in (-1, 1):
        g.piece([(x + side * wide / 2 - 0.05, y - 0.35), (x + side * wide / 2 + 0.05, y - 0.35), (x + side * wide / 2 + 0.05, y + 0.12), (x + side * wide / 2, y + 0.34), (x + side * wide / 2 - 0.05, y + 0.12)], WHITE, 0.016)
    g.piece(ring(x, y + h * 0.36, 0.085, 18), RUBY, 0.016)


def intro():
    g = Glass(*TALL, 3)
    ground(g, BLUE, DEEP, SKY, (RUBY, GOLD, RUBY, WHITE))
    plinth(g, 'PROFILE', RUBY, GREEN)
    canopy(g, 0, 4.95, 0.86)
    # 左右の細い窓の、上の飾り：葉の付いた枝
    for side in (-1, 1):
        x = side * 1.085
        g.piece(smooth([(x - 0.035, 1.05), (x + 0.05, 2.0), (x - 0.03, 3.0), (x + 0.03, 4.3), (x - 0.02, 4.3), (x - 0.08, 3.0), (x, 2.0), (x - 0.08, 1.05)]), MOSS, 0.014)
        for i in range(7):
            y, turn = 1.35 + i * 0.46, 1 if i % 2 else -1
            g.piece(smooth([(x, y), (x + turn * 0.12, y + 0.15), (x + turn * 0.30, y + 0.20), (x + turn * 0.22, y + 0.03), (x + turn * 0.08, y - 0.04)]), GREEN if i % 3 else GOLD, 0.014)
    g.rays(0, 3.86, 0.56, 0.82, 24, (GOLD, AMBER))
    g.piece(ring(0, 3.86, 0.56, 48), WINE, 0.022)
    g.saint(0, 3.24, 1.0, RUBY, HONEY, WHITE, BLUE, low=2.20, wide=1.08)
    g.arm((-0.55, 2.92), (-0.82, 2.42), (-0.42, 2.38), RUBY, WHITE)
    g.arm((0.55, 2.92), (0.92, 2.50), (0.86, 2.92), RUBY, WHITE)
    # 開いた本
    g.piece([(-0.50, 2.30), (-0.03, 2.18), (-0.03, 2.74), (-0.52, 2.86)], WHITE, 0.022, ink=[[(-0.43, 2.72 - i * 0.09), (-0.10, 2.635 - i * 0.09)] for i in range(5)])
    g.piece([(-0.03, 2.18), (0.44, 2.30), (0.46, 2.86), (-0.03, 2.74)], PALE, 0.022, ink=[[(0.04, 2.635 - i * 0.09), (0.38, 2.72 - i * 0.09)] for i in range(5)])
    # 鉛筆
    a, b = np.array([0.80, 2.70]), np.array([1.22, 4.02])
    way = (b - a) / np.linalg.norm(b - a)
    side = np.array([-way[1], way[0]]) * 0.066
    g.piece([a + side, b + side, b - side, a - side], GOLD, 0.02, ink=[[a, b]])
    g.piece([a + side, a - side, a - way * 0.20], WHITE, 0.018)
    g.piece([a - way * 0.13 + side * 0.36, a - way * 0.13 - side * 0.36, a - way * 0.21], NIGHT, 0)
    g.piece([b + side, b + way * 0.15 + side, b + way * 0.15 - side, b - side], RUBY, 0.02)
    g.piece(ring(0.90, 3.02, 0.125, 22), WHITE, 0.02, ink=[[(0.84, 2.98), (0.97, 3.02)], [(0.85, 3.04), (0.97, 3.08)]])
    g.rabbit(0, 3.80, 0.0178)
    return g.done('intro')


def qa():
    """上と下で、向きも色も逆さになった 1 羽。絵札のように、帯の所で入れ替わる"""
    g = Glass(*TALL, 5)
    ground(g, WINE, RUBY, FLAME, (BLUE, HONEY, BLUE, WHITE))
    middle = 3.02
    for flip in (False, True):
        g.turn = (lambda p: (-p[0], 2 * middle - p[1])) if flip else (lambda p: p)
        fur, cloak, gown, halo, eye = (NIGHT, WHITE, BLUE, (SKY, ICE), HONEY) if flip else (WHITE, BLUE, HONEY, (GOLD, AMBER), RUBY)
        # 左の細い窓に、大きな「?」か「!」の丸
        for x, mark in ((-1.085, '?' if not flip else '!'), (1.085, '?' if not flip else '!')):
            back = DEEP if not flip else GOLD
            g.piece(ring(x, 4.15, 0.385, 40), WHITE if not flip else NIGHT, 0.022)
            g.piece(ring(x, 4.15, 0.31, 36), back, 0.020)
            tx, ty = g.turn((x, 4.15))
            g.turn, keep = (lambda p: p), g.turn
            g.text(mark, tx, ty, 0.56, HONEY if not flip else NIGHT, 'georgiab.ttf', 0.012, turned=flip)
            g.turn = keep
            g.piece([(x - 0.05, 3.10), (x + 0.05, 3.10), (x + 0.05, 3.76), (x - 0.05, 3.76)], HONEY if not flip else SKY, 0.016)
            for s in (-1, 1):
                g.piece(smooth([(x + s * 0.05, 3.34), (x + s * 0.20, 3.42), (x + s * 0.33, 3.62), (x + s * 0.16, 3.60), (x + s * 0.05, 3.48)]), GREEN if not flip else VIOLET, 0.014)
        g.rays(0, 4.62, 0.53, 0.76, 20, halo)
        g.piece(ring(0, 4.62, 0.53, 44), RUBY if not flip else DEEP, 0.022)
        g.saint(0, 4.02, 0.86, cloak, WINE if not flip else SKY, gown, RUBY if not flip else GOLD, low=1.10)
        g.arm((-0.46, 3.74), (-0.66, 3.30), (-0.20, 3.36), cloak, fur, s=0.9)
        g.arm((0.46, 3.74), (0.72, 3.40), (0.74, 3.82), cloak, fur, s=0.9)
        g.rabbit(0, 4.55, 0.0165, fur, ASH, eye, RUBY if not flip else SKY)
    g.turn = lambda p: p
    # 真ん中の、ななめの帯
    slope = 0.10
    g.piece([(-1.62, middle - 0.17 - slope), (1.62, middle - 0.17 + slope), (1.62, middle + 0.17 + slope), (-1.62, middle + 0.17 - slope)], WHITE, 0.024,
            [[(x, middle - 0.3), (x, middle + 0.3)] for x in (-1.3, -0.87, 0.87, 1.3)])
    g.text('Q & A', 0, middle, 0.22, RUBY, lead=0.0)
    return g.done('qa')


def playlog():
    g = Glass(*TALL, 8)
    ground(g, GREEN, (10, 82, 56), HONEY, (GOLD, VIOLET, GOLD, WHITE))
    plinth(g, 'PLAY LOG', VIOLET, BLUE)
    canopy(g, 0, 5.02, 0.84, WHITE)
    # 左右：砂時計が上から下へ
    for side in (-1, 1):
        x = side * 1.085
        for i in range(3):
            y = 1.55 + i * 1.20
            g.piece(ring(x, y, 0.40, 40), DEEP if (i + (side > 0)) % 2 else WINE, 0.022)
            for s in (-1, 1):
                g.piece(smooth([(x - 0.17, y + s * 0.24), (x + 0.17, y + s * 0.24), (x + 0.12, y + s * 0.08), (x, y), (x - 0.12, y + s * 0.08)], True, 5), ICE if s > 0 else HONEY, 0.016)
                g.piece(box(x - 0.23, x + 0.23, y + s * 0.24 - 0.028, y + s * 0.24 + 0.028), GOLD, 0.014)
    # 時計の文字盤の光背
    g.piece(ring(0, 3.86, 0.90, 60), GOLD, 0.024)
    g.piece(ring(0, 3.86, 0.80, 60), WHITE, 0.020)
    for i in range(12):
        a = TAU * i / 12
        r0 = 0.62 if i % 3 == 0 else 0.68
        t = 0.030 if i % 3 == 0 else 0.018
        side = np.array([-math.sin(a), math.cos(a)]) * t
        p, q = (np.array([math.cos(a) * r, 3.86 + math.sin(a) * r]) for r in (r0, 0.775))
        g.piece([p + side, q + side, q - side, p - side], NIGHT, 0)
    g.piece(ring(0, 3.86, 0.57, 48), VIOLET, 0.022)
    g.saint(0, 3.24, 1.0, VIOLET, GOLD, ICE, RUBY, low=2.20, wide=1.08)
    # コントローラーと、そこから出る光
    g.rays(0, 2.50, 0.10, 0.80, 26, (HONEY, AMBER), 0.012)
    g.arm((-0.58, 2.92), (-0.95, 2.40), (-0.62, 2.28), VIOLET, WHITE)
    g.arm((0.58, 2.92), (0.95, 2.40), (0.62, 2.28), VIOLET, WHITE)
    pad = [(-0.60, 2.72), (-0.34, 2.82), (0.0, 2.79), (0.34, 2.82), (0.60, 2.72), (0.74, 2.36), (0.70, 2.10), (0.53, 2.08), (0.34, 2.34), (0.0, 2.38), (-0.34, 2.34), (-0.53, 2.08), (-0.70, 2.10), (-0.74, 2.36)]
    g.piece(smooth(pad), NIGHT, 0.026)
    g.piece(smooth([(x * 0.86, 2.47 + (y - 2.47) * 0.80) for x, y in pad]), (54, 62, 92), 0.014)
    for x, y in ((-0.44, 2.585),):
        g.piece([(x - 0.045, y - 0.13), (x + 0.045, y - 0.13), (x + 0.045, y - 0.045), (x + 0.13, y - 0.045), (x + 0.13, y + 0.045), (x + 0.045, y + 0.045), (x + 0.045, y + 0.13), (x - 0.045, y + 0.13), (x - 0.045, y + 0.045), (x - 0.13, y + 0.045), (x - 0.13, y - 0.045), (x - 0.045, y - 0.045)], WHITE, 0.012)
    for (dx, dy), c in zip(((0, 0.10), (0.10, 0), (0, -0.10), (-0.10, 0)), (GREEN, FLAME, SKY, HONEY)):
        g.piece(ring(0.44 + dx, 2.585 + dy, 0.056, 18), c, 0.010)
    for x in (-0.20, 0.20):
        g.piece(ring(x, 2.45, 0.082, 22), ASH, 0.014)
    g.piece(box(-0.11, 0.11, 2.60, 2.70), SKY, 0.012)
    g.rabbit(0, 3.80, 0.0178, bow=GOLD, knot=RUBY)
    return g.done('playlog')


# ---- 祭壇の奥の、低い窓（2.9 × 4.95 m。2 つの細い窓と、上の大きな丸） ----

LOW = (2.9, 4.95)


def skills():
    g = Glass(*LOW, 11)
    g.diaper(-1.45, 1.45, 0, 4.95, BLUE, (16, 44, 150), 0.19, RUBY)
    for l, r in ((-1.42, -0.06), (0.06, 1.42)):
        for x in (l + 0.09, r - 0.09):
            g.border(x, 0, 2.95, 0.085, (GOLD, RUBY, WHITE, RUBY), 0.17)
    # 上の丸：うさぎの顔
    g.piece(ring(0, 3.42, 0.86, 60), GOLD, 0.024)
    g.rays(0, 3.42, 0.60, 0.80, 16, (RUBY, DEEP), 0.016)
    g.piece(ring(0, 3.42, 0.60, 48), HONEY, 0.022)
    g.rabbit(0, 3.44, 0.0135)
    spots = [(x, 0.50 + i * 0.86) for i in range(3) for x in (-0.74, 0.74)]
    backs = (GREEN, WINE, VIOLET, DEEP, WINE, GREEN)
    for (x, y), back in zip(spots, backs):
        g.piece(ring(x, y, 0.43, 44), WHITE, 0.022)
        g.piece(ring(x, y, 0.36, 40), back, 0.020)
    lift = lambda k, pts: [(spots[k][0] + a, spots[k][1] + b) for a, b in pts]
    # 立方体（ゲームエンジンと、レベル）
    c, s = 0.866, 0.24
    g.piece(lift(0, [(0, s), (c * s, s / 2), (0, 0), (-c * s, s / 2)]), WHITE, 0.016)
    g.piece(lift(0, [(-c * s, s / 2), (0, 0), (0, -s), (-c * s, -s / 2)]), SKY, 0.016)
    g.piece(lift(0, [(c * s, s / 2), (0, 0), (0, -s), (c * s, -s / 2)]), BLUE, 0.016)
    # 歯車（仕組み）
    teeth = []
    for i in range(10):
        a = TAU * i / 10
        teeth += [(math.cos(a + t) * r, math.sin(a + t) * r) for t, r in ((-0.20, 0.20), (-0.13, 0.275), (0.13, 0.275), (0.20, 0.20))]
    g.piece(lift(1, teeth), GOLD, 0.018)
    g.piece(lift(1, ring(0, 0, 0.095, 22)), WINE, 0.018)
    # 剣（バトル）
    turn = lambda pts, a: [(x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)) for x, y in pts]
    g.piece(lift(2, turn([(-0.045, -0.10), (0.045, -0.10), (0.045, 0.24), (0, 0.32), (-0.045, 0.24)], -0.6)), ICE, 0.016, ink=[lift(2, turn([(0, -0.08), (0, 0.26)], -0.6))])
    g.piece(lift(2, turn([(-0.14, -0.14), (0.14, -0.14), (0.14, -0.09), (-0.14, -0.09)], -0.6)), GOLD, 0.014)
    g.piece(lift(2, turn([(-0.028, -0.30), (0.028, -0.30), (0.028, -0.14), (-0.028, -0.14)], -0.6)), RUBY, 0.014)
    # サイコロ（数値）
    g.piece(lift(3, turn([(-0.18, -0.18), (0.18, -0.18), (0.18, 0.18), (-0.18, 0.18)], 0.25)), WHITE, 0.018)
    for a, b in ((-0.09, -0.09), (0.09, 0.09), (0, 0), (-0.09, 0.09), (0.09, -0.09)):
        g.piece(lift(3, [(p + q[0], q[1] + r) for (p, r) in turn([(a, b)], 0.25) for q in ring(0, 0, 0.034, 14)]), RUBY, 0.0)
    # 羽根ペン（企画書）
    feather = smooth([(0.24, 0.29), (0.05, 0.22), (-0.09, 0.02), (-0.13, -0.17), (0.02, -0.06), (0.16, 0.10)])
    g.piece(lift(4, feather), WHITE, 0.018, ink=[lift(4, [(-0.13, -0.17), (0.22, 0.27)])] + [lift(4, [(-0.03 + k * 0.05, -0.04 + k * 0.06), (0.05 + k * 0.05, -0.03 + k * 0.05)]) for k in range(4)])
    g.piece(lift(4, [(-0.13, -0.15), (-0.09, -0.17), (-0.20, -0.30)]), GOLD, 0.012)
    # 開いた台本（物語）
    g.piece(lift(5, [(-0.27, -0.14), (0, -0.20), (0, 0.13), (-0.27, 0.19)]), WHITE, 0.018, ink=[lift(5, [(-0.22, 0.11 - i * 0.075), (-0.05, 0.075 - i * 0.075)]) for i in range(4)])
    g.piece(lift(5, [(0, -0.20), (0.27, -0.14), (0.27, 0.19), (0, 0.13)]), PALE, 0.018, ink=[lift(5, [(0.05, 0.075 - i * 0.075), (0.22, 0.11 - i * 0.075)]) for i in range(4)])
    return g.done('skills')


def pane():
    """ほかの窓に入れる、色の薄いガラス。ところどころに、色の付いた 1 枚"""
    g = Glass(1.6, 4.0, 20)
    g.diaper(-0.8, 0.8, 0, 4.0, (118, 142, 150), (98, 124, 138), 0.24, None, 0.022)
    for _ in range(26):
        x, y = g.rng.uniform(-0.8, 0.8), g.rng.uniform(0, 4)
        i, j = math.floor((x + y * 0.72) / 0.24), math.floor((x - y * 0.72) / 0.24)
        at = [((i + a + j + b) * 0.12, (i + a - j - b) * 0.12 / 0.72) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))]
        if all(0 <= q <= 4 for _, q in at):
            g.piece([(p, 4.0 - q) for p, q in at], [AMBER, BLUE, RUBY, GREEN][int(g.rng.integers(4))], 0.022)
    return g.done('pane')


MAKERS = {'intro': intro, 'qa': qa, 'playlog': playlog, 'skills': skills, 'pane': pane}

if __name__ == '__main__':
    for name in sys.argv[1:] or MAKERS:
        MAKERS[name]()
