"""
島の芝（turf.webp）。短く刈った草を 1 株ずつ、上から並べた、つなぎ目のない 1 枚（2.8 m 四方）。
R・G = 面の向き（128 が真上）、B = 明るさ（葉の重なりの陰りと、葉ごとの濃さ。色は、ページの中で、季節に合わせて付ける）。

使い方: python scripts/make-forest-turf.py [--out src/assets/worlds/forest]
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

SIDE, PIXELS, OVER, TAU = 2.8, 1024, 2, np.pi * 2                 # 1 枚の広さ（m）・画素・細かく描いてから縮める倍率


def blades(rng):
    """株ごとに、まわりへ開いた葉。株は、少しずらした升目に置く"""
    step = 0.115
    n = round(SIDE / step)
    step = SIDE / n
    out = []
    for j in range(n):
        for i in range(n):
            cx, cy = (i + (j % 2) * 0.5 + rng.uniform(-0.36, 0.36)) * step, (j + rng.uniform(-0.36, 0.36)) * step
            many, spin, base, tone = rng.integers(8, 12), rng.uniform(0, TAU), rng.uniform(0, 0.05), rng.uniform(-1, 1)
            for k in range(many):
                a = spin + (k + rng.uniform(-0.3, 0.3)) / many * TAU
                long = rng.uniform(0.100, 0.175)
                # x・y・向き・長さ・幅・曲がり・根もとの高さ・先の上がり・濃さ
                out.append((cx + np.cos(a) * 0.012, cy + np.sin(a) * 0.012, a, long, rng.uniform(0.018, 0.027), rng.uniform(-0.7, 0.7), base + rng.uniform(0, 0.03), rng.uniform(0.010, 0.055), 0.55 * tone + 0.45 * rng.uniform(-1, 1)))
    return np.array(out)


def paint(rows):
    """葉を、点の集まりとして置いていく。高い点が、低い点をかくす"""
    size = PIXELS * OVER
    t, u = np.meshgrid(np.linspace(0, 1, 120), np.linspace(-1, 1, 30), indexing='ij')
    t, u = t.ravel(), u.ravel()
    wide = np.sin(np.pi * np.clip(0.10 + 0.90 * t, 0, 1)) ** 0.62 * (1 - 0.25 * t)          # 根もとが細く、先がとがる
    high = np.full((size, size), -1.0, np.float32)
    nx, ny, shade = np.zeros_like(high), np.zeros_like(high), np.full_like(high, 0.2)
    for x, y, a, long, w, bend, base, rise, tone in rows:
        turn = a + bend * t
        # 葉の筋に沿って進んだ場所（曲がった線）
        cx, cy = x + long * t * np.cos(a + bend * t / 2), y + long * t * np.sin(a + bend * t / 2)
        px, py = cx - np.sin(turn) * u * w * wide, cy + np.cos(turn) * u * w * wide
        z = base + rise * np.sin(np.pi * 0.72 * t) / 0.9 + 0.006 * (np.abs(u) - 0.5)          # まんなかがくぼんだ葉
        ix, iy = (px / SIDE * size).astype(int) % size, (py / SIDE * size).astype(int) % size
        # 面の向き：葉の筋の傾きと、葉を横切る谷
        slope, side = rise * np.pi * 0.72 * np.cos(np.pi * 0.72 * t) / 0.9 / long, 0.55 * np.sign(u) * np.abs(u) ** 0.8
        mx, my = -slope * np.cos(turn) + side * np.sin(turn), -slope * np.sin(turn) - side * np.cos(turn)
        bright = 0.60 + 0.34 * t + 0.10 * tone + 0.05 * (1 - np.abs(u))
        order = np.argsort(z)
        ix, iy, z, mx, my, bright = ix[order], iy[order], z[order], mx[order], my[order], bright[order]
        seen = z > high[iy, ix]
        ix, iy = ix[seen], iy[seen]
        high[iy, ix], nx[iy, ix], ny[iy, ix], shade[iy, ix] = z[seen], mx[seen], my[seen], bright[seen]
    return high, nx, ny, shade


def soften(a, r):
    """端がつながったまま、ぼかす"""
    f = np.fft.fft2(a)
    ky, kx = np.meshgrid(np.fft.fftfreq(a.shape[0]), np.fft.fftfreq(a.shape[1]), indexing='ij')
    return np.fft.ifft2(f * np.exp(-2 * (np.pi * r) ** 2 * (kx ** 2 + ky ** 2))).real


def shrink(a):
    h, w = a.shape
    return a.reshape(h // OVER, OVER, w // OVER, OVER).mean((1, 3))


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--out', default='src/assets/worlds/forest')
    o = p.parse_args()
    high, nx, ny, shade = paint(blades(np.random.default_rng(7)))
    high = np.maximum(high, 0)
    pit = np.clip((soften(high, 9 * OVER) - high) / 0.045, -0.6, 1.0)                        # まわりより低い所ほど、陰る
    shade = np.clip(shade * (1 - 0.42 * np.clip(pit, 0, 1)) + 0.06 * np.clip(-pit, 0, 1), 0, 1)
    parts = [soften(shrink(one), 0.7) for one in (nx, ny, shade)]
    parts[2] = 0.5 + (parts[2] - parts[2].mean()) * 0.9
    art = np.stack([np.clip(0.5 + parts[0] * 0.5, 0, 1), np.clip(0.5 + parts[1] * 0.5, 0, 1), np.clip(parts[2], 0, 1)], -1)
    Path(o.out).mkdir(parents=True, exist_ok=True)
    Image.fromarray((art * 255).round().astype(np.uint8)).save(Path(o.out) / 'turf.webp', quality=88, method=6)
    print('turf', (Path(o.out) / 'turf.webp').stat().st_size, 'shade', parts[2].min(), parts[2].max(), parts[2].std())
