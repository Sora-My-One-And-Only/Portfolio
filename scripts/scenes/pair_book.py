"""
It Takes Two の世界の彩蛋：ふたりの仲直りについて、頼まれもしないのに講義をする、うさぎの耳の本。
寝かせた本の、表紙と紙のあいだが口になる。しおりの赤いリボンが舌、ボタンの目に、真ちゅうの丸めがねと、毛糸の口ひげ。
お絵かきのクレヨンと、フェルトの小さなハートも、ここにある。長さは m。下の表紙の真ん中が原点で、口は -y（こちら）へ開く。
"""
import math

import numpy as np
from mathutils import Matrix

from pelt import moved
from stuffed import Bag, button, cloth, gloss, lin, material, sheet, thread, unit

GREEN, DEEP, BRASS, PAPER, CREAM, BROWN = '#2f7a56', '#1f5a40', '#e2ad43', '#f4e3bd', '#fff1d6', '#3a1f18'
LEATHER, FELT, PAGE = 'leather-worn', 'felt-red', 'paper-journal'
# 開き具合（度）・まゆの上げ方・右手の上げ方・頭の傾き
TALK = {'shut': (3, 0.0, 0, 0), 'half': (15, 0.012, 0, -1.5), 'wide': (31, 0.026, 1, 2.0), 'point': (8, 0.018, 1, 1.0)}
HALF, DEPTH, PAGES = 0.262, 0.150, 0.030


def slab(name, z, thick, half, deep, kind, tint, relief, y=0.0, round_=9):
    """角の丸い、平たい板。x の向きに寝かせた袋で作る"""
    one = Bag([(-half, y, z), (half, y, z)], deep, thick, (0.010, 0.010), round_, (), 0, front=(0, 0, 1))
    one.skin(name, kind, tint, 0.30, relief)
    return one


def leaves(thick):
    """紙の束の色：小口には、重なった紙の細い線が見える"""
    def paint(around, along, u, v):
        a = (u - 0.5) * math.tau
        high = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** (2 / 9) * thick
        rim = np.abs(np.sin(a)) ** (2 / 9) > 0.97
        line = 0.5 + 0.5 * np.sin(high / 0.0105 * math.tau + 0.7 * np.sin(along * 21) + 0.4 * np.sin(along * 57))
        return lin(PAPER) * np.where(rim, 0.44 + 0.62 * line ** 0.7, 1.0)[..., None]
    return paint


def wire(line, thick, tint, mat):
    from kit import tube_shape
    verts, _ = tube_shape([(tuple(p), thick) for p in line], 10)
    return sheet('wire', np.array(verts).reshape(len(line), 10, 3), lin(tint), mat, closed=True)


def half_book(way, thick):
    """片側の表紙と、紙の束。way は、口の側から外へ向かう向き（上の半分は 1、下の半分は -1）"""
    slab('leaves', way * thick, thick, HALF - 0.018, DEPTH - 0.012, PAGE, leaves(thick), 0.0006, -0.002)
    cover = way * (thick * 2 + 0.008)
    slab('cover', cover, 0.0105, HALF, DEPTH, LEATHER, GREEN, 0.0026)
    for s in (-1, 1):
        # 角の金具
        cap = Bag([(s * (HALF - 0.046), -DEPTH + 0.030, cover), (s * (HALF + 0.004), -DEPTH + 0.030, cover)], [(0, 0.012), (1, 0.036)] if s > 0 else [(0, 0.012), (1, 0.036)], 0.0150, (0.006, 0.008), 7, (), 0, front=(0, 0, 1))
        cap.skin('corner', 'brass-bright', BRASS, 0.3, 0.0004).data.materials[0] = gold()


gold = lambda: metal('gold', 0.26)


def metal(name, rough):
    m = material(name, rough, shine=0.5)
    m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.85
    return m


def ear(s, line):
    one = Bag(line, [(0, 0.030), (0.3, 0.046), (0.65, 0.050), (1, 0.030)], [(0, 0.018), (1, 0.014)], (0.02, 0.045), 2.1, (0.25, 0.75), 0.005)
    one.skin('ear', FELT, GREEN, 0.22, 0.004)
    one.patch('inner', (0.5, 0.52), (0.026, one.long * 0.32), 'cloth-canvas', '#f2c9a4', 0.15, 0.003, 0.005, 2.2)
    one.hem(15, 0.06, 0.0065, 0.0034, CREAM, 0.008)


