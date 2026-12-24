"""
Outer Wilds の世界の星を、はじめから自分で作る：森の星・段丘の星・晶洞の星・珊瑚の星。半径は 1。
写真の質感は使わない。大きな面で彫り、色を塊で塗り、角を明るく・くぼみを暗くして、手で彩色した模型のように見せる。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_planets.py -- [名前 …]
できたら: node scripts/pack-models.mjs outer
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, start  # noqa: E402
from craft import QUICK, Skin, bake, ship, soften, unwrap  # noqa: E402
from rocks import ball, coarse, fbm  # noqa: E402

VIEWS = ((0, 12), (120, 20), (240, 8))


def tone(code):
    """#rrggbb を、計算に使う明るさへ"""
    v = np.array([int(code[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(v < 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def step(low, high, v):
    t = np.clip((v - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def coat(colour, code, much):
    """色を、much の濃さで塗り重ねる"""
    much = np.asarray(much)[:, None]
    return colour * (1 - much) + tone(code) * much


def seeds(count, seed, stray=0.35):
    """球の上に、ほぼ均等に散らした向き"""
    rng, k = np.random.default_rng(seed), np.arange(count) + 0.5
    lift, turn = 1 - 2 * k / count, k * 2.39996
    at = np.stack([np.cos(turn) * np.sqrt(1 - lift ** 2), np.sin(turn) * np.sqrt(1 - lift ** 2), lift], 1) + rng.normal(scale=stray / math.sqrt(count) * 2, size=(count, 3))
    return at / np.linalg.norm(at, axis=1)[:, None]


def chunks(way, act):
    return np.concatenate([act(one) for one in np.array_split(way, max(1, len(way) // 60000))])


def chisel(way, count, seed, deep, soft=0.004):
    """平らな面で削り出した球の半径。count は面の数"""
    face, far = seeds(count, seed), 1 - deep * np.random.default_rng(seed + 1).uniform(0, 1, count)
    return chunks(way, lambda one: 1 / np.sum((np.maximum(one @ face.T, 1e-3) / far) ** (1 / soft), axis=1) ** soft)


def plates(way, count, seed):
    """ひび割れた板：いちばん近い板の番号と、板の縁までの距離"""
    at = seeds(count, seed, 0.75)

    def near(one):
        far = np.arccos(np.clip(one @ at.T, -1, 1))
        two = np.argpartition(far, 1, axis=1)[:, :2]
        d = np.take_along_axis(far, two, 1)
        first = np.argmin(d, 1)
        return np.stack([two[np.arange(len(one)), first], np.abs(d[:, 1] - d[:, 0])], 1)

    found = chunks(way, near)
    return found[:, 0].astype(int), found[:, 1], at


def paint(name, rough=0.92, brush=0.16):
    """面に持たせた色を、筆の濃淡・明るい角・暗いくぼみで仕上げる"""
    s = Skin(name, (0.5, 0.5, 0.5), rough)
    own = s.tree.nodes.new('ShaderNodeAttribute')
    own.attribute_name = 'paint'
    s.colour = own.outputs['Color']
    s.paint((1.55, 1.50, 1.42), s.math('MULTIPLY', s.ramp(s.noise((5, 5, 5), 3, 1.2), 0.52, 0.64), brush), 'MULTIPLY')
    s.paint((0.58, 0.60, 0.70), s.math('MULTIPLY', s.ramp(s.noise((8, 8, 8), 3, 0.8), 0.50, 0.60), brush * 1.6), 'MULTIPLY')
    point = s.add('ShaderNodeNewGeometry', out='Pointiness')
    s.paint((1.7, 1.62, 1.5), s.math('MULTIPLY', s.ramp(point, 0.508, 0.545), 0.75), 'MULTIPLY')
    s.paint((0.42, 0.42, 0.52), s.math('MULTIPLY', s.ramp(point, 0.494, 0.462), 0.75), 'MULTIPLY')
    return s.done()


def sculpt(name, fine, form, mat):
    """form は、向き → 半径と色"""
    shape, way = ball(fine)
    radius, colour = form(way)
    shape.vertices.foreach_set('co', (way * radius[:, None]).astype(np.float32).ravel())
    shape.polygons.foreach_set('use_smooth', np.ones(len(shape.polygons), bool))
    shape.materials.append(mat)
    shape.attributes.new('spot', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', way.astype(np.float32).ravel())
    shape.attributes.new('paint', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate([np.clip(colour, 0, 1), np.ones((len(way), 1))], 1).astype(np.float32).ravel())
    shape.update()
    made = bpy.data.objects.new(name, shape)
    bpy.context.scene.collection.objects.link(made)
    return made


def planet(name, form, faces=22000, size=2048, shade=0.75, far=0.16, reach=0.03, brush=0.16):
    mat = paint(name + ' paint', brush=brush)
    high = sculpt(name, 7 if QUICK else 9, form, mat)
    middle = sculpt(name + ' middle', 7 if QUICK else 8, form, mat)
    low = coarse(middle, faces)
    bpy.data.objects.remove(middle)
    soften(low, 180)
    unwrap(low, 0.003)
    bake(low, size, high=high, reach=reach, shade=shade, far=far)
    low.name = name
    ship(name, [low], VIEWS)


def home():
    """森の星：2 段の丘と、大きな湖。丘の縁は、青灰色の岩が削ぎ落とされている"""
    bay, camp = np.array([0.30, -0.90, 0.20]), np.array([0.36, -0.22, 0.90])

    def form(way):
        near = way @ (camp / np.linalg.norm(camp))
        # たき火のまわりは、平らな野原にしておく
        f = fbm(way, 1.55, 3, 2) + 0.10 * fbm(way, 6.5, 3, 5)
        f = f * (1 - step(0.80, 0.93, near)) - 0.10 * step(0.80, 0.93, near)
        low, high = step(0.10, 0.135, f), step(0.44, 0.475, f)
        lake = step(0.80, 0.90, way @ (bay / np.linalg.norm(bay)) + 0.07 * fbm(way, 3.2, 3, 8))
        cold = step(0.80, 0.83, -way[:, 2] + 0.09 * fbm(way, 4.0, 3, 4))
        cut = chisel(way, 420, 3, 0.030)
        radius = cut + (0.055 * low + 0.075 * high) * (1 - lake) - 0.095 * lake + 0.012 * cold + 0.012 * fbm(way, 3, 3, 6)
        wall = np.clip(4 * low * (1 - low) + 4 * high * (1 - high), 0, 1) * (1 - step(0.3, 0.8, lake))
        shore = step(0.10, 0.40, lake) * (1 - step(0.75, 0.95, lake))
        meadow = step(-0.1, 0.35, fbm(way, 2.3, 3, 11))
        c = np.tile(tone('#3f7a57'), (len(way), 1))
        c = coat(c, '#7fa852', 0.75 * meadow)
        c = coat(c, '#5f9a5a', 0.7 * low)
        c = coat(c, '#a9b765', 0.55 * high)
        c = coat(c, '#d9bd8a', shore)
        c = coat(c, '#1f5468', step(0.85, 1.0, lake))
        c = coat(c, '#eef3f6', cold)
        # 踏みかためた土：たき火のまわり
        c = coat(c, '#9c7650', 0.9 * step(0.962, 0.978, near + 0.012 * fbm(way, 7, 3, 9)))
        return radius, coat(c, '#74809c', wall)

    planet('home', form)


def terrace():
    """段丘の星：赤銅色の台地が、棚田のように重なる。段の角は明るく、壁は深い赤"""
    def form(way):
        # むらを細かくすると、段が虫食いのように崩れるので、大きなうねりだけで段を作る
        steps = 8
        f = np.clip((fbm(way, 1.25, 2, 47) + 0.045 * fbm(way, 5.0, 2, 7)) * 0.66 + 0.50, 0.001, 0.999) * steps
        level = np.floor(f)
        t = f - level
        up = step(0.84, 1.0, t)
        high = (level + up) / steps
        radius = 0.86 + 0.27 * high + 0.006 * fbm(way, 9, 3, 3) + (chisel(way, 520, 9, 0.022) - 0.989)
        wall = np.clip(4 * up * (1 - up), 0, 1)
        bands = np.array([tone(code) for code in ('#7d3a2c', '#a84f32', '#c96a3c', '#dd8449', '#c56b45', '#e59a58', '#d67f4c', '#edb06c', '#f4cd92', '#f8dda8')])
        c = bands[np.clip(level.astype(int), 0, 9)]
        # 段の縁へ向かって、少し明るくなる
        c = c * (0.86 + 0.30 * step(0.35, 0.80, t))[:, None]
        return radius, coat(c, '#6a2a2c', 0.92 * wall)

    planet('terrace', form, faces=30000)


MOUTHS = [((0.62, -0.74, 0.28), 0.86), ((-0.80, -0.42, -0.10), 0.62), ((-0.20, 0.90, 0.35), 0.80)]


def geode():
    """晶洞の星：青黒い岩の板が、割れて口を開ける。中は、琥珀色の結晶の床"""
    def form(way):
        own, edge, at = plates(way, 92, 61)
        rng = np.random.default_rng(5)
        lift = rng.uniform(-0.5, 0.5, 92)
        gone = np.zeros(92)
        for aim, wide in MOUTHS:
            aim = np.array(aim) / np.linalg.norm(aim)
            gone = np.maximum(gone, (at @ aim > math.cos(wide * 0.62)).astype(float))
        out = gone[own]
        groove = step(0.050, 0.012, edge)
        floor_ = 0.60 + 0.05 * fbm(way, 4, 3, 2)
        shell = 1 + 0.045 * lift[own] - 0.050 * groove + (chisel(way, 640, 19, 0.030) - 0.985) + 0.010 * fbm(way, 6, 4, 8)
        radius = shell * (1 - out) + floor_ * out
        hues = np.array([tone(code) for code in ('#4a5a86', '#5a6b98', '#66779f', '#3f4d78', '#7486ac')])
        c = hues[rng.integers(0, 5, 92)[own]]
        c = coat(c, '#b9c9de', 0.75 * step(0.55, 0.72, way[:, 2] + 0.2 * fbm(way, 3, 3, 3)))
        c = coat(c, '#262c4c', 0.8 * groove)
        c = coat(c, '#ffb45c', out * step(0.72, 0.60, radius))
        # 割れ口の断面は、外の青から、中の琥珀色へ
        return radius, c

    planet('geode', form, faces=30000, reach=0.05, far=0.22)


def reef():
    """珊瑚の星：干上がった海の底。まるい水たまりの段と、薔薇色の珊瑚の畝"""
    def form(way):
        rng = np.random.default_rng(12)
        pools, wide = seeds(22, 8, 0.9), rng.uniform(0.16, 0.42, 22)
        gap = chunks(way, lambda one: np.min(np.arccos(np.clip(one @ pools.T, -1, 1)) / wide, axis=1))
        gap = gap + 0.05 * fbm(way, 4, 2, 5)
        bowl, rim = step(1.0, 0.82, gap), np.exp(-((gap - 1.08) / 0.13) ** 2)
        # 珊瑚の畝：迷路のように曲がりくねる
        maze = np.abs(fbm(way, 4.2, 2, 21))
        ridge = step(0.16, 0.03, maze) * (1 - bowl) * (1 - rim)
        radius = 1 + 0.045 * rim - 0.105 * bowl + 0.050 * ridge + 0.02 * fbm(way, 2.2, 3, 4) + (chisel(way, 460, 31, 0.018) - 0.991)
        c = np.tile(tone('#f0c7a6'), (len(way), 1))
        c = coat(c, '#e9a08c', 0.8 * step(-0.1, 0.4, fbm(way, 2.6, 3, 9)))
        c = coat(c, '#d65f6c', 0.92 * ridge)
        c = coat(c, '#fff0d8', 0.85 * rim)
        c = coat(c, '#2fb7ac', bowl)
        return radius, c

    planet('reef', form, faces=26000)


if __name__ == '__main__':
    makers = {one.__name__: one for one in (home, terrace, geode, reef)}
    for name in arguments() or makers:
        start()
        makers[name]()
