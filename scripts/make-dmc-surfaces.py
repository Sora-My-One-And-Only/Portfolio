"""
Devil May Cry 5 の世界の、街の石 2 枚を、くり返しの絵にまとめる：角の取れた石畳（sett-rain）・雨と煤で汚れた外壁の石（stone-soot）。
原作は、実物の写真のような、湿った暗い石の街なので、石の粒・すり減り・煤の筋まで、本物の石のとおりに見せる。1 つにつき 2 枚：
  base＝色だけ（影は入っていない）。mat＝赤と緑が面の向き（右・上）、青が高さ（1＝いちばん高い）。
どちらも GPT が描いた色と高さから作る。くり返しの幅（m）と、色の平均は、table.json に書き足す（着せる側は src/lib/stage/dmc/stone.ts と road.ts）。
使い方: python scripts/make-dmc-surfaces.py <標志の second フォルダ>
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from tiling import bytes_of, calm, leaning, linear, resized, shown, whole

FROM, OUT = Path(sys.argv[1]) / 'paint/gpt', Path(__file__).resolve().parent.parent / 'src/assets/surfaces/gpt'
LUMA = np.array([.2126, .7152, .0722])


def seen(name, kind): return np.asarray(Image.open(FROM / name / f'{kind}.png').convert('RGB')).astype(np.float64) / 255
def both(name): return np.concatenate([calm(seen(name, 'base'), .05), seen(name, 'height')[..., :1]], -1)
def spread(a): low, top = np.percentile(a, [.3, 99.7]); return np.clip((a - low) / (top - low), 0, 1)

def blurred(a, r):
    """端がつながったまま、四角く 3 回ぼかす。a は（縦, 横）"""
    for axis in (0, 1):
        for _ in range(3):
            big = np.cumsum(np.concatenate([np.take(a, range(-r - 1, 0), axis), a, np.take(a, range(r), axis)], axis), axis)
            a = (np.take(big, range(2 * r + 1, big.shape[axis]), axis) - np.take(big, range(0, big.shape[axis] - 2 * r - 1), axis)) / (2 * r + 1)
    return a

def setts():
    """石ごとの色の差は残すが、赤い石だけは、くり返しの目印になるので、まわりの灰色へ寄せる"""
    a = both('s3-setts')
    base, high = linear(a[..., :3]), a[..., 3]
    grey = (base @ LUMA)[..., None]
    red = np.clip((base[..., :1] / np.maximum(base[..., 2:3], 1e-3) - .95) / .35, 0, 1) * np.clip(high[..., None] * 3, 0, 1)
    return shown(base + (grey * (.94, 1.0, 1.10) - base) * (.25 + .65 * red)), spread(high)

def soot():
    """大きな明暗（右上だけが真っ黒など）は、くり返すと目立つので、ならす。細い雨の筋と、煤のふちは残す"""
    a = whole(both('s3-soot-stone'), .16)
    base, high = linear(a[..., :3]), a[..., 3]
    wide = blurred(base @ LUMA, base.shape[0] // 9)
    even = base * ((wide.mean() / wide) ** .72)[..., None]
    grey = (even @ LUMA)[..., None]
    return shown(grey + (even - grey) * .55), spread(high - .8 * (blurred(high, high.shape[0] // 9) - high.mean()))

def save(name, n, deep, base, high):
    colour, high = np.clip(resized(base, n), 0, 1), np.clip(resized(high, n), 0, 1)
    way = leaning(high, deep)
    bytes_of(colour).save(OUT / f'{name}-base.webp', quality=74, method=6)
    bytes_of(np.stack([way[..., 0] * .5 + .5, way[..., 1] * .5 + .5, high], -1)).save(OUT / f'{name}-mat.webp', quality=76, method=6)
    print(name, n, *((OUT / f'{name}-{kind}.webp').stat().st_size // 1000 for kind in ('base', 'mat')), 'KB')
    return [round(float(v), 4) for v in linear(colour).mean((0, 1))]


table = json.loads((OUT / 'table.json').read_text('utf-8'))
# 名前・絵の大きさ・くり返しの幅（m）・いちばん高い所と低い所の差（幅を 1 として）
for name, n, wide, deep, made in (('sett-rain', 1024, 1.2, .030, setts()), ('stone-soot', 1024, 2.6, .006, soot())):
    table[name] = {'size': [wide, wide], 'mean': save(name, n, deep, *made)}
(OUT / 'table.json').write_text(json.dumps(dict(sorted(table.items())), indent=1) + '\n', 'utf-8', newline='\r\n')
