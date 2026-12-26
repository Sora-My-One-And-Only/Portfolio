"""
God of War の世界の壁に置く、本物の物（鉄の斧・からす・木くず）を撮る道具。
光は当てずに、点ごとの「面の向き・高さ・色・金属かどうか」だけを書き出す。たいまつの光は、ページの中で、その場で当てる。
座標は、壁の目もり（u）。x は右、z は上、手前は -y、壁の面は y = 0
"""
from pathlib import Path

import bpy
import numpy as np
import OpenImageIO as oiio

import ink
import kit

# 1u の画素数。倍の大きさで撮ってから縮める
UNIT, TIMES = 22, 2


def stuff(name, rough=0.6, grime=0.55, reach=0.5, grain=(3.0, 3.0, 3.0), mottle=0.25, pores=(8, 8, 8), bump=0.0):
    """
    頂点に書いた色（tone）と金属の割合（metal）で塗る。くぼみは grime だけ暗くし、grain の細かさで mottle だけむらを付ける。
    pores と bump は、革のしぼや木の筋のような、面の細かなでこぼこの細かさと深さ
    """
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    tone, metal, near, where, stretch, noise = (n.new(f'ShaderNode{k}') for k in ('Attribute', 'Attribute', 'AmbientOcclusion', 'TexCoord', 'Mapping', 'TexNoise'))
    tone.attribute_name, metal.attribute_name = 'tone', 'metal'
    near.samples, near.inputs['Distance'].default_value = 16, reach
    stretch.inputs['Scale'].default_value, noise.inputs['Detail'].default_value = grain, 3.0
    link(where.outputs['Object'], stretch.inputs[0])
    link(stretch.outputs[0], noise.inputs['Vector'])

    def math(kind, a, b):
        one = n.new('ShaderNodeMath')
        one.operation = kind
        for k, value in enumerate((a, b)):
            if isinstance(value, (int, float)):
                one.inputs[k].default_value = value
            else:
                link(value, one.inputs[k])
        return one.outputs[0]

    shade = math('MULTIPLY', math('ADD', 1 - grime, math('MULTIPLY', near.outputs['AO'], grime)), math('ADD', 1 - mottle, math('MULTIPLY', noise.outputs[0], mottle * 2)))
    scale = n.new('ShaderNodeVectorMath')
    scale.operation = 'SCALE'
    link(tone.outputs['Color'], scale.inputs[0])
    link(shade, scale.inputs['Scale'])
    b = n['Principled BSDF']
    link(scale.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if bump:
        fine, skin, push = n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBump')
        fine.inputs['Scale'].default_value, skin.inputs['Detail'].default_value = pores, 4.0
        push.inputs['Strength'].default_value, push.inputs['Distance'].default_value = 1.0, bump * 0.12
        link(where.outputs['Object'], fine.inputs[0])
        link(fine.outputs[0], skin.inputs['Vector'])
        link(skin.outputs[0], push.inputs['Height'])
        link(push.outputs[0], b.inputs['Normal'])
    for label, source, socket in (('tone', scale.outputs[0], 'Color'), ('metal', metal.outputs['Fac'], 'Value')):
        out = n.new('ShaderNodeOutputAOV')
        out.aov_name = label
        link(source, out.inputs[socket])
    return m


def dress(one, mat, tone, metal=0.0):
    """形に、質感と、頂点ごとの色・金属を付ける。tone と metal は、1 つの値か、点（n×3）を受け取って頂点ごとの値を返すもの"""
    data = one.data
    data.materials.clear()
    data.materials.append(mat)
    data.polygons.foreach_set('material_index', np.zeros(len(data.polygons), np.int32))
    n = len(data.vertices)
    at = np.empty(n * 3)
    data.vertices.foreach_get('co', at)
    at = at.reshape(-1, 3)
    colour = np.broadcast_to(np.asarray(tone(at) if callable(tone) else tone, float), (n, 3))
    hard = np.broadcast_to(np.asarray(metal(at) if callable(metal) else metal, float), (n,))
    for name, kind, field, values in (('tone', 'FLOAT_COLOR', 'color', np.c_[colour, np.ones(n)]), ('metal', 'FLOAT', 'value', hard)):
        if name in data.attributes:
            data.attributes.remove(data.attributes[name])
        data.attributes.new(name, kind, 'POINT').data.foreach_set(field, values.astype(np.float32).ravel())
    return one


def smoothed(one, on=True):
    one.data.polygons.foreach_set('use_smooth', np.full(len(one.data.polygons), on))
    return one


def wall():
    """壁の面。ここより奥へ入った所は、写さない"""
    m = bpy.data.materials.new('wall')
    m.use_nodes = True
    n = m.node_tree.nodes
    hole = n.new('ShaderNodeHoldout')
    m.node_tree.links.new(hole.outputs[0], n['Material Output'].inputs[0])
    one = kit.mesh('wall', [(-60, 0, -60), (60, 0, -60), (60, 0, 60), (-60, 0, 60)], [(0, 1, 2, 3)], [m])
    one['ground'] = True
    return one


def span():
    """写す物ぜんたいの、左・下・右・上"""
    bpy.context.view_layer.update()
    corners = []
    for one in bpy.context.scene.objects:
        if one.type in ('MESH', 'CURVES') and not one.get('ground') and not one.hide_render:
            for c in one.bound_box:
                p = one.matrix_world @ __import__('mathutils').Vector(c)
                corners.append((p.x, p.z))
    c = np.array(corners)
    return c.min(0), c.max(0)


def shoot(folder, name, anchor=(0.0, 0.0), tall=3.6, samples=96, margin=0.5, unit=UNIT):
    """
    正面から、まっすぐに撮って、<名前>-form.png（向き・高さ・濃さ）と <名前>-coat.png（色・金属）と <名前>.txt を書き出す。
    anchor は、置くときの基準の点（x, z）。tall は、高さの絵の 1 が表す高さ（u）
    """
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    lo, hi = span()
    lo, hi = np.floor((lo - margin) * unit) / unit, np.ceil((hi + margin) * unit) / unit
    w, h = (int(round(v * unit)) for v in hi - lo)
    mid = (lo + hi) / 2
    ink.camera((mid[0], -60, mid[1]), (mid[0], 0, mid[1]), max(w, h) / unit, (w * TIMES, h * TIMES))
    cam = bpy.context.scene.camera
    cam.data.ortho_scale = max(w, h) / unit
    layer = bpy.context.scene.view_layers[0]
    for label, kind in (('tone', 'COLOR'), ('metal', 'VALUE')):
        if label not in layer.aovs:
            one = layer.aovs.add()
            one.name, one.type = label, kind
    raw = folder / f'{name}.exr'
    ink.film(raw, samples)
    found, i, file = {}, 0, oiio.ImageInput.open(str(raw))
    while file.seek_subimage(i, 0):
        spec = file.spec()
        data = file.read_image(i, 0, 0, spec.nchannels, oiio.FLOAT)
        for k, channel in enumerate(spec.channelnames):
            found[f'{spec.getattribute("name") or ""}.{channel}'.lower()] = data[..., k]
        i += 1
    file.close()

    def take(word, letters):
        keys = [k for k in found if f'.{word}.' in f'.{k}.' or f'{word}.' in k]
        return np.stack([next(found[k] for k in keys if k.split('.')[-1] == c) for c in letters], -1)

    a = np.clip(take('combined', 'a')[..., 0], 0, 1)
    normal, tone = take('normal', 'xyz'), take('tone', 'rgb')
    metal = next(v for k, v in found.items() if 'metal' in k)
    depth = next(v for k, v in found.items() if 'depth' in k)
    high = np.clip((60 - depth) / tall, 0, 1) * (depth < 1e4)
    # 色は面積でならし、向きは長さをそろえ直す。透けた所には、まわりの値を広げておく（縁に、別の色がにじまないため）
    pack = np.concatenate([normal[..., [0, 2]], high[..., None], tone, metal[..., None]], -1)
    weight = (a > 0.5).astype(np.float32)[..., None]
    pack = np.where(weight > 0, pack, 0)
    # 色は、もとから濃さが掛かっている
    pack[..., 3:] /= np.maximum(a, 0.5)[..., None]
    pack[..., :2] /= np.maximum(a, 0.5)[..., None]

    def shrink(x):
        return x.reshape(h, TIMES, w, TIMES, -1).mean((1, 3))

    a2, w2 = shrink(a[..., None]), shrink(weight)
    p = shrink(pack * weight) / np.maximum(w2, 1e-4)
    known = (w2 > 0.02).astype(np.float32)
    for r in (2, 5, 12, 30):
        near = ink.blur(known, r)
        spread = ink.blur(p * known, r) / np.maximum(near, 1e-5)
        fresh = (known < 0.5) & (near > 1e-4)
        p, known = np.where(fresh, spread, p), np.where(fresh, 1.0, known).astype(np.float32)
    n2 = p[..., :2]
    long_ = np.maximum(1, np.linalg.norm(n2, axis=-1, keepdims=True) / 0.985)
    form = np.concatenate([n2 / long_ * 0.5 + 0.5, p[..., 2:3], a2], -1)
    srgb = np.where(p[..., 3:6] < 0.0031308, p[..., 3:6] * 12.92, 1.055 * np.maximum(p[..., 3:6], 1e-6) ** (1 / 2.4) - 0.055)
    coat = np.concatenate([srgb, p[..., 6:7]], -1)
    ink.save(folder / f'{name}-form.png', form)
    ink.save(folder / f'{name}-coat.png', coat)
    (folder / f'{name}.txt').write_text(f'{(anchor[0] - lo[0]) * unit:.2f} {(hi[1] - anchor[1]) * unit:.2f} {unit} {tall}')
    raw.unlink()
    print('SHOT', name, w, h)
