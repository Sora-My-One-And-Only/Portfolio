"""
ELDEN RING の世界の、大きな輪の印（プロフィールの 4 つの入口）。重なる円弧と、枝の葉でできた金の線を、正面から撮って、光をにじませる。
使い方: blender -b --factory-startup -P scripts/scenes/ring_runes.py -- 書き出し先のフォルダ [横の画素数]
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))

import ink
import kit
from kit import lamp
from ring_kit import arc, leaves

folder, *rest = kit.arguments()
folder, wide = Path(folder), int(rest[0]) if rest else 640


def gold():
    """自分でも光る、磨いた金"""
    m = kit.material('gold', (1.0, 0.62, 0.22), 0.34, 1.0)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = (1.0, 0.50, 0.12, 1), 0.10
    return m


def outer(m, start, lean):
    """どの印にもある、口の開いた外の輪と、内側の細い輪"""
    arc(0, 0, 90, start, start + 318, 4.6, m, 0)
    arc(0, 0, 80, start + 14, start + 300, 1.1, m, 0)
    leaves(0, 0, 90, start + 24, start + 290, 19, 15, 1.7, m, 0, 1)


def intro(m):
    outer(m, 292, 40)
    for y, lean in ((31, 30), (-31, 150)):
        arc(0, y, 45, 0, 360, 3.2, m, 2, 'round', lean)
        arc(0, y, 37, 0, 360, 0.9, m, 2, 'round', lean)
    arc(0, 0, 12, 0, 360, 2.4, m, 4, 'round')


def qa(m):
    outer(m, 112, 40)
    arc(-30, 6, 50, 40, 320, 3.6, m, 2)
    arc(30, 6, 50, 220, 500, 3.6, m, 3)
    arc(-30, 6, 41, 60, 300, 0.9, m, 2)
    arc(30, 6, 41, 240, 480, 0.9, m, 3)
    arc(0, -40, 21, 0, 360, 2.6, m, 4, 'round')
    arc(0, 40, 12, 0, 360, 2.0, m, 4, 'round')


def playlog(m):
    outer(m, 22, 40)
    for k in range(3):
        a = math.radians(90 + 120 * k)
        arc(33 * math.cos(a), 33 * math.sin(a), 38, 0, 360, 3.0, m, 2 + k, 'round', 40 + 120 * k)
        leaves(33 * math.cos(a), 33 * math.sin(a), 38, 60 + 120 * k, 130 + 120 * k, 22, 11, 1.3, m, 2 + k, 1)
    arc(0, 0, 17, 0, 360, 2.0, m, 6, 'round')
    arc(0, 0, 70, 0, 360, 1.0, m, 0, 'round')


def skills(m):
    outer(m, 202, 40)
    for k in range(4):
        a = math.radians(45 + 90 * k)
        arc(44 * math.cos(a), 44 * math.sin(a), 41, 45 + 90 * k - 236, 45 + 90 * k + 56, 3.2, m, 2 + k % 2)
    arc(0, 0, 25, 0, 360, 2.8, m, 5, 'round')
    arc(0, 0, 15, 0, 360, 1.0, m, 5, 'round')
    leaves(0, 0, 25, 0, 359, 45, 17, 1.7, m, 5, 1)


def develop(name):
    colour, *_ = ink.read(folder / f'{name}.exr')
    c, a = np.maximum(colour[..., :3], 0), np.clip(colour[..., 3:], 0, 1)
    k = wide / 640
    glow = sum(ink.blur(c, max(1, round(r * k))) * much for r, much in ((2, 0.30), (9, 0.26), (30, 0.42)))
    glow = glow * np.array((1.0, 0.72, 0.36), np.float32)
    whole = ink.tone(c + glow, 0.80)
    # 光のにじみは、明るさの分だけ透かす
    alpha = np.clip(np.maximum(a, whole.max(-1, keepdims=True) * 1.02), 0, 1)
    edge = np.linspace(-1, 1, a.shape[0], dtype=np.float32)
    alpha = alpha * (1 - ink.smooth(np.hypot(edge[:, None], edge[None]), 0.90, 1.0))[..., None]
    ink.save(folder / f'rune-{name}.png', np.concatenate([np.clip(whole / np.maximum(alpha, 1e-3), 0, 1), alpha], -1))
    print('RUNE', name)


for make in (intro, qa, playlog, skills):
    kit.start()
    make(gold())
    lamp('AREA', 60000, (1.0, 0.88, 0.66), (-150, 140, 120), (0, 0, 0), 50)
    lamp('AREA', 26000, (1.0, 0.62, 0.28), (160, -110, 90), (0, 0, 0), 40)
    kit.sky(((0.0, (0.10, 0.06, 0.02)), (1.0, (0.24, 0.16, 0.07))), 0.6)
    ink.camera((0, 0, 260), (0, 0, 0), 232, (wide, wide))
    ink.film(folder / f'{make.__name__}.exr', 48)
    develop(make.__name__)
