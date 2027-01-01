"""
P.T. の世界の材質：標志のために GPT が描いた、何層も重ねた材質（色・高さ・粗さ。すき間の陰りと向きは、高さから出したもの）を、サイトで使う 2 枚にまとめる。
base：色（すき間の陰りを、少し掛けてある）。mat：R・G＝面の向き（y は上向き）、B＝粗さ。
最後に、専用ページのいちばん下に敷く、白い幅木の絵（skirt.webp）を、象牙色の塗料から作る。
使い方: python scripts/make-pt-surfaces.py <標志の second フォルダ>   → assets/worlds/pt/<名前>-{base,mat}.webp, skirt.webp
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent; OUT = HERE.parent / 'src/assets/worlds/pt'; FROM = Path(sys.argv[1]) / 'paint/gpt'
# 名前: 元の名前, 一辺の画素, 凹凸の強さ, 陰りの強さ, 画質
SETS = {'plaster': ('s3-plaster', 1200, 1.0, .7, 84), 'ivory': ('s3-paint-ivory', 1024, 1.0, .6, 84), 'mahogany': ('s3-mahogany', 1024, 1.2, .5, 84), 'brass': ('s3-brass', 512, 1.2, .4, 84), 'satin': ('s3-satin', 512, 1.3, .3, 84)}
def read(name, kind):
    a = np.asarray(Image.open(FROM / name / f's-{kind}.png')).astype(np.float32); return a / (65535 if a.max() > 255 else 255)
def fit(a, n):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); return im if im.width == n else im.resize((n, n), Image.LANCZOS)
for name, (of, n, bump, pit, q) in SETS.items():
    base, nor, rough, ao = read(of, 'base')[..., :3], read(of, 'normal')[..., :3] * 2 - 1, read(of, 'rough'), read(of, 'ao'); rough, ao = [a if a.ndim == 2 else a[..., 0] for a in (rough, ao)]
    xy = nor[..., :2] * bump; xy = xy / np.maximum(1, np.hypot(xy[..., 0], xy[..., 1]) / .98)[..., None]
    print(name, 'rough', rough.min().round(2), rough.mean().round(2), rough.max().round(2), 'mean', (base ** 2.2).mean((0, 1)).round(3), 'slope', np.abs(xy).mean().round(3), end=' ')
    for a, kind, k in ((base * np.clip(1 - pit * (1 - ao), 0, 1)[..., None], 'base', q), (np.concatenate([xy * .5 + .5, rough[..., None]], -1), 'mat', q + 4)):
        p = OUT / f'{name}-{kind}.webp'; fit(a, n).save(p, quality=k, method=6, use_sharp_yuv=True); print(kind, p.stat().st_size // 1024, 'kB', end=' ')
    print()

# 幅木：断面（m。壁からの厚みと、床からの高さ）に、塗料を横向きに着せ、上の吊り灯りの光を当てる。横は、つなぎ目なしでくり返せる
LINE = [(.026, 0), (.026, .146), (.034, .149), (.034, .158), (.023, .161), (.023, .166), (.027, .171), (.026, .178), (.018, .190), (.010, .206), (.007, .213), (.015, .216), (.015, .225), (.008, .230), (0, .232)]; WIDE, HIGH, TILE, SKIP = 1024, 128, 512, 300 # SKIP：塗料の垂れた筋の、ない所から取る
paint = [np.tile(np.rot90(np.asarray(Image.open(OUT / f'ivory-{kind}.webp').resize((TILE, TILE), Image.LANCZOS)).astype(np.float32) / 255), (1, WIDE // TILE, 1))[SKIP:SKIP + HIGH] for kind in ('base', 'mat')]
y = (1 - (np.arange(HIGH * 4) + .5) / (HIGH * 4)) * .232; out = np.interp(y, [b for a, b in LINE], [a for a, b in LINE]); lean = -np.gradient(out, y); up = lean / np.hypot(lean, 1)
# すぐ上に物が張り出している所ほど、上からの光が届かない
pit = np.array([1 - .75 * max(0, max(((out[:i] - out[i]) / np.maximum(y[:i] - y[i], .0015)).max(initial=0), 0) / (1 + max(((out[:i] - out[i]) / np.maximum(y[:i] - y[i], .0015)).max(initial=0), 0))) for i in range(len(y))])
up, pit = [a.reshape(HIGH, 4).mean(1)[:, None] for a in (up, pit)]; bump = paint[1][..., :2] * 2 - 1
tilt = np.clip(up + bump[..., 0] * .5, -1, 1); lit = np.clip(tilt * 1.15 + np.sqrt(np.clip(1 - tilt ** 2, 0, 1)) * .52, .03, None) * pit; fall = np.linspace(1, .42, HIGH)[:, None]
one = (paint[0] ** 2.2) * (lit * fall)[..., None] * np.array([1.0, .84, .58]) * .34; one = np.clip(one, 0, 1) ** (1 / 2.2); p = OUT / 'skirt.webp'
Image.fromarray((one * 255 + .5).astype(np.uint8)).save(p, quality=86, method=6, use_sharp_yuv=True); print('skirt', one.mean((0, 1)).round(3), p.stat().st_size // 1024, 'kB')
