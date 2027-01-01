"""
ファイナルファンタジー VII の世界（src/lib/scene/rebirth-stream.ts）のお礼の章で、空を覆う隕石。
大小の岩の板がずれて重なり、間の深い谷の底で、赤い熱が光る。まわりには、砕けた岩が浮いている。岩の質感は rebirth_skins.py の rock。
明かりごとに分けて撮るので、サイトの側で、熱を明滅させたり、下から緑の光で照らしたりできる。

使い方: blender -b --factory-startup -P scripts/scenes/rebirth_meteor.py -- 出力の置き場所 [細かさ 0〜1] [body か stones だけ]
できたら: python scripts/make-rebirth-meteor.py 出力の置き場所
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from craft import ready  # noqa: E402
from kit import arguments, start  # noqa: E402
from paintwork import pick_at, tile  # noqa: E402
from rebirth_skins import rock  # noqa: E402
import stuffed  # noqa: E402

RNG = np.random.default_rng(23)
PERM = RNG.permutation(4096)
WAYS = RNG.normal(size=(4096, 3)).astype(np.float32)
WAYS /= np.linalg.norm(WAYS, axis=1, keepdims=True)
LOOSE = RNG.random((4096, 3)).astype(np.float32)
# 本体の絵に写す範囲（半径を 1 として：横幅・下の端・上の端）と、浮いている岩の絵の範囲
BODY, CLOUD = (2.24, -1.12, 0.28), (2.80, -1.40, 0.28)
# 岩肌の絵の高さ。面をほんとうに動かすのに使い、穴や段に影を落とさせる。点の並びより細かい模様は、先にならしておく
STONE = tile(stuffed.ART / 's3-basalt/s-height.png', False)[..., :1]
STONE = (STONE[0::2, 0::2] + STONE[1::2, 0::2] + STONE[0::2, 1::2] + STONE[1::2, 1::2]) / 4
STONE -= np.median(STONE)


def hashed(i, seed):
    return PERM[(i[..., 0] + PERM[(i[..., 1] + PERM[(i[..., 2] + seed * 37) & 4095]) & 4095]) & 4095]


def noise(p, seed=0):
    """-1〜1 のなめらかなむら"""
    i = np.floor(p).astype(np.int64)
    f = (p - i).astype(np.float32)
    u = f * f * f * (f * (f * 6 - 15) + 10)
    out = np.zeros(len(p), np.float32)
    for c in range(8):
        k = np.array([c & 1, c >> 1 & 1, c >> 2 & 1])
        w = np.prod(np.where(k, u, 1 - u), axis=1)
        out += w * np.einsum('ij,ij->i', WAYS[hashed(i + k, seed)], f - k)
    return out * 1.6


def layers(p, seed=0, octaves=4, ridge=False):
    out, gain, total = np.zeros(len(p), np.float32), 1.0, 0.0
    for k in range(octaves):
        n = noise(p * 2.03 ** k + k * 7.3, seed + k)
        out += gain * (1 - 2 * np.abs(n) if ridge else n)
        total, gain = total + gain, gain * 0.5
    return out / total


def cells(p, seed=0):
    """いちばん近い粒と、2 番めに近い粒。境目までの近さ・粒の番号・粒から見た場所"""
    i = np.floor(p).astype(np.int64)
    best, second = np.full(len(p), 9.0, np.float32), np.full(len(p), 9.0, np.float32)
    who, off = np.zeros(len(p), np.int64), np.zeros((len(p), 3), np.float32)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1):
                j = i + np.array([x, y, z])
                h = hashed(j, seed)
                away = (p - j - LOOSE[h]).astype(np.float32)
                d = np.sqrt(np.einsum('ij,ij->i', away, away))
                near = d < best
                second = np.where(near, best, np.minimum(second, d))
                best, who = np.where(near, d, best), np.where(near, h, who)
                off[near] = away[near]
    return second - best, who, off


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


def draped(spots, up, which, wide):
    """岩肌の絵の中の場所。up の向きから投げかけ、向きとずれは、岩の番号 which ごとに変える（同じ模様がくり返して見えない）。wide は、絵 1 枚の幅"""
    up = unit(up)
    side = unit(np.cross(up, np.where(np.abs(up[:, 2:]) > 0.9, (1.0, 0.0, 0.0), (0.0, 0.0, 1.0))))
    x, y = np.einsum('ij,ij->i', spots, side) / wide, np.einsum('ij,ij->i', spots, np.cross(up, side)) / wide
    c, s = np.cos(LOOSE[which, 2] * math.tau), np.sin(LOOSE[which, 2] * math.tau)
    return np.stack([x * c + y * s, y * c - x * s], 1) + WAYS[which, :2] * 7.3


# 大きなくぼみ：真ん中（右・上。手前の面の上）と、半径・深さ
PITS = [(-0.46, -0.30, 0.200, 0.105), (0.33, -0.48, 0.165, 0.090), (0.12, -0.10, 0.105, 0.062), (-0.12, -0.68, 0.115, 0.062), (0.70, -0.16, 0.130, 0.070), (-0.78, -0.42, 0.090, 0.050), (0.60, -0.70, 0.075, 0.040), (-0.26, 0.02, 0.060, 0.034)]


def relief(way, seed=0, pits=True, rough=1.0):
    """向き way の、面の高さと、熱と、色の明るさと、岩肌の絵の中の場所"""
    warp = np.stack([layers(way * 2.4 + 5 * k, seed + 11 * k, 3) for k in range(3)], 1)
    p = way + 0.115 * warp
    high = 0.050 * noise(way * 1.35 + 2.0, seed + 40) + 0.024 * noise(way * 2.9, seed + 41)
    # 大きな岩の板：1 枚ずつ、高さと傾きが違う。間は、深い谷
    gap, who, off = cells(p * 2.35 + 0.37, seed + 50)
    tilt = np.einsum('ij,ij->i', WAYS[who], off)
    wide = 0.05 + 0.23 * step(-0.15, 0.55, noise(way * 2.1 + 9, seed + 51))
    # 角を丸めないように、まっすぐ切り立たせる
    wall = np.clip((gap - wide * 0.34) / (wide * 0.46), 0, 1)
    # ずれは、谷の底でそろえる（境目で急に高さが変わると、面が引き伸ばされて、筋になる）
    lift = (LOOSE[who, 0] - 0.5) * 0.055 + tilt * 0.060
    high += wall * lift - 0.105 * (1 - wall)
    # 岩肌は、板ごとに、その真ん中の向きから貼る。切り立った壁では、下りた分だけ外へ広げる（絵が縦に引き伸ばされない）
    skin = draped(way + unit(off) * ((1 - wall) * np.maximum(0, 0.105 + lift))[:, None], p * 2.35 - off, who, 0.52)
    # 板の中の、角ばった割れ
    gap2, who2, off2 = cells(p * 6.4 + 3.1, seed + 60)
    chip = step(0.02, 0.10, gap2)
    much = step(-0.25, 0.35, noise(way * 3.3 + 4, seed + 61))
    high += wall * (step(0.0, 0.26, gap2) * ((LOOSE[who2, 0] - 0.5) * 0.030 + np.einsum('ij,ij->i', WAYS[who2], off2) * 0.046) - 0.011 * (1 - chip) * much)
    gap3, who3, off3 = cells(p * 17.0 + 8.7, seed + 70)
    high += step(0.0, 0.30, gap3) * ((LOOSE[who3, 0] - 0.5) * 0.0060 + np.einsum('ij,ij->i', WAYS[who3], off3) * 0.0110) * rough
    # 重なった地層と、細かいざらつき
    band = layers(way * np.array([2.0, 2.0, 15.0], np.float32) + warp * 2.0, seed + 80, 3)
    high += (0.0080 * band * much + 0.0110 * layers(way * 7.5, seed + 81, 4, True)) * rough
    if pits:
        for k, (x, z, r, deep) in enumerate(PITS):
            at = np.array([x, -math.sqrt(max(0.0, 1 - x * x - z * z)), z], np.float32)
            d = np.linalg.norm(way - at, axis=1)
            close = d < r * 1.9
            if not close.any():
                continue
            w, e = way[close], d[close] / r
            e = e * (1 + 0.30 * noise(w * 5.2 / (r * 6 + 0.3) + k * 3, seed + 90) + 0.10 * noise(w * 21 + k, seed + 91))
            inside = 1 - step(0.55, 1.0, e)
            # 底を平らにならし、段を付け、縁を欠けながら盛り上げる
            floor = high[close]
            level = floor * (1 - 0.72 * inside) + inside * 0.72 * float(np.median(floor)) - deep * (1 - step(0.30, 1.0, e)) - deep * 0.35 * (1 - step(0.10, 0.52, e))
            lip = np.exp(-((e - 1.06) / 0.17) ** 2) * (0.55 + 0.65 * noise(w * 9 + k, seed + 92))
            high[close] = level + deep * 0.60 * np.maximum(0, lip)
    # 飛び出しすぎた板は、引っこめる（下に、しっぽのように垂れて見える）
    high = np.where(high > 0, 0.060 * np.tanh(high / 0.060), high)
    # 谷の底の熱。どの谷も光るのではなく、所々で途切れる
    lit = step(-0.10, 0.28, noise(way * 2.6 + 21, seed + 100) + 0.35 * noise(way * 7.5 + 3, seed + 101))
    heat = (1 - step(wide * 0.10, wide * 0.42, gap)) * lit
    crack = (1 - step(0.0, 0.028, gap2)) * step(0.10, 0.45, noise(way * 3.9 + 31, seed + 102)) * wall * 0.8
    heat = np.clip(np.maximum(heat, crack), 0, 1) * (0.72 + 0.40 * noise(way * 14, seed + 103))
    tone = np.clip(0.42 + 2.6 * high + 0.22 * layers(way * 5, seed + 110, 3) + 0.16 * (LOOSE[who, 1] - 0.5) + 0.12 * (LOOSE[who2, 1] - 0.5), 0, 1)
    return high.astype(np.float32), np.clip(heat, 0, 1).astype(np.float32), tone.astype(np.float32), skin


def crag(spots, seed=300, size=1.0):
    """面の、細かい欠けとざらつき。場所（向きではなく）から決めるので、切り立った谷の壁にも、横すじにならずに付く。
    升ごとに傾きだけを変え、境目に溝を作らない（溝を作ると、丸い粒の集まりに見える）"""
    q = spots / size
    q = q + 0.035 * np.stack([noise(q * 7 + 9 * k, seed + 20 + k) for k in range(3)], 1)
    out = 0.0
    for fine, deep in ((6.5, 0.0120), (15.0, 0.0075)):
        gap, who, off = cells(q * fine + fine, seed + int(fine))
        # 段の角は、ほんの少しだけ欠けさせる
        out = out + deep * np.clip(0.35 + gap * 9, 0, 1) * ((LOOSE[who, 0] - 0.5) * 0.7 + np.einsum('ij,ij->i', WAYS[who], off) * 1.5)
    return (out + 0.0062 * (layers(q * 13, seed + 4, 4, True) - 0.45) + 0.0022 * layers(q * 52, seed + 9, 2)) * size


def soften(a, reach):
    """格子の値を、縦横 reach 升の中でならす"""
    for axis in (0, 1):
        pads = [(0, 0)] * a.ndim
        pads[axis] = (reach + 1, reach)
        total = np.cumsum(np.pad(a, pads, 'edge').astype(np.float64), axis)
        n = total.shape[axis]
        a = (np.take(total, range(2 * reach + 1, n), axis) - np.take(total, range(0, n - 2 * reach - 1), axis)) / (2 * reach + 1)
    return a


def ball(name, columns, rows, turn, tall, mat, shape, rough=crag, deep=0.024):
    """
    経度 turn・緯度 tall の範囲（度）の面。shape は、向きから、点・熱・明るさ・岩肌の絵の中の場所を返す。
    rough は、できた面を、もう一度、面の向きへ動かす量、deep は、岩肌の絵の高さ 1 つ分
    """
    a, b = np.radians(np.linspace(*turn, columns)), np.radians(np.linspace(*tall, rows))
    a, b = (one.ravel() for one in np.meshgrid(a, b))
    way = np.stack([np.sin(a) * np.cos(b), -np.cos(a) * np.cos(b), np.sin(b)], 1).astype(np.float32)
    spots, heat, tone, skin = shape(way)
    grid = spots.reshape(rows, columns, 3)
    # 動かす向きは、ならしておく（とがった角で向きが急に変わると、面が裂けたり、丸い玉になったりする）
    up = soften(np.cross(np.gradient(grid, axis=1), np.gradient(grid, axis=0)), max(2, columns // 220)).reshape(-1, 3)
    up /= np.maximum(np.linalg.norm(up, axis=1, keepdims=True), 1e-9)
    # 谷の底で光っている所は、荒らさない
    more = (0.35 * rough(spots) + deep * pick_at(STONE, *skin.T)[:, 0]) * (1 - 0.8 * heat)
    spots = spots + up * more[:, None]
    # 欠けた所は暗く、角は乾いて明るい
    tone = np.clip(0.52 + 0.7 * (tone - 0.52) + 0.09 * more / max(float(np.std(more)), 1e-9), 0, 1)
    made = bpy.data.meshes.new(name)
    k = np.arange((rows - 1) * columns).reshape(rows - 1, columns)[:, :-1].ravel()
    corners = np.stack([k, k + 1, k + columns + 1, k + columns], 1).ravel()
    n = len(k)
    made.vertices.add(len(spots))
    made.vertices.foreach_set('co', spots.astype(np.float32).ravel())
    made.loops.add(4 * n)
    made.loops.foreach_set('vertex_index', corners.astype(np.int32))
    made.polygons.add(n)
    made.polygons.foreach_set('loop_start', np.arange(0, 4 * n, 4, np.int32))
    made.polygons.foreach_set('use_smooth', np.ones(n, bool))
    made.update()
    for key, value in (('heat', heat), ('tone', tone)):
        made.attributes.new(key, 'FLOAT', 'POINT').data.foreach_set('value', value)
    made.attributes.new('skin', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.pad(skin, ((0, 0), (0, 1))).astype(np.float32).ravel())
    made.materials.append(mat)
    obj = bpy.data.objects.new(name, made)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def boulders(mat, fine):
    """まわりに浮いている、砕けた岩。割れた面でできた、角ばった形。大きい岩の近くに、小さい岩が散る"""
    made = []
    # 角度（度）・本体の真ん中からの遠さ・いちばん大きな岩の大きさ・数
    groups = [(-137, 1.115, 0.075, 9), (-112, 1.130, 0.045, 7), (-84, 1.085, 0.060, 10), (-63, 1.150, 0.036, 6), (-41, 1.120, 0.082, 11), (-19, 1.140, 0.048, 7), (-160, 1.150, 0.050, 6)]
    for g, (turn, far, big, count) in enumerate(groups):
        for k in range(count):
            size = big if k == 0 else big * RNG.uniform(0.10, 0.42) * (1 - 0.045 * k)
            a, r = math.radians(turn), far
            if k:
                a, r = a + math.radians(RNG.normal(0, 6.0)), r + RNG.normal(0.01, 0.055)
            r = max(r, 1.065 + size)
            at = np.array([r * math.cos(a), RNG.uniform(-0.5, 0.0), r * math.sin(a)], np.float32)
            stretch = RNG.uniform(0.68, 1.25, 3).astype(np.float32)
            spin = np.linalg.qr(RNG.normal(size=(3, 3)))[0].astype(np.float32)
            faces = RNG.normal(size=(15, 3)).astype(np.float32)
            faces /= np.linalg.norm(faces, axis=1, keepdims=True)
            deep = RNG.uniform(0.62, 1.0, 15).astype(np.float32)
            seed = 400 + 17 * g + 5 * k

            def shape(way, at=at, size=size, stretch=stretch, spin=spin, faces=faces, deep=deep, seed=seed, main=k == 0):
                # いくつもの平らな面で、かたまりを切る
                reach = deep / np.maximum(way @ faces.T, 0.08)
                face = reach.argmin(axis=1)
                spots = way * np.minimum(reach.min(axis=1), 1.25)[:, None]
                # 割れた面 1 つずつに、岩肌を、別の向きで貼る
                skin = draped(spots * size, faces[face], seed + face, 0.24)
                tone = np.clip(0.40 + 0.30 * (np.linalg.norm(spots, axis=1) - 0.85) + 0.26 * layers(spots * 2.2 + seed, seed, 3), 0, 1)
                heat = np.zeros(len(way), np.float32)
                if main:
                    # 大きな岩にだけ、熱の残った割れ目が走る
                    gap = cells(spots * 1.15 + 0.2 * noise(spots * 3 + seed, seed)[:, None] + seed, seed)[0]
                    heat = (1 - step(0.0, 0.045, gap)) * step(0.0, 0.25, noise(spots * 1.4 + seed, seed + 2))
                    spots = spots - way * (0.07 * (1 - step(0.0, 0.10, gap)))[:, None]
                return ((spots * stretch) @ spin.T) * size + at, heat.astype(np.float32), tone.astype(np.float32), skin
            sides = max(26, int((300 if k == 0 else 130) * fine))
            made.append(ball('boulder', sides, sides // 2, (0, 360), (-89.5, 89.5), mat, shape, lambda spots, size=size, seed=seed: crag(spots, seed, size * 3.2), 0.007))
    return made


def lamp(name, way, power, wide):
    """way のほうから照らす、遠くの光。wide は、影のぼけ（度）"""
    from mathutils import Vector
    data = bpy.data.lights.new(name, 'SUN')
    data.energy, data.angle = power, math.radians(wide)
    one = bpy.data.objects.new(name, data)
    one.rotation_euler = Vector(way).to_track_quat('Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(one)
    return one


def heavens():
    """まわりの光：手前からの弱い光（front）と、うしろの炎（back）"""
    world = bpy.data.worlds.new('sky')
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    coord, split, edge = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeSeparateXYZ'), nodes.new('ShaderNodeMapRange')
    front, back, both = nodes.new('ShaderNodeMath'), nodes.new('ShaderNodeMath'), nodes.new('ShaderNodeMath')
    links.new(coord.outputs['Generated'], split.inputs[0])
    links.new(split.outputs['Y'], edge.inputs[0])
    edge.interpolation_type = 'SMOOTHSTEP'
    edge.inputs['From Min'].default_value, edge.inputs['From Max'].default_value = -0.05, 0.60
    back.operation = 'MULTIPLY'
    links.new(edge.outputs[0], back.inputs[0])
    front.operation = 'ADD'
    both.operation = 'ADD'
    links.new(back.outputs[0], both.inputs[0])
    links.new(both.outputs[0], nodes['Background'].inputs[1])
    nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
    return both.inputs[1], back.inputs[1]


def shot(path, frame, width, samples, look):
    scene = bpy.context.scene
    wide, low, top = frame
    if not scene.camera:
        camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
        scene.collection.objects.link(camera)
        camera.data.type, scene.camera = 'ORTHO', camera
    camera = scene.camera
    camera.location, camera.rotation_euler, camera.data.ortho_scale = (0, -6, (low + top) / 2), (math.pi / 2, 0, 0), wide
    r = scene.render
    r.resolution_x, r.resolution_y, r.film_transparent, r.engine = width, round(width * (top - low) / wide), True, 'CYCLES'
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = 'PNG', 'RGBA', '16'
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.max_bounces = samples, True, 4
    scene.view_settings.view_transform, scene.view_settings.look = look
    r.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print('SHOT', path)


if __name__ == '__main__':
    out, *rest = arguments()
    out, fine, only = Path(out), float(rest[0]) if rest else 1.0, rest[1] if len(rest) > 1 else ''
    out.mkdir(parents=True, exist_ok=True)
    start()
    ready()
    mat, heat = rock()

    def whole(way):
        high, *rest = relief(way)
        return way * (1 + high)[:, None], *rest
    body = ball('meteor', int(2300 * fine), int(1400 * fine), (-97, 97), (-90, 27), mat, whole)
    stones = boulders(mat, max(0.4, fine))
    print('BUILT', len(body.data.polygons), sum(len(one.data.polygons) for one in stones))
    ambient, flames = heavens()
    key, fill, below = lamp('key', (-0.62, -0.62, 0.55), 1, 3), lamp('fill', (0.75, -0.55, -0.15), 1, 20), lamp('below', (0.0, -0.42, -1.0), 1, 14)
    plain, film = ('Standard', 'None'), ('AgX', 'AgX - Medium High Contrast')
    # 名前・まわりの光・うしろの炎・主な光・わきの光・下からの光・熱・仕上げの色
    passes = [('colour', 0.16, 0.0, 3.6, 0.7, 0.0, 0.0, film), ('heat', 0.0, 0.0, 0.0, 0.0, 0.0, 2.4, plain), ('below', 0.0, 0.0, 0.0, 0.0, 5.0, 0.0, plain), ('rim', 0.0, 3.2, 0.0, 0.0, 0.0, 0.0, plain)]
    for one, frame, width in ((stones, CLOUD, 1280), ([body], BODY, 1792)):
        if only and only != ('stones' if one is stones else 'body'):
            continue
        for each in [body, *stones]:
            # 浮いている岩を撮るとき、本体は、影を落とすだけで写さない
            each.visible_camera, each.hide_render = each in one, each is not body and one is not stones
        body.is_holdout = False
        for name, around, behind, k, f, b, h, look in passes:
            ambient.default_value, flames.default_value, heat.default_value = around, behind, h
            key.data.energy, fill.data.energy, below.data.energy = k, f, b
            shot(out / f"{'stones' if one is stones else 'body'}-{name}.png", frame, int(width * (1 if fine > 0.6 else 0.5)), 128 if fine > 0.6 else 32, look)
