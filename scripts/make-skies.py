"""
Three.js の場面の空を作る。Poly Haven の HDRI（.exr）から、まわりを照らすための小さな .hdr と、目に見える空の webp の 2 つ。
見える空は、明るい所まで残すため、RANGE 倍まで入る曲線で 8 ビットにする（読む側は src/lib/stage/sky.ts）。

使い方: blender -b --factory-startup -P scripts/make-skies.py -- 名前 …
        node scripts/fine-sky.mjs 名前 …
"""
import sys
from pathlib import Path

import numpy as np
import OpenImageIO as oiio

HOME = Path('D:/Blender-Studies/Portfolio-assets/hdris')
OUT = Path(__file__).resolve().parent.parent / 'src/assets/skies'
RANGE, CURVE = 4.0, 2.4

for name in sys.argv[sys.argv.index('--') + 1:]:
    whole = oiio.ImageBuf(str(HOME / f'{name}.exr'))
    OUT.mkdir(parents=True, exist_ok=True)
    size = lambda w, h: oiio.ImageBufAlgo.resize(whole, roi=oiio.ROI(0, w, 0, h, 0, 1, 0, 3))
    small = size(512, 256)
    pixels = np.minimum(small.get_pixels(oiio.FLOAT)[..., :3], 60.0)
    light = oiio.ImageBuf(oiio.ImageSpec(512, 256, 3, 'float'))
    light.set_pixels(oiio.ROI(), pixels.astype(np.float32))
    light.write(str(OUT / f'{name}.hdr'))
    wide = whole.spec().width
    big = (whole if wide <= 4096 else size(4096, 2048)).get_pixels(oiio.FLOAT)[..., :3]
    h, w = big.shape[:2]
    top = big[:round(h * 0.56)]
    seen = np.clip(top / RANGE, 0, 1) ** (1 / CURVE)
    seen = seen + (np.random.default_rng(1).random((*seen.shape[:2], 1)) - 0.5) / 255
    picture = oiio.ImageBuf(oiio.ImageSpec(w, len(top), 3, 'uint8'))
    picture.set_pixels(oiio.ROI(), np.clip(seen, 0, 1).astype(np.float32))
    # webp の細かさの指定は、この書き出しでは効かず、空のなだらかな所が四角くつぶれる。いったん png に書き、fine-sky.mjs で仕上げる
    picture.write(str(HOME / f'{name}-seen.png'))
    # 太陽の向き（three.js の座標。空の絵を回さずに貼ったとき）
    row, column = np.unravel_index(int(np.argmax(pixels.sum(-1))), pixels.shape[:2])
    up, round_ = np.pi * (0.5 - (row + 0.5) / 256), 2 * np.pi * ((column + 0.5) / 512 - 0.5)
    print('SKY', name, 'sun', [round(float(v), 3) for v in (np.cos(round_) * np.cos(up), np.sin(up), np.sin(round_) * np.cos(up))])
