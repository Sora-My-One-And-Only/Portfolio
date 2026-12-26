"""
布を、ほんとうに落として、しわを作る道具：体の形に、余りのある布をかぶせ、重さで垂れるまで計算して、その形だけを取り出す。
面を減らしてから、heap.py の Heap に渡して書き出す。
"""
import bmesh
import bpy
import numpy as np

from craft import pick
from kit import mesh


def points(obj):
    at = np.empty(len(obj.data.vertices) * 3)
    obj.data.vertices.foreach_get('co', at)
    return at.reshape(-1, 3)


def shape(obj):
    """点と面"""
    return points(obj), [tuple(p.vertices) for p in obj.data.polygons]


def capsule(a, b, ra, rb, flat=(1, 1), sides=24, name='body'):
    """a から b へのびる、両端の丸い棒。flat は、断面の横と奥の割合（横は x のほう）"""
    a, b = np.array(a, float), np.array(b, float)
    way = (b - a) / np.linalg.norm(b - a)
    side = np.cross(way, (0, 1, 0))
    side = side / np.linalg.norm(side) if np.linalg.norm(side) > 0.05 else np.array([1.0, 0, 0])
    deep = np.cross(way, side)
    rows = [(a - way * ra * np.sin(t), ra * np.cos(t)) for t in np.linspace(np.pi / 2 * 0.97, 0, 7)]
    rows += [(a + (b - a) * k, ra + (rb - ra) * k) for k in np.linspace(0, 1, 9)[1:-1]]
    rows += [(b + way * rb * np.sin(t), rb * np.cos(t)) for t in np.linspace(0, np.pi / 2 * 0.97, 7)]
    turn = np.arange(sides) / sides * 2 * np.pi
    verts = [tuple(at + (side * np.cos(t) * flat[0] + deep * np.sin(t) * flat[1]) * r) for at, r in rows for t in turn]
    n = len(rows)
    faces = [(j * sides + i, j * sides + (i + 1) % sides, (j + 1) * sides + (i + 1) % sides, (j + 1) * sides + i) for j in range(n - 1) for i in range(sides)]
    faces += [tuple(range(sides))[::-1], tuple(range((n - 1) * sides, n * sides))]
    made = mesh(name, verts, faces, [], smooth=True)
    pick(made)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return made


def union(parts, voxel, smooth=2, keep=False):
    """いくつもの形を、なめらかにつながった 1 枚の皮にする"""
    if keep:
        parts = [one.copy() for one in parts]
        for one in parts:
            one.data = one.data.copy()
            bpy.context.scene.collection.objects.link(one)
    pick(*parts)
    if len(parts) > 1:
        bpy.ops.object.join()
    made = bpy.context.view_layer.objects.active
    made.data.remesh_voxel_size = voxel
    bpy.ops.object.voxel_remesh()
    if smooth:
        soft = made.modifiers.new('soft', 'SMOOTH')
        soft.factor, soft.iterations = 0.5, smooth
        bpy.ops.object.modifier_apply(modifier=soft.name)
    return made


def carve(obj, gone):
    """gone（点の列 → 真偽）に当たる点を、面ごと切り取る。切り口は、なめらかにならす"""
    at = points(obj)
    out = gone(at)
    work = bmesh.new()
    work.from_mesh(obj.data)
    work.verts.ensure_lookup_table()
    bmesh.ops.delete(work, geom=[work.verts[i] for i in np.nonzero(out)[0]], context='VERTS')
    for _ in range(12):
        rim = [v for v in work.verts if v.is_boundary]
        spots = {v: sum((e.other_vert(v).co for e in v.link_edges if e.is_boundary), v.co * 0) / 2 for v in rim}
        for v, spot in spots.items():
            v.co = v.co.lerp(spot, 0.5)
    work.to_mesh(obj.data)
    work.free()
    return obj


def rims(obj):
    """切り口の、点の輪"""
    work = bmesh.new()
    work.from_mesh(obj.data)
    left, rings = {v for v in work.verts if v.is_boundary}, []
    while left:
        v = left.pop()
        ring = [v]
        while True:
            ahead = [e.other_vert(ring[-1]) for e in ring[-1].link_edges if e.is_boundary]
            ahead = [one for one in ahead if one in left]
            if not ahead:
                break
            left.discard(ahead[0])
            ring.append(ahead[0])
        rings.append([tuple(one.co) for one in ring])
    work.free()
    return sorted(rings, key=len, reverse=True)


def drape(cloth, bodies, frames=60, loose=0.0, bend=1.5, stiff=18, mass=0.35, pull=1.0, pinned=None, gap=0.006, themselves=True, floor=None, steps=7, hits=3):
    """
    布を落とす。bodies は、ぶつかる形。loose は、布の余り（0.06 なら、6% 広い）。bend は、折れにくさ。
    pinned（点の列 → 0〜1）は、動かさない所。floor は、床の高さ。steps と hits は、1 コマの計算とぶつかりの確かめを、何度くり返すか
    """
    scene = bpy.context.scene
    scene.gravity = (0, 0, -9.81 * pull)
    for one in bodies:
        one.modifiers.new('hit', 'COLLISION')
        one.collision.thickness_outer, one.collision.cloth_friction = gap, 12
    if floor is not None:
        bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, floor))
        ground = bpy.context.object
        ground.modifiers.new('hit', 'COLLISION')
        ground.collision.thickness_outer = 0.004
    held = cloth.modifiers.new('cloth', 'CLOTH')
    s, c = held.settings, held.collision_settings
    s.quality, s.mass, s.air_damping = steps, mass, 2
    s.tension_stiffness = s.compression_stiffness = stiff
    s.shear_stiffness, s.bending_stiffness = stiff * 0.4, bend
    s.tension_damping = s.compression_damping = 8
    s.shrink_min = -loose
    c.distance_min, c.collision_quality = gap, hits
    c.use_self_collision, c.self_distance_min = themselves, gap * 0.8
    if pinned is not None:
        group = cloth.vertex_groups.new(name='pin')
        for i, w in enumerate(pinned(points(cloth))):
            if w > 0:
                group.add([i], float(w), 'REPLACE')
        s.vertex_group_mass = 'pin'
    held.point_cache.frame_end = frames
    scene.frame_start, scene.frame_end = 1, frames
    for f in range(1, frames + 1):
        scene.frame_set(f)
    done = bpy.data.meshes.new_from_object(cloth.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    made = bpy.data.objects.new(cloth.name, done)
    scene.collection.objects.link(made)
    bpy.data.objects.remove(cloth)
    for one in bodies:
        one.modifiers.remove(one.modifiers['hit'])
    if floor is not None:
        bpy.data.objects.remove(ground)
    scene.frame_set(1)
    return made


def thin(obj, faces):
    """面の数を、およそ faces 枚まで減らす"""
    obj.data.calc_loop_triangles()
    less = obj.modifiers.new('less', 'DECIMATE')
    less.ratio = min(1, faces / len(obj.data.loop_triangles))
    pick(obj)
    bpy.ops.object.modifier_apply(modifier=less.name)
    return obj
