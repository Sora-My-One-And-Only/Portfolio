"""
撮った .exr（rift_hall.py）を、厚塗りの絵に仕上げる。
奥ほど青緑にかすませ、光る水晶の光をにじませ、色を絵筆のかたまりにまとめる。
使い方: blender -b --factory-startup -P scripts/scenes/rift_paint.py -- 撮ったもの.exr 書き出し先.png [筆の大きさ] [victory]
victory を書くと、お礼の章のための、勝利の朝の光（金色）で塗る
書き出し先と同じ名前の -map.png に、奥行き・光る所・風で揺れる所を、縦に 3 枚並べて書く
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ink
import kit

source, out, *rest = kit.arguments()
brush = int(rest[0]) if rest else 4
won = 'victory' in rest
colour, normal, depth, index = ink.read(source)
c = colour[..., :3]
alpha = np.clip(colour[..., 3:], 0, 1)
h, w = depth.shape
down = np.linspace(0, 1, h, dtype=np.float32)[:, None]
across = (np.linspace(-1, 1, w, dtype=np.float32) * w / h)[None]
far = np.where(alpha[..., 0] > 0.5, np.minimum(depth, 400), 400)

# 空：上は深い青緑、地平に近いほど明るい金
def lay(stops, t):
    at = [s[0] for s in stops]
    return np.stack([np.interp(t, at, [s[1][k] for s in stops]) for k in range(3)], -1).astype(np.float32)

round_ = np.hypot(across * 0.62, (down - 0.60) * 1.25)
SKY = ((0.0, (1.35, 1.02, 0.52)), (0.20, (0.78, 0.55, 0.27)), (0.48, (0.24, 0.24, 0.24)), (0.85, (0.035, 0.070, 0.120)), (1.3, (0.008, 0.022, 0.055))) if won else ((0.0, (0.200, 0.330, 0.300)), (0.22, (0.085, 0.215, 0.235)), (0.50, (0.022, 0.088, 0.135)), (0.85, (0.006, 0.030, 0.066)), (1.3, (0.003, 0.014, 0.036)))
HAZE = ((0, (0.045, 0.060, 0.070)), (0.40, (0.16, 0.15, 0.13)), (0.8, (0.40, 0.31, 0.18)), (1, (0.70, 0.52, 0.27))) if won else ((0, (0.008, 0.050, 0.080)), (0.40, (0.028, 0.115, 0.150)), (0.8, (0.090, 0.215, 0.225)), (1, (0.17, 0.29, 0.26)))
sky = lay(SKY, np.broadcast_to(round_, (h, w)))
c = c * alpha + sky * (1 - alpha)
# かすみ：近くは青緑、遠くは朝の光の色
near = 1 - np.exp(-np.maximum(far - 20, 0) / 34)
haze = lay(HAZE, near)
veil = near * 0.93 * alpha[..., 0]
c = c * (1 - veil)[..., None] + haze * veil[..., None]
# 真ん中の奥から届く、やわらかい光
beam = np.exp(-(across / 0.55) ** 2 - ((down - 0.40) / 0.34) ** 2) * ink.smooth(far, 20, 60)
c = c + np.array((0.90, 0.66, 0.30) if won else (0.30, 0.46, 0.40), np.float32) * (beam * (0.5 if won else 0.32))[..., None]
if won:
    # 朝の光が当たる面を、金色へ
    c = c * np.array((1.32, 1.06, 0.80), np.float32)
glow = (index == 1).astype(np.float32)
bright = c * glow[..., None]
for r, k in ((round(w * 0.006), 0.32), (round(w * 0.022), 0.26), (round(w * 0.07), 0.16)):
    c = c + ink.blur(bright, r) * k
c = ink.tone(c, 1.0)
# 影は青緑、光は金へ寄せる
y = (c @ np.array([0.3, 0.59, 0.11], np.float32))[..., None]
c = c + (np.array((-0.035, 0.012, 0.050), np.float32) * (1 - y) ** 2 + np.array((0.045, 0.020, -0.045), np.float32) * y ** 2)
c = y + (c - y) * 1.12
c = ink.kuwahara(np.clip(c, 0, 1), brush, 1.0, 1.0)
edge = ink.blur(c, max(1, round(w / 1600)))
c = np.clip(c + (c - edge) * 0.55, 0, 1)
ink.save(out, c)
small = lambda x: x
swing = (index == 2).astype(np.float32)
maps = np.concatenate([np.clip(np.log(np.maximum(far, 4) / 4) / np.log(30), 0, 1), ink.blur(glow, 1), ink.blur(swing, 2)], 0)
ink.save(str(Path(out).with_name(Path(out).stem + '-map.png')), np.repeat(maps[..., None], 3, -1))
print('PAINTED', w, h)
