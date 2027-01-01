"""
くり返し貼る絵を作るときに、いくつもの台本が使うもの：色の空間の行き来・端と端のつなぎ・ざらつきのならし・高さの絵から面の向きを出す。
"""
import numpy as np
from PIL import Image


def linear(a): return np.where(a > .04045, ((a + .055) / 1.055) ** 2.4, a / 12.92)
def shown(a): return np.where(a > .0031308, 1.055 * np.clip(a, 0, 1) ** (1 / 2.4) - .055, a * 12.92)
def bytes_of(a): return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))

def resized(a, size):
    """数の並びのまま、大きさを変える。a は（縦, 横[, 絵の数]）"""
    one = lambda b: np.asarray(Image.fromarray(b.astype(np.float32)).resize((size, size), Image.LANCZOS))
    return one(a) if a.ndim == 2 else np.stack([one(a[..., k]) for k in range(a.shape[2])], -1)

def whole(a, border=0.07):
    """描かれた材質は、端と端がつながっていない。模様がいちばんよく重なる幅で切り、余りを、反対の端へ重ねて溶かす。a は（縦, 横, 絵の数）で、最後の絵（高さ）で重なりを比べる"""
    for axis in (1, 0):
        a = np.swapaxes(a, 0, 1) if axis == 0 else a
        n = a.shape[1]; b = int(n * border)
        w = min(range(int(n * .70), n - b), key=lambda w: np.abs(a[:, :b, -1] - a[:, w:w + b, -1]).mean())
        k = np.linspace(0, 1, b)[None, :, None]; k = k * k * (3 - 2 * k)
        a = np.concatenate([a[:, w:w + b] * (1 - k) + a[:, :b] * k, a[:, b:w]], 1)
        a = np.swapaxes(a, 0, 1) if axis == 0 else a
    return a

def facing(im):
    """面の向きの絵を縮めると、向きの長さが 1 でなくなるので、そろえ直す"""
    a = np.asarray(im) / 127.5 - 1
    return bytes_of(a / np.linalg.norm(a, axis=2, keepdims=True) * .5 + .5)

def leaning(high, deep):
    """高さの絵（正方形。くり返しの絵）から、面の向き。deep は、絵の幅に対する、いちばん高い所と低い所の差"""
    slope = lambda axis: (np.roll(high, -1, axis) - np.roll(high, 1, axis)) / 2 * deep * high.shape[0]
    way = np.stack([-slope(1), slope(0), np.ones_like(high)], -1)
    return way / np.linalg.norm(way, axis=2, keepdims=True)

def calm(a, little):
    """小さなざらつきだけを、ならす。割れ目や、はがれのふちは、くっきり残す。a は（縦, 横, 絵の数）。端は、反対の端へ続ける"""
    near = sum(np.roll(a, (i, j), (0, 1)) * k for i, j, k in ((0, 0, .25), (1, 0, .125), (-1, 0, .125), (0, 1, .125), (0, -1, .125), (1, 1, .0625), (-1, 1, .0625), (1, -1, .0625), (-1, -1, .0625)))
    d = a - near
    k = np.clip(np.abs(d).max(-1, keepdims=True) / little, 0, 1)
    return near + d * k * k


def read(home, kind):
    """1 枚を 0〜1 の数で読む。まとめ方の古い組（t-）は、高さと粗さが、1 枚の赤と緑に入っている"""
    if (home / 's-base.png').exists():
        a = np.asarray(Image.open(home / f's-{kind}.png')).astype(np.float64)
        return a / (65535 if kind == 'height' else 255)
    if kind == 'base':
        return np.asarray(Image.open(home / 't-base.png').convert('RGB')) / 255
    return np.asarray(Image.open(home / 't-data.png').convert('RGB'))[..., dict(height=0, rough=1)[kind]] / 255

def painted(seen):
    """はげて錆びた灰色の塗りの絵で、塗りの残っている所（1〜0）。さびは色付き、塗りは灰色なので、色の濃さで分ける（サイトの lib/stage/clad.ts も、同じ式）"""
    light = linear(seen)
    return 1 - np.clip(((light.max(-1) - light.min(-1)) / light.max(-1).clip(0.001) - 0.18) / 0.37, 0, 1)
