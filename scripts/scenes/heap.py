"""
建物や街並みを、実寸の部品（板・石積みの壁・管・回した形）から組み立てる道具。よその人のモデルは使わない。
面ごとに、貼る質感の名前と、絵の場所（m）と、明るさのむらを持たせ、まわりにふさがれた陰りを頂点に焼いて .glb に書き出す。
色の絵は入れない：サイトの側（src/lib/stage/clad.ts）が、同じ名前のくり返しの質感（src/assets/surfaces/）を着せる。近くで見ても細かく、ファイルは小さい。

座標は Blender のまま（x が右、y が奥、z が上）。サイトでは（x, z, -y）になる。
"""
import math
import os
from contextlib import contextmanager

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

from craft import OWN, QUICK, look, pick, ready
from kit import HOME

TAU = math.tau
# 木目の走る向き。v は絵の縦、u は絵の横
GRAIN = {'rough_wood': 'v', 'old_timber': 'v', 'bark_brown_02': 'v', 'brown_planks_09': 'u', 'brown_planks_05': 'u', 'plywood': 'u', 'wood_table_worn': 'u', 'old_wooden_floor_01': 'u'}


def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def R(axis, degrees):
    return Matrix.Rotation(math.radians(degrees), 4, axis)


def S(x, y=None, z=None):
    return Matrix.Diagonal((x, x if y is None else y, x if z is None else z, 1))


def under(made, spots, dark, flat):
    """厚みのない物（flat の頂点）に、すぐ下の面の陰りを写す"""
    thin = set(flat.tolist())
    faces = [tuple(p.vertices) for p in made.polygons if p.vertices[0] not in thin]
    tree = BVHTree.FromPolygons(spots.tolist(), faces)
    for i in flat:
        at, _, face, _ = tree.find_nearest(spots[i])
        near = list(faces[face])
        weight = 1 / (np.linalg.norm(spots[near] - np.array(at), axis=1) + 1e-5)
        dark[i] = weight @ dark[near] / weight.sum()
    return dark


