"""
2077 の大通りに張り出す看板：縦の看板 8 枚（1.6 × 6.4 m）と、小さな看板 7 枚（1.6 m 四方）・提灯。
箱・ネオン管・光る板を、ほんとうに組んで、ほんとうに光らせる（管の光が、うしろの板に落ちる）。写すのは cyber_things.py。
店の名前は、どれも架空のもの。並びを変えたら、ページの側（src/lib/scene/cyber-town.ts の SIGNS）の色も合わせる
"""
import math

import numpy as np

from cyber_heap import Heap

WIDE, TALL = 1.6, 6.4


def frame(w: Heap, mat, x0, x1, z0, z1, y=0.0, edge=0.05, deep=0.3):
    """看板の箱。うしろの板と、まわりの枠と、四隅の留め具"""
    w.box('panel', (x0, y + 0.06, z0), (x1, y + deep, z1), 0.02)
    # 板の継ぎ目
    w.boxes('steel', [(x0, y + 0.045, z0 + (z1 - z0) * k / 4 - 0.008) for k in (1, 2, 3)], [(x1, y + 0.07, z0 + (z1 - z0) * k / 4 + 0.008) for k in (1, 2, 3)], 0.004)
    for x in (x0 + edge * 0.5, x1 - edge * 0.5):
        for z in (z0 + edge * 0.5, z1 - edge * 0.5, (z0 + z1) / 2):
            w.disc('zinc', x, z, 0.022, [(0, y), (0.006, y - 0.02)])
    w.boxes(mat, [(x0, y, z0), (x0, y, z1 - edge), (x0, y, z0), (x1 - edge, y, z0)], [(x1, y + 0.08, z0 + edge), (x1, y + 0.08, z1), (x0 + edge, y + 0.08, z1), (x1, y + 0.08, z1)], 0.012)


def lit(w: Heap, mat, rect, r, y, tubes=2, dirt=1.0):
    """中から照らした、乳白色の板。うしろの管のある所が明るく、縁と、ほこりのたまる下の隅が暗い。明るさは、点ごとの濃さ（tone）に書く"""
    x0, x1, z0, z1 = rect
    half, tall = (x1 - x0) / 2, (z1 - z0) / 2
    across, up = np.linspace(-1, 1, 19), np.linspace(-1, 1, 33)
    points, tone = [], []
    for v in up:
        over = max(0.0, abs(v) * tall - (tall - r))
        wide = half - r + math.sqrt(max(0.0, r * r - over * over))
        for u in across:
            points.append(((x0 + x1) / 2 + u * wide, y, (z0 + z1) / 2 + v * tall))
            glow = sum(math.exp(-((u - (2 * k + 1 - tubes) / tubes) * tubes * 0.95) ** 2) for k in range(tubes))
            end = min(1.0, (1 - abs(v)) * tall / 0.28)
            dust = dirt * max(0.0, 1 - (v + 1) * tall / 0.55) * (0.35 + 0.65 * abs(u) ** 2)
            tone.append((0.60 + 0.42 * min(1.0, glow)) * (0.66 + 0.34 * math.sqrt(end)) * (1 - 0.5 * dust))
    w.grid(mat, np.array(points).reshape(len(up), len(across), 3), tone)


def border(w: Heap, mat, x0, x1, z0, z1, y=-0.02, r=0.018, bend=0.12):
    """枠に沿って、ひと回りする管"""
    w.tube(mat, [((x0 + x1) / 2, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1), (x0, y, z0), ((x0 + x1) / 2, y, z0)], r, 7, bend)


def bulbs(w: Heap, mat, x0, x1, z0, z1, gap=0.16, r=0.035, y=-0.03):
    """枠に並ぶ、電球"""
    nx, nz = round((x1 - x0) / gap), round((z1 - z0) / gap)
    spots = [(x0 + (x1 - x0) * k / nx, z) for k in range(nx + 1) for z in (z0, z1)] + [(x, z0 + (z1 - z0) * k / nz) for k in range(1, nz) for x in (x0, x1)]
    for k, (x, z) in enumerate(spots):
        # ところどころ、切れたままの球
        w.disc('zinc' if k % 13 == 5 else mat, x, z, r, [(0, y + 0.03), (0.004, y), (r * 0.5, y - r * 0.6)], smooth=True)


