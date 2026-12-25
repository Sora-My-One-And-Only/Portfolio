"""
撮った場面（kit.film の .npz）を仕上げて、サイトに置く絵（色と奥行き）にする。撮り直さずに、霧・にじみ・色を何度でも試せる。

かすみ（haze）: 遠いほど、低いほど濃い。にじみ（bloom）: 明るい所だけを、広くぼかして足す。
色は、映画のフィルムのように、明るい所をなだらかに抑えて、画面の明るさにする。
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

LUMA = np.array([0.2126, 0.7152, 0.0722])


def rays(size, turn, lens, shift):
    """画素ごとの、カメラから見た向き（長さは、奥行き 1 あたり）"""
    w, h = size
    x = ((np.arange(w) + 0.5) / w - 0.5 + shift[0]) * 36 / lens
    y = (0.5 - (np.arange(h) + 0.5) / h) * h / w * 36 / lens + shift[1] * 36 / lens
    X, Y = np.meshgrid(x, y)
    return np.stack([X, Y, -np.ones_like(X)], -1) @ turn.T


def soften(x, r):
    """広いぼかし。小さくしてからぼかして、元の大きさへ戻す"""
    h, w = x.shape[:2]
    k = max(1, int(r / 6))
    small = x[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k, -1).mean((1, 3))
    s = r / k
    t = np.arange(-int(3 * s) - 1, int(3 * s) + 2)
    g = np.exp(-t * t / (2 * s * s))
    g /= g.sum()
    for axis in (0, 1):
        pad = [(len(t) // 2,) * 2 if a == axis else (0, 0) for a in range(3)]
        small = np.apply_along_axis(lambda v: np.convolve(v, g, 'valid'), axis, np.pad(small, pad, 'edge'))
    return np.stack([np.asarray(Image.fromarray(small[..., i].astype(np.float32)).resize((w, h), Image.BICUBIC)) for i in range(small.shape[2])], -1)


def film_curve(x):
    """ACES に近い、明るい所のなだらかな抑え方。色が白へ抜けるとき、隣の色へも少し漏らす"""
    a = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
    b = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
    v = x @ a.T
    v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081)
    return np.clip(v @ b.T, 0, 1)


def develop(raw, look):
    data = np.load(raw)
    c, z = data['colour'].astype(np.float64), data['depth'].astype(np.float64)
    alpha, c = c[..., 3:], np.maximum(c[..., :3], 0)
    h, w = z.shape
    way = rays((w, h), data['turn'], float(data['lens'][0]), data['lens'][1:])
    far = z[..., None] * np.linalg.norm(way, axis=-1, keepdims=True)
    if 'veil' in data:
        # 透ける物の後ろでは「もや」の値がばらつくので、まわりの奥行きの範囲に収める
        near = np.stack([np.roll(far, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)])
        far = np.clip(data['veil'].astype(np.float64)[..., None], near.min(0) * 0.98, near.max(0) * 1.02)
    for colour, thick, floor, fall, *rest in look.get('haze', []):
        # 高さで薄くなる霧の、目から物までの濃さの合計
        up, eye = way[..., 2:] / np.linalg.norm(way, axis=-1, keepdims=True) * far, data['eye'][2] - floor
        up = np.clip(up, -1e5, 1e5)
        rate = np.where(np.abs(up) > 1e-3, (1 - np.exp(-np.clip(up / fall, -60, 60))) / np.where(np.abs(up) > 1e-3, up / fall, 1), 1.0)
        amount = 1 - np.exp(-np.clip(thick * math.exp(-eye / fall) * np.minimum(far, rest[0] if rest else 1e6) * rate, 0, 60))
        c = c * (1 - amount) + np.array(colour) * amount
    for (x, y), colour, wide, power in look.get('glows', []):
        X, Y = np.meshgrid((np.arange(w) + 0.5) / w, (np.arange(h) + 0.5) / h * h / w)
        c = c + np.array(colour) * (np.exp(-np.hypot(X - x, Y - y * h / w) / wide) * power)[..., None]
    c = c * 2 ** look.get('exposure', 0.0)
    strength, edge = look.get('bloom', (0.0, 1.0))
    if strength:
        bright = c * np.clip((c @ LUMA - edge) / max(edge, 0.2), 0, 1)[..., None]
        bright = np.minimum(bright, 24)
        for r, part in ((w / 260, 0.45), (w / 80, 0.33), (w / 22, 0.22)):
            c = c + soften(bright, r) * part * strength
    c = c * np.array(look.get('tint', (1, 1, 1)))
    c = film_curve(c * look.get('gain', 1.0))
    grey = (c @ LUMA)[..., None]
    c = grey + (c - grey) * look.get('colour', 1.0)
    low, high = np.array(look.get('shadow', (0, 0, 0))), np.array(look.get('light', (0, 0, 0)))
    c = c + low * (1 - grey) ** 3 + high * grey ** 2
    c = np.clip(c, 0, 1)
    c = np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
    c = c + (c - 0.5) * look.get('contrast', 0.0) * (1 - np.abs(c * 2 - 1))
    X, Y = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h))
    c = c * (1 - look.get('corner', 0.0) * np.clip((X ** 2 + Y ** 2) / 2, 0, 1) ** 1.2)[..., None]
    # なめらかな空が縞にならないよう、見えないほどのゆらぎを足してから 8 ビットにする
    c = c + (np.random.default_rng(1).random((h, w, 1)) - 0.5) / 255
    picture = Image.fromarray((np.clip(c, 0, 1) * 255 + 0.5).astype(np.uint8))
    if look.get('clear'):
        picture.putalpha(Image.fromarray((np.clip(alpha[..., 0], 0, 1) * 255).astype(np.uint8)))
    near, end = look.get('near') or float(np.percentile(z, 1)), look.get('far', 400.0)
    close = np.clip((1 / np.maximum(z, 1e-3) - 1 / end) / (1 / near - 1 / end), 0, 1)
    depth = Image.fromarray((close * 255).astype(np.uint8)).resize((768, round(768 * h / w)), Image.LANCZOS)
    # 手前の物の縁は、少し太らせる。ずらしたときに、縁がうしろへ引きずられないため
    return picture, depth.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6))


if __name__ == '__main__':
    raw, look, out = sys.argv[1:4]
    size = int(sys.argv[4]) if len(sys.argv) > 4 else None
    picture, depth = develop(raw, json.loads(look))
    if size:
        picture = picture.resize((size, round(size * picture.height / picture.width)), Image.LANCZOS)
    picture.save(out, quality=84, method=6)
    depth.save(Path(out).with_name(Path(out).stem + '-depth.webp'), quality=80, method=6)
    print('SAVED', out, picture.size)
