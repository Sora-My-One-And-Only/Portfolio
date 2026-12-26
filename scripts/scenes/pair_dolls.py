"""
It Takes Two の世界の彩蛋：布の人形のうさぎ。表紙の標志のうさぎを、左右の 2 人に分けた姿にする。
a（左）は、からし色の毛糸の編みぐるみで、青いしまの長い耳と、つなぎの服。b（右）は、赤いフェルトで、にんじんの耳と、水玉の服。
child は、2 人の半分ずつでできた、標志と同じ顔の子。

長さは m。足もと（座っている姿では、腰かけている所）が原点で、-y（こちら）を向く。姿は、内側（もう 1 人のいる側）を +x として書き、b では左右を裏返す。
"""
import math

import numpy as np

from stuffed import Bag, button, lin, thread, unit

MUSTARD, RED, CREAM, BROWN = '#e9a21f', '#d6392b', '#fff1d6', '#4a2a1e'
SKY, PALE, NAVY = '#1f86c9', '#7fd4ea', '#2c5f8f'
LEAF, GOLD, TEAL, ROSE = '#5d9440', '#f3b233', '#1d6c80', '#e8705c'
KNIT, FELT, CANVAS, CORD = 'cloth-knit', 'felt-red', 'cloth-canvas', 'webbing'

# 立っている姿の、足（ひざ・足首・つま先）
FEET = {'in': [(0.060, -0.010, 0.105), (0.066, -0.012, 0.050), (0.078, -0.078, 0.030)], 'out': [(-0.060, -0.010, 0.105), (-0.066, -0.012, 0.050), (-0.080, -0.076, 0.030)]}
SEAT = {'in': [(0.070, -0.150, 0.050), (0.082, -0.185, -0.060), (0.094, -0.235, -0.078)], 'out': [(-0.066, -0.150, 0.050), (-0.078, -0.180, -0.064), (-0.092, -0.230, -0.082)]}
# 耳（頭の真ん中からの横と縦）。a は、内側が立ち、外側が折れて垂れる。b は、どちらも、にんじん
REST = {
    'a': {'in': [(0.080, 0.095), (0.112, 0.240), (0.128, 0.380), (0.112, 0.500)], 'out': [(-0.080, 0.095), (-0.128, 0.250), (-0.215, 0.318), (-0.300, 0.240), (-0.322, 0.090)]},
    'b': {'in': [(0.074, 0.095), (0.104, 0.215), (0.140, 0.330), (0.178, 0.440)], 'out': [(-0.074, 0.095), (-0.122, 0.210), (-0.190, 0.315), (-0.272, 0.400)]},
}
PERKED = {
    'a': {'in': [(0.080, 0.095), (0.100, 0.245), (0.098, 0.390), (0.120, 0.520)], 'out': [(-0.080, 0.095), (-0.112, 0.240), (-0.140, 0.385), (-0.210, 0.500)]},
    'b': {'in': [(0.074, 0.095), (0.092, 0.220), (0.106, 0.345), (0.122, 0.465)], 'out': [(-0.074, 0.095), (-0.106, 0.218), (-0.138, 0.338), (-0.176, 0.452)]},
}
SWEPT = {
    'a': {'in': [(0.080, 0.095), (0.160, 0.215), (0.265, 0.300), (0.385, 0.325)], 'out': [(-0.080, 0.095), (-0.070, 0.250), (0.000, 0.385), (0.110, 0.470)]},
    'b': {'in': [(0.074, 0.095), (0.150, 0.200), (0.245, 0.285), (0.350, 0.340)], 'out': [(-0.074, 0.095), (-0.060, 0.225), (-0.010, 0.340), (0.070, 0.440)]},
}

