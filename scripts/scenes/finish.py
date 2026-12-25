"""
撮った場面（npz）を仕上げて、サイトで使う webp と、奥行きの webp にする。仕上げの値は looks.json。

使い方: python scripts/scenes/finish.py 世界 npz のあるフォルダ [場面 …]
できたものは src/assets/scenes/<世界>/<場面>.webp と <場面>-depth.webp
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from develop import develop  # noqa: E402

HERE = Path(__file__).parent
WIDTH = 2240


def one(job):
    world, shot, raw, look = job
    folder = HERE.parents[1] / 'src/assets/scenes' / world
    folder.mkdir(parents=True, exist_ok=True)
    picture, depth = develop(raw, look)
    flat = 'mark' in look
    if flat:
        # 透明度の代わりに、葉ごとの番号を入れる。番号が混ざるので、大きさは変えない
        number = np.load(Path(raw).with_name(f"{world}-{look['mark']}-{picture.width}.npz"))['colour'][..., 0].astype(float)
        picture.putalpha(Image.fromarray(np.round(np.clip(number, 0, 1) * 255).astype(np.uint8)))
    wide = look.get('wide', WIDTH)
    if picture.width != wide and not flat:
        picture = picture.resize((wide, round(wide * picture.height / picture.width)), Image.LANCZOS)
    picture.save(folder / f'{shot}.webp', quality=look.get('quality', 82), method=6)
    if flat or look.get('flat'):
        return f'{shot} {picture.size} {(folder / f"{shot}.webp").stat().st_size // 1024} KB'
    depth.save(folder / f'{shot}-depth.webp', quality=78, method=6)
    return f'{shot} {picture.size} {(folder / f"{shot}.webp").stat().st_size // 1024} KB, depth {(folder / f"{shot}-depth.webp").stat().st_size // 1024} KB'


if __name__ == '__main__':
    world, raws, *only = sys.argv[1:]
    looks = json.loads((HERE / 'looks.json').read_text(encoding='utf-8'))[world]
    jobs = []
    for shot, look in looks.items():
        found = sorted(Path(raws).glob(f'{world}-{shot}-*.npz'), key=lambda f: int(f.stem.split('-')[-1]) if f.stem.split('-')[-1].isdigit() else 0)
        if found and (not only or shot in only):
            jobs.append((world, shot, str(found[-1]), look))
    with ProcessPoolExecutor(4) as pool:
        for line in pool.map(one, jobs):
            print(line)
