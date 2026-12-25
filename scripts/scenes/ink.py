"""
自分で組んだ形を、墨の線と水彩の絵に仕上げるための道具（碧の空の世界の、騎空艇と浮島）。
撮る（film）: 色・向き・奥行き・部品の番号を、別々に書き出す。
描く（draw）: 形の境目に茶色い墨の線を引き、色は絵筆のかたまりにまとめて、背景の透けた webp にする。
"""
from pathlib import Path

import bpy
import numpy as np
import OpenImageIO as oiio
from mathutils import Vector


def camera(eye, at, wide, size):
    """平行投影のカメラ。wide は、画面の横に入る長さ（m）"""
    data = bpy.data.cameras.new('camera')
    data.type, data.ortho_scale, data.clip_end = 'ORTHO', wide if size[0] >= size[1] else wide * size[1] / size[0], 500
    made = bpy.data.objects.new('camera', data)
    made.location = eye
    made.rotation_euler = (Vector(at) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
    scene = bpy.context.scene
    scene.collection.objects.link(made)
    scene.camera = made
    scene.render.resolution_x, scene.render.resolution_y = size


def lens(eye, at, mm, size):
    """遠近のあるカメラ"""
    camera(eye, at, 1, size)
    data = bpy.context.scene.camera.data
    data.type, data.lens = 'PERSP', mm


def film(path, samples=96):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    for one in prefs.devices:
        one.use = one.type == 'OPTIX'
    scene.cycles.device = 'GPU'
    scene.cycles.samples, scene.cycles.use_denoising = samples, True
    scene.cycles.max_bounces = 5
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Raw'
    layer = scene.view_layers[0]
    layer.use_pass_normal = layer.use_pass_z = layer.use_pass_object_index = True
    for i, ob in enumerate(o for o in scene.objects if o.type == 'MESH'):
        ob.pass_index = ob.get('part', i + 1)
    scene.render.use_compositing = False
    f = scene.render.image_settings
    if hasattr(f, 'media_type'):
        f.media_type = 'MULTI_LAYER_IMAGE'
    f.file_format, f.color_depth = 'OPEN_EXR_MULTILAYER', '32'
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def read(path):
    """名前つきの層を、まとめて読む"""
    found, i, file = {}, 0, oiio.ImageInput.open(str(path))
    while file.seek_subimage(i, 0):
        spec = file.spec()
        data = file.read_image(i, 0, 0, spec.nchannels, oiio.FLOAT)
        for k, name in enumerate(spec.channelnames):
            whole = f'{spec.getattribute("name") or ""}.{name}'
            found[whole] = data[..., k]
        i += 1
    file.close()
    def layer(word, letters):
        keys = [k for k in found if word.lower() in k.lower()]
        return np.stack([next(found[k] for k in keys if k.split('.')[-1].upper() == c) for c in letters], -1)
    return layer('Combined', 'RGBA'), layer('Normal', 'XYZ'), layer('Depth', layer_letter(found, 'Depth'))[..., 0], layer('Index', layer_letter(found, 'Index'))[..., 0]


def layer_letter(found, word):
    return next(k.split('.')[-1].upper() for k in found if word.lower() in k.lower())


def box(x, r, axis):
    x = np.moveaxis(x, axis, 0)
    n = 2 * r + 1
    c = np.cumsum(np.pad(x, [(r + 1, r)] + [(0, 0)] * (x.ndim - 1), mode='edge'), 0, dtype=np.float64)
    return np.moveaxis(((c[n:] - c[:-n]) / n).astype(np.float32), 0, axis)


def blur(x, r):
    for _ in range(3):
        x = box(box(x, r, 0), r, 1)
    return x


def smooth(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def lines(normal, depth, index, alpha, step=1, bend=0.55, jump=0.25):
    """形の境目・折れ目・手前と奥の重なりを、線の濃さにする"""
    line = np.zeros_like(depth)
    far = np.where(alpha > 0.5, depth, 1e3)
    for dy, dx in ((0, step), (step, 0), (step, step), (step, -step)):
        roll = lambda v: np.roll(v, (dy, dx), (0, 1))
        turned = 1 - (normal * roll(normal)).sum(-1)
        gap = np.abs(far - roll(far))
        cut = (index != roll(index)) & (gap > jump * 0.25)
        line = np.maximum(line, np.maximum(smooth(turned, bend * 0.6, bend * 1.6) * 0.75, np.maximum(smooth(gap, jump, jump * 2.5), cut * 0.8)))
    return line


def tone(c, gain=1.0):
    """明るい所をなだらかに抑えて、画面の明るさにする"""
    c = np.maximum(c * gain, 0)
    c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14)
    return np.clip(c, 0, 1) ** (1 / 2.2)


def kuwahara(image, size, sharp=1.0, flow=1.0, fine=False):
    """コンポジターの桑原フィルターで、色を絵筆のかたまりにまとめる。image は 0〜1 の RGB。fine は、暗くなだらかな所が段にならないよう、細かい値のまま通す"""
    folder, kind = Path(bpy.app.tempdir), 'exr' if fine else 'png'
    source, result = folder / f'brush-in.{kind}', folder / f'brush-out.{kind}'
    save(source, image, 'float' if fine else 'uint8')
    scene = bpy.data.scenes.new('brush')
    picture = bpy.data.images.load(str(source))
    picture.colorspace_settings.name = 'Non-Color'
    scene.render.resolution_x, scene.render.resolution_y = picture.size
    scene.view_settings.view_transform = 'Raw'
    tree = bpy.data.node_groups.new('brush', 'CompositorNodeTree')
    scene.compositing_node_group = tree
    tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    load, brush, out = tree.nodes.new('CompositorNodeImage'), tree.nodes.new('CompositorNodeKuwahara'), tree.nodes.new('NodeGroupOutput')
    load.image = picture
    for name, value in (('Type', 'Anisotropic'), ('Size', size), ('Uniformity', 4), ('Sharpness', sharp), ('Eccentricity', flow)):
        brush.inputs[name].default_value = value
    tree.links.new(load.outputs[0], brush.inputs[0])
    tree.links.new(brush.outputs[0], out.inputs[0])
    scene.render.use_compositing = True
    f = scene.render.image_settings
    f.file_format, f.color_mode, f.color_depth = ('OPEN_EXR', 'RGB', '32') if fine else ('PNG', 'RGB', '8')
    scene.render.filepath = str(result)
    bpy.ops.render.render(write_still=True, scene=scene.name)
    made = oiio.ImageBuf(str(result)).get_pixels(oiio.FLOAT)[..., :3]
    bpy.data.images.remove(picture)
    return made


def save(path, image, depth='uint8', **marks):
    h, w, n = image.shape
    out = oiio.ImageBuf(oiio.ImageSpec(w, h, n, depth))
    if n == 4:
        out.specmod().attribute('oiio:UnassociatedAlpha', 1)
    for key, value in marks.items():
        out.specmod().attribute(key, value)
    out.set_pixels(oiio.ROI(), np.clip(image, 0, 1).astype(np.float32))
    if not out.write(str(path)):
        raise IOError(out.geterror())


def draw(raw, out, wide, gain=1.0, brush=5, ink=(0.24, 0.13, 0.10), weight=1.0, wash=0.5, bend=0.55, jump=0.25, fades=()):
    """
    wide は、できあがりの横の画素数。撮った大きさの半分くらいにすると、線がなめらかになる。
    wash は、向きごとの明暗を、紙に落とした水彩のように 3 段へ寄せる強さ
    fades は（部品の番号, 消え始める高さ, 消えきる高さ）。滝の下を、霧のように消す。高さは、絵の上が 0
    """
    colour, normal, depth, index = read(raw)
    alpha = np.clip(colour[..., 3:], 0, 1)
    c = tone(colour[..., :3] / np.maximum(alpha, 1e-3), gain)
    # 透けた所へ、まわりの色を広げておく（縁に黒がにじまないため）
    solid = (alpha > 0.6).astype(np.float32)
    spread = blur(c * solid, 6) / np.maximum(blur(solid, 6), 1e-4)
    c = c * solid + spread * (1 - solid)
    c = kuwahara(c, brush)
    if wash:
        y = c @ np.array([0.3, 0.59, 0.11], np.float32)
        steps = np.floor(y * 5) / 5 + smooth(y * 5 % 1, 0.35, 0.65) / 5
        c = c * (1 + wash * (steps - y) / np.maximum(y, 0.08))[..., None]
    line = lines(normal, depth, index, alpha[..., 0], 1, bend, jump)
    line = np.maximum(line, box(box(line, 1, 0), 1, 1) * 0.9) * weight
    line = np.clip(line, 0, 1)[..., None]
    c = c * (1 - line) + np.array(ink) * line
    a = np.maximum(alpha, line * (blur(alpha, 1) > 0.02))
    for part, start, end in fades:
        near = np.maximum.reduce([np.roll(index, (i, j), (0, 1)) == part for i in (-3, 0, 3) for j in (-3, 0, 3)])
        down = np.linspace(0, 1, a.shape[0], dtype=np.float32)[:, None]
        a = a * (1 - near * smooth(down, start, end))[..., None]
    # 半分の大きさへ縮めて、縁をなめらかにする
    h, w = a.shape[:2]
    whole = oiio.ImageBuf(oiio.ImageSpec(w, h, 4, 'float'))
    whole.set_pixels(oiio.ROI(), np.concatenate([c * a, a], -1).astype(np.float32))
    small = oiio.ImageBufAlgo.resize(whole, roi=oiio.ROI(0, wide, 0, round(h * wide / w), 0, 1, 0, 4)).get_pixels(oiio.FLOAT)
    a = np.clip(small[..., 3:], 0, 1)
    ys, xs = np.nonzero(a[..., 0] > 0.02)
    top, left, bottom, right = max(0, ys.min() - 2), max(0, xs.min() - 2), ys.max() + 3, xs.max() + 3
    rgb = small[..., :3] / np.maximum(a, 1e-3)
    known = (a > 0.04).astype(np.float32)
    rgb = np.where(a > 0.04, rgb, blur(rgb * known, 3) / np.maximum(blur(known, 3), 1e-3))
    save(out, np.concatenate([rgb, a], -1)[top:bottom, left:right], Compression='webp:90')
    print('DRAWN', Path(out).name, right - left, bottom - top)