POSES = {
    'stand': dict(hip=(0, 0.155), neck=(0, 0.385), head=(0.004, 0.502), tilt=4, look=(0.020, 0.0), mouth='smile', legs=FEET, ears=REST,
                  arms={'in': [(0.138, -0.020, 0.285), (0.158, -0.048, 0.198)], 'out': [(-0.138, -0.020, 0.285), (-0.164, -0.044, 0.196)]}),
    'wave': dict(hip=(0, 0.158), neck=(-0.004, 0.390), head=(-0.010, 0.508), tilt=-6, look=(0.024, 0.008), mouth='open', legs=FEET, ears=PERKED,
                 arms={'in': [(0.138, -0.020, 0.290), (0.160, -0.050, 0.205)], 'out': [(-0.200, -0.020, 0.420), (-0.262, -0.050, 0.590)]}),
    'pull': dict(hip=(-0.020, 0.150), neck=(-0.140, 0.352), head=(-0.200, 0.452), tilt=-24, look=(0.040, 0.012), mouth='grit', ears=SWEPT,
                 legs={'in': [(0.085, -0.010, 0.120), (0.142, -0.012, 0.062), (0.190, -0.050, 0.060)], 'out': [(-0.010, -0.020, 0.105), (0.018, -0.024, 0.050), (0.050, -0.084, 0.030)]},
                 arms={'in': [(0.070, -0.060, 0.330), (0.235, -0.080, 0.340)], 'out': [(-0.030, -0.120, 0.270), (0.180, -0.135, 0.318)]}),
    'hold': dict(hip=(0, 0.156), neck=(0.014, 0.386), head=(0.030, 0.502), tilt=8, look=(0.032, 0.016), mouth='open', legs=FEET, ears=PERKED,
                 arms={'in': [(0.180, -0.020, 0.390), (0.285, -0.050, 0.500)], 'out': [(-0.160, -0.020, 0.340), (-0.262, -0.050, 0.420)]}),
    'jump': dict(hip=(0, 0.200), neck=(0, 0.430), head=(0, 0.548), tilt=0, look=(0.012, 0.012), mouth='open', ears=PERKED,
                 legs={'in': [(0.090, -0.040, 0.135), (0.130, -0.020, 0.090), (0.168, -0.070, 0.080)], 'out': [(-0.090, -0.040, 0.135), (-0.130, -0.020, 0.090), (-0.168, -0.070, 0.080)]},
                 arms={'in': [(0.180, -0.020, 0.470), (0.232, -0.040, 0.610)], 'out': [(-0.180, -0.020, 0.470), (-0.236, -0.040, 0.604)]}),
    'sit': dict(hip=(0, 0.050), neck=(0.012, 0.280), head=(0.030, 0.398), tilt=9, look=(0.026, 0.0), mouth='smile', legs=SEAT, ears=REST,
                arms={'in': [(0.142, -0.020, 0.170), (0.170, -0.070, 0.066)], 'out': [(-0.136, -0.020, 0.172), (-0.150, -0.080, 0.066)]}),
    'hug': dict(hip=(0.010, 0.050), neck=(0.060, 0.276), head=(0.112, 0.388), tilt=19, look=(0.030, -0.004), mouth='smile', legs=SEAT, ears=PERKED,
                arms={'in': [(0.190, -0.050, 0.205), (0.300, -0.110, 0.180)], 'out': [(-0.030, -0.150, 0.190), (0.165, -0.200, 0.168)]}),
    'child-sit': dict(hip=(0, 0.040), neck=(0, 0.210), head=(0, 0.330), tilt=0, look=(0, 0.0), mouth='smile', legs=SEAT, ears=REST,
                      arms={'in': [(0.118, -0.020, 0.128), (0.130, -0.070, 0.052)], 'out': [(-0.118, -0.020, 0.128), (-0.130, -0.070, 0.052)]}),
    'child-cheer': dict(hip=(0, 0.044), neck=(0, 0.216), head=(0, 0.340), tilt=0, look=(0, 0.006), mouth='open', legs=SEAT, ears=PERKED,
                        arms={'in': [(0.150, -0.020, 0.215), (0.215, -0.050, 0.300)], 'out': [(-0.150, -0.020, 0.215), (-0.215, -0.050, 0.300)]}),
}


