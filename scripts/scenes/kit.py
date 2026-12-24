"""
世界のページの場面を Blender で作るスクリプト（scripts/scenes/<世界>.py）が、共通で使う道具。
質感・空・スキャンした物は、fetch.py で落とした Poly Haven の CC0 の素材を使う。
"""
import math
import os
import random
import re
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

HOME = Path(os.environ.get('SCENE_ASSETS', 'D:/Blender-Studies/Portfolio-assets'))

BOX = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def arguments():
    """「--」のうしろに書かれた言葉"""
    return sys.argv[sys.argv.index('--') + 1:]


def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def material(name, color, rough=0.6, metal=0.0, through=0.0, bump=None, spots=None):
    """bump は（むらの細かさ xyz, 強さ）。spots は（混ざる色, むらの細かさ xyz, 混ざる割合の下と上）で、汚れや木目になる"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal

    def noise(scale):
        coord, stretch, made = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeMapping'), nodes.new('ShaderNodeTexNoise')
        stretch.inputs['Scale'].default_value = scale
        made.inputs['Detail'].default_value = 6
        links.new(coord.outputs['Object'], stretch.inputs[0])
        links.new(stretch.outputs[0], made.inputs['Vector'])
        return made.outputs[0]

    if through:
        # 花びらと葉は、うしろの光を通す
        glow, mix = nodes.new('ShaderNodeBsdfTranslucent'), nodes.new('ShaderNodeMixShader')
        glow.inputs['Color'].default_value = (*color, 1)
        mix.inputs[0].default_value = through
        links.new(b.outputs[0], mix.inputs[1])
        links.new(glow.outputs[0], mix.inputs[2])
        links.new(mix.outputs[0], nodes['Material Output'].inputs['Surface'])
    if bump:
        scale, strength = bump
        relief, spread, grain = nodes.new('ShaderNodeBump'), nodes.new('ShaderNodeMapRange'), noise(scale)
        relief.inputs['Strength'].default_value = strength
        relief.inputs['Distance'].default_value = 0.004
        links.new(grain, relief.inputs['Height'])
        links.new(relief.outputs[0], b.inputs['Normal'])
        spread.inputs['To Min'].default_value, spread.inputs['To Max'].default_value = rough * 0.7, min(1, rough * 1.5)
        links.new(grain, spread.inputs[0])
        links.new(spread.outputs[0], b.inputs['Roughness'])
    if spots:
        other, scale, low, high = spots
        ramp, mix = nodes.new('ShaderNodeMapRange'), nodes.new('ShaderNodeMix')
        ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = low, high
        mix.data_type = 'RGBA'
        mix.inputs['A'].default_value, mix.inputs['B'].default_value = (*color, 1), (*other, 1)
        links.new(noise(scale), ramp.inputs[0])
        links.new(ramp.outputs[0], mix.inputs['Factor'])
        links.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m


def light_material(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Emission Color'].default_value = (*color, 1)
    b.inputs['Emission Strength'].default_value = strength
    return m


def mesh(name, verts, faces, mats, smooth=False, face_mats=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    for one in mats:
        data.materials.append(one)
    for i, face in enumerate(data.polygons):
        face.use_smooth = smooth
        if face_mats:
            face.material_index = face_mats[i]
    data.update()
    made = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(made)
    return made


def bevel(obj, size, parts=3):
    m = obj.modifiers.new('bevel', 'BEVEL')
    m.width, m.segments, m.limit_method = size, parts, 'ANGLE'


def slab(name, lo, hi, mat, round_=0.006):
    (x, y, z), (a, b, c) = lo, hi
    made = mesh(name, [(x, y, z), (a, y, z), (a, b, z), (x, b, z), (x, y, c), (a, y, c), (a, b, c), (x, b, c)], BOX, [mat])
    if round_:
        bevel(made, round_)
    return made


def tube_shape(points, sides=10):
    """（位置, 太さ）の列をつないだ管の、点と面"""
    verts, faces = [], []
    for k, (at, thick) in enumerate(points):
        a, b = points[max(0, k - 1)][0], points[min(len(points) - 1, k + 1)][0]
        way = (Vector(b) - Vector(a)).normalized()
        side = way.cross(Vector((0.13, 0.97, 0.21))).normalized()
        up = way.cross(side)
        verts += [tuple(Vector(at) + (side * math.cos(t) + up * math.sin(t)) * thick) for t in (math.tau * i / sides for i in range(sides))]
        if k:
            n = k * sides
            faces += [(n - sides + i, n - sides + (i + 1) % sides, n + (i + 1) % sides, n + i) for i in range(sides)]
    return verts, faces + [tuple(range(sides)), tuple(range(len(verts) - sides, len(verts)))[::-1]]


def tube(name, points, mat, sides=10):
    return mesh(name, *tube_shape(points, sides), [mat], smooth=True)


def copy(kind, where, turn=(0, 0, 0), scale=1.0):
    """形を使い回して、もう 1 つ置く"""
    made = bpy.data.objects.new(kind.name + '_', kind.data)
    made.location, made.rotation_euler, made.scale = where, turn, (scale,) * 3
    bpy.context.scene.collection.objects.link(made)
    return made


def tuft(name, blades, tall, mats, weights):
    """草のひとかたまり。葉は、先へ行くほど細く、外へしなう"""
    verts, faces, tones = [], [], []
    for _ in range(blades):
        a, r, h = random.random() * math.tau, random.random() * 0.075, tall * random.uniform(0.55, 1.1)
        bend, w, face = random.uniform(0.10, 0.55) * h, random.uniform(0.0045, 0.0085), random.random() * math.tau
        base, tone = len(verts), random.choices(range(len(mats)), weights)[0]
        for k in range(5):
            t = k / 4
            cx, cy, cz = math.cos(a) * (r + bend * t * t), math.sin(a) * (r + bend * t * t), h * (t - 0.18 * t * t)
            side = w * (1 - t) ** 0.7
            verts += [(cx - math.cos(face) * side, cy - math.sin(face) * side, cz), (cx + math.cos(face) * side, cy + math.sin(face) * side, cz)]
            if k:
                n = base + k * 2
                faces.append((n - 2, n - 1, n + 1, n))
                tones.append(tone)
    made = mesh(name, verts, faces, mats, smooth=True, face_mats=tones)
    made.hide_render = True
    return made


def lamp(kind, energy, color, where, toward, size):
    data = bpy.data.lights.new(kind, kind)
    data.energy, data.color = energy, color
    if kind == 'SUN':
        data.angle = size
    elif kind == 'AREA':
        data.size = size
    else:
        data.shadow_soft_size = size
    made = bpy.data.objects.new(kind, data)
    made.location = where
    made.rotation_euler = (Vector(toward) - Vector(where)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(made)
    return made


def sky(stops, strength=1.0, behind=None):
    """空の色を、高さごとに決める。behind を書くと、カメラのうしろの空をその色にする（磨いた面を白くとばさないため）"""
    world = bpy.data.worlds.new('sky')
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    coord, ramp, split = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeValToRGB'), nodes.new('ShaderNodeSeparateXYZ')
    links.new(coord.outputs['Generated'], split.inputs[0])
    links.new(split.outputs['Z'], ramp.inputs[0])
    marks = ramp.color_ramp.elements
    (marks[0].position, first), (marks[1].position, last) = stops[0], stops[-1]
    marks[0].color, marks[1].color = (*first, 1), (*last, 1)
    for at, tone in stops[1:-1]:
        marks.new(at).color = (*tone, 1)
    seen = ramp.outputs[0]
    if behind:
        back, shade = nodes.new('ShaderNodeMapRange'), nodes.new('ShaderNodeMix')
        back.inputs['From Min'].default_value, back.inputs['From Max'].default_value = 0.42, 0.05
        shade.data_type = 'RGBA'
        shade.inputs['B'].default_value = (*behind, 1)
        links.new(split.outputs['Y'], back.inputs[0])
        links.new(back.outputs[0], shade.inputs['Factor'])
        links.new(ramp.outputs[0], shade.inputs['A'])
        seen = shade.outputs['Result']
    links.new(seen, nodes['Background'].inputs[0])
    nodes['Background'].inputs[1].default_value = strength


def link(nodes, links, name, source, colour):
    image = nodes.new('ShaderNodeTexImage')
    image.image = bpy.data.images.load(str(source), check_existing=True)
    if not colour:
        image.image.colorspace_settings.name = 'Non-Color'
    image.projection, image.projection_blend, image.label = 'BOX', 0.35, name
    return image


def scanned(name, size=2.0, tint=(1, 1, 1), rough=1.0, relief=1.0, metal=None, over=None, bright=1.0, coat=0.0):
    """
    写真から作った質感（fetch.py の texture）。size は、絵 1 枚の幅（m）。
    over は（重ねる質感, 上を向いた面にどれだけ乗るか 0〜1, むらの細かさ, 幅）で、苔や雪や砂ぼこりになる
    """
    key = f'{name}-{size}-{tint}-{rough}-{relief}-{metal}-{over}-{bright}-{coat}'
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes['Principled BSDF']
    coord = nodes.new('ShaderNodeTexCoord')

    def layer(kind, wide):
        room, stretch = HOME / 'textures' / kind, nodes.new('ShaderNodeMapping')
        stretch.inputs['Scale'].default_value = (1 / wide,) * 3
        links.new(coord.outputs['Object'], stretch.inputs[0])
        made = {}
        for file in sorted(room.iterdir()):
            made[file.stem] = link(nodes, links, file.stem, file, file.stem == 'diff')
            links.new(stretch.outputs[0], made[file.stem].inputs[0])
        return {k: v.outputs[0] for k, v in made.items()}

    def blend(kind, factor, a, c):
        mix = nodes.new('ShaderNodeMix')
        mix.data_type = kind
        links.new(factor, mix.inputs['Factor'])
        slots = [x for x in mix.inputs if x.enabled and x.name in 'AB']
        links.new(a, slots[0])
        links.new(c, slots[1])
        return next(x for x in mix.outputs if x.enabled)

    maps = layer(name, size)
    if over:
        kind, amount, fine, soft = over
        top = layer(kind, size * 0.8)
        normal, split, grain, ramp, add = (nodes.new(f'ShaderNode{k}') for k in ('NewGeometry', 'SeparateXYZ', 'TexNoise', 'MapRange', 'Math'))
        links.new(normal.outputs['Normal'], split.inputs[0])
        links.new(coord.outputs['Object'], grain.inputs['Vector'])
        grain.inputs['Scale'].default_value, grain.inputs['Detail'].default_value = fine, 8
        add.operation = 'MULTIPLY_ADD'
        links.new(grain.outputs[0], add.inputs[0])
        add.inputs[1].default_value = 1.4
        links.new(split.outputs['Z'], add.inputs[2])
        edge = 2.05 - 1.75 * amount
        ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = edge - soft, edge + soft
        links.new(add.outputs[0], ramp.inputs[0])
        for k in maps:
            if k in top:
                maps[k] = blend('RGBA', ramp.outputs[0], maps[k], top[k])
    colour = nodes.new('ShaderNodeMix')
    colour.data_type, colour.blend_type = 'RGBA', 'MULTIPLY'
    colour.inputs['Factor'].default_value = 1
    links.new(maps['diff'], colour.inputs['A'])
    colour.inputs['B'].default_value = (*(c * bright for c in tint), 1)
    links.new(colour.outputs['Result'], b.inputs['Base Color'])
    if 'rough' in maps:
        dull = nodes.new('ShaderNodeMath')
        dull.operation, dull.use_clamp = 'MULTIPLY', True
        dull.inputs[1].default_value = rough
        links.new(maps['rough'], dull.inputs[0])
        links.new(dull.outputs[0], b.inputs['Roughness'])
    if metal is not None:
        b.inputs['Metallic'].default_value = metal
    elif 'metal' in maps:
        links.new(maps['metal'], b.inputs['Metallic'])
    b.inputs['Coat Weight'].default_value = coat
    normal, height = nodes.new('ShaderNodeNormalMap'), nodes.new('ShaderNodeBump')
    # 箱の面ごとに貼るので、接線は使わず、高さの絵から凹凸を出す
    if 'disp' in maps:
        height.inputs['Strength'].default_value = min(1.0, relief)
        height.inputs['Distance'].default_value = 0.05 * size * max(1.0, relief)
        links.new(maps['disp'], height.inputs['Height'])
        links.new(height.outputs[0], b.inputs['Normal'])
    nodes.remove(normal)
    return m


MODELS = {}


def model(name):
    """スキャンした物（fetch.py の model）。形ごとの Object の一覧を返す。そのままでは写らないので、put で置く"""
    if name not in MODELS:
        file = HOME / 'models' / name / f'{name}.blend'
        with bpy.data.libraries.load(str(file), link=False) as (source, target):
            target.objects = source.objects
        # 遠く用の粗い形・組み立て用の部品・同じ物の重複は、使わない
        made = [o for o in target.objects if o and o.type == 'MESH' and not re.search(r'LOD[1-9]|geonodes|geometry_nodes|_geo$|_stash_|^Plane', o.name)]
        for image in bpy.data.images:
            if image.filepath.startswith('//'):
                image.filepath = str(file.parent / image.filepath[2:])
        MODELS[name] = sorted(made, key=lambda o: o.name)
    return MODELS[name]


def put(kind, where, turn=(0, 0, 0), scale=1.0, whole=False):
    """物を置く。whole は、複数の部品でできた物を、そのままの並びで置く"""
    if whole:
        root = bpy.data.objects.new('group', None)
        bpy.context.scene.collection.objects.link(root)
        parts = {o: o.copy() for o in kind}
        for old, new in parts.items():
            bpy.context.scene.collection.objects.link(new)
            new.parent = parts.get(old.parent, root)
            new.matrix_parent_inverse = old.matrix_parent_inverse if old.parent in parts else new.matrix_parent_inverse
        root.location, root.rotation_euler, root.scale = where, turn, (scale,) * 3 if not hasattr(scale, '__len__') else scale
        return root
    made = bpy.data.objects.new(kind.name + '_', kind.data)
    for m in kind.modifiers:
        if m.type == 'NODES':
            continue
    made.location, made.rotation_euler = where, turn
    made.scale = (scale,) * 3 if not hasattr(scale, '__len__') else scale
    bpy.context.scene.collection.objects.link(made)
    return made


def terrain(name, high, box, cells, mat):
    """高さの式から作る地面。box は（左, 右, 手前, 奥）"""
    (a, b, c, d), (n, m) = box, cells
    xs, ys = np.linspace(a, b, n + 1), np.linspace(c, d, m + 1)
    X, Y = np.meshgrid(xs, ys)
    Z = high(X, Y)
    verts = np.stack([X, Y, Z], -1).reshape(-1, 3)
    i = np.arange(m)[:, None] * (n + 1) + np.arange(n)
    faces = np.stack([i, i + 1, i + n + 2, i + n + 1], -1).reshape(-1, 4)
    return mesh(name, verts.tolist(), faces.tolist(), [mat], smooth=True)


class Hills:
    """なめらかなむらを重ねた高さ。octaves は（細かさ, 高さ）の列"""

    def __init__(self, seed, *octaves):
        rng = np.random.default_rng(seed)
        self.layers = [(f, h, rng.random((64, 64)) * 2 - 1, rng.random(2) * 64) for f, h in octaves]

    def __call__(self, x, y):
        x, y = np.asarray(x, float), np.asarray(y, float)
        total = np.zeros(np.broadcast(x, y).shape)
        for f, h, grid, (ox, oy) in self.layers:
            u, v = x * f + ox, y * f + oy
            i, j = np.floor(u).astype(int), np.floor(v).astype(int)
            s, t = u - i, v - j
            s, t = s * s * s * (s * (s * 6 - 15) + 10), t * t * t * (t * (t * 6 - 15) + 10)
            g = lambda a, b: grid[a % 64, b % 64]
            total = total + h * ((g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t)
        return total


def spread(kinds, count, box, high, sizes, keep=lambda x, y: 1.0, tilt=0.12, sunk=0.0, rng=random):
    """地面に、ばらまいて置く。keep は、その場所に置く割合（0〜1）"""
    a, b, c, d = box
    for _ in range(count):
        x, y = rng.uniform(a, b), rng.uniform(c, d)
        if rng.random() > keep(x, y):
            continue
        s = rng.uniform(*sizes)
        put(rng.choice(kinds), (x, y, float(high(x, y)) - sunk * s), (rng.uniform(-tilt, tilt), rng.uniform(-tilt, tilt), rng.random() * math.tau), s)


def dome(name, strength=1.0, sun=0.0, tint=(1, 1, 1), seen=1.0):
    """空と、まわりからの光（fetch.py の hdri）。sun は、いちばん明るい所を、奥（+y）から右へ何度の向きに置くか。seen は、カメラに写る空の明るさの割合"""
    world = bpy.data.worlds.new('sky')
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    coord, spin, image, mix, back, ray, fade = (nodes.new(f'ShaderNode{k}') for k in ('TexCoord', 'Mapping', 'TexEnvironment', 'Mix', 'Background', 'LightPath', 'MixShader'))
    image.image = bpy.data.images.load(str(HOME / 'hdris' / f'{name}.exr'))
    import OpenImageIO as oiio
    small = oiio.ImageBufAlgo.resize(oiio.ImageBuf(str(HOME / 'hdris' / f'{name}.exr')), roi=oiio.ROI(0, 256, 0, 128)).get_pixels(oiio.FLOAT)[..., :3].sum(-1)
    column = int(np.argmax(small)) % 256
    spin.inputs['Rotation'].default_value[2] = math.radians(90 - 360 * (column + 0.5) / 256 + sun)
    links.new(coord.outputs['Generated'], spin.inputs[0])
    links.new(spin.outputs[0], image.inputs[0])
    mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1
    links.new(image.outputs[0], mix.inputs['A'])
    mix.inputs['B'].default_value = (*tint, 1)
    front = nodes['Background']
    for one, power in ((front, strength), (back, strength * seen)):
        links.new(mix.outputs['Result'], one.inputs[0])
        one.inputs[1].default_value = power
    links.new(ray.outputs['Is Camera Ray'], fade.inputs[0])
    links.new(front.outputs[0], fade.inputs[1])
    links.new(back.outputs[0], fade.inputs[2])
    links.new(fade.outputs[0], nodes['World Output'].inputs[0])


def film(raw, size, where, aim, lens=35, samples=96, blur=None, shift=(0, 0), roll=0.0, clear=False, mist=200.0, plain=False):
    """plain は、ならしをかけず、色をそのままの値で撮る。カメラを置いて撮り、光の量のまま（色と奥行き）.npz にしまう。仕上げは develop で、撮り直さずに何度でも試せる"""
    scene = bpy.context.scene
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    scene.collection.objects.link(camera)
    camera.location = where
    way = (Vector(aim) - Vector(where)).to_track_quat('-Z', 'Y')
    camera.rotation_euler = way.to_euler()
    camera.rotation_euler.rotate_axis('Z', math.radians(roll))
    data = camera.data
    data.lens, data.sensor_width, data.clip_start, data.clip_end = lens, 36, 0.02, 20000
    data.shift_x, data.shift_y = shift
    if blur:
        data.dof.use_dof, data.dof.focus_distance, data.dof.aperture_fstop = True, *blur
    scene.camera = camera
    r = scene.render
    r.resolution_x, r.resolution_y, r.film_transparent, r.engine = *size, clear, 'CYCLES'
    c = scene.cycles
    c.samples, c.use_denoising, c.use_adaptive_sampling, c.adaptive_threshold = samples, not plain, True, 0.02
    c.max_bounces, c.diffuse_bounces, c.transparent_max_bounces, c.sample_clamp_indirect, c.caustics_reflective, c.caustics_refractive = 8, 3, 24, 6, False, False
    c.volume_bounces, c.volume_max_steps = 0, 128
    bpy.context.view_layer.use_pass_z = True
    # かすみの濃さには、縁がなめらかな「もや」の値を使う（奥行きだけだと、細い枝が点々になる）
    bpy.context.view_layer.use_pass_mist = True
    scene.world.mist_settings.start, scene.world.mist_settings.depth, scene.world.mist_settings.falloff = 0, mist, 'LINEAR'
    r.image_settings.media_type = 'MULTI_LAYER_IMAGE'
    r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'
    r.filepath = str(Path(raw).with_suffix('.exr'))
    bpy.ops.render.render(write_still=True)
    import OpenImageIO as oiio
    image, parts, at = oiio.ImageInput.open(r.filepath), {}, 0
    # 色と奥行きは、1 つのファイルの中の、別々の絵に入っている
    while image.seek_subimage(at, 0):
        pixels = image.read_image(at, 0, 0, image.spec().nchannels, 'float')
        parts.update({name.split('.', 1)[-1]: pixels[..., i] for i, name in enumerate(image.spec().channelnames)})
        at += 1
    image.close()
    colour = np.stack([parts[f'Combined.{c}'] for c in 'RGBA'], -1)
    depth = next(v for k, v in parts.items() if k.startswith('Depth'))
    veil = next(v for k, v in parts.items() if k.startswith('Mist')) * mist
    np.savez_compressed(raw, veil=np.where(veil > mist * 0.995, 1e6, veil).astype(np.float32), colour=colour.astype(np.float16), depth=np.minimum(depth, 1e6).astype(np.float32),
                        eye=np.array(where, float), turn=np.array(camera.matrix_world.to_3x3() if camera.matrix_world else way.to_matrix()), lens=np.array([lens, *shift]))
    Path(r.filepath).unlink()
    print('FILMED', raw)


def shoot(out, size, where, turn, lens=38, exposure=0.0, samples=64, blur=None):
    """背景を透明にして撮り、そのまま png にする（切り抜いて置く物に使う）。turn は度、blur は（ピントの距離, 絞り）"""
    scene = bpy.context.scene
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    scene.collection.objects.link(camera)
    camera.location, camera.rotation_euler = where, tuple(math.radians(a) for a in turn)
    camera.data.lens, camera.data.sensor_width = lens, 36
    if blur:
        camera.data.dof.use_dof, camera.data.dof.focus_distance, camera.data.dof.aperture_fstop = True, *blur
    scene.camera = camera
    r = scene.render
    r.resolution_x, r.resolution_y, r.film_transparent, r.engine = *size, True, 'CYCLES'
    r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    scene.cycles.samples, scene.cycles.use_denoising = samples, True
    view = scene.view_settings
    view.view_transform, view.look, view.exposure = 'AgX', 'AgX - Medium High Contrast', exposure
    r.filepath = out
    bpy.ops.render.render(write_still=True)
    print('DONE', out)
