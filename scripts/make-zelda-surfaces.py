"""
ゼルダの世界の、岩・石・木・鉄・布・革の表面：標志のために GPT が描いた材質（色・高さ）を、くり返しの絵にまとめる。色は、着せる側（src/lib/stage/zelda/surface.ts）で、物ごとに決める。
  赤＝絵筆の明るさ（0.5 がふつう）、緑・青＝面の向き（右・上）、透明度＝もう 1 つの色の混ざりぐあい。
cliff は崖と山（層になった、うすい岩。透明度は、黄土色のしみ）、ruin は古い塔と石の壁（暗い石。透明度は、こけ）、wood は道しるべ・薪・箱（松の板。木目は横。透明度は、赤みのある年輪）、iron は鍋・箱の金具・鉄の板（槌の跡のある鉄。透明度は、茶色い焼け）。
うさぎには、canvas（体の粗い麻布）、knit（首巻きの毛糸）、hide（長靴と帯の革）。透明度は、どれも、目のすき間や、しわの底。
2 つ目のフォルダを渡すと、凹凸の高さの絵も、そこへ書き出す（岩山の形を作る scripts/scenes/make_crags.py が、絵と同じ凹凸を、形にも付けるのに使う）。
使い方: python scripts/make-zelda-surfaces.py <標志の second フォルダ> [<高さの絵を置くフォルダ>]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from tiling import leaning, linear, resized, whole

FROM, OUT = Path(sys.argv[1]) / 'paint/gpt', Path(__file__).resolve().parent.parent / 'src/assets/scenes/zelda'
# 名前: 元の名前, 元の絵の名前の頭（s- は、もう端と端がつながっている絵）, 一辺の画素, 凹凸の強さ（絵の幅に対する、高低の差）, もう 1 つの色を取り出す式
warm = lambda c: (c[..., 0] - c[..., 2]) / c.mean(-1)
sunken = lambda c: -c.mean(-1)
SETS = {
    'cliff': ('limestone-cream', '', 512, 0.075, warm),
    'ruin': ('shrine-stone', '', 640, 0.10, lambda c: (c[..., 1] - c[..., 0] * 0.94) / c.mean(-1)),
    'wood': ('wood-pine', '', 512, 0.030, warm),
    'iron': ('s3-forged', 's-', 384, 0.040, warm),
    'canvas': ('cloth-canvas', '', 256, 0.016, sunken),
    'knit': ('cloth-knit', '', 224, 0.030, sunken),
    'hide': ('leather-worn', '', 192, 0.018, sunken),
}

def level(a, low=2, high=98):
    """いちばん暗い所と明るい所を、0 と 1 に合わせる"""
    lo, hi = np.percentile(a, (low, high)); return np.clip((a - lo) / (hi - lo), 0, 1)

def even(a, size):
    """大きなむらを取る。くり返したとき、同じ明るい所が並んで見えないように"""
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None], np.fft.rfftfreq(a.shape[1])[None]
    broad = np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * size * 0.16) ** 2 * (fx * fx + fy * fy)), a.shape)
    return a - 0.75 * (broad - a.mean())

for name, (of, head, size, deep, other) in SETS.items():
    base, high = (np.asarray(Image.open(FROM / of / f'{head}{kind}.png').convert(mode)) / 255. for kind, mode in (('base', 'RGB'), ('height', 'L')))
    a = np.concatenate([base, high[..., None]], -1); a = resized(a if head else whole(a), size); way = leaning(np.clip(a[..., 3], np.percentile(a[..., 3], 1), None), deep)
    grey = even(linear(np.clip(a[..., :3], 0, 1)) @ np.array([.30, .55, .15]), size); tone = level(grey); tone = np.clip(tone - tone.mean() + 0.5, 0, 1)
    if len(sys.argv) > 2:
        Image.fromarray((level(a[..., 3], 0.5, 99.8) * 65535).astype(np.uint16)).save(Path(sys.argv[2]) / f'zelda-{name}-high.png')
    out = np.stack([tone, way[..., 0] * .5 + .5, way[..., 1] * .5 + .5, level(other(np.clip(a[..., :3], 0.02, 1)), 4, 99)], -1)
    file = OUT / f'{name}.webp'; Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(file, quality=76, alpha_quality=60, method=6, exact=True, use_sharp_yuv=True)
    print(name, out.shape[:2], file.stat().st_size // 1024, 'kB', 'tone', out[..., 0].mean().round(2), out[..., 0].std().round(2), 'other', out[..., 3].mean().round(2))
