"""
2077 の大通りの歩道に立つ人 8 人（1.2 × 2.4 m）と、路肩に置いた物 4 つ（2.4 m 四方）。写すのは cyber_things.py。
人は、傘やフードで顔の見えない、うしろか横を向いた影にする。明かりは、店の側（うしろ）から回りこむ
"""
import math

import numpy as np

from cyber_heap import Heap


def ring(x, z, wide, deep, y=0.0, n=14):
    """横に切った、胴まわりの輪。継ぎ目は、うしろに回す"""
    return [(x + wide / 2 * math.sin(a), y - deep / 2 * math.cos(a), z) for a in np.linspace(-math.pi, math.pi, n + 1)]


def body(w: Heap, mat, rows, y=0.0):
    """高さごとの太さ（z, 幅, 厚み, 横のずれ）を、下から上へつないだ、丸い胴"""
    w.grid(mat, [ring(0.6 + shift, z, wide, deep, y) for z, wide, deep, shift in rows])


def limb(w: Heap, mat, points, r):
    w.tube(mat, points, r, 9, 0.12)


def legs(w: Heap, mat, gap=0.10, top=0.86, boot='rubber', lean=0.0):
    for s in (-1, 1):
        x = 0.6 + s * gap
        limb(w, mat, [(0.6 + s * gap * 0.8 + lean, 0, top), (x, -0.02 * s, 0.45), (x + 0.01 * s, 0.02, 0.10)], 0.072)
        w.boxes(boot, [(x - 0.065, -0.14, 0.0)], [(x + 0.065, 0.10, 0.14)], 0.03)


def head(w: Heap, z, mat='skin', x=0.6, big=1.0, y=0.0):
    w.grid(mat, [ring(x, z + 0.13 * big * math.sin(t), 0.205 * big * math.cos(t), 0.23 * big * math.cos(t), y, 12) for t in np.linspace(-1.45, 1.45, 9)])


def umbrella(w: Heap, mat, rim, x, z, wide, tall=0.30, glow=None):
    """傘。骨の間がたるんだ、8 枚の布。縁に、光る線"""
    ribs, rows = 8, 7
    points = []
    for t in np.linspace(0.02, 1, rows):
        row = []
        for k in range(ribs * 4 + 1):
            a, sag = k / (ribs * 4) * math.tau, 1 - 0.06 * t * math.sin(math.pi * (k % 4) / 4) ** 2
            row.append((x + wide / 2 * math.sin(t * 1.35) / math.sin(1.35) * sag * math.sin(a), -wide / 2 * t * sag * math.cos(a), z + tall * (math.cos(t * 1.35) - math.cos(1.35)) / (1 - math.cos(1.35)) - 0.03 * t * t * math.sin(math.pi * (k % 4) / 4)))
        points.append(row)
    w.grid(mat, points[::-1])
    w.tube(rim, points[-1], 0.012, 6)
    w.tube(glow or 'steel', [(x, 0, z + tall + 0.05), (x, 0, z - 0.72)], 0.014, 7)


def coat(w, mat, wide=0.50, hem=0.42, length=0.52, hood=None):
    """すその広がった、長い外套"""
    body(w, mat, [(length, hem + 0.06, 0.34, 0), (length + 0.25, hem, 0.31, 0), (1.05, wide * 0.80, 0.27, 0), (1.30, wide * 0.94, 0.28, 0), (1.44, wide, 0.27, 0), (1.52, wide * 0.72, 0.23, 0), (1.57, 0.17, 0.17, 0)])
    if hood:
        w.grid(hood, [ring(0.6, 1.52 + 0.31 * t, 0.30 * math.sqrt(max(0.02, 1 - (1.35 * t - 0.45) ** 2)), 0.31 * math.sqrt(max(0.02, 1 - (1.35 * t - 0.45) ** 2)), 0.02) for t in np.linspace(0, 1, 9)])


def arm(w, mat, s, elbow, hand, r=0.058, wide=0.44):
    limb(w, mat, [(0.6 + s * wide / 2, 0, 1.43), elbow, hand], r)
    w.disc('skin', hand[0], hand[2], 0.042, [(0, hand[1] + 0.05), (0, hand[1] - 0.03), (0.02, hand[1] - 0.05)], smooth=True)


def with_clear_umbrella(w, font):
    legs(w, 'steel')
    coat(w, 'coat-dark')
    head(w, 1.68, 'hair')
    arm(w, 'coat-dark', 1, (0.88, -0.10, 1.20), (0.78, -0.16, 1.34))
    umbrella(w, 'film', 'cyan', 0.74, 1.93, 1.06, 0.30, 'cyan')


