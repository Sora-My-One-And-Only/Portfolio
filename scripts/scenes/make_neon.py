"""
Cyberpunk 2077 の世界の彩蛋：停電のあと、うさぎに乗っ取られて点き直す、6 枚のネオン広告（横 3 枚 × 縦 2 枚）。
もとの広告（src/assets/textures/cyber-ads.webp）と同じ並びで、同じ物に、うさぎが入りこんでいる。
形は自分で組み、色と影は 3 段だけ、影と境目は黒い墨にする。ここで書き出すのは、立体から写した所まで（neon-<名前>.npz）。
湯気・回路・照り・文字と、にじみは、scripts/make-cyber-eggs.py が足す。

使い方: blender -b --factory-startup -P scripts/scenes/make_neon.py -- <書き出し先のフォルダ> [ramen leap rocker can carrot]
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
import ink  # noqa: E402
from cloth import capsule, thin, union  # noqa: E402
from craft import pipe, plain  # noqa: E402
from kit import arguments, mesh, start  # noqa: E402
from make_rocker import UP, arm, ball, head, hoop, paw  # noqa: E402
from shapes import lathe  # noqa: E402

BIG = 1024
YELLOW, CYAN, RED = (1.0, 0.93, 0.0), (0.0, 0.94, 0.98), (1.0, 0.07, 0.12)
SIDES = (-1, 1)

# 質感の名前 → 塗り方と色。flat はべた塗り、line は暗い地に光る線、chrome は磨いた金属、gem は切り子、black は墨
INKS = {'Y': ('flat', YELLOW), 'C': ('flat', CYAN), 'R': ('flat', RED), 'W': ('flat', (1, 1, 1)), 'K': ('black', (0, 0, 0)), 'LR': ('line', RED), 'LC': ('line', CYAN), 'LY': ('line', YELLOW), 'S': ('chrome', (0.86, 0.90, 0.94)), 'SC': ('chrome', CYAN), 'G': ('gem', RED), 'GC': ('gem', CYAN)}
MAT, OUT = {}, []


def fresh():
    start()
    MAT.clear()
    MAT.update({name: plain(name, (0.5, 0.5, 0.5)) for name in INKS})


def rabbit(**swap):
    """兔の部品（make_rocker）の質感を、ネオンの色に置き換える"""
    names = dict(fur='Y', leather='K', cotton='K', chrome='S', dark='K', joint='K', steel='C', pink='K', thread='Y', rubber='K', glass='K', red='R', carrot='R', leaf='C')
    names.update(swap)
    return {part: MAT[ink_] for part, ink_ in names.items()}


def lump(name, parts, mat, voxel=0.014, faces=9000):
    one = union(parts, voxel, 3)
    thin(one, faces)
    one.name = name
    one.data.materials.clear()
    one.data.materials.append(MAT[mat])
    for p in one.data.polygons:
        p.use_smooth, p.material_index = True, 0
    return one


def move(objs, matrix):
    bpy.context.view_layer.update()
    for one in objs:
        one.matrix_world = matrix @ one.matrix_world


# ---- 撮って、ネオンに塗る ----

def film(name, eye, at, wide, bend=0.5, jump=0.10):
    """撮った面の向き・奥行き・部品から、黒い影と境目の入った絵を作って、書き出す"""
    ink.camera(eye, at, wide, (BIG, BIG))
    raw = Path(bpy.app.tempdir) / f'{name}.exr'
    for i, one in enumerate(o for o in bpy.context.scene.objects if o.type == 'MESH'):
        one['part'] = i + 1
    kinds = {one['part']: one.data.materials[0].name for one in bpy.context.scene.objects if one.type == 'MESH'}
    ink.film(raw, 8)
    colour, normal, depth, index = ink.read(raw)
    alpha = np.clip(colour[..., 3], 0, 1)
    turn = np.array(bpy.context.scene.camera.matrix_world.to_3x3())
    n = normal @ turn  # カメラから見た向き（横・縦・手前）
    n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-4)
    shade = n @ (np.array([-0.52, 0.62, 0.59]))
    line = ink.lines(normal, depth, index, alpha, 2, bend, jump)
    line = np.clip(ink.box(ink.box(line, 2, 0), 2, 1) * 2.6 - 0.2, 0, 1)
    out = np.zeros((BIG, BIG, 3), np.float32)
    # 影の中でも形が消えないように、いちばん外の縁だけは、色の線で残す
    solid = (alpha > 0.5).astype(np.float32)
    rim_line = solid * ink.smooth(1 - ink.blur(solid[..., None], 3)[..., 0], 0.04, 0.16)
    masks = {}
    for part, kind in kinds.items():
        mask = (np.abs(index - part) < 0.5) & (alpha > 0.5)
        if not mask.any():
            continue
        masks.setdefault(kind, np.zeros((BIG, BIG), bool))[mask] = True
        way, tint = INKS[kind]
        tint = np.array(tint, np.float32)
        if way == 'flat':
            c = tint * ink.smooth(shade, -0.36, -0.28)[..., None]
            c = np.maximum(c * (1 - line[..., None]), tint * rim_line[..., None])
        elif way == 'black':
            c = np.zeros_like(out)
        elif way == 'line':
            rim = ink.smooth(1 - n[..., 2], 0.45, 0.95)
            c = tint * (0.20 + 0.20 * np.clip(shade, 0, 1) + 0.70 * rim)[..., None] + (tint * 0.85 + 0.15) * line[..., None]
        elif way == 'gem':
            c = tint * (0.16 + 0.95 * np.clip(shade * 0.6 + 0.35, 0, 1) ** 1.6)[..., None] + (tint * 0.6 + 0.4) * (line * 0.8)[..., None]
        else:
            # 磨いた金属：映りこむ空の高さで、明るい帯と黒い帯に分ける
            up = 2 * n[..., 2] * n[..., 1]
            side = 2 * n[..., 2] * n[..., 0]
            sky = up * 0.85 - side * 0.5
            v = 0.16 + 0.80 * ink.smooth(sky, 0.06, 0.62) + 0.42 * ink.smooth(-sky, 0.45, 0.85)
            v = v * (1 - 0.94 * ink.smooth(sky, -0.20, -0.10) * (1 - ink.smooth(sky, 0.04, 0.10)))
            c = (tint * v[..., None] + 0.6 * ink.smooth(sky, 0.80, 0.95)[..., None]) * (1 - line[..., None])
            # うしろから当たるネオン
            c = c + np.array(CYAN) * (0.9 * ink.smooth(-n[..., 1] - n[..., 0] * 0.4, 0.72, 0.92))[..., None] * (kind == 'S')
        out[mask] = c[mask]
    np.savez_compressed(OUT[0] / f'neon-{name}.npz', image=np.clip(out, 0, 1.4).astype(np.float16), solid=alpha > 0.5, black=masks.get('K', np.zeros((BIG, BIG), bool)))


# ---- 広告（文字だけの 1 枚は、make-cyber-eggs.py） ----

def ramen():
    """どんぶりから、うさぎが顔を出している。箸は、折れた耳をつまんでいる"""
    m = rabbit(glass='K', steel='Y')
    made = head(m, UP, (4, -6, -12), False)
    for one in list(made):
        # 色めがねと、くわえたにんじんは外す（この子は、つかまった側）
        if one.name.split('.')[0] in ('lens', 'rim', 'temple', 'bridge', 'carrot', 'leaf', 'ring'):
            bpy.data.objects.remove(one)
            made.remove(one)
    move(made, Matrix.Translation((-0.02, 0.10, -0.42)) @ Matrix.Scale(1.02, 4))
    lathe('bowl', [(0.36, -0.42), (0.38, -0.30), (0.52, -0.24), (0.78, 0.02), (0.96, 0.36), (1.00, 0.52), (0.95, 0.53), (0.90, 0.36)], MAT['Y'], 128)
    for z, r in ((0.43, 0.985), (0.175, 0.875)):
        hoop('stripe', (0, 0, z), (0, 0, 1), r, 0.017, MAT['K'], 8, 96)
    # 鉢の帯の、うさぎの顔
    for k in range(-4, 5):
        a = math.radians(-90 + k * 20)
        at = Vector((math.cos(a) * 0.945, math.sin(a) * 0.945, 0.275))
        ball('stamp', at, 0.058, MAT['K'], (1, 1, 0.92))
        for s in SIDES:
            side = Vector((-math.sin(a), math.cos(a), 0))
            pipe('stamp', [tuple(at + side * 0.026 * s + Vector((0, 0, 0.02))), tuple(at + side * 0.040 * s + Vector((0, 0, 0.115)))], [0.020, 0.017], MAT['K'], 8)
    # めん：縁に沿って波打つ束
    rng = np.random.default_rng(4)
    for k in range(9):
        r, z = 0.50 + 0.052 * k, 0.60 - 0.010 * k + (0.02 if k % 2 else 0)
        wave, slip = rng.integers(7, 12), rng.uniform(0, 6)
        pipe('noodle', [(math.cos(a) * (r + 0.03 * math.sin(a * wave + slip)), math.sin(a) * (r + 0.03 * math.sin(a * wave + slip)), z + 0.03 * math.sin(a * wave * 1.3 + slip)) for a in np.linspace(math.pi * 1.02, math.pi * 1.98, 90)], 0.032, MAT['Y'], 10)
    for s in SIDES:
        lump('paw', [capsule((s * 0.50, -0.80, 0.62), (s * 0.50, -0.93, 0.56), 0.105, 0.10, (1.1, 0.8)), *(capsule((s * 0.50 + 0.062 * k, -0.95, 0.56), (s * 0.50 + 0.066 * k, -0.985, 0.46), 0.045, 0.042) for k in (-1, 0, 1))], 'Y')
    # なると
    turn = Matrix.Translation((0.76, -0.55, 0.70)) @ Matrix.Rotation(0.35, 4, 'Z') @ Matrix.Rotation(1.25, 4, 'X')
    cake = lathe('cake', [(0, 0.03), (0.17, 0.03), (0.185, 0), (0.17, -0.03), (0, -0.03)], MAT['W'], 48)
    swirl = pipe('swirl', [(math.cos(a) * a * 0.0125, math.sin(a) * a * 0.0125, 0.032) for a in np.linspace(1.2, 10.5, 60)], 0.013, MAT['K'], 8)
    move([cake, swirl], turn)
    # 箸：右上から、折れた耳の先をはさむ
    for z, y in ((0.045, -0.12), (-0.075, 0.02)):
        pipe('stick', [(0.36, y, 1.29 + z), (1.36, y - 0.1, 1.62 + z * 2.6)], [0.022, 0.044], MAT['C'], 16)
    film('ramen', (0, -6, 1.55), (0.06, 0, 0.62), 2.62)


def leap():
    """赤い線でできた、跳ぶうさぎ。体に回路が走る"""
    parts = [capsule((-0.32, 0, 0.26), (0.34, 0, 0.06), 0.27, 0.35, (1, 0.8)), capsule((-0.52, 0, 0.42), (-0.70, 0, 0.56), 0.20, 0.20)]
    parts += [capsule((-0.78, 0, 0.60), (-0.86, 0, 0.58), 0.235, 0.21, (1, 0.9)), capsule((-0.98, 0, 0.53), (-1.07, 0, 0.50), 0.135, 0.105)]
    lump('body', parts, 'LR', 0.016, 14000)
    for y, lift in ((-0.13, 0.0), (0.12, 0.10)):
        lump('ear', [capsule((-0.70, y, 0.76 + lift * 0.4), (-0.30, y * 1.3, 0.98 + lift), 0.085, 0.115, (1, 0.45)), capsule((-0.30, y * 1.3, 0.98 + lift), (0.24, y * 1.5, 1.02 + lift * 1.5), 0.115, 0.045, (1, 0.45))], 'LR')
        lump('fore', [capsule((-0.42, y * 1.3, 0.12), (-0.86, y * 1.3, -0.12 - lift), 0.115, 0.085), capsule((-0.86, y * 1.3, -0.12 - lift), (-1.16, y * 1.3, -0.02 - lift), 0.085, 0.070)], 'LR')
        lump('hind', [capsule((0.42, y * 1.6, 0.02), (0.80, y * 1.6, -0.26 + lift), 0.245, 0.130), capsule((0.80, y * 1.6, -0.26 + lift), (0.98, y * 1.6, -0.52 + lift), 0.125, 0.085), capsule((0.98, y * 1.6, -0.52 + lift), (1.30, y * 1.6, -0.72 + lift), 0.085, 0.060)], 'LR')
    lump('tail', [capsule((0.70, 0, 0.30), (0.78, 0, 0.36), 0.135, 0.125)], 'LR')
    eye = Vector((-0.92, -0.205, 0.66))
    for t in SIDES:
        pipe('eye', [tuple(eye + Vector((0.055 * t, -0.01, 0.055))), tuple(eye + Vector((-0.055 * t, -0.01, -0.055)))], 0.017, MAT['W'], 8)
    film('leap', (0, -6, 0.22), (0.05, 0, 0.22), 2.86, 0.8, 0.16)


def rocker():
    """乗っ取った本人。色めがねで、にやりと笑う"""
    move(head(rabbit(steel='C', glass='K', thread='Y'), UP, (-2, -9, 17), False), Matrix.Identity(4))
    film('rocker', (0.10, -6, 1.40), (0.09, 0, 1.50), 1.72, 0.42, 0.07)


def can():
    """炭酸のかわりに、しぶきの耳が飛び出す缶"""
    made = [lathe('can', [(0, -0.72), (0.33, -0.72), (0.37, -0.69), (0.44, -0.60), (0.44, 0.52), (0.36, 0.64), (0.365, 0.665), (0.34, 0.67), (0.33, 0.645), (0, 0.64)], MAT['SC'], 128)]

    def wrap(cx, cz, rx, rz, mat, lift=0.004, lean=0.0):
        """円筒の胴に貼りつける、長円の印"""
        rings, turns, r = 10, 48, 0.44 + lift
        pts = [(cx, cz)] + [(cx + rx * k / rings * math.cos(t) * math.cos(lean) - rz * k / rings * math.sin(t) * math.sin(lean), cz + rx * k / rings * math.cos(t) * math.sin(lean) + rz * k / rings * math.sin(t) * math.cos(lean)) for k in range(1, rings + 1) for t in np.linspace(0, math.tau, turns, endpoint=False)]
        faces = [(0, 1 + i, 1 + (i + 1) % turns) for i in range(turns)] + [(1 + (k - 1) * turns + i, 1 + k * turns + i, 1 + k * turns + (i + 1) % turns, 1 + (k - 1) * turns + (i + 1) % turns) for k in range(1, rings) for i in range(turns)]
        one = mesh('mark', [(r * math.sin(u / 0.44), -r * math.cos(u / 0.44), v) for u, v in pts], faces, [MAT[mat]], smooth=True)
        made.append(one)
    wrap(0.02, -0.16, 0.285, 0.245, 'C')
    for s in SIDES:
        wrap(0.02 + s * 0.135, 0.235, 0.078, 0.225, 'C', 0.0045, -s * 0.12)
        wrap(0.02 + s * 0.140, 0.225, 0.034, 0.140, 'K', 0.010, -s * 0.12)
        wrap(0.02 + s * 0.115, -0.125, 0.058, 0.066, 'K', 0.010)
    wrap(0.02, -0.215, 0.030, 0.021, 'K', 0.010)
    for s in SIDES:
        wrap(0.02 + s * 0.036, -0.268, 0.042, 0.011, 'K', 0.010, s * 0.5)
    ears = [[(-0.10, 0, 0.60), (-0.20, 0, 0.92), (-0.34, 0, 1.24)], [(0.10, 0, 0.60), (0.24, 0, 0.94), (0.52, 0, 1.12)]]
    for line in ears:
        made.append(lump('splash', [capsule(line[0], line[1], 0.075, 0.115, (1, 0.6)), capsule(line[1], line[2], 0.115, 0.050, (1, 0.6))], 'SC'))
    made.append(lump('crown', [capsule((-0.2, -0.05, 0.64), (0.2, -0.05, 0.64), 0.075, 0.075), *(capsule((x, -0.16, 0.64), (x * 1.35, -0.24, 0.64 + h), 0.050, 0.024) for x, h in ((-0.25, 0.20), (-0.10, 0.13), (0.06, 0.17), (0.24, 0.12)))], 'SC'))
    for x, z, r in ((-0.52, 1.16, 0.050), (-0.42, 1.44, 0.034), (0.02, 1.22, 0.044), (0.18, 1.40, 0.030), (0.72, 1.18, 0.052), (0.66, 0.92, 0.036), (-0.60, 0.86, 0.032), (0.84, 1.40, 0.028)):
        made.append(ball('drop', (x, -0.1, z), r, MAT['SC'], (1, 1, 1.25)))
    move(made, Matrix.Translation((-0.05, 0, -0.18)) @ Matrix.Rotation(math.radians(13), 4, 'Y'))
    film('can', (0, -6, 1.5), (0.09, 0, 0.20), 2.30, 0.6, 0.10)


def carrot():
    """銀の手の上で、切り子のにんじんが光る"""
    profile = [(0.0, -0.78), (0.085, -0.52), (0.165, -0.16), (0.245, 0.20), (0.262, 0.38), (0.17, 0.50), (0.0, 0.52)]
    root = lathe('root', profile, MAT['G'], 7, smooth=False)
    leaves = []
    for k, (lean, tall) in enumerate(((-0.42, 0.46), (0.0, 0.62), (0.44, 0.44), (-0.2, 0.36), (0.22, 0.38))):
        leaves.append(lathe('leaf', [(0.0, 0), (0.060, tall * 0.35), (0.045, tall * 0.7), (0.0, tall)], MAT['G'], 5, smooth=False))
        move(leaves[-1:], Matrix.Translation((0, -0.05 * (k > 2), 0.46)) @ Matrix.Rotation(lean, 4, 'Y'))
    move([root, *leaves], Matrix.Translation((0.02, 0, 0.72)) @ Matrix.Rotation(math.radians(-15), 4, 'Y') @ Matrix.Rotation(0.3, 4, 'Z'))
    m, made = rabbit(chrome='S', joint='K', red='R'), []
    # 手のひらを上にして、右下からのびる腕
    arm((1.62, 0.3, -1.42), (0.98, 0.05, -0.98), (0.40, -0.02, -0.72), m, made)
    lump('palm', [capsule((0.30, 0, -0.66), (-0.22, 0, -0.60), 0.175, 0.185, (1, 1.25))], 'S')
    for y, reach, lift in ((-0.17, -0.52, 0.18), (0.02, -0.60, 0.22), (0.20, -0.54, 0.24)):
        a, b, c = (-0.30, y, -0.56), (reach, y * 1.1, -0.44 + lift * 0.3), (reach - 0.08, y * 1.1, -0.20 + lift)
        lump('finger', [capsule(a, b, 0.088, 0.080)], 'S')
        ball('knuckle', b, 0.066, MAT['K'])
        lump('finger', [capsule(tuple(np.array(b) + (-0.02, 0, 0.055)), c, 0.076, 0.062)], 'S')
    lump('thumb', [capsule((0.24, -0.20, -0.52), (0.40, -0.26, -0.28), 0.080, 0.066)], 'S')
    film('carrot', (0, -6, 0.9), (0.10, 0, 0.27), 2.90, 0.5, 0.10)


ADS = [ramen, leap, rocker, can, carrot]

if __name__ == '__main__':
    out, *names = arguments()
    OUT.append(Path(out).resolve())
    for ad in ADS:
        if not names or ad.__name__ in names:
            fresh()
            ad()
            print('DONE', ad.__name__)