class Heap:
    """部品をためて、最後に 1 つのモデルにする"""

    def __init__(self, seed=1):
        self.rng = np.random.default_rng(seed)
        self.skins, self.verts, self.tones, self.faces, self.uvs, self.kinds = {}, [], [], [], [], []
        self.count, self.spot = 0, Matrix.Identity(4)

    # ---- 質感 ----

    def skin(self, key, art=None, tile=1.0, tint=(1, 1, 1), rough=1.0, metal=0.0, bump=1.0, vary=0.12, glow=None, clear=None, two=False, thin=False, drawn=False):
        """
        art は、くり返しの質感の名前（なければ 1 色）。tile は、絵 1 枚の幅（m）。tint は掛ける色（リニア）。vary は、部品ごとの明るさの幅。
        glow は（色, 強さ）、clear は透ける割合。thin は、箔や押し筋のような、厚みのない物：まわりに陰りを落とさず、すぐ下の面の陰りを、そのまままとう。
        drawn は、サイトの側で 1 枚の絵を貼る物（色ガラスなど）：art がなくても、絵の場所を残す（消すと、絵の 1 点の色だけになる）
        """
        name = f'{art}#{key}' if art else key
        # 1 つの台本でいくつも作ると、前のモデルと質感の名前が重なり、Blender が「.001」を付ける。サイトの側は名前で探すので、見つからず、何も出ない。前のほうの名前を空けておく
        if old := bpy.data.materials.get(name):
            old.name = f'{name}~'
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        m.use_backface_culling = not two
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = (*tint, 1), rough, metal
        if glow:
            b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = (*glow[0], 1), glow[1]
        if clear is not None:
            b.inputs['Alpha'].default_value = clear
            m.surface_render_method = 'BLENDED'
        if bump != 1.0:
            m['bump'] = bump
        self.skins[key] = dict(mat=m, art=art, tile=tile, tint=tint, rough=rough, metal=metal, bump=bump, vary=vary, seat=len(self.skins), grain=GRAIN.get(art), thin=thin, placed=bool(art) or drawn)
        return key

    def tone(self, key, tone=None):
        """部品 1 つ分の明るさ。tone は、掛ける数か色"""
        vary = self.skins[key]['vary']
        shade = 1 + self.rng.uniform(-vary, vary)
        if tone is None:
            return np.full(3, shade)
        return np.ones(3) * tone * (shade if np.isscalar(tone) else 1)

    # ---- 置く場所 ----

    @contextmanager
    def at(self, *steps):
        """この中で作った部品を、まとめて動かす。steps は T・R・S の列"""
        before = self.spot
        for step in steps:
            self.spot = self.spot @ step
        yield self
        self.spot = before

    # ---- 面 ----

    def add(self, key, verts, faces, long=None, loose=True, tone=None, uv=None):
        """
        点と面を足す。絵の場所は、面の向きから決める（箱に貼る）。long は、木目を走らせる軸（0〜2）。
        loose なら、部品ごとに絵をずらす（板を並べても、木目がそろわない）。uv を渡すと、点ごとの場所（m）をそのまま使う
        """
        skin = self.skins[key]
        verts = np.asarray(verts, float)
        tones = tone if isinstance(tone, np.ndarray) and tone.ndim == 2 else np.repeat(self.tone(key, tone)[None], len(verts), 0)
        shift = self.rng.uniform(0, 7, 2) if loose else np.zeros(2)
        seats = []
        if not skin['placed']:
            # 1 色だけの質感には、絵の場所も要らない（ばらばらの数は縮まず、ファイルが大きくなる）
            seats = [np.zeros((len(face), 2)) for face in faces]
        elif uv is not None:
            spots = np.asarray(uv, float) / skin['tile'] + (shift if loose else 0)
            seats = [spots[list(face)] for face in faces]
        else:
            for face in faces:
                p = verts[list(face)]
                way = np.abs(np.cross(p[1] - p[0], p[2] - p[0]))
                if len(face) > 3:
                    way = way + np.abs(np.cross(p[2] - p[0], p[3] - p[0]))
                k = int(np.argmax(way))
                u, v = ((1, 2), (0, 2), (0, 1))[k]
                if long is not None and k != long:
                    across = u if v == long else v
                    u, v = (across, long) if skin['grain'] == 'v' else (long, across)
                seats.append(p[:, [u, v]] / skin['tile'] + shift)
        m = np.array(self.spot)
        verts = verts @ m[:3, :3].T + m[:3, 3]
        flip = np.linalg.det(m[:3, :3]) < 0
        for face, seat in zip(faces, seats):
            order = list(face)[::-1] if flip else list(face)
            self.faces.append([self.count + i for i in order])
            self.uvs.append(seat[::-1] if flip else seat)
            self.kinds.append(skin['seat'])
        self.verts.append(verts)
        self.tones.append(tones)
        self.count += len(verts)

    def box(self, key, lo, hi, round_=0.012, long=None, loose=True, tone=None, crook=0.0):
        """角を落とした箱。long を書かなければ、いちばん長い辺に木目を走らせる。crook は、角ごとのゆがみ（m）"""
        lo, hi = np.minimum(lo, hi).astype(float), np.maximum(lo, hi).astype(float)
        size = hi - lo
        if long is None and self.skins[key]['grain']:
            long = int(np.argmax(size))
        r = min(round_, size.min() * 0.45)
        half, mid = size / 2, (lo + hi) / 2
        bend = self.rng.uniform(-crook, crook, (8, 3)) if crook else np.zeros((8, 3))
        corners = [(x, y, z) for z in (-1, 1) for y in (-1, 1) for x in (-1, 1)]
        if r <= 0:
            verts = [mid + half * c + bend[i] for i, c in enumerate(corners)]
            faces = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
            return self.add(key, verts, faces, long, loose, tone)
        verts, name = [], {}
        for i, c in enumerate(corners):
            for axis in range(3):
                inset = np.array([0 if k == axis else r for k in range(3)])
                name[c, axis] = len(verts)
                verts.append(mid + (half - inset) * c + bend[i])
        faces = []
        for axis in range(3):
            u, v = [k for k in range(3) if k != axis]
            for s in (-1, 1):
                ring = []
                for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    c = [0, 0, 0]
                    c[axis], c[u], c[v] = s, a, b
                    ring.append(name[tuple(c), axis])
                faces.append(ring)
            # この軸に平行な 4 つの辺
            for a in (-1, 1):
                for b in (-1, 1):
                    ends = []
                    for s in (-1, 1):
                        c = [0, 0, 0]
                        c[axis], c[u], c[v] = s, a, b
                        ends.append(tuple(c))
                    faces.append([name[ends[0], u], name[ends[1], u], name[ends[1], v], name[ends[0], v]])
        faces += [[name[c, 0], name[c, 1], name[c, 2]] for c in corners]
        at = np.array(verts)
        out = []
        for face in faces:
            p = at[face]
            way = np.cross(p[1] - p[0], p[2] - p[0])
            out.append(face if way @ (p.mean(0) - mid) > 0 else face[::-1])
        return self.add(key, at, out, long, loose, tone)

    def beam(self, key, a, b, wide, thick, up=(0, 0, 1), round_=0.008, tone=None, crook=0.0, over=0.0):
        """a から b へわたす材木や板。wide は横幅、thick は up の向きの厚み。over は、両端の余り"""
        a, b = Vector(a), Vector(b)
        way = b - a
        long_ = way.length
        way.normalize()
        side = way.cross(Vector(up))
        side = side.normalized() if side.length > 1e-4 else way.orthogonal().normalized()
        top = side.cross(way)
        turn = Matrix((side, way, top)).transposed().to_4x4()
        turn.translation = a
        with self.at(turn):
            self.box(key, (-wide / 2, -over, -thick / 2), (wide / 2, long_ + over, thick / 2), round_, 1 if self.skins[key]['grain'] else None, True, tone, crook)

    def grid(self, key, place, nu, nv, tone=None, uv=None, loose=False, closed=False, flip=False):
        """place(u, v)（どちらも 0〜1）が返す場所をつないだ面。uv(u, v) は絵の場所（m）。closed なら、u の端と端をつなぐ"""
        us = np.arange(nu + (0 if closed else 1)) / nu
        spots, seats = [], []
        for v in np.arange(nv + 1) / nv:
            for u in us:
                spots.append(place(u, v))
                if uv:
                    seats.append(uv(u, v))
        n = len(us)
        faces = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(nv) for i in range(nu)]
        if flip:
            faces = [f[::-1] for f in faces]
        self.add(key, spots, faces, None, loose, tone, seats or None)

    def wall(self, key, a, b, low, high, holes=(), cell=0.9, deep=0.0, reveal=None, tone=None, top=None):
        """
        a から b（x, y）へ立つ壁の、表の面。表は、a から b を見て右側。holes は窓や戸の穴（左, 右, 下, 上）で、a からの長さで測る。
        deep を書くと、穴の内側の奥行きの面も張る（質感は reveal）。top(u) は、上の縁の高さ（傾いた壁や、くずれた縁）
        """
        a, b = np.array([*a, 0.0]), np.array([*b, 0.0])
        long_ = np.linalg.norm(b - a)
        way = (b - a) / long_
        out = np.array([way[1], -way[0], 0])
        cuts = lambda lo, hi, marks: sorted({round(x, 4) for m, n in zip(sorted({lo, hi, *marks}), sorted({lo, hi, *marks})[1:]) for x in np.linspace(m, n, max(1, math.ceil((n - m) / cell)) + 1)})
        us = cuts(0, long_, [min(max(x, 0), long_) for h in holes for x in h[:2]])
        vs = cuts(low, high, [min(max(x, low), high) for h in holes for x in h[2:]])
        verts, faces, seats = [], [], []
        lift = lambda u, v: v if top is None else low + (v - low) * (top(u) - low) / (high - low)
        for v in vs:
            for u in us:
                z = lift(u, v)
                verts.append(a + way * u + np.array([0, 0, z]))
                seats.append((u, z))
        n = len(us)
        for j in range(len(vs) - 1):
            for i in range(n - 1):
                u, v = (us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2
                if not any(h[0] < u < h[1] and h[2] < v < h[3] for h in holes):
                    faces.append((j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i))
        self.add(key, verts, faces, None, False, tone, seats)
        if deep:
            for l, r, d, u in holes:
                rim = [(l, d), (r, d), (r, u), (l, u)]
                for (u0, v0), (u1, v1) in zip(rim, rim[1:] + rim[:1]):
                    ring = [a + way * u0 + (0, 0, v0), a + way * u1 + (0, 0, v1)]
                    ring += [ring[1] - out * deep, ring[0] - out * deep]
                    # 穴の内側へ向ける
                    self.add(reveal or key, ring, [(0, 3, 2, 1)] if (u0, v0) != (u1, v1) else [], None, True, tone)
        return us, vs

    def prism(self, key, outline, deep, holes=(), round_=0.0, tone=None, long=None, loose=True, back=True):
        """平らな形（x・z の輪郭）を、手前（-y）へ deep だけ厚くした板。round_ は、表の縁の面取り"""
        rings = [list(map(tuple, ring)) for ring in (outline, *holes)]
        area = lambda ring: sum(x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(ring, ring[1:] + ring[:1]))
        rings = [ring if (area(ring) > 0) == (k == 0) else ring[::-1] for k, ring in enumerate(rings)]

        def inset(ring, r):
            out, n = [], len(ring)
            for i in range(n):
                p, q, s = (Vector(ring[(i + k) % n]) for k in (-1, 0, 1))
                a, b = (q - p).normalized(), (s - q).normalized()
                na, nb = Vector((-a.y, a.x)), Vector((-b.y, b.x))
                m = na + nb
                m = m / max(0.25, m.length_squared / 2) if m.length > 1e-4 else na
                out.append(tuple(q + m * r))
            return out

        front = [inset(ring, round_) for ring in rings] if round_ else rings
        flat, faces = [p for ring in front for p in ring], []
        base = [(x, -deep, z) for x, z in flat]
        cap = tessellate_polygon([[Vector((x, z, 0)) for x, z in ring] for ring in front])
        up = lambda t: t if np.cross(np.subtract(flat[t[1]], flat[t[0]]), np.subtract(flat[t[2]], flat[t[0]])) > 0 else t[::-1]
        faces += [up(t) for t in cap]
        verts, n = list(base), len(base)
        if round_:
            verts += [(x, -deep + round_, z) for ring in rings for x, z in ring]
        side0 = len(verts)
        verts += [(x, -deep + round_, z) for ring in rings for x, z in ring] + [(x, 0, z) for ring in rings for x, z in ring]
        at = 0
        for ring in rings:
            m = len(ring)
            for i in range(m):
                j = (i + 1) % m
                if round_:
                    faces.append((at + i, n + at + i, n + at + j, at + j))
                faces.append((side0 + at + i, side0 + n + at + i, side0 + n + at + j, side0 + at + j))
            at += m
        if back:
            b0 = len(verts)
            verts += [(x, 0, z) for ring in rings for x, z in ring]
            whole = [p for ring in rings for p in ring]
            for t in tessellate_polygon([[Vector((x, z, 0)) for x, z in ring] for ring in rings]):
                up2 = t if np.cross(np.subtract(whole[t[1]], whole[t[0]]), np.subtract(whole[t[2]], whole[t[0]])) < 0 else t[::-1]
                faces.append(tuple(b0 + i for i in up2))
        self.add(key, verts, faces, long, loose, tone)

    def lathe(self, key, profile, sides=16, tone=None, start=0.0, end=360.0, wobble=0.0):
        """z の軸のまわりに回した形。profile は（半径, 高さ）の、下から上への列"""
        whole = end - start >= 360
        n = sides if whole else sides + 1
        reach = [0.0]
        for (r0, z0), (r1, z1) in zip(profile, profile[1:]):
            reach.append(reach[-1] + math.hypot(r1 - r0, z1 - z0))
        wide = max(r for r, _ in profile)
        verts, seats, faces = [], [], []
        lumps = 1 + wobble * self.rng.uniform(-1, 1, (len(profile), sides + 1))
        lumps[:, -1] = lumps[:, 0]
        # 絵の継ぎ目が 1 枚の面に押しこまれないよう、はじめと終わりの列を分ける
        for j, (r, z) in enumerate(profile):
            for i in range(sides + 1):
                a = math.radians(start + (end - start) * i / sides)
                verts.append((r * lumps[j, i] * math.cos(a), r * lumps[j, i] * math.sin(a), z))
                seats.append((wide * math.radians(end - start) * i / sides, reach[j]))
        for j in range(len(profile) - 1):
            for i in range(sides):
                k = j * (sides + 1) + i
                a, b = profile[j][0] > 1e-6, profile[j + 1][0] > 1e-6
                if a and b:
                    faces.append((k, k + 1, k + sides + 2, k + sides + 1))
                elif b:
                    faces.append((k, k + sides + 2, k + sides + 1))
                elif a:
                    faces.append((k, k + 1, k + sides + 1))
        self.add(key, verts, faces, None, True, tone, seats)

    def pipe(self, key, points, thick, sides=8, closed=False, tone=None, caps=True, wobble=0.0, flat=None):
        """点の列に沿った管。thick は太さ（1 つか、点ごと）。flat は（幅の割合, 高さの割合）で、つぶれた断面にする"""
        at = [Vector(p) for p in points]
        n = len(at)
        thick = list(thick) if hasattr(thick, '__len__') else [thick] * n
        way = [((at[(k + 1) % n] - at[k - 1]) if closed else (at[min(n - 1, k + 1)] - at[max(0, k - 1)])).normalized() for k in range(n)]
        side = way[0].cross(Vector((0, 0, 1)))
        side = side.normalized() if side.length > 0.2 else way[0].orthogonal().normalized()
        verts, seats, faces, reach = [], [], [], 0.0
        fx, fy = flat or (1, 1)
        lumps = 1 + wobble * self.rng.uniform(-1, 1, (n, sides + 1))
        lumps[:, -1] = lumps[:, 0]
        grain = self.skins[key]['grain']
        rows = n + 1 if closed else n
        for k in range(rows):
            q = k % n
            if k:
                reach += (at[q] - at[k - 1]).length
                side = (side - way[q] * side.dot(way[q])).normalized()
            up = way[q].cross(side)
            for i in range(sides + 1):
                a = TAU * i / sides
                verts.append(tuple(at[q] + (side * math.cos(a) * fx + up * math.sin(a) * fy) * thick[q] * lumps[q, i]))
                around = TAU * thick[0] * i / sides
                seats.append((around, reach) if grain != 'u' else (reach, around))
        for k in range(rows - 1):
            for i in range(sides):
                a = k * (sides + 1) + i
                faces.append((a, a + 1, a + sides + 2, a + sides + 1))
        self.add(key, verts, faces, None, True, tone, seats)
        if caps and not closed:
            # ふたは、切り口として別の面にする
            for row, turn in ((0, -1), (rows - 1, 1)):
                ring = verts[row * (sides + 1):row * (sides + 1) + sides]
                self.add(key, ring, [tuple(range(sides))[::turn]], None, True, tone)

    # ---- 書き出し ----

    def whole(self, name, angle=52):
        """ためた部品を、1 つの形にする"""
        made = bpy.data.meshes.new(name)
        verts = np.concatenate(self.verts)
        sizes = np.array([len(f) for f in self.faces])
        loops = np.fromiter((i for f in self.faces for i in f), np.int32, sizes.sum())
        made.vertices.add(len(verts))
        made.vertices.foreach_set('co', verts.astype(np.float32).ravel())
        made.loops.add(len(loops))
        made.loops.foreach_set('vertex_index', loops)
        made.polygons.add(len(sizes))
        made.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(sizes)[:-1]]).astype(np.int32))
        for skin in self.skins.values():
            made.materials.append(skin['mat'])
        made.polygons.foreach_set('material_index', np.array(self.kinds, np.int32))
        made.uv_layers.new(name='UVMap').data.foreach_set('uv', np.concatenate(self.uvs).astype(np.float32).ravel())
        made.attributes.new('tone', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.hstack([np.concatenate(self.tones), np.ones((len(verts), 1))]).astype(np.float32).ravel())
        made.update(calc_edges=True)
        made.validate(clean_customdata=False)
        obj = bpy.data.objects.new(name, made)
        bpy.context.scene.collection.objects.link(obj)
        pick(obj)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
        steady = obj.modifiers.new('steady', 'WEIGHTED_NORMAL')
        steady.keep_sharp, steady.weight = True, 60
        bpy.ops.object.modifier_apply(modifier=steady.name)
        return obj

    def dress(self):
        """確かめる絵のために、サイトで着せるのと同じ質感を付ける"""
        for skin in self.skins.values():
            tree, b = skin['mat'].node_tree, skin['mat'].node_tree.nodes['Principled BSDF']
            shade = tree.nodes.new('ShaderNodeVertexColor')
            shade.layer_name = 'Color'

            def times(a, c):
                mix = tree.nodes.new('ShaderNodeMix')
                mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
                slots = [s for s in mix.inputs if s.enabled]
                slots[0].default_value = 1
                tree.links.new(a, slots[1])
                if isinstance(c, bpy.types.NodeSocket):
                    tree.links.new(c, slots[2])
                else:
                    slots[2].default_value = (*c, 1)
                return next(s for s in mix.outputs if s.enabled)

            colour = times(shade.outputs[0], skin['tint'])
            if skin['art']:
                for file in (HOME / 'textures' / skin['art']).iterdir():
                    if file.stem not in ('diff', 'nor', 'rough'):
                        continue
                    art = tree.nodes.new('ShaderNodeTexImage')
                    art.image = bpy.data.images.load(str(file), check_existing=True)
                    if file.stem == 'diff':
                        colour = times(art.outputs[0], (1, 1, 1)) if False else times(colour, art.outputs[0])
                        continue
                    art.image.colorspace_settings.name = 'Non-Color'
                    if file.stem == 'rough':
                        dull = tree.nodes.new('ShaderNodeMath')
                        dull.operation, dull.use_clamp = 'MULTIPLY', True
                        dull.inputs[1].default_value = skin['rough']
                        tree.links.new(art.outputs[0], dull.inputs[0])
                        tree.links.new(dull.outputs[0], b.inputs['Roughness'])
                    else:
                        way = tree.nodes.new('ShaderNodeNormalMap')
                        way.inputs['Strength'].default_value = skin['bump']
                        tree.links.new(art.outputs[0], way.inputs['Color'])
                        tree.links.new(way.outputs[0], b.inputs['Normal'])
            tree.links.new(colour, b.inputs['Base Color'])

    def flat(self, obj):
        """厚みのない物（thin）の、頂点の番号"""
        slots = [i for i, slot in enumerate(obj.material_slots) if any(s['thin'] and s['mat'] == slot.material for s in self.skins.values())]
        made, read = obj.data, lambda what, name: (lambda a: (what.foreach_get(name, a), a)[1])(np.empty(len(what), np.int32))
        return np.unique(read(made.loops, 'vertex_index')[np.repeat(np.isin(read(made.polygons, 'material_index'), slots), read(made.polygons, 'loop_total'))])

    def send(self, name, far=1.6, depth=1.0, floor=None, angle=52, views=((35, 12), (215, 20)), samples=48, size=900, also=(), touch=None):
        """陰りを焼き、.glb に書き出す。far は、陰りの届く長さ（m）。depth は濃さ。floor は、焼くときだけ置く地面の高さ。also は、いっしょに書き出す形（葉など）。touch は、陰りを焼く前に、形に手を入れる関数"""
        obj = self.whole(name, angle)
        if touch:
            touch(obj)
        made = obj.data
        shade = made.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        made.color_attributes.active_color = shade
        made.color_attributes.render_color_index = list(made.color_attributes).index(shade)
        n = len(made.vertices)
        dark = np.ones(n * 4, np.float32)
        if depth:
            scene = bpy.context.scene
            ready()
            world = scene.world or bpy.data.worlds.new('world')
            scene.world = world
            world.light_settings.distance = far
            ground = None
            if floor is not None:
                bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, floor))
                ground = bpy.context.object
            scene.cycles.samples = 12 if QUICK else samples
            flat, spots = self.flat(obj), np.empty(n * 3, np.float32)
            made.vertices.foreach_get('co', spots)
            if len(flat):
                # 焼く間だけ、遠くへどけておく
                away = spots.reshape(-1, 3).copy()
                away[flat] += (0, 0, 1000)
                made.vertices.foreach_set('co', away.ravel())
                made.update()
            pick(obj)
            bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
            made.color_attributes['Color'].data.foreach_get('color', dark)
            if len(flat):
                made.vertices.foreach_set('co', spots)
                made.update()
                dark = under(made, spots.reshape(-1, 3), dark.reshape(-1, 4), flat).ravel()
            if ground:
                bpy.data.objects.remove(ground)
        dark = dark.reshape(-1, 4)
        tone = np.empty(n * 4, np.float32)
        made.attributes['tone'].data.foreach_get('color', tone)
        dark[:, :3] = np.clip((1 - depth * (1 - dark[:, :3])) * tone.reshape(-1, 4)[:, :3] * 0.8, 0, 1)
        dark[:, 3] = 1
        made.color_attributes['Color'].data.foreach_set('color', dark.ravel())
        made.attributes.remove(made.attributes['tone'])
        made.calc_loop_triangles()
        pick(obj, *also)
        file = OWN / f'{name}.glb'
        bpy.ops.export_scene.gltf(filepath=str(file), export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_image_format='NONE',
                                  export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_extras=True)
        corner = np.array([obj.matrix_world @ Vector(c) for c in obj.bound_box])
        print('GLB', name, file.stat().st_size // 1024, 'KB', len(made.loop_triangles), 'triangles', len(self.skins), 'skins', 'box', np.round(corner.min(0), 2).tolist(), np.round(corner.max(0), 2).tolist())
        if os.environ.get('SHOTS'):
            self.dress()
            for one in also:
                tree, seat = one.data.materials[0].node_tree, one.data.materials[0].node_tree.nodes['Principled BSDF']
                shade, mix = tree.nodes.new('ShaderNodeVertexColor'), tree.nodes.new('ShaderNodeMix')
                shade.layer_name, mix.data_type, mix.blend_type = 'Color', 'RGBA', 'MULTIPLY'
                slots = [s for s in mix.inputs if s.enabled]
                slots[0].default_value, slots[1].default_value = 1, seat.inputs['Base Color'].default_value
                tree.links.new(shade.outputs[0], slots[2])
                tree.links.new(next(s for s in mix.outputs if s.enabled), seat.inputs['Base Color'])
            look(os.path.join(os.environ['SHOTS'], name), [obj, *also], views, size)
        return obj
