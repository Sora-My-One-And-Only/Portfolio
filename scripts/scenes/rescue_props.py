"""
バイオハザード RE:4 の世界に置く物を、背景を透明にして 1 つずつ撮る。どれも、ここで形から作る（よその人のモデルは使わない）。

使い方: blender -b --factory-startup -P scripts/scenes/rescue_props.py -- 物,物… 出力フォルダ [倍率] [細かさ]
  右下の十字の枠: file bag lantern letter ／ 紙: sheet（留め具の付いた古い書類）
  入口: door（木の扉 1 枚。右の扉は、左右を返して使う） ／ 狭い画面の作品の章: case（真上から見た、開いたかばんの下半分。かばんは make_case.py、持ち物は make_arms.py）
撮った png は、python scripts/scenes/rescue_props.py --webp 出力フォルダ で src/assets/scenes/rescue/ へ縮めて置く
"""
import math
import random
import sys
from pathlib import Path

if '--webp' in sys.argv:
    from PIL import Image
    sizes = {'bag': 436, 'file': 294, 'lantern': 200, 'letter': 434, 'case': 1500, 'sheet': 1718, 'door': 893}
    for one in Path(sys.argv[-1]).glob('*.png'):
        if one.stem in sizes:
            picture = Image.open(one)
            picture = picture.crop(picture.getbbox())
            wide = min(picture.width, sizes[one.stem])
            picture = picture.resize((wide, round(picture.height * wide / picture.width)), Image.LANCZOS)
            picture.save(Path(__file__).resolve().parents[2] / f'src/assets/scenes/rescue/{one.stem}.webp', quality=84, method=6)
            print(one.stem, picture.size)
    raise SystemExit

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import HOME, arguments, lamp, light_material, material, mesh, scanned, shoot, sky, slab, start, tube  # noqa: E402
from shapes import lathe  # noqa: E402

names, out, *rest = arguments()
SCALE = float(rest[0]) if rest else 1.0
SAMPLES = int(rest[1]) if len(rest) > 1 else 64


def fit(name, size, room=1.08, tilt=(0, 0, 0), lens=90, exposure=0.0, front=False):
    """写る物すべてが、枠いっぱいに収まる所から撮る。ふつうは真上から、front なら正面から"""
    bpy.context.view_layer.update()
    spots = [o.matrix_world @ Vector(c) for o in bpy.context.scene.objects if o.type == 'MESH' for c in o.bound_box]
    lo, hi = [min(p[i] for p in spots) for i in range(3)], [max(p[i] for p in spots) for i in range(3)]
    mid = [(a + b) / 2 for a, b in zip(lo, hi)]
    wide, high = hi[0] - lo[0], (hi[2] - lo[2]) if front else (hi[1] - lo[1])
    # カメラの幅 36 mm は、絵の長いほうの辺に当たる
    far = max(wide * max(size) / size[0], high * max(size) / size[1]) * room * lens / 36
    depth = (hi[1] - lo[1]) if front else (hi[2] - lo[2])
    where = (mid[0], mid[1] - far - depth / 2, mid[2]) if front else (mid[0], mid[1], mid[2] + far + depth / 2)
    turn = (90 + tilt[0], tilt[1], tilt[2]) if front else tilt
    s = max(wide, high)
    for at, power, colour in (((-1.4, -1.0, 1.9), 30, (1.0, 0.88, 0.72)), ((1.8, -0.5, 1.1), 9, (0.62, 0.78, 1.0)), ((0.3, 1.6, 1.3), 14, (1.0, 0.93, 0.85))):
        lamp('AREA', power * s * s, colour, [m + a * s for m, a in zip(mid, at)], mid, 0.8 * s)
    shoot(f'{out}/{name}.png', [round(v * SCALE) for v in size], where, turn, lens, exposure, SAMPLES)


steel = lambda: material('steel', (0.56, 0.58, 0.60), 0.32, 1.0, bump=((120, 120, 120), 0.06), spots=((0.30, 0.30, 0.31), (40, 40, 40), 0.55, 0.85))
brass = lambda: material('brass', (0.72, 0.47, 0.16), 0.28, 1.0, bump=((60, 60, 60), 0.05))


def file():
    paper = material('paper', (0.72, 0.64, 0.49), 0.9, bump=((40, 40, 40), 0.08), spots=((0.50, 0.40, 0.26), (14, 14, 14), 0.52, 0.8))
    cover = scanned('brown_leather', 0.3, (0.62, 0.48, 0.38), 0.9, 0.5)
    slab('cover', (-0.110, -0.150, -0.008), (0.112, 0.150, 0.0), cover, 0.004)
    for i in range(5):
        one = slab('sheet', (-0.100, -0.140, 0), (0.100, 0.140, 0.0006), paper, 0)
        one.location, one.rotation_euler = (random.gauss(0, 0.002), random.gauss(0, 0.002), 0.001 + i * 0.0012), (0, 0, random.gauss(0, 0.018))
    ink = material('ink', (0.05, 0.04, 0.035), 0.9)
    for i in range(11):
        slab('line', (-0.078, 0.088 - i * 0.019, 0.0070), (-0.078 + random.uniform(0.10, 0.155), 0.0912 - i * 0.019, 0.0073), ink, 0)
    fit('file', (330, 420), 1.05)


