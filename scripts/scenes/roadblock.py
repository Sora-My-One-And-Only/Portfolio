"""
道をふさぐ、コンクリートの防護柵。面取りした角が、ぶつけられて欠け、割れ口から、さびた鉄筋がのぞく。
無線機を載せた 1 つは、春の章で画面の左下を大きく占めるので、輪郭まで形で作る（絵で描いた欠けは、縁がまっすぐに見える）
"""
import bpy
import numpy as np

from cloth import thin
from paintwork import noise
from sculpt import points

TALL = 0.84
# 断面の片側（y, z）。欠けの入る上の角ほど、点を細かく取る（粗いと、割れ口の下の縁が、まっすぐにそろう）
HALF = [(0.305, 0), (0.305, 0.075), (0.255, 0.155), (0.180, 0.33), (0.150, 0.50), (0.138, 0.56), (0.126, 0.62), (0.1215, 0.65), (0.117, 0.68), (0.1135, 0.705), (0.110, 0.73), (0.107, 0.75), (0.104, 0.77), (0.099, 0.80), (0.093, 0.822), (0.078, TALL), (0.052, TALL), (0.026, TALL), (0, TALL)]
SIDE = np.array(HALF + [(-y, z) for y, z in HALF[-2::-1]])


def scoops(rng, long_, seat):
    """欠けの場所：真ん中の x・どちらの角か・長さ・深さ。両端の角は、いちばんぶつかりやすいので、大きくする。seat のまわりは、物を置くので欠かさない"""
    found = [(end * long_ / 2, rng.choice((-1, 1)), rng.uniform(0.14, 0.30), rng.uniform(0.10, 0.17)) for end in (-1, 1)]
    while len(found) < 8:
        one = (rng.uniform(-0.44, 0.44) * long_, rng.choice((-1, 1)), rng.uniform(0.05, 0.20), rng.uniform(0.03, 0.095))
        if seat is None or abs(one[0] - seat) > 0.40 + one[2]:
            found.append(one)
    return found


def cast(rng, long_, chips):
    """型から抜いた形を、欠けの所だけえぐる。角に置いた楕円の玉の中の点を、玉の奥の面まで押しこむので、縁は鋭く、底は丸くなる"""
    along = np.linspace(-long_ / 2, long_ / 2, round(long_ / 0.028) + 1)
    at = np.column_stack([np.repeat(along, len(SIDE)), np.tile(SIDE, (len(along), 1))])
    seed = rng.uniform(0, 9)
    # 高さのそろった点の列を、壁の面に沿って上下にずらす（そろったままだと、割れ口の下の縁が、まっすぐな線になる）
    high = at[:, 2] + 0.030 * noise(at, 13, 3, seed + 6) * np.clip((at[:, 2] - 0.50) / 0.06, 0, 1) * np.clip((0.80 - at[:, 2]) / 0.03, 0, 1)
    at[:, 1], at[:, 2] = np.where(at[:, 2] < TALL - 0.03, np.sign(at[:, 1]) * np.interp(high, [z for _, z in HALF[:-3]], [y for y, _ in HALF[:-3]]), at[:, 1]), high
    edge, grit = 1 + 0.55 * noise(at, 11, 3, seed), noise(at, 38, 3, seed + 3)
    for x, s, reach, deep in chips:
        size, way = np.array((reach, deep * 0.9, deep)), np.array((0, -0.55 * s, -0.83))
        p, v = (at - (x, s * 0.096, TALL - 0.004)) / size, way / size
        a, b, c = v @ v, p @ v, (p * p).sum(1) - edge ** 2
        hit = c < 0
        at[hit] += way * ((np.sqrt(b[hit] ** 2 - a * c[hit]) - b[hit]) / a + 0.010 * grit[hit])[:, None]
    m, n = len(SIDE), len(along)
    faces = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]
    mesh = bpy.data.meshes.new('barrier')
    mesh.from_pydata(at.tolist(), [], faces)
    made = bpy.data.objects.new('barrier', mesh)
    bpy.context.collection.objects.link(made)
    return made


