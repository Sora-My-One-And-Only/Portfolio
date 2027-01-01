"""
バイオハザード RE:4 の世界の、アタッシュケース：下の皿（re-tray）と、ふた（re-lid）。
木枠に、ろう引きの革を張って縁を巻き、馬の鞍と同じ縫い方で留めてある。まわりは真鍮の細い帯と角の当て金、中は暗い毛織りの布。
作品と持ち物を並べる底は静かにしておき、細かい作りは、縁・ちょうつがい・ふたの裏に集める。

座標：奥の縁（ちょうつがいの軸）が y = 0・z = 0、手前へ 0.582、底の布が z = -0.088。サイト（src/lib/stage/rescue/case.ts）は、この数に合わせて、升目と持ち物を置く。
ふたは、閉じた形（天が z = 0.064）で作り、サイトの側で、奥の縁を軸に AJAR だけ開く。

使い方: blender -b --factory-startup -P scripts/scenes/make_case.py -- [tray] [lid]
できたら: node scripts/pack-models.mjs rescue
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from heap import Heap, R, S, T, TAU  # noqa: E402
from kit import arguments, start  # noqa: E402
from leatherwork import Track, flap, line, screw, stitches, sweep, wear  # noqa: E402

# 外まわり（半分の幅・半分の奥行き・角の丸み）と、ふたの開く角度
X, Y, TURN, AJAR = 0.456, 0.291, 0.040, math.degrees(2.3)
RIM = Track(X, Y, TURN, (0, -Y))
CORNERS = [RIM.corner(k) for k in range(4)]
FLOOR, ROOF = 0.088, 0.056


def skins(h):
    h.skin('hide', 'saddle_leather', 0.30, (0.92, 0.92, 0.92), 1.0, bump=1.1, vary=0.03)
    h.skin('strap', 'saddle_leather', 0.20, (0.60, 0.56, 0.55), 1.0, bump=1.1, vary=0.05)
    h.skin('felt', 'wool_felt', 0.16, (0.062, 0.070, 0.054), 1.0, bump=0.8, vary=0.0)
    h.skin('trim', 'aged_brass', 0.12, (1.0, 0.96, 0.86), 0.95, 1.0, vary=0.06)
    h.skin('thread', None, tint=(0.40, 0.29, 0.155), rough=0.72, vary=0.12)
    h.skin('steel', None, tint=(0.34, 0.34, 0.35), rough=0.34, metal=1.0, vary=0.1)
    h.skin('copper', None, tint=(0.52, 0.235, 0.12), rough=0.30, metal=1.0, vary=0.06)
    h.skin('wood', 'wood_table_worn', 0.16, (0.42, 0.28, 0.19), 0.8, vary=0.08)
    h.skin('dark', None, tint=(0.010, 0.008, 0.007), rough=1.0, vary=0)
    # 革に押した金箔と、底の布に押した升目の筋
    h.skin('foil', 'aged_brass', 0.12, (1.0, 0.94, 0.80), 0.85, 1.0, vary=0, thin=True)
    h.skin('seam', None, tint=(0.17, 0.155, 0.115), rough=0.95, vary=0, thin=True)


def shell(h, deep, floor, busy):
    """革を張った箱（上が開いている）。deep は外側の深さ、floor は中の布までの深さ。busy は、金具があって縫い目の見えない所"""
    stops = RIM.stops()
    # 外の革：下から上がって、縁を巻きこみ、真鍮の帯の溝へ入る
    hide = [(0.020, -deep), (0.008, -deep + 0.002), (0.002, -deep + 0.008), (0, -deep + 0.018), (0, -0.0300), (0, -0.0120), (-0.0012, -0.0080), (-0.0018, -0.0045), (-0.0012, -0.0014), (0.0008, 0.0004), (0.0040, 0.0010), (0.0072, 0.0004), (0.0084, -0.0012), (0.0086, -0.0040)]
    sweep(h, 'hide', RIM, hide, stops, tone=wear(h, RIM, [0, 0.2, 0.5, 0.1, 0, 0.1, 0.5, 0.9, 1.0, 0.7, 0.35, 0.3, 0.2, 0]))
    # 閉じたときに、ふたと重なる真鍮の帯
    sweep(h, 'trim', RIM, [(0.0086, -0.0040), (0.0086, 0.0034), (0.0091, 0.0042), (0.0105, 0.0042), (0.0110, 0.0034), (0.0110, -0.0040)], stops, tone=wear(h, RIM, [0, 0.5, 1, 1, 0.5, 0], low=0.86))
    # 内側を押さえる、革のふち
    bound = [(0.0110, -0.0030), (0.0114, -0.0006), (0.0128, 0.0003), (0.0174, 0.0003), (0.0190, -0.0007), (0.0197, -0.0026), (0.0199, -0.0160), (0.0190, -0.0172)]
    sweep(h, 'strap', RIM, bound, stops, tone=wear(h, RIM, [0, 0.4, 0.8, 0.5, 0.9, 0.6, 0.1, 0.3]))
    sweep(h, 'felt', RIM, [(0.0188, -0.0150), (0.0204, -0.0240), (0.0210, -floor * 0.55), (0.0216, -floor + 0.016), (0.0234, -floor + 0.0085), (0.0274, -floor + 0.0022), (0.0330, -floor), (0.0396, -floor)], stops)
    stitches(h, RIM, 0.0046, 0.0009, busy)
    stitches(h, RIM, 0.0152, 0.0003, busy)
    # 底の隅に回した、革の丸ひも
    h.pipe('strap', [RIM.seat(s, 0.0292, -floor + 0.0026) for s in stops], 0.0019, 6, True)
    # 底の布。陰りがなめらかに付くよう、隅ほど細かく分ける
    reach = np.array([0, 0.012, 0.030, 0.055, 0.090])
    cuts = lambda half: np.concatenate([-half + reach, np.linspace(-half + 0.090, half - 0.090, 7)[1:-1], (half - reach)[::-1]])
    xs, ys = cuts(X - 0.0396), cuts(Y - 0.0396) - Y
    spots = [(x, y, -floor) for y in ys for x in xs]
    n = len(xs)
    h.add('felt', spots, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], None, False, None, [p[:2] for p in spots])


# 底の升目（横 16・縦 10）の、左右の端と、奥・手前の端。case.ts の GRID と同じ（向こうの z は、ここの -y）
SIDE, FAR, NEAR = 0.405, -0.041, -0.541


def grid(h, floor):
    """底の布に押した、升目の筋。影になる所では、布と一緒に沈む"""
    half, along = 0.00055, np.linspace(0, 1, 13)

    def rule(a, b, across):
        line_ = np.array(a) + np.outer(along, np.array(b) - np.array(a))
        spots = [(*p, -floor + 0.0005) for off in (-half, half) for p in line_ + np.array(across) * off]
        n = len(along)
        h.add('seam', spots, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
    for x in np.linspace(-SIDE, SIDE, 17):
        rule((x, FAR), (x, NEAR), (1, 0))
    for y in np.linspace(FAR, NEAR, 11):
        rule((-SIDE, y), (SIDE, y), (0, 1))


def guard(h, middle, reach=0.062):
    """角の当て金。縁を巻いた革に沿わせ、3 つの鋲で留める"""
    line_ = np.array([(-0.0010, -0.0340), (-0.0010, -0.0110), (-0.0023, -0.0078), (-0.0028, -0.0044), (-0.0021, -0.0007), (0.0004, 0.0013), (0.0040, 0.0019), (0.0067, 0.0014), (0.0078, 0.0004)])
    inner = line_ + np.array([0.0013, 0]) * (line_[:, 1:] < -0.0005) - np.array([0, 0.0013]) * (line_[:, 1:] >= -0.0005)
    stops = RIM.stops(middle - reach, middle + reach, 0.016, 14)
    # 両端は、革の面まで折り下げて、板の厚みを見せる
    rows = [inner, *[line_] * len(stops), inner]
    stops = [stops[0], *stops, stops[-1]]
    sweep(h, 'trim', RIM, rows, stops, False, wear(h, RIM, [0.6, 0.1, 0.3, 0.8, 1, 0.8, 0.4, 0.7, 0.8], low=0.80))
    for s in (middle - reach + 0.009, middle, middle + reach - 0.009):
        with h.at(T(*RIM.seat(s, 0.0034, 0.0017))):
            h.lathe('trim', [(0.0030, -0.0002), (0.0029, 0.0006), (0.0022, 0.0013), (0.0011, 0.0017), (0, 0.0018)], 12, 1.15)


def hinge(h, x, mine):
    """ちょうつがいの片側。mine は、こちら側に付いている筒の番号（軸は y = 0・z = 0）"""
    wide, part = 0.084, 0.084 / 5
    for k in mine:
        a, b, r = x - wide / 2 + part * k + 0.0003, x - wide / 2 + part * (k + 1) - 0.0003, 0.0043
        with h.at(T(0, 0, 0.0008), R('Y', 90)):
            h.lathe('trim', [(0, a), (r - 0.0006, a), (r, a + 0.0006), (r, b - 0.0006), (r - 0.0006, b), (0, b)], 16)
    h.box('trim', (x - wide / 2, -0.0108, 0.0006), (x + wide / 2, -0.0026, 0.0026), 0.0006)
    for dx in (-0.031, 0, 0.031):
        with h.at(T(x + dx, -0.0068, 0.0025)):
            screw(h, 0.0023, 35 + dx * 2100)


def arm(h, x, a, b, wide=0.0085, thick=0.0016):
    """ふたを支える、真鍮の腕の 1 本。a と b は（y, z）"""
    way = math.atan2(b[1] - a[1], b[0] - a[0])
    long_ = math.hypot(b[0] - a[0], b[1] - a[1])
    r, n = wide / 2, 7
    half = lambda mid, first: [(mid + r * math.cos(first + math.pi * i / n), r * math.sin(first + math.pi * i / n)) for i in range(n + 1)]
    waist = [(long_ * 0.72, r * 0.72), (long_ * 0.28, r * 0.72)]
    outline = half(long_, -math.pi / 2) + waist + half(0, math.pi / 2) + [(u, -v) for u, v in waist[::-1]]
    # 腕の長い向きを x、厚みの向きを -y に寝かせて、y–z の面に立てる
    with h.at(T(x, a[0], a[1]), R('Z', 90), R('Y', -math.degrees(way)), T(0, thick / 2, 0)):
        h.prism('trim', outline, thick, round_=0.0003)


def pin(h, x, y, z, side, r=0.0040):
    """腕を留める、平たい鋲。side は、向いている側（±1）"""
    with h.at(T(x, y, z), R('Y', 90 * side)):
        h.lathe('trim', [(r * 0.55, -0.0050), (r * 0.55, 0), (r, 0), (r, 0.0008), (r * 0.7, 0.0014), (0, 0.0016)], 14, 1.1)


# ふたを支える腕の、皿の側とふたの側の付け根（奥の縁からの長さ・縁からの深さ）
FOOT = (0.175, 0.020)


def bracket(h, x, side):
    """腕の付け根の、当て板"""
    y, z = -FOOT[0], -FOOT[1]
    h.box('trim', (x, y - 0.015, z - 0.009), (x + side * 0.0016, y + 0.015, z + 0.009), 0.0007)
    for dy in (-0.0108, 0.0108):
        with h.at(T(x + side * 0.0014, y + dy, z), R('Y', 90 * side)):
            screw(h, 0.0019, dy * 9000)


def arms(h):
    """ふたを支える腕：開ききって、まっすぐに伸びている"""
    turn = math.radians(AJAR)
    top = (FOOT[1] * math.sin(turn) - FOOT[0] * math.cos(turn), FOOT[0] * math.sin(turn) + FOOT[1] * math.cos(turn))
    low = (-FOOT[0], -FOOT[1])
    mid = ((low[0] + top[0]) / 2, (low[1] + top[1]) / 2)
    for side in (-1, 1):
        wall = side * (X - 0.0206)
        bracket(h, wall, -side)
        arm(h, wall - side * 0.0042, low, mid)
        arm(h, wall - side * 0.0060, mid, top)
        for (y, z), off in ((low, 0.0050), (mid, 0.0068), (top, 0.0068)):
            pin(h, wall - side * off, y, z, -side)


def tray(name='re-tray', open_=True):
    """下の皿。open_ は、ふたを支える腕を付けるか（ふたのない写真では、付けない）"""
    h = Heap(7)
    skins(h)
    hinges, latches = (-0.300, 0.300), (-0.255, 0.255)
    busy = [(c - 0.064, c + 0.064) for c in CORNERS] + [RIM.span(x - 0.044, x + 0.044, True) for x in hinges] + [RIM.span(x - 0.033, x + 0.033, False) for x in latches]
    shell(h, 0.132, FLOOR, busy)
    grid(h, FLOOR)
    for middle in CORNERS:
        guard(h, middle)
    for x in hinges:
        hinge(h, x, (0, 2, 4))
    if open_:
        arms(h)
    # 手前の錠前：縁の受け板と、外に出た箱
    for x in latches:
        h.box('trim', (x - 0.031, -2 * Y - 0.0006, 0.0004), (x + 0.031, -2 * Y + 0.0078, 0.0024), 0.0006)
        h.box('dark', (x - 0.012, -2 * Y + 0.0022, 0.0010), (x + 0.012, -2 * Y + 0.0048, 0.0026), 0)
        for dx in (-0.0235, 0.0235):
            with h.at(T(x + dx, -2 * Y + 0.0036, 0.0023)):
                screw(h, 0.0021, dx * 5000)
        h.box('trim', (x - 0.030, -2 * Y - 0.0095, -0.046), (x + 0.030, -2 * Y + 0.001, -0.0060), 0.0022)
        h.box('steel', (x - 0.010, -2 * Y - 0.0135, -0.034), (x + 0.010, -2 * Y - 0.008, -0.020), 0.0016)
    handle(h)
    h.send(name, 0.11, 0.75, None, views=((0, 60), (25, 35)), samples=64, size=1100)
    return h


def handle(h):
    """持ち手：綿を巻いて革でくるみ、内側で縫い合わせてある"""
    front = -2 * Y
    for x in (-0.078, 0.078):
        h.box('trim', (x - 0.014, front - 0.0050, -0.080), (x + 0.014, front + 0.001, -0.046), 0.0022)
        for dx, dz in ((-0.0095, -0.0755), (0.0095, -0.0755), (-0.0095, -0.0505), (0.0095, -0.0505)):
            with h.at(T(x + dx, front - 0.0048, dz), R('X', 90)):
                screw(h, 0.0018, dz * 7000)
        ring = [(x, front - 0.0110 + 0.0100 * math.cos(a), -0.063 + 0.0100 * math.sin(a)) for a in np.arange(20) / 20 * TAU]
        h.pipe('trim', ring, 0.0024, 8, True)
    knots = np.array([(-0.0790, -0.0190), (-0.0745, -0.0290), (-0.0600, -0.0390), (-0.0300, -0.0440), (0.0300, -0.0440), (0.0600, -0.0390), (0.0745, -0.0290), (0.0790, -0.0190)])
    path = line(knots, 30)
    fat = [0.0052 + 0.0062 * math.sin(math.pi * i / (len(path) - 1)) ** 0.7 for i in range(len(path))]
    h.pipe('hide', [(x, front + y, -0.063) for x, y in path], fat, 14, tone=1.05)
    sewn = [(path[i], path[i + 1], fat[i]) for i in range(3, len(path) - 4)]
    for (x0, y0), (x1, y1), r in sewn:
        h.pipe('thread', [(x0, front + y0, -0.063 + r * 0.93), ((x0 + x1) / 2, front + (y0 + y1) / 2, -0.063 + r * 1.07), (x0 * 0.3 + x1 * 0.7, front + y0 * 0.3 + y1 * 0.7, -0.063 + r * 0.93)], 0.0006, 4)


def lid():
    h = Heap(11)
    skins(h)
    hinges = (-0.300, 0.300)
    # 皿と同じ箱を、裏返してかぶせる。奥と手前が入れ替わるので、縫い目を抜く所も、手前の側で数える
    with h.at(T(0, -2 * Y, 0), R('X', 180)):
        # 開いたふたは、軸から 0.26 m より先が画面に入らないので、そこは縫い目を省く
        seen = RIM.marks[2] + 0.26 - TURN
        shell(h, 0.064, ROOF, [(c - 0.064, c + 0.064) for c in CORNERS] + [RIM.span(x - 0.044, x + 0.044, False) for x in hinges] + [(seen, RIM.long - seen)])
        for middle in CORNERS:
            guard(h, middle)
    with h.at(S(1, 1, -1)):
        for x in hinges:
            hinge(h, x, (1, 3))
        for side in (-1, 1):
            bracket(h, side * (X - 0.0206), -side)
    # ここから先は、ふたの裏を正面から見た座標：a が右、b が奥の縁から上、c が手前（布の面が 0）
    with h.at(T(0, 0, ROOF), R('X', 180)):
        flap(h, 'felt', (-0.420, 0.036), (0.420, 0.546), 0.022, 0, 0.0040, 0.0035, 0.0030, 0.035)
        around = Track(0.420, 0.255, 0.022, (0, 0.291))
        h.pipe('strap', [around.seat(s, -0.0008, 0.0016) for s in around.stops()], 0.0021, 6, True)
        pocket(h)
        rounds(h)
        tools(h)
    h.send('re-lid', 0.11, 0.75, None, views=((0, -60), (25, -35)), samples=64, size=1100)
    return h


def pocket(h):
    """じゃばらの物入れ。ふたの革に、兔の金箔が押してある"""
    a0, a1, b0, b1 = -0.392, -0.036, 0.052, 0.232
    for k, inset in enumerate((0, 0.0035)):
        flap(h, 'strap', (a0 + inset, b0 + inset), (a1 - inset, b1), 0.016, 0.003 + k * 0.0045, 0.0082 + k * 0.0045, 0.0018, 0, 0.05, tone=0.7)
    front = flap(h, 'hide', (a0 - 0.001, b0 - 0.001), (a1 + 0.001, b1), 0.016, 0.0115, 0.0140, 0.0012, 0.0050, 0.022, tone=0.92)
    stitches(h, Track((a1 - a0) / 2, (b1 - b0) / 2, 0.016, ((a0 + a1) / 2, (b0 + b1) / 2)), 0.006, front(0.007))
    # かぶせ：下の縁は、真ん中ほど長い
    half, mid, low = (a1 - a0) / 2 + 0.004, (a0 + a1) / 2, 0.130
    bow = lambda a, b: (a, b - 0.024 * max(0, 1 - ((a - mid) / half) ** 2) ** 0.8 * min(1, max(0, (b1 + 0.006 - b) / (b1 + 0.006 - low))))
    cover = flap(h, 'hide', (mid - half, low), (mid + half, b1 + 0.006), 0.020, 0.0165, 0.0190, 0.0012, 0.0045, 0.018, warp=bow, tone=1.0)
    stitches(h, Track(half, (b1 + 0.006 - low) / 2, 0.020, (mid, (b1 + 0.006 + low) / 2)), 0.006, cover(0.006), warp=bow)
    rabbit(h, mid, 0.183, cover(1) + 0.0001, 0.036)
    # 留め具
    with h.at(T(mid, 0.1185, cover(0.0125) - 0.0004)):
        h.lathe('trim', [(0.0092, 0), (0.0092, 0.0012), (0.0082, 0.0020), (0.0060, 0.0023), (0.0052, 0.0052), (0.0040, 0.0060), (0, 0.0062)], 26)
        h.box('trim', (-0.0078, -0.0019, 0.0056), (0.0078, 0.0019, 0.0092), 0.0009)


def rabbit(h, a, b, c, size):
    """金箔の兔：丸い顔、片方だけ折れた耳、× の目。こすれて、ところどころ薄い"""
    def blob(rx, ry, x, y, turn, lift=0.0):
        spots = [(x + k * (math.cos(t) * rx * math.cos(turn) - math.sin(t) * ry * math.sin(turn)), y + k * (math.cos(t) * rx * math.sin(turn) + math.sin(t) * ry * math.cos(turn))) for k in (1, 0.66, 0.33) for t in np.arange(30) / 30 * TAU]
        faces = [(r * 30 + i, r * 30 + (i + 1) % 30, (r + 1) * 30 + (i + 1) % 30, (r + 1) * 30 + i) for r in range(2) for i in range(30)] + [tuple(range(60, 90))]
        put(spots, faces, 'foil', lift)

    def put(spots, faces, key, lift):
        tone = np.array([[0.92 + 0.30 * math.sin(x * 5.1 + y * 3.3 + 1) * math.sin(y * 6.7 - x * 2)] * 3 for x, y in spots]) if key == 'foil' else 0.6
        h.add(key, [(a + x * size, b + y * size, c + lift) for x, y in spots], faces, None, True, tone, [(x * size, y * size) for x, y in spots])
    blob(0.50, 0.40, 0, -0.30, 0)
    blob(0.135, 0.42, 0.24, 0.42, -0.20, 0.00005)
    blob(0.135, 0.30, -0.27, 0.30, 0.22, 0.0001)
    blob(0.125, 0.22, -0.46, 0.44, 1.15, 0.00015)
    for x in (-0.20, 0.20):
        for turn in (45, -45):
            c_, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
            put([(x + p * c_ - q * s, -0.28 + p * s + q * c_) for p, q in ((-0.115, -0.028), (0.115, -0.028), (0.115, 0.028), (-0.115, 0.028))], [(0, 1, 2, 3)], 'strap', 0.0004)


def rounds(h):
    """弾を差す革の輪。残りは、あと 3 発しかない"""
    count, gap, a0, b0, b1 = 12, 0.0295, 0.036, 0.064, 0.108
    steps = np.arange(-0.5, 0.5, 1 / 9)
    us = np.array([(k + 0.5 + t) * gap for k in range(count) for t in steps] + [count * gap])
    hump = np.sqrt(np.clip(1 - (((us / gap) % 1 - 0.5) * gap / 0.0082) ** 2, 0, 1))
    high = 0.0060 + 0.0108 * hump
    vs, lift = [b0, b0, b0 + 0.0015, (b0 + b1) / 2, b1 - 0.0015, b1, b1], [0, -0.0010, 0, 0.0003, 0, -0.0010, 0]
    spots = [(a0 + u, v, 0.003 if k in (0, 6) else c + lift[k]) for k, v in enumerate(vs) for u, c in zip(us, high)]
    n = len(us)
    h.add('strap', spots, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(6) for i in range(n - 1)], None, False, 1.25, [(p[0], p[1]) for p in spots])
    for k in range(count + 1):
        for b in np.arange(b0 + 0.005, b1 - 0.004, 0.0078):
            h.pipe('thread', [(a0 + k * gap, b, 0.0058), (a0 + k * gap, b + 0.0022, 0.0068), (a0 + k * gap, b + 0.0044, 0.0058)], 0.0006, 4)
    for k in (0, 1, 4):
        with h.at(T(a0 + (k + 0.5) * gap, 0.046 + 0.004 * (k % 3), 0.0096), R('X', -90)):
            h.lathe('trim', [(0, 0), (0.0060, 0), (0.0063, 0.0004), (0.0063, 0.0015), (0.0054, 0.0022), (0.0054, 0.0034), (0.0062, 0.0044), (0.0058, 0.0490), (0.0045, 0.0545), (0.0044, 0.0630), (0.0040, 0.0631)], 18, 1.25)
            h.lathe('copper', [(0.0040, 0.0625), (0.0040, 0.0700), (0.0034, 0.0775), (0.0021, 0.0832), (0.0008, 0.0856), (0, 0.0858)], 16)


def tools(h):
    """手入れの道具：洗い矢（木の柄・鉄の棒・真鍮のたわし）と、ねじ回し"""
    with h.at(T(0.046, 0.158, 0.0105), R('Y', 90)):
        h.lathe('wood', [(0, 0), (0.0052, 0.0004), (0.0068, 0.0030), (0.0060, 0.0140), (0.0066, 0.0420), (0.0070, 0.0600), (0.0058, 0.0690), (0.0044, 0.0730)], 16)
        h.lathe('trim', [(0.0048, 0.0720), (0.0048, 0.0800), (0.0030, 0.0812)], 14)
        h.lathe('steel', [(0.0024, 0.0800), (0.0024, 0.2850)], 10)
        h.lathe('trim', [(0.0026, 0.2850), (0.0034, 0.2856), (0.0034, 0.2920), *[(0.0044 + 0.0016 * (i % 2), 0.2930 + i * 0.0016) for i in range(22)], (0.0020, 0.3290), (0, 0.3300)], 14, 0.9)
    with h.at(T(0.088, 0.188, 0.0095), R('Y', 90)):
        h.lathe('wood', [(0, 0), (0.0060, 0.0006), (0.0076, 0.0050), (0.0066, 0.0180), (0.0074, 0.0420), (0.0076, 0.0560), (0.0050, 0.0660)], 16, 0.8)
        h.lathe('steel', [(0.0046, 0.0650), (0.0046, 0.0720), (0.0026, 0.0740), (0.0026, 0.1640), (0.0032, 0.1700), (0.0030, 0.1790), (0, 0.1792)], 10)
    for a in (0.142, 0.226):
        h.pipe('strap', [(a, 0.140, 0.0045), (a, 0.1465, 0.0060), (a, 0.1520, 0.0140), (a, 0.1580, 0.0160), (a, 0.1640, 0.0140), (a, 0.1730, 0.0070), (a, 0.1820, 0.0120), (a, 0.1880, 0.0146), (a, 0.1940, 0.0120), (a, 0.2000, 0.0060), (a, 0.2065, 0.0045)], 0.0065, 8, flat=(1, 0.17), tone=1.2)
        for b in (0.1430, 0.1730, 0.2035):
            with h.at(T(a, b, 0.0060 if b != 0.1730 else 0.0080)):
                h.lathe('trim', [(0.0030, 0), (0.0028, 0.0007), (0.0016, 0.0013), (0, 0.0015)], 12)


if __name__ == '__main__':
    for name in arguments() or ('tray', 'lid'):
        start()
        {'tray': tray, 'lid': lid}[name]()