def bag():
    hide = scanned('brown_leather', 0.24, (0.62, 0.46, 0.36), 0.8, 0.4)
    slab('case', (-0.23, -0.055, 0), (0.23, 0.055, 0.32), hide, 0.016)
    slab('seam', (-0.232, -0.004, 0.004), (0.232, 0.004, 0.324), brass(), 0.004)
    for x in (-1, 1):
        slab('latch', (x * 0.135 - 0.022, -0.062, 0.262), (x * 0.135 + 0.022, -0.050, 0.312), brass(), 0.003)
        for z in (0.0, 0.32):
            slab('corner', (x * 0.232 - 0.030 * (x > 0) , -0.059, z - 0.030 * (z > 0) - 0.002 * (z == 0)), (x * 0.232 + 0.030 * (x < 0), 0.059, z + 0.030 * (z == 0) + 0.002 * (z > 0)), brass(), 0.008)
    for a, b in (((-0.07, 0, 0.318), (-0.062, 0, 0.356)), ((-0.062, 0, 0.356), (0.062, 0, 0.356)), ((0.062, 0, 0.356), (0.07, 0, 0.318))):
        tube('handle', [(a, 0.0095), (b, 0.0095)], hide, 16)
    fit('bag', (460, 380), 1.05, front=True, exposure=1.7)


def lantern():
    """手さげの石油ランプ：油つぼ・ガラスのほや・守りの針金・笠・取っ手"""
    tin = scanned('rusty_metal_02', 0.16, (0.62, 0.52, 0.44), 0.75, 0.5)
    glass = material('glass', (0.95, 0.90, 0.80), 0.05)
    glass.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1
    for profile in ([(0, 0), (0.070, 0), (0.078, 0.006), (0.080, 0.044), (0.072, 0.054), (0.040, 0.066), (0.036, 0.082), (0.046, 0.088), (0.046, 0.094), (0, 0.094)],
                    [(0.036, 0.236), (0.058, 0.240), (0.060, 0.246), (0.044, 0.262), (0.040, 0.282), (0.050, 0.286), (0.050, 0.292), (0.022, 0.306), (0.020, 0.318), (0, 0.320)]):
        lathe('tin', profile, tin, 64)
    lathe('globe', [(0.040, 0.092), (0.056, 0.118), (0.062, 0.150), (0.056, 0.190), (0.042, 0.226), (0.036, 0.240)], glass, 64)
    lathe('flame', [(0, 0.106), (0.007, 0.110), (0.011, 0.122), (0.008, 0.140), (0.004, 0.156), (0, 0.172)], light_material('flame', (1.0, 0.50, 0.14), 9), 24)
    for s in (-1, 1):
        side = [(s * 0.076, 0, 0.040), (s * 0.092, 0, 0.060), (s * 0.094, 0, 0.150), (s * 0.090, 0, 0.250), (s * 0.066, 0, 0.292), (s * 0.044, 0, 0.300)]
        tube('frame', [(at, 0.0052) for at in side], tin, 14)
    for z in (0.128, 0.176):
        tube('guard', [((math.cos(a) * 0.068, math.sin(a) * 0.068, z), 0.0016) for a in (math.tau * i / 40 for i in range(41))], tin, 8)
    tube('hoop', [((math.cos(a) * 0.092, 0, 0.272 + math.sin(a) * 0.150), 0.0026) for a in (math.pi * i / 30 for i in range(31))], tin, 10)
    lamp('POINT', 0.6, (1.0, 0.55, 0.20), (0, -0.01, 0.14), (0, 0, 0), 0.02)
    fit('lantern', (300, 560), 1.05, front=True, exposure=1.6)


# かばんの中の持ち物と、升目での場所（左の列・上の行・右の列・下の行）。case.ts の pack と同じ
PACKED = {'rifle': (0, 5, 9, 7), 'pistol': (0, 7, 4, 10), 'medkit': (4, 7, 7, 10), 'shells': (7, 7, 8, 10), 'flash': (8, 7, 9, 10), 'knife': (9, 8, 15, 10)}