def book(name):
    wide, brow, raised, lean = TALK[name]
    half_book(-1, PAGES)
    # のどの奥の紙と、背の革（開いたとき、向こうが透けないように）
    with moved(Matrix.Translation((0, DEPTH, 0)) @ Matrix.Rotation(-math.radians(wide / 2), 4, 'X') @ Matrix.Translation((0, -DEPTH, 0))):
        slab('gutter', 0.0, 0.034, HALF - 0.020, 0.030, PAGE, '#e3cb98', 0.0006, DEPTH - 0.036, 4)
        slab('spine', 0.0, 0.074, HALF - 0.002, 0.020, LEATHER, GREEN, 0.0026, DEPTH + 0.006, 2.6)
    # 舌：しおりの赤いリボン。先は、つばめの尾の形
    out = -DEPTH - 0.030
    rows = np.array([(0.030, 0.004), (-0.060, 0.004), (-0.110, 0.005), (-DEPTH + 0.004, 0.004), (out, -0.012), (out - 0.010, -0.040), (out - 0.006, -0.066)])
    n = 13
    across = np.linspace(-1, 1, n)
    line = np.stack([np.interp(np.linspace(0, 1, 60), np.linspace(0, 1, len(rows)), rows[:, i]) for i in range(2)], 1)
    ribbon = np.stack([np.stack([x * 0.030 + 0.010 * np.sin(k * 0.06), np.full(n, y) - 0.0015, np.full(n, z) - (0.014 * (1 - np.abs(across)) * -1 if k == 59 else 0)], -1) for k, (y, z) in enumerate(line) for x in (across,)])
    sheet('tongue', ribbon, lin('#cf3527') * (0.90 + 0.16 * np.cos(np.linspace(0, 40, 60)))[:, None, None], material('satin', 0.42, sheen=0.5))

    hinge = Matrix.Translation((0, DEPTH, 0.004)) @ Matrix.Rotation(-math.radians(wide), 4, 'X') @ Matrix.Translation((0, -DEPTH, 0))
    with moved(hinge):
        half_book(1, PAGES)
        top = PAGES * 2 + 0.018
        for s in (-1, 1):
            at = np.array([s * 0.098, -DEPTH + 0.030, top])
            mound = Bag([at + np.array([0, 0.010, -0.012]), at + np.array([0, 0.004, 0.116])], 0.066, 0.048, (0.05, 0.060), 2.2, (), 0)
            mound.skin('mound', FELT, DEEP, 0.22, 0.004)
            eye, up = at + np.array([0, -0.046, 0.054]), np.array([0, -1, 0.10])
            button(eye, up, 0.043, CREAM, BROWN, turn=5 * s, thick=0.0054)
            a = np.linspace(0, math.tau, 49)
            front = eye + np.array([0, -0.026, -0.002])
            wire(front + np.stack([np.cos(a) * 0.060, 0 * a, np.sin(a) * 0.060], 1), 0.0042, BRASS, gold())
            # まゆ
            lift = brow + (0.010 if s > 0 else 0)
            Bag([front + np.array([-s * 0.052, 0.012, 0.062 + lift * 0.6]), front + np.array([0, 0.006, 0.086 + lift]), front + np.array([s * 0.054, 0.014, 0.084 + lift])], [(0, 0.013), (0.5, 0.016), (1, 0.008)], 0.010, (0.012, 0.014), 2, (), 0).skin('brow', FELT, CREAM, 0.16, 0.004)
        a = np.linspace(-1, 1, 9)
        wire(np.stack([a * 0.040, np.full(9, -DEPTH - 0.042), top + 0.056 + 0.014 * (1 - a * a)], 1), 0.0042, BRASS, gold())
        # 口ひげ：表紙の縁から、口の上へ垂れる
        for s in (-1, 1):
            tash = Bag([(s * 0.004, -DEPTH - 0.022, 0.050), (s * 0.052, -DEPTH - 0.034, 0.030), (s * 0.104, -DEPTH - 0.026, 0.034), (s * 0.140, -DEPTH - 0.016, 0.058)], [(0, 0.022), (0.35, 0.030), (0.75, 0.018), (1, 0.005)], [(0, 0.016), (0.5, 0.020), (1, 0.006)], (0.014, 0.020), 2, (), 0)
            tash.skin('tash', 'fur-plush', CREAM, 0.13, 0.010, deep=0.7)
        for s, line in ((-1, [(-0.118, 0.050, top), (-0.142, 0.056, top + 0.100), (-0.150, 0.060, top + 0.195), (-0.128, 0.056, top + 0.275)]), (1, [(0.118, 0.050, top), (0.148, 0.056, top + 0.095), (0.196, 0.050, top + 0.165), (0.262, 0.030, top + 0.130), (0.290, 0.016, top + 0.052)])):
            ear(s, line)
    # 腕：右手は、話が大事なところへ来ると、指を立てる
    for s in (-1, 1):
        up = raised and s > 0
        root = np.array([s * (HALF - 0.006), -0.060, -PAGES])
        line = [root, root + np.array([s * 0.074, -0.030, 0.052]), root + np.array([s * 0.092, -0.050, 0.168])] if up else [root, root + np.array([s * 0.066, -0.040, -0.016]), root + np.array([s * 0.062, -0.100, -0.052])]
        arm = Bag(line, [(0, 0.017), (0.65, 0.019), (0.82, 0.030), (1, 0.027)], [(0, 0.017), (0.8, 0.024), (1, 0.021)], (0.012, 0.022), 2, (), 0)
        arm.skin('arm', FELT, GREEN, 0.2, 0.004)
        arm.skin('cuff', FELT, CREAM, 0.2, 0.003, lift=0.007, length=(0.62, 0.72))
        if up:
            tip = line[-1]
            Bag([tip - np.array([0.006, 0, 0.012]), tip + np.array([-0.002, -0.004, 0.028]), tip + np.array([0.002, -0.006, 0.058])], 0.0115, 0.0115, (0.01, 0.011), 2, (), 0).skin('finger', FELT, GREEN, 0.2, 0.003)
            Bag([tip - np.array([0.010, 0, 0.020]), tip + np.array([-0.032, -0.010, 0.006])], 0.0125, 0.012, (0.01, 0.012), 2, (), 0).skin('thumb', FELT, GREEN, 0.2, 0.003)
    # 全体を起こして、表紙の面を見せる
    import bpy
    bpy.context.view_layer.update()
    whole = Matrix.Translation((0, 0, PAGES * 2 + 0.050)) @ Matrix.Rotation(math.radians(lean), 4, 'Y') @ Matrix.Rotation(math.radians(13), 4, 'X')
    for one in bpy.data.objects:
        one.matrix_world = whole @ one.matrix_world


