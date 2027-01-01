"""
Portal 2 の世界で、白い板を壁から差し出す、機械の腕の部品。
板が動くと腕も伸び縮みするので、台座・太い筒・二または・板の裏の骨組み・縁の留め具に分けて書き出し、関節の場所に合わせて、サイトの側（lib/stage/portal/rig.ts）が並べる。
長さは m。台座と筒と二または、軸が x で、伸びる先が +z（台座は壁の面、ほかは関節の芯が原点）。骨組みと留め具は、板の表が -y。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_arm.py -- [arm_mount arm_sleeve arm_fork arm_frame arm_clamp]
できたら: node scripts/pack-models.mjs portal arm_mount arm_sleeve arm_fork arm_frame arm_clamp
"""
import math
import sys
from pathlib import Path

from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, bevel, mesh, slab, start  # noqa: E402
from coats import Suite, coated  # noqa: E402
from craft import pipe  # noqa: E402
from panels import bolt, limb, panel, rolled, turned  # noqa: E402

TAU = math.tau
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
# 壁から関節の芯までの高さ・筒の太さと長さ・目玉（二またに挟まれる側）の厚みの半分
PIVOT, TUBE, LONG, EYE = 0.27, 0.080, 0.72, 0.048


def skins():
    suite = Suite(0.015, wear=0.55, dust=0.3)
    return suite.white('cover'), suite.black('casting'), suite.steel('rod'), suite.dyed('mark', (0.80, 0.24, 0.03))


def cheek(x0, x1, outline, mat, soft=0.007):
    """軸（x）に垂直な、平らな板。outline は（y, z）"""
    n = len(outline)
    made = mesh('cheek', [(x, y, z) for x in (x0, x1) for y, z in outline], [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], [mat])
    made.data.update()
    # 輪郭の向きによらず、面を外へ向ける
    if made.data.polygons[0].normal.x > 0:
        made.data.flip_normals()
    bevel(made, soft, 2)
    return made


def tongue(r, at, foot, wide, parts=12):
    """関節をくわえる板の輪郭：先は半径 r の丸、根もとは高さ foot で幅 wide"""
    s = 1 if at > foot else -1
    return [(-wide / 2, foot), (wide / 2, foot)] + [(r * math.cos(a), at + s * r * math.sin(a)) for a in (i / parts * math.pi for i in range(parts + 1))]


def axle(half, r, metal, dark, at=0.0):
    """関節の軸。両端に、ねじの頭が見える"""
    turned('axle', rolled(r, -half, half, 0.005, 2), metal, (0, 0, at), X, 24)
    for s in (-1, 1):
        turned('washer', rolled(r * 1.45, 0, 0.007, 0.002, 1), dark, (s * (half - 0.016), 0, at), X * s, 24)
        bolt((s * half, 0, at), X * s, r * 0.52, metal, dark, 0.004, 0.4, 6)


def arm_mount():
    """壁に留めた台座：角を落とした板・回る台・関節をくわえる 2 枚の板"""
    _, dark, metal, mark = skins()
    panel('plate', lambda u, v, h: (u, v, 0.048 + h), 0.44, 0.44, dark, thick=0.048, r=0.075, soft=0.008, long=(6, 6), corner=4, rings=3)
    panel('inlay', lambda u, v, h: (u, v, 0.056 + h), 0.375, 0.375, metal, thick=0.010, r=0.050, soft=0.003, long=(6, 6), corner=4, rings=3)
    for i in range(8):
        a = i / 8 * TAU
        k = 0.325 / max(abs(math.cos(a)), abs(math.sin(a)))
        turned('nut', rolled(0.026, 0, 0.018, 0.004, 1), dark, (k * math.cos(a), k * math.sin(a), 0.055), Z, 6)
    turned('table', [(0.262, 0.050), (0.262, 0.078), (0.252, 0.090), (0.196, 0.096), (0.190, 0.120), (0.176, 0.130), (0, 0.130)], dark, (0, 0, 0), Z, 40)
    turned('line', rolled(0.232, 0.090, 0.0965, 0.002, 1, 0.216), mark, (0, 0, 0), Z, 40)
    for i in range(10):
        a = (i + 0.5) / 10 * TAU
        bolt((0.204 * math.cos(a), 0.204 * math.sin(a), 0.0950), Z, 0.0095, metal, dark, 0.004, a, 8)
    for s in (-1, 1):
        cheek(s * 0.060, s * 0.098, tongue(0.082, PIVOT, 0.105, 0.250), dark)
        cheek(s * 0.096, s * 0.106, tongue(0.052, PIVOT, 0.150, 0.130), metal, 0.003)
    axle(0.128, 0.034, metal, dark, PIVOT)


