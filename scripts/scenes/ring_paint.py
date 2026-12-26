"""
撮った .exr（ring_land.py）を、油絵のような 1 枚に仕上げる。奥ほど金色にかすませ、大樹の光をにじませ、色を絵筆のかたまりにまとめる。
使い方: blender -b --factory-startup -P scripts/scenes/ring_paint.py -- 場面 撮ったもの.exr 書き出し先.png [筆の大きさ]
書き出し先と同じ名前の -map.png に、奥行き・光る所・風で揺れる所を、縦に 3 枚並べて書く
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ink
import kit
from ring_kit import Noise

shot, source, out, *rest = kit.arguments()
brush = int(rest[0]) if rest else 4
colour, normal, depth, index = ink.read(source)
c, alpha = colour[..., :3], np.clip(colour[..., 3:], 0, 1)
h, w = depth.shape
down = np.linspace(0, 1, h, dtype=np.float32)[:, None]
across = np.linspace(0, 1, w, dtype=np.float32)[None]
distance = np.where(alpha[..., 0] > 0.5, np.minimum(depth, 3000), 3000)
clouds, tufts = Noise(77), Noise(15)


def lay(stops, t):
    at = [s[0] for s in stops]
    return np.stack([np.interp(t, at, [s[1][k] for s in stops]) for k in range(3)], -1).astype(np.float32)


# 場面ごとの、光の真ん中（横, 縦）・空の色（光の近くから遠くへ）・かすみの始まりと濃さ・かすみの色・光の筋の強さ
LOOKS = {
    'vista': dict(sun=(0.752, 0.40), reach=0.95, sky=((0, (0.60, 0.40, 0.130)), (0.22, (0.32, 0.222, 0.082)), (0.45, (0.118, 0.106, 0.056)), (0.75, (0.036, 0.050, 0.042)), (1.2, (0.011, 0.021, 0.024))), start=80, thick=520, most=0.88, warm=(0.36, 0.250, 0.092), cool=(0.046, 0.066, 0.055), cloud=0.85, gain=1.06),
    'rest': dict(sun=(0.5, 0.40), reach=0.55, sky=((0, (0.36, 0.22, 0.07)), (0.25, (0.110, 0.078, 0.034)), (0.6, (0.020, 0.024, 0.026)), (1.2, (0.006, 0.010, 0.016))), start=18, thick=260, most=0.86, warm=(0.22, 0.145, 0.050), cool=(0.020, 0.026, 0.028), cloud=0.4, gain=1.05),
    'gate': dict(sun=(0.615, 0.30), reach=0.5, sky=((0, (0.20, 0.130, 0.045)), (0.4, (0.085, 0.062, 0.030)), (0.8, (0.022, 0.024, 0.024)), (1.4, (0.007, 0.011, 0.016))), start=8, thick=42, most=0.5, warm=(0.17, 0.110, 0.040), cool=(0.012, 0.015, 0.018), cloud=0.5, gain=1.0),
    'floor': dict(sun=(0.5, 0.52), reach=0.7, sky=((0, (0.030, 0.032, 0.034)), (1.2, (0.006, 0.010, 0.016))), start=9.5, thick=11, most=0.95, warm=(0.030, 0.030, 0.026), cool=(0.007, 0.011, 0.017), cloud=0.0, gain=1.0),
    'tree': dict(sun=(0.5, 0.36), reach=1.0, sky=((0, (0.86, 0.55, 0.165)), (0.28, (0.48, 0.305, 0.092)), (0.55, (0.185, 0.128, 0.048)), (0.9, (0.060, 0.054, 0.032)), (1.3, (0.018, 0.024, 0.022))), start=60, thick=470, most=0.86, warm=(0.44, 0.288, 0.096), cool=(0.070, 0.066, 0.040), cloud=0.85, gain=0.98),
}
LOOKS['vista-tall'] = {**LOOKS['vista'], 'sun': (0.5, 0.55), 'reach': 0.52}
LOOKS['den'] = LOOKS['gate']
look = LOOKS[shot]
sx, sy = look['sun']
round_ = np.hypot((across - sx) * w / h, down - sy) / look['reach']
sky = lay(look['sky'], np.broadcast_to(round_, (h, w)))
# 雲：光のそばは金の縁、離れると暗い影になる。地平に近いほど、平たく重なる
u, v = (across - 0.5) * w / h, down


def banks(lift):
    up = v + lift
    spread = 2.7 + 4.4 * np.clip(up / 0.62, 0, 1) ** 2
    return clouds.fbm(np.broadcast_to(u * 2.0, (h, w)) + 0.5 * clouds.fbm(u * 3.1, up * spread * 1.7, 3), np.broadcast_to(up * spread * 1.6, (h, w)), 6, 0.55)


bank = banks(0.0)
lit = ink.smooth(bank - banks(-0.02) * 0.9, -0.05, 0.22)
body = ink.smooth(bank, -0.10, 0.34)
# 光から離れた空は、標志や文字を置くので、雲も薄くする
sky = sky * (1 + look['cloud'] * np.exp(-round_ * 0.9) * 1.5 * (body * (lit * 1.25 - 0.62)))[..., None]
c = c * alpha + sky * (1 - alpha)
# かすみ：光の向きでは金色に、離れると、くすんだ緑に沈む
near = 1 - np.exp(-np.maximum(distance - look['start'], 0) / look['thick'])
side = np.exp(-(np.abs(across - sx) * w / h / 0.62) ** 2)
haze = np.array(look['cool'], np.float32) * (1 - side)[..., None] + np.array(look['warm'], np.float32) * side[..., None]
glowing = index == 1
veil = near * look['most'] * alpha[..., 0] * np.where(glowing, 0.12, 1.0)
# 谷の底に、霧をためる
drift = 0.82 + 0.36 * tufts.fbm(np.broadcast_to(u * 3.0, (h, w)), np.broadcast_to(v * 13.0, (h, w)), 4)
veil = np.clip(veil * np.where(glowing, 1, drift), 0, 1)
c = c * (1 - veil)[..., None] + haze * veil[..., None]
# 葉は、黄色より金色に
c = np.where(glowing[..., None], c * np.array((1.05, 0.90, 0.80), np.float32), c)
bright = c * glowing[..., None]
for r, k in ((round(w * 0.004), 0.16), (round(w * 0.016), 0.15), (round(w * 0.055), 0.17), (round(w * 0.13), 0.10)):
    c = c + ink.blur(bright, max(1, r)) * k
c = ink.tone(c, look['gain'])
y = (c @ np.array([0.3, 0.59, 0.11], np.float32))[..., None]
c = c + np.array((-0.022, 0.004, 0.012), np.float32) * (1 - y) ** 2 + np.array((0.030, 0.010, -0.045), np.float32) * y ** 2
c = ink.kuwahara(np.clip(c, 0, 1), brush, 1.0, 1.0, True)
c = np.clip(c + (c - ink.blur(c, max(1, round(w / 1600)))) * 0.55, 0, 1)
# 暗くなだらかな空が段にならないよう、最後の 1 段だけ散らす
ink.save(out, c + (np.random.default_rng(1).random(c.shape, np.float32) - 0.5) / 255)
swing = (index == 2).astype(np.float32)
maps = np.concatenate([np.clip(np.log(np.maximum(distance, 2) / 2) / np.log(400), 0, 1), ink.blur(glowing.astype(np.float32), 1), ink.blur(swing, 2)], 0)
ink.save(str(Path(out).with_name(Path(out).stem + '-map.png')), np.repeat(maps[..., None], 3, -1))
print('PAINTED', shot, w, h)
