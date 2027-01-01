"""
2077 の大通りに置く物（cyber_signs.py の看板・cyber_flyers.py の車と橋・cyber_folk.py の人と路肩の物）を、真正面から、背景を透かして写す。
  blender -b --factory-startup -P cyber_things.py -- <書き出し先> [大きさの倍率] [写すもの：blades,badges,cars,spans,folk,props]
書き出すのは things-blades.png（縦の看板 8 枚）・things-badges.png（小さな看板 7 枚と提灯）・things-cars.png（車 4 枚）・
things-span-0〜3.png（渡り廊下の横と裏・配管の橋の横と裏）・things-folk.png（人 8 人）・things-props.png（路肩の物 4 つ）。scripts/make-cyber-walls.py が、1 枚の絵にまとめる。
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from craft import ready  # noqa: E402
from cyber_coats import coats  # noqa: E402
from cyber_film import shoot, sun  # noqa: E402
from cyber_flyers import CARS, HIGH, SPAN, SPANS  # noqa: E402
from cyber_folk import FOLK, PROPS  # noqa: E402
from cyber_heap import Heap  # noqa: E402
from cyber_parts import PAINTS  # noqa: E402
from cyber_signs import BADGES, BLADES, TALL, WIDE  # noqa: E402
from kit import arguments, start  # noqa: E402

FONT = Path(bpy.utils.system_resource('DATAFILES')) / 'fonts' / 'Noto Sans CJK Regular.woff2'

# 名前: 見える色, まわりへ落とす光の色, 光の強さ。管は、見える色を少し白くし、落とす光は濃い色のままにする
GLOWS = {
    'pink': ((1.0, 0.16, 0.46), (1.0, 0.03, 0.26), 9), 'cyan': ((0.18, 0.92, 1.0), (0.0, 0.62, 1.0), 8), 'amber': ((1.0, 0.56, 0.12), (1.0, 0.30, 0.02), 8),
    'green': ((0.18, 1.0, 0.42), (0.0, 0.85, 0.20), 8), 'violet': ((0.56, 0.22, 1.0), (0.34, 0.05, 1.0), 10), 'indigo': ((0.34, 0.34, 1.0), (0.12, 0.12, 1.0), 10),
    'azure': ((0.16, 0.56, 1.0), (0.02, 0.28, 1.0), 9), 'yellow': ((1.0, 0.82, 0.05), (1.0, 0.62, 0.0), 5), 'ember': ((1.0, 0.24, 0.06), (1.0, 0.10, 0.01), 9),
    'warm': ((1.0, 0.80, 0.46), (1.0, 0.52, 0.16), 9), 'pale-light': ((0.84, 0.92, 1.0), (0.52, 0.72, 1.0), 6), 'tube-light': ((0.92, 0.97, 1.0), (0.75, 0.88, 1.0), 6),
    'scarlet': ((0.94, 0.050, 0.030), (1.0, 0.02, 0.01), 4), 'cream': ((1.0, 0.80, 0.50), (1.0, 0.62, 0.30), 1.5), 'snow': ((1.0, 0.97, 0.90), (1.0, 0.9, 0.8), 2),
    'tile-pink': ((0.92, 0.05, 0.28), (1.0, 0.03, 0.25), 1.5), 'tile-amber': ((0.95, 0.38, 0.02), (1.0, 0.35, 0.02), 1.5), 'tile-green': ((0.02, 0.56, 0.20), (0.0, 0.8, 0.2), 1.5), 'tile-blue': ((0.02, 0.30, 0.90), (0.0, 0.3, 1.0), 1.5), 'tile-red': ((0.94, 0.045, 0.030), (1.0, 0.02, 0.01), 1.5),
    'head': ((1.0, 1.0, 1.0), (0.85, 0.93, 1.0), 8), 'tail': ((1.0, 0.05, 0.05), (1.0, 0.01, 0.01), 8), 'jet': ((0.40, 0.86, 1.0), (0.05, 0.5, 1.0), 14), 'plate-light': ((0.85, 0.80, 0.62), (1.0, 0.9, 0.7), 1),
    'screen': ((0.42, 0.88, 1.0), (0.2, 0.7, 1.0), 5), 'aqua': ((0.10, 0.86, 1.0), (0.0, 0.62, 1.0), 8), 'fishcake': ((0.72, 0.64, 0.55), (1.0, 0.9, 0.8), 1), 'indoor': ((0.62, 0.40, 0.18), (1.0, 0.65, 0.3), 1),
}
# 光らない塗りで、壁（cyber_parts.py）にないもの
MORE = {'panel': ((0.030, 0.034, 0.040), 0.25, (0.14, 0.14, 0.15)), 'soot': ((0.006, 0.005, 0.005), 0.0, None), 'hull': ((0.085, 0.094, 0.110), 0.25, (0.26, 0.27, 0.29)), 'trim': ((0.022, 0.024, 0.028), 0.0, None), 'van': ((0.40, 0.33, 0.10), 0.35, (0.16, 0.15, 0.14)), 'window': ((0.012, 0.030, 0.045), 0.0, None),
        'skin': ((0.36, 0.20, 0.13), 0.0, None), 'hair': ((0.020, 0.016, 0.020), 0.0, None), 'coat-dark': ((0.035, 0.040, 0.052), 0.0, None), 'coat-red': ((0.30, 0.035, 0.035), 0.0, None), 'coat-olive': ((0.095, 0.105, 0.060), 0.0, None), 'coat-pale': ((0.42, 0.42, 0.44), 0.0, None),
        'canopy-red': ((0.52, 0.035, 0.050), 0.0, None), 'film': ((0.55, 0.70, 0.78), 0.0, None), 'bag': ((0.022, 0.024, 0.030), 0.0, None), 'card': ((0.30, 0.19, 0.10), 0.3, None), 'yellow-paint': ((0.62, 0.40, 0.03), 0.3, (0.2, 0.2, 0.2))}


# 中から照らした板。点ごとの濃さ（tone）が、そのまま明るさになる（cyber_signs.py の lit）
PANES = ('cream', 'tile-pink', 'tile-amber', 'tile-green', 'tile-blue', 'tile-red')


def glowing(name, seen, cast, power):
    """灯り。目に見える明るさと、まわりへ落とす光を、別々に決める（管を白くつぶさずに、板を明るく照らすため）。管は、芯ほど白い"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    tree.nodes.clear()
    path, mix, out = (tree.nodes.new('ShaderNode' + kind) for kind in ('LightPath', 'MixShader', 'OutputMaterial'))
    for k, (colour, strength) in enumerate(((cast, power), (seen, 1.0))):
        light = tree.nodes.new('ShaderNodeEmission')
        light.inputs['Color'].default_value, light.inputs['Strength'].default_value = (*colour, 1), strength
        tree.links.new(light.outputs[0], mix.inputs[1 + k])
    if name in PANES:
        tone = tree.nodes.new('ShaderNodeAttribute')
        tone.attribute_name = 'tone'
        tree.links.new(tone.outputs['Fac'], light.inputs['Strength'])
    elif name not in ('snow', 'scarlet', 'yellow', 'indoor', 'fishcake', 'violet', 'indigo', 'azure', 'aqua'):
        face, core = tree.nodes.new('ShaderNodeLayerWeight'), tree.nodes.new('ShaderNodeValToRGB')
        face.inputs['Blend'].default_value = 0.5
        core.color_ramp.elements[0].color, core.color_ramp.elements[1].color = (*(c + (1 - c) * 0.42 for c in seen), 1), (*seen, 1)
        core.color_ramp.elements[1].position = 0.55
        tree.links.new(face.outputs['Facing'], core.inputs[0])
        tree.links.new(core.outputs[0], light.inputs['Color'])
    tree.links.new(path.outputs['Is Camera Ray'], mix.inputs[0])
    tree.links.new(mix.outputs[0], out.inputs[0])
    return m


