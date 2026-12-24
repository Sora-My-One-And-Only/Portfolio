"""GPT が描いた宇宙の絵を、名前を呼んだあとの幕切れ（src/lib/finale/universe.ts）で使う 2 枚にまとめる。

使い方: python scripts/make-finale-worlds.py 星雲.png 世界1.png … 世界8.png（Pillow が要る）
どれも横長 3:2。世界は、左上から行ごとに 4 枚ずつ並べる。
"""
import sys
from pathlib import Path

from PIL import Image

WIDTH, HEIGHT = 960, 640
OUT = Path(__file__).resolve().parent.parent / 'src/assets/illustrations'
sky, *worlds = (Image.open(name).convert('RGB') for name in sys.argv[1:10])
sky.save(OUT / 'finale-sky.webp', quality=74, method=6)
sheet = Image.new('RGB', (WIDTH * 4, HEIGHT * 2))
for i, world in enumerate(worlds):
    sheet.paste(world.resize((WIDTH, HEIGHT), Image.LANCZOS), (i % 4 * WIDTH, i // 4 * HEIGHT))
sheet.save(OUT / 'finale-worlds.webp', quality=66, method=6)