def with_red_umbrella(w, font):
    legs(w, 'coat-dark', 0.07)
    coat(w, 'coat-red', 0.44, 0.52, 0.62)
    head(w, 1.64, 'hair')
    body(w, 'hair', [(1.38, 0.20, 0.12, 0), (1.55, 0.25, 0.20, 0), (1.70, 0.24, 0.24, 0)], 0.03)
    arm(w, 'coat-red', -1, (0.33, -0.10, 1.18), (0.44, -0.16, 1.32))
    umbrella(w, 'canopy-red', 'pink', 0.48, 1.88, 0.94, 0.28)


def in_hood(w, font):
    # フードをかぶって、手もとの画面を見ている
    legs(w, 'coat-dark', 0.11)
    coat(w, 'coat-olive', 0.54, 0.46, 0.74, 'coat-olive')
    w.boxes('ember', [(0.36, -0.15, 1.18)], [(0.84, -0.12, 1.21)], 0.004)
    arm(w, 'coat-olive', -1, (0.32, -0.12, 1.16), (0.50, -0.26, 1.22))
    arm(w, 'coat-olive', 1, (0.88, -0.12, 1.16), (0.70, -0.26, 1.22))
    w.box('screen', (0.55, -0.32, 1.20), (0.66, -0.30, 1.36), 0.01)


def with_ears(w, font):
    # うさぎの耳の付いた、光るヘッドホンの人
    legs(w, 'steel', 0.09)
    coat(w, 'coat-pale', 0.50, 0.44, 0.70)
    head(w, 1.66, 'hair')
    for s in (-1, 1):
        x = 0.6 + s * 0.07
        w.tube('pink', [(x, -0.02, 1.80), (x + s * 0.035, -0.02, 1.98), (x + s * 0.05, -0.02, 2.10), (x + s * 0.085, -0.02, 2.06), (x + s * 0.085, -0.02, 1.90), (x + s * 0.045, -0.02, 1.79)], 0.014, 7)
        w.disc('steel', 0.6 + s * 0.115, 1.66, 0.052, [(0, 0.04), (0, -0.06), (0.02, -0.08)])
        arm(w, 'coat-pale', s, (0.6 + s * 0.31, -0.04, 1.14), (0.6 + s * 0.22, -0.12, 0.96))
    w.boxes('cyan', [(0.40, -0.14, 0.78)], [(0.80, -0.11, 0.80)], 0.003)


def big_one(w, font):
    # 片腕が機械の、大きな人
    legs(w, 'coat-dark', 0.15, 0.92)
    body(w, 'steel', [(0.84, 0.44, 0.32, 0), (1.05, 0.44, 0.32, 0), (1.32, 0.62, 0.36, 0), (1.52, 0.70, 0.34, 0), (1.63, 0.46, 0.28, 0), (1.69, 0.2, 0.2, 0)])
    body(w, 'coat-olive', [(0.92, 0.47, 0.34, 0), (1.22, 0.56, 0.37, 0), (1.40, 0.62, 0.38, 0)])
    head(w, 1.82, 'skin', big=1.08)
    arm(w, 'skin', -1, (0.20, -0.02, 1.22), (0.24, -0.10, 0.94), 0.082, 0.60)
    limb(w, 'zinc', [(0.90, 0, 1.52), (1.00, -0.02, 1.22), (0.95, -0.10, 0.92)], 0.090)
    for z in (1.42, 1.22, 1.06):
        w.tube('amber', ring(0.97 if z < 1.4 else 0.94, z, 0.20, 0.20, 0.0), 0.009, 6)
    w.boxes('steel', [(0.45, -0.17, 1.50)], [(0.75, -0.10, 1.56)], 0.01)


def pair(w, font):
    # 1 本の傘に入った 2 人
    for x, tall, mat in ((-0.20, 0.98, 'coat-dark'), (0.19, 0.90, 'coat-pale')):
        rows = [(0.62, 0.36, 0.28), (0.95, 0.30, 0.24), (1.28, 0.35, 0.25), (1.43, 0.37, 0.24), (1.51, 0.26, 0.2), (1.56, 0.14, 0.14)]
        body(w, mat, [(z * tall, a, b, x) for z, a, b in rows])
        for s in (-1, 1):
            limb(w, 'steel', [(0.6 + x + s * 0.06, 0, 0.8 * tall), (0.6 + x + s * 0.07, 0, 0.1)], 0.058)
            w.boxes('rubber', [(0.6 + x + s * 0.07 - 0.055, -0.12, 0.0)], [(0.6 + x + s * 0.07 + 0.055, 0.08, 0.11)], 0.02)
        head(w, 1.68 * tall, 'hair', 0.6 + x)
    umbrella(w, 'film', 'violet', 0.6, 1.92, 1.14, 0.30, 'violet')


