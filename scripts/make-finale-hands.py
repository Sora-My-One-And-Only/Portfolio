"""GPT が描いた手形（背景が透明な正方形の PNG を 4 枚）を、名前を呼んだあとの幕切れ（src/lib/finale）で使う 1 枚にまとめる。

形も掌紋も、描かれたままにする。色だけは、4 枚でわずかに違うのを 1 色にそろえ、平らな手形にする。
使い方: python scripts/make-finale-hands.py 1.png 2.png 3.png 4.png（Pillow が要る）
"""
import sys
from pathlib import Path

from PIL import Image

SIDE = 800
TAR = (110, 13, 16)
sheet = Image.new('RGBA', (SIDE * 2, SIDE * 2), (*TAR, 0))
for i, name in enumerate(sys.argv[1:5]):
    print_ = Image.open(name).convert('RGBA').resize((SIDE, SIDE), Image.LANCZOS)
    flat = Image.new('RGBA', print_.size, (*TAR, 255))
    flat.putalpha(print_.getchannel('A'))
    sheet.paste(flat, (i % 2 * SIDE, i // 2 * SIDE))
sheet.save(Path(__file__).resolve().parent.parent / 'src/assets/illustrations/finale-hands.webp', quality=80, alpha_quality=80, method=6)