def paper():
    """提灯の紙。中の灯りに近い所ほど明るく（tone）、横を向いた所ほど、紙が厚く見えて赤い"""
    m = bpy.data.materials.new('paper')
    m.use_nodes = True
    tree = m.node_tree
    tree.nodes.clear()
    face, tone, turn, less, ramp, light, out = (tree.nodes.new('ShaderNode' + kind) for kind in ('LayerWeight', 'Attribute', 'Math', 'Math', 'ValToRGB', 'Emission', 'OutputMaterial'))
    face.inputs['Blend'].default_value, tone.attribute_name = 0.5, 'tone'
    turn.operation, turn.inputs[0].default_value = 'SUBTRACT', 1.0
    less.operation = 'MULTIPLY'
    tree.links.new(face.outputs['Facing'], turn.inputs[1])
    tree.links.new(turn.outputs[0], less.inputs[0])
    tree.links.new(tone.outputs['Fac'], less.inputs[1])
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (0.10, 0.004, 0.003, 1), (1.0, 0.40, 0.085, 1)
    middle = ramp.color_ramp.elements.new(0.45)
    middle.color = (0.72, 0.030, 0.010, 1)
    tree.links.new(less.outputs[0], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], light.inputs['Color'])
    tree.links.new(light.outputs[0], out.inputs[0])
    return m