def ears(x, z, big, lean=0.18):
    """うさぎの頭の輪郭（ひと筆の管）"""
    head = [(x + 0.30 * big * math.sin(t), z + 0.27 * big * math.cos(t)) for t in np.linspace(0.62, math.tau - 0.62, 22)]
    def ear(side, tilt, tall):
        base = np.array((x + side * 0.13 * big, z + 0.22 * big))
        way = np.array((math.sin(tilt), math.cos(tilt)))
        out = np.array((way[1], -way[0]))
        return [tuple(base + way * tall * big * t + out * 0.10 * big * math.sin(math.pi * (0.12 + 0.88 * t)) * s) for s, ts in ((-1, np.linspace(0, 1, 9)), (1, np.linspace(1, 0, 9)[1:])) for t in ts]
    return head + ear(-1, -lean, 0.66) + ear(1, lean * 1.5, 0.60) + head[:1]


def lines(w: Heap, mat, points, y=-0.03, r=0.02, bend=0.0):
    w.tube(mat, [(x, y, z) for x, z in points], r, 7, bend)


def ramen(w, font):
    frame(w, 'red', 0.05, 1.55, 0.08, 6.32, edge=0.09)
    lit(w, 'cream', (0.14, 1.46, 0.17, 6.23), 0.0, 0.03)
    # どんぶりと、湯気
    w.prism('scarlet', [(0.80 + 0.46 * math.cos(t), 5.36 + 0.46 * math.sin(t)) for t in np.linspace(math.pi, math.tau, 16)], -0.03, 0.02, 'y')
    w.box('scarlet', (0.30, -0.03, 5.38), (1.30, 0.02, 5.46), 0.01)
    w.box('scarlet', (0.60, -0.03, 4.82), (1.0, 0.02, 4.92), 0.01)
    for k in range(3):
        lines(w, 'scarlet', [(0.55 + 0.25 * k + 0.05 * math.sin(t * 5 + k), 5.56 + 0.42 * t) for t in np.linspace(0, 1, 10)], -0.01, 0.028)
    for word, z in (('ラ', 4.06), ('メ', 1.86), ('ン', 0.80)):
        w.text('scarlet', word, 0.80, z, -0.02, 1.22, 0.03, font, 0.018)
    w.box('scarlet', (0.725, -0.05, 2.46), (0.875, 0.01, 3.42), 0.05)


def rabbit_bar(w, font):
    frame(w, 'steel', 0.05, 1.55, 0.08, 6.32)
    border(w, 'pink', 0.17, 1.43, 0.2, 6.2)
    border(w, 'pink', 0.23, 1.37, 0.26, 6.14, r=0.009)
    # 月と、うさぎ
    lines(w, 'amber', [(0.80 + 0.50 * math.cos(t), 5.18 + 0.50 * math.sin(t)) for t in np.linspace(-0.4, math.pi * 1.45, 30)], 0.03, 0.016)
    lines(w, 'pink', ears(0.78, 5.02, 1.05), -0.03, 0.026)
    for x in (0.67, 0.89):
        lines(w, 'cyan', [(x + 0.035 * math.cos(t), 5.06 + 0.045 * math.sin(t)) for t in np.linspace(0, math.tau, 9)], -0.03, 0.014)
    for word, z in (('B', 3.72), ('A', 2.72), ('R', 1.72)):
        w.script('cyan', word, 0.80, z, -0.03, 1.10, 0.021, font, 0.010)
    # カクテルのグラス
    lines(w, 'amber', [(0.46, 1.14), (1.14, 1.14), (0.80, 0.78), (0.46, 1.14)], -0.03, 0.017)
    lines(w, 'amber', [(0.80, 0.78), (0.80, 0.42), (0.58, 0.40), (1.02, 0.40)], -0.03, 0.017)


def hotel(w, font):
    frame(w, 'cloth-b', 0.05, 1.55, 0.08, 6.32, edge=0.07)
    bulbs(w, 'warm', 0.15, 1.45, 0.18, 6.22)
    for k, word in enumerate('HOTEL'):
        z = 5.48 - 0.98 * k
        w.text('scarlet', word, 0.80, z, 0.0, 1.14, 0.06, font, 0.030)
        w.script('warm', word, 0.80, z, -0.075, 1.14, 0.011, font, -0.018)
    # 入口を指す矢印
    lines(w, 'amber', [(1.22, 0.66), (0.42, 0.66), (0.64, 0.86), (0.42, 0.66), (0.64, 0.46)], -0.04, 0.028)


