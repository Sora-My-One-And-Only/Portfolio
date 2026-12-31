"""
リーグ・オブ・レジェンドの世界の絵をまとめる。絵の元は scripts/scenes/rift_hall.py（広場）と rift_props.py（金の飾り）で、どちらも Blender の自作。
使い方: python -X utf8 scripts/make-rift-art.py 元の絵のフォルダ
  元のフォルダに要るもの: hall-a.png（夜）・hall-b.png（勝利の朝）・それぞれの -map.png・飾りの png
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

source = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / 'src/assets/textures/rift'
out.mkdir(parents=True, exist_ok=True)


def save(name, image, quality=82, **more):
    image.save(out / f'{name}.webp', quality=quality, method=6, **more)
    print(name, image.size, (out / f'{name}.webp').stat().st_size // 1024, 'KB')


for name, file in (('hall', 'hall-a'), ('dawn', 'hall-b')):
    save(name, Image.open(source / f'{file}.png').convert('RGB').resize((2560, 1440), Image.LANCZOS), 80)
maps = Image.open(source / 'hall-a-map.png').convert('L')
w, h = maps.width, maps.height // 3
# 奥行きは、手前ほど明るくする。光る所と、風で揺れる所は、縦に 2 枚並べる（色に分けて入れると、圧縮で混ざる）
deep = ImageOps.invert(maps.crop((0, 0, w, h))).resize((960, 540), Image.LANCZOS)
# 門の細い縁が、ずれたときに引きのばされないよう、手前へ少し広げてから、ならす
save('deep', deep.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.8)).convert('RGB'), 88)
save('lights', maps.crop((0, h, w, h * 3)).resize((960, 1080), Image.LANCZOS).convert('RGB'), 84)
for name, quality in (('dial', 84), ('wheel', 80), ('lock', 88), ('frame', 90), ('hoop', 86), ('banner', 82), ('q', 84), ('w', 84), ('e', 84), ('r', 84)):
    image = Image.open(source / f'{name}.png')
    save(f'skill-{name}' if len(name) == 1 else name, image.convert('RGB') if len(name) == 1 else image, quality)
