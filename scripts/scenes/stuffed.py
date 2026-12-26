"""
布を縫って、綿を詰めた物（布の人形・布の本）を作る道具。形は、芯の線に沿って太さの変わる袋で、編み目や布目は、絵ではなく、ほんとうの凹凸にする。
縫い目の引きつれ・当て布・かがり縫いの糸・ボタンも、ここにある。
布の絵（色と高さの 1 組）は、GPT に描かせたくり返しの絵を使う。色は、明るさのむらだけを取り、好きな色に染める。
"""
import math
from pathlib import Path

import bpy
import numpy as np

from kit import tube_shape
from paintwork import QUICK, hue, pick_at, tile

ART = Path(__file__).parents[2] / '.aistudio/work/motion/themes/second/paint/gpt'
TAU = math.tau
# 点の間隔（m）
FINE = 0.0046 if QUICK else 0.0021
_held = {}


def lin(code):
    """見たままの色（#rrggbb）を、光の計算に使う値へ"""
    c = hue(code) if isinstance(code, str) else np.asarray(code, np.float32)
    return np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92).astype(np.float32)


def art(name):
    if name not in _held:
        base, data = tile(ART / name / 't-base.png'), tile(ART / name / 't-data.png', False)
        light = lin(base) @ np.array([0.30, 0.59, 0.11], np.float32)
        _held[name] = np.stack([light / light.mean(), data[..., 0], data[..., 0]], -1)
    return _held[name]


def material(name, rough, sheen=0.0, coat=0.0, shine=0.3):
    """点の色（tint）を、そのまま塗る質感"""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b, tint = m.node_tree.nodes['Principled BSDF'], m.node_tree.nodes.new('ShaderNodeAttribute')
    tint.attribute_name = 'tint'
    m.node_tree.links.new(tint.outputs['Color'], b.inputs['Base Color'])
    for key, value in (('Roughness', rough), ('Sheen Weight', sheen), ('Sheen Roughness', 0.45), ('Coat Weight', coat), ('Coat Roughness', 0.12), ('Specular IOR Level', shine)):
        b.inputs[key].default_value = value
    return m


cloth = lambda: material('cloth', 0.92, sheen=0.22, shine=0.15)
gloss = lambda: material('gloss', 0.34, coat=0.55, shine=0.5)


def sheet(name, at, tint, mat, closed=False):
    """縦横に並んだ点（m × n × 3）を、1 枚の面にする"""
    m, n = at.shape[:2]
    data = bpy.data.meshes.new(name)
    data.vertices.add(m * n)
    data.vertices.foreach_set('co', at.astype(np.float32).ravel())
    k = np.arange(m * n).reshape(m, n)
    if closed:
        k = np.concatenate([k, k[:, :1]], 1)
    quads = np.stack([k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]], -1).reshape(-1, 4)
    data.loops.add(quads.size)
    data.loops.foreach_set('vertex_index', quads.ravel().astype(np.int32))
    data.polygons.add(len(quads))
    data.polygons.foreach_set('loop_start', np.arange(0, quads.size, 4, dtype=np.int32))
    data.update(calc_edges=True)
    data.polygons.foreach_set('use_smooth', np.ones(len(quads), bool))
    paint = data.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT')
    full = np.ones((m * n, 4), np.float32)
    full[:, :3] = np.broadcast_to(tint, (m, n, 3)).reshape(-1, 3)
    paint.data.foreach_set('color', full.ravel())
    data.materials.append(mat)
    made = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(made)
    return made


def curve(points, n=260):
    """点の列を、なめらかにつなぐ"""
    p = np.asarray(points, float)
    if len(p) == 2:
        p = np.stack([p[0], (p[0] + p[1]) / 2, p[1]])
    q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    t = np.linspace(0, len(p) - 1, n)
    k = np.minimum(t.astype(int), len(p) - 2)
    s = (t - k)[:, None]
    a, b, c, d = q[k], q[k + 1], q[k + 2], q[k + 3]
    out = 0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s ** 2 + (3 * b - a - 3 * c + d) * s ** 3)
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))])
    even = np.linspace(0, far[-1], n)
    return np.stack([np.interp(even, far, out[:, i]) for i in range(3)], 1), far[-1]


unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


class Bag:
    """
    綿を詰めた袋。場所は（u, v）で表す：u は、正面の真ん中が 0.5 で、ひと回りして 0〜1（増えるほど、見ている人の右）、v は、芯の線の始まりが 0、終わりが 1。
    wide と deep は、半分の幅と厚み（m）。数か、（v, 値）の表。caps は、両端の丸みの長さ（m）。
    seams は、縫い目のある u。縫い目では、布が引かれて、ひだが寄る
    """
    def __init__(self, line, wide, deep, caps=(0.03, 0.03), square=2.0, seams=(), pinch=0.009, front=(0, -1, 0)):
        self.core, self.long = curve(line)
        way = unit(np.gradient(self.core, axis=0))
        ahead = np.empty_like(way)
        now = np.array(front, float)
        for k, w in enumerate(way):
            now = now - w * (now @ w)
            now /= np.linalg.norm(now)
            ahead[k] = now
        self.way, self.ahead, self.side = way, ahead, np.cross(way, ahead)
        v = np.linspace(0, 1, len(way))
        table = lambda one: np.interp(v, *zip(*one)) if hasattr(one, '__len__') else np.full(len(v), float(one))
        cap = np.minimum(self._cap(v * self.long, caps[0]), self._cap((1 - v) * self.long, caps[1]))
        self.wide, self.deep = table(wide) * cap, table(deep) * cap
        self.square, self.seams, self.pinch = square, seams, pinch
        a, b = self.wide.max(), self.deep.max()
        self.around = math.pi * (3 * (a + b) - math.sqrt((3 * a + b) * (a + 3 * b)))

    @staticmethod
    def _cap(far, long_):
        x = np.clip(far / max(long_, 1e-6), 0, 1)
        return np.sqrt(1 - (1 - x) ** 2)

    def _along(self, held, v):
        at = np.clip(v, 0, 1) * (len(self.core) - 1)
        k = np.minimum(at.astype(int), len(self.core) - 2)
        t = at - k
        return held[k] * (1 - t[..., None]) + held[k + 1] * t[..., None] if held.ndim > 1 else held[k] * (1 - t) + held[k + 1] * t

    def place(self, u, v):
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float))
        a, q = (u - 0.5) * TAU, 2 / self.square
        x, y = np.sin(a), np.cos(a)
        x, y = np.sign(x) * np.abs(x) ** q, np.sign(y) * np.abs(y) ** q
        return self._along(self.core, v) + self._along(self.side, v) * (x * self._along(self.wide, v))[..., None] + self._along(self.ahead, v) * (y * self._along(self.deep, v))[..., None]

    def up(self, u, v, step=0.004):
        """面の向き"""
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float))
        low, high = np.clip(v - step, 0, 1), np.clip(v + step, 0, 1)
        return unit(np.cross(self.place(u + step, v) - self.place(u - step, v), self.place(u, high) - self.place(u, low)))

    def on(self, u, v, lift=0.0):
        """表面から lift だけ浮かせた所"""
        return self.place(u, v) + self.up(u, v) * np.asarray(lift, float)[..., None] if np.ndim(lift) else self.place(u, v) + self.up(u, v) * lift

    def spot(self, x, z):
        """芯の真ん中から、横へ x、線に沿って z（m）の所の（u, v）。正面の側だけ"""
        x, v = np.asarray(x, float), np.asarray(z, float) / self.long + 0.5
        k = np.clip(np.abs(x) / np.maximum(self._along(self.wide, np.asarray(v)), 1e-6), 0, 1)
        return 0.5 + np.sign(x) * np.arcsin(k ** (self.square / 2)) / TAU, v

    def skin(self, name, kind, tint, metre=0.36, relief=0.007, span=(0.0, 1.0), deep=1.0, lift=0.0, length=(0.0, 1.0), pucker=0.034):
        """袋の布。metre は、くり返しの絵 1 枚の幅（m）、relief は凹凸の高さ、deep は布目の濃さ。tint は色か、（周りの m, 芯に沿った m, u, v）から色を返す関数"""
        nu = int((span[1] - span[0]) * self.around / FINE) + 3
        nv = int((length[1] - length[0]) * self.long / FINE) + 3
        s = np.linspace(0, 1, nv)
        # 両端は、丸みがなめらかになるよう、細かく刻む
        v = length[0] + (length[1] - length[0]) * (s if length != (0.0, 1.0) else 0.45 * s + 0.55 * (0.5 - 0.5 * np.cos(math.pi * s)))
        u, v = np.meshgrid(np.linspace(*span, nu), v)
        at = self.place(u, v)
        out = unit(np.cross(np.gradient(at, axis=1), np.gradient(at, axis=0)))
        # 両端の 1 点に集まる所では、向きが決まらないので、芯の向きにする
        for row, end in ((0, -1), (-1, 1)):
            if length[0 if row == 0 else 1] in (0.0, 1.0):
                out[row] = self.way[row] * end
        around, along = (u - 0.5) * self.around, v * self.long
        weave = pick_at(art(kind), (around / metre).ravel(), (along / metre).ravel()).reshape(*u.shape, 3)
        high = weave[..., 1] * relief + lift
        for seam in self.seams:
            near = np.abs((u - seam + 0.5) % 1 - 0.5) * self.around
            fold = np.exp(-(near / 0.013) ** 2) + 0.55 * np.exp(-(near / 0.034) ** 2) * (0.5 + 0.5 * np.cos(along / pucker * TAU))
            high = high - fold * self.pinch
        colour = tint(around, along, u, v) if callable(tint) else np.broadcast_to(lin(tint), (*u.shape, 3))
        return sheet(name, at + out * high[..., None], colour * np.clip(weave[..., :1], 0, 2) ** deep, cloth())

    def patch(self, name, middle, half, kind, tint, metre=0.30, relief=0.0035, lift=0.007, shape=2.6, turn=0.0, deep=1.0):
        """面に縫い付けた当て布。middle は（u, v）、half は、横と縦の半分の長さ（m）、shape は角ばり具合、turn は傾き（度）"""
        n, m = max(24, int(TAU * max(half) / FINE)), max(6, int(max(half) / FINE))
        r, a = np.meshgrid(np.concatenate([np.linspace(0.0, 0.97, m), [0.99, 1.0]]), np.linspace(0, TAU, n), indexing='ij')
        c, s = np.cos(a), np.sin(a)
        size = (np.abs(c) ** shape + np.abs(s) ** shape) ** (-1 / shape)
        x, z = r * size * c * half[0], r * size * s * half[1]
        t = math.radians(turn)
        x, z = x * math.cos(t) - z * math.sin(t), x * math.sin(t) + z * math.cos(t)
        v = middle[1] + z / self.long
        u = middle[0] + x / np.maximum(self.around * self._along(self.wide, v) / self.wide.max(), 1e-3)
        weave = pick_at(art(kind), (x / metre).ravel(), (z / metre).ravel()).reshape(*x.shape, 3)
        # 縁は、布の厚みの分だけ、丸く落ちる
        edge = np.sqrt(np.clip(1 - ((r - 0.94) / 0.06).clip(0, 1) ** 2, 0, 1))
        high = (lift + weave[..., 1] * relief) * edge - 0.002 * (1 - edge)
        self.border = lambda k, inset=0.0: (np.interp(k, a[0], (u[-3] * (1 - inset) + middle[0] * inset)), np.interp(k, a[0], (v[-3] * (1 - inset) + middle[1] * inset)))
        return sheet(name, self.place(u, v) + self.up(u, v) * high[..., None], lin(tint) * np.clip(weave[..., :1], 0, 2) ** deep, cloth())

    # ---- 糸 ----

    def sewn(self, u, v, thick=0.0045, tint='#fff4dc', lift=0.004):
        """（u, v）の列をたどる、1 本の糸"""
        return thread(self.on(np.asarray(u, float), np.asarray(v, float), lift), thick, tint)

    def whip(self, u, v, gap=0.030, reach=0.017, thick=0.0045, tint='#fff4dc', slant=0.35, lift=0.005):
        """線（u, v の列）をまたいで、ひと針ずつかがる"""
        at = self.on(np.asarray(u, float), np.asarray(v, float), lift)
        far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(at, axis=0), axis=1))])
        up, made = self.up(np.asarray(u, float), np.asarray(v, float)), []
        for d in np.arange(gap * 0.5, far[-1], gap):
            mid = np.array([np.interp(d, far, at[:, i]) for i in range(3)])
            way = unit(np.array([np.interp(d + 0.004, far, at[:, i]) - np.interp(d - 0.004, far, at[:, i]) for i in range(3)]))
            high = unit(np.array([np.interp(d, far, up[:, i]) for i in range(3)]))
            cross = unit(np.cross(high, way)) + way * slant
            made.append(thread([mid + cross * reach * k + high * (0.0045 * (1 - k * k) - 0.004 * abs(k) ** 3) for k in (-1, -0.6, 0, 0.6, 1)], thick, tint))
        return made

    def hem(self, count, inset=0.0, reach=0.011, thick=0.004, tint='#fff4dc', lift=0.008):
        """すぐ前に付けた当て布（patch）の縁を、ひと針ずつ留める"""
        made = []
        for k in range(count):
            a = TAU * (k + 0.5) / count
            u, v = self.border(np.array([a - 0.02, a, a + 0.02]), inset)
            at, up = self.on(u, v, lift), self.up(u[1:2], v[1:2])[0]
            out = unit(np.cross(at[2] - at[0], up))
            made.append(thread([at[1] + out * reach * k_ + up * (0.003 * (1 - k_ * k_) - 0.006 * max(0, k_) ** 2) for k_ in (-1, -0.5, 0, 0.5, 1)], thick, tint))
        return made