def pack(name, seat, side, far, near, floor):
    """持ち物を 1 つ、升目の真ん中へ置く。大きさは、升目に収まるように決める（銃だけは、横の長さで決める）"""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(HOME / f'own/re-{name}.glb'))
    parts = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()
    spots = np.array([o.matrix_world @ Vector(c) for o in parts if o.type == 'MESH' for c in o.bound_box])
    lo, hi = spots.min(0), spots.max(0)
    (c0, r0, c1, r1), at = seat, lambda c, r: (-side + c / 8 * side, far + r / 10 * (near - far))
    (x0, y0), (x1, y1) = at(c0, r0), at(c1, r1)
    wide = name == 'rifle'
    scale = 0.92 * ((x1 - x0) / (hi[0] - lo[0]) if wide else min((x1 - x0) / (hi[0] - lo[0]), (y0 - y1) / (hi[1] - lo[1])))
    seat = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(seat)
    seat.scale = (scale, scale * (0.86 if wide else 1), scale)
    seat.location = ((x0 + x1) / 2 - (lo[0] + hi[0]) / 2 * seat.scale[0], (y0 + y1) / 2 - (lo[1] + hi[1]) / 2 * seat.scale[1], floor - lo[2] * scale)
    for one in parts:
        if one.parent is None:
            one.parent = seat


def case():
    """真上から見た、かばんの下半分。持ち物も、画面の中の実物と同じ升目に詰めてある"""
    from make_case import FAR, FLOOR, NEAR, SIDE, tray
    tray('re-tray-alone', False).dress()
    for name, seat in PACKED.items():
        pack(name, seat, SIDE, FAR, NEAR, -FLOOR + 0.001)
    # 革と真鍮のつやは、まわりに置いた明るい板が映ったもの
    lamp('AREA', 15, (1.0, 0.82, 0.58), (-0.95, 0.75, 1.15), (0, -0.28, 0), 0.30)
    lamp('AREA', 9, (1.0, 0.86, 0.68), (0.1, 1.5, 0.9), (0, -0.28, 0), 1.3)
    lamp('AREA', 5, (1.0, 0.80, 0.56), (-0.2, -1.9, 0.9), (0, -0.28, 0), 1.3)
    lamp('AREA', 3.4, (0.62, 0.76, 1.0), (1.5, -0.6, 0.9), (0, -0.28, 0), 0.8)
    # 写す幅と高さ（m）。奥の縁が上。升目は、縁より低い所にあるので、そのぶん小さく写る
    wide, high, far = 0.94, 0.664, 3.2
    lens = 36 * far / wide
    mid = (0, -0.314)
    shoot(f'{out}/case.png', [round(v * SCALE) for v in (1504, 1504 * high / wide)], (*mid, far), (0, 0, 0), lens, 1.3, SAMPLES)
    # 余白を切り落としたあとの、升目の場所を CSS の値で書き出す（world-rescue-sections.css の .rs-case）
    picture = bpy.data.images.load(f'{out}/case.png')
    w, h = picture.size
    seen = np.array(picture.pixels[:]).reshape(h, w, 4)[::-1, :, 3] > 0
    xs, ys = np.flatnonzero(seen.any(0)), np.flatnonzero(seen.any(1))
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
    k = far / (far + FLOOR)
    at = lambda x, y: (((x * k + wide / 2) / wide * w - x0) / (x1 - x0) * 100, ((high / 2 - (y - mid[1]) * k) / high * h - y0) / (y1 - y0) * 100)
    (l, t), (r, b) = at(-SIDE, FAR), at(SIDE, NEAR)
    print(f'CSS aspect-ratio {(x1 - x0) / (y1 - y0):.4f} left {l:.2f}% top {t:.2f}% width {r - l:.2f}% height {b - t:.2f}%')


def letter():
    paper = material('paper', (0.74, 0.66, 0.50), 0.9, bump=((40, 40, 40), 0.08), spots=((0.52, 0.42, 0.28), (14, 14, 14), 0.52, 0.8))
    slab('envelope', (-0.105, -0.072, 0), (0.105, 0.072, 0.003), paper, 0.001)
    mesh('flap', [(-0.105, 0.072, 0.0032), (0.105, 0.072, 0.0032), (0.006, -0.012, 0.0066), (-0.006, -0.012, 0.0066)], [(3, 2, 1, 0)], [paper])
    fold = material('fold', (0.42, 0.34, 0.22), 0.9)
    for x in (-1, 1):
        tube('fold', [((x * 0.104, 0.071, 0.0036), 0.0007), ((x * 0.006, -0.012, 0.0070), 0.0007)], fold, 6)
        tube('fold', [((x * 0.104, -0.071, 0.0032), 0.0005), ((x * 0.030, -0.004, 0.0034), 0.0005)], fold, 6)
    wax = material('wax', (0.42, 0.022, 0.018), 0.34, bump=((70, 70, 70), 0.10))
    lathe('wax', [(0, 0.0068), (0.013, 0.0068), (0.0145, 0.0082), (0.018, 0.0082), (0.020, 0.0060), (0.0205, 0.003)][::-1], wax, 48, (0, -0.012, 0.002))
    fit('letter', (460, 340), 1.05)


