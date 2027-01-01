"""
金色に光る大樹（ELDEN RING の世界）。ほかの人の形は使わず、枝の伸び方から組む。
幹・根・枝は goldwood.py、樹冠と葉は goldcrown.py。
"""
import bpy
import numpy as np

from goldcrown import foliage, lobes, targets
from goldwood import bark, forks, grow, pipe, relax, strands, thickness, tubes

GLOW = 1


def quick_mesh(name, verts, faces, mat, colour=None, part=GLOW, smooth=False):
    """点と面がとても多い形を、まとめて作る。faces は (n, 3) か (n, 4)。colour は面ごとの色"""
    data = bpy.data.meshes.new(name)
    n, sides = faces.shape
    data.vertices.add(len(verts))
    data.vertices.foreach_set('co', np.asarray(verts, np.float32).ravel())
    data.loops.add(n * sides)
    data.loops.foreach_set('vertex_index', faces.astype(np.int32).ravel())
    data.polygons.add(n)
    data.polygons.foreach_set('loop_start', np.arange(0, n * sides, sides, dtype=np.int32))
    if smooth:
        data.polygons.foreach_set('use_smooth', np.ones(n, bool))
    if colour is not None:
        layer = data.attributes.new('tone', 'FLOAT_COLOR', 'CORNER')
        layer.data.foreach_set('color', np.repeat(np.concatenate([colour, np.ones((n, 1))], 1), sides, 0).astype(np.float32).ravel())
    data.update(calc_edges=True)
    data.materials.append(mat)
    made = bpy.data.objects.new(name, data)
    made['part'] = part
    bpy.context.scene.collection.objects.link(made)
    return made


def tinted(name, rough=1.0, glow=0.0):
    """面ごとの色（tone）で塗る質感。glow は、その色のまま光る強さ"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b, tone = n['Principled BSDF'], n.new('ShaderNodeAttribute')
    tone.attribute_name = 'tone'
    b.inputs['Roughness'].default_value = rough
    if glow:
        b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        link(tone.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = glow
    else:
        link(tone.outputs['Color'], b.inputs['Base Color'])
    return m


def golden_tree(at, tall, seed=5, sprigs=24000, bright=1.0):
    """tall は、てっぺんまでの高さ。中では、高さ 100 の木として組む。sprigs は、写す小枝の数"""
    rng = np.random.default_rng(seed)
    scale, base = tall / 100.0, np.array(at)
    wood = bark(scale, bright, at)
    roots, crown = strands(rng), lobes(rng)
    roots += forks(roots, np.array([one[0] for one in crown if one[1][0] > 3.4]), rng)

    def timber(name, verts, faces, young, skin):
        """young は、点ごとの若さ（細くて光る枝ほど 1）、skin は、樹皮を貼る場所"""
        made = quick_mesh(name, verts * scale + base, faces, wood, None, GLOW, True)
        made.data.attributes.new('young', 'FLOAT', 'POINT').data.foreach_set('value', young.astype(np.float32))
        made.data.attributes.new('skin', 'FLOAT2', 'POINT').data.foreach_set('vector', skin.astype(np.float32).ravel())
    starts = []
    for number, (path, wide, limb) in enumerate(roots):
        verts, faces, skin = pipe(path, wide, 56 if wide.max() > 1.5 else 28 if wide.max() > 0.5 else 8, 0.16 if wide.max() > 0.5 else 0.0, number * 1.9)
        young = np.clip((path[:, 2] - 44) / 46, 0, 1) * 0.55
        timber('strand', verts, faces, np.repeat(young, len(verts) // len(path)), skin)
        if limb:
            starts += list(path[limb::3])
    places, parent = grow(starts, targets(crown, rng), 1.25, 30, 2.3)
    places = relax(places, parent)
    thick, steps = thickness(places, parent)
    kids = np.nonzero(parent >= 0)[0]
    verts, faces = tubes(places[parent[kids]], places[kids], np.minimum(thick[parent[kids]], thick[kids] * 1.3), thick[kids], 7)
    timber('branch', verts, faces, np.repeat(np.clip(0.42 + 0.55 * np.exp(-thick[kids] / 0.22), 0, 1), 14), np.zeros((len(verts), 2)))
    many = foliage(places, thick, crown, sprigs, bright, at, scale, quick_mesh, rng)
    print('TREE', len(places), 'nodes', many, 'sprigs')