def stripes(around, along, u, v):
    """青いしま。色の境目を、編み目の V の字に沿わせる"""
    metre, col, row = 0.36, 0.36 / 12, 0.36 / 16
    x = (around / col - 40 / 85.3) % 1
    edge = 0.5 - np.minimum(x, 1 - x)
    n = np.floor((along - (0.5 - edge) * col * 1.0) / row).astype(int) % 5
    return np.where((n < 2)[..., None], lin(PALE), lin(SKY))


def dots(tint, dot, gap=0.052, r=0.0125):
    def paint(around, along, u, v):
        y = along / gap
        x = around / gap + 0.5 * (np.floor(y) % 2)
        far = np.hypot(x - np.floor(x) - 0.5, y - np.floor(y) - 0.5) * gap
        return np.where((far < r)[..., None], lin(dot), lin(tint))
    return paint


def socks(around, along, u, v):
    return np.where(((along / 0.030) % 2 < 1)[..., None], lin(CREAM), lin(RED))


def long_ear(line, band=0.62):
    """a の耳：青いしまの、長い編み物。先に房、途中に黄色い当て布"""
    ear = Bag(line, [(0, 0.044), (0.25, 0.056), (0.75, 0.060), (1, 0.052)], [(0, 0.026), (1, 0.022)], (0.02, 0.05), 2.3, (0.25, 0.75), 0.006)
    ear.skin('ear', KNIT, stripes, 0.36, 0.0075)
    if band:
        ear.patch('band', (0.5, band), (0.060, 0.034), CANVAS, GOLD, 0.16, 0.003, 0.009, 5)
        for k in (-0.030, 0.030):
            ear.whip([0.40, 0.5, 0.60], [band + k / ear.long] * 3, 0.026, 0.010, 0.0042, BROWN, 0.0, 0.012)
    tip, way, side = ear.core[-1], ear.way[-1], ear.side[-1]
    for k, (x, long_) in enumerate(((-0.030, 0.046), (-0.010, 0.060), (0.011, 0.058), (0.031, 0.044))):
        root = tip - way * 0.014 + side * x
        thread([root, root + way * long_ * 0.5 + side * x * 0.12, root + way * long_ + side * x * 0.4], 0.0095, SKY if k % 2 else PALE)


def carrot_ear(line, patch=False):
    """b の耳：フェルトのにんじん。先に葉、片方には、当て布"""
    ear = Bag(line, [(0, 0.036), (0.30, 0.060), (0.62, 0.064), (0.88, 0.040), (1, 0.022)], [(0, 0.024), (0.5, 0.034), (1, 0.016)], (0.02, 0.03), 2.0, (0.25, 0.75), 0.005)
    ear.skin('ear', FELT, '#ea5a30', 0.24, 0.004)
    for v, a, b in ((0.30, 0.34, 0.46), (0.46, 0.58, 0.68), (0.74, 0.40, 0.50)):
        ear.sewn([a, (a + b) / 2, b], [v, v + 0.008, v], 0.0036, '#a4331c', 0.0045)
    if patch:
        ear.patch('patch', (0.5, 0.58), (0.030, 0.052), CANVAS, GOLD, 0.16, 0.003, 0.008, 4, turn=8)
        for v in (0.48, 0.58, 0.68):
            ear.sewn([0.465, 0.5, 0.535], [v, v + 0.004, v + 0.008], 0.0048, BROWN, 0.013)
    tip, way, side = ear.core[-1], ear.way[-1], ear.side[-1]
    for x, long_, lean in ((-0.016, 0.085, -0.62), (0.018, 0.075, 0.72), (0.0, 0.115, 0.06)):
        root, go = tip - way * 0.018 + side * x * 0.5, unit(way + side * lean)
        leaf = Bag([root, root + go * long_ * 0.55 + side * lean * 0.006, root + go * long_ + side * lean * 0.026], [(0, 0.25 * 0.026), (0.42, 0.026), (0.75, 0.017), (1, 0.004)], 0.0065, (0.01, 0.02), 2.0, (), 0)
        leaf.skin('leaf', FELT, LEAF, 0.20, 0.003)
        leaf.sewn([0.5] * 4, [0.12, 0.4, 0.65, 0.88], 0.003, '#a6cf73', 0.003)