def waiting(w, font):
    # 壁にもたれて、たばこを吸う人
    limb(w, 'steel', [(0.52, 0, 0.88), (0.50, -0.02, 0.45), (0.49, 0, 0.1)], 0.074)
    limb(w, 'steel', [(0.68, 0, 0.88), (0.80, -0.16, 0.56), (0.70, 0.10, 0.36)], 0.074)
    w.boxes('rubber', [(0.43, -0.14, 0.0), (0.64, 0.0, 0.28)], [(0.56, 0.10, 0.13), (0.78, 0.22, 0.40)], 0.03)
    coat(w, 'coat-dark', 0.52, 0.38, 0.84)
    head(w, 1.68, 'skin')
    w.disc('coat-dark', 0.6, 1.79, 0.16, [(0, 0.12), (0, -0.14), (0.05, -0.16)], smooth=True)
    arm(w, 'coat-dark', -1, (0.32, -0.08, 1.18), (0.50, -0.20, 1.56))
    arm(w, 'coat-dark', 1, (0.92, 0.0, 1.16), (0.84, -0.08, 0.92))
    w.disc('ember', 0.52, 1.62, 0.018, [(0, -0.2), (0, -0.24)])


def courier(w, font):
    # 四角い荷物を背負った、配達の人
    legs(w, 'coat-dark', 0.10)
    coat(w, 'coat-red', 0.48, 0.42, 0.80)
    head(w, 1.68, 'white')
    w.boxes('ochre', [(0.30, -0.42, 0.98)], [(0.90, -0.10, 1.58)], 0.04)
    w.boxes('black', [(0.30, -0.435, 1.24)], [(0.90, -0.41, 1.30)], 0.004)
    w.text('black', '宅配', 0.6, 1.43, -0.43, 0.20, 0.004, font, 0.004)
    w.boxes('tail', [(0.34, -0.44, 1.02)], [(0.86, -0.42, 1.05)], 0.004)


FOLK = (with_clear_umbrella, with_red_umbrella, in_hood, with_ears, big_one, pair, waiting, courier)


def wheel(w, x, z, r, rim):
    w.disc('rubber', x, z, r, [(0.02, 0.10), (0, 0.06), (0, -0.06), (0.03, -0.09)], smooth=True)
    w.disc('hull', x, z, r * 0.74, [(0, 0.0), (0, -0.095), (0.03, -0.11)])
    w.tube(rim, [(x + r * 0.80 * math.cos(t), -0.10, z + r * 0.80 * math.sin(t)) for t in np.linspace(0, math.tau, 40)], 0.012, 6)


def bike(w, font):
    """路肩にとめた、低くて長いバイク（横から）"""
    wheel(w, 0.46, 0.34, 0.33, 'cyan')
    wheel(w, 1.92, 0.34, 0.33, 'cyan')
    w.prism('van', [(0.62, 0.50), (0.96, 0.24), (1.50, 0.24), (1.66, 0.46), (1.44, 0.62), (0.90, 0.68)], -0.14, 0.14, 'y')
    w.prism('red', [(0.40, 0.72), (0.74, 0.62), (1.10, 0.66), (1.52, 0.62), (2.04, 0.74), (2.12, 0.86), (1.62, 0.80), (1.30, 0.84), (0.98, 1.04), (0.66, 0.98)], -0.17, 0.17, 'y')
    w.prism('window', [(0.62, 0.98), (0.98, 1.05), (0.86, 1.22), (0.74, 1.20)], -0.10, 0.10, 'y')
    w.prism('coat-dark', [(1.28, 0.85), (1.64, 0.81), (2.08, 0.88), (2.02, 0.94), (1.62, 0.90), (1.32, 0.92)], -0.13, 0.13, 'y')
    limb(w, 'zinc', [(0.46, -0.12, 0.34), (0.66, -0.12, 0.78), (0.74, -0.12, 1.02)], 0.030)
    limb(w, 'zinc', [(1.92, -0.12, 0.34), (1.50, -0.12, 0.42)], 0.038)
    limb(w, 'steel', [(0.74, -0.14, 1.06), (0.88, -0.22, 1.10)], 0.018)
    limb(w, 'zinc', [(1.16, -0.18, 0.28), (1.62, -0.19, 0.24), (2.08, -0.20, 0.36)], 0.040)
    lines = (('head', [(0.42, 0.80), (0.50, 0.90)]), ('tail', [(2.08, 0.80), (2.13, 0.87)]), ('cyan', [(0.84, 0.74), (1.40, 0.70)]))
    for mat, points in lines:
        w.tube(mat, [(x, -0.19, z) for x, z in points], 0.018, 6)
    limb(w, 'steel', [(1.30, -0.16, 0.26), (1.38, -0.24, 0.02)], 0.016)


