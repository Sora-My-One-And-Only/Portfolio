"""
The Last of Us の世界の、夕暮れの通りに顔を出すキリン。頭と首を、粘土のように彫ってから（sculpt.py）、毛並みと模様を描いて、.glb に書き出す。
耳は、うさぎのように長くて柔らかい。首の模様には、うさぎの顔の形のぶちが、いくつかまぎれている。

長さは m。左右の目を結ぶ線の真ん中が原点、鼻先が -y、上が +z。首は、頭のうしろ（JOINT）から、斜め下へまっすぐ伸ばした姿で作る。
サイトの側（lib/stage/last/giraffe.ts）は、同じ数を使って、首を曲げ、あごと耳とまぶたを動かす。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/last_giraffe.py -- [clay]
できたら: node scripts/pack-models.mjs last giraffe
"""
import math
import os
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import last_coat as coat  # noqa: E402
import last_hair as hair  # noqa: E402
from cloth import thin  # noqa: E402
from craft import QUICK, look, pick, ship, unwrap  # noqa: E402
from kit import arguments, material, mesh, start  # noqa: E402
from paintwork import away, dress, maps, rise  # noqa: E402
from sculpt import Clay, between, colours, ease, points, turned  # noqa: E402

SIZE = 2048
# 首の付け根と、首の伸びる向き（水平から下へ SLOPE 度）。首の断面の「上」は、たてがみの側
JOINT, SLOPE = np.array([0.0, 0.150, -0.038]), 16
AXIS = np.array([0, math.cos(math.radians(SLOPE)), -math.sin(math.radians(SLOPE))])
MANE = np.array([0, math.sin(math.radians(SLOPE)), math.cos(math.radians(SLOPE))])
EYE, BALL = np.array([0.0855, 0.0, 0.0]), 0.0335
# 首の断面：（付け根からの長さ, たてがみの側, のどの側, 半分の幅, 角ばり）
NECK = [(-0.12, 0.050, -0.055, 0.040, 2.1), (-0.04, 0.078, -0.082, 0.058, 2.1), (0.04, 0.092, -0.094, 0.066, 2.2), (0.15, 0.096, -0.100, 0.067, 2.2), (0.30, 0.100, -0.108, 0.071, 2.2), (0.60, 0.114, -0.128, 0.081, 2.2),
        (1.00, 0.140, -0.160, 0.100, 2.2), (1.50, 0.180, -0.215, 0.128, 2.2), (1.95, 0.220, -0.270, 0.155, 2.2)]
# 頭の断面：（前後の場所, 上の端, 下の端, 半分の幅, 角ばり）
SKULL = [(-0.436, -0.106, -0.136, 0.020, 2.0), (-0.422, -0.082, -0.154, 0.0385, 2.2), (-0.390, -0.062, -0.166, 0.0490, 2.4), (-0.340, -0.046, -0.162, 0.0500, 2.4), (-0.270, -0.027, -0.149, 0.0465, 2.3),
         (-0.190, -0.002, -0.148, 0.0490, 2.3), (-0.110, 0.031, -0.158, 0.0600, 2.3), (-0.040, 0.068, -0.170, 0.0730, 2.3), (0.030, 0.090, -0.174, 0.0790, 2.2), (0.100, 0.090, -0.158, 0.0770, 2.2),
         (0.165, 0.070, -0.125, 0.0690, 2.0), (0.215, 0.030, -0.070, 0.0480, 2.0), (0.245, -0.010, -0.030, 0.0180, 2.0)]

