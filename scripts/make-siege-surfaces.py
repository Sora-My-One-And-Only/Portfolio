"""
レインボーシックス シージの世界の、建物の質感 2 枚を、くり返しの絵にまとめる：古い外壁のれんがの肌（brick-town）・部屋の壁の塗り（room-paint）。
原作は、写真のような、ふだんの部屋なので、れんがは焼きむらと欠けまで本物の肌にし、部屋の壁は、しみも、はがれもない、静かな塗りのままにする。1 つにつき 2 枚：
  base＝色だけ（影は入っていない）。mat＝赤と緑が面の向き（右・上）、青が高さ（1＝いちばん高い）。
れんがの絵には、目地も、れんがの形もない。1 つ 1 つの形と目地は、その場で計算し、れんがごとに、この絵の別の所を切り取って着せる（src/lib/stage/siege/masonry.ts）ので、どれだけ広い壁でも、同じ模様が並ばない。
どちらも GPT が描いた色と高さから作る。くり返しの幅（m）と、色の平均は、table.json に書き足す。
使い方: python scripts/make-siege-surfaces.py <標志の second フォルダ>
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

def brick():
    """焼きむらは残すが、大きな明暗だけは、半分ほどならす（れんがごとの明るさは、着せる側で付けるため）"""
    a = whole(both('s3-city-brick'), .12)
    base, high = linear(a[..., :3]), a[..., 3]
    wide = blurred(base @ LUMA, base.shape[0] // 9)
    return shown(base * ((wide.mean() / wide) ** .5)[..., None]), spread(high - .7 * (blurred(high, high.shape[0] // 9) - high.mean())), a.shape[0]

def paint():
    """色は、ほとんど平ら。こすれた跡と、塗り直した所だけが見えるように、平均からの差を、少しだけ強める"""
    a = whole(both('s3-room-paint'), .12)
    base, high = a[..., :3].mean(-1), a[..., 3]
    even = base - (blurred(base, base.shape[0] // 8) - base.mean()) * .5
    return np.repeat((even.mean() + (even - even.mean()) * 2.2)[..., None], 3, -1), spread(high - .6 * (blurred(high, high.shape[0] // 9) - high.mean())), a.shape[0]

def save(name, n, deep, base, high, quality):
    """細かすぎる粒は、画面では 1 画素より小さくて見えず、絵を重くするだけなので、ならしておく。欠けと、くぼみのふちは残す"""
    colour, high = np.clip(resized(base, n), 0, 1), np.clip(resized(high, n), 0, 1)
    for _ in range(2): high = calm(high[..., None], .16)[..., 0]
    way = leaning(high, deep)
    bytes_of(colour).save(OUT / f'{name}-base.webp', quality=quality, method=6)
    bytes_of(np.stack([way[..., 0] * .5 + .5, way[..., 1] * .5 + .5, high], -1)).save(OUT / f'{name}-mat.webp', quality=quality, method=6)
    print(name, n, *((OUT / f'{name}-{kind}.webp').stat().st_size // 1000 for kind in ('base', 'mat')), 'KB')
    return [round(float(v), 4) for v in linear(colour).mean((0, 1))]


table = json.loads((OUT / 'table.json').read_text('utf-8'))
# 名前・絵の大きさ・描いたときの 1 辺（m）・いちばん高い所と低い所の差（幅を 1 として）・保存の質
for name, n, wide, deep, made, quality in (('brick-town', 512, .90, .012, brick, 76), ('room-paint', 512, 2.4, .0035, paint, 74)):
    base, high, cut = made()
    drawn = Image.open(FROM / {'brick-town': 's3-city-brick', 'room-paint': 's3-room-paint'}[name] / 'base.png').width
    size = round(wide * cut / drawn, 3)
    table[name] = {'size': [size, size], 'mean': save(name, n, deep, base, high, quality)}
(OUT / 'table.json').write_text(json.dumps(dict(sorted(table.items())), indent=1) + '\n', 'utf-8', newline='\r\n')