def denno(w, font):
    w.prism('panel', [(0.05, 0.42), (0.40, 0.08), (1.55, 0.08), (1.55, 5.98), (1.20, 6.32), (0.05, 6.32)], 0.06, 0.3, 'y')
    lines(w, 'yellow', [(0.8, 0.14), (1.49, 0.14), (1.49, 5.95), (1.18, 6.26), (0.11, 6.26), (0.11, 0.45), (0.42, 0.14), (0.8, 0.14)], 0.02, 0.020)
    for word, z in (('電', 5.20), ('脳', 3.98), ('街', 2.76)):
        w.text('yellow', word, 0.80, z, 0.0, 1.24, 0.05, font, 0.012)
    # 基板の線
    for k in range(7):
        x = 0.28 + 0.17 * k
        lines(w, 'cyan', [(x, 1.98 - 0.05 * (k % 3)), (x, 1.52 - 0.06 * (k % 2)), (x + (0.08 if k % 2 else -0.06), 1.30), (x + (0.08 if k % 2 else -0.06), 1.12)], 0.0, 0.010)
        w.disc('cyan', x, 1.98 - 0.05 * (k % 3), 0.03, [(0, 0.02), (0, -0.01)])
    w.text('cyan', 'SECTOR 8', 0.80, 0.90, 0.0, 0.27, 0.01, font, 0.004)
    for k in range(7):
        w.prism('yellow' if k % 2 else 'black', [(0.25 + 0.15 * k, 0.40), (0.40 + 0.15 * k, 0.40), (0.48 + 0.15 * k, 0.64), (0.33 + 0.15 * k, 0.64)], 0.0, 0.05, 'y')


def karaoke(w, font):
    w.box('steel', (0.70, 0.1, 0.1), (0.90, 0.28, 6.3), 0.02)
    # マイク
    w.disc('zinc', 0.80, 5.78, 0.36, [(0, 0.2), (0, 0.05), (0.05, -0.08), (0.15, -0.17), (0.27, -0.22)], smooth=True)
    for k in range(5):
        half = 0.35 * math.sqrt(1 - ((k - 2) / 2.7) ** 2)
        lines(w, 'pink', [(0.80 - half, 5.78 + (k - 2) * 0.13), (0.80 + half, 5.78 + (k - 2) * 0.13)], -0.26, 0.011)
        lines(w, 'pink', [(0.80 + (k - 2) * 0.13, 5.78 - half), (0.80 + (k - 2) * 0.13, 5.78 + half)], -0.26, 0.011)
    lines(w, 'pink', [(0.80 + 0.44 * math.cos(t), 5.78 + 0.44 * math.sin(t)) for t in np.linspace(0, math.tau, 30)], 0.0, 0.020)
    w.prism('zinc', [(0.64, 5.38), (0.96, 5.38), (0.90, 5.02), (0.70, 5.02)], -0.02, 0.2, 'y')
    for word, z, tile in (('カ', 4.30, 'tile-pink'), ('ラ', 3.18, 'tile-amber'), ('オ', 2.06, 'tile-green'), ('ケ', 0.94, 'tile-blue')):
        w.loft('steel', (0.18, 1.42, z - 0.53, z + 0.53), 0.16, [(0, 0.25), (0, 0.02)])
        lit(w, tile, (0.22, 1.38, z - 0.49, z + 0.49), 0.13, 0.0, 1)
        w.text('snow', word, 0.80, z, -0.04, 0.96, 0.02, font, 0.014)
    lines(w, 'pale-light', [(0.3, 0.24), (1.3, 0.24)], 0.0, 0.022)


