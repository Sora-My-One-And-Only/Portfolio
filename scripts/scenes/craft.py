"""
サイトに置くモデルを、自分で作るための道具：質感を式で作り（木・石・塗った金属）、1 組の絵に焼いて、.glb に書き出す。
よその人のモデルは使わない。できた .glb は <素材の置き場所>/own/ に置かれ、scripts/pack-models.mjs が縮めてサイトに入れる。
"""
import math
import os
import random

import bpy
import numpy as np
from mathutils import Vector

from kit import HOME

OWN = HOME / 'own'
OWN.mkdir(exist_ok=True)
# 形だけを手早く確かめるとき（QUICK=1）は、絵を小さく粗く焼き、書き出さない
QUICK = bool(os.environ.get('QUICK'))


def ready():
    """グラフィックボードで描く。使えなければ、そのまま CPU で描く"""
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    chosen = bpy.context.preferences.addons['cycles'].preferences
    for kind in os.environ.get('GPU', 'CUDA').split():
        try:
            chosen.compute_device_type = kind
            chosen.get_devices()
            found = [one for one in chosen.devices if one.type == kind]
            if found:
                for one in chosen.devices:
                    one.use = one.type == kind
                scene.cycles.device = 'GPU'
                return
        except TypeError:
            continue


class Skin:
    """質感を、つなぎながら組み立てる。模様は、部品ごとに持たせた場所（spot。長い向きが z）と濃さ（tone）から作るので、つなげても木目がそろわない"""

    def __init__(self, name, colour, rough=0.6, metal=0.0):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.tree = self.m.node_tree
        self.b = self.tree.nodes['Principled BSDF']
        self.spot = self.add('ShaderNodeAttribute', out='Vector', attribute_name='spot')
        self.tone = self.add('ShaderNodeAttribute', out=2, attribute_name='tone')
        self.colour, self.rough, self.metal, self.high = (*colour, 1), rough, metal, None

    def add(self, kind, inputs=None, out=0, **settings):
        node = self.tree.nodes.new(kind)
        for key, value in settings.items():
            setattr(node, key, value)
        for key, value in (inputs or {}).items():
            slot = node.inputs[key] if isinstance(key, int) else next(one for one in node.inputs if one.name == key and one.enabled)
            if isinstance(value, bpy.types.NodeSocket):
                self.tree.links.new(value, slot)
            else:
                slot.default_value = value
        return node.outputs[out] if isinstance(out, int) else next(one for one in node.outputs if one.name == out and one.enabled)

    def math(self, kind, a, b=0.0, c=0.0, clamp=False):
        return self.add('ShaderNodeMath', {0: a, 1: b, 2: c}, operation=kind, use_clamp=clamp)

    def ramp(self, value, low, high, a=0.0, b=1.0):
        return self.add('ShaderNodeMapRange', {0: value, 1: low, 2: high, 3: a, 4: b}, interpolation_type='SMOOTHSTEP')

    def mix(self, amount, a, b, blend='MIX'):
        return self.add('ShaderNodeMix', {'Factor': amount, 'A': a, 'B': b}, out='Result', data_type='RGBA', blend_type=blend)

    def noise(self, scale, detail=6.0, bend=0.0, rough=0.55):
        """scale は（x, y, z）の細かさ。z を小さくすると、長い向きに伸びた木目になる"""
        scale = scale if hasattr(scale, '__len__') else (scale,) * 3
        at = self.add('ShaderNodeMapping', {'Vector': self.spot, 'Scale': scale}, vector_type='POINT')
        return self.add('ShaderNodeTexNoise', {'Vector': at, 'Scale': 1.0, 'Detail': detail, 'Roughness': rough, 'Distortion': bend})

    def cells(self, scale, feature='DISTANCE_TO_EDGE'):
        scale = scale if hasattr(scale, '__len__') else (scale,) * 3
        at = self.add('ShaderNodeMapping', {'Vector': self.spot, 'Scale': scale}, vector_type='POINT')
        return self.add('ShaderNodeTexVoronoi', {'Vector': at, 'Scale': 1.0}, feature=feature)

    def paint(self, colour, amount, blend='MIX'):
        """amount（0〜1）の所を、別の色にする"""
        self.colour = self.mix(amount, self.colour, (*colour, 1) if len(colour) == 3 else colour, blend)
        return self

    def dull(self, value, amount):
        self.rough = self.add('ShaderNodeMix', {0: amount, 2: self.rough, 3: value}, data_type='FLOAT')
        return self

    def shine(self, value, amount):
        self.metal = self.add('ShaderNodeMix', {0: amount, 2: self.metal, 3: value}, data_type='FLOAT')
        return self

    def raise_(self, height, much):
        """凹凸を足す。much は高さ（m）"""
        step = self.math('MULTIPLY', height, much)
        self.high = step if self.high is None else self.math('ADD', self.high, step)
        return self

    def tint(self, much):
        """部品ごとに、明るさを少しずつ変える"""
        k = self.ramp(self.tone, 0.0, 1.0, 1 - much, 1 + much)
        self.colour = self.mix(1.0, self.colour, self.add('ShaderNodeCombineColor', {0: k, 1: k, 2: k}), 'MULTIPLY')
        return self

    def edges(self, radius):
        """角だけが 1 になる、すり減りの目印"""
        soft = self.add('ShaderNodeBevel', {'Radius': radius}, samples=8)
        true = self.add('ShaderNodeNewGeometry', out='Normal')
        return self.math('SUBTRACT', 1.0, self.add('ShaderNodeVectorMath', {0: soft, 1: true}, out='Value', operation='DOT_PRODUCT'), clamp=True)

    def worn(self, colour, radius=0.01, amount=1.0, rough=0.4, metal=None, grain=30.0):
        """塗りのはげた角。まだらに、下の色が出る"""
        k = self.math('MULTIPLY', self.ramp(self.edges(radius), 0.02, 0.22), self.ramp(self.noise(grain, 5), 0.62 - 0.35 * amount, 0.72 - 0.25 * amount), clamp=True)
        self.paint(colour, k).dull(rough, k)
        if metal is not None:
            self.shine(metal, k)
        return self

    def grime(self, colour, reach=0.05, amount=0.8, grain=8.0):
        """すき間にたまる汚れ"""
        shade = self.add('ShaderNodeAmbientOcclusion', {'Distance': reach}, out='AO', samples=12)
        k = self.math('MULTIPLY', self.ramp(shade, 0.95, 0.35), self.ramp(self.noise(grain, 5), 0.25, 0.7, 0.45, 1.0))
        k = self.math('MULTIPLY', k, amount, clamp=True)
        return self.paint(colour, k).dull(0.9, k)

    def done(self, glow=None, power=1.0):
        """できあがりを、本物の質感につなぐ。glow は、光る色と、その割合"""
        for name, value in (('Base Color', self.colour), ('Roughness', self.rough), ('Metallic', self.metal)):
            slot = self.b.inputs[name]
            if isinstance(value, bpy.types.NodeSocket):
                self.tree.links.new(value, slot)
            else:
                slot.default_value = value
        if self.high is not None:
            self.tree.links.new(self.add('ShaderNodeBump', {'Strength': 1.0, 'Distance': 1.0, 'Height': self.high}), self.b.inputs['Normal'])
        if glow:
            colour, amount = glow
            lit = self.mix(amount, (0, 0, 0, 1), (*colour, 1))
            self.tree.links.new(lit, self.b.inputs['Emission Color'])
            self.b.inputs['Emission Strength'].default_value = power
            self.m['lit'] = True
        return self.m