# 鼻の穴・口の合わせ目・角・耳の付け根（右の側。左は写す）
NOSTRIL = np.array([(0.037, -0.414, -0.105), (0.047, -0.394, -0.087), (0.053, -0.366, -0.074)])
MOUTH = np.array([(0, -0.446, -0.1550), (0.021, -0.440, -0.1550), (0.037, -0.422, -0.1520), (0.0470, -0.392, -0.1440), (0.0510, -0.345, -0.1300), (0.0490, -0.295, -0.1170), (0.0470, -0.258, -0.1070)])
HORN = np.array([(0.040, 0.052, 0.074), (0.050, 0.078, 0.130), (0.057, 0.098, 0.180), (0.060, 0.107, 0.203)])
EAR = np.array([0.078, 0.122, 0.034])
# 目を開ける窓：真ん中・半径・傾き。前の角が少し下がった、木の葉の形。まぶたは、この傾きの軸のまわりに開け閉めする
WINDOW, WIDE, LEAN = EYE + (0.034, -0.001, -0.002), (0.034, 0.0315, 0.0190), turned(x=10)
LID = BALL + 0.0009
# 耳の長さ（1 で、ふつうのキリンの耳）
LONG = 1.28


def head(voxel=0.002):
    """頭と、首の付け根。右半分だけを作って、写す"""
    c = Clay((-0.2, -0.47, -0.30), (0.19, 0.48, 0.29), voxel, mirror=True)
    c.loft((0, 0, 0), (0, 1, 0), (0, 0, 1), SKULL)
    c.loft(JOINT, AXIS, MANE, NECK[:7], soft=0.05)
    c.ball((0, 0.085, -0.110), (0.052, 0.080, 0.062), 0.06)
    c.ball((0, 0.200, 0.004), (0.050, 0.125, 0.054), 0.06, turned(x=-24))
    # 目と目の間の、広い額
    c.ball((0.042, 0.002, 0.026), (0.056, 0.080, 0.036), 0.04, turned(y=-12))
    # 額のこぶ・鼻すじ・ほおの筋肉・目の下からほおへの骨
    c.ball((0, -0.045, 0.064), (0.038, 0.070, 0.034), 0.05)
    c.rod([(0, -0.345, -0.060), (0, -0.23, -0.027), (0, -0.10, 0.024)], [0.012, 0.014, 0.018], 0.040)
    c.ball((0.050, 0.040, -0.086), (0.034, 0.092, 0.078), 0.04)
    c.rod([(0.052, -0.190, -0.064), (0.072, -0.090, -0.044), (0.092, -0.018, -0.040), (0.088, 0.060, -0.028), (0.072, 0.120, -0.010)], [0.003, 0.007, 0.010, 0.009, 0.006], 0.045)
    # 下あごの骨と、その上の、くぼんだほお
    c.rod([(0.028, -0.345, -0.148), (0.036, -0.230, -0.140), (0.046, -0.100, -0.148), (0.052, 0.000, -0.150), (0.054, 0.065, -0.128), (0.054, 0.100, -0.090)], [0.012, 0.012, 0.015, 0.017, 0.017, 0.012], 0.035)
    c.ball((0.085, -0.155, -0.092), (0.026, 0.080, 0.028), 0.05, turned(x=-12), dig=True)
    c.ball((0.110, 0.084, 0.020), (0.024, 0.046, 0.022), 0.06, dig=True)
    # 目のまわり：まぶたの丸み、まゆの骨。目を開ける窓は、前の角が少し下がった、木の葉の形
    c.ball(EYE, (BALL + 0.0055, BALL + 0.0065, BALL + 0.0045), 0.026)
    c.rod([(0.064, -0.060, 0.020), (0.088, -0.026, 0.0375), (0.094, 0.012, 0.0405), (0.080, 0.060, 0.034)], [0.004, 0.008, 0.008, 0.004], 0.030)
    c.ball(EYE, BALL + 0.0019, 0.001, dig=True)
    c.ball(WINDOW, WIDE, 0.004, LEAN, dig=True)
    # 目の前の角から、鼻のほうへ下りる、浅い溝
    c.rod([(0.116, -0.022, -0.010), (0.102, -0.050, -0.022), (0.086, -0.085, -0.032)], [0.002, 0.002, 0.000], 0.022, dig=True)
    # 鼻の穴：斜めの切れこみと、その上のひだ
    c.rod([(0.028, -0.414, -0.094), (0.040, -0.390, -0.075), (0.046, -0.360, -0.065)], [0.007, 0.010, 0.006], 0.026)
    c.ball((0.039, -0.404, -0.114), (0.014, 0.020, 0.014), 0.018)
    c.rod(NOSTRIL, [0.0030, 0.0056, 0.0026], 0.007, dig=True)
    # 上くちびるは、長くて厚く、下へかぶさる。下くちびるは、少し短い
    c.ball((0.018, -0.418, -0.124), (0.028, 0.024, 0.030), 0.024)
    c.ball((0.0, -0.430, -0.124), (0.022, 0.014, 0.026), 0.020)
    c.ball((0.0, -0.392, -0.167), (0.032, 0.032, 0.015), 0.016)
    c.rod(MOUTH, [0.0036, 0.0036, 0.0036, 0.0034, 0.0030, 0.0026, 0.0012], 0.006, dig=True)
    # 角：根もとは太く、先が丸い
    c.rod(HORN, [0.030, 0.0225, 0.0205, 0.0240], 0.034)
    # 耳の付け根：耳の向きへ伸びた、短い筒
    c.rod([(0.054, 0.112, 0.018), (0.080, 0.123, 0.035), (0.098, 0.130, 0.044)], [0.023, 0.0190, 0.0155], 0.030)
    return c.smooth(1)


