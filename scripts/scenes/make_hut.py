"""
森の星に建つ小屋と、たき火を、はじめから自分で作る。小さな星の上で見るので、柱も屋根も太く、少し傾けて、おもちゃの家のように見せる。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_hut.py -- [cabin | hearth]
できたら: node scripts/pack-models.mjs outer
"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, bevel, mesh, start  # noqa: E402
from craft import Skin, bake, gather, ship, soften, unwrap  # noqa: E402
from rocks import rock  # noqa: E402

RANDOM = random.Random(4)


def flat(name, colour, grain=0.5, glow=None):
    """1 色で塗った質感に、筆の濃淡・明るい角・暗いすき間だけを足す"""
    s = Skin(name, colour, 0.9)
    s.paint(tuple(c * 0.62 for c in colour), s.math('MULTIPLY', s.ramp(s.noise((9, 9, 2.2), 3, 0.6), 0.48, 0.62), grain))
    s.paint(tuple(min(1, c * 1.5) for c in colour), s.math('MULTIPLY', s.ramp(s.noise((5, 5, 1.6), 3, 1.0), 0.56, 0.68), grain * 0.8))
    s.paint(tuple(min(1, c * 1.9 + 0.03) for c in colour), s.math('MULTIPLY', s.edges(0.016), 0.8))
    s.tint(0.22)
    return s.done(glow=glow, power=1.0) if glow else s.done()


def block(name, size, at, turn, mat, crook=0.05, round_=0.018):
    """角の丸い、少しゆがんだ板や柱"""
    x, y, z = (v / 2 for v in size)
    verts = [Vector((a * x * (1 + RANDOM.uniform(-crook, crook)), b * y * (1 + RANDOM.uniform(-crook, crook)), c * z * (1 + RANDOM.uniform(-crook, crook) * 0.5))) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    made = mesh(name, [tuple(v) for v in verts], faces, [mat])
    bevel(made, min(round_, min(size) * 0.3), 2)
    made.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(turn[2], 4, 'Z') @ Matrix.Rotation(turn[1], 4, 'Y') @ Matrix.Rotation(turn[0], 4, 'X')
    return made


def log(name, a, b, thick, mat, sides=9, taper=0.9):
    """端の切り口が見える丸太"""
    a, b = Vector(a), Vector(b)
    way = (b - a)
    turn = way.to_track_quat('Z', 'Y')
    rings = []
    for k, t in enumerate((0, 0.03, 0.5, 0.97, 1)):
        wide = thick * (1 + (taper - 1) * t) * (0.86 if k in (0, 4) else 1)
        rings += [a + way * t + turn @ Vector((math.cos(i / sides * math.tau) * wide * RANDOM.uniform(0.93, 1.07), math.sin(i / sides * math.tau) * wide * RANDOM.uniform(0.93, 1.07), 0)) for i in range(sides)]
    faces = [(k * sides + i, k * sides + (i + 1) % sides, (k + 1) * sides + (i + 1) % sides, (k + 1) * sides + i) for k in range(4) for i in range(sides)]
    faces += [tuple(reversed(range(sides))), tuple(range(4 * sides, 5 * sides))]
    return mesh(name, [tuple(v) for v in rings], faces, [mat])


def finish(name, parts, views):
    one = gather(name, parts)['']
    soften(one, 38)
    unwrap(one, 0.004)
    bake(one, 1024, shade=0.7, far=0.32)
    one.name = name
    ship(name, [one], views)


def cabin():
    """高い足の上の、傾いた小屋。片流れの大屋根に、つぎはぎの板"""
    wall, roof, trim, pale = flat('wall', (0.33, 0.17, 0.085)), flat('roof', (0.085, 0.20, 0.215)), flat('trim', (0.50, 0.29, 0.13)), flat('pale', (0.62, 0.44, 0.24))
    light = flat('WindowGlow', (1.0, 0.62, 0.22), 0.1, glow=((1.0, 0.55, 0.18), 1.0))
    parts = []
    for x in (-0.78, 0.78):
        for y in (-0.62, 0.62):
            parts.append(log('leg', (x * 1.18, y * 1.2, -0.25), (x, y, 0.95), 0.085, trim))
    parts.append(block('floor', (2.2, 1.9, 0.14), (0, -0.08, 0.95), (0, 0, 0.02), trim))
    # 壁：縦の板を、1 枚ずつ、高さと幅を変えて並べる
    for side, (wide, at, turn) in enumerate([(1.62, (0, -0.60, 0), 0), (1.62, (0, 0.64, 0), 0), (1.26, (-0.80, 0.02, 0), math.pi / 2), (1.26, (0.80, 0.02, 0), math.pi / 2)]):
        count = 7 if side < 2 else 5
        for i in range(count):
            u = (i + 0.5) / count - 0.5
            x, y = (u * wide, at[1]) if side < 2 else (at[0], at[1] + u * wide)
            if side == 0 and i in (4, 5):
                continue
            tall = 1.28 + 0.22 * (1 if y < 0 else 0) + (0 if side < 2 else -0.22 * u)
            parts.append(block('board', (wide / count * 0.96, 0.10, tall), (x, y, 1.0 + tall / 2), (0, RANDOM.uniform(-0.02, 0.02), turn), wall if RANDOM.random() > 0.2 else pale, 0.03, 0.02))
    # 扉と、まるい窓
    parts.append(block('door', (0.42, 0.09, 0.98), (0.36, -0.61, 1.52), (0, 0.03, 0), pale))
    parts.append(block('over', (0.52, 0.10, 0.48), (0.36, -0.60, 2.26), (0, 0, 0), wall))
    for x, y, z, turn, wide in ((-0.40, -0.67, 1.78, 0, 0.21), (0.87, 0.05, 1.72, math.pi / 2, 0.24), (-0.87, 0.10, 1.72, math.pi / 2, 0.20)):
        for r, deep, mat in ((wide * 1.32, 0.09, trim), (wide, 0.13, light)):
            pane = log('pane', (0, -deep / 2, 0), (0, deep / 2, 0), r, mat, 10, 1.0)
            pane.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, 'Z')
            parts.append(pane)
    # 屋根：前が高く、うしろへ下がる板を重ねる
    for i in range(6):
        t = i / 5
        parts.append(block('shingle', (2.42 + RANDOM.uniform(-0.12, 0.12), 0.46, 0.09), (RANDOM.uniform(-0.04, 0.04), -0.98 + 2.0 * t, 2.66 - 0.40 * t), (-0.29, RANDOM.uniform(-0.025, 0.025), RANDOM.uniform(-0.03, 0.03)), roof, 0.03, 0.02))
    parts.append(block('patch', (0.60, 0.50, 0.05), (-0.55, -0.35, 2.63), (-0.2, 0.05, 0.3), pale))
    # 煙突・階段・手すり・外の灯り
    parts.append(log('flue', (0.55, 0.42, 2.2), (0.62, 0.46, 3.30), 0.13, flat('flue', (0.20, 0.215, 0.25)), 9, 0.92))
    parts.append(log('cap', (0.62, 0.46, 3.30), (0.63, 0.46, 3.40), 0.21, flat('cap', (0.16, 0.17, 0.21)), 9, 0.7))
    for i in range(5):
        parts.append(block('stair', (0.62, 0.22, 0.09), (0.36, -1.18 - 0.23 * i, 0.82 - 0.21 * i), (0, RANDOM.uniform(-0.04, 0.04), RANDOM.uniform(-0.05, 0.05)), trim))
    for x in (-1.0, -0.35):
        parts.append(log('post', (x, -0.96, 0.95), (x, -0.98, 1.52), 0.05, trim, 7))
    parts.append(log('rail', (-1.12, -0.97, 1.46), (-0.22, -0.98, 1.50), 0.045, pale, 7))
    parts.append(log('arm', (0.98, -0.98, 2.42), (0.98, -1.24, 2.30), 0.035, trim, 6))
    parts.append(log('lantern', (0.98, -1.22, 1.98), (0.98, -1.22, 2.24), 0.10, light, 8, 0.8))
    finish('cabin', parts, ((28, 14), (200, 20)))


def hearth():
    """たき火：石の輪・組んだ薪・腰かけの丸太 2 本"""
    stone, wood, burnt = flat('stone', (0.30, 0.31, 0.36), 0.7), flat('wood', (0.34, 0.18, 0.09)), flat('burnt', (0.055, 0.035, 0.03))
    parts = []
    for i in range(10):
        a = i / 10 * math.tau + RANDOM.uniform(-0.08, 0.08)
        one = rock('stone', stone, tuple(RANDOM.uniform(0.13, 0.19) for _ in range(3)), seed=i + 3, fine=3, cuts=12, soft=0.03, rough=0.02)
        one.matrix_world = Matrix.Translation((math.cos(a) * 0.56, math.sin(a) * 0.56, 0.06)) @ Matrix.Rotation(a, 4, 'Z')
        parts.append(one)
    for i in range(6):
        a = i / 6 * math.tau + 0.3
        parts.append(log('fuel', (math.cos(a) * 0.40, math.sin(a) * 0.40, 0.02), (math.cos(a + 0.5) * 0.05, math.sin(a + 0.5) * 0.05, 0.50), 0.062, burnt if i % 2 else wood, 8, 0.8))
    parts.append(log('seat', (-1.55, -0.55, 0.12), (-0.85, -1.22, 0.14), 0.19, wood, 11, 0.94))
    parts.append(log('seat', (0.95, -0.95, 0.12), (1.50, -0.15, 0.14), 0.17, wood, 11, 0.92))
    finish('hearth', parts, ((20, 35), (200, 40)))


if __name__ == '__main__':
    makers = {one.__name__: one for one in (cabin, hearth)}
    for name in arguments() or makers:
        start()
        makers[name]()
