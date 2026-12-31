"""
草の帯：正面から撮った、左右がつながる 1 列分の草と花。ページの中で、奥から手前へ何列も重ねて、風で揺らす（src/lib/stage/kirby/turf.ts）。

使い方: blender -b --factory-startup -P scripts/scenes/kirby_turf.py -- <書き出す所> <lawn meadow tall …> [small]
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from kirby_green import Patch, TAU, bead, blade, clusters, flower, leafy, tufts  # noqa: E402
from kit import arguments, film, lamp, sky, start  # noqa: E402

WIDE = 4.0                      # 帯 1 本の幅（m）。左右は、ここでつながる
HIGH = 0.5
# 帯ごとの、草の高さ・束の数・花の数（白・黄・桃）・広い葉の数
ROWS = {'lawn': (0.17, 330, (16, 10, 0), 26), 'meadow': (0.27, 300, (34, 18, 9), 20), 'tall': (0.36, 240, (18, 8, 26), 14)}


def row(name):
    tall, many, (white, yellow, pink), broad = ROWS[name]
    rng = np.random.default_rng(len(name) * 7 + 3)
    grass, wide_, stems = Patch(leafy('grass', (0.215, 0.440, 0.040)), 5), Patch(leafy('broad', (0.120, 0.350, 0.055), 0.32, 0.08), 6), Patch(leafy('stem', (0.115, 0.300, 0.050), 0.2), 7)
    petals, cores = Patch(leafy('petal', (0.92, 0.90, 0.86), 0.38, 0.02), 8), Patch(leafy('core', (0.95, 0.50, 0.03), 0.1, 0.02), 9)
    low, high_, leaves = tufts(rng, tall * 0.62, 0.012, 30, 0.085, 6, 0.62), tufts(rng, tall, 0.013, 24, 0.070, 7, 0.45), clusters(rng, 0.075, 8, 5, 0.80)

    def place(put, x, y):
        """左右の端では、反対がわにも同じものを置いて、つなぎ目を消す"""
        state = put.__self__ if hasattr(put, '__self__') else None  # noqa: F841
        for shift in (-WIDE, 0, WIDE):
            if -WIDE / 2 - 0.5 < x + shift < WIDE / 2 + 0.5:
                put(x + shift, y)

    def once(patch, kinds, x, y, z=0.0, **more):
        spin, pick = rng.uniform(0, TAU), rng.integers(len(kinds)); place(lambda a, b: patch.put([kinds[pick]], (a, b, z), spin, **more), x, y)
    for i in range(many):
        y = 0.62 * rng.random(); once(grass, low if rng.random() < 0.52 else high_, rng.uniform(-WIDE / 2, WIDE / 2), y, size=rng.uniform(0.8, 1.15), tone=rng.uniform(0.85, 1.12))
    for i in range(broad):
        once(wide_, leaves, rng.uniform(-WIDE / 2, WIDE / 2), rng.uniform(0, 0.25), rng.uniform(0.01, 0.05), size=rng.uniform(0.7, 1.25))
    for tone, count, r, n, width, core in (((1, 1, 1), white, 0.030, 11, 0.016, 0.0125), ((1.0, 0.70, 0.04), yellow, 0.021, 5, 0.026, 0.008), ((1.0, 0.36, 0.50), pink, 0.036, 8, 0.027, 0.011)):
        for i in range(count):
            # 花は、いくつかずつ寄り合って咲く
            x, y, z = rng.normal(rng.choice([-1.5, -0.55, 0.2, 1.25]), 0.34), rng.uniform(0.0, 0.3), tall * rng.uniform(0.80, 1.22)
            lean, face, big = rng.uniform(-0.05, 0.05), np.array([rng.uniform(-0.5, 0.5), rng.uniform(-1.4, -0.3), 1.0]), rng.uniform(0.8, 1.15)
            stalk = blade(rng, z, 0.0085, lean, 0, (0, 0), (1, 1, 1), 6); one = flower(rng, r * big, n, width * big, 0.18, tone)
            place(lambda a, b: stems.add(stalk[0] + (a, b, 0), stalk[1], stalk[2]), x, y)
            top = (lean, 0, z * (1 - 0.16 * abs(lean) / z)); place(lambda a, b: (petals.put([one], (a + top[0], b, top[2]), 0.4, up=face), cores.put([bead(core * big)], (a + top[0] - face[0] * 0.002, b - 0.003, top[2] + 0.002), 0, up=face)), x, y)
    for k, patch in enumerate((grass, wide_, stems, petals, cores)):
        patch.build(f'{name}{k}')


if __name__ == '__main__':
    out, *names = arguments(); small = 'small' in names
    for name in [n for n in names if n != 'small']:
        start(); row(name)
        sky([(-1.0, (0.20, 0.34, 0.08)), (0.0, (0.70, 0.86, 0.80)), (0.2, (0.45, 0.72, 0.95)), (1.0, (0.16, 0.44, 0.90))], 0.95)
        lamp('SUN', 4.6, (1.0, 0.93, 0.78), (-5.2, -6.2, 8.0), (0, 0, 0), math.radians(1.2))
        size = (1024, 128) if small else (2048, 256)
        film(f'{out}/{name}.npz', size, (0, -60, HIGH / 2 - 0.012), (0, 0, HIGH / 2 - 0.012), 36 * 60 / WIDE, 32 if small else 128, None, clear=True)