def ear(voxel=0.001):
    """うさぎのように長い耳。付け根が原点、+z へ伸び、内側が -y を向く"""
    rows = [(-0.018, 0.010, -0.010, 0.0100), (0.010, 0.0135, -0.0130, 0.0135), (0.045, 0.0165, -0.0150, 0.0225), (0.095, 0.0165, -0.0140, 0.0345), (0.150, 0.0140, -0.0110, 0.0385),
            (0.200, 0.0105, -0.0080, 0.0345), (0.240, 0.0070, -0.0055, 0.0235), (0.262, 0.0045, -0.0035, 0.0120), (0.272, 0.0020, -0.0020, 0.0030)]
    rows = [(z * LONG, *rest, 2.0) for z, *rest in rows]
    c = Clay((-0.05, -0.04, -0.03), (0.05, 0.04, 0.29 * LONG), voxel)
    c.loft((0, 0, 0), (0, 0, 1), (0, 1, 0), rows)
    # 内側を、縁の厚みだけ残して、すくい取る
    c.loft((0, 0, 0), (0, 0, 1), (0, 1, 0), [(z, top - 0.0042, -0.040, max(0.0008, half - 0.0030 - 0.004 * (z < 0.03)), 2.0) for z, top, low, half, _ in rows[1:-1]], 0.0035, dig=True)
    # 真ん中を縦に通る、浅い筋
    c.rod([(0, 0.0065, 0.030 * LONG), (0, 0.0085, 0.110 * LONG), (0, 0.0050, 0.215 * LONG)], [0.0022, 0.0020, 0.0008], 0.010)
    return c.smooth(1)


def bow(at):
    """耳を、先へ行くほどうしろへそらせ、少しひねる"""
    z = np.clip(at[:, 2], 0, None)
    a = 0.32 * (z / 0.27 / LONG) ** 2
    x, y = at[:, 0] * np.cos(a) - at[:, 1] * np.sin(a), at[:, 0] * np.sin(a) + at[:, 1] * np.cos(a)
    return np.stack([x, y + 0.55 * z ** 2 - 0.05 * z, at[:, 2] - 0.26 * z ** 2 * (z / 0.27 / LONG)], 1)


def lid():
    """上まぶた。目玉をおおう球の一部で、閉じた姿。返すのは、点・面と、縁の場所を答える関数（まつげを植える所・外の向き・下の向き・軸）"""
    axis, out, up = LEAN @ (0, 1, 0), np.array([1.0, 0, 0]), LEAN @ (0, 0, 1)

    def spot(across, lift, r):
        a, b = math.radians(across), math.radians(lift)
        return axis * math.cos(a) * r + (out * math.cos(b) + up * math.sin(b)) * math.sin(a) * r
    # 縁は、内側へ小さく巻く
    lines = [(-36, LID - 0.0012), (-37.5, LID), (-35, LID + 0.0009), (-31, LID + 0.0008), *[(-26 + k * 11, LID) for k in range(9)]]
    turns = [6 + k * 7 for k in range(25)]
    verts = [spot(a, b, r) for b, r in lines for a in turns]
    n = len(turns)
    faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(lines) - 1) for i in range(n - 1)]
    fall = math.radians(-126.5)
    return np.array(verts), faces, lambda across: (spot(across, -36.5, LID + 0.0006), spot(across, -36.5, 1), out * math.cos(fall) + up * math.sin(fall), axis)