def mouth(face, kind, look, lift):
    """lift は、下の布の凹凸に埋もれないための高さ"""
    x0, z0 = look
    put = lambda x, z: face.spot(np.asarray(x) + x0 * 0.8, np.asarray(z) + z0 * 0.8)
    if kind == 'open':
        u, v = put(0.0, -0.070)
        face.patch('mouth', (float(u), float(v)), (0.034, 0.030), FELT, '#5b1a17', 0.2, 0.002, lift, 2.2)
        face.patch('tongue', (float(u), float(v) - 0.014 / face.long), (0.021, 0.014), FELT, ROSE, 0.2, 0.002, lift + 0.004, 2.0)
        x = np.linspace(-0.044, 0.044, 13)
        face.sewn(*put(x, -0.050 + 2.2 * x * x), 0.0050, BROWN, lift + 0.003)
    elif kind == 'grit':
        x = np.linspace(-0.040, 0.040, 9)
        face.sewn(*put(x, -0.066 + 0.0065 * (np.arange(9) % 2)), 0.0055, BROWN, 0.006)
    else:
        x = np.linspace(-0.050, 0.050, 15)
        face.sewn(*put(x, -0.066 + 9.5 * x * x), 0.0055, BROWN, 0.006)
        for k in (-1, 1):
            face.sewn(*put(np.array([-0.007, 0.007]) + k * 0.050, np.array([k * 0.006, -k * 0.006]) - 0.041), 0.0050, BROWN, 0.006)


def head(who, pose, k, X, bag):
    """頭。bag は、頭の袋"""
    x0, z0 = pose['look'][0] * (1 if who != 'b' else -1), pose['look'][1]
    seams = dict(a=(KNIT, MUSTARD, 0.36, 0.0075, 1.0), b=(FELT, RED, 0.24, 0.0045, 0.8))
    if who == 'child':
        for name, span in (('a', (0.0, 0.5)), ('b', (0.5, 1.0))):
            kind, tint, metre, relief, deep = seams[name]
            bag.skin('head', kind, tint, metre, relief, span, deep)
        v = np.linspace(0.10, 0.94, 12)
        zig = 0.5 + 0.006 * np.where(np.arange(12) % 2, 1, -1)
        bag.sewn(zig, v, 0.0030, BROWN, 0.004)
        bag.whip([0.5, 0.5], [0.06, 0.97], 0.036, 0.017, 0.0055, CREAM, 0.5, 0.009)
    else:
        kind, tint, metre, relief, deep = seams[who]
        bag.skin('head', kind, tint, metre, relief, deep=deep)
    rims = {'a': (SKY, SKY), 'b': (GOLD, GOLD), 'child': (SKY, GOLD)}[who]
    for x, rim in zip((-0.070, 0.070), rims):
        u, v = bag.spot(x * k + x0, 0.018 * k + z0)
        up = bag.up(u, v)
        # ボタンが横を向かないよう、こちらへ起こす
        button(bag.on(u, v, 0.007), unit(up + np.array([0, -1.2, 0.05])), 0.043 * max(k, 0.8), rim, '#3a1f18', turn=6 if x < 0 else -4)
    u, v = bag.spot(x0, -0.024 * k + z0)
    bag.patch('nose', (float(u), float(v)), (0.0145, 0.0105), FELT, BROWN, 0.2, 0.002, 0.008, 1.8)
    for x in (-0.122, 0.122):
        u, v = bag.spot(np.clip(x * k + x0, -0.142 * k, 0.142 * k), -0.040 * k + z0)
        bag.patch('cheek', (float(u), float(v)), (0.022, 0.018), FELT, ROSE if who == 'a' or (who == 'child' and x < 0) else '#f4977a', 0.2, 0.0025, 0.005 if who == 'b' or (who == 'child' and x > 0) else 0.009, 2.0)
    mouth(bag, pose['mouth'], (x0, z0), 0.004 if who == 'b' else 0.010)