def crayon():
    """クレヨン 1 本。先が原点で、まっすぐ上へ立つ。白いまま描き、ページの中で、描いている色に染める"""
    wax = material('wax', 0.46, coat=0.25, shine=0.4)
    a = np.linspace(0, math.tau, 48, endpoint=False)

    def lathe(rows, tint, mat):
        r, z = np.array(rows).T
        at = np.stack([np.cos(a) * r[:, None], np.sin(a) * r[:, None], np.broadcast_to(z[:, None], (len(r), 48))], -1)
        return sheet('wax', at, np.broadcast_to(np.asarray(tint, np.float32).reshape(-1, 1, 3), (len(r), 48, 3)), mat, closed=True)
    lathe([(0.0, 0.0), (0.004, 0.0005), (0.0065, 0.003), (0.017, 0.044), (0.0185, 0.047), (0.0265, 0.048), (0.0275, 0.052), (0.0275, 0.060)], [(0.86,) * 3] * 8, wax)
    z = np.linspace(0.060, 0.318, 90)
    band = lambda c: np.where((np.abs(c - 0.082) < 0.0045) | (np.abs(c - 0.296) < 0.0045) | (np.abs(np.abs(c - 0.189) - 0.060) < 0.0022), 0.16, 0.70)
    lathe([(0.0292, 0.0598), *((0.0300, one) for one in z), (0.0292, 0.3182)], np.repeat(np.concatenate([[0.7], band(z), [0.7]])[:, None], 3, 1), material('wrapper', 0.72, shine=0.25))
    lathe([(0.0275, 0.318), (0.0275, 0.337), (0.0262, 0.340), (0.0, 0.3405)], [(0.86,) * 3] * 4, wax)


def heart():
    """フェルトの小さなハート。左がからし色、右が赤"""
    from stuffed import art
    from paintwork import pick_at
    r, a = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, math.tau, 220), indexing='ij')
    x0, z0 = 16 * np.sin(a) ** 3 / 17, (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a) + 2.5) / 17
    x, z, puff = r * x0 * 0.084, r * z0 * 0.084, 0.026 * np.sqrt(np.clip(1 - r ** 3, 0, 1))
    puff = puff - 0.006 * np.exp(-(x / 0.006) ** 2) * (1 - r ** 4)
    wool = pick_at(art(FELT), (x / 0.18).ravel(), (z / 0.18).ravel()).reshape(*x.shape, 3)
    tint = np.where((x < 0)[..., None], lin('#f0a92a'), lin('#d6392b')) * np.clip(wool[..., :1], 0, 2) ** 0.8
    sheet('heart', np.stack([x, -puff - wool[..., 1] * 0.004 * (r < 0.98), z], -1), tint, cloth(), closed=False)
    rim = np.linspace(0.12, math.tau - 0.12, 25)
    for t in rim:
        at = lambda q, k: np.array([k * (16 * math.sin(q) ** 3) / 17 * 0.084, -0.0195, k * (13 * math.cos(q) - 5 * math.cos(2 * q) - 2 * math.cos(3 * q) - math.cos(4 * q) + 2.5) / 17 * 0.084])
        thread([at(t - 0.05, 0.84), at(t, 0.845) - np.array([0, 0.002, 0]), at(t + 0.05, 0.84)], 0.0026, CREAM)
    for k in range(5):
        z = 0.036 - k * 0.022
        thread([(-0.009, -0.0225, z - 0.004), (0, -0.0265, z), (0.009, -0.0225, z + 0.004)], 0.0030, CREAM)