def section(s, sides=30):
    """首の断面の点。真上（たてがみ）から、ひと回り"""
    top, low, half, square = between(NECK, np.array(float(s)))
    a = np.arange(sides) / sides * math.tau
    u, w = np.cos(a), np.sin(a)
    k = (np.abs(u) ** square + np.abs(w) ** square) ** (-1 / square)
    return JOINT + AXIS * s + np.outer((top + low) / 2 + (top - low) / 2 * u * k, MANE) + np.outer(half * w * k, (1, 0, 0))


def mark(obj, chosen):
    """点の列で選んだ所だけを、選んだ状態にする。返すのは、選んだ三角の数"""
    pick(obj)
    obj.data.vertices.foreach_set('select', chosen)
    obj.data.edges.foreach_set('select', [bool(chosen[a] and chosen[b]) for a, b in (e.vertices[:] for e in obj.data.edges)])
    inside = [all(chosen[v] for v in p.vertices) for p in obj.data.polygons]
    obj.data.polygons.foreach_set('select', inside)
    return sum(len(p.vertices) - 2 for p, k in zip(obj.data.polygons, inside) if k)


def few(obj, chosen, faces):
    """選んだ所だけ、面を減らす"""
    count = mark(obj, chosen)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.decimate(ratio=min(1.0, faces / max(1, count)))
    bpy.ops.object.mode_set(mode='OBJECT')
    print('FEW', count, '->', len(obj.data.polygons))


def slim(fine, faces):
    """彫った頭を、少ない面にして、首の残りをつなぐ。首は、曲げたときに角ばらないよう、輪を並べる"""
    made = fine.copy()
    made.data = fine.data.copy()
    bpy.context.scene.collection.objects.link(made)
    # 目・鼻の穴・口のまわりは、細かいまま残す
    spots = points(made)
    side = np.stack([np.abs(spots[:, 0]), spots[:, 1], spots[:, 2]], 1)
    fine_ = np.minimum(np.linalg.norm((side - WINDOW) * (0.5, 1, 1.2), axis=1) - 0.034, np.minimum(away(side, NOSTRIL) - 0.006, away(side, MOUTH) - 0.003)) < 0.004
    few(made, ~fine_, faces * 0.72)
    spots = points(made)
    side = np.stack([np.abs(spots[:, 0]), spots[:, 1], spots[:, 2]], 1)
    fine_ = np.minimum(np.linalg.norm((side - WINDOW) * (0.5, 1, 1.2), axis=1) - 0.034, np.minimum(away(side, NOSTRIL) - 0.006, away(side, MOUTH) - 0.003)) < 0.004
    few(made, fine_, faces * 0.28)
    b = bmesh.new()
    b.from_mesh(made.data)
    bmesh.ops.bisect_plane(b, geom=[*b.verts, *b.edges, *b.faces], dist=1e-5, plane_co=JOINT + AXIS * 0.27, plane_no=AXIS, clear_outer=True)
    rim = [e for e in b.edges if e.is_boundary]
    last = None
    for s in [0.295, 0.33, 0.37, 0.415, 0.465, *np.linspace(0.52, 1.95, 24)]:
        now = [b.verts.new(p) for p in section(s)]
        loop = [b.edges.new((now[i], now[(i + 1) % len(now)])) for i in range(len(now))]
        if last is None:
            bmesh.ops.bridge_loops(b, edges=rim + loop)
        else:
            for i in range(len(now)):
                b.faces.new((last[i], last[(i + 1) % len(now)], now[(i + 1) % len(now)], now[i]))
        last = now
    bmesh.ops.triangulate(b, faces=b.faces)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(made.data)
    b.free()
    made.data.polygons.foreach_set('use_smooth', np.ones(len(made.data.polygons), bool))
    return made


