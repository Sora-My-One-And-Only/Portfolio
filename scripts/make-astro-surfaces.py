"""
宇宙机器人の世界の、星球の地面 3 枚を、くり返しの絵にまとめる：葉の草地（toy-lawn）・丸石（toy-pebbles）・色紙のかけら（toy-flakes）。
どれも、新品のおもちゃのように、きれいなままにする（汚れ・錆び・ざらつきは入れない）。1 つにつき 2 枚：
  base＝色だけ。mat＝赤と緑が面の向き（右・上）、青がすき間の暗さ（1＝明るい）。
草地と丸石は、標志のために GPT が描いた材質から取る。丸石は、絵の端で石が切れると、くり返したときに継ぎ目が見えるので、石を 1 つずつ抜き出して、丸ごと並べ直す。かけらは、ここで 1 枚ずつ重ねて作る。
くり返しの幅（星球の半径を 10 とした長さ）と、色の平均は、table.json に書き足す（着せる側は src/lib/stage/astro/soils.ts）。
使い方: python scripts/make-astro-surfaces.py <標志の second フォルダ>
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from tiling import bytes_of, linear, resized

FROM, OUT = Path(sys.argv[1]) / 'paint/gpt', Path(__file__).resolve().parent.parent / 'src/assets/surfaces/gpt'
LUMA = np.array([.2126, .7152, .0722])
rng = np.random.default_rng(7)


def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seen(path): return np.asarray(Image.open(path).convert('RGB')).astype(np.float64) / 255

def soft(a, r):
    """ぼかす。端は、反対の端へ続ける"""
    def box(a, r):
        for axis in (0, 1):
            n = a.shape[axis]
            s = np.cumsum(np.take(a, np.arange(-r - 1, n + r) % n, axis), axis)
            a = (np.take(s, np.arange(2 * r + 1, n + 2 * r + 1), axis) - np.take(s, np.arange(n), axis)) / (2 * r + 1)
        return a
    for _ in range(3): a = box(a, max(1, round(r * .62)))
    return a

def slopes(high, deep):
    """高さ（0〜1）から、面の向き。deep は、くり返しの幅を 1 としたときの、いちばん高い所"""
    k = deep * high.shape[0] / 2
    x = (np.roll(high, 1, 1) - np.roll(high, -1, 1)) * k
    y = (np.roll(high, -1, 0) - np.roll(high, 1, 0)) * k
    d = np.sqrt(x * x + y * y + 1)
    return x / d, y / d

def save(name, n, base, x, y, shade):
    """2 枚に分けて書き出し、色の平均（光の強さで）を返す"""
    fit = lambda a: np.clip(resized(a, n), 0, 1)
    colour = fit(base)
    bytes_of(colour).save(OUT / f'{name}-base.webp', quality=86, method=6)
    bytes_of(np.stack([fit(x * .5 + .5), fit(y * .5 + .5), fit(shade)], -1)).save(OUT / f'{name}-mat.webp', quality=92, method=6)
    print(name, n, *((OUT / f'{name}-{kind}.webp').stat().st_size // 1000 for kind in ('base', 'mat')), 'KB')
    return [round(float(v), 4) for v in linear(colour).mean((0, 1))]


def lawn():
    """厚い葉が重なった草地"""
    home = FROM / 'toy-lawn'
    high = seen(home / 't-data.png')[..., 0]
    return seen(home / 't-base.png'), *slopes(soft(high, 1.1), .017), step(-.1, .62, high)


def parts(mask):
    """つながった所ごとに番号を付ける（横の帯を、上の行の帯とつないでいく）"""
    up, runs, last = [], [], []
    def find(i): return i if up[i] == i else find(up[i])
    for y in range(mask.shape[0]):
        edge, row = np.flatnonzero(np.diff(np.concatenate([[0], mask[y].view(np.int8), [0]]))), []
        for a, b in zip(edge[::2], edge[1::2]):
            i = len(up); up.append(i); row.append((a, b, i)); runs.append((y, a, b, i))
            for c, d, j in last:
                if c < b and d > a: p, q = find(i), find(j); up[max(p, q)] = min(p, q)
        last = row
    out = np.zeros(mask.shape, np.int32)
    for y, a, b, i in runs: out[y, a:b] = find(i) + 1
    return out

def room(free):
    """すき間の点ごとに、いちばん近い石までの道のり（画素）。端は、反対の端へつながる"""
    n = free.shape[0]
    far = np.where(free, 1e6, 0.)
    off = np.minimum(np.arange(n), n - np.arange(n)) ** 2.
    for _ in range(2):
        far = np.swapaxes(far, 0, 1)
        far = np.min([far[:, (np.arange(n) + d) % n] + off[d % n] for d in range(-26, 27)], 0)
    return np.sqrt(far)

def stones_of(base, high):
    """絵の端で切れていない石を、1 つずつ抜き出す"""
    ids, full, out = parts(high > .24), base.shape[0], []
    for i in np.unique(ids)[1:]:
        ys, xs = np.nonzero(ids == i)
        if ys.size < 120 or min(ys.min(), xs.min()) < 3 or max(ys.max(), xs.max()) > full - 4: continue
        cut = np.s_[ys.min() - 3:ys.max() + 4, xs.min() - 3:xs.max() + 4]
        held = ids[cut] == i
        near = soft(held.astype(float), 2)
        out.append(dict(at=((ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2), held=held, k=step(.3, .62, near), art=base[cut], up=np.where(near > .25, high[cut], 0), size=ys.size))
    return sorted(out, key=lambda s: -s['size'])

def pebbles(n=1040):
    """丸石を敷いた地面。n は、くり返しの幅（元の絵の画素）"""
    base, high = seen(FROM / 'toy-pebbles/base.png'), seen(FROM / 'toy-pebbles/height.png') @ LUMA
    low, top = np.percentile(high, [2, 99.8])
    high = np.clip((high - low) / (top - low), 0, 1)
    stones, edge = stones_of(base, high), (base.shape[0] - n) / 2
    art, up, held = np.ones((n, n, 3)) * np.median(base[high < .05], 0), np.zeros((n, n)), np.zeros((n, n), bool)
    def spot(s, c): return np.ix_(*((int(round(c[k] - s['held'].shape[k] / 2)) + np.arange(s['held'].shape[k])) % n for k in (0, 1)))
    def put(s, c):
        at, k = spot(s, c), s['k']
        art[at] = art[at] * (1 - k[..., None]) + s['art'] * k[..., None]
        up[at] = np.maximum(up[at], s['up'] * k)
        held[at] |= s['held']
    # 大きい石から、元の場所へ置く。重なる石は置かない
    for s in stones:
        c = (s['at'][0] - edge, s['at'][1] - edge)
        if 0 <= c[0] < n and 0 <= c[1] < n and (held[spot(s, c)] & s['held']).sum() <= 4: put(s, c)
    # 空いた所を、収まる石のうち、いちばん大きいもので埋める
    for _ in range(400):
        far = room(~held.reshape(n // 4, 4, n // 4, 4).any((1, 3)))
        y, x = np.unravel_index(far.argmax(), far.shape)
        r = far[y, x] * 4
        if r < 15: break
        grown = soft(held.astype(float), 3) > .02
        tries = ((s, (y * 4 + 2 + dy, x * 4 + 2 + dx)) for s in stones if min(s['held'].shape) <= r * 2.5 for dy, dx in ((0, 0), (8, 0), (-8, 0), (0, 8), (0, -8)))
        best = next(((s, c) for s, c in tries if not (grown[spot(s, c)] & s['held']).any()), None)
        if best: put(*best)
        else: held[np.ix_((y * 4 + np.arange(-6, 7)) % n, (x * 4 + np.arange(-6, 7)) % n)] = True
    return art, *slopes(soft(up, 1.2), .034), .34 + .66 * step(.02, .3, up)


# かけらの色（紫・桃・水色）と、出やすさ
INKS = np.array([[0x9a, 0x80, 0xf6], [0xb4, 0x9d, 0xff], [0xcb, 0xba, 0xff], [0xdf, 0xd5, 0xff], [0xff, 0x9e, 0xd6], [0xff, 0xc4, 0xe6], [0x6f, 0xd9, 0xe4]]) / 255
ODDS = [.2, .3, .2, .1, .08, .05, .07]

def flakes(n=1536, many=1500):
    """色紙のかけらを、下から順に重ねる。1 枚ずつ、少し違う向きに傾いていて、角はまるい"""
    art, x, y, shade = np.ones((n, n, 3)) * INKS[0] * .8, np.zeros((n, n)), np.zeros((n, n)), np.ones((n, n)) * .5
    for _ in range(many):
        r = n * rng.uniform(.021, .044)
        cy, cx = rng.uniform(0, n, 2)
        b = int(r * 1.3) + 12
        gy, gx = np.mgrid[-b:b + 1, -b:b + 1].astype(float)
        at = np.ix_((int(cy) + np.arange(-b, b + 1)) % n, (int(cx) + np.arange(-b, b + 1)) % n)
        sides, turn = rng.integers(4, 7), rng.uniform(0, 7)
        ways = turn + (np.arange(sides) + rng.uniform(-.22, .22, sides)) * 2 * np.pi / sides
        far = np.stack([gx * np.cos(a) + gy * np.sin(a) - r * rng.uniform(.62, .98) for a in ways])
        # 辺までの道のりを、なめらかに合わせて、角をまるくする
        k = 5.5 / r
        edge = np.log(np.exp(np.clip(far * k, -60, 60)).sum(0)) / k
        face = step(.9, -.9, edge)
        rim = step(-r * .22, 0, edge) * face
        lean, down, along = rng.normal(0, .085, 2), np.gradient(edge, axis=0), np.gradient(edge, axis=1)
        shade[at] *= 1 - .62 * np.exp(-np.maximum(edge, 0) / 7.5) * (1 - face)
        ink = INKS[rng.choice(7, p=ODDS)] * rng.uniform(.96, 1.03)
        for layer, new in ((art, np.clip(ink * (1 + .05 * rim[..., None]), 0, 1)), (x, lean[0] + along * rim * .5), (y, lean[1] - down * rim * .5), (shade, np.ones_like(edge))):
            f = face[..., None] if layer.ndim == 3 else face
            layer[at] = layer[at] * (1 - f) + new * f
    return art, x, y, shade


table = json.loads((OUT / 'table.json').read_text('utf-8'))
for name, n, wide, made in (('toy-lawn', 768, 3.2, lawn()), ('toy-pebbles', 640, 7.2, pebbles()), ('toy-flakes', 640, 6.4, flakes())):
    table[name] = {'size': [wide, wide], 'mean': save(name, n, *made)}
(OUT / 'table.json').write_text(json.dumps(dict(sorted(table.items())), indent=1) + '\n', 'utf-8', newline='\r\n')