def main():
    out, many = Path(arguments()[0]).resolve(), float(arguments()[1]) if len(arguments()) > 1 else 1.0
    wanted = arguments()[2].split(',') if len(arguments()) > 2 else ['blades', 'badges', 'cars', 'spans', 'folk', 'props']
    out.mkdir(parents=True, exist_ok=True)
    scene = start()
    ready()
    font = bpy.data.fonts.load(str(FONT))
    PAINTS.update(MORE)
    paints = {**coats(), **{name: glowing(name, *one) for name, one in GLOWS.items()}, 'paper': paper()}
    for name, rough in (('hull', 0.32), ('van', 0.4), ('window', 0.08), ('bag', 0.22), ('film', 0.12), ('canopy-red', 0.35), ('coat-red', 0.4), ('coat-dark', 0.5), ('coat-olive', 0.55)):
        paints[name].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = rough
    # 透ける傘
    paints['film'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.30

    # 街の夜：空の青みと、上からの弱い光だけ
    world = bpy.data.worlds.new('night')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value, world.node_tree.nodes['Background'].inputs[1].default_value = (0.20, 0.30, 0.42, 1), 0.34
    scene.world = world
    sun((-0.35, -0.75, 0.9), (0.55, 0.72, 1.0), math.radians(40), 0.9)
    sun((0.8, -0.4, -0.5), (1.0, 0.35, 0.55), math.radians(50), 0.35)
    scene.cycles.max_bounces = scene.cycles.diffuse_bounces = 3
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    camera.data.type, camera.data.sensor_fit = 'ORTHO', 'HORIZONTAL'
    camera.rotation_euler = (math.pi / 2, 0, 0)
    scene.collection.objects.link(camera)
    scene.camera = camera

    def film(name, builds, wide, tall, size, seed, sky=0.34):
        """横に並べて組み、1 枚に写す。size は、できあがる絵の画素数"""
        objects = []
        for i, build in enumerate(builds):
            w = Heap(seed + i)
            w.at = np.array((wide * i, 0.0, 0.0))
            build(w, font)
            objects += w.send(paints)
        full, w_, h_ = wide * len(builds), round(size[0] * many), round(size[1] * many)
        camera.location, camera.data.ortho_scale = (full / 2, -9, tall / 2), full
        world.node_tree.nodes['Background'].inputs[1].default_value = sky
        r = scene.render
        r.resolution_x, r.resolution_y = w_, h_
        # 1 画素の縦横の比。橋は、横に長いので、つぶして写す
        ratio = (full / w_) / (tall / h_)
        r.pixel_aspect_x, r.pixel_aspect_y = max(1.0, ratio), max(1.0, 1 / ratio)
        shoot(out / f'things-{name}.png', 200, 1.3, clear=True)
        print('SHOT', name, len(objects), 'objects,', sum(len(o.data.polygons) for o in objects), 'faces', flush=True)
        for one in objects:
            bpy.data.objects.remove(one)
    if 'blades' in wanted:
        film('blades', BLADES, WIDE, TALL, (1024, 512), 31)
    if 'badges' in wanted:
        film('badges', BADGES, WIDE, WIDE, (1024, 128), 51)
    if 'cars' in wanted:
        film('cars', CARS, 3.2, 1.6, (1024, 128), 71, 0.7)
    if 'folk' in wanted or 'props' in wanted:
        # 人と路肩の物は、うしろの店の明かりを、輪郭に受ける
        rims = [sun((-0.9, 0.55, 0.35), (1.0, 0.30, 0.55), math.radians(25), 5.0), sun((0.9, 0.55, 0.45), (0.25, 0.80, 1.0), math.radians(25), 5.0)]
        if 'folk' in wanted:
            film('folk', FOLK, 1.2, 2.4, (512, 128), 111, 0.55)
        if 'props' in wanted:
            film('props', PROPS, 2.4, 2.4, (512, 128), 131, 0.9)
        for one in rims:
            bpy.data.objects.remove(one)
    if 'spans' in wanted:
        for i, build in enumerate(SPANS):
            film(f'span-{i}', (build,), SPAN, HIGH, (512, 128), 91 + i)


if __name__ == '__main__':
    main()
