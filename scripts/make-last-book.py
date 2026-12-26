"""
The Last of Us の世界の、だじゃれの本の絵を描く。古いペーパーバックの表紙（裏表紙・背・表紙）と、中のページを、1 枚の絵にまとめる。
題名も絵も、このサイトのために考えたもの。使い込んだ跡（折り目・角のすれ・日焼け・しみ）は、高さの絵と一緒に作るので、光を当てると、同じ所がへこむ。

使い方: python scripts/make-last-book.py   →   <素材の置き場所>/own/last-book-{colour,way,surface}.png
できたら: scripts/scenes/last_reader.py が、本の形に貼る
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path('D:/Blender-Studies/Portfolio-assets/own')
PAPER = Path('.aistudio/work/motion/themes/second/paint/gpt/paper-journal/t-base.png')
SIZE = 1024
# 1 ページの大きさと、背の幅（m）。last_reader.py と同じ
WIDE, TALL, SPINE = 0.092, 0.135, 0.014
DOTS = SIZE / (WIDE * 2 + SPINE)
COVER, FOOT = round(TALL * DOTS), SIZE - round(TALL * DOTS)
FONTS = 'C:/Windows/Fonts/'
RED, CREAM, GOLD, INK = (150, 36, 22), (246, 232, 200), (222, 158, 44), (44, 26, 20)
UP = 4
rng = np.random.default_rng(12)


def font(name, size):
    return ImageFont.truetype(FONTS + name, round(size * UP))


def words(draw, at, text, face, fill, line=0, edge=None):
    draw.text((at[0] * UP, at[1] * UP), text, font=face, fill=fill, anchor='mm', stroke_width=round(line * UP), stroke_fill=edge)


def rabbit(draw, x, y, r):
    """笑いころげる、垂れ耳のうさぎ"""
    at = lambda u, v: ((x + u * r) * UP, (y + v * r) * UP)
    wide = round(r * 0.07 * UP)

    def shape(points, fill):
        draw.polygon([at(*p) for p in points], fill=fill)
        draw.line([at(*p) for p in [*points, points[0], points[1]]], fill=INK, width=wide, joint='curve')
    turn = np.linspace(0, 2 * np.pi, 60)
    for side in (-1, 1):
        # 笑った勢いで、耳がはね上がっている
        t = np.linspace(0, 1, 24)
        mid = np.stack([side * (0.45 + 0.95 * t), -0.72 - 0.75 * np.sin(t * 2.3) + 0.35 * t], 1)
        way = np.gradient(mid, axis=0)
        way /= np.linalg.norm(way, axis=1, keepdims=True)
        thick = (0.10 + 0.17 * np.sin(np.pi * np.clip(t * 0.86 + 0.10, 0, 1)))[:, None]
        off = np.stack([-way[:, 1], way[:, 0]], 1) * thick
        shape([*(mid + off), *(mid - off)[::-1]], CREAM)
    shape([(np.cos(a) * 1.0, np.sin(a) * 0.86) for a in turn], CREAM)
    for side in (-1, 1):
        for k in (-1, 1):
            draw.line([at(side * 0.40 - 0.13, -0.16 - 0.13 * k), at(side * 0.40 + 0.13, -0.16 + 0.13 * k)], fill=INK, width=round(wide * 1.5))
        draw.ellipse([*at(side * 0.66 - 0.13, 0.10), *at(side * 0.66 + 0.13, 0.30)], fill=(224, 120, 84))
    draw.pieslice([*at(-0.36, -0.22), *at(0.36, 0.62)], 0, 180, fill=RED, outline=INK, width=wide)
    draw.pieslice([*at(-0.20, 0.30), *at(0.20, 0.72)], 180, 360, fill=(236, 140, 110))
    draw.polygon([at(-0.10, 0.02), at(0.10, 0.02), at(0, 0.13)], fill=INK)


def cover():
    page = Image.new('RGB', (SIZE * UP, COVER * UP), GOLD)
    d = ImageDraw.Draw(page)
    half, spine = WIDE * DOTS, SPINE * DOTS
    # 表紙：とげとげの吹き出しの中の題名と、笑ううさぎ
    x = half + spine + half / 2
    a = np.linspace(0, 2 * np.pi, 2 * 22 + 1)[:-1]
    far = np.where(np.arange(len(a)) % 2, 0.80, 1.0) + rng.uniform(-0.03, 0.03, len(a))
    d.polygon([((x + np.cos(k) * f * half * 0.57) * UP, (196 + np.sin(k) * f * 206) * UP) for k, f in zip(a, far)], fill=CREAM)
    words(d, (x, 122), 'NO', font('COOPBL.TTF', 74), RED)
    words(d, (x, 196), 'BUN', font('COOPBL.TTF', 104), RED)
    words(d, (x, 276), 'INTENDED', font('COOPBL.TTF', 56), INK)
    rabbit(d, x, 508, 92)
    words(d, (x, 654), '501 JOKES NOBODY ASKED FOR', font('GILLUBCD.TTF', 31), RED)
    # 背
    strip = Image.new('RGB', (COVER * UP, round(spine * UP)), RED)
    ImageDraw.Draw(strip).text((COVER * UP * 0.46, spine * UP / 2), 'NO BUN INTENDED', font=font('COOPBL.TTF', 40), fill=CREAM, anchor='mm')
    page.paste(strip.transpose(Image.Transpose.ROTATE_270), (round(half * UP), 0))
    # 裏表紙：大きな笑い声と、値段の札
    for k, (text, size) in enumerate((('HA', 150), ('HA', 128), ('HA?', 104))):
        words(d, (half * (0.40 + 0.10 * k), 118 + 132 * k), text, font('COOPBL.TTF', size), CREAM if k < 2 else RED)
    words(d, (half * 0.45, 510), 'READ ALOUD.', font('GILLUBCD.TTF', 42), INK)
    words(d, (half * 0.45, 552), 'WAIT FOR SILENCE.', font('GILLUBCD.TTF', 42), INK)
    d.rectangle([half * 0.56 * UP, 588 * UP, half * 0.92 * UP, 664 * UP], fill=CREAM)
    for k in range(34):
        if rng.random() < 0.62:
            left = half * 0.59 + k * half * 0.30 / 34
            d.rectangle([left * UP, 598 * UP, (left + rng.uniform(1.4, 4.2)) * UP, 646 * UP], fill=INK)
    return page.resize((SIZE, COVER), Image.Resampling.LANCZOS)


def pages():
    """中のページ 4 枚と、右の端に、束ねた紙の小口の縞"""
    out = Image.new('RGB', (SIZE * UP, FOOT * UP), CREAM)
    d = ImageDraw.Draw(out)
    wide = WIDE / TALL * FOOT
    for k in range(4):
        left = 6 + k * (wide + 6)
        y, line = FOOT * 0.10, FOOT * 0.030
        while y < FOOT * 0.88:
            # 問いと答えの、短い組が並ぶ
            for long_ in (*[0.72] * int(rng.integers(1, 3)), rng.uniform(0.25, 0.6)):
                x, end = left + wide * 0.13, left + wide * (0.13 + long_)
                while x < end:
                    word = rng.uniform(5, 17)
                    d.rectangle([x * UP, y * UP, min(end, x + word) * UP, (y + line * 0.42) * UP], fill=(96, 78, 62))
                    x += word + 4
                y += line
            y += line * 1.3
        if k == 1:
            rabbit(d, left + wide * 0.70, FOOT * 0.80, 22)
    for y in range(0, FOOT * 2):
        tone = rng.uniform(0.72, 1.0)
        d.rectangle([(SIZE - 110) * UP, y * UP // 2, SIZE * UP, (y + 1) * UP // 2], fill=tuple(int(c * tone) for c in (236, 214, 170)))
    return out.resize((SIZE, FOOT), Image.Resampling.LANCZOS)


def cloud(wide, high, step, seed):
    """なめらかなむら（0〜1）"""
    made = np.random.default_rng(seed)
    total, much = np.zeros((high, wide)), 0
    for k in range(4):
        small = made.random((max(2, round(high / step * 2 ** k)) + 1, max(2, round(wide / step * 2 ** k)) + 1)).astype(np.float32)
        total += np.asarray(Image.fromarray(small).resize((wide, high), Image.Resampling.BICUBIC)) * 0.5 ** k
        much += 0.5 ** k
    return np.clip(total / much, 0, 1)


def ease(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def creases():
    """表紙の折り目。返すのは、白くすれた割合と、高さ（m）"""
    line = Image.new('L', (SIZE * 2, COVER * 2), 0)
    d = ImageDraw.Draw(line)
    half = WIDE * DOTS
    lines = [((SIZE - 118, 0), (SIZE - 60, 52), (SIZE, 96)), ((half + SPINE * DOTS + 26, 0), (half + SPINE * DOTS + 22, 330), (half + SPINE * DOTS + 27, COVER)),
             ((half - 26, 0), (half - 23, 400), (half - 27, COVER)), ((0, COVER - 120), (70, COVER - 66), (104, COVER)), ((SIZE - 66, COVER), (SIZE - 34, COVER - 48), (SIZE, COVER - 74)),
             ((560, 0), (640, 150), (700, 330)), ((180, 420), (300, 470), (430, 440))]
    for line_, thick in zip(lines, (5, 4, 4, 5, 5, 2, 2)):
        curve = [np.array(line_[0]) * (1 - t) ** 2 + np.array(line_[1]) * 2 * t * (1 - t) + np.array(line_[2]) * t * t + rng.normal(0, 0.7, 2) for t in np.linspace(0, 1, 40)]
        d.line([tuple(p * 2) for p in curve], fill=255, width=thick, joint='curve')
    line = line.resize((SIZE, COVER), Image.Resampling.LANCZOS)
    sharp = np.asarray(line) / 255
    wide = np.asarray(line.filter(ImageFilter.GaussianBlur(5))) / 255
    return sharp * (0.35 + 0.65 * cloud(SIZE, COVER, 60, 5)), -0.0006 * wide - 0.0002 * sharp


colour = np.concatenate([np.asarray(cover()), np.asarray(pages())]).astype(np.float32) / 255
paper = np.asarray(Image.open(PAPER).convert('RGB').resize((SIZE, SIZE), Image.Resampling.LANCZOS)).astype(np.float32) / 255
paper /= paper.mean((0, 1))
# 表紙の、縁からの距離（画素）。角ほど、よくすれる
y, x = np.mgrid[0:COVER, 0:SIZE].astype(np.float32)
left, right = np.minimum(x, SIZE - 1 - x), np.minimum(y, COVER - 1 - y)
folds, height = creases()
patchy = cloud(SIZE, COVER, 34, 3)
rub = np.maximum(ease(9, 1, np.minimum(left, right) + patchy * 9 - 4), ease(46, 20, np.hypot(left, right) + patchy * 34 - 12))
hinge = np.minimum(np.abs(x - WIDE * DOTS), np.abs(x - (WIDE + SPINE) * DOTS))
rub = np.maximum(rub, ease(6, 1, hinge + patchy * 6 - 1) * 0.8)
rub = np.maximum(rub, folds)
# 印刷は、日に焼けて色があせ、こすれた所から、紙の白が出る
top = colour[:COVER] * (0.90 + 0.16 * cloud(SIZE, COVER, 260, 8)[..., None]) * paper[:COVER] ** 0.7
grey = top.mean(-1, keepdims=True)
top = grey + (top - grey) * 0.86
scuff = ease(0.665, 0.70, cloud(SIZE, COVER, 22, 11)) * ease(0.45, 0.7, cloud(SIZE, COVER, 150, 12)) * 0.45
top += (np.array([0.90, 0.84, 0.72]) - top) * np.maximum(rub, scuff)[..., None]
top *= 1 - 0.30 * ease(0.60, 0.78, cloud(SIZE, COVER, 190, 14))[..., None] * np.array([0.5, 0.8, 1.0])
low = colour[COVER:] * paper[COVER:] * np.array([0.97, 0.90, 0.76])
fy = np.abs(np.linspace(-1, 1, FOOT))[:, None, None]
low *= 1 - 0.22 * ease(0.70, 1.0, fy) * np.array([0.5, 0.8, 1.2])
colour = np.clip(np.concatenate([top, low]), 0, 1)
bumps = np.concatenate([height - 0.00012 * rub + 0.00004 * cloud(SIZE, COVER, 9, 21), 0.00005 * cloud(SIZE, FOOT, 14, 22)])
gy, gx = np.gradient(bumps * DOTS)
way = np.stack([-gx, gy, np.ones_like(gx)], -1)
way /= np.linalg.norm(way, axis=-1, keepdims=True)
rough = np.concatenate([0.42 + 0.40 * np.maximum(rub, scuff) + 0.12 * patchy, np.full((FOOT, SIZE), 0.92)])
surface = np.stack([np.ones_like(rough), rough, np.zeros_like(rough)], -1)
for name, art in (('colour', colour), ('way', way * 0.5 + 0.5), ('surface', surface)):
    Image.fromarray((np.clip(art, 0, 1) * 255 + 0.5).astype(np.uint8)).save(OUT / f'last-book-{name}.png')
print('ok', COVER, FOOT, round(DOTS))