def lantern(w, x, z, wide, tall, ribs, y=0.0):
    """赤い提灯。胴は、上下がすぼまり、横の骨ごとに、少しくびれる"""
    n, rows = 26, ribs * 4 + 1
    points, tone = [], []
    for t in np.linspace(0, 1, rows):
        crease = abs(math.cos(math.pi * ribs * t))
        r = wide / 2 * (0.62 + 0.38 * math.sin(math.pi * (0.10 + 0.80 * t)) ** 0.7) * (1 - 0.026 * crease ** 3)
        points.append([(x + r * math.sin(a), y + 0.1 - r * math.cos(a), z - tall / 2 + tall * t) for a in np.linspace(-math.pi / 2, math.pi / 2, n)])
        # 灯りは、胴の真ん中より少し下。骨の所は、紙が重なって暗い
        tone += [(0.42 + 0.58 * math.exp(-((t - 0.44) / 0.34) ** 2)) * (1 - 0.30 * crease ** 6)] * n
    w.grid('paper', points, tone)
    for s in (-1, 1):
        w.loft('black', (x - wide * 0.31, x + wide * 0.31, z + s * tall / 2 - 0.05 * wide, z + s * tall / 2 + 0.05 * wide), 0.03 * wide, [(0, y + 0.3), (0, y - wide * 0.4), (0.02, y - wide * 0.42)])


def tavern(w, font):
    w.box('steel', (0.77, 0.2, 0.05), (0.83, 0.28, 6.35), 0.01)
    w.prism('wood', [(0.02, 5.86), (1.58, 5.86), (1.30, 6.30), (0.30, 6.30)], -0.10, 0.3, 'y')
    lines(w, 'amber', [(0.06, 5.82), (1.54, 5.82)], -0.12, 0.020)
    lantern(w, 0.80, 3.55, 1.44, 4.3, 15)
    for word, z in (('酒', 4.30), ('場', 2.84)):
        w.text('soot', word, 0.80, z, -0.70, 1.26, 0.01, font, 0.018)
    for k in (0, 1):
        lantern(w, 0.42 + 0.76 * k, 0.72, 0.58, 0.80, 6)


def chemist(w, font):
    frame(w, 'white', 0.05, 1.55, 0.08, 6.32, edge=0.06)
    for grow, r, mat in ((0.0, 0.030, 'green'), (0.10, 0.016, 'green'), (0.20, 0.011, 'pale-light')):
        a, b = 0.20 + grow, 0.52 + grow * 0.65
        lines(w, mat, [(0.80 + p * 1.0, 5.36 + q) for p, q in ((0, b), (a, b), (a, a), (b, a), (b, -a), (a, -a), (a, -b), (-a, -b), (-a, -a), (-b, -a), (-b, a), (-a, a), (-a, b), (0, b))], -0.02, r)
    lit(w, 'tile-green', (0.18, 1.42, 2.64, 4.30), 0.0, 0.02)
    w.text('snow', '薬', 0.80, 3.47, -0.02, 1.26, 0.02, font, 0.010)
    w.script('green', '24', 0.80, 1.98, -0.03, 1.00, 0.020, font, 0.008)
    w.script('green', 'H', 0.80, 1.06, -0.03, 0.92, 0.020, font, 0.008)
    for k in range(6):
        w.box('green', (0.24 + 0.19 * k, 0.0, 0.32), (0.38 + 0.19 * k, 0.05, 0.40 + 0.05 * (k % 3)), 0.004)


def sora(w, font):
    frame(w, 'black', 0.05, 1.55, 0.08, 6.32, edge=0.03)
    border(w, 'violet', 0.12, 1.48, 0.15, 6.25, bend=0.3)
    six = [(0.80 + 0.58 * math.sin(k * math.pi / 3), 5.36 + 0.58 * math.cos(k * math.pi / 3)) for k in range(7)]
    lines(w, 'cyan', six + [six[1]], -0.02, 0.024)
    lines(w, 'pale-light', ears(0.78, 5.20, 0.86), -0.03, 0.022)
    for k, word in enumerate('SORA'):
        z = 4.12 - 0.98 * k
        w.text(('violet', 'indigo', 'azure', 'aqua')[k], word, 0.80, z, 0.0, 1.14, 0.05, font, 0.026)
        w.script('pale-light', word, 0.80, z, -0.065, 1.14, 0.009, font, -0.014)
    w.text('pale-light', 'STUDIO', 0.80, 0.44, 0.0, 0.31, 0.01, font, 0.004)


BLADES = (ramen, rabbit_bar, hotel, denno, karaoke, tavern, chemist, sora)


def disc_sign(w, rim, face):
    w.disc('steel', 0.8, 0.8, 0.76, [(0, 0.28), (0, 0.04), (0.04, 0.0)])
    lit(w, face, (0.13, 1.47, 0.13, 1.47), 0.67, -0.012, 1, 0.5)
    lines(w, rim, [(0.8 + 0.71 * math.cos(t), 0.8 + 0.71 * math.sin(t)) for t in np.linspace(0, math.tau + 0.1, 40)], -0.02, 0.018)