def sheet():
    """四隅がそり、折り目としみのある古い紙。文字は、画面のほうで上に組む"""
    n, m = 90, 64
    def lift(u, v):
        corner = sum(max(0, 1 - math.hypot((u - a) * 1.4, v - b) / r) ** 2 * h for a, b, r, h in ((0, 0, .34, .030), (1, 0, .42, .046), (1, 1, .26, .022), (0, 1, .20, .012)))
        return 0.004 + corner + 0.0022 * math.sin(u * 9 + v * 3) + 0.0016 * math.sin(v * 13 - u * 4) - 0.0030 * math.exp(-((u - 0.5) / 0.012) ** 2)
    verts = [((u - 0.5) * 1.42 + 0.004 * math.sin(v * 21) * (abs(u - 0.5) > 0.499), (v - 0.5) * 1.0 + 0.003 * math.sin(u * 26) * (abs(v - 0.5) > 0.499), lift(u, v)) for v in (j / m for j in range(m + 1)) for u in (i / n for i in range(n + 1))]
    paper = material('paper', (0.70, 0.61, 0.45), 0.92, bump=((26, 26, 26), 0.05), spots=((0.56, 0.45, 0.29), (3.1, 3.1, 3.1), 0.50, 0.92))
    mesh('sheet', verts, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], [paper], smooth=True)
    clip = steel()
    path = [(-0.52, 0.40, 0), (-0.52, 0.545, 0), (-0.488, 0.545, 0), (-0.488, 0.37, 0), (-0.462, 0.37, 0), (-0.462, 0.525, 0)]
    for a, b in zip(path, path[1:]):
        tube('clip', [((a[0], a[1], 0.014), 0.0035), ((b[0], b[1], 0.014), 0.0035)], clip, 12)
    fit('sheet', (1800, 1300), 1.02, lens=70, exposure=0.35)


def door():
    """縦の厚い板に、鉄の帯と鋲。右端に、鉄の輪の取っ手"""
    wood = [scanned('weathered_planks' if i % 2 else 'rough_wood', 1.3, c, 1.0, 0.9) for i, c in enumerate(((0.46, 0.36, 0.28), (0.40, 0.33, 0.27), (0.52, 0.40, 0.30)))]
    iron = scanned('rusty_metal_02', 0.7, (0.34, 0.31, 0.30), 0.8, 0.8)
    x = 0.0
    for i in range(6):
        w = (0.215, 0.19, 0.235, 0.20, 0.225, 0.215)[i]
        slab('plank', (x + 0.004, -0.035 - 0.012 * (i % 3), 0), (x + w - 0.004, 0.04, 2.9 + 0.01 * (i % 2)), wood[i % 3], 0.012)
        x += w
    slab('back', (0, 0.03, 0), (x, 0.06, 2.9), material('gap', (0.004, 0.003, 0.003), 1.0), 0)
    for z in (0.34, 1.42, 2.46):
        slab('band', (0, -0.075, z), (x - 0.10, -0.052, z + 0.125), iron, 0.006)
        slab('tip', (x - 0.12, -0.075, z + 0.030), (x - 0.045, -0.052, z + 0.095), iron, 0.01)
        for k in range(8):
            ball = lathe('stud', [(0.021, 0), (0.019, 0.009), (0.011, 0.016), (0, 0.018)], iron, 24)
            ball.location, ball.rotation_euler = (0.07 + k * 0.155, -0.075, z + 0.0625), (math.pi / 2, 0, 0)
    slab('plate', (x - 0.155, -0.085, 1.10), (x - 0.035, -0.058, 1.34), iron, 0.01)
    tube('ring', [((x - 0.095 + 0.062 * math.sin(a), -0.115 - 0.012 * math.cos(a), 1.185 + 0.062 * math.cos(a)), 0.0095) for a in (math.tau * i / 40 for i in range(41))], iron, 14)
    lamp('AREA', 190, (1.0, 0.80, 0.55), (0.2, -3.0, 3.2), (0.7, 0, 1.5), 0.8)
    lamp('AREA', 60, (0.50, 0.68, 1.0), (3.2, -2.0, 2.2), (0.7, 0, 1.4), 1.2)
    lens = 80
    far = x * lens / 36
    shoot(f'{out}/door.png', [round(v * SCALE) for v in (900, 2000)], (x / 2, -far * 2.23 - 0.08, 1.45), (90, 0, 0), lens, 0.1, SAMPLES)


for name in names.split(','):
    start()
    random.seed(7)
    sky(((0, (0.05, 0.055, 0.065)), (1, (0.10, 0.11, 0.13))), 1.0)
    globals()[name]()