def arm_sleeve():
    """太い筒。根もとの目玉が関節に入り、先の口から、細い軸が出入りする"""
    pale, dark, metal, mark = skins()
    turned('eye', rolled(0.080, -EYE, EYE, 0.008, 2), metal, (0, 0, 0), X, 32)
    limb('neck', [(0, 0, 0.040), (0, 0, 0.110), (0, 0, 0.180)], [(0.088, 0.112), (0.100, 0.130), (0.128, 0.136)], dark, X, 0.35)
    turned('collar', rolled(0.096, 0.165, 0.215, 0.007, 2), metal, (0, 0, 0), Z, 32)
    for i in range(8):
        a = (i + 0.5) / 8 * TAU
        turned('nut', rolled(0.010, 0, 0.012, 0.002, 1), dark, (0.080 * math.cos(a), 0.080 * math.sin(a), 0.213), Z, 6)
    turned('tube', [(TUBE - 0.012, 0.205), (TUBE - 0.012, LONG - 0.040)], dark, (0, 0, 0), Z, 32)

    def on(middle):
        # 筒に巻いた板。u は回り、v は長さ
        return lambda u, v, h: ((TUBE + h) * math.sin(middle + u / TUBE), -(TUBE + h) * math.cos(middle + u / TUBE), 0.444 + v)
    for middle in (0, math.pi):
        panel('cover', on(middle), TUBE * 1.36, 0.208, pale, thick=0.010, r=0.030, soft=0.003, long=(12, 6), corner=4, rings=3)
        for u in (-1, 1):
            for v in (-1, 1):
                a = middle + u * 1.08
                bolt((TUBE * math.sin(a), -TUBE * math.cos(a), 0.444 + v * 0.182), (math.sin(a), -math.cos(a), 0), 0.0062, metal, dark, 0.002, a, 8)
    # 筒の先の口：太い輪・色の輪・ごむの縁
    turned('mouth', rolled(0.094, 0.665, 0.712, 0.006, 2, 0.050), metal, (0, 0, 0), Z, 32)
    turned('line', rolled(0.0955, 0.682, 0.694, 0.002, 1, 0.090), mark, (0, 0, 0), Z, 32)
    turned('wiper', [(0.066, 0.708), (0.064, 0.722), (0.054, 0.730), (0.046, 0.724), (0.046, 0.700)], dark, (0, 0, 0), Z, 28)
    # 横に添えた、細い油圧の筒
    for s in (-1, 1):
        x = s * 0.112
        limb('ear', [(s * 0.070, 0, 0.245), (x, 0, 0.245)], [(0.034, 0.030), (0.030, 0.028)], dark, Y, 0.4, 2, 2)
        pipe('ram', [(x, 0, 0.215), (x, 0, 0.500)], 0.0185, dark, 14)
        turned('ram', rolled(0.0225, 0.490, 0.515, 0.004, 1), metal, (x, 0, 0), Z, 16)
        pipe('rod', [(x, 0, 0.51), (x, 0, 0.690)], 0.0085, metal, 10)
        limb('ear', [(s * 0.088, 0, 0.690), (x, 0, 0.690)], [(0.030, 0.026), (0.026, 0.024)], metal, Y, 0.4, 2, 2)
    # 首から出て、板の中へ入る線。入り口に、小さな口金
    pipe('hose', [(0, -0.048, 0.060), (0, -0.092, 0.092), (0, -0.118, 0.150), (0, -0.122, 0.215), (0, -0.113, 0.262), (0, -0.092, 0.284), (0, -0.076, 0.288)], 0.0110, dark, 10)
    turned('ferrule', rolled(0.0195, 0, 0.012, 0.003, 1), metal, (0, -TUBE, 0.288), -Y, 18)


def arm_fork():
    """細い軸の先の二また。関節の芯が原点で、軸は +z へ戻っていく"""
    _, dark, metal, mark = skins()
    for s in (-1, 1):
        cheek(s * 0.056, s * 0.088, tongue(0.078, 0, 0.175, 0.128), dark)
        cheek(s * 0.086, s * 0.095, tongue(0.050, 0, 0.120, 0.074), metal, 0.003)
    axle(0.116, 0.032, metal, dark)
    limb('crown', [(0, 0, 0.128), (0, 0, 0.168), (0, 0, 0.200)], [(0.178, 0.124), (0.172, 0.122), (0.128, 0.116)], dark, X, 0.28)
    turned('collar', rolled(0.070, 0.192, 0.240, 0.006, 2), metal, (0, 0, 0), Z, 28)
    turned('line', rolled(0.0715, 0.210, 0.221, 0.002, 1, 0.066), mark, (0, 0, 0), Z, 28)
    turned('neck', rolled(0.056, 0.236, 0.262, 0.006, 2), dark, (0, 0, 0), Z, 24)
    for i in range(6):
        a = (i + 0.5) / 6 * TAU
        turned('nut', rolled(0.0085, 0, 0.010, 0.002, 1), dark, (0.060 * math.cos(a), 0.060 * math.sin(a), 0.238), Z, 6)