def part(h, key, at, faces, tone):
    """faces の使う点だけを渡す"""
    used = np.unique(np.concatenate(faces))
    seat = np.searchsorted(used, np.arange(len(at)))
    h.add(key, at[used], [tuple(seat[list(face)]) for face in faces], None, False, tone[used])


def split(h, at, faces, deep, tone):
    """外側の面と、割れ口（deep が、外側から 1 cm より奥の所）に、別の質感を着せる。割れ口には、砂利がのぞく"""
    inside = np.array([deep[list(face)].mean() > 0.010 for face in faces])
    for key, here in (('cement', ~inside), ('gravel', inside)):
        if here.any():
            part(h, key, at, [face for face, k in zip(faces, here) if k], tone)


def barrier(h, seed=0, long_=3.05, seat=None, fine=1500):
    """原点は、底の真ん中。長い向きが x。形は seed だけで決まる（ほかの物を足しても変わらない）。seat は、上に物を置く所の x。fine は、面の数の目安"""
    rng = np.random.default_rng(seed + 40)
    chips = scoops(rng, long_, seat)
    made = thin(cast(rng, long_, chips), fine)
    at = points(made)
    # 割れ口は、雨の筋の付いた外側より、明るい
    broken = np.minimum(np.interp(at[:, 2], [z for _, z in HALF[:-3]], [y for y, _ in HALF[:-3]]) - np.abs(at[:, 1]), TALL - at[:, 2])
    inner = np.clip((broken - 0.006) / 0.02, 0, 1) * (at[:, 2] > 0.55)
    split(h, at, [tuple(f.vertices) for f in made.data.polygons], np.where(at[:, 2] > 0.5, broken, 0), np.outer(1 + 0.30 * inner, (1, 0.98, 0.95)))
    bpy.data.objects.remove(made)
    # 両端の面は、減らしたあとの縁に合わせて張る（いっしょに減らすと、平らな面に、折れた影が出る）
    for end in (-1, 1):
        rim = at[np.abs(at[:, 0] - end * long_ / 2) < 0.002]
        rim = rim[np.argsort(np.arctan2(rim[:, 2] - 0.25, rim[:, 1]))]
        k = len(rim)
        h.add('cement', [(end * long_ / 2, 0, 0.25), *rim], [(0, 1 + i, 1 + (i + 1) % k)[::end] for i in range(k)], None, False, 1.0)
    for x, s, reach, deep in chips:
        if deep < 0.055:
            continue
        end = np.sign(x) if abs(x) > long_ / 2 - 0.01 else 0
        bend = rng.uniform(-0.05, 0.05)
        line = [(x - end * reach * t - 0.09 * end * min(0, t), s * 0.056 + bend * max(0, -t) ** 2 * 3, TALL - 0.052 - 0.10 * max(0, -t) ** 2) for t in ((1, 0.5, 0, -0.35, -0.8) if end else ())] or [(x + reach * t, s * 0.056, TALL - 0.052) for t in (-0.9, 0, 0.9)]
        h.pipe('iron', line, 0.0075, 6)
    for x in (-long_ / 2 + 0.47, long_ / 2 - 0.47):
        if seat is None or abs(x - seat) > 0.36:      # 吊り上げるための鉄の輪
            h.pipe('iron', [(x + a, 0, TALL + z) for a, z in ((-0.062, -0.03), (-0.056, 0.042), (-0.03, 0.066), (0.03, 0.066), (0.056, 0.042), (0.062, -0.03))], 0.008, 6)
    for x in (-long_ * 0.3, long_ * 0.3):
        h.box('dark', (x - 0.17, -0.309, 0), (x + 0.17, 0.309, 0.07), 0)
    for x in (-long_ / 2, long_ / 2):                 # となりの柵とかみ合う、縦の溝
        h.box('dark', (x - 0.002, -0.035, 0.10), (x + 0.002, 0.035, 0.62), 0)
