"""ファイナルファンタジー VII の世界（src/lib/scene/rebirth-stream.ts）の表紙に置く、花の丘と、突き立った大剣の絵を作る。

使い方: blender -b -P scripts/make-rebirth-hill.py -- 出力.png [幅]
  背景は透明。できた png を webp にして src/assets/textures/rebirth-hill.webp に置く（ffmpeg -i 出力.png -vf scale=2048:-1 -quality 86 …）
  形も色も、ここで組み立てている（外の素材は使わない）

花の中に隠れた物（彩蛋）の、手前にある花だけの濃さ: blender（5 でもよい） -b -P scripts/make-rebirth-hill.py -- 出力.png 幅 奥行き 奥行き
  奥行き（y）ごとに、それより手前の花と地面の濃さを、赤と緑に入れる。src/assets/textures/rebirth/front.webp に置く
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent / 'scenes'))
from kit import arguments, lamp, material, mesh, shoot, sky, slab, start, tuft  # noqa: E402

out, *rest = arguments()
width = int(rest[0]) if rest else 2400
random.seed(7)
root = start().collection


# ---- 大剣。x が幅、z が高さ、y が厚み。地面は z = 0 ----
steel = material('steel', (0.40, 0.45, 0.50), 0.27, 1.0, bump=((46, 3.2, 46), 0.16))
honed = material('honed', (0.80, 0.86, 0.90), 0.15, 1.0, bump=((40, 40, 2.0), 0.10))
brass = material('brass', (0.52, 0.33, 0.10), 0.36, 1.0, bump=((9, 9, 9), 0.35))
leather = material('leather', (0.16, 0.030, 0.026), 0.62, 0.0, bump=((60, 60, 60), 0.5))
iron = material('iron', (0.10, 0.11, 0.12), 0.42, 1.0)

sword = bpy.data.objects.new('sword', None)
root.objects.link(sword)
parts = []
TOP, LOW, EDGE, BACK, THICK = 2.62, -0.30, -0.150, 0.215, 0.030

plate = bpy.data.curves.new('plate', 'CURVE')
plate.dimensions, plate.fill_mode, plate.extrude, plate.bevel_depth, plate.bevel_resolution = '2D', 'BOTH', THICK - 0.006, 0.006, 3


def outline(points):
    s = plate.splines.new('POLY')
    s.points.add(len(points) - 1)
    for p, (x, z) in zip(s.points, points):
        p.co = (x, z, 0, 1)
    s.use_cyclic_u = True


outline([(EDGE, LOW), (BACK, LOW), (BACK, TOP), (EDGE, TOP)])
for z in (2.40, 2.13):
    outline([(0.060 + 0.066 * math.cos(a), z + 0.066 * math.sin(a)) for a in [math.tau * i / 48 for i in range(48)]])
body = bpy.data.objects.new('plate', plate)
body.data.materials.append(steel)
body.rotation_euler = (math.pi / 2, 0, 0)
root.objects.link(body)
parts.append(body)

# 研いだ刃先：板から、まっすぐ薄くなる
TIP = -0.300
parts.append(mesh('edge', [(EDGE + 0.004, -THICK, LOW), (EDGE + 0.004, THICK, LOW), (TIP, 0, LOW), (EDGE + 0.004, -THICK, TOP), (EDGE + 0.004, THICK, TOP), (TIP + 0.02, 0, TOP - 0.02)],
                  [(0, 2, 5, 3), (2, 1, 4, 5), (3, 5, 4)], [honed]))
# 板と刃先の境目の、浅い溝
parts.append(slab('groove', (EDGE - 0.004, -THICK - 0.002, LOW), (EDGE + 0.006, THICK + 0.002, TOP), iron, 0.001))
# 穴の縁の、はめこんだ輪
for z in (2.40, 2.13):
    bpy.ops.mesh.primitive_torus_add(location=(0.060, 0, z), rotation=(math.pi / 2, 0, 0), major_radius=0.070, minor_radius=0.010, major_segments=64)
    ring = bpy.context.object
    ring.scale = (1, 1, 3.3)
    ring.data.materials.append(brass)
    bpy.ops.object.shade_smooth()
    parts.append(ring)
# つば・留め具・柄・柄頭
parts.append(slab('guard', (-0.345, -0.075, TOP - 0.01), (0.262, 0.075, TOP + 0.115), brass, 0.016))
parts.append(slab('band', (-0.352, -0.082, TOP + 0.038), (0.269, 0.082, TOP + 0.066), iron, 0.004))
parts.append(slab('collar', (-0.115, -0.062, TOP + 0.11), (0.075, 0.062, TOP + 0.20), brass, 0.014))
for x in (-0.27, 0.19):
    bpy.ops.mesh.primitive_uv_sphere_add(location=(x, -0.074, TOP + 0.052), radius=0.024, segments=24, ring_count=12)
    bpy.context.object.data.materials.append(iron)
    bpy.ops.object.shade_smooth()
    parts.append(bpy.context.object)
AXIS, GRIP, LONG = -0.020, TOP + 0.20, 0.86
bpy.ops.mesh.primitive_cylinder_add(location=(AXIS, 0, GRIP + LONG / 2), radius=0.040, depth=LONG, vertices=32)
bpy.context.object.data.materials.append(leather)
parts.append(bpy.context.object)
# 柄に巻いた革：少し傾けた輪を重ねる
turns = 25
for i in range(turns):
    bpy.ops.mesh.primitive_torus_add(location=(AXIS, 0, GRIP + LONG * (i + 0.5) / turns), rotation=(0.0, 0.30, 0), major_radius=0.039, minor_radius=0.0185, major_segments=32, minor_segments=12)
    wrap = bpy.context.object
    wrap.scale = (1.05, 1, 1)
    wrap.data.materials.append(leather)
    bpy.ops.object.shade_smooth()
    parts.append(wrap)
parts.append(slab('pommel', (AXIS - 0.072, -0.062, GRIP + LONG), (AXIS + 0.072, 0.062, GRIP + LONG + 0.105), brass, 0.02))
for part in parts:
    part.parent = sword
sword.location = (2.02, 0.55, 0.06)
sword.rotation_euler = Euler((math.radians(-5), math.radians(7), math.radians(-24)))
sword.scale = (0.98,) * 3


# ---- 丘 ----
def height(x, y):
    return (0.30 * math.exp(-((x - 1.7) / 1.9) ** 2 - ((y - 0.6) / 1.5) ** 2) - 0.030 * x * x - 0.055 * max(0, y - 0.8) ** 2
            + 0.045 * math.sin(x * 1.3 + y * 0.7) + 0.030 * math.sin(x * 2.9 - y * 1.9) - 0.12)


sword.location.z = height(2.02, 0.55)
earth = material('earth', (0.055, 0.13, 0.045), 0.95)
W, D, N, M = 7.0, 6.4, 90, 70
ground = mesh('ground', [((i / N - 0.5) * 2 * W, -3.4 + j / M * D, height((i / N - 0.5) * 2 * W, -3.4 + j / M * D)) for j in range(M + 1) for i in range(N + 1)],
              [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(M) for i in range(N)], [earth], smooth=True)

greens = [material(f'grass{i}', c, 0.55, through=0.42) for i, c in enumerate([(0.13, 0.32, 0.075), (0.22, 0.44, 0.10), (0.36, 0.55, 0.17), (0.09, 0.25, 0.10)])]


yellow = [material('yellow', (0.90, 0.42, 0.008), 0.45, through=0.36), material('lemon', (0.95, 0.62, 0.05), 0.45, through=0.40)]
white = [material('white', (0.93, 0.94, 0.88), 0.45, through=0.40), material('cream', (0.96, 0.93, 0.76), 0.45, through=0.40)]
heart = material('heart', (0.78, 0.30, 0.02), 0.6)


def lily(name, tones, tall):
    """六枚の花びらが反り返る花。茎と、真ん中のしべも付ける"""
    verts, faces, mats = [], [], []
    lean = random.uniform(-0.05, 0.05)
    for k in range(6):
        t = k / 5
        for s in range(4):
            a = s * math.tau / 4
            verts.append((lean * t * t + 0.0055 * math.cos(a), 0.0055 * math.sin(a), tall * t))
        if k:
            n = k * 4
            faces += [(n - 4 + s, n - 4 + (s + 1) % 4, n + (s + 1) % 4, n + s) for s in range(4)]
            mats += [0] * 4
    tilt = Matrix.Translation((lean, 0, tall)) @ Euler((random.uniform(0.5, 1.1), 0, random.uniform(-1, 1))).to_matrix().to_4x4()
    for petal in range(6):
        turn_, back = Matrix.Rotation(petal * math.tau / 6, 4, 'Z'), 0.0 if petal % 2 else 0.006
        base, long_ = len(verts), 0.092 * random.uniform(0.92, 1.06)
        for k in range(8):
            t = k / 7
            w = 0.025 * math.sin(math.pi * min(1, t * 0.86 + 0.10)) ** 0.85 * (0.0 if k == 7 else 1.0)
            r, z = 0.006 + long_ * t, 0.050 * math.sin(t * 2.2) - 0.030 * t ** 3 - back
            for side, dip in ((-1, 0.006), (0, -0.004), (1, 0.006)):
                verts.append(tuple(tilt @ turn_ @ Vector((r, side * w, z + dip * math.sin(math.pi * t)))))
            if k:
                n = base + k * 3
                faces += [(n - 3, n - 2, n + 1, n), (n - 2, n - 1, n + 2, n + 1)]
                mats += [1 + petal % 2] * 2
    for s in range(6):
        a, base = s * math.tau / 6 + 0.3, len(verts)
        for k in range(3):
            t = k / 2
            c = Vector((0.020 * t * math.cos(a), 0.020 * t * math.sin(a), 0.052 * t))
            verts += [tuple(tilt @ (c + Vector((d, 0, 0)))) for d in (-0.0022 - 0.0018 * (k == 2), 0.0022 + 0.0018 * (k == 2))]
            if k:
                n = base + k * 2
                faces.append((n - 2, n - 1, n + 1, n))
                mats.append(3)
    made = mesh(name, verts, faces, [greens[1], *tones, heart], smooth=True, face_mats=mats)
    made.hide_render = True
    return made


tufts = [tuft(f'tuft{i}', 46, random.uniform(0.15, 0.24), greens, (4, 5, 3, 2)) for i in range(7)]
lilies = [lily(f'lily{i}', yellow if i % 5 < 3 else white, random.uniform(0.20, 0.32)) for i in range(15)]


def plant(kinds, count, sizes, near_sword):
    for _ in range(count):
        # 手前ほど大きく写るので、奥へ行くほど多く植える
        y = -2.7 + 4.9 * random.random() ** 0.85
        x = random.uniform(-1, 1) * (2.4 + 0.62 * (y + 5.2))
        if near_sword and (x - 2.02) ** 2 + (y - 0.35) ** 2 < 0.06:
            continue
        kind = random.choice(kinds)
        made = bpy.data.objects.new(kind.name + '_', kind.data)
        made.location = (x, y, height(x, y) - 0.012)
        made.rotation_euler = (random.uniform(-0.12, 0.12), random.uniform(-0.12, 0.12), random.uniform(-0.9, 0.9) if near_sword else random.random() * math.tau)
        made.scale = (random.uniform(*sizes),) * 3
        root.objects.link(made)


plant(tufts, 6500, (0.75, 1.30), False)
plant(lilies, 900, (0.80, 1.35), True)

# ---- 光：うしろの左から射す日と、白い空 ----
# 剣の面には、カメラのうしろの空が映る。そこを暗くして、鋼を白くとばさない
sky([(0.0, (0.10, 0.22, 0.12)), (0.02, (0.98, 1.0, 0.95)), (0.30, (0.74, 0.92, 0.92)), (0.9, (0.42, 0.66, 0.76))], 0.80, behind=(0.045, 0.105, 0.125))
lamp('SUN', 4.2, (1.0, 0.93, 0.80), (-5, 3.6, 6), (0.6, 0, 0.4), 0.06)
lamp('AREA', 150, (0.80, 1.0, 0.94), (-3.4, -4.2, 3.0), (2.0, 0.5, 1.4), 1.6)
lamp('AREA', 90, (0.45, 1.0, 0.76), (5.5, -1.5, 0.9), (2.0, 0.5, 1.4), 1.8)

VIEW = ((width, round(width * 0.625)), (0, -7.4, 1.02), (94.2, 0, 0))
if len(rest) < 2:
    shoot(out, *VIEW, exposure=-0.08, samples=24 if width < 1200 else 64, blur=(7.7, 1.1))
    sys.exit()

# 手前の花だけの濃さ
import numpy as np  # noqa: E402

layers = []
for plane in map(float, rest[1:]):
    near = ground.copy()
    near.data = ground.data.copy()
    cut = near.data
    keep = [i for i, face in enumerate(cut.polygons) if face.center.y < plane]
    root.objects.link(near)
    near.data = bpy.data.meshes.new('near')
    near.data.from_pydata([v.co for v in cut.vertices], [], [cut.polygons[i].vertices[:] for i in keep])
    for one in bpy.context.scene.objects:
        if one.type in ('MESH', 'CURVE'):
            one.hide_render = one is ground or one in parts or (one is not near and one.location.y >= plane) or one in tufts or one in lilies
    path = f'{out}-{plane}.png'
    shoot(path, *VIEW, samples=64, blur=(7.7, 1.1))
    image = bpy.data.images.load(path)
    layers.append(np.array(image.pixels[:], np.float32).reshape(image.size[1], image.size[0], 4)[..., 3])
    near.hide_render = True
    Path(path).unlink()
picture = bpy.data.images.new('front', width, round(width * 0.625))
picture.colorspace_settings.name = 'Non-Color'
picture.pixels.foreach_set(np.stack([*layers, *[np.zeros_like(layers[0])] * (3 - len(layers)), np.ones_like(layers[0])], -1).ravel())
picture.filepath_raw, picture.file_format = out, 'PNG'
picture.save()
