"""
Cyberpunk 2077 の世界の彩蛋の絵を、Blender で写したものから仕上げる。

- 広告：scripts/scenes/make_neon.py の neon-<名前>.npz に、湯気・回路・照り・文字と、ネオンのにじみを足して、
  もとの広告と同じ並び（横 3 枚 × 縦 2 枚）の 1 枚にする → src/assets/textures/cyber-ads-hare.webp
- 切り抜き：scripts/scenes/make_rocker.py・make_vendor.py の絵を、余白を切って webp にする → src/assets/scenes/cyber/

使い方: python scripts/make-cyber-eggs.py <Blender の書き出し先> [ads cutouts]
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BIG, SMALL = 1024, 512
YELLOW, CYAN, RED, PINK = (1.0, 0.93, 0.0), (0.0, 0.94, 0.98), (1.0, 0.07, 0.12), (1.0, 0.03, 0.80)
FONT = 'C:/Windows/Fonts/NotoSansJP-VF.ttf'


def smooth(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def blur(image, r):
    """なめらかなぼかし（箱の平均を 3 回）。8 段の濃さに落とさないので、にじみが縞にならない"""
    for axis in (0, 1) * 3:
        x = np.moveaxis(image, axis, 0)
        total = np.cumsum(np.pad(x, [(r + 1, r), (0, 0), (0, 0)], mode='edge'), 0, dtype=np.float64)
        image = np.moveaxis(((total[2 * r + 1:] - total[:-2 * r - 1]) / (2 * r + 1)).astype(np.float32), 0, axis)
    return image


def sketch(*shapes, scale=2):
    """平らな図形を、なめらかな縁で描く。shapes は（描く関数, 色）。描く関数は、画板と倍率を受け取る"""
    out = np.zeros((BIG, BIG, 3), np.float32)
    for draw, tint in shapes:
        page = Image.new('L', (BIG * scale, BIG * scale))
        draw(ImageDraw.Draw(page), scale)
        a = np.asarray(page.resize((BIG, BIG), Image.LANCZOS), np.float32)[..., None] / 255
        out = out * (1 - a) + np.array(tint, np.float32) * a
    return out


class Shot:
    """Blender で写した 1 枚。mid と wide は、カメラの真ん中（横, 高さ）と、画面に入る幅（make_neon.py の film と同じ値）"""

    def __init__(self, folder, name, mid, wide):
        got = np.load(folder / f'neon-{name}.npz')
        self.image, self.solid, self.black = got['image'].astype(np.float32), got['solid'][..., None], got['black'][..., None]
        self.mid, self.wide = mid, wide

    def at(self, x, z, scale=1):
        return ((x - self.mid[0]) / self.wide + 0.5) * BIG * scale, (0.5 - (z - self.mid[1]) / self.wide) * BIG * scale


def ray(d, s, x, y, angle, long, thick):
    """先のとがった、光の筋"""
    dx, dy = math.cos(angle), math.sin(angle)
    p, q = (x * BIG, y * BIG), ((x + dx * long) * BIG, (y + dy * long) * BIG)
    d.polygon([(p[0] * s, p[1] * s), ((q[0] - dy * thick) * s, (q[1] + dx * thick) * s), ((q[0] + dy * thick) * s, (q[1] - dx * thick) * s)], fill=255)


def ramen(folder):
    shot = Shot(folder, 'ramen', (0.06, 0.62), 2.62)

    def steam(d, s):
        for line in (((-0.86, 1.00), (-1.02, 1.18), (-0.70, 1.36), (-0.86, 1.62)), ((-1.08, 0.86), (-1.18, 1.00), (-0.98, 1.12), (-1.09, 1.28))):
            a, b, c, e = (np.array(p) for p in line)
            for t in np.linspace(0, 1, 300):
                x, y = shot.at(*(a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + e * t ** 3), s)
                r = (3 + 14 * math.sin(math.pi * t) ** 1.3) * s
                d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    return np.maximum(shot.image, sketch((steam, YELLOW)) * ~shot.solid)


def leap(folder):
    shot = Shot(folder, 'leap', (0.05, 0.22), 2.86)
    tracks = [[(-0.62, 0.40), (-0.40, 0.40), (-0.24, 0.28), (0.02, 0.28), (0.14, 0.18)], [(-0.50, 0.26), (-0.34, 0.26), (-0.18, 0.12), (0.10, 0.12), (0.26, -0.02), (0.48, -0.02)],
              [(-0.38, 0.12), (-0.24, 0.02), (0.02, 0.02), (0.16, -0.10)], [(0.10, 0.36), (0.30, 0.30), (0.44, 0.18), (0.62, 0.18)], [(0.30, 0.10), (0.52, 0.08), (0.66, -0.08), (0.74, -0.20)],
              [(-0.80, 0.42), (-0.66, 0.52)], [(-0.60, 0.86), (-0.34, 0.96), (0.02, 0.98)], [(-0.56, 0.02), (-0.74, -0.06), (-0.92, -0.10)]]

    def circuit(d, s):
        for line in tracks:
            pts = [shot.at(*p, s) for p in line]
            d.line(pts, fill=255, width=7 * s, joint='curve')
            for x, y in (pts[0], pts[-1]):
                for r, fill in ((13 * s, 255), (6 * s, 0)):
                    d.ellipse((x - r, y - r, x + r, y + r), fill=fill)

    def wake(d, s):
        for x, z, long in ((1.02, 0.44, 0.13), (1.12, 0.22, 0.10), (0.98, 0.02, 0.15), (0.62, 0.72, 0.12)):
            px, py = shot.at(x, z)
            ray(d, s, px / BIG, py / BIG, 0.10, long, 7)
    return np.maximum(np.maximum(shot.image, sketch((circuit, (1.0, 0.34, 0.34))) * shot.solid), sketch((wake, RED)) * ~shot.solid)


def rocker(folder):
    shot = Shot(folder, 'rocker', (0.09, 1.50), 1.72)

    def shine(d, s):
        for k in range(12):
            x = k * 0.115 - 0.05
            for a, b in ((0, 0.042), (0.056, 0.068)):
                d.polygon([((x + a + 0.09) * BIG * s, 0.45 * BIG * s), ((x + b + 0.09) * BIG * s, 0.45 * BIG * s), ((x + b) * BIG * s, 0.80 * BIG * s), ((x + a) * BIG * s, 0.80 * BIG * s)], fill=255)
    # 色めがねの、斜めの照り。墨の部品のうち、めがねの高さにある所だけ
    band = np.zeros((BIG, 1, 1), np.float32)
    low, high = (shot.at(0, z)[1] / BIG for z in (1.40, 1.14))
    band[int(low * BIG):int(high * BIG)] = 1
    image = np.maximum(shot.image, sketch((shine, (0.0, 0.40, 0.44))) * shot.black * band)

    def laugh(d, s):
        for x, y, a, long in ((0.850, 0.47, -0.70, 0.095), (0.880, 0.550, -0.12, 0.085), (0.860, 0.625, 0.46, 0.080)):
            ray(d, s, x, y, a, long, 11)
    return np.maximum(image, sketch((laugh, YELLOW)) * ~shot.solid)


def can(folder):
    return Shot(folder, 'can', (0.09, 0.20), 2.30).image


def sign(_):
    """「ネオン」が、「ウサギ」に替わっている"""
    font = ImageFont.truetype(FONT, 590)
    font.set_variation_by_axes([900])
    page = Image.new('L', (BIG * 2, BIG * 2))
    d = ImageDraw.Draw(page)
    for k, letter in enumerate('ウサギ'):
        d.text((BIG, (0.196 + 0.302 * k) * BIG * 2), letter, font=font, fill=255, anchor='mm', stroke_width=16)
    # 右上がりに傾けて、切れ味を出す
    page = page.transform(page.size, Image.AFFINE, (1, 0.10, -0.10 * BIG, 0.13, 1, -0.13 * BIG), Image.BICUBIC)
    word = np.asarray(page.resize((BIG, BIG), Image.LANCZOS), np.float32) / 255
    shift = lambda dx, dy: np.roll(word, (dy, dx), (0, 1))
    under = np.maximum.reduce([shift(k, k) for k in range(2, 17, 2)] + [shift(-3, 0), shift(0, -3)])
    out = np.array(CYAN, np.float32) * under[..., None] * (1 - word[..., None]) + np.array(PINK, np.float32) * word[..., None]
    shards = lambda items: lambda d, s: [ray(d, s, x, y, -0.535, long, thick) for x, y, long, thick in items]
    rays = sketch((shards([(0.79, 0.19, 0.18, 13), (0.05, 0.44, 0.16, 12), (0.04, 0.88, 0.15, 11)]), CYAN), (shards([(0.80, 0.29, 0.16, 10), (0.03, 0.57, 0.16, 10), (0.83, 0.82, 0.14, 11)]), PINK))
    return np.maximum(out, rays * (1 - np.maximum(word, under))[..., None])


def carrot(folder):
    shot = Shot(folder, 'carrot', (0.10, 0.27), 2.90)

    def beam(d, s):
        d.polygon([shot.at(*p, s) for p in ((-0.02, -0.44), (-0.58, 0.86), (0.70, 0.86), (0.06, -0.44))], fill=30)
        for k in range(-3, 4):
            d.line([shot.at(0.02 + k * 0.012, -0.44, s), shot.at(0.06 + k * 0.20, 0.86, s)], fill=80, width=3 * s)
    fade = smooth(np.linspace(0, 1, BIG, dtype=np.float32), 0.16, 0.62)[:, None, None]
    return shot.image + sketch((beam, RED)) * fade * ~shot.solid


def finish(image, glow=0.34):
    """ネオンのにじみを足して、半分の大きさへ縮める"""
    image = image + blur(image, 8) * glow + blur(image, 32) * glow * 0.55
    return np.clip(image.reshape(SMALL, 2, SMALL, 2, 3).mean((1, 3)), 0, 1)


def ads(folder):
    sheet = np.zeros((SMALL * 2, SMALL * 3, 3), np.float32)
    for k, ad in enumerate((ramen, leap, rocker, can, sign, carrot)):
        x, y = k % 3 * SMALL, k // 3 * SMALL
        sheet[y:y + SMALL, x:x + SMALL] = finish(ad(folder))
    out = ROOT / 'src/assets/textures/cyber-ads-hare.webp'
    Image.fromarray((sheet * 255 + 0.5).astype(np.uint8)).save(out, quality=88, method=6)
    print(out.name, out.stat().st_size // 1024, 'KB')


# 切り抜き：書き出す高さと、元の絵。同じ組の絵は、同じ枠で切る（重ねたり、入れ替えたりするため）
CUTS = {
    'rocker-sit': (680, {'rocker-sit-away': 'sit-away', 'rocker-sit-look': 'sit-look'}),
    'rocker-squat': (600, {'rocker-squat-away': 'squat-away', 'rocker-squat-look': 'squat-look'}),
    'vendor': (1180, {'cut-vendor': 'vendor'}),
    'can': (150, {'cut-can-body': 'can-body', 'cut-can-end': 'can-end'}),
}


def rocker_seat(size=(760, 1000), eye=(1.15, -7.0, 1.75), aim=(0.02, -0.12, 0.72), lens=76):
    """兔の、板に触れる所（尻の真下。make_rocker.py の z = 0）が、絵のどこに写るか"""
    way = np.array(aim, float) - eye
    way /= np.linalg.norm(way)
    side = np.cross(way, (0, 0, 1))
    side /= np.linalg.norm(side)
    to = np.array((0, -0.10, 0.0)) - eye
    f = lens / 36 * max(size) / (to @ way)
    return size[0] / 2 + to @ side * f, size[1] / 2 - to @ np.cross(side, way) * f


def cutouts(folder):
    """余白を切り、まわりの色を透けた所へ広げずに、webp にする。部品の側で使う、枠の中の場所も書き出す"""
    out = ROOT / 'src/assets/scenes/cyber'
    out.mkdir(parents=True, exist_ok=True)
    for group, (tall, files) in CUTS.items():
        images = {name: Image.open(folder / f'{source}.png').convert('RGBA') for source, name in files.items()}
        boxes = [im.getchannel('A').point(lambda v: 255 * (v > 6)).getbbox() for im in images.values()]
        l, t, r, b = min(x[0] for x in boxes), min(x[1] for x in boxes), max(x[2] for x in boxes), max(x[3] for x in boxes)
        wide = round((r - l) * tall / (b - t))
        for name, im in images.items():
            im = im.crop((l, t, r, b)).resize((wide, tall), Image.LANCZOS)
            if group == 'vendor':
                # ネオンの色が、黄色い板の上で白く抜けないように、色を濃くする
                im = Image.merge('RGBA', (*ImageEnhance.Color(im.convert('RGB')).enhance(1.32).split(), im.getchannel('A')))
            im.save(out / f'{name}.webp', quality=88, method=6)
            print(name, im.size, (out / f'{name}.webp').stat().st_size // 1024, 'KB')
        spot = lambda x, y: (round((x - l) / (r - l), 4), round((y - t) / (b - t), 4))
        if group.startswith('rocker'):
            print('  seat', spot(*rocker_seat()))
        if group == 'vendor':
            fl, ft, fr, fb = json.loads((folder / 'cut-vendor.json').read_text())['face']
            print('  face', *spot(fl, ft), *spot(fr, fb))


if __name__ == '__main__':
    where, *jobs = sys.argv[1:]
    for job in jobs or ['ads', 'cutouts']:
        {'ads': ads, 'cutouts': cutouts}[job](Path(where))