def moon_rabbit(w, font):
    disc_sign(w, 'warm', 'tile-red')
    w.text('snow', '兎', 0.80, 0.80, -0.03, 0.98, 0.02, font, 0.012)


def all_day(w, font):
    w.loft('panel', (0.06, 1.54, 0.30, 1.30), 0.16, [(0, 0.28), (0, 0.04), (0.02, 0.02)])
    border(w, 'cyan', 0.14, 1.46, 0.38, 1.22, bend=0.14)
    w.script('cyan', '24H', 0.80, 0.80, -0.03, 0.62, 0.018, font, 0.006)


def beer(w, font):
    w.disc('panel', 0.8, 0.8, 0.74, [(0, 0.28), (0, 0.06)])
    lines(w, 'amber', [(0.42, 1.04), (0.46, 0.28), (1.00, 0.28), (1.04, 1.04)], -0.02, 0.026)
    lines(w, 'amber', [(1.03, 0.90), (1.28, 0.86), (1.26, 0.50), (1.01, 0.46)], -0.02, 0.022, 0.12)
    lines(w, 'warm', [(0.38, 1.04), (0.40, 1.20), (0.56, 1.28), (0.72, 1.20), (0.88, 1.30), (1.04, 1.20), (1.08, 1.04), (0.38, 1.04)], -0.02, 0.024, 0.10)
    for x in (0.60, 0.74, 0.88):
        lines(w, 'amber', [(x, 0.40), (x, 0.90)], -0.02, 0.012)


def pointer(w, font):
    w.prism('panel', [(0.10, 0.82), (0.62, 0.24), (0.62, 0.52), (1.50, 0.52), (1.50, 1.12), (0.62, 1.12), (0.62, 1.40)], 0.05, 0.28, 'y')
    lines(w, 'pink', [(1.0, 0.58), (1.44, 0.58), (1.44, 1.06), (0.68, 1.06), (0.68, 1.27), (0.19, 0.82), (0.68, 0.37), (0.68, 0.58), (1.0, 0.58)], -0.01, 0.022)
    for k in range(3):
        lines(w, 'amber', [(1.18 - 0.24 * k, 0.96), (1.04 - 0.24 * k, 0.82), (1.18 - 0.24 * k, 0.68)], -0.01, 0.018)


def opened(w, font):
    w.loft('panel', (0.04, 1.56, 0.36, 1.24), 0.40, [(0, 0.28), (0, 0.05)])
    border(w, 'azure', 0.11, 1.49, 0.43, 1.17, bend=0.38, r=0.022)
    w.script('ember', 'OPEN', 0.80, 0.80, -0.02, 0.46, 0.016, font, 0.004)


def swirl(w, font):
    # なると
    n = 14
    rim = [(0.8 + (0.70 + 0.05 * math.cos(n * t)) * math.cos(t), 0.8 + (0.70 + 0.05 * math.cos(n * t)) * math.sin(t)) for t in np.linspace(0, math.tau, 113)[:-1]]
    w.prism('fishcake', rim, -0.01, 0.28, 'y')
    lines(w, 'pink', [(0.8 + 0.062 * t * math.cos(t), 0.8 + 0.062 * t * math.sin(t)) for t in np.linspace(0.6, 8.6, 60)], -0.02, 0.040)


def tea(w, font):
    six = [(0.8 + 0.74 * math.sin(k * math.pi / 3), 0.8 + 0.74 * math.cos(k * math.pi / 3)) for k in range(7)]
    w.prism('panel', six[:-1], 0.04, 0.28, 'y')
    small = [(0.8 + (x - 0.8) * 0.9, 0.8 + (z - 0.8) * 0.9) for x, z in six]
    lines(w, 'green', small + [small[1]], 0.0, 0.020)
    w.text('green', '茶', 0.80, 0.80, 0.0, 0.94, 0.03, font, 0.010)


def paper_lantern(w, font):
    # 右半分だけを使う（電線に吊るす提灯）
    lantern(w, 1.20, 1.08, 0.62, 0.72, 6)


BADGES = (moon_rabbit, all_day, beer, pointer, opened, swirl, tea, paper_lantern)
