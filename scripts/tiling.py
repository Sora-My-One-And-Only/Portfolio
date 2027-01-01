"""
くり返し貼る絵を作るときに、いくつもの台本が使うもの：色の空間の行き来・端と端のつなぎ・高さの絵から面の向きを出す。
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

def leaning(high, deep):
    """高さの絵（正方形。くり返しの絵）から、面の向き。deep は、絵の幅に対する、いちばん高い所と低い所の差"""
    slope = lambda axis: (np.roll(high, -1, axis) - np.roll(high, 1, axis)) / 2 * deep * high.shape[0]
    way = np.stack([-slope(1), slope(0), np.ones_like(high)], -1)
    return way / np.linalg.norm(way, axis=2, keepdims=True)