def arm_frame():
    """板の裏の骨組み：腕の先の玉・回る台・四方へ伸びる足と、長い 2 本の桟（幅 2.1 × 高さ 1.4 の板に合わせてある）"""
    _, dark, metal, mark = skins()
    way = Y
    for z in (-0.52, 0.52):
        slab('rail', (-0.94, 0.0, z - 0.030), (0.94, 0.034, z + 0.030), dark, 0.006)
    for x in (-0.74, 0.74):
        slab('post', (x - 0.030, 0.004, -0.54), (x + 0.030, 0.030, 0.54), dark, 0.006)
    turned('hub', [(0.215, 0.0), (0.215, 0.032), (0.200, 0.046), (0.120, 0.052), (0.110, 0.070), (0.090, 0.082), (0, 0.082)], dark, (0, 0, 0), way, 36)
    turned('line', rolled(0.176, 0.044, 0.0515, 0.002, 1, 0.160), mark, (0, 0, 0), way, 36)
    pipe('stem', [(0, 0.075, 0), (0, 0.130, 0)], [0.052, 0.036], metal, 18)
    turned('ball', [(0.066 * math.sin(k / 10 * math.pi), 0.14 - 0.066 * math.cos(k / 10 * math.pi)) for k in range(11)], metal, (0, 0, 0), way, 24)
    for sx in (-1, 1):
        for sz in (-1, 1):
            foot = Vector((sx * 0.74, 0.030, sz * 0.52))
            limb('leg', [(sx * 0.130, 0.036, sz * 0.092), tuple(foot * 0.55 + Vector((0, 0.024, 0))), tuple(foot)], [(0.082, 0.034), (0.060, 0.032), (0.048, 0.028)], metal, Vector((-sz * 0.52, 0, sx * 0.74)), 0.3, 2, 2)
            turned('pad', rolled(0.052, 0.022, 0.050, 0.005, 1), dark, (foot.x, 0, foot.z), way, 20)
            bolt((foot.x, 0.050, foot.z), way, 0.020, metal, dark, 0.006, 0.5, 6)


def arm_clamp():
    """板の縁をくわえる留め具。原点は、板の表の縁。外が +z"""
    _, dark, metal, mark = skins()
    slab('bar', (-0.085, -0.010, 0.004), (0.085, 0.140, 0.034), dark, 0.007)
    # 表にかかる舌
    tip = [(-0.070, 0.026), (0.070, 0.026), (0.070, -0.020), (0.050, -0.040), (-0.050, -0.040), (-0.070, -0.020)]
    made = mesh('lip', [(x, y, z) for y in (-0.024, -0.002) for x, z in tip], [tuple(range(6)), tuple(reversed(range(6, 12)))] + [(i, 6 + i, 6 + (i + 1) % 6, (i + 1) % 6) for i in range(6)], [dark])
    made.data.update()
    if made.data.polygons[0].normal.y > 0:
        made.data.flip_normals()
    bevel(made, 0.005, 2)
    slab('line', (-0.040, -0.0258, 0.008), (0.040, -0.020, 0.016), mark, 0.0015)
    for s in (-1, 1):
        bolt((s * 0.038, -0.0242, -0.014), (0, -1, 0), 0.0095, metal, dark, 0.004, s * 0.5, 8)
    slab('jaw', (-0.055, 0.104, -0.070), (0.055, 0.132, 0.020), metal, 0.006)


MAKERS = {
    'arm_mount': (arm_mount, 1024, ((30, 28), (75, 60))), 'arm_sleeve': (arm_sleeve, 1024, ((30, 14), (120, 14))), 'arm_fork': (arm_fork, 512, ((30, 14), (100, 30))),
    'arm_frame': (arm_frame, 1024, ((205, 18), (150, 30))), 'arm_clamp': (arm_clamp, 512, ((30, 24), (200, 30))),
}
if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        make, size, views = MAKERS[name]
        coated(name, make, size, 0.012, views, angle=40, far=0.12)
