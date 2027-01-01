"""
P.T. の世界の廊下の光（scripts/scenes/pt_light.py が焼いた数）を、1 枚の絵にまとめる：面ごとにならして、平方根で書く（暗い所の段々を防ぐ）。
使い方: python scripts/make-pt-light.py <pt-light.npz>   → assets/worlds/pt/light.webp
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent; PLAN = json.loads((HERE.parent / 'src/lib/stage/pt/plan.json').read_text(encoding='utf-8')); got = np.load(sys.argv[1]); A = PLAN['atlas']
def soft(a, r):
    x = np.arange(-int(r * 3), int(r * 3) + 1); k = np.exp(-x * x / (2 * r * r)); k /= k.sum(); n = len(x) // 2
    for ax in (0, 1): p = np.pad(a, [(n, n) if i == ax else (0, 0) for i in range(2)], mode='edge'); a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), ax, p)
    return a
# 灯りの強さ 1（1 m 先の、真正面の面に 1）あたりに直す：真下の床に、じかに当たった光から
x, y = PLAN['seats'][0]; s = A['scale']; u, v = -PLAN['bulbs'][0][2] * s, PLAN['half'] * s; spot = got['one_direct'][int(y + v) - 3:int(y + v) + 4, int(x + u) - 3:int(x + u) + 4].mean(); unit = spot * PLAN['bulbs'][0][1] ** 2; print('direct on the floor', spot, 'unit', unit)
out = np.zeros((A['high'], A['wide'], 4), np.float32)
for i, (key, r) in enumerate((('one', 2.2), ('two', 2.2), ('day', 1.6), ('open', .8))):
    a = got[key] / (unit if i < 2 else 1); a = np.nan_to_num(a)
    for f, (sx, sy) in zip(PLAN['faces'], PLAN['seats']):
        w, h = [round(q * s) for q in f['u']]; part = soft(a[sy:sy + h, sx:sx + w], r); g = 5; out[sy - g:sy + h + g, sx - g:sx + w + g, i] = np.pad(part, g, mode='edge'); print(key, f['name'], 'max', part.max().round(4), 'mean', part.mean().round(4), end=' | ')
    print()
top = [out[..., 0].max(), out[..., 1].max(), np.percentile(out[..., 2], 99.7), 1.0]; print('scale', top)
pic = np.sqrt(np.clip(out / top, 0, 1)); im = (pic * 255 + .5).astype(np.uint8); p = HERE.parent / 'src/assets/worlds/pt/light.webp'
Image.fromarray(im, 'RGBA').save(p, quality=95, method=6, exact=True, use_sharp_yuv=True); print(p.stat().st_size // 1024, 'kB', [float(np.round(t, 5)) for t in top])
if len(sys.argv) > 2: Image.fromarray(np.concatenate([im[..., :3], np.repeat(im[..., 3:], 3, -1)], 0)).save(sys.argv[2])
