"""
雲と紙の下絵（碧の空の世界）を、絵筆の跡のようなかたまりにまとめる。下絵は scripts/make-sky-art.py が作る。
使い方: blender -b --factory-startup -P scripts/scenes/sky_brush.py -- 作業フォルダ 名前:筆の大きさ …   （名前.png を読んで、名前-p.png に書く）
"""
import sys
from pathlib import Path

import numpy as np
import OpenImageIO as oiio

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ink

folder, *jobs = sys.argv[sys.argv.index('--') + 1:]
for job in jobs:
    name, size = job.split(':')
    image = oiio.ImageBuf(str(Path(folder) / f'{name}.png')).get_pixels(oiio.FLOAT)
    image = np.repeat(image, 3, -1) if image.shape[-1] == 1 else image[..., :3]
    ink.save(Path(folder) / f'{name}-p.png', ink.kuwahara(image, float(size)))
    print('PAINTED', name)