def clothes(who, body, X):
    """体の布と服"""
    if who == 'a':
        body.skin('body', KNIT, MUSTARD, 0.36, 0.0075)
        body.skin('trousers', CANVAS, NAVY, 0.17, 0.004, lift=0.011, length=(0.0, 0.60), deep=0.8)
        body.patch('bib', (0.5, 0.66), (0.056, 0.050), CANVAS, NAVY, 0.17, 0.004, 0.013, 5, deep=0.8)
        for s in (-1, 1):
            body.sewn([0.5 + s * 0.085, 0.5 + s * 0.105, 0.5 + s * 0.13], [0.80, 0.90, 0.985], 0.0105, NAVY, 0.013)
            u, v = 0.5 + s * 0.076, 0.80
            button(body.on(u, v, 0.016), body.up(u, v), 0.0125, GOLD, GOLD, BROWN, thick=0.0026)
        body.patch('pocket', (0.5, 0.42), (0.042, 0.034), CANVAS, '#c9512f', 0.17, 0.004, 0.018, 3.4, turn=-5)
        body.hem(13, 0.12, 0.009, 0.0040, CREAM, 0.021)
        body.whip(np.linspace(0.30, 0.70, 20), [0.60] * 20, 0.024, 0.009, 0.0036, CREAM, 0.0, 0.015)
        return
    if who == 'b':
        body.skin('dress', CORD, dots(TEAL, CREAM), 0.20, 0.0050, deep=0.7)
        n = 40
        body.whip(np.linspace(0.27, 0.73, n), [0.10] * n, 0.024, 0.0080, 0.0034, CREAM, 0.0, 0.007)
        for s in (-1, 1):
            body.patch('collar', (0.5 + s * 0.070, 0.93), (0.036, 0.022), FELT, CREAM, 0.2, 0.003, 0.011, 2.2, turn=s * 18)
        for v in (0.76, 0.58):
            button(body.on(0.5, v, 0.010), body.up(0.5, v), 0.0135, RED, RED, CREAM, thick=0.0028)
        return
    for kind, tint, metre, relief, span in ((KNIT, MUSTARD, 0.36, 0.0075, (0.0, 0.5)), (FELT, RED, 0.24, 0.0045, (0.5, 1.0))):
        body.skin('body', kind, tint, metre, relief, span)
    body.whip([0.5, 0.5], [0.08, 0.80], 0.030, 0.014, 0.0048, CREAM, 0.4, 0.008)
    # 標志と同じ、赤と青の蝶ネクタイ
    at = body.on(0.5, 0.86, 0.034)
    for s, tint in ((-1, '#d9462f'), (1, SKY)):
        bow = Bag([at + np.array([s * 0.006, 0, 0]), at + np.array([s * 0.045, -0.004, 0.002]), at + np.array([s * 0.082, 0.004, 0.004])], [(0, 0.012), (1, 0.034)], [(0, 0.010), (0.6, 0.014), (1, 0.008)], (0.006, 0.008), 3.0, (), 0)
        bow.skin('bow', FELT, tint, 0.2, 0.003)
    button(at + np.array([0, -0.014, 0.002]), np.array([0, -1, 0.05]), 0.017, GOLD, GOLD, BROWN, thick=0.0032)


