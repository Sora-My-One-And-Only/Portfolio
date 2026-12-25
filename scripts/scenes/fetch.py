"""世界のページの場面を作るための素材（Poly Haven の CC0 の質感と空）を、手もとへ落とす。元のままでは、サイトに含めない。
モデルは落とさない：形は、どれも自分で作る

使い方: python scripts/scenes/fetch.py 種類:名前[:大きさ] ...
  種類は texture（色・凹凸・荒さ・高さ）・hdri。大きさは 1k・2k・4k（書かなければ 2k）
置き場所は環境変数 SCENE_ASSETS（なければ D:/Blender-Studies/Portfolio-assets）。合わせて 3 GB を超えるときは、落とさずに止まる
"""
import hashlib
import json
import os
import sys
import urllib.request
from urllib.error import HTTPError
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HOME = Path(os.environ.get('SCENE_ASSETS', 'D:/Blender-Studies/Portfolio-assets'))
LIMIT = 3 * 1024 ** 3
MAPS = {'Diffuse': 'diff', 'nor_gl': 'nor', 'Rough': 'rough', 'Displacement': 'disp', 'Metal': 'metal', 'Mask': 'mask', 'Translucent': 'trans'}


def ask(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'blender-asset-fetch/1.0'}), timeout=60)


def wanted(spec):
    kind, name, *size = spec.split(':')
    size = size[0] if size else '2k'
    try:
        files = json.load(ask(f'https://api.polyhaven.com/files/{name}'))
    except HTTPError:
        print('no such asset:', name)
        return []
    if kind == 'hdri':
        return [(files['hdri'][size]['exr'], HOME / 'hdris' / f'{name}.exr')]
    found = []
    for key, short in MAPS.items():
        if key in files and size in files[key]:
            sorts = files[key][size]
            ext = 'png' if short == 'disp' and 'png' in sorts else 'jpg' if 'jpg' in sorts else 'png'
            found.append((sorts[ext], HOME / 'textures' / name / f'{short}.{ext}'))
    return found


def bring(job):
    one, path = job
    if path.exists() and path.stat().st_size == one['size']:
        return 0
    path.parent.mkdir(parents=True, exist_ok=True)
    data = ask(one['url']).read()
    if hashlib.md5(data).hexdigest() != one['md5']:
        raise IOError(f'{path.name}: broken')
    path.write_bytes(data)
    return len(data)


if __name__ == '__main__':
    with ThreadPoolExecutor(8) as pool:
        jobs = [job for found in pool.map(wanted, sys.argv[1:]) for job in found]
        have = sum(f.stat().st_size for kind in ('textures', 'hdris') for f in (HOME / kind).rglob('*') if f.is_file())
        more = sum(one['size'] for one, path in jobs if not path.exists())
        print(f'have {have / 1e6:.0f} MB, need {more / 1e6:.0f} MB')
        if have + more > LIMIT:
            sys.exit('over the limit')
        print(f'got {sum(pool.map(bring, jobs)) / 1e6:.0f} MB, {len(jobs)} files')
