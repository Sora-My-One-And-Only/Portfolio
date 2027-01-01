"""
バイオハザード RE:4 の世界の、かばんの材質：標志のために GPT が描いた、何層も重ねた材質（色・高さ・粗さ。面の向きは、高さから出したもの）を、くり返しの絵にまとめる。
saddle_leather は馬具の革（縁・持ち手・ふた）、aged_brass は曇った真鍮（金具・びょう）、wool_felt は底に張った羊毛の布（灰色にしておき、着せる側で染める）。
そのほかに、布とひも：knit_yarn は毛糸の編み地、twill_wool は杉綾の毛織物、rope_yarn は綱のより糸。どれも灰色で、着せる側で染める。
同じ絵を、サイトの src/assets/surfaces/ と、Blender で下見をするときの <SCENE_ASSETS>/textures/ の両方へ書き出す。大きさは、かばんの縁の 1 mm が、画面で 1〜2 画素になるくらい。
使い方: python scripts/make-rescue-surfaces.py <標志の second フォルダ>
"""
import os
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from tiling import bytes_of, leaning, linear, resized, shown, whole

HERE = Path(__file__).resolve().parent; OUT = HERE.parent / 'src/assets/surfaces'; FROM = Path(sys.argv[1]) / 'paint/gpt'
SEEN = Path(os.environ.get('SCENE_ASSETS', 'D:/Blender-Studies/Portfolio-assets')) / 'textures'
# 名前: 元の名前, 絵ごとの 一辺の画素と画質
SETS = {
    'saddle_leather': ('s3-saddle', dict(diff=(640, 80), nor=(704, 72), rough=(512, 66))),
    'aged_brass': ('s3-brass', dict(diff=(512, 82), nor=(512, 84), rough=(512, 74))),
    'wool_felt': ('s3-felt', dict(diff=(256, 76), nor=(320, 76), rough=(256, 64))),
}
# 名前: 元の名前, 一辺の画素, 凹凸の強さ（絵の幅に対する、いちばん高い所と低い所の差）
WOVEN = {'knit_yarn': ('cloth-knit', 256, 0.030), 'twill_wool': ('cloth-wool', 320, 0.009), 'rope_yarn': ('webbing', 256, 0.022)}
KINDS = dict(diff='base', nor='normal', rough='rough')

def colour(name, im):
    """描かれた色を、かばんの色へ寄せる。革は赤すぎ、真鍮の曇りは銅の赤に見えたので、古い鞍の茶と、真鍮の黄へ"""
    a = linear(np.asarray(im) / 255.)
    if name == 'saddle_leather': return bytes_of(shown(a * np.array([1.10, 1.62, 1.22]) + (a @ np.array([.2126, .7152, .0722]))[..., None] * .10))
    if name == 'aged_brass': return bytes_of(shown(a * np.array([1.02, 1.75, 2.4])))
    grey = a @ np.array([.45, .35, .2]); return bytes_of(shown(np.repeat(np.clip(grey / grey.mean() * .45, 0, 1)[..., None], 3, 2)))

def facing(im):
    """縮めると、面の向きの長さが 1 でなくなるので、そろえ直す"""
    a = np.asarray(im) / 127.5 - 1; return bytes_of(a / np.linalg.norm(a, axis=2, keepdims=True) * .5 + .5)

for name, (of, sizes) in SETS.items():
    (SEEN / name).mkdir(parents=True, exist_ok=True); print(name, end=' ')
    for kind, (size, quality) in sizes.items():
        im = Image.open(FROM / of / f's-{KINDS[kind]}.png').convert('L' if kind == 'rough' else 'RGB').resize((size, size), Image.LANCZOS)
        if kind != 'rough': im = colour(name, im) if kind == 'diff' else facing(im)
        im.save(SEEN / name / f'{kind}.png'); to = OUT / f'{name}-{kind}.webp'; im.save(to, quality=quality, method=6); print(kind, to.stat().st_size // 1024, 'kB', end=' ')
    print()

for name, (of, size, deep) in WOVEN.items():
    (SEEN / name).mkdir(parents=True, exist_ok=True); print(name, end=' ')
    a = whole(np.stack([np.asarray(Image.open(FROM / of / f'{kind}.png').convert('L')) / 255. for kind in ('base', 'height')], -1))
    a = resized(a, size); base, high = a[..., 0], a[..., 1]; way = leaning(high, deep)
    # 糸のすき間は、光が届かないので暗くする
    grey = (linear(base) * .5 + linear(base).mean() * .5) * (.58 + .42 * np.clip(high * 1.5, 0, 1))
    for kind, im, quality in (('diff', bytes_of(shown(grey / grey.mean() * .42)), 74), ('nor', bytes_of(way * .5 + .5), 76), ('rough', bytes_of(1 - .16 * high), 60)):
        im.save(SEEN / name / f'{kind}.png'); to = OUT / f'{name}-{kind}.webp'; (im.convert('RGB') if kind != 'rough' else im).save(to, quality=quality, method=6); print(kind, to.stat().st_size // 1024, 'kB', end=' ')
    print()
