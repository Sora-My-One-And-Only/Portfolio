"""
ゼルダの世界の雲を作る（その場の計算だけ。絵も写真も使わない）。章ごとに空の時刻が違うので、形だけを作り、色はサイトの側（src/lib/stage/zelda/sky.ts）で付ける。
  赤＝右上からの光、緑＝うしろからの光（逆光の縁）、青＝空の明るさ、透明度＝濃さ。
積雲は、丸屋根の上に小さな丸屋根を何段も重ねた形で、丸屋根 1 つずつに、明るい面と陰の面がある（なめらかな霧のかたまりにすると、写真の切り抜きに見えた）。
底は、平らに切らずに、ほどけて消える。筋雲は、1 本ずつ引いた、かすれた線の束。
使い方: python scripts/make-zelda-sky.py <書き出す場所> [名前,名前] [細かさ（1 が本番）]
"""
import sys

import numpy as np
from PIL import Image

OUT, ONLY = sys.argv[1], sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else None
FINE = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
ease = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def grow(a, shape):
    """小さな乱数の箱を、なめらかに引きのばす"""
    for axis, n in enumerate(shape):
        m = a.shape[axis]
        x = np.linspace(0, m - 1.0001, n)
        i = x.astype(int)
        f = (x - i).astype(np.float32)
        f = (f * f * (3 - 2 * f)).reshape([-1 if k == axis else 1 for k in range(a.ndim)])
        a = np.take(a, i, axis) * (1 - f) + np.take(a, i + 1, axis) * f
    return a


def noise(rng, shape, cells, octaves=4, keep=0.52):
    out, weight, total = np.zeros(shape, np.float32), 1.0, 0.0
    for o in range(octaves):
        size = [min(s, max(1, round(c * 2 ** o))) + 2 for c, s in zip(cells, shape)]
        out += weight * grow(rng.random(size, dtype=np.float32), shape)
        total += weight
        weight *= keep
    return out / total


def soften(a, r):
    """なめらかにする（r は画素）"""
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None], np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (fx * fx + fy * fy)), a.shape).astype(np.float32)


def pile(rng, heads, levels):
    """heads は、いちばん大きな丸屋根（x, 高さ, 奥行き, 半径）。その上の面に、ひと回り小さな丸屋根を、何段も重ねる"""
    out, layer = list(heads), list(heads)
    for many, small, low in levels:
        above = []
        for x, y, z, r in layer:
            for _ in range(many):
                a, up = rng.uniform(0, 2 * np.pi), rng.uniform(low, 1.0)
                flat, k = np.sqrt(1 - up * up), r * small * rng.uniform(0.72, 1.22)
                # 手前と上に多く、うしろには、ほとんど置かない
                above.append((x + np.cos(a) * flat * r * 0.96, y + up * r * 0.90, z + (np.sin(a) * 0.5 - 0.42) * flat * r * 1.1, k))
        out += above
        layer = above
    return out


