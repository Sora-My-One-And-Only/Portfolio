"""
ELDEN RING の世界の絵をまとめる。絵の元は、どれも Blender の自作：
  scripts/scenes/ring_land.py → ring_paint.py（場面。vista rest gate floor tree vista-tall の png と -map.png）
  scripts/scenes/ring_map.py（地図。map.png と map-ink.png）・ring_runes.py（大きな輪の印。rune-*.png）
使い方: python -X utf8 scripts/make-ring-art.py 元の絵のフォルダ [作り直す場面の名前…（書かなければ、ぜんぶ。den は、まぼろしの壁の奥）]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

source, wanted = Path(sys.argv[1]), sys.argv[2:]
out = Path(__file__).resolve().parent.parent / 'src/assets/textures/ring'
out.mkdir(parents=True, exist_ok=True)
SHOTS = ('vista', 'rest', 'gate', 'floor', 'tree', 'vista-tall')


def save(name, image, quality=82, **more):
    image.save(out / f'{name}.webp', quality=quality, method=6, **more)
    print(name, image.size, (out / f'{name}.webp').stat().st_size // 1024, 'KB')


def cloud(w, h, cells, seed, octaves=5, gain=0.55):
    """なめらかなむら（0〜1）。cells は、横と縦の升の数。横は、端と端がつながる"""
    rng, total, amp, most = np.random.default_rng(seed), np.zeros((h, w)), 1.0, 0
    for k in range(octaves):
        a, b = cells[0] << k, cells[1] << k
        grid = rng.random((b + 2, a))
        x, y = np.arange(w) / w * a, np.arange(h) / h * b
        i, j = x.astype(int), y.astype(int)
        s, t = x - i, y - j
        s, t = s * s * (3 - 2 * s), (t * t * (3 - 2 * t))[:, None]
        pick = lambda r, c: grid[r][:, c % a]
        total += amp * ((pick(j, i) * (1 - s) + pick(j, i + 1) * s) * (1 - t) + (pick(j + 1, i) * (1 - s) + pick(j + 1, i + 1) * s) * t)
        most += amp
        amp *= gain
    return total / most


def bow(x, dx, dy):
    """むらを、別のむらで引っぱってゆがめる。升目の跡が消えて、流れる煙の形になる"""
    h, w = x.shape
    i, j = np.mgrid[0:h, 0:w]
    return x[np.clip(i + dy.astype(int), 0, h - 1), (j + dx.astype(int)) % w]


def step(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def picture(rgb, alpha):
    return Image.fromarray((np.clip(np.dstack([rgb, alpha]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


# ---- まぼろしの壁の奥（ring_den.py）：入口の場面に重ねる所だけを切り取る。場所は src/lib/scene/ring-wall.ts の DEN とそろえる ----
DEN = (0.17, 0.10, 0.40, 0.60)
if not wanted or {'gate', 'den'} & set(wanted):
    den = Image.open(source / 'den.png').convert('RGB').resize((2560, 1440), Image.LANCZOS)
    save('den', den.crop([round(v * size) for v, size in zip(DEN, (2560, 1440) * 2)]), 90)

# ---- 場面：色と、奥行き（手前ほど明るい）。光る所と風で揺れる所は、横に 2 枚、場面の順に縦へ並べる ----
shots = [name for name in SHOTS if not wanted or name in wanted]
sheet = Image.new('L', (1280, 360 * len(SHOTS))) if len(shots) == len(SHOTS) else Image.open(out / 'lights.webp').convert('L')
for name in shots:
    save(name, Image.open(source / f'{name}.png').convert('RGB').resize((2560, 1440), Image.LANCZOS), 86)
    maps = Image.open(source / f'{name}-map.png').convert('L')
    w, h = maps.width, maps.height // 3
    deep = ImageOps.invert(maps.crop((0, 0, w, h))).resize((960, 540), Image.LANCZOS)
    # 草の先の細かい段差で絵がちぎれないよう、手前へ少し広げてから、ならす
    save(f'{name}-deep', deep.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.2)).convert('RGB'), 86)
    for k in range(2):
        sheet.paste(maps.crop((0, h * (k + 1), w, h * (k + 2))).resize((640, 360), Image.LANCZOS), (640 * k, 360 * SHOTS.index(name)))
if shots:
    save('lights', sheet.convert('RGB'), 84)
if wanted:
    sys.exit()

# ---- 地図：ふちを紙の地の色へなじませる（画面がどんな形でも、紙がそのまま続くように） ----
PAPER = np.array((201, 176, 124)) / 255
for name in ('map', 'map-ink'):
    art = np.asarray(Image.open(source / f'{name}.png').convert('RGB')).astype(float) / 255
    h, w = art.shape[:2]
    x, y = np.minimum(np.arange(w), np.arange(w)[::-1]) / h, np.minimum(np.arange(h), np.arange(h)[::-1]) / h
    keep = np.minimum(step(x, 0.0, 0.05)[None], step(y, 0.0, 0.05)[:, None])
    # 右の余白には文字を置くので、海の線と小島を消して、紙のしみだけを薄く残す
    keep = keep * (1 - 0.93 * step(np.arange(w) / w, 0.640, 0.675))[None]
    art = PAPER + (art - PAPER) * keep[..., None]
    save(name, Image.fromarray((np.clip(art, 0, 1) * 255 + 0.5).astype(np.uint8)), 84)

# 破れた紙のふち（上の辺。下の辺には、上下を返して使う）
w, h = 2560, 96
rag = (cloud(w, 4, (9, 1), 4, 7, 0.6)[1] - 0.5) * 62 + 44
down = np.arange(h)[:, None] - rag[None]
burn = step(down, 26, 0)[..., None] * (0.55 + 0.45 * cloud(w, h, (14, 1), 9)[..., None])
rgb = PAPER * (1 - burn) + np.array((0.235, 0.145, 0.070)) * burn
save('edge', picture(rgb, step(down, -0.8, 0.8)), 88)

# 墨のにじみ：地図の色が広がる形
n = 640
yy, xx = np.mgrid[0:n, 0:n] / n * 2 - 1
far = np.hypot(xx, yy) + (bow(cloud(n, n, (6, 6), 21, 6, 0.62), (cloud(n, n, (5, 5), 22) - 0.5) * 160, (cloud(n, n, (5, 5), 23) - 0.5) * 160) - 0.5) * 0.62
save('blot', picture(np.ones((n, n, 3)), step(far, 0.86, 0.60) * step(np.maximum(abs(xx), abs(yy)), 1.0, 0.86)), 88)

# 金色の霧：ページの入れ替わりに、下から立ちのぼる。横は、くり返しても継ぎ目が出ない
w, h = 1600, 900
v = np.linspace(0, 1, h)[:, None]
pull = [(cloud(w, h, (4, 3), 40 + k, 4) - 0.5) * 420 for k in range(4)]
veil = bow(cloud(w, h, (4, 3), 31, 7, 0.55), pull[0], pull[1])
veil = bow(veil, pull[2] * 0.6, pull[3] * 0.6)
thick = step(v + (veil - 0.5) * 0.95, 0.10, 0.52) * step(1.0 - v + (veil - 0.5) * 0.95, 0.10, 0.52)
lit = step(veil, 0.30, 0.72)[..., None]
save('mist', picture(np.array((0.250, 0.160, 0.055)) * (1 - lit) + np.array((0.80, 0.555, 0.215)) * lit, thick).filter(ImageFilter.GaussianBlur(1.6)), 82)

for name in ('intro', 'qa', 'playlog', 'skills'):
    save(f'rune-{name}', Image.open(source / f'rune-{name}.png'), 86)
