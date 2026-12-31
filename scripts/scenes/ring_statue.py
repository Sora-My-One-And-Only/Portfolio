"""
ELDEN RING の世界の、入口を守る石像：台座に座り、突き立てた剣に両手を置いた、耳の垂れたうさぎの騎士。
粘土のように盛ってから、石らしく、角をすり減らし、割れ目と欠けを入れる。長さは m、正面が -y。
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

import kit
from cloth import capsule, points, union
from hextech import SOLID, tag
from pelt import SIDES, moved
from ring_kit import standing
from ring_wild import Lumps

TAU = math.tau


def worn(made, noise, deep=0.010, size=5.0):
    """面の向きに、うねり・くぼみ・割れ目を彫る"""
    at = points(made)
    way = np.empty(len(at) * 3)
    made.data.vertices.foreach_get('normal', way)
    way = way.reshape(-1, 3)
    crack = np.abs(noise(at * size * 0.55 + 3.0))
    much = 0.7 * noise(at * size) + 0.5 * noise(at * size * 2.7 + 5) + 0.35 * noise(at * size * 6.3 + 9) - 1.7 * np.clip(1 - crack / 0.035, 0, 1) - 1.4 * np.clip(-noise(at * size * 0.8 + 13) - 0.42, 0, 1) * 4
    made.data.vertices.foreach_set('co', (at + way * (much * deep)[:, None]).ravel())
    made.data.update()
    return made


def carved(name, parts, mat, noise, voxel=0.012, soft=2, deep=0.008):
    made = union(parts, voxel, soft)
    made.name = name
    made.data.materials.clear()
    made.data.materials.append(mat)
    for face in made.data.polygons:
        face.use_smooth = True
    return tag(worn(made, noise, deep), SOLID)


def skirt(noise, mat):
    """腰から膝へ掛かる、石に彫った衣のひだ"""
    around, rows, verts = 150, 30, []
    for j in range(rows + 1):
        v = j / rows
        for i in range(around + 1):
            t = -math.pi * 1.08 + math.pi * 1.16 * i / around
            fold = 1 + (0.030 + 0.075 * v) * (abs(math.sin(t * 4.5 + 0.4 * math.sin(v * 3))) ** 0.6 - 0.6)
            # 膝の高さまでは前へ張り出し、そこから足もとへ落ちる
            out = 0.25 + 0.30 * math.sin(min(1, v / 0.42) * math.pi / 2) + 0.04 * v
            z = 0.78 - 0.10 * min(1, v / 0.42) - 0.60 * max(0, (v - 0.42) / 0.58)
            verts.append((math.cos(t) * (0.27 + 0.13 * min(1, v * 2)) * fold, math.sin(t) * out * fold + 0.05, z + 0.02 * math.sin(t * 9) * v))
    n = around + 1
    faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(rows) for i in range(around)]
    made = tag(kit.mesh('robe', verts, faces, [mat], True), SOLID)
    made.modifiers.new('thick', 'SOLIDIFY').thickness = 0.035
    return worn(made, noise, 0.007)


def guardian(x, y, z, face, mat, seed=1):
    """台座ごとの石像。高さは、およそ 2.9 m。face は、正面の向き（z 回り、0 で -y）"""
    noise, before = Lumps(seed), set(bpy.data.objects)
    with moved(Matrix.Translation((x, y, z)) @ Matrix.Rotation(face, 4, 'Z')):
        # 台座：裾・胴・縁・敷板
        standing('plinth', [((0, 0, h + t / 2), (w, d, t), 0) for w, d, h, t in ((1.36, 1.40, -0.1, 0.34), (1.24, 1.28, 0.24, 0.09), (1.06, 1.10, 0.33, 0.62), (1.18, 1.22, 0.95, 0.08), (1.28, 1.32, 1.03, 0.13))], 0, mat, 0.022, 0.006)
        for s in SIDES:
            standing('panel', [((s * 0.24, -0.555, 0.64), (0.36, 0.04, 0.42), 0)], 0, mat, 0.012, 0.003)
        with moved(Matrix.Translation((0, 0.05, 1.16))):
            standing('seat', [((0, 0.20, 0.23), (0.74, 0.58, 0.46), 0), ((0, 0.44, 0.62), (0.70, 0.10, 0.90), 0)], 0, mat, 0.02, 0.006)
            trunk = [capsule((0, 0.14, 0.58), (0, 0.10, 1.06), 0.235, 0.205, (1.0, 0.86)), capsule((-0.20, 0.10, 1.10), (0.20, 0.10, 1.10), 0.115, 0.115), capsule((0, 0.10, 1.10), (0, 0.04, 1.28), 0.12, 0.12)]
            for s in SIDES:
                trunk += [capsule((s * 0.13, 0.08, 0.60), (s * 0.19, -0.33, 0.62), 0.145, 0.120), capsule((s * 0.19, -0.33, 0.60), (s * 0.19, -0.33, 0.10), 0.115, 0.090), capsule((s * 0.19, -0.33, 0.07), (s * 0.20, -0.52, 0.05), 0.088, 0.070, (1.0, 0.85)),
                          capsule((s * 0.27, 0.08, 1.08), (s * 0.33, -0.16, 0.86), 0.098, 0.080), capsule((s * 0.33, -0.16, 0.86), (s * 0.085, -0.415, 0.985), 0.078, 0.062), capsule((s * 0.085, -0.415, 0.985), (s * 0.02, -0.450, 1.000), 0.070, 0.062)]
            carved('body', trunk, mat, noise, 0.014, 3)
            # 肩当て：3 枚の板が重なる
            for s in SIDES:
                for k in range(3):
                    carved('plate', [capsule((s * (0.27 + 0.030 * k), 0.17 - 0.02 * k, 1.115 - 0.075 * k), (s * (0.30 + 0.030 * k), -0.03 - 0.02 * k, 1.095 - 0.075 * k), 0.135 - 0.008 * k, 0.125 - 0.008 * k, (1.0, 0.72))], mat, noise, 0.012, 1, 0.005)
            head = [capsule((0, 0.05, 1.42), (0, -0.02, 1.41), 0.205, 0.190), capsule((0, -0.06, 1.375), (0, -0.175, 1.350), 0.125, 0.085), capsule((-0.075, -0.13, 1.345), (0.075, -0.13, 1.345), 0.075, 0.075)]
            for s in SIDES:
                head += [capsule((s * 0.085, 0.05, 1.56), (s * 0.175, 0.05, 1.665), 0.052, 0.074, (1.0, 0.62)), capsule((s * 0.175, 0.05, 1.665), (s * 0.275, 0.03, 1.600), 0.074, 0.086, (1.0, 0.60)), capsule((s * 0.275, 0.03, 1.600), (s * 0.315, 0.00, 1.400), 0.086, 0.088, (1.0, 0.56)), capsule((s * 0.315, 0.00, 1.400), (s * 0.300, -0.02, 1.190), 0.088, 0.040, (1.0, 0.56))]
            carved('head', head, mat, noise, 0.012, 3, 0.006)
            # 閉じた目と、鼻から口の線。額には、すり切れた冠
            on = lambda px, pz: (px, -0.022 - math.sqrt(0.0372 - px * px - (pz - 1.412) ** 2), pz)
            for s in SIDES:
                lid = [on(s * px, 1.452 - 0.026 * math.sin((px - 0.052) / 0.090 * math.pi)) for px in np.linspace(0.052, 0.142, 10)]
                tag(kit.tube('eye', [(p, 0.003 + 0.0075 * math.sin((k + 0.5) / 10 * math.pi)) for k, p in enumerate(lid)], mat, 8), SOLID)
                carved('brow', [capsule(on(s * 0.045, 1.492), on(s * 0.150, 1.478), 0.020, 0.014)], mat, noise, 0.008, 1, 0.002)
            carved('nose', [capsule((-0.018, -0.262, 1.372), (0.018, -0.262, 1.372), 0.017, 0.017)], mat, noise, 0.006, 1, 0.001)
            crown = []
            for k in range(26):
                t = TAU * k / 26
                tall = 0.085 + 0.045 * (k % 2 == 0) - (0.06 if k in (4, 5, 17) else 0)
                crown.append(((0.198 * math.cos(t), 0.035 + 0.206 * math.sin(t), 1.535 + tall / 2), (0.052, 0.022, tall), 0))
            for at, size, _ in crown:
                standing('crown', [(at, size, 0)], math.atan2(at[1] - 0.035, at[0]) + math.pi / 2, mat, 0.004, 0.004)
            skirt(noise, mat)
            # 前に突き立てた剣
            standing('blade', [((0, -0.470, 0.46), (0.125, 0.040, 0.98), 0)], 0, mat, 0.014, 0.004)
            standing('fuller', [((0, -0.492, 0.50), (0.030, 0.012, 0.84), 0)], 0, mat, 0.004, 0.002)
            standing('guard', [((0, -0.470, 0.885), (0.42, 0.060, 0.055), 0), ((-0.21, -0.470, 0.895), (0.05, 0.075, 0.095), 0), ((0.21, -0.470, 0.895), (0.05, 0.075, 0.095), 0)], 0, mat, 0.012, 0.004)
            tag(kit.tube('grip', [((0, -0.470, 0.90), 0.026), ((0, -0.470, 1.10), 0.024)], mat, 14), SOLID)
            carved('pommel', [capsule((0, -0.470, 1.115), (0, -0.470, 1.135), 0.048, 0.048)], mat, noise, 0.010, 1, 0.003)
    # まぼろしの壁を開くとき（ring_den.py）に、まとめて外せるように
    for one in set(bpy.data.objects) - before:
        one['guardian'] = seed