def cumulus(name, seed, w, h, deep, heads, base, levels=((6, 0.58, -0.15), (5, 0.54, -0.30)), melt=0.16, squash=1.0, edge=0.040, quality=80):
    """積雲。座標は、縦が 0（下）〜1（上）、横が -w/h/2〜w/h/2"""
    rng = np.random.default_rng(seed)
    w, h, deep = (int(round(n * FINE / 2)) * 2 for n in (w, h, deep))
    wide = w / h
    Y, X = np.linspace(1, 0, h, dtype=np.float32), np.linspace(-wide / 2, wide / 2, w, dtype=np.float32)
    balls = pile(rng, heads(rng) if callable(heads) else heads, levels)
    thick = max(abs(z) + r for _, _, z, r in balls) * 1.06
    Z = np.linspace(-thick, thick, deep, dtype=np.float32)
    field = np.full((deep, h, w), -0.5, np.float32)
    for px, py, pz, r in balls:
        R = r * 1.5
        i0, i1 = np.searchsorted(-Y, (-(py + R / squash), -(py - R / squash)))
        j0, j1 = np.searchsorted(X, (px - R, px + R))
        k0, k1 = np.searchsorted(Z, (pz - R, pz + R))
        if i1 <= i0 or j1 <= j0 or k1 <= k0:
            continue
        d = np.sqrt((X[None, None, j0:j1] - px) ** 2 + ((Y[None, i0:i1, None] - py) * squash) ** 2 + (Z[k0:k1, None, None] - pz) ** 2)
        part = field[k0:k1, i0:i1, j0:j1]
        # 中が正、外が負の、面までの近さ。となりの丸屋根とは、くぼみを残してつなぐ
        np.maximum(part, r - d, out=part)
    lumps = noise(rng, field.shape, (deep / h * 9, 9, 9 * wide), 3, 0.50)
    field += (lumps - 0.5) * 0.070
    drift = noise(rng, (h, w), (4, 5 * wide), 4, 0.55)
    # 底：まっすぐに切らず、むらのまま、ほどけて消える
    fade = ease(base - melt * 0.35, base + melt, Y[:, None] + (drift - 0.5) * melt * 1.5)
    side = ease(0, 0.06, (wide / 2 - np.abs(X))[None]) * ease(0, 0.04, 1 - Y)[:, None]
    step = 2 * thick / deep
    dens = np.clip(field / edge, 0, 1) * (fade * side)[None] * (step * 26)
    # 右上の、少し手前からの光。1 段下りるごとに、左と奥へずれる
    sun, run, ax, az = np.empty_like(dens), np.zeros((deep, w), np.float32), 0.0, 0.0
    for i in range(h):
        sun[:, i] = run
        run += dens[:, i]
        ax -= 0.72
        az += 0.34 * (1 / h) / step
        ix, iz = int(round(ax)), int(round(az))
        if ix:
            run = np.roll(run, ix, 1)
            ax -= ix
        if iz:
            run = np.roll(run, iz, 0)
            run[:iz] = 0
            az -= iz
    sun = np.exp(-sun * 0.055 / FINE * 340 / h * FINE)
    way = np.array([0.56, 0.66, -0.50])
    way /= np.linalg.norm(way)
    seen, red, blue, green, alpha = np.ones((h, w), np.float32), *np.zeros((4, h, w), np.float32)
    behind = dens[::-1].cumsum(0)[::-1]
    for k in range(deep):
        a = 1 - np.exp(-dens[k])
        if a.max() < 1e-4:
            continue
        part = seen * a
        gz = (field[min(deep - 1, k + 3)] - field[max(0, k - 3)]) / (6 * step)
        here = soften(np.maximum(field[k], -0.06), 0.016 * h)
        gy, gx = -np.gradient(here, 1 / h, axis=0), np.gradient(here, 1 / h, axis=1)
        size = np.sqrt(gx * gx + gy * gy + gz * gz) + 0.12
        # 外へ向く向き＝近さの下り坂
        face = -(gx * way[0] + gy * way[1] + gz * way[2]) / size
        red += part * np.clip(0.40 + 0.72 * face, 0, 1) * (0.14 + 0.86 * sun[k])
        blue += part * np.clip(0.52 - 0.48 * gy / size, 0, 1)
        green += part * np.exp(-behind[k] * 0.50)
        alpha += part
        seen *= 1 - a
    safe = np.maximum(alpha, 1e-4)
    red, green, blue = red / safe, green / safe, blue / safe
    green = np.clip(green * 0.8 + (1 - alpha) * 0.7, 0, 1)
    # 底に近い所は、空に溶けて、明るさの差も消える
    low = ease(base + melt * 1.6, base - melt * 0.2, Y)[:, None]
    red, blue = red * (1 - 0.35 * low), blue * (1 - low * 0.4) + 0.72 * low * 0.4
    save(name, red, green, blue, alpha, quality)


