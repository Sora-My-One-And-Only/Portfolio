"""
粘土のように、丸い形を足したり、えぐったりして、生き物や縫いぐるみの形を作る道具。
空間を細かい升目に分け、升ごとに「表面までの距離」を持たせておくので、形どうしの継ぎ目が、なめらかにつながる。
左右が同じ形は、半分（x ≥ 0）だけを作って、写す。
"""
import bpy
import numpy as np
import openvdb

from kit import mesh


def ease(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def turned(x=0.0, y=0.0, z=0.0):
    """x・y・z の軸のまわりに、この順で回す行列（度）"""
    a, b, c = np.radians((x, y, z))
    rx = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    ry = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    rz = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return rz @ ry @ rx


def between(rows, at):
    """表（1 列めが場所）の間を、なめらかにつなぐ。返すのは、2 列め以降の値"""
    rows = np.asarray(rows, float)
    x, y = rows[:, 0], rows[:, 1:]
    slope = np.gradient(y, x, axis=0)
    k = np.clip(np.searchsorted(x, at) - 1, 0, len(x) - 2)
    wide = x[k + 1] - x[k]
    t = np.clip((at - x[k]) / wide, 0, 1)[..., None]
    wide = wide[..., None]
    return (2 * t ** 3 - 3 * t ** 2 + 1) * y[k] + (t ** 3 - 2 * t ** 2 + t) * wide * slope[k] + (3 * t ** 2 - 2 * t ** 3) * y[k + 1] + (t ** 3 - t ** 2) * wide * slope[k + 1]


class Clay:
    def __init__(self, lo, hi, voxel, mirror=False):
        """lo から hi までの箱の中で作る。mirror なら、x ≥ 0 の側だけを作る"""
        self.voxel, self.mirror = voxel, mirror
        self.lo = np.array((0.0, *lo[1:]) if mirror else lo, float)
        size = np.ceil((np.array(hi, float) - self.lo) / voxel).astype(int) + 1
        self.far = np.full(size, 0.5, np.float32)

    def _part(self, lo, hi):
        """箱に入る升だけを取り出す。返すのは、切り出す場所と、升の座標"""
        a = np.clip(np.floor((np.asarray(lo) - self.lo) / self.voxel).astype(int), 0, self.far.shape)
        b = np.clip(np.ceil((np.asarray(hi) - self.lo) / self.voxel).astype(int) + 1, 0, self.far.shape)
        cut = tuple(slice(i, j) for i, j in zip(a, b))
        axes = [np.arange(i, j) * self.voxel + o for i, j, o in zip(a, b, self.lo)]
        return cut, np.stack(np.meshgrid(*axes, indexing='ij'), -1).astype(np.float32)

    def _blend(self, lo, hi, field, soft, dig):
        # 距離はおおよその値なので、つながる幅の倍まで見ておく（狭いと、箱の端で段になる）
        cut, at = self._part(np.asarray(lo) - soft * 2 - self.voxel * 3, np.asarray(hi) + soft * 2 + self.voxel * 3)
        if not at.size:
            return self
        old, new = self.far[cut], field(at)
        if dig:
            old, new = -old, new
        near = np.maximum(soft - np.abs(old - new), 0) / max(soft, 1e-6)
        out = np.minimum(old, new) - near * near * soft * 0.25
        self.far[cut] = -out if dig else out
        return self

    # ---- 形。soft は、まわりの形と、なめらかにつながる幅（m）。dig なら、足さずに、えぐる ----

    def ball(self, middle, size, soft=0.02, turn=None, dig=False):
        """だ円の球。size は 3 つの半径、turn は向き"""
        middle, size = np.array(middle, float), np.array(size, float) * np.ones(3)
        way = np.eye(3) if turn is None else np.asarray(turn)

        def field(at):
            p = (at - middle) @ way
            a, b = np.linalg.norm(p / size, axis=-1), np.linalg.norm(p / size ** 2, axis=-1)
            return a * (a - 1) / np.maximum(b, 1e-6)
        reach = np.sqrt(((way * size) ** 2).sum(1))
        return self._blend(middle - reach, middle + reach, field, soft, dig)

    def rod(self, points, thick, soft=0.02, dig=False, flat=None):
        """点の列に沿った、太さの変わる棒。flat は（向き, 割合）で、その向きにだけ、つぶす"""
        points, thick = np.array(points, float), np.ones(len(points)) * thick

        def field(at):
            best = np.full(at.shape[:-1], 9.0, np.float32)
            for a, b, ra, rb in zip(points, points[1:], thick, thick[1:]):
                way = b - a
                t = np.clip(((at - a) @ way) / (way @ way), 0, 1)
                off = at - a - t[..., None] * way
                if flat is not None:
                    side = np.array(flat[0], float) / np.linalg.norm(flat[0])
                    off = off + side * ((off @ side) * (1 / flat[1] - 1))[..., None]
                best = np.minimum(best, np.linalg.norm(off, axis=-1) - (ra + (rb - ra) * t))
            return best
        return self._blend((points - thick[:, None]).min(0), (points + thick[:, None]).max(0), field, soft, dig)

    def loft(self, origin, way, up, rows, soft=0.02, dig=False):
        """
        まっすぐな軸に沿って、断面の変わる塊。way は軸の向き、up は断面の「上」の向き。
        rows は（軸の上の場所, 上の端, 下の端, 半分の幅, 角ばり具合）の表。角ばりは 2 でだ円、大きいほど四角い
        """
        origin, way, up = (np.array(v, float) for v in (origin, way, up))
        way, up = way / np.linalg.norm(way), up / np.linalg.norm(up)
        side = np.cross(way, up)
        rows = np.asarray(rows, float)

        def field(at):
            p = at - origin
            s, h, w = p @ way, p @ up, p @ side
            top, low, half, square = np.moveaxis(between(rows, s), -1, 0)
            mid, tall = (top + low) / 2, np.maximum((top - low) / 2, 1e-3)
            half = np.maximum(half, 1e-3)
            k = ((np.abs(w) / half) ** square + (np.abs(h - mid) / tall) ** square) ** (1 / square)
            out = (k - 1) * np.minimum(half, tall)
            return np.maximum(out, np.maximum(rows[0, 0] - s, s - rows[-1, 0]))
        ends = [origin + way * r[0] + up * z + side * r[3] * k for r in rows for z in r[1:3] for k in (-1, 1)]
        return self._blend(np.min(ends, 0), np.max(ends, 0), field, soft, dig)

    def press(self, field, lo, hi):
        """表面を、場所ごとの深さ（m。正でへこみ、負でふくらむ）だけ、押す"""
        cut, at = self._part(lo, hi)
        self.far[cut] += field(at)
        return self

    def smooth(self, times=1):
        """全体を、少しならす"""
        for _ in range(times):
            for axis in range(3):
                far = np.moveaxis(self.far, axis, 0)
                before, after = np.concatenate([far[1:2] if axis == 0 and self.mirror else far[:1], far[:-1]]), np.concatenate([far[1:], far[-1:]])
                self.far = np.moveaxis((before + 2 * far + after) / 4, 0, axis)
        return self

    def whole(self, name, mat=None):
        """できた形を、面にして取り出す"""
        far, lo = self.far, self.lo.copy()
        if self.mirror:
            far = np.concatenate([far[:0:-1], far])
            lo[0] = -self.voxel * (self.far.shape[0] - 1)
        grid = openvdb.FloatGrid(0.5)
        grid.copyFromArray(np.ascontiguousarray(far))
        at, tris, quads = grid.convertToPolygons(0.0, 0.0)
        faces = [tuple(int(i) for i in f) for part in (tris, quads) for f in part]
        made = mesh(name, (at * self.voxel + lo).tolist(), faces, [mat] if mat else [], smooth=True)
        return made


def points(obj):
    at = np.empty(len(obj.data.vertices) * 3)
    obj.data.vertices.foreach_get('co', at)
    return at.reshape(-1, 3)


def colours(obj, name, values):
    """点ごとの数を、色の入れ物に入れる（glTF では COLOR_0 になる）"""
    out = np.ones((len(values), 4), np.float32)
    out[:, :values.shape[1]] = values
    layer = obj.data.color_attributes.get(name) or obj.data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT')
    layer.data.foreach_set('color', out.ravel())
    obj.data.color_attributes.active_color = layer
    return bpy.data.objects[obj.name]
