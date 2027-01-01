"""
Cyberpunk 2077 の世界の、街に着せる材質：GPT が描いた、何層も重ねた材質（色・高さ・粗さ）を、Blender で読むくり返しの絵にして、<SCENE_ASSETS>/textures/ へ置く。
着せるのは scripts/scenes/cyber_coats.py。サイトには入れない（街を写した絵だけが入る）。

使い方: python scripts/make-cyber-coats.py <標志の second フォルダ>
"""
import os
import sys
from pathlib import Path

import numpy as np

from tiling import bytes_of, calm, linear, painted, read, shown

FROM = Path(sys.argv[1]) / 'paint/gpt'
SEEN = Path(os.environ.get('SCENE_ASSETS', 'D:/Blender-Studies/Portfolio-assets')) / 'textures'
# 名前: 元の名前, 明るさの平均（リニア。着せる側で色を掛ける。None は、絵の色のまま使う）
SETS = {
    'wall_paint': ('s3-wall-paint', None), 'wall_enamel': ('s3-street-paint', None), 'wall_rust': ('s3-rust', None),
    'wall_cement': ('s3-street-cement', 0.46), 'wall_board': ('concrete-board', 0.46), 'wall_zinc': ('s3-wall-zinc', 0.46), 'wall_wood': ('wood-timber', 0.46),
}


def standing(high):
    """はがれた外壁の絵で、塗りの残っている所。下地は塗りより低いので、高さで分ける"""
    k = np.clip((high - 0.42) / 0.18, 0, 1)
    return k * k * (3 - 2 * k)


for name, (of, mean) in SETS.items():
    (SEEN / name).mkdir(parents=True, exist_ok=True)
    seen = calm(read(FROM / of, 'base')[..., :3], 0.05).clip(0, 1)
    light = linear(seen)
    if mean:
        light *= mean / (light @ np.array([.2126, .7152, .0722])).mean()
    high = read(FROM / of, 'height')
    bytes_of(shown(light)).save(SEEN / name / 'diff.png')
    bytes_of(high).save(SEEN / name / 'disp.png')
    bytes_of(read(FROM / of, 'rough')).save(SEEN / name / 'rough.png')
    if name in ('wall_paint', 'wall_enamel'):
        bytes_of(standing(high) if name == 'wall_paint' else painted(seen)).save(SEEN / name / 'paint.png')
    print(name, seen.shape[0], flush=True)
