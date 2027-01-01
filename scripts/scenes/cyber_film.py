"""
2077 の街の壁を、真正面から写す。ページの側（src/lib/scene/cyber-*.ts）が、この絵から、でこぼこした壁を組み立てる。
  blender -b --factory-startup -P cyber_film.py -- <書き出し先> [横の画素数] [写すもの：walls,gloss,light,lamps,depth]
8 種類を横に、2 段に並べた 1 枚（26 m 四方）を、6 通りに写す：
  walls.png  塗りの色（明かりなし）
  gloss.png  照り。なめらかで、濡れて光る所ほど明るい
  light.png  明かりの当たり方。赤 = 上から、緑 = 左下から、青 = 右下から
  lamps.png  壁に付いた灯りと、それがまわりへ落とす光
  depth.png  奥行き（0〜1.3 m）
  glass.png  ガラス（向こうに、部屋が見える所）
続けて、scripts/make-cyber-walls.py が webp にまとめる。
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from craft import ready  # noqa: E402
from cyber_coats import coats  # noqa: E402
from cyber_heap import Heap  # noqa: E402
from cyber_parts import BAY, DEEP  # noqa: E402
from cyber_shops import GROUND  # noqa: E402
from cyber_walls import TOP, UPPER  # noqa: E402
from kit import arguments, start  # noqa: E402

COLS, ROWS = 8, 2
WIDE, TALL = COLS * BAY, ROWS * TOP


def plain(name, colour, glow=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    tree.nodes.clear()
    kind = tree.nodes.new('ShaderNodeEmission' if glow else 'ShaderNodeBsdfDiffuse')
    kind.inputs['Color'].default_value = (*colour, 1)
    if glow:
        kind.inputs['Strength'].default_value = glow
    tree.links.new(kind.outputs[0], tree.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    return m


def depth():
    """奥行きを、そのまま明るさにする"""
    m = plain('depth', (0, 0, 0), 1.0)
    tree = m.node_tree
    split = tree.nodes.new('ShaderNodeSeparateXYZ')
    tree.links.new(tree.nodes.new('ShaderNodeNewGeometry').outputs['Position'], split.inputs[0])
    scale = tree.nodes.new('ShaderNodeMath')
    scale.operation = 'DIVIDE'
    scale.inputs[1].default_value = DEEP
    tree.links.new(split.outputs['Y'], scale.inputs[0])
    tree.links.new(scale.outputs[0], next(n for n in tree.nodes if n.type == 'EMISSION').inputs['Color'])
    return m


def sun(way, colour, soft, power=1.0):
    data = bpy.data.lights.new('sun', 'SUN')
    data.energy, data.angle, data.color = power, soft, colour
    ob = bpy.data.objects.new('sun', data)
    ob.rotation_euler = Vector(way).to_track_quat('Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(ob)
    return ob


def shoot(path, samples, filter_=1.5, linear=False, clean=True, clear=False):
    scene = bpy.context.scene
    scene.cycles.samples, scene.cycles.use_denoising = samples, clean
    scene.cycles.pixel_filter_type, scene.cycles.filter_width = ('BLACKMAN_HARRIS', filter_) if filter_ > 0.1 else ('BOX', 0.01)
    scene.view_settings.view_transform = 'Raw' if linear else 'Standard'
    f = scene.render.image_settings
    if hasattr(f, 'media_type'):
        f.media_type = 'IMAGE'
    f.file_format, f.color_mode, f.color_depth = 'PNG', 'RGBA' if clear else 'RGB', '8'
    scene.render.film_transparent = clear
    # 8 ビットに直すときの、むらけしの粒は足さない。奥行きが 1 段ずれて、平らな壁や窓に、黒い点の穴があく
    scene.render.dither_intensity = 0.0
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def showing(m, slot):
    """質感の 1 つの値（色や粗さ）だけを、そのまま光らせて写す。粗さは、裏返して照りにする"""
    tree = m.node_tree
    value, glow = tree.nodes['Principled BSDF'].inputs[slot], tree.nodes.new('ShaderNodeEmission')
    if slot == 'Roughness':
        turn = tree.nodes.new('ShaderNodeMath')
        turn.operation, turn.inputs[0].default_value, turn.inputs[1].default_value = 'SUBTRACT', 1.0, value.default_value
        if value.is_linked:
            tree.links.new(value.links[0].from_socket, turn.inputs[1])
        tree.links.new(turn.outputs[0], glow.inputs['Color'])
    elif value.is_linked:
        tree.links.new(value.links[0].from_socket, glow.inputs['Color'])
    else:
        glow.inputs['Color'].default_value = value.default_value
    tree.links.new(glow.outputs[0], next(n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])


def cast(m):
    """白い石こうで型を取ったように、色をなくして、はがれや目地のでこぼこだけを残す"""
    tree = m.node_tree
    body = tree.nodes['Principled BSDF']
    for slot, value in (('Base Color', (0.72, 0.72, 0.72, 1)), ('Roughness', 1.0), ('Metallic', 0.0), ('Specular IOR Level', 0.0)):
        for link in body.inputs[slot].links:
            tree.links.remove(link)
        body.inputs[slot].default_value = value
    tree.links.new(body.outputs[0], next(n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])


def main():
    out, size = Path(arguments()[0]).resolve(), int(arguments()[1]) if len(arguments()) > 1 else 2048
    wanted = arguments()[2].split(',') if len(arguments()) > 2 else ['walls', 'gloss', 'light', 'lamps', 'depth']
    out.mkdir(parents=True, exist_ok=True)
    scene = start()
    ready()
    paints = coats()
    # 部品のすき間から、うしろの何もない所が見えると、奥行きが 0（いちばん手前）になって、通りに黒い板が立つ。底に、板を 1 枚しいておく
    bottom = Heap(3)
    bottom.box('black', (-1, DEEP - 0.02, -1), (WIDE + 1, DEEP, TALL + 1), 0.0)
    objects = bottom.send(paints)
    for i, build in enumerate((*GROUND, *UPPER)):
        w = Heap(11 + i)
        w.at = np.array(((i % COLS) * BAY, 0, (ROWS - 1 - i // COLS) * TOP))
        build(w)
        w.trim(w.at + (0, 0, 0), w.at + (BAY, 9, TOP - 0.01))
        # 端の種類は、反対の端の外にも置く。端だけ明るくならないように
        shifts = [(0, 0, 0)] + ([(WIDE, 0, 0)] if i % COLS == 0 else [(-WIDE, 0, 0)] if i % COLS == COLS - 1 else [])
        objects += w.send(paints, shifts)
    print('BUILT', len(objects), 'objects,', sum(len(o.data.polygons) for o in objects), 'faces', flush=True)

    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    camera.data.type, camera.data.ortho_scale = 'ORTHO', WIDE
    camera.location, camera.rotation_euler = (WIDE / 2, -6, TALL / 2), (math.pi / 2, 0, 0)
    scene.collection.objects.link(camera)
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = size, round(size * TALL / WIDE)
    scene.cycles.max_bounces = scene.cycles.diffuse_bounces = 3
    world = bpy.data.worlds.new('none')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    scene.world = world

    def wear(pick):
        """材料の名前から、写すときの塗りを選んで、着せ替える"""
        for one in objects:
            one.data.materials[0] = pick(one['skin'])
    white, dark, bright = plain('white', (0.72,) * 3), plain('dark', (0, 0, 0)), plain('bright', (1, 1, 1), 1.0)

    # 塗りの色と照り。ならしをかけると、目地のような細い線まで消えるので、たくさん重ねて写す
    for name, slot, samples in (('walls', 'Base Color', 128), ('gloss', 'Roughness', 32)):
        if name in wanted:
            for m in paints.values():
                showing(m, slot)
            shoot(out / f'{name}.png', samples, linear=slot != 'Base Color', clean=False)
            print(name, flush=True)

    # 明かりの当たり方：白い型に、3 つの向きから、3 色の光
    for m in paints.values():
        cast(m)
    lights = [sun((math.cos(a) * 0.80, -0.60, math.sin(a) * 0.80), colour, math.radians(70), 3.4) for a, colour in ((math.pi / 2, (1, 0, 0)), (math.pi * 7 / 6, (0, 1, 0)), (math.pi * 11 / 6, (0, 0, 1)))]
    if 'light' in wanted:
        shoot(out / 'light.png', 160)
        print('light', flush=True)
    for one in lights:
        bpy.data.objects.remove(one)

    # 灯り：光る所だけを光らせ、まわりの白い壁に落ちる光も写す
    beam = plain('beam', (1, 1, 1), 5.0)
    wear(lambda name: beam if name == 'lamp' else dark if name == 'glass' else white)
    if 'lamps' in wanted:
        shoot(out / 'lamps.png', 220)
        print('lamps', flush=True)

    # 奥行きは、画素の真ん中だけを見る（となりと混ぜると、縁に、ありもしない斜面ができる）
    if 'depth' in wanted:
        far = depth()
        wear(lambda name: far)
        shoot(out / 'depth.png', 1, 0, linear=True, clean=False)
        wear(lambda name: bright if name == 'glass' else dark)
        shoot(out / 'glass.png', 16, linear=True, clean=False)
    print('SHOT', out, flush=True)


if __name__ == '__main__':
    main()
