"""
Big Walk の世界の、自然の材質 3 枚を、くり返しの絵にまとめる：粗い粒の花こう岩（granite-coast）・風の跡の付いた砂（sand-shore）・枯れ草の積もった地面（heath-floor）。
原作は、自然だけが写実で、人と建物は 1 色の塗りつぶし。だから、絵を貼るのは、この 3 つだけにする。1 つにつき 2 枚：
  base＝色だけ（影は入っていない）。mat＝赤と緑が面の向き（右・上）、青が高さ（1＝いちばん高い）。
どれも GPT が描いた色と高さから作る。くり返しの幅（m）と、色の平均は、table.json に書き足す（着せる側は src/lib/stage/walk/soil.ts）。
使い方: python scripts/make-walk-surfaces.py <標志の second フォルダ>
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from tiling import bytes_of, calm, leaning, linear, read, resized, shown, whole

FROM, OUT = Path(sys.argv[1]) / 'paint/gpt', Path(__file__).resolve().parent.parent / 'src/assets/surfaces/gpt'
# 砂の絵に描かれた、小石・貝・枯れ草の場所（絵の幅を 1 とした x・y と、半径）。くり返すと、同じ並びに見えるので消し、場面の側で、ばらばらに置く
THINGS = [(.109, .116, .02), (.817, .159, .018), (.69, .219, .022), (.205, .288, .032), (.174, .45, .018), (.757, .594, .022), (.315, .773, .02), (.803, .82, .02)]


def seen(path): return np.asarray(Image.open(path).convert('RGB')).astype(np.float64) / 255
def spread(a): low, top = np.percentile(a, [.3, 99.7]); return np.clip((a - low) / (top - low), 0, 1)

def cleared(a):
    """小さな物を、すぐ横の砂で埋める。a は（縦, 横, 絵の数）"""
    n, out = a.shape[0], a.copy()
    for x, y, r in THINGS:
        cy, cx, b = int(y * n), int(x * n), int(r * n)
        gy, gx = np.mgrid[-b:b + 1, -b:b + 1]
        k = np.clip((1 - np.hypot(gy, gx) / b) * 2.4, 0, 1)[..., None]
        spot = np.s_[cy - b:cy + b + 1, cx - b:cx + b + 1]
        side = b * 2 if cx + b * 3 < n else -b * 2
        near = a[cy - b:cy + b + 1, cx - b + side:cx + b + 1 + side]
        # 明るさの流れは、埋める所のふちに合わせる
        ring = (k[..., 0] < .15)
        out[spot] = out[spot] * (1 - k) + (near - near[ring].mean(0) + a[spot][ring].mean(0)) * k
    return out

def sand():
    """なめらかな面なので、端は、重ねて溶かす（境を縫うと、段に見える）"""
    both = np.concatenate([seen(FROM / 's3-sand-shore/base.png'), seen(FROM / 's3-sand-shore/height.png')[..., :1]], -1)
    both = whole(calm(cleared(both), .05), .16)
    return both[..., :3], spread(both[..., 3])

def sewn(name):
    home = FROM / f's3-{name}'
    return read(home, 'base'), spread(read(home, 'height'))

def rounded(a, floor, rest):
    """まわりより、ずっと暗い（低い）所を、浅くする。floor は、まわりの何割から、rest は、その先をどれだけ残すか"""
    n = a.shape[0]
    mean = np.stack([blurred(a[..., i], n // 24) for i in range(a.shape[-1])], -1) if a.ndim == 3 else blurred(a, n // 24)
    rate = a / np.maximum(mean, 1e-3)
    return mean * np.where(rate < floor, floor - (floor - rate) * rest, rate)

def blurred(a, r):
    """端がつながったまま、四角く 3 回ぼかす"""
    for axis in (0, 1):
        for _ in range(3):
            big = np.cumsum(np.concatenate([np.take(a, range(-r - 1, 0), axis), a, np.take(a, range(r), axis)], axis), axis)
            a = (np.take(big, range(2 * r + 1, big.shape[axis]), axis) - np.take(big, range(0, big.shape[axis] - 2 * r - 1), axis)) / (2 * r + 1)
    return a

def granite():
    """割れ目が、干上がった泥のような黒い網に見えないよう、色も高さも、くぼみを浅くする（原作の岩は、淡い粒の中に、割れ目がかすかに走る）。黄色みも、原作の灰色へ寄せる"""
    base, high = sewn('granite-coast')
    return shown(linear(rounded(base, .80, .30)) * (.97, 1.06, 1.26)), spread(rounded(high, .72, .42))

def save(name, n, deep, base, high):
    colour, high = np.clip(resized(base, n), 0, 1), np.clip(resized(high, n), 0, 1)
    way = leaning(high, deep)
    bytes_of(colour).save(OUT / f'{name}-base.webp', quality=82, method=6)
    bytes_of(np.stack([way[..., 0] * .5 + .5, way[..., 1] * .5 + .5, high], -1)).save(OUT / f'{name}-mat.webp', quality=84, method=6)
    print(name, n, *((OUT / f'{name}-{kind}.webp').stat().st_size // 1000 for kind in ('base', 'mat')), 'KB')
    return [round(float(v), 4) for v in linear(colour).mean((0, 1))]


table = json.loads((OUT / 'table.json').read_text('utf-8'))
# 名前・絵の大きさ・くり返しの幅（m）・いちばん高い所と低い所の差（幅を 1 として）
for name, n, wide, deep, made in (('granite-coast', 768, 3.1, .016, granite()), ('sand-shore', 768, 2.2, .018, sand()), ('heath-floor', 768, 1.7, .016, sewn('heath-floor'))):
    table[name] = {'size': [wide, wide], 'mean': save(name, n, deep, *made)}
(OUT / 'table.json').write_text(json.dumps(dict(sorted(table.items())), indent=1) + '\n', 'utf-8', newline='\r\n')