def thread(points, thick, tint='#fff4dc'):
    """糸。両端は、布へもぐるように細くする"""
    line, long_ = curve(points, max(6, int(len(points) * 3)))
    n = len(line)
    size = [thick * (0.45 if k in (0, n - 1) else 1.0) for k in range(n)]
    verts, _ = tube_shape(list(zip(line.tolist(), size)), 8)
    return sheet('thread', np.array(verts).reshape(n, 8, 3), lin(tint), cloth(), closed=True)


def button(at, up, r, rim, dish, cross='#fff4dc', turn=0.0, thick=0.0056):
    """縁の高い、つやのあるボタンと、× の縫い目。at は面の上の場所、up は面の向き"""
    up = unit(np.asarray(up, float))
    side = unit(np.array([1.0, 0, 0]) - up * up[0])
    tall = np.cross(up, side)
    if tall[2] < 0:
        tall = -tall
    rows = np.array([(0.0, 0.10), (0.30, 0.10), (0.52, 0.12), (0.62, 0.16), (0.70, 0.27), (0.80, 0.34), (0.90, 0.33), (0.97, 0.25), (1.0, 0.13), (0.98, 0.0), (0.90, -0.10)])
    n, m = 56, 5
    # 角を、なめらかに
    fine = np.stack([np.interp(np.linspace(0, 1, len(rows) * m), np.linspace(0, 1, len(rows)), rows[:, i]) for i in range(2)], 1)
    a = np.linspace(0, TAU, n, endpoint=False)
    d, h = fine[:, :1] * r, fine[:, 1:] * r
    spot = np.asarray(at, float) + (np.cos(a) * d)[..., None] * side + (np.sin(a) * d)[..., None] * tall + np.broadcast_to(h, (len(fine), n))[..., None] * up
    tint = np.where(fine[:, :1, None] > 0.665, lin(rim), lin(dish))
    made = [sheet('button', spot, tint, gloss(), closed=True)]
    for one in (math.radians(45 + turn), math.radians(135 + turn)):
        way = side * math.cos(one) + tall * math.sin(one)
        made.append(thread([np.asarray(at, float) + way * k * r + up * h * r for k, h in ((-0.50, 0.04), (-0.44, 0.17), (0, 0.24), (0.44, 0.17), (0.50, 0.04))], thick, cross))
    return made
