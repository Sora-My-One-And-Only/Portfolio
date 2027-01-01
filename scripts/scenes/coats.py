"""
塗った物の質感：地金・下塗り・塗りを、下から順に重ねて、1 画素ずつ塗る。くり返しの絵（色・高さ・荒さの 1 組）は、GPT に描かせたもの。
角では塗りが、ひとかけらずつ厚みを持って欠け、下塗り、地金の順に出る。すき間には汚れがたまり、上を向いた面には、うっすらほこりが積もる。

使い方: suite = Suite(0.006) で大きさを決め、suite.white()・suite.black()・suite.steel() などを部品に着せ、coated(...) で 1 つのモデルにまとめる。
"""
import random
from pathlib import Path

import bpy
import numpy as np

from craft import OWN, QUICK, gather, ship, soften, unwrap  # noqa: F401
from paintwork import maps, noise, pick_at, picture, rise, tile
from rocks import GRID

ART = Path(__file__).parents[2] / '.aistudio/work/motion/themes/second/paint/gpt'
MOST = 64  # 1 つのモデルに着せられる質感の数
RECIPES, _held = {}, {}
F = np.float32


def coat(name, way, **more):
    """質感の名前だけを持つ、仮の質感。塗るのは、部品を 1 つにまとめて、絵の場所が決まってから"""
    RECIPES[name] = (way, more)
    return bpy.data.materials.get(name) or bpy.data.materials.new(name)


def smooth(low, high, x):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def lin(c):
    c = np.asarray(c, F)
    return np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92).astype(F)


def eye(c):
    c = np.clip(c, 0, 1)
    return np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, c * 12.92).astype(F)


def art(kind):
    """くり返しの絵の 1 組：光の計算に使う色と、（高さ 荒さ）"""
    if kind not in _held:
        base, high, rough = (tile(ART / kind / f's-{what}.png', what == 'base') for what in ('base', 'height', 'rough'))
        _held[kind] = lin(base), np.stack([high[..., 0], rough[..., 0]], -1)
    return _held[kind]


def smear(a, much):
    """絵をぼかす（箱を 3 回重ねる）"""
    r = max(1, round(much))
    for axis in (0, 1):
        for _ in range(3):
            total = np.cumsum(np.concatenate([np.repeat(a.take([0], axis), r + 1, axis), a, np.repeat(a.take([-1], axis), r, axis)], axis), axis, np.float64)
            a = ((total.take(range(2 * r + 1, total.shape[axis]), axis) - total.take(range(0, total.shape[axis] - 2 * r - 1), axis)) / (2 * r + 1)).astype(F)
    return a


def soft(a):
    """境目の段を、1 画素だけならす"""
    for axis in (0, 1):
        a = a * 0.5 + (np.roll(a, 1, axis) + np.roll(a, -1, axis)) * 0.25
    return a


# 塗りの下の地金。欠けた所は空気に触れて、くすむ（明るいままだと、白い塗りとも黒い塗りとも、けんかする）
BARE = (0.30, 0.31, 0.33)