def doll(who, name):
    """who は a・b・child。name は姿"""
    pose = POSES[f'child-{name}' if who == 'child' else name]
    s, k = (-1 if who == 'b' else 1), (0.80 if who == 'child' else 1.0)
    X = lambda p: np.array([p[0] * s, p[1], p[2]], float) if len(p) == 3 else np.array([p[0] * s, 0.0, p[1]], float)
    hip, neck = X(pose['hip']), X(pose['neck'])
    flare = who == 'b'
    body = Bag([hip - (neck - hip) * (0.10 if flare else 0.0), neck], [(0, 0.132), (0.35, 0.108), (0.78, 0.078), (1, 0.060)] if flare else [(0, 0.098), (0.35, 0.106), (0.80, 0.080), (1, 0.060)],
               [(0, 0.096), (0.5, 0.082), (1, 0.050)] if flare else [(0, 0.080), (0.4, 0.086), (1, 0.050)], (0.022 if flare else 0.050, 0.03), 2.2, (0.25, 0.75), 0.006)
    if who == 'child':
        body = Bag([hip, neck], [(0, 0.086), (0.4, 0.090), (1, 0.054)], [(0, 0.070), (0.5, 0.072), (1, 0.040)], (0.045, 0.03), 2.2, (0.25, 0.5, 0.75), 0.005)
    clothes(who, body, X)

    # 頭：傾きに合わせて、耳も一緒に回す
    middle, a = X(pose['head']), math.radians(pose['tilt'] * s)
    H = lambda x, z, y=0.0: middle + np.array([x * math.cos(a) + z * math.sin(a), y, -x * math.sin(a) + z * math.cos(a)])
    tall = 0.134 * k
    face = Bag([H(0, -tall), H(0, tall)], 0.172 * k, 0.122 * k, (0.104 * k, 0.104 * k), 2.25, (0.25, 0.5, 0.75) if who == 'child' else (0.25, 0.75), 0.009)
    head(who, pose, k, X, face)
    for side, sign in (('in', 1), ('out', -1)):
        own = who if who != 'child' else ('b' if side == 'in' else 'a')
        line = [H(x * s * k, z * k, 0.030) for x, z in pose['ears'][own][side]]
        if own == 'a':
            long_ear(line, 0.66 if side == 'out' else 0)
        else:
            carrot_ear(line, side == 'in')

    for side, sign in (('in', 1), ('out', -1)):
        half = 'a' if who == 'a' or (who == 'child' and side == 'out') else 'b'
        kind, tint, metre, relief = (KNIT, MUSTARD, 0.36, 0.0075) if half == 'a' else (FELT, RED, 0.24, 0.0045)
        # 腕：肩のボタンで留める
        root = body.place(0.5 + sign * s * 0.205, 0.86)
        arm = Bag([root, *map(X, pose['arms'][side])], [(0, 0.030 * k ** 0.5), (0.7, 0.034 * k ** 0.5), (0.90, 0.043 * k ** 0.5), (1, 0.040 * k ** 0.5)], [(0, 0.028), (0.9, 0.036), (1, 0.034)], (0.022, 0.034), 2.0, (0.25, 0.75), 0.004)
        arm.skin('arm', kind, tint, metre, relief)
        button(arm.on(0.5, 0.10, 0.008), unit(arm.up(0.5, 0.10) + np.array([0, -0.6, 0])), 0.0165, SKY if half == 'a' else GOLD, SKY if half == 'a' else GOLD, BROWN, thick=0.0030)
        # 足：ひざから下と、丸い靴
        knee, ankle, toe = (X(p) * (0.74 if who == 'child' else 1) for p in pose['legs'][side])
        top = X((pose['hip'][0] + sign * 0.050 * k, -0.004, pose['hip'][1] + 0.022))
        leg = Bag([top, knee, ankle], 0.034 * k ** 0.5, 0.032 * k ** 0.5, (0.02, 0.022), 2.0, (0.25, 0.75), 0.004)
        if who == 'a':
            leg.skin('leg', CANVAS, NAVY, 0.17, 0.004, deep=0.8)
        elif who == 'b':
            leg.skin('leg', KNIT, socks, 0.24, 0.0055)
        else:
            leg.skin('leg', kind, tint, metre, relief)
        shoe = Bag([ankle + (ankle - toe) * 0.18 + np.array([0, 0, 0.010]), ankle * 0.45 + toe * 0.55 + np.array([0, 0, 0.006]), toe + (toe - ankle) * 0.14], [(0, 0.034), (0.7, 0.042), (1, 0.040)], [(0, 0.030), (0.7, 0.036), (1, 0.032)], (0.026, 0.036), 2.0, (), 0, front=(0, -0.2, 1))
        shoe.skin('shoe', FELT, '#7a4526' if half == 'a' else '#f0a62c', 0.2, 0.0035)