def lay(low):
    """絵の割り付け。顔・耳・まぶたに、いちばん広い所をあげ、首は、長い帯 2 本にして、残りの端に置く"""
    unwrap(low)
    at = points(low)
    s, h = (at - JOINT) @ AXIS, (at - JOINT) @ MANE
    turn = np.arctan2(at[:, 0], h) / math.tau
    cut, end = 1.13, 1.95
    long_ = (at[:, 0] < 0.75) & (s > 0.29)
    held = [all(long_[v] for v in face.vertices) for face in low.data.polygons]
    mark(low, ~long_ | (s < 0.34))
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(margin=0.006, rotate=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = low.data.uv_layers.active.data
    for face, neck in zip(low.data.polygons, held):
        loops = list(face.loop_indices)
        if not neck:
            for i in loops:
                uv[i].uv = uv[i].uv * 0.70
            continue
        spots = [low.data.loops[i].vertex_index for i in loops]
        # 継ぎ目は、のどの真下。またぐ面は、同じ側へそろえる
        round_ = turn[spots] - np.round(turn[spots] - turn[spots[0]])
        near = s[spots].mean() < cut
        for i, v, r in zip(loops, spots, round_):
            if near:
                uv[i].uv = (0.004 + 0.692 * (s[v] - 0.27) / (cut - 0.27), 0.856 + 0.268 * r)
            else:
                uv[i].uv = (0.856 + 0.268 * r, 0.004 + 0.992 * (s[v] - cut) / (end - cut))


def weights(at, up):
    """点ごとに、下あご・上くちびるの動く割合と、毛の長さ（8mm を 1 とする）"""
    y, z = at[:, 1], at[:, 2]
    line = np.interp(y, [-0.47, *MOUTH[1:, 1], -0.12, 0.05, 0.10], [-0.155, *MOUTH[1:, 2], -0.095, -0.075, -0.060])
    reach = np.interp(y, [-0.30, -0.258, -0.10, 0.06], [0.0025, 0.006, 0.030, 0.050])
    jaw = ease(-0.3, 1.0, (line - z) / reach) * ease(0.17, 0.05, y)
    lip = ease(-0.355, -0.430, y) * (1 - jaw) * ease(-0.050, -0.100, z)
    fur = coat.paint(at, up, np.ones(len(at), np.float32), sys.modules[__name__])[3] / 0.008
    return np.stack([jaw, lip, np.clip(fur, 0, 1)], 1)


def skinned(fine):
    """頭と首・耳・まぶたを、1 枚の絵にまとめて塗り、部品に分けて返す"""
    low = slim(fine, 9000 if QUICK else 15000)
    full = ear(0.0014 if QUICK else 0.0009).whole('ear-fine')
    leaf = full.copy()
    leaf.data = full.data.copy()
    bpy.context.scene.collection.objects.link(leaf)
    thin(leaf, 1500)
    for one in (full, leaf):
        at = bow(points(one)) + (1.5, 0, 0)
        one.data.vertices.foreach_set('co', at.ravel())
        one.data.polygons.foreach_set('use_smooth', np.ones(len(one.data.polygons), bool))
        one.data.update()
    verts, faces, _ = lid()
    cover = mesh('lid', (verts + (2.5, 0, 0)).tolist(), faces, [], smooth=True)
    pick(low, leaf, cover)
    bpy.ops.object.join()
    pick(fine, full)
    bpy.ops.object.join()
    lay(low)
    m = maps(low, fine, SIZE)
    seen = m['seen']
    # 彫った形の終わる所（首の切り口）では、凹凸を写さない
    m['way'][((m['at'] - JOINT) @ AXIS > 0.26) | (m['way'][..., 2] < 0.3)] = (0, 0, 1)
    at, up, shade = m['at'][seen], m['up'][seen], m['shade'][seen]
    # 目のくぼみと、鼻の穴の中も、写さない（奥の面が混ざって、白い点になる）
    side = np.abs(at) * (1, 0, 0) + at * (0, 1, 1)
    deep = np.minimum(np.linalg.norm(side - EYE, axis=1) - BALL - 0.0055, away(side, NOSTRIL) - 0.0078) < 0
    m['way'][seen] = np.where(deep[:, None], np.array([0, 0, 1], np.float32), m['way'][seen])
    size = seen.shape
    colour, rough, height = np.full((*size, 3), 0.4, np.float32), np.full(size, 0.9, np.float32), np.zeros(size, np.float32)
    form = sys.modules[__name__]
    out = [np.empty((len(at), 3), np.float32), np.empty(len(at), np.float32), np.empty(len(at), np.float32)]
    for lo, hi, how in ((-9, 0.75, lambda *a: coat.paint(*a, form)), (0.75, 2, lambda p, *a: coat.leaf((p - np.array([1.5, 0, 0], np.float32)) * np.array([1, 1, 1 / LONG], np.float32), *a)), (2, 9, lambda p, *a: coat.cover(p - np.array([2.5, 0, 0], np.float32), *a, form))):
        k = (at[:, 0] > lo) & (at[:, 0] <= hi)
        for full_, some in zip(out, how(at[k], up[k], shade[k])):
            full_[k] = some
    colour[seen], rough[seen], height[seen] = out
    skin = dress('coat', colour, rise(m, height, 1.0), rough, coarse=4)
    low.data.materials.clear()
    low.data.materials.append(skin)
    spots, n = points(low), len(low.data.vertices)
    ways = np.empty(n * 3)
    low.data.vertices.foreach_get('normal', ways)
    much = np.zeros((n, 3), np.float32)
    k = spots[:, 0] < 0.75
    much[k] = weights(spots[k].astype(np.float32), ways.reshape(-1, 3)[k].astype(np.float32))
    much[(spots[:, 0] > 0.75) & (spots[:, 0] < 2), 2] = 0.6
    colours(low, 'Color', much)
    bpy.data.objects.remove(fine)
    made = {}
    for name, lo, hi, move in (('head', -9, 0.75, 0), ('ear', 0.75, 2, 1.5), ('lid', 2, 9, 2.5)):
        one = low.copy()
        one.data = low.data.copy()
        one.name = name
        bpy.context.scene.collection.objects.link(one)
        b = bmesh.new()
        b.from_mesh(one.data)
        bmesh.ops.delete(b, geom=[v for v in b.verts if not lo < v.co.x <= hi], context='VERTS')
        bmesh.ops.translate(b, verts=b.verts, vec=(-move, 0, 0))
        b.to_mesh(one.data)
        b.free()
        made[name] = one
    bpy.data.objects.remove(low)
    return made


def clay():
    start()
    grey = material('clay', (0.42, 0.34, 0.27), 0.55)
    made = head(0.003 if QUICK else 0.002).whole('head', grey)
    look(os.path.join(os.environ['SHOTS'], 'clay'), [made], [(90, 4), (42, 8), (0, 4), (58, -14)], 760)


def giraffe():
    start()
    fine = head(0.003 if QUICK else 0.002).whole('fine')
    made = skinned(fine)
    made['eye'] = hair.eyeball(BALL)
    made['lash'] = hair.lashes(lid()[2])
    made['earhair'] = hair.inside(bow, LONG)
    made['mane'] = hair.mane(made['head'], HORN, AXIS, MANE, JOINT)
    made['tongue'] = hair.tongue()
    ship('last-giraffe', list(made.values()), views=(), colours=True)
    if os.environ.get('SHOTS'):
        hair.pose(made, EAR, EYE, LEAN, JOINT, AXIS, os.path.join(os.environ['SHOTS'], 'giraffe'))


if __name__ == '__main__':
    clay() if 'clay' in arguments() else giraffe()