def plain(name, colour, rough=0.4, metal=0.0, glow=None, clear=None):
    """絵に焼かず、1 色のまま別の部品として残す質感（光る所・ガラス・動かす所）"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = (*colour, 1), rough, metal
    if glow:
        b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = (*glow, 1), 1.0
    if clear is not None:
        b.inputs['Alpha'].default_value = clear
        m.surface_render_method = 'BLENDED'
    m['plain'] = True
    return m


def flat(obj, deps):
    """仕上げの済んだ形を、場面の座標で取り出し、模様のもと（spot・tone）を付ける"""
    made = bpy.data.meshes.new_from_object(obj.evaluated_get(deps), depsgraph=deps)
    n = len(made.vertices)
    at = np.empty(n * 3)
    made.vertices.foreach_get('co', at)
    at = at.reshape(-1, 3)
    size = np.array(obj.matrix_world.to_scale())
    own = (at - at.mean(0)) * size
    if 'spot' not in made.attributes:
        _, way = np.linalg.eigh(np.cov(own.T) + np.eye(3) * 1e-12)
        if np.linalg.det(way) < 0:
            way[:, 0] *= -1
        made.attributes.new('spot', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', (own @ way + np.random.default_rng(random.randrange(1 << 30)).uniform(-50, 50, 3)).astype(np.float32).ravel())
    if 'tone' not in made.attributes:
        made.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', np.full(n, random.random(), np.float32))
    made.transform(obj.matrix_world)
    if obj.matrix_world.determinant() < 0:
        made.flip_normals()
    return made


def pick(*objs):
    bpy.ops.object.select_all(action='DESELECT')
    for one in objs:
        one.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def gather(name, objs):
    """部品を 1 つにつなげる。別に残す質感（plain）の部品は、質感ごとにまとめる"""
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    lots = {}
    for one in objs:
        made = flat(one, deps)
        key = one.data.materials[0].name if one.data.materials and one.data.materials[0].get('plain') else ''
        new = bpy.data.objects.new(key or name, made)
        bpy.context.scene.collection.objects.link(new)
        lots.setdefault(key, []).append(new)
    for one in objs:
        bpy.data.objects.remove(one)
    whole = {}
    for key, parts in lots.items():
        pick(*parts)
        if len(parts) > 1:
            bpy.ops.object.join()
        whole[key] = bpy.context.view_layer.objects.active
    return whole


def soften(obj, angle=38):
    """角は立て、丸い所はなめらかに。広い面の向きを保つ"""
    pick(obj)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    steady = obj.modifiers.new('steady', 'WEIGHTED_NORMAL')
    steady.keep_sharp, steady.weight = True, 60
    bpy.ops.object.modifier_apply(modifier=steady.name)


def unwrap(obj, margin=0.003):
    pick(obj)
    for old in list(obj.data.uv_layers):
        obj.data.uv_layers.remove(old)
    obj.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=margin, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(margin=margin, rotate=True)
    bpy.ops.object.mode_set(mode='OBJECT')


def bake(obj, size=1024, high=None, reach=0.03, shade=0.6, far=0.25):
    """見た目を、色・（影 荒さ 金属）・向き・光 の絵に焼いて、obj をその 1 枚の質感にする。high を渡すと、細かい形から焼く。shade は、色に混ぜる影の濃さ"""
    scene = bpy.context.scene
    ready()
    size = 512 if QUICK else size
    source = high or obj
    mats = [slot.material for slot in source.material_slots]
    if high:
        holder = bpy.data.materials.new('holder')
        holder.use_nodes = True
        obj.data.materials.clear()
        obj.data.materials.append(holder)
    seats = [slot.material for slot in obj.material_slots]
    glows = any(m.get('lit') for m in mats)
    scene.render.bake.margin, scene.render.bake.margin_type = max(4, size // 128), 'EXTEND'
    scene.render.bake.use_selected_to_active = bool(high)
    scene.render.bake.cage_extrusion, scene.render.bake.max_ray_distance = reach, reach * 2.5
    world = scene.world or bpy.data.worlds.new('world')
    scene.world = world
    world.light_settings.distance = far

    def shot(kind, name, samples, colour=False):
        image = bpy.data.images.new(f'{obj.name}-{name}', size, size, alpha=False, float_buffer=False)
        image.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'
        for m in seats:
            node = m.node_tree.nodes.new('ShaderNodeTexImage')
            node.image, node.name = image, 'seat'
            m.node_tree.nodes.active = node
        scene.cycles.samples, scene.cycles.use_denoising = max(1, samples // 8) if QUICK else samples, False
        pick(obj, *([high] if high else []))
        bpy.ops.object.bake(type=kind, use_clear=True)
        for m in seats:
            m.node_tree.nodes.remove(m.node_tree.nodes['seat'])
        out = np.empty(size * size * 4, np.float32)
        image.pixels.foreach_get(out)
        return image, out.reshape(size, size, 4)

    def through(plug, *rest):
        """質感の値そのものを、光として出させて焼く"""
        saved = []
        for m in mats:
            tree, b = m.node_tree, m.node_tree.nodes['Principled BSDF']
            end = next(one for one in tree.nodes if one.type == 'OUTPUT_MATERIAL')
            glow = tree.nodes.new('ShaderNodeEmission')
            plug(tree, b, glow)
            saved.append((tree, b, end, glow))
            tree.links.new(glow.outputs[0], end.inputs['Surface'])
        made = shot('EMIT', *rest)
        for tree, b, end, glow in saved:
            tree.links.new(b.outputs[0], end.inputs['Surface'])
            tree.nodes.remove(glow)
        return made

    def hand(tree, slot, to):
        if slot.is_linked:
            tree.links.new(slot.links[0].from_socket, to)
        else:
            to.default_value = slot.default_value

    def both(tree, b, glow):
        pair = tree.nodes.new('ShaderNodeCombineColor')
        hand(tree, b.inputs['Roughness'], pair.inputs[1])
        hand(tree, b.inputs['Metallic'], pair.inputs[2])
        tree.links.new(pair.outputs[0], glow.inputs[0])

    base, colours = through(lambda tree, b, glow: hand(tree, b.inputs['Base Color'], glow.inputs[0]), 'colour', 16, True)
    way, _ = shot('NORMAL', 'way', 16)
    ao, dark = shot('AO', 'shade', 64)
    surface, pair = through(both, 'surface', 8)
    colours[..., :3] *= 1 - shade * (1 - dark[..., :1])
    pair[..., 0], pair[..., 3] = 1, 1
    for image, pixels in ((base, colours), (surface, pair)):
        image.pixels.foreach_set(pixels.ravel())
    def shining(tree, b, glow):
        # 光らない質感も、光の色のはじめの値は白なので、黒で焼く
        if b.inputs['Emission Color'].is_linked:
            hand(tree, b.inputs['Emission Color'], glow.inputs[0])
        else:
            glow.inputs[0].default_value = (0, 0, 0, 1)

    lit = through(shining, 'glow', 8, True)[0] if glows else None

    made = bpy.data.materials.new(obj.name)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    b = nodes['Principled BSDF']

    def seen(image):
        image.pack()
        node = nodes.new('ShaderNodeTexImage')
        node.image = image
        return node.outputs[0]

    links.new(seen(base), b.inputs['Base Color'])
    split, turn = nodes.new('ShaderNodeSeparateColor'), nodes.new('ShaderNodeNormalMap')
    links.new(seen(surface), split.inputs[0])
    links.new(split.outputs[1], b.inputs['Roughness'])
    links.new(split.outputs[2], b.inputs['Metallic'])
    links.new(seen(way), turn.inputs['Color'])
    links.new(turn.outputs[0], b.inputs['Normal'])
    if lit:
        links.new(seen(lit), b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = 1
    obj.data.materials.clear()
    obj.data.materials.append(made)
    obj.data.polygons.foreach_set('material_index', np.zeros(len(obj.data.polygons), np.int32))
    if high:
        bpy.data.objects.remove(high)
    bpy.data.images.remove(ao)


def ship(name, objs, views=((35, 20), (215, 28)), colours=False):
    """.glb に書き出し、確かめるための絵も撮る（SHOTS で場所を決める）"""
    for one in objs:
        for kind in ('spot', 'tone'):
            if kind in one.data.attributes:
                one.data.attributes.remove(one.data.attributes[kind])
    pick(*objs)
    file = OWN / f'{name}.glb'
    if not QUICK:
        bpy.ops.export_scene.gltf(filepath=str(file), export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_image_format='AUTO',
                                  export_vertex_color='ACTIVE' if colours else 'NONE', export_all_vertex_colors=False, export_animations=False)
    for one in objs:
        one.data.calc_loop_triangles()
    print('GLB', name, '-' if QUICK else file.stat().st_size // 1024, 'KB', sum(len(one.data.loop_triangles) for one in objs), 'triangles')
    if os.environ.get('SHOTS'):
        look(os.path.join(os.environ['SHOTS'], name), objs, views)


def look(out, objs, views, size=640):
    """できあがりを、いくつかの向きから撮る。書き出す物には影響しない"""
    scene = bpy.context.scene
    ready()
    corner = np.array([one.matrix_world @ Vector(c) for one in objs for c in one.bound_box])
    middle, wide = Vector((corner.min(0) + corner.max(0)) / 2), float(np.linalg.norm(corner.max(0) - corner.min(0)))
    world = scene.world or bpy.data.worlds.new('world')
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0.42, 0.48, 0.56, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = 0.7
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy, sun.data.angle, sun.rotation_euler = 3.4, 0.05, (math.radians(48), 0, math.radians(35))
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    camera.data.lens, camera.data.clip_start = 60, wide / 100
    for one in (sun, camera):
        scene.collection.objects.link(one)
    scene.camera = camera
    r = scene.render
    r.resolution_x = r.resolution_y = size
    r.image_settings.file_format = 'PNG'
    scene.cycles.samples, scene.cycles.use_denoising = 16 if QUICK else 40, True
    scene.view_settings.view_transform = 'AgX'
    for i, (turn, lift) in enumerate(views):
        a, e = math.radians(turn), math.radians(lift)
        way = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        camera.location = middle + way * wide * 1.75
        camera.rotation_euler = (-way).to_track_quat('-Z', 'Y').to_euler()
        r.filepath = f'{out}-{i}.png'
        bpy.ops.render.render(write_still=True)


def craft(name, make, size=1024, views=((35, 20), (215, 28)), angle=38, shade=0.6, far=0.25, keep=None):
    """make() で置いた部品を、1 つのモデルにまとめて書き出す"""
    before = set(bpy.data.objects)
    make()
    parts = [one for one in bpy.data.objects if one not in before and one.type == 'MESH' and not one.hide_render]
    whole = gather(name, parts)
    for one in [one for one in bpy.data.objects if one not in before and one.type == 'EMPTY']:
        bpy.data.objects.remove(one)
    for one in whole.values():
        soften(one, angle)
    if '' in whole:
        unwrap(whole[''])
        bake(whole[''], size, shade=shade, far=far)
    ship(name, list(whole.values()), views)


# ---- くり返し使う形 ----

def pipe(name, points, thick, mat, sides=12, closed=False, wobble=0.0, caps=True, seed=0):
    """点の列に沿った管。thick は太さ（1 つの数か、点ごとの列）。closed なら輪にする。wobble は、太さのむら"""
    from kit import mesh
    at = [Vector(p) for p in points]
    n = len(at)
    thick = [thick] * n if not hasattr(thick, '__len__') else thick
    rng = np.random.default_rng(seed)
    way = [((at[(k + 1) % n] - at[k - 1]) if closed else (at[min(n - 1, k + 1)] - at[max(0, k - 1)])).normalized() for k in range(n)]
    side = way[0].orthogonal().normalized()
    verts, faces = [], []
    lumps = rng.uniform(-1, 1, (n, sides))
    lumps = (lumps + np.roll(lumps, 1, 1) + np.roll(lumps, -1, 1)) / 2
    for k in range(n):
        if k:
            side = (side - way[k] * side.dot(way[k])).normalized()
        up = way[k].cross(side)
        for i in range(sides):
            t = math.tau * i / sides
            verts.append(tuple(at[k] + (side * math.cos(t) + up * math.sin(t)) * thick[k] * (1 + wobble * lumps[k, i])))
        if k or closed:
            a, b = (k - 1) % n * sides, k * sides
            if closed and k == 0:
                continue
            faces += [(a + i, a + (i + 1) % sides, b + (i + 1) % sides, b + i) for i in range(sides)]
    if closed:
        # 1 周して戻る所は、ねじれのいちばん少ない組み合わせでつなぐ
        last, first = np.array(verts[-sides:]), np.array(verts[:sides])
        turn = min(range(sides), key=lambda s: np.sum((last - np.roll(first, -s, 0)) ** 2))
        a = (n - 1) * sides
        faces += [(a + i, a + (i + 1) % sides, (i + 1 + turn) % sides, (i + turn) % sides) for i in range(sides)]
    elif caps:
        faces += [tuple(range(sides))[::-1], tuple(range(len(verts) - sides, len(verts)))]
    return mesh(name, verts, faces, [mat], smooth=True)


def bent(a, b, parts=8, sway=0.0, seed=0, sag=0.0):
    """a から b への、少し曲がった線"""
    rng = np.random.default_rng(seed)
    a, b = Vector(a), Vector(b)
    side = (b - a).orthogonal().normalized()
    other = (b - a).normalized().cross(side)
    p, q = rng.uniform(-1, 1, 2), rng.uniform(0, 6, 2)
    out = []
    for k in range(parts + 1):
        t = k / parts
        w = math.sin(math.pi * t)
        out.append(a.lerp(b, t) + side * sway * p[0] * w * math.sin(2.2 * t + q[0]) + other * sway * p[1] * w * math.cos(2.7 * t + q[1]) - Vector((0, 0, sag * w)))
    return out


def beam(name, a, b, wide, thick, mat, up=(0, 0, 1), round_=0.006, seed=None):
    """a から b へわたす、角ばった材木や板。up は、厚みの向き"""
    from kit import BOX, bevel, mesh
    a, b = Vector(a), Vector(b)
    way = (b - a).normalized()
    side = way.cross(Vector(up)).normalized()
    top = side.cross(way)
    verts = [tuple(p + side * x * wide / 2 + top * y * thick / 2) for p in (a, b) for x, y in ((1, -1), (-1, -1), (-1, 1), (1, 1))]
    made = mesh(name, verts, BOX, [mat])
    if round_:
        bevel(made, round_, 2)
    return made


def coil(name, at, way, radius, thick, turns, mat, pitch=1.0, sides=6):
    """縄や針金を巻きつけた形。way は、巻く軸"""
    at, way = Vector(at), Vector(way).normalized()
    side = way.orthogonal().normalized()
    up = way.cross(side)
    n = int(turns * 12)
    return pipe(name, [at + (side * math.cos(math.tau * k / 12) + up * math.sin(math.tau * k / 12)) * radius + way * (k / 12 - turns / 2) * thick * 2 * pitch for k in range(n + 1)], thick, mat, sides)


def torus(name, at, way, radius, thick, mat, sides=8, parts=24, stretch=1.0, long=(0, 0, 1)):
    """輪。stretch は、long の向きへの伸び（鎖の輪に使う）"""
    at, way, long = Vector(at), Vector(way).normalized(), Vector(long).normalized()
    side = way.cross(long).normalized()
    return pipe(name, [at + side * math.cos(math.tau * k / parts) * radius + long * math.sin(math.tau * k / parts) * radius * stretch for k in range(parts)], thick, mat, sides, closed=True)


# ---- くり返し使う質感 ----

def timber(name, colour=(0.30, 0.17, 0.085), dark=(0.10, 0.052, 0.026), pale=(0.46, 0.33, 0.21), grey=0.25, vary=0.22, scale=1.0):
    """雨風にさらされた木。木目・割れ・節・すり減った角"""
    s = Skin(name, colour, 0.82)
    fine, wide = s.noise((52 * scale, 52 * scale, 2.2 * scale), 7, 0.4), s.noise((13 * scale, 13 * scale, 0.7 * scale), 5, 1.2)
    s.paint(pale, s.math('MULTIPLY', s.ramp(wide, 0.48, 0.72), 0.55)).paint(dark, s.math('MULTIPLY', s.ramp(fine, 0.50, 0.70), 0.75))
    split = s.ramp(s.noise((30 * scale, 30 * scale, 0.9 * scale), 3, 0.2), 0.655, 0.70)
    s.paint((0.03, 0.018, 0.012), split).paint((0.36, 0.33, 0.30), s.math('MULTIPLY', s.ramp(s.noise(2.3 * scale, 5), 0.45, 0.70), grey))
    s.raise_(fine, -0.0035 / scale).raise_(split, -0.006 / scale).raise_(wide, 0.003 / scale)
    s.worn(pale, 0.012 / scale, 0.7, 0.7).grime((0.045, 0.028, 0.018), 0.10, 0.75)
    return s.tint(vary).done()


def bark(name, colour=(0.155, 0.10, 0.066), dark=(0.040, 0.026, 0.018), pale=(0.30, 0.235, 0.175), scale=1.0, burnt=None):
    """樹皮。縦に裂けた、厚い皮。burnt は（中心, 焦げる半径, 熾火の色, 強さ）で、火に近い所が黒く焦げ、割れ目が赤く光る"""
    s = Skin(name, colour, 0.93)
    ridge = s.noise((24 * scale, 24 * scale, 2.0 * scale), 6, 0.25)
    split = s.ramp(ridge, 0.42, 0.56)
    s.paint(dark, s.math('SUBTRACT', 1.0, split)).paint(pale, s.math('MULTIPLY', s.ramp(ridge, 0.58, 0.72), 0.65))
    s.paint((0.20, 0.20, 0.13), s.math('MULTIPLY', s.ramp(s.noise(3.1 * scale, 6), 0.52, 0.70), 0.4))
    s.raise_(split, 0.012 / scale).raise_(s.noise(55 * scale, 5), 0.003 / scale)
    s.tint(0.2)
    if not burnt:
        return s.grime((0.02, 0.014, 0.01), 0.08, 0.7).done()
    middle, reach, colour, power = burnt
    place = s.add('ShaderNodeNewGeometry', out='Position')
    near = s.add('ShaderNodeVectorMath', {0: place, 1: middle}, out='Value', operation='DISTANCE')
    near = s.math('ADD', near, s.math('MULTIPLY', s.math('SUBTRACT', s.noise(9 * scale, 4), 0.5), reach * 0.9))
    black = s.ramp(near, reach, reach * 0.62)
    s.paint((0.016, 0.014, 0.013), black).paint((0.36, 0.34, 0.32), s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(near, reach * 0.62, reach * 0.3), s.ramp(s.noise(24 * scale, 4), 0.50, 0.62)), 0.7))
    crack = s.ramp(s.cells((20 * scale, 20 * scale, 9 * scale)), 0.10, 0.0)
    s.raise_(s.math('MULTIPLY', crack, black), -0.006 / scale)
    ember = s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(near, reach * 0.72, reach * 0.35), crack), s.ramp(s.noise(6 * scale, 3), 0.36, 0.62))
    return s.done((colour, ember), power)


def iron(name, colour=(0.055, 0.053, 0.052), rust=(0.20, 0.075, 0.028), much=0.6, rough=0.55, metal=0.75, scale=1.0):
    """黒い鉄。ところどころ、赤くさびている"""
    s = Skin(name, colour, rough, metal)
    k = s.math('MULTIPLY', s.ramp(s.noise(7 * scale, 8, 0.3), 0.50, 0.66), much)
    s.paint(rust, k).dull(0.92, k).shine(0.1, k)
    s.raise_(s.noise(40 * scale, 5), 0.0014 / scale).raise_(s.noise(9 * scale, 3), 0.002 / scale)
    return s.worn((0.32, 0.30, 0.28), 0.006 / scale, 0.8, 0.35, 0.9).grime((0.03, 0.02, 0.014), 0.05, 0.7).tint(0.08).done()


def rope(name, colour=(0.42, 0.31, 0.18)):
    s = Skin(name, colour, 0.95)
    s.paint((0.17, 0.115, 0.06), s.ramp(s.noise((90, 90, 240), 3), 0.48, 0.66)).raise_(s.noise((120, 120, 320), 3), 0.0016)
    return s.grime((0.05, 0.035, 0.02), 0.03, 0.8).done()


def painted(name, colour, rough=0.4, metal=0.0, under=(0.20, 0.20, 0.21), under_metal=0.8, radius=0.004, amount=0.6, dirt=(0.05, 0.045, 0.04), dirty=0.6, reach=0.03, vary=0.05, scale=1.0, mottle=0.12):
    """塗った金属や樹脂。角がはげ、すき間に汚れがたまり、広い面にもかすかなむらがある"""
    s = Skin(name, colour, rough, metal)
    s.paint(tuple(c * 0.55 for c in colour), s.math('MULTIPLY', s.ramp(s.noise(3.0 * scale, 8, 0.3), 0.46, 0.72), mottle * 2))
    s.dull(min(1, rough * 1.7), s.ramp(s.noise(6 * scale, 7), 0.42, 0.70)).raise_(s.noise(70 * scale, 3), 0.00018 / scale)
    s.worn(under, radius, amount, 0.38, under_metal, 30 * scale).grime(dirt, reach, dirty, 9 * scale)
    return s.tint(vary).done()