def save(name, red, green, blue, alpha, quality):
    rgba = np.clip(np.stack([red, green, blue, alpha], -1), 0, 1)
    file = f'{OUT}/{name}.webp'
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA').save(file, quality=quality, alpha_quality=88, method=6, exact=True)
    import os
    print(name, rgba.shape[1], 'x', rgba.shape[0], os.path.getsize(file) // 1024, 'kB')


def wisps(name, seed, w, h, tufts, quality=76):
    """筋雲：風に引かれた細い線の束。1 本ごとに、濃さ・長さ・かすれが違い、先が、はね上がる"""
    rng = np.random.default_rng(seed)
    W, H = int(w * FINE), int(h * FINE)
    ink = np.zeros((H, W), np.float32)
    for cx, cy, long, tall, lean, many in tufts:
        for _ in range(int(many)):
            n = 260
            t = np.linspace(0, 1, n)
            v = rng.normal(0, 0.34)
            start, size = rng.uniform(-0.22, 0.30), rng.uniform(0.35, 1.0)
            x = cx + (start + t * size) * long
            # はじめは、はね上がり、あとは、ゆるく下りながら流れる
            y = cy + v * tall * (0.30 + 0.70 * t) + lean * (t * size + start) * long + tall * 0.55 * np.exp(-((start + t * size + 0.20) / 0.16) ** 2) + 0.012 * np.sin(t * 7 + v * 9)
            dark = rng.uniform(0.25, 1.0) * np.sin(np.pi * t ** 0.62) ** 1.4 * grow(rng.random(9, dtype=np.float32), (n,)) * np.exp(-v * v * 2.2)
            px, py = x * W, (1 - y) * H
            i, j = np.clip(py.astype(int), 0, H - 2), np.clip(px.astype(int), 0, W - 2)
            np.add.at(ink, (i, j), dark * (1 - (py - i)) * ((px > 0) & (px < W - 1) & (py > 0) & (py < H - 1)))
            np.add.at(ink, (i + 1, j), dark * (py - i) * ((px > 0) & (px < W - 1) & (py > 0) & (py < H - 1)))
    # 細い線・毛束・かすみの、3 つの太さを重ねる
    fine, tuft, haze = (np.maximum(0, soften(ink, r * FINE)) for r in (1.3, 5, 22))
    soft = 0.34 * fine / np.percentile(fine, 99) + 0.44 * tuft / np.percentile(tuft, 99) + 0.34 * haze / np.percentile(haze, 99)
    a = 0.80 * np.clip(soft, 0, 1.15) ** 1.25
    edge = np.minimum.outer(np.minimum(np.linspace(0, 12, H), np.linspace(12, 0, H)), np.minimum(np.linspace(0, 12, W), np.linspace(12, 0, W)))
    a = np.clip(a, 0, 0.92) * ease(0, 1, edge)
    save(name, 0.96 - 0.38 * a, 0.95 - 0.45 * a, 0.90 - 0.2 * a, a, quality)


def tower(rng):
    """入道雲：高さの違う柱が何本か、根もとでくっついて立つ。上の柱ほど、丸屋根が張り出す"""
    out = []
    for x, top, r in ((-0.03, 0.90, 0.150), (0.17, 0.70, 0.125), (-0.20, 0.64, 0.115), (0.31, 0.44, 0.100), (-0.33, 0.40, 0.095), (0.06, 0.52, 0.15), (-0.10, 0.46, 0.15)):
        y = 0.18
        while y < top - r * 1.6:
            k = r * (0.84 + 0.34 * (y / top) ** 2) * rng.uniform(0.86, 1.14)
            out.append((x + rng.normal(0, 0.022), y, rng.normal(0, 0.06), k))
            y += k * 0.80
        out.append((x, top - r, rng.normal(0, 0.04), r * 1.06))
    return out


def along(*heads):
    """横に並ぶ丸屋根を、1 つずつ置く（x, 高さ, 半径）。間を、小さな丸屋根で埋める"""
    def place(rng):
        out = [(x, y, rng.normal(0, r * 0.35), r) for x, y, r in heads]
        for (x, y, r), (x1, y1, r1) in zip(heads, heads[1:]):
            out.append(((x + x1) / 2, min(y, y1) - 0.02, rng.normal(0, 0.05) - 0.04, (r + r1) * 0.36))
        return out
    return place


CLOUDS = {
    'cloud-tower': lambda n: cumulus(n, 7, 760, 800, 220, tower, 0.17, melt=0.20),
    'cloud-heap': lambda n: cumulus(n, 21, 940, 440, 190, along((-0.80, 0.33, 0.10), (-0.58, 0.40, 0.17), (-0.30, 0.52, 0.25), (-0.02, 0.44, 0.20), (0.24, 0.50, 0.22), (0.50, 0.38, 0.16), (0.72, 0.33, 0.11), (0.90, 0.30, 0.06)), 0.24, melt=0.18),
    'cloud-drift': lambda n: cumulus(n, 33, 1000, 340, 160, along((-1.20, 0.34, 0.08), (-0.96, 0.38, 0.14), (-0.66, 0.42, 0.20), (-0.36, 0.38, 0.15), (-0.04, 0.37, 0.12), (0.28, 0.44, 0.21), (0.58, 0.48, 0.24), (0.88, 0.38, 0.16), (1.14, 0.34, 0.10), (1.32, 0.32, 0.05)), 0.27, melt=0.22),
    'cloud-puff': lambda n: cumulus(n, 48, 480, 250, 130, along((-0.56, 0.34, 0.12), (-0.28, 0.44, 0.22), (0.06, 0.40, 0.18), (0.34, 0.37, 0.15), (0.58, 0.32, 0.08)), 0.25, melt=0.20),
    'cloud-bank': lambda n: cumulus(n, 64, 1600, 290, 130, along((-2.55, 0.22, 0.10), (-2.25, 0.28, 0.20), (-1.90, 0.32, 0.23), (-1.55, 0.26, 0.17), (-1.20, 0.30, 0.22), (-0.82, 0.38, 0.27), (-0.42, 0.42, 0.30), (0.0, 0.34, 0.22), (0.36, 0.30, 0.20), (0.74, 0.35, 0.25), (1.12, 0.30, 0.20), (1.46, 0.26, 0.16), (1.82, 0.33, 0.24), (2.20, 0.28, 0.20), (2.52, 0.22, 0.10)), 0.14, melt=0.18),
    'cloud-wisp': lambda n: wisps(n, 5, 1120, 384, ((0.20, 0.44, 0.62, 0.20, 0.10, 90), (0.36, 0.66, 0.50, 0.13, 0.13, 60), (0.56, 0.36, 0.38, 0.12, 0.08, 50), (0.12, 0.24, 0.40, 0.08, 0.09, 34))),
}
for name, make in CLOUDS.items():
    if not ONLY or name in ONLY:
        make(name)
