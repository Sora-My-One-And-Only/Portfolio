"""
2077 の街の、窓の向こう：16 の部屋を、真正面から 1 枚に写す（横 4 × 縦 4。1 部屋は 3.25 m 四方、奥行き 3 m）。
  blender -b --factory-startup -P cyber_rooms.py -- <書き出し先の png> [横の画素数]
いちばん上の段は店（下の 4 種類の壁と同じ順）、次の 2 段は住まいと仕事場、いちばん下の段は、窓ぎわに掛かった、すだれやカーテン。
ページでは、この絵を部屋の奥に置き、斜めにのぞくと、横の壁や床が見えるようにする（cyber-facade.ts の room）
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from craft import ready  # noqa: E402
from cyber_film import plain, shoot  # noqa: E402
from cyber_heap import Heap  # noqa: E402
from cyber_parts import plant, skins  # noqa: E402
from kit import arguments, start  # noqa: E402

SIDE, BACK = 3.25, 2.9
GOODS = ('red', 'teal', 'ochre', 'white', 'cloth-b', 'wood', 'cloth-a', 'zinc')
GLOW = {'cyan': (0.25, 0.9, 1.0), 'pink': (1.0, 0.16, 0.5), 'warm': (1.0, 0.62, 0.25), 'green': (0.35, 1.0, 0.5), 'pale-light': (0.85, 0.95, 1.0), 'ember': (1.0, 0.16, 0.06)}


def light(at, colour, power, size=(1.6, 0.5), turn=(0, 0, 0)):
    data = bpy.data.lights.new('lamp', 'AREA')
    data.shape, data.size, data.size_y, data.energy, data.color = 'RECTANGLE', *size, power, colour
    ob = bpy.data.objects.new('lamp', data)
    ob.location, ob.rotation_euler, ob.visible_camera = at, turn, False
    bpy.context.scene.collection.objects.link(ob)


def shell(w: Heap, wall):
    w.box(wall, (0, BACK, 0), (SIDE, BACK + 0.2, SIDE), 0.001)
    w.box('stone', (0, 0.02, 0), (SIDE, BACK, 0.12), 0.001)
    w.box('white', (0, 0.02, 2.98), (SIDE, BACK, SIDE), 0.001)
    w.boxes(wall, [(-0.04, 0.02, 0), (SIDE - 0.02, 0.02, 0)], [(0.02, BACK, SIDE), (SIDE + 0.04, BACK, SIDE)], 0.001)


def shelf(w: Heap, x0, x1, zs, y=2.35, kind='boxes', mat='wood'):
    """棚。kind は、のせる物：箱・びん・本・鉢"""
    w.boxes(mat, [(x0, y, z) for z in zs], [(x1, BACK, z + 0.035) for z in zs], 0.004)
    w.boxes(mat, [(x0, y, zs[0]), (x1 - 0.035, y, zs[0])], [(x0 + 0.035, BACK, zs[-1] + 0.4), (x1, BACK, zs[-1] + 0.4)], 0.004)
    for z in zs:
        x = x0 + 0.07
        while x < x1 - 0.12:
            wide, tall = {'boxes': (w.rng.uniform(0.16, 0.34), w.rng.uniform(0.14, 0.32)), 'bottles': (0.075, w.rng.uniform(0.2, 0.3)), 'books': (w.rng.uniform(0.035, 0.07), w.rng.uniform(0.22, 0.33)), 'bowls': (0.18, 0.09)}[kind]
            wide = min(wide, x1 - 0.06 - x)
            mat_ = GOODS[w.rng.randrange(len(GOODS))]
            if kind in ('bottles', 'bowls'):
                w.loft(mat_ if kind == 'bottles' else 'white', (x, x + wide, z + 0.035, z + 0.035 + tall), min(wide, tall) * 0.3, [(0, y + 0.18), (0, y + 0.09), (0.012, y + 0.07)])
            else:
                w.box(mat_, (x, y + 0.05, z + 0.035), (x + wide, BACK - 0.05, z + 0.035 + tall), 0.008)
            x += wide + (0.006 if kind == 'books' else w.rng.uniform(0.02, 0.09))


def rabbit(w: Heap, x, z, y, big, mat='black'):
    """耳の長い人影"""
    w.disc(mat, x, z, 0.30 * big, [(0, y + 0.1), (0, y), (0.05 * big, y - 0.04)], smooth=True)
    for side, lean, tall in ((-1, -0.10, 0.62), (1, 0.16, 0.50)):
        a, b = np.array((x + side * 0.13 * big, z + 0.2 * big)), np.array((x + side * 0.13 * big + lean * big, z + (0.2 + tall) * big))
        d = b - a
        out = np.array((-d[1], d[0])) / np.linalg.norm(d) * 0.10 * big
        w.prism(mat, [tuple(a + d * t + out * math.sin(math.pi * (0.2 + 0.78 * t)) * s) for s, ts in ((1, np.linspace(0, 1, 9)), (-1, np.linspace(1, 0, 9))) for t in ts], y, y + 0.06, 'y')
    w.loft(mat, (x - 0.42 * big, x + 0.42 * big, z - 1.6 * big, z - 0.24 * big), 0.2 * big, [(0, y + 0.1), (0, y)])


def garage(w):
    shell(w, 'concrete')
    w.box('teal', (0.3, BACK - 0.05, 1.35), (1.9, BACK, 2.55), 0.01)
    for k in range(9):
        x, z = 0.45 + 0.16 * k, 2.35 - 0.08 * (k % 3)
        w.box(('steel', 'ochre', 'red')[k % 3], (x, BACK - 0.09, z - 0.42 - 0.1 * (k % 2)), (x + 0.045, BACK - 0.05, z), 0.006)
        w.box('steel', (x - 0.03, BACK - 0.10, z - 0.06), (x + 0.075, BACK - 0.05, z), 0.01)
    shelf(w, 2.05, 3.1, (0.3, 0.95, 1.6, 2.25))
    w.box('wood', (0.25, 1.9, 0.92), (1.95, BACK, 1.0), 0.01)
    w.boxes('red', [(0.35, 2.0, 0.12 + 0.26 * k) for k in range(3)], [(1.0, BACK, 0.35 + 0.26 * k) for k in range(3)], 0.012)
    light((1.6, 1.4, 2.9), (1.0, 0.86, 0.66), 95)


def kitchen(w):
    shell(w, 'wood')
    shelf(w, 0.2, 3.05, (1.75, 2.2), kind='bowls')
    shelf(w, 0.2, 1.3, (1.32,), kind='bottles')
    w.box('zinc', (1.5, 1.9, 1.5), (2.9, BACK, 1.72), 0.02)
    w.box('steel', (0.1, 2.0, 0.12), (3.15, BACK, 1.0), 0.01)
    w.loft('zinc', (2.0, 2.6, 1.0, 1.38), 0.05, [(0, 2.5), (0, 2.1), (0.02, 2.08)])
    for k in range(6):
        w.box(('print', 'ink')[k % 2], (0.35 + 0.44 * k, 1.75, 2.62), (0.60 + 0.44 * k, 1.77, 2.95), 0.002)
    rabbit(w, 1.05, 1.62, 1.5, 0.62, 'ink')
    w.loft('cloth-b', (0.80, 1.30, 0.6, 1.40), 0.08, [(0, 1.5), (0, 1.44)])
    light((1.6, 1.2, 2.9), (1.0, 0.60, 0.26), 120, (2.4, 0.5))


def hall(w):
    shell(w, 'pale')
    w.box('steel', (1.05, BACK - 0.1, 0.12), (2.25, BACK, 2.45), 0.02)
    w.boxes('zinc', [(1.15, BACK - 0.14, 0.14), (1.66, BACK - 0.14, 0.14)], [(1.64, BACK - 0.05, 2.32), (2.15, BACK - 0.05, 2.32)], 0.01)
    w.box('cyan', (1.45, BACK - 0.13, 2.52), (1.85, BACK - 0.08, 2.66), 0.004)
    for c in range(3):
        for r in range(6):
            w.box('teal', (0.14 + 0.27 * c, BACK - 0.12, 0.7 + 0.27 * r), (0.39 + 0.27 * c, BACK, 0.95 + 0.27 * r), 0.01)
            w.box('black', (0.19 + 0.27 * c, BACK - 0.13, 0.87 + 0.27 * r), (0.34 + 0.27 * c, BACK - 0.11, 0.89 + 0.27 * r), 0.002)
    plant(w, 2.75, 0.5, 2.2, 1.0, 34)
    light((1.6, 1.3, 2.9), (0.75, 0.95, 1.0), 100, (0.4, 2.0))


def depot(w):
    shell(w, 'concrete')
    shelf(w, 0.15, 1.6, (0.2, 1.0, 1.8), 1.9, mat='ochre')
    shelf(w, 1.7, 3.1, (0.2, 1.0, 1.8), 1.9, mat='ochre')
    light((1.0, 1.2, 2.9), (1.0, 0.88, 0.6), 60, (0.3, 2.0))
    light((2.4, 1.2, 2.9), (1.0, 0.88, 0.6), 60, (0.3, 2.0))


def den(w):
    shell(w, 'cloth-a')
    shelf(w, 0.15, 1.35, (0.3, 0.8, 1.3, 1.8, 2.3), kind='books')
    w.box('ink', (1.75, BACK - 0.03, 1.35), (2.75, BACK, 2.45), 0.004)
    rabbit(w, 2.25, 1.85, BACK - 0.06, 0.62, 'red')
    w.loft('teal', (1.6, 3.0, 0.2, 0.95), 0.12, [(0, BACK), (0, 1.9), (0.06, 1.84)])
    w.tube('steel', [(2.95, 1.7, 0.1), (2.95, 1.7, 1.7)], 0.016, 8)
    w.loft('warm', (2.80, 3.10, 1.66, 1.98), 0.08, [(0, 1.85), (0, 1.6), (0.05, 1.56)])
    light((2.4, 1.2, 2.6), (1.0, 0.58, 0.26), 55, (0.6, 0.6))


def galley(w):
    shell(w, 'white')
    w.boxes('teal', [(0.12 + 0.62 * k, 2.4, 1.95) for k in range(3)], [(0.70 + 0.62 * k, BACK, 2.75) for k in range(3)], 0.012)
    w.box('white', (2.2, 2.0, 0.12), (3.0, BACK, 2.1), 0.03)
    w.boxes('steel', [(2.27, 1.97, 0.8), (2.27, 1.97, 1.5)], [(2.31, 2.0, 1.25), (2.31, 2.0, 1.95)], 0.006)
    w.box('steel', (0.1, 2.15, 0.12), (2.1, BACK, 1.0), 0.01)
    w.box('pale-light', (0.2, 2.42, 1.90), (1.9, 2.5, 1.94), 0.003)
    shelf(w, 0.3, 1.6, (1.0,), 2.5, 'bottles')
    light((1.5, 1.3, 2.9), (0.80, 1.0, 0.84), 95, (1.4, 0.2))


def bedroom(w):
    shell(w, 'cloth-b')
    w.loft('cloth-c', (0.4, 2.9, 0.2, 1.05), 0.14, [(0, BACK), (0, 1.6), (0.07, 1.54)])
    w.boxes('print', [(0.7, 1.7, 0.9), (1.8, 1.7, 0.9)], [(1.5, 2.6, 1.15), (2.6, 2.6, 1.15)], 0.06)
    a = np.linspace(-0.6, math.pi * 1.35, 24)
    w.tube('pink', [(1.0 + 0.36 * math.cos(t), BACK - 0.06, 2.05 + 0.36 * math.sin(t)) for t in a], 0.024, 8)
    w.tube('cyan', [(1.75, BACK - 0.06, 1.75), (2.05, BACK - 0.06, 2.4), (2.2, BACK - 0.06, 2.0), (2.7, BACK - 0.06, 2.4)], 0.02, 8)
    light((1.6, 1.4, 2.8), (1.0, 0.24, 0.62), 60)


def nest(w):
    shell(w, 'stone')
    w.box('black', (0.3, 2.0, 0.95), (2.95, BACK, 1.02), 0.01)
    for x, z, a, b, m in ((0.45, 1.15, 0.85, 0.55, 'cyan'), (1.38, 1.15, 0.72, 0.46, 'pink'), (2.18, 1.15, 0.66, 0.9, 'cyan'), (0.55, 1.80, 0.72, 0.46, 'green'), (1.38, 1.72, 0.72, 0.5, 'cyan')):
        w.box('black', (x - 0.03, 2.55, z - 0.03), (x + a + 0.03, 2.62, z + b + 0.03), 0.01)
        w.box(m, (x, 2.54, z), (x + a, 2.56, z + b), 0.002)
        w.boxes('black', [(x + 0.04, 2.53, z + b * (0.15 + 0.17 * k)) for k in range(4)], [(x + a * (0.35 + 0.13 * ((k * 3) % 4)), 2.545, z + b * (0.20 + 0.17 * k)) for k in range(4)], 0.001)
    w.loft('black', (1.25, 1.95, 0.4, 1.45), 0.18, [(0, 1.7), (0, 1.55), (0.05, 1.5)])
    light((1.6, 1.4, 2.8), (0.2, 0.75, 1.0), 45)


def servers(w):
    shell(w, 'steel')
    for k in range(4):
        x = 0.14 + 0.76 * k
        w.box('black', (x, 1.9, 0.12), (x + 0.68, BACK, 2.75), 0.02)
        w.boxes('steel', [(x + 0.05, 1.88, 0.25 + 0.16 * r) for r in range(15)], [(x + 0.63, 1.92, 0.37 + 0.16 * r) for r in range(15)], 0.006)
        for r in range(15):
            for q in range(3):
                if w.rng.random() < 0.7:
                    w.box(('cyan', 'green', 'cyan', 'ember')[w.rng.randrange(4)], (x + 0.10 + 0.09 * q, 1.87, 0.29 + 0.16 * r), (x + 0.15 + 0.09 * q, 1.885, 0.32 + 0.16 * r), 0.002)
    light((1.6, 1.2, 2.9), (0.35, 0.8, 1.0), 75, (2.6, 0.2))


def bureau(w):
    shell(w, 'pale')
    w.box('white', (0.5, BACK - 0.05, 1.45), (2.2, BACK, 2.5), 0.01)
    w.tube('red', [(0.7, BACK - 0.06, 1.65), (1.1, BACK - 0.06, 1.95), (1.4, BACK - 0.06, 1.8), (2.0, BACK - 0.06, 2.3)], 0.014, 6)
    w.boxes('steel', [(2.4, 2.3, 0.12), (2.4, 2.3, 0.9)], [(3.05, BACK, 0.86), (3.05, BACK, 1.64)], 0.02)
    w.box('wood', (0.2, 1.7, 0.9), (2.3, 2.5, 0.96), 0.01)
    for x in (0.5, 1.45):
        w.box('black', (x, 2.0, 1.02), (x + 0.6, 2.06, 1.42), 0.01)
    light((0.9, 1.3, 2.9), (0.92, 0.98, 1.0), 70, (0.25, 2.0))
    light((2.3, 1.3, 2.9), (0.92, 0.98, 1.0), 70, (0.25, 2.0))


def laundry(w):
    shell(w, 'teal')
    for c in range(3):
        for r in range(2):
            x, z = 0.16 + 0.99 * c, 0.2 + 1.12 * r
            w.box('white', (x, 2.0, z), (x + 0.93, BACK, z + 1.06), 0.02)
            w.disc('steel', x + 0.465, z + 0.46, 0.36, [(0, 2.0), (0, 1.94), (0.05, 1.92), (0.08, 1.96)], cap=False, smooth=True)
            w.disc('glass', x + 0.465, z + 0.46, 0.28, [(0, 1.98), (0.06, 1.95)], smooth=True)
            w.box('cyan', (x + 0.62, 1.98, z + 0.9), (x + 0.84, 2.0, z + 0.98), 0.002)
    light((1.6, 1.2, 2.9), (0.86, 0.98, 1.0), 120, (2.6, 0.2))


def shrine(w):
    shell(w, 'red')
    w.boxes('wood', [(0.7, 2.2, 0.12), (0.95, 2.4, 0.9)], [(2.55, BACK, 0.9), (2.3, BACK, 1.3)], 0.01)
    rabbit(w, 1.62, 1.78, 2.5, 0.46, 'ochre')
    for x in (0.5, 2.75):
        for z in (1.35, 1.95, 2.5):
            w.loft('ember', (x - 0.14, x + 0.14, z - 0.2, z + 0.2), 0.13, [(0, 2.4), (0, 2.25), (0.05, 2.18)], smooth=True)
            w.boxes('black', [(x - 0.07, 2.2, z - 0.24), (x - 0.07, 2.2, z + 0.19)], [(x + 0.07, 2.4, z - 0.19), (x + 0.07, 2.4, z + 0.24)], 0.004)
    light((1.6, 1.3, 2.8), (1.0, 0.24, 0.10), 80)


def behind(w: Heap, at, colour, power, wall='pale', size=1.3):
    """すだれのうしろの部屋と灯り。灯りは窓のほうを向け、すき間からのぞく壁も、少し照らす"""
    shell(w, wall)
    light(at, colour, power, (size, size), (-math.pi / 2, 0, 0))
    light((SIDE / 2, 1.9, 2.9), colour, power * 0.7)


def slats(w):
    for k in range(30):
        w.prism('veil', [(0.16, 0.28 + 0.092 * k), (0.24, 0.335 + 0.092 * k), (0.24, 0.345 + 0.092 * k), (0.16, 0.29 + 0.092 * k)], 0.03, SIDE - 0.03)
    w.tube('black', [(0.8, 0.14, 0.2), (0.8, 0.14, 3.1)], 0.006, 5)
    w.tube('black', [(2.45, 0.14, 0.2), (2.45, 0.14, 3.1)], 0.006, 5)
    behind(w, (1.5, 1.5, 1.9), (1.0, 0.62, 0.28), 60)


def drapes(w):
    x = np.linspace(0.02, SIDE - 0.02, 160)
    w.grid('veil', [[(a, 0.2 + 0.035 * math.sin(a * 26 + 0.8 * math.sin(a * 3)), z) for a in x] for z in (0.1, 3.15)])
    rabbit(w, 1.75, 1.55, 0.42, 0.85)
    behind(w, (1.6, 1.7, 1.8), (1.0, 0.50, 0.20), 70)


def strips(w):
    for k in range(17):
        a = 0.05 + 0.188 * k
        if k in (6, 7, 13):
            continue
        w.grid('veil', [[(a, 0.16, z), (a + 0.165, 0.21, z)] for z in (0.15, 3.1)])
    shelf(w, 0.9, 2.9, (0.5, 1.1, 1.7, 2.3), 2.3)
    behind(w, (1.6, 1.6, 1.7), (0.55, 0.92, 1.0), 60, 'teal')


def papered(w):
    w.box('veil', (0, 0.22, 0), (SIDE, 0.23, SIDE), 0.0005)
    for k in range(22):
        x, z, a, b = w.rng.uniform(0, 2.7), w.rng.uniform(0.3, 2.6), w.rng.uniform(0.3, 0.6), w.rng.uniform(0.25, 0.5)
        w.box(('ink', 'cloth-a', 'print', 'ink')[k % 4], (x, 0.200 - 0.0006 * k, z), (x + a, 0.2005 - 0.0006 * k, z + b), 0.0002)
    behind(w, (1.1, 1.4, 1.6), (0.9, 0.36, 0.75), 80)


ROOMS = (garage, kitchen, hall, depot, den, galley, bedroom, nest, servers, bureau, laundry, shrine, slats, drapes, strips, papered)


def main():
    out, size = Path(arguments()[0]).resolve(), int(arguments()[1]) if len(arguments()) > 1 else 1024
    scene = start()
    ready()
    paints = skins()
    for name, colour in GLOW.items():
        paints[name] = plain(name, colour, 3.2)
    # うしろの灯りが透ける布と紙
    veil = plain('veil', (0.80, 0.78, 0.74))
    tree = veil.node_tree
    through, mix = tree.nodes.new('ShaderNodeBsdfTranslucent'), tree.nodes.new('ShaderNodeMixShader')
    through.inputs[0].default_value, mix.inputs[0].default_value = (0.9, 0.86, 0.8, 1), 0.7
    tree.links.new(next(n for n in tree.nodes if n.type == 'BSDF_DIFFUSE').outputs[0], mix.inputs[1])
    tree.links.new(through.outputs[0], mix.inputs[2])
    tree.links.new(mix.outputs[0], next(n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
    paints['veil'] = veil

    for i, build in enumerate(ROOMS):
        w = Heap(31 + i)
        w.at = np.array((i % 4 * SIDE, 0, (3 - i // 4) * SIDE), float)
        known = set(bpy.data.objects)
        build(w)
        w.send(paints)
        for lamp in set(bpy.data.objects) - known:
            if lamp.type == 'LIGHT':
                lamp.location = np.array(lamp.location) + w.at
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    camera.data.type, camera.data.ortho_scale = 'ORTHO', SIDE * 4
    camera.location, camera.rotation_euler = (SIDE * 2, -5, SIDE * 2), (math.pi / 2, 0, 0)
    scene.collection.objects.link(camera)
    scene.camera = camera
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.cycles.max_bounces, scene.cycles.diffuse_bounces, scene.cycles.transmission_bounces = 6, 4, 4
    world = bpy.data.worlds.new('none')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    scene.world = world
    shoot(out, 200)
    print('SHOT', out, flush=True)


if __name__ == '__main__':
    main()
