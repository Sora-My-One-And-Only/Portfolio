"""
Three.js の場面でくり返し貼る絵を作る。Poly Haven（CC0）の質感を、webp に縮めて src/assets/surfaces/ へ置く。

使い方: python -I scripts/make-stage-textures.py 名前[:大きさ[:種類,種類]] …（種類は diff・nor・rough。書かなければ diff だけ）
"""
import sys
from pathlib import Path

from PIL import Image

HOME = Path('D:/Blender-Studies/Portfolio-assets/textures')
OUT = Path(__file__).resolve().parent.parent / 'src/assets/surfaces'
OUT.mkdir(parents=True, exist_ok=True)


for one in sys.argv[1:]:
    parts = one.split(':')
    name, size, kinds = parts + ['512', 'diff'][len(parts) - 1:]
    for kind in kinds.split(','):
        file = next((HOME / name).glob(f'{kind}.*'))
        picture = Image.open(file).convert('L' if kind == 'rough' else 'RGB').resize((int(size), int(size)), Image.LANCZOS)
        picture.save(OUT / f'{name}-{kind}.webp', quality=84, method=6)
        print(name, kind, (OUT / f'{name}-{kind}.webp').stat().st_size // 1024, 'KB')
