"""
Cyberpunk 2077 の世界の彩蛋：連絡先の黄色い板の前に立つ、おしゃべりな自動販売機と、転がり出る缶（切り抜きの絵）。
正面を画面と平行にしたまま、左から撮る（あおり）。顔の画面が、絵の中でもきっちり長方形になり、ページの側で、その上に表情を描ける。
缶は、転がると回る「底」と、回っても見た目の変わらない「胴」の 2 枚に分ける。

使い方: blender -b --factory-startup -P scripts/scenes/make_vendor.py -- <書き出し先> vendor can-body can-end
できたら: python scripts/make-cyber-eggs.py <書き出し先> cutouts
"""
import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, lamp, light_material, mesh, shoot, slab, start  # noqa: E402
from craft import QUICK, Skin, gather, painted, pipe, plain, ready  # noqa: E402
from shapes import lathe  # noqa: E402

SIDES = (-1, 1)
BOLD = 'C:/Windows/Fonts/impact.ttf'
KANJI = 'C:/Windows/Fonts/YuGothB.ttc'
# 顔の画面（正面から見た、左・下・右・上）
FACE = (-0.435, 1.370, 0.435, 1.790)


def words(text, size, at, mat, font=BOLD, side=False, deep=0.004, lean=0.0):
    """正面（side なら、左の側面）に貼る文字"""
    bpy.ops.object.text_add()
    one = bpy.context.object
    d = one.data
    d.body, d.size, d.align_x, d.align_y, d.extrude, d.shear = text, size, 'CENTER', 'CENTER', deep, lean
    d.font = bpy.data.fonts.load(font)
    bpy.ops.object.convert(target='MESH')
    one = bpy.context.object
    one.data.materials.clear()
    one.data.materials.append(mat)
    turn = Matrix.Rotation(math.radians(-90 if side else 0), 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X')
    one.matrix_world = Matrix.Translation(at) @ turn
    return one


def sticker(shapes, at, mat, side=False, tilt=0.0, lift=0.0):
    """平らな長円を並べた印。shapes は（横, 縦, 横の半径, 縦の半径, 傾き）"""
    verts, faces = [], []
    for x, z, a, b, turn in shapes:
        base, n = len(verts), 36
        for i in range(n):
            t = math.tau * i / n
            u, v = a * math.cos(t), b * math.sin(t)
            verts.append((x + u * math.cos(turn) - v * math.sin(turn), -lift, z + u * math.sin(turn) + v * math.cos(turn)))
        faces.append(tuple(range(base, base + n)))
    one = mesh('sticker', verts, faces, [mat])
    one.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(math.radians(-90 if side else 0), 4, 'Z') @ Matrix.Rotation(tilt, 4, 'Y')
    return one


HARE = [(0, 0, 0.075, 0.066, 0), (-0.036, 0.108, 0.020, 0.062, 0.12), (0.036, 0.108, 0.020, 0.062, -0.12)]
EYES = [(-0.030, 0.008, 0.016, 0.019, 0), (0.030, 0.008, 0.016, 0.019, 0), (0, -0.026, 0.008, 0.006, 0)]


def hollow(body, *holes):
    """胴に、窓の穴をあける"""
    for lo, hi in holes:
        cutter = slab('cutter', lo, hi, None, 0)
        cutter.data.materials.clear()
        cutter.hide_render = True
        cut = body.modifiers.new('cut', 'BOOLEAN')
        cut.operation, cut.object, cut.solver = 'DIFFERENCE', cutter, 'EXACT'
    bpy.context.view_layer.update()
    whole = bpy.data.meshes.new_from_object(body.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    body.modifiers.clear()
    body.data = whole
    for one in [o for o in bpy.context.scene.objects if o.name.startswith('cutter')]:
        bpy.data.objects.remove(one)
    return body


def ear(points, r, mat):
    """ネオン管の耳。points は、輪になる点（横, 縦）。角は丸める"""
    n, line = len(points), []
    for k in range(n):
        a, b, c, d = (Vector((points[(k + j) % n][0], 0, points[(k + j) % n][1])) for j in (-1, 0, 1, 2))
        for i in range(8):
            t = i / 8
            line.append(tuple(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return pipe('ear', line, r, mat, 12, closed=True)


def tin(at, mat, band, scale=1.0, r=0.046, tall=0.158):
    x, y, z = at
    r, tall = r * scale, tall * scale
    body = lathe('tin', [(0, 0), (r * 0.80, 0), (r, tall * 0.07), (r, tall * 0.90), (r * 0.80, tall), (0, tall)], mat, 40, at)
    ring = lathe('band', [(r * 1.004, tall * 0.26), (r * 1.012, tall * 0.27), (r * 1.012, tall * 0.70), (r * 1.004, tall * 0.71)], band, 40, at)
    mark = sticker([(0, tall * 0.44, r * 0.20, r * 0.62, 0.0)], (x, y - r * 1.02, z), mat, lift=0.002)
    return [body, ring, mark]


def vendor():
    shell = painted('shell', (0.46, 0.018, 0.030), 0.36, 0.0, under=(0.24, 0.23, 0.23), radius=0.010, amount=0.62, dirty=0.75, reach=0.07, scale=0.8, mottle=0.18)
    front = painted('front', (0.022, 0.024, 0.030), 0.40, 0.0, under=(0.20, 0.20, 0.21), radius=0.006, amount=0.5, dirty=0.5, reach=0.04)
    steel, dark = plain('steel', (0.46, 0.47, 0.49), 0.30, 1.0), plain('dark', (0.006, 0.006, 0.008), 0.45)
    glass = plain('glass', (0.004, 0.005, 0.008), 0.06)
    cyan, white, pink, amber, red, green = (light_material(n, c, p) for n, c, p in (('cyan', (0.0, 0.72, 1.0), 2.0), ('white', (0.75, 0.96, 1.0), 7.0), ('pink', (1.0, 0.02, 0.24), 2.2), ('amber', (1.0, 0.22, 0.01), 3.0), ('red', (1.0, 0.03, 0.05), 1.8), ('green', (0.1, 1.0, 0.3), 2.0)))
    paper = plain('paper', (0.72, 0.70, 0.64), 0.7)
    made = [hollow(slab('body', (-0.60, 0.0, 0.08), (0.60, 0.78, 1.92), shell, 0.045), ((-0.475, -0.1, 0.645), (0.235, 0.21, 1.19)), ((-0.365, -0.1, 0.225), (0.365, 0.10, 0.46)))]
    # 前の板。画面・陳列窓・取り出し口・操作盤の穴を残して、板をめぐらせる
    x0, z0, x1, z1 = FACE
    plates = [(-0.575, 0.13, -0.475, 1.875), (0.475, 0.13, 0.575, 1.875), (-0.475, 1.80, 0.475, 1.875), (-0.475, 1.19, 0.475, 1.36), (-0.475, 0.46, 0.475, 0.645), (-0.475, 0.13, 0.475, 0.225), (-0.475, 0.225, -0.365, 0.46), (0.365, 0.225, 0.475, 0.46), (0.235, 0.645, 0.475, 1.19)]
    made += [slab('plate', (a, -0.055, b), (c, 0.01, d), front, 0.007) for a, b, c, d in plates]
    # 顔：黒いガラスと、少し出た枠
    made += [slab('screen', (x0 - 0.02, -0.022, z0 - 0.02), (x1 + 0.02, 0.0, z1 + 0.02), glass, 0.0)]
    made += [slab('bezel', *box, dark, 0.006) for box in (((x0 - 0.026, -0.072, z0 - 0.026), (x1 + 0.026, -0.02, z0)), ((x0 - 0.026, -0.072, z1), (x1 + 0.026, -0.02, z1 + 0.026)), ((x0 - 0.026, -0.072, z0 - 0.026), (x0, -0.02, z1 + 0.026)), ((x1, -0.072, z0 - 0.026), (x1 + 0.026, -0.02, z1 + 0.026)))]
    # 陳列窓：明るい棚に、にんじん味ばかりが並ぶ
    made += [slab('inside', (-0.475, 0.16, 0.645), (0.235, 0.20, 1.19), plain('inside', (0.30, 0.42, 0.46), 0.6), 0), slab('roof', (-0.475, -0.02, 1.165), (0.235, 0.18, 1.19), white, 0)]
    kinds = [plain('tin' + str(k), c, 0.22, 0.55) for k, c in enumerate(((0.95, 0.22, 0.01), (0.90, 0.42, 0.02), (0.80, 0.08, 0.02), (0.95, 0.30, 0.05)))]
    label = plain('label', (0.82, 0.80, 0.74), 0.5)
    for row, z in enumerate((0.690, 0.945)):
        made.append(slab('shelf', (-0.475, -0.02, z - 0.045), (0.235, 0.17, z), front, 0.003))
        for k in range(5):
            x = -0.405 + k * 0.1425
            made += tin((x, 0.055, z), kinds[(k * 3 + row) % 4], label)
            made.append(slab('price', (x - 0.040, -0.034, z - 0.035), (x + 0.040, -0.018, z - 0.012), red if (k, row) in ((3, 0), (0, 1)) else cyan, 0.002))
    pane = plain('pane', (0.6, 0.9, 1.0), 0.02, clear=0.07)
    made.append(slab('pane', (-0.475, -0.036, 0.645), (0.235, -0.032, 1.19), pane, 0))
    # 操作盤
    made += [slab('slot', (0.285, -0.066, 1.085), (0.425, -0.05, 1.150), steel, 0.004), slab('slot', (0.300, -0.070, 1.112), (0.410, -0.062, 1.122), dark, 0), slab('lamp', (0.395, -0.062, 1.045), (0.425, -0.05, 1.062), green, 0.002)]
    made += [slab('key', (0.290 + 0.048 * i, -0.066, 0.985 - 0.046 * j), (0.328 + 0.048 * i, -0.05, 1.020 - 0.046 * j), steel, 0.004) for i in range(3) for j in range(4)]
    made += [slab('coin', (0.290, -0.064, 0.690), (0.424, -0.05, 0.800), steel, 0.005), slab('coin', (0.305, -0.068, 0.705), (0.409, -0.060, 0.765), dark, 0.003)]
    # 取り出し口
    made += [slab('hole', (-0.365, 0.05, 0.225), (0.365, 0.06, 0.46), dark, 0)]
    flap = slab('flap', (-0.35, -0.012, -0.200), (0.35, 0.004, 0.0), plain('flap', (0.030, 0.034, 0.040), 0.18), 0.004)
    flap.matrix_world = Matrix.Translation((0, -0.012, 0.448)) @ Matrix.Rotation(math.radians(-13), 4, 'X')
    made += [flap, slab('lip', (-0.375, -0.085, 0.205), (0.375, -0.03, 0.232), steel, 0.005)]
    # 店の名前と、縁の光
    made += [words('CARROT', 0.158, (-0.05, -0.060, 1.283), amber, lean=0.18), words('24H', 0.070, (0.405, -0.060, 1.275), cyan)]
    made += [pipe('edge', [(s * 0.588, -0.030, 0.20), (s * 0.588, -0.030, 1.82)], 0.0075, cyan, 8) for s in SIDES]
    made += [pipe('stripe', [(-0.34, -0.062, 1.205), (0.30, -0.062, 1.205)], 0.0045, cyan, 8)]
    # 耳。左は立ち、右は折れている（標志のうさぎと同じ）
    outer = [(-0.36, 1.95), (-0.43, 2.13), (-0.44, 2.34), (-0.37, 2.47), (-0.27, 2.37), (-0.20, 2.16), (-0.21, 1.95)]
    inner = [(-0.315, 2.02), (-0.365, 2.16), (-0.37, 2.30), (-0.345, 2.36), (-0.30, 2.29), (-0.262, 2.14), (-0.262, 2.02)]
    fold = [(0.21, 1.95), (0.17, 2.12), (0.23, 2.29), (0.40, 2.36), (0.58, 2.29), (0.66, 2.14), (0.55, 2.10), (0.42, 2.17), (0.37, 2.10), (0.36, 1.95)]
    inside = [(0.262, 2.02), (0.235, 2.12), (0.275, 2.23), (0.40, 2.285), (0.52, 2.245), (0.545, 2.185), (0.42, 2.235), (0.33, 2.17), (0.312, 2.02)]
    for line, r, mat in ((outer, 0.0155, cyan), (inner, 0.0105, pink), (fold, 0.0155, cyan), (inside, 0.0105, pink)):
        one = ear(line, r, mat)
        one.matrix_world = Matrix.Translation((0, 0.13, 0))
        made.append(one)
    made += [slab('mount', (s - 0.11, 0.08, 1.90), (s + 0.11, 0.18, 1.965), front, 0.012) for s in (-0.285, 0.285)]
    # 貼り紙と落書き
    made += [sticker(HARE, (-0.605, 0.40, 1.42), paper, True, 0.18), sticker(EYES, (-0.606, 0.40, 1.42), dark, True, 0.18, 0.001), words('兎', 0.44, (-0.604, 0.39, 0.86), paper, KANJI, True, 0.001)]
    made += [slab('tape', (-0.604, 0.06, 0.30), (-0.598, 0.72, 0.42), plain('tape', (0.62, 0.50, 0.02), 0.6), 0)]
    small = [(x * 0.62, z * 0.62, a * 0.62, b * 0.62, t) for x, z, a, b, t in HARE]
    made += [sticker(small, (-0.405, -0.057, 0.545), paper, tilt=-0.2), sticker([(x * 0.62, z * 0.62, a * 0.62, b * 0.62, t) for x, z, a, b, t in EYES], (-0.405, -0.058, 0.545), dark, tilt=-0.2, lift=0.001)]
    made += [slab('note', (0.10, -0.0575, 0.495), (0.31, -0.0565, 0.610), paper, 0), words('NO REFUND', 0.043, (0.205, -0.0585, 0.576), dark, deep=0.0005), words('NO PROBLEM', 0.038, (0.205, -0.0585, 0.530), dark, deep=0.0005)]
    made += [slab('foot', (s * 0.46 - 0.06, 0.05, 0.0), (s * 0.46 + 0.06, 0.70, 0.09), dark, 0.01) for s in SIDES]
    # 上から垂れる電線
    made += [pipe('wire', [(0.56, 0.30, 1.93), (0.64, 0.30, 1.70), (0.655, 0.32, 1.10), (0.64, 0.34, 0.40), (0.70, 0.36, 0.02)], 0.013, dark, 8)]
    return made


def night(front=150):
    """左の前から白い街灯、左のうしろから黄色い板の照り返し、右から赤いネオン"""
    world = bpy.data.worlds.new('night')
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0.42, 0.44, 0.40, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = 0.32
    lamp('AREA', front, (0.92, 0.97, 1.0), (-2.4, -3.6, 3.4), (0, 0, 1.1), 1.7)
    lamp('AREA', 110, (1.0, 0.86, 0.10), (-3.0, 0.9, 1.1), (-0.5, 0.4, 0.9), 1.6)
    lamp('AREA', 120, (1.0, 0.08, 0.24), (2.8, -0.6, 2.2), (0.4, 0.2, 1.3), 1.0)


def spots(places, size):
    """場面の中の点が、絵のどこに写るか（左上からの画素）"""
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    seen = [world_to_camera_view(scene, scene.camera, Vector(p)) for p in places]
    return [[s.x * size[0], (1 - s.y) * size[1]] for s in seen]


def can(part):
    """軸をこちらへ向けて寝かせた缶。底（end）だけが回る"""
    skin, label = Skin('tin', (0.92, 0.20, 0.008), 0.24, 0.55), plain('label', (0.84, 0.82, 0.76), 0.45)
    skin.dull(0.42, skin.ramp(skin.noise(30, 4), 0.5, 0.7))
    paint, steel, dark = skin.done(), plain('steel', (0.62, 0.63, 0.65), 0.24, 1.0), plain('dark', (0.02, 0.02, 0.022), 0.5)
    flat = Matrix.Rotation(math.radians(-90), 4, 'X')  # 軸を、奥へ
    if part == 'body':
        made = [lathe('body', [(0.80, 0.0), (1.0, 0.16), (1.0, 2.5), (0.82, 2.75), (0, 2.75)], paint, 96), lathe('band', [(1.004, 0.75), (1.010, 0.77), (1.010, 1.85), (1.004, 1.87)], label, 96)]
        for one in made:
            one.matrix_world = flat
        return made
    made = [lathe('end', [(0, 0.10), (0.66, 0.06), (0.72, 0.0), (0.78, -0.02), (0.84, 0.03), (0.86, 0.08)], steel, 96)]
    made[0].matrix_world = flat
    big = [(x * 5.4, z * 5.4 - 0.14, a * 5.4, b * 5.4, t) for x, z, a, b, t in HARE]
    made += [sticker(big, (0, 0.02, 0), paint), sticker([(x * 5.4, z * 5.4 - 0.14, a * 5.4, b * 5.4, t) for x, z, a, b, t in EYES], (0, 0.018, 0), dark)]
    return made


if __name__ == '__main__':
    out, *names = arguments()
    out = Path(out).resolve()
    for name in names:
        start()
        if name == 'vendor':
            gather('vendor', vendor())
            night()
            ready()
            size = (560, 960) if QUICK else (1120, 1920)
            where, lens = (-1.45, -7.4, 1.55), 88
            unit = lens / 36 / 7.4
            shoot(str(out / 'cut-vendor.png'), size, where, (90, 0, 0), lens, 0.25, 32 if QUICK else 192, shift=(1.45 * unit, (1.24 - 1.55) * unit))
            x0, z0, x1, z1 = FACE
            (l, t), (r, b) = spots([(x0, -0.022, z1), (x1, -0.022, z0)], size)
            (out / 'cut-vendor.json').write_text(json.dumps({'face': [l, t, r, b]}))
        else:
            gather('can', can(name.split('-')[1]))
            night(420)
            ready()
            size = (180, 180) if QUICK else (240, 240)
            unit = 60 / 36 / 7.0
            shoot(str(out / f'cut-{name}.png'), size, (-1.9, -7.0, 1.6), (90, 0, 0), 60, 0.35, 32 if QUICK else 128, shift=(1.55 * unit, -1.40 * unit))