def rubbish(w, font):
    """ごみ袋と、つぶした箱の山"""
    for x, z, r, y in ((0.46, 0.28, 0.34, 0.0), (1.00, 0.24, 0.30, -0.2), (0.76, 0.62, 0.30, 0.1), (1.44, 0.30, 0.36, 0.1)):
        rows = []
        for t in np.linspace(-1.35, 1.5, 11):
            rows.append([(x + r * math.cos(t) * math.sin(a) * (1 + 0.07 * math.sin(5 * a + x * 9)), y - r * math.cos(t) * math.cos(a), max(0.0, z + r * 0.86 * math.sin(t) * (1 + 0.05 * math.sin(4 * a + z * 7)))) for a in np.linspace(0, math.tau, 25)])
        w.grid('bag', rows)
        w.tube('bag', [(x, y, z + r * 0.80), (x + 0.02, y, z + r * 1.05), (x + 0.07, y, z + r * 1.12)], 0.034, 7)
    w.boxes('card', [(1.62, -0.1, 0.0), (1.70, -0.14, 0.44), (0.10, -0.42, 0.0)], [(2.24, 0.4, 0.44), (2.16, 0.3, 0.78), (0.44, -0.2, 0.26)], 0.01)
    w.boxes('ink', [(1.88, -0.11, 0.0), (1.90, -0.15, 0.44)], [(1.96, -0.09, 0.44), (1.97, -0.13, 0.78)], 0.0)


def totem(w, font):
    """道ばたの案内の柱。上に、光る輪"""
    w.loft('hull', (0.76, 1.64, 0.0, 2.02), 0.06, [(0, 0.3), (0, -0.06), (0.03, -0.09)])
    w.boxes('steel', [(0.70, -0.12, 0.0)], [(1.70, 0.34, 0.12)], 0.02)
    w.box('screen', (0.84, -0.10, 0.72), (1.56, -0.08, 1.92), 0.02)
    for k in range(5):
        w.box('black', (0.92, -0.105, 0.82 + 0.10 * k), (1.10 + 0.08 * ((k * 5) % 4), -0.095, 0.86 + 0.10 * k), 0.0)
    w.disc('black', 1.20, 1.60, 0.24, [(0, -0.10), (0, -0.105)])
    w.disc('cyan', 1.20, 1.60, 0.19, [(0, -0.10), (0, -0.108)])
    w.prism('black', [(1.14, 1.50), (1.26, 1.50), (1.26, 1.60), (1.34, 1.60), (1.20, 1.74), (1.06, 1.60), (1.14, 1.60)], -0.115, -0.10, 'y')
    w.boxes('amber', [(0.84, -0.10, 0.24)], [(1.56, -0.08, 0.32)], 0.01)
    w.tube('pink', [(1.20 + 0.30 * math.cos(t), 0.1 + 0.2 * math.sin(t), 2.18) for t in np.linspace(0, math.tau, 30)], 0.022, 7)


def barrier(w, font):
    """工事の柵と、湯気の出る穴の囲い"""
    for x in (0.22, 2.12):
        w.boxes('ochre', [(x - 0.05, -0.05, 0.0), (x - 0.16, -0.22, 0.0)], [(x + 0.05, 0.05, 1.08), (x + 0.16, 0.22, 0.07)], 0.01)
    for z in (0.46, 0.86):
        for k in range(8):
            a = 0.16 + 0.252 * k
            w.prism('yellow-paint' if k % 2 else 'black', [(a, z - 0.12), (a + 0.252, z - 0.12), (a + 0.352, z + 0.12), (a + 0.10, z + 0.12)] if k < 7 else [(a, z - 0.12), (a + 0.252, z - 0.12), (a + 0.252, z + 0.12), (a + 0.10, z + 0.12)], -0.04, 0.02, 'y')
    for x in (0.22, 2.12):
        w.disc('ember', x, 1.16, 0.07, [(0, 0.05), (0, -0.05), (0.03, -0.08)], smooth=True)
    w.loft('white', (0.84, 1.52, 0.52, 0.82), 0.02, [(0, 0.0), (0, -0.06)])
    w.text('red', '工事中', 1.18, 0.67, -0.07, 0.21, 0.004, font, 0.004)


PROPS = (bike, rubbish, totem, barrier)
