"""悪夢のうさぎの絵から、名前を呼んだあとの幕切れ（src/lib/finale）で使う絵を作る。

元の絵は黒 1 色の切り抜きで、目と歯は透明なので、そのまま重ねると後ろの画面が透けて見える。
六角形の枠を外し、体を赤、体に囲まれた透明な所（目と歯）を緑に塗り分けて、別々の色を付けられるようにする。
使い方: python scripts/make-finale-rabbit.py（Pillow と numpy が要る）
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / 'src/assets/illustrations'
source = Image.open(ROOT / 'nightmare-rabbit.webp').convert('RGBA')
body = np.asarray(source)[..., 3].astype(float) / 255

# 枠の内側だけを残す。爪は枠に重なっているので、そこだけ外へ広げる。
inside = Image.new('L', source.size, 0)
ImageDraw.Draw(inside).polygon([(450, 70), (640, 160), (800, 250), (778, 430), (800, 640), (768, 648), (766, 690), (738, 726), (712, 745), (672, 770),
                                (650, 745), (600, 748), (560, 730), (340, 730), (290, 748), (245, 745), (222, 770), (182, 745), (155, 726), (128, 690), (128, 648), (96, 640), (120, 430), (98, 250), (260, 160)], fill=255)
body = body * (np.asarray(inside) / 255)

# 体に囲まれた所＝外からたどり着けない透明な所。蝶ネクタイの中は、目や歯ではないので除く。
solid = Image.fromarray(((body >= 0.5) * 255).astype(np.uint8)).copy()
ImageDraw.floodfill(solid, (0, 0), 128)
sealed = Image.fromarray(((np.asarray(solid) == 0) * 255).astype(np.uint8)).copy()
ImageDraw.Draw(sealed).rectangle([0, 590, *source.size], fill=0)
sealed = np.asarray(sealed.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.7))) / 255
sealed = np.clip(sealed * 1.2, 0, 1) * (1 - body)

out = np.zeros((*body.shape, 3), np.uint8)
out[..., 0] = body * 255
out[..., 1] = sealed * 255
Image.fromarray(out).save(ROOT / 'finale-rabbit.webp', quality=88, method=6)