class Spot:
    """絵の画素のうち、ある質感を着る所（here）。場所は、部品ごとにずらすので、同じ形を並べても、同じ傷にならない"""

    def __init__(self, m, here):
        self.here, self.size = here, here.shape[0]
        tone = m['tag'][here][:, 1:2]
        self.at = m['at'][here] + tone * np.array([37.0, 19.0, 53.0], F)
        self.true, self.up, self.tone = m['at'][here], m['up'][here], tone[:, 0]
        self.shade, self.near, self.proud = m['shade'][here], m['near'][here], m['proud'][here]
        # 薄い部品は、どこも角と同じくらい抜けやすい。部品ごとのふつうの値を引いて、ほんとうの角だけを残す
        part = np.unique(self.tone, return_inverse=True)[1].ravel()
        order, many = np.lexsort((self.proud, part)), np.bincount(part)
        usual = self.proud[order][np.cumsum(many) - many + many // 2][part]
        self.proud = np.clip((self.proud - usual) / np.maximum(1 - usual, 0.05), 0, 1)
        k = np.abs(self.up) ** 6
        self.pull = k / np.maximum(k.sum(1, keepdims=True), 1e-9)

    def noise(self, scale, octaves=4, seed=0.0):
        return noise(self.at, scale, octaves, seed)

    def blur(self, a, much):
        """この質感の中だけで、ぼかす（much は画素の数）"""
        full = np.zeros(self.here.shape, F)
        full[self.here] = a
        way = smear if much else lambda a, _: soft(a)
        return (way(full, much) / np.maximum(way(self.here.astype(F), much), 1e-3))[self.here]

    def paste(self, kind, wide):
        """くり返しの絵を、3 つの向きから投げかける。wide は、絵 1 枚の幅（m）"""
        p, (base, data) = self.at / wide, art(kind)
        both = [sum(pick_at(one, p[:, u], p[:, v]) * self.pull[:, axis:axis + 1] for axis, (u, v) in enumerate(((1, 2), (0, 2), (0, 1)))) for one in (base, data)]
        return both[0], both[1][:, 0], both[1][:, 1]

    def flakes(self, size, seed=0):
        """いびつな、かけらの区切り。同じかけらの画素に、同じ番号を付ける"""
        bend = np.stack([noise(self.at, 1.1 / size, 3, seed + k) for k in (1, 2, 3)], -1)
        p = self.at / size + bend * 0.42 + seed * 7.3 + 4096
        low = np.floor(p).astype(np.int64)
        best, name = np.full(len(p), 9.0, F), np.zeros(len(p), np.int64)
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                for k in (-1, 0, 1):
                    c = low + np.array([i, j, k])
                    a, b, d = (c & 63).T
                    mid = np.stack([GRID[a, b, d], GRID[b, d, a], GRID[d, a, b]], -1) * 0.5 + 0.5
                    far = ((c + mid - p) ** 2).sum(1).astype(F)
                    near = far < best
                    best[near], name[near] = far[near], (c[near] * np.array([1, 8192, 67108864])).sum(1)
        return np.unique(name, return_inverse=True)[1].ravel()

    def lost(self, bad, size, line, seed=0):
        """bad（0〜1 の、欠けやすさ）から、取れてしまったかけらを決める。1 の所は、塗りがない"""
        cell = self.flakes(size, seed)
        many = np.bincount(cell)
        mean = np.bincount(cell, bad) / many
        luck = np.random.default_rng(40 + seed).uniform(-0.5, 0.5, len(many))
        return ((mean + luck * 0.34) > line)[cell].astype(F)


class Paint:
    """塗り重ねていく途中の、色・荒さ・金属・高さ（m）"""

    def __init__(self, p):
        n = len(p.at)
        self.p, self.colour, self.rough, self.metal, self.high, self.lit = p, np.zeros((n, 3), F), np.full(n, 0.5, F), np.zeros(n, F), np.zeros(n, F), None

    def over(self, k, colour=None, rough=None, metal=None):
        """k（0〜1）の所を、別の色・荒さ・金属にする"""
        if colour is not None:
            self.colour += (np.asarray(colour, F) - self.colour) * k[:, None]
        for name, value in (('rough', rough), ('metal', metal)):
            if value is not None:
                setattr(self, name, getattr(self, name) * (1 - k) + np.asarray(value, F) * k)
        return self

    def grime(self, amount, grain, colour=(0.050, 0.043, 0.032)):
        """すき間にたまった汚れ。近くがふさがれている所ほど濃く、ところどころ、ふき取られている"""
        p = self.p
        k = smooth(0.93, 0.34, p.near) * np.clip(0.62 + 0.55 * p.noise(grain, 4, 11), 0.12, 1.0) * amount
        return self.over(np.clip(k, 0, 1), colour, 0.86, 0.0)

    def dust(self, amount, colour=(0.30, 0.275, 0.225), grain=4.0):
        """上を向いた面に、うっすら積もったほこり"""
        p = self.p
        k = smooth(0.30, 0.95, p.up[:, 2]) * np.clip(0.55 + 0.6 * p.noise(grain, 5, 12), 0, 1) * amount
        return self.over(np.clip(k, 0, 1), colour, 0.88, 0.0)


def metal(p, wide=0.2, tint=(0.50, 0.52, 0.55), rough=1.0, dirt=0.6, grain=60.0, dust=0.0, polish=0.5):
    """塗らない金属。よく当たる角は磨かれ、すき間は黒ずむ"""
    s = Paint(p)
    base, high, dull = p.paste('s3-alu', wide)
    s.colour, s.rough, s.metal, s.high = base / 0.47 * np.array(tint, F), np.clip(dull * rough, 0.12, 1), np.ones_like(dull), high * 0.00018
    bright = smooth(0.25, 0.80, p.proud) * polish
    s.over(bright, np.minimum(1, np.array(tint, F) * 1.5), 0.24)
    s.grime(dirt, grain, (0.036, 0.031, 0.025))
    return s.dust(dust) if dust else s


def chipped(p, s, size, much, thick, primer, spare=None):
    """塗りの欠けた所を決め、下塗りと地金を見せる。返すのは、塗りの残っている所（1〜0）と、欠けたふち。
    spare は、場所（m）を受け取り、欠けさせない所で 1 を返す式（細い切れ込みのまわりなど。ふちまで欠けると、形が読めなくなる）"""
    knock = smooth(-0.15, 0.60, p.noise(0.11 / size, 2, 5))
    # 細い桟のように、まわりがどこも角の所は、ひかえめにする（まるごと、はげてしまう）
    slim = smooth(0.46, 0.78, p.blur(p.proud, 4 if QUICK else 8))
    calm = 1 - spare(p.true) if spare else 1
    bad = p.proud * (0.30 + 0.90 * knock) * (1 - 0.72 * slim) * calm
    edge = 0.72 - 0.42 * much
    gone = np.maximum(p.lost(bad, size, edge, 1), p.lost(bad, size * 0.45, edge + 0.06, 2))
    # 広い面にも、まれに、物が当たって欠けた小さな跡がある
    gone = np.maximum(gone, p.lost(smooth(0.1, 0.5, knock) * (1 - slim) * 0.02 * calm, size * 0.5, 0.1898, 3))
    # 地金は、欠けた所の真ん中に出る。ふちには、下塗りが 1 本の線のように細く残る
    deep = smooth(0.62, 0.90, p.blur(gone, 0)) * gone
    gone = np.clip(p.blur(gone, 0) * 1.6 - 0.3, 0, 1)
    s.over(1 - deep, primer, 0.70, 0.0)
    s.high += (1 - deep) * thick * 0.5
    return 1 - gone, np.clip(p.blur(gone, 1) * 2.2, 0, 1) * (1 - gone)


def enamel(p, dye=None, wide=0.5, size=0.006, much=0.5, thick=0.0004, dirt=0.6, grain=40.0, dust=0.0, aged=0.35, deep=0.0003, light=0.84, shine=1.0, primer=(0.17, 0.172, 0.175), kind='s3-lab-white', rub=0.0, spare=None):
    """焼き付け塗装（はじめは白。dye を渡すと、その色）。size は欠けらの大きさ、thick は塗りの厚み（どちらも m）、aged は黄ばみ、rub は、角のこすれ"""
    s = metal(p, wide * 0.6, BARE, rough=1.3, dirt=0, polish=0.25)
    # much が 0 のものは、欠けない（薄い印など）
    there, rim = chipped(p, s, size, much, thick, primer, spare) if much else (np.ones_like(s.rough), np.zeros_like(s.rough))
    base, high, dull = p.paste(kind, wide)
    if dye:
        # 絵からは、明るさのむらだけを取る
        level = base @ np.array([0.30, 0.59, 0.11], F)
        seen = np.array(dye, F) * (level / level.mean())[:, None]
    else:
        seen = base * light
    if aged:
        old = smooth(-0.20, 0.55, p.noise(1.3 / wide, 4, 7)) * aged
        seen = seen * (1 - old[:, None] * (1 - np.array([0.93, 0.85, 0.68], F)))
    s.over(there, seen, np.clip(dull * shine, 0.1, 1), 0.0)
    s.high += there * (thick + high * deep)
    # 欠けたふち：塗りが浮いて、白っぽく乾いて見える
    s.over(rim * 0.55, np.array(dye, F) * 0.85 + 0.09 if dye else (0.82, 0.81, 0.78), 0.68)
    s.high += rim * thick * 0.25
    if rub:
        k = smooth(0.18, 0.75, p.proud) * np.clip(0.5 + 0.8 * p.noise(18 / wide, 4, 8), 0, 1) * rub * there
        s.over(k, np.array(primer, F) * 1.5, 0.42)
    s.grime(dirt, grain)
    return s.dust(dust) if dust else s


def wrinkled(p, wide=0.16, size=0.005, much=0.35, thick=0.0003, dirt=0.5, grain=40.0, dust=0.0, light=1.0):
    """黒いちぢみ塗装。しわの谷に、ほこりが残る"""
    s = metal(p, wide, BARE, rough=1.3, dirt=0, polish=0.25)
    there, rim = chipped(p, s, size, much, thick, (0.11, 0.10, 0.092))
    base, high, dull = p.paste('s3-powder-black', wide)
    s.over(there, base * light, dull, 0.0)
    s.high += there * (thick + high * 0.00022)
    s.over(rim * 0.35, (0.085, 0.085, 0.088), 0.72)
    s.over(smooth(0.46, 0.12, high) * there * (0.25 + 0.5 * dirt), (0.075, 0.066, 0.052), 0.9)
    s.grime(dirt, grain, (0.070, 0.061, 0.047))
    return s.dust(dust) if dust else s


def rubber(p, tint=(0.020, 0.021, 0.023), rough=0.74, dirt=0.5, grain=50.0):
    """ゴム。角は手の脂でつやが出て、すき間は粉をふく"""
    s = Paint(p)
    k = p.noise(grain, 4, 3)
    s.colour[:], s.rough, s.high = tint, np.clip(rough + 0.10 * k, 0, 1), p.noise(grain * 30, 2, 4) * 0.00004
    s.over(smooth(0.25, 0.8, p.proud) * 0.7, np.array(tint, F) * 1.5, 0.46)
    return s.grime(dirt, grain, (0.085, 0.078, 0.066))


def glow(p, colour=(1, 1, 1)):
    """光る所。地の色を暗くしておく（明るいままだと、光を足したときに白っぽく抜けて、色が残らない）"""
    s = Paint(p)
    s.colour[:], s.rough[:], s.lit = np.array(colour, F) * 0.25, 0.4, np.broadcast_to(np.array(colour, F), s.colour.shape)
    return s


class Suite:
    """同じくらいの大きさの物に着せる、塗装の一そろい。size は、欠けらの大きさ（m）。絵の幅・塗りの厚み・汚れの細かさは、これに合わせて決まる"""

    def __init__(self, size, wear=0.5, dust=0.0):
        self.size, self.wear, self.near = size, wear, size * 0.82
        # 塗りの厚みは、大きな物でも変わらない
        self.fine = dict(size=size, wide=size * 62, thick=min(size * 0.055, 0.00045), deep=min(size * 0.04, 0.00032), grain=0.385 / size, dust=dust)

    def white(self, name='shell', **more):
        return coat(name, enamel, **{**self.fine, 'much': self.wear, 'dirt': 0.8, 'aged': 0.22, 'rub': 0.15, **more})

    def dyed(self, name, dye, **more):
        return coat(name, enamel, **{**self.fine, 'dye': dye, 'much': self.wear * 0.75, 'dirt': 0.5, 'aged': 0, **more})

    def print_(self, name, dye, **more):
        """刷った印。薄いので、欠けない"""
        return self.dyed(name, dye, much=0, dirt=0, shine=1.2, **more)

    def black(self, name='frame', **more):
        fine = {**self.fine, 'wide': self.size * 24, 'size': self.size * 0.76, 'thick': self.fine['thick'] * 0.75}
        del fine['deep']
        return coat(name, wrinkled, **{**fine, 'much': self.wear * 0.9, **more})

    def steel(self, name='steel', **more):
        return coat(name, metal, **{'wide': self.size * 26, 'grain': 0.5 / self.size, 'dust': self.fine['dust'], **more})


def sign(obj):
    """面ごとに、着る質感の番号と、部品ごとの乱数を、点の色として持たせる"""
    mesh = obj.data
    slot = np.empty(len(mesh.polygons), np.int32)
    mesh.polygons.foreach_get('material_index', slot)
    many = np.empty(len(mesh.polygons), np.int32)
    mesh.polygons.foreach_get('loop_total', many)
    corner = np.empty(len(mesh.loops), np.int32)
    mesh.loops.foreach_get('vertex_index', corner)
    tone = np.empty(len(mesh.vertices), F)
    mesh.attributes['tone'].data.foreach_get('value', tone)
    names = [one.material.name for one in obj.material_slots]
    tag = np.stack([np.repeat(slot, many) / MOST, tone[corner], np.zeros(len(corner)), np.ones(len(corner))], -1).astype(F)
    mesh.attributes.new('tag', 'FLOAT_COLOR', 'CORNER').data.foreach_set('color', tag.ravel())
    return names


def paint(obj, size, near, shade=0.6, far=0.25):
    """obj の絵の画素を、質感ごとに塗って、1 枚の質感にする。near は、汚れのたまるすき間と、欠ける角の幅（m）"""
    names = sign(obj)
    m = maps(obj, size=size, far=far, tag='tag', near=near)
    which = np.round(m['tag'][..., 0] * MOST).astype(np.int32)
    n = m['size']
    colour, rough, shiny, high, lit = np.zeros((n, n, 3), F), np.full((n, n), 0.6, F), np.zeros((n, n), F), np.zeros((n, n), F), np.zeros((n, n, 3), F)
    for i, name in enumerate(names):
        here = m['seen'] & (which == i)
        if not here.any():
            continue
        way, more = RECIPES[name]
        s = way(Spot(m, here), **more)
        colour[here], rough[here], shiny[here], high[here] = s.colour, s.rough, s.metal, s.high
        if s.lit is not None:
            lit[here] = s.lit
    colour *= 1 - shade * (1 - m['shade'][..., None])
    finish(obj, eye(colour), rise(m, high), rough, shiny, eye(lit) if lit.any() else None)
    obj.data.attributes.remove(obj.data.attributes['tag'])


def finish(obj, colour, way, rough, shiny, lit):
    """塗った絵を、書き出せる 1 つの質感にまとめる"""
    made = bpy.data.materials.new(obj.name)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    b = nodes['Principled BSDF']

    def seen(what, pixels, colours=False):
        node = nodes.new('ShaderNodeTexImage')
        node.image = picture(f'{obj.name}-{what}', pixels, colours)
        return node.outputs[0]
    links.new(seen('colour', colour, True), b.inputs['Base Color'])
    split, turn = nodes.new('ShaderNodeSeparateColor'), nodes.new('ShaderNodeNormalMap')
    links.new(seen('surface', np.stack([np.ones_like(rough), rough, shiny], -1)), split.inputs[0])
    links.new(split.outputs[1], b.inputs['Roughness'])
    links.new(split.outputs[2], b.inputs['Metallic'])
    links.new(seen('way', way * 0.5 + 0.5), turn.inputs['Color'])
    links.new(turn.outputs[0], b.inputs['Normal'])
    if lit is not None:
        links.new(seen('glow', lit, True), b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = 1
    obj.data.materials.clear()
    obj.data.materials.append(made)


def coated(name, make, size=1024, near=0.01, views=((35, 20), (215, 28)), angle=38, shade=0.6, far=0.25, seed=1):
    """make() で置いた部品を 1 つにまとめ、塗って、書き出す（craft.craft の、塗り重ねる版）。seed を変えると、傷の場所が変わる"""
    random.seed(seed)
    before = set(bpy.data.objects)
    make()
    fresh = [one for one in bpy.data.objects if one not in before]
    whole = gather(name, [one for one in fresh if one.type == 'MESH' and not one.hide_render])
    for one in [one for one in bpy.data.objects if one not in before and one.type == 'EMPTY']:
        bpy.data.objects.remove(one)
    for one in whole.values():
        soften(one, angle)
    unwrap(whole[''])
    paint(whole[''], size, near, shade, far)
    ship(name, list(whole.values()), views)
