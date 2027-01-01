"""
2077 の街の壁：高い階に使う 12 種類（1 枚は、幅 3.25 m・4 階ぶん）。道に面した下の 4 種類は cyber_shops.py。
ページでは、建物ごとに、どれを・どちら向きに並べるかを変えて、終わりのない街にする。
どの種類を隣や上に置いても合うように、上の端には帯（belt）を回し、管と線は、そこへ入れて終わらせる。
"""
import math

import numpy as np

from cyber_heap import Heap
from cyber_parts import (BAY, STOREY, WALL, ac, bulkhead, bundle, cable, cage, cloth, corrugated, dish, fan, louvre, neon, panels, pipe, plant, rail, window)

TOP = STOREY * 4


def storeys(w: Heap, first=0):
    """1 階ずつ、足もとを原点にして配る"""
    home = w.at.copy()
    for s in range(first, 4):
        w.at = home + (0, 0, STOREY * s)
        yield s
    w.at = home


def belt(w: Heap, mat='concrete', out=0.30, lamp=False):
    """4 階ごとに回る帯。上下に、どの種類が来ても、管や線の切れ目が見えない"""
    w.box(mat, (0.0, out, TOP - 0.40), (BAY, WALL + 0.3, TOP), 0.02)
    w.box('steel', (0.0, out - 0.03, TOP - 0.09), (BAY, out + 0.1, TOP - 0.02), 0.01)
    if lamp:
        w.box('lamp', (0.12, out + 0.10, TOP - 0.43), (BAY - 0.12, out + 0.16, TOP - 0.40), 0.004)


def floors(w: Heap, mat='concrete', out=0.10, high=0.16):
    """階の境目の、薄い張り出し"""
    zs = [STOREY * s for s in (1, 2, 3)]
    w.boxes(mat, [(0, WALL - out, z - high) for z in zs], [(BAY, WALL + 0.1, z + 0.03) for z in zs], 0.014)


def ribs(w: Heap, mat='concrete', out=0.4, wide=0.14):
    """両脇の、縦の骨"""
    w.boxes(mat, [(0, WALL - out, 0), (BAY - wide, WALL - out, 0)], [(wide, WALL + 0.2, TOP - 0.4), (BAY, WALL + 0.2, TOP - 0.4)], 0.018)


def homes(w: Heap):
    """ふつうの住まい：窓・室外機・柵・雨どい・洗濯物"""
    holes = [(0.55, 2.25, 0.95 + STOREY * s, 2.45 + STOREY * s) for s in range(4)]
    panels(w, 'plaster', (0, BAY), [STOREY * s for s in range(5)], holes)
    floors(w)
    for s in storeys(w):
        window(w, 0.55, 2.25, 0.95, 2.45, 2)
        ac(w, 2.36, 0.86 if s % 2 else 1.5, hose=0.75)
        if s == 0:
            cage(w, 0.45, 2.35, 0.80, 2.55)
        if s in (1, 3):
            w.prism('teal' if s == 1 else 'rust', [(WALL, 2.86), (WALL - 0.62, 2.60), (WALL - 0.62, 2.57), (WALL, 2.82)], 0.42, 2.38)
            for x in (0.6, 2.2):
                w.tube('steel', [(x, WALL, 2.45), (x, WALL - 0.55, 2.60)], 0.012, 6)
        if s == 2:
            for x in (0.5, 2.3):
                w.tube('steel', [(x, WALL, 1.0), (x, 0.22, 1.12)], 0.013, 6)
            w.boxes('steel', [(0.45, 0.24 + 0.22 * k, 1.10) for k in range(3)], [(2.35, 0.26 + 0.22 * k, 1.12) for k in range(3)], 0.004)
            cloth(w, 0.55, 1.10, 1.10, 0.25, 0.75, 'cloth-c', 'shirt')
            cloth(w, 1.22, 1.62, 1.10, 0.47, 0.55, 'cloth-a')
            cloth(w, 1.68, 2.25, 1.10, 0.25, 0.72, 'cloth-b', 'shirt')
        if s == 3:
            dish(w, 0.35, 2.2, 0.26, turn=0.7)
    pipe(w, [(0.24, WALL - 0.09, 0), (0.24, WALL - 0.09, TOP - 0.3)], 0.055, 'pale', 1.3, flange=0.018)
    bundle(w, (BAY - 0.08, WALL - 0.03, 0.1), (BAY - 0.08, WALL - 0.03, TOP - 0.3), 4, 0, 0.03)
    belt(w)


def closets(w: Heap):
    """あとから囲ったベランダ：波板・引き戸・合板。1 つだけ、手すりのまま"""
    panels(w, 'tile-slate', (0, BAY), [STOREY * s for s in range(5)], [(0.5, 1.7, STOREY + 0.3, STOREY + 2.45), (2.0, 2.8, STOREY + 1.2, STOREY + 2.3)])
    for s in storeys(w):
        x0, x1, y = 0.16 + 0.1 * (s % 2), 3.06 - 0.12 * (s == 2), (0.14, 0.05, 0.22, 0.10)[s]
        w.box('concrete', (x0 - 0.05, y - 0.02, 0.06), (x1 + 0.05, WALL, 0.22), 0.014)
        for x in (x0 + 0.3, x1 - 0.3):
            w.prism('steel', [(y + 0.1, 0.06), (WALL, 0.06), (WALL, -0.42)], x - 0.03, x + 0.03)
        if s == 1:
            window(w, 0.5, 1.7, 0.3, 2.45, 2, sill=None)
            window(w, 2.0, 2.8, 1.2, 2.3, 1)
            rail(w, x0, x1, 0.22, y + 0.02, 1.0, 0.11, 'teal')
            cloth(w, 0.5, 1.05, 2.5, 0.35, 1.0, 'cloth-b', 'shirt')
            cloth(w, 1.2, 1.95, 2.5, 0.38, 1.25, 'cloth-a')
            w.tube('steel', [(x0, 0.36, 2.52), (x1, 0.36, 2.52)], 0.014, 6)
            plant(w, 2.45, 1.24, y + 0.08, 0.5)
            continue
        skin = ('zinc', '', 'teal', 'red')[s]
        w.box('black', (x0, y + 0.05, 0.2), (x1, WALL, 2.8), 0.01)
        corrugated(w, x0, x1, 0.22, 1.08, y, skin)
        w.boxes('steel', [(x0, y - 0.03, 1.05), (x0, y - 0.03, 2.38), (x0, y - 0.02, 0.22), (x1 - 0.06, y - 0.02, 0.22)], [(x1, y + 0.08, 1.12), (x1, y + 0.08, 2.46), (x0 + 0.06, y + 0.08, 2.8), (x1, y + 0.08, 2.8)], 0.01)
        window(w, x0 + 0.06, x1 - 0.06, 1.12, 2.38, 4, y=y + 0.07, sill=None, mat='pale' if s == 0 else 'steel')
        corrugated(w, x0, x1, 2.46, 2.80, y, skin)
        if s == 0:
            w.box('wood', (x0 + 0.75, y - 0.01, 1.14), (x0 + 1.42, y + 0.05, 2.36), 0.004)
        if s == 2:
            w.box('white', (x1 - 1.35, y - 0.16, 1.14), (x1 - 0.72, y + 0.05, 1.58), 0.02)
            w.boxes('steel', [(x1 - 1.31, y - 0.17, 1.19 + 0.05 * k) for k in range(7)], [(x1 - 0.76, y - 0.15, 1.21 + 0.05 * k) for k in range(7)], 0.003)
        w.prism('rust' if s == 3 else 'zinc', [(WALL, 3.06), (y - 0.14, 2.86), (y - 0.14, 2.83), (WALL, 3.02)], x0 - 0.08, x1 + 0.08)
        ac(w, 0.9 if s == 3 else 1.9, 0.3, 0.7, 0.5, 0.26, wall=y + 0.05, hose=None) if s == 3 else None
    pipe(w, [(BAY - 0.07, WALL - 0.12, 0), (BAY - 0.07, WALL - 0.12, TOP - 0.3)], 0.05, 'pale', 1.6)
    belt(w, 'stone')


def office(w: Heap):
    """ガラスの多い事務所：縦の枠・日よけの板・ふたになった 1 枚"""
    w.box('black', (0, WALL, 0), (BAY, WALL + 0.3, TOP), 0.001)
    for s in storeys(w):
        y = 0.62
        w.box('steel', (0, y, -0.30), (BAY, WALL, 0.52), 0.01)
        w.boxes('steel', [(0.02 + k * 0.8125, y - 0.03, -0.24) for k in range(4)], [(0.78 + k * 0.8125, y + 0.05, 0.46) for k in range(4)], 0.02)
        w.box('glass', (0, y + 0.10, 0.52), (BAY, y + 0.11, 2.96), 0.001)
        w.boxes('steel', [(k * 0.8125 - 0.03, y - 0.06, 0.5) for k in range(5)], [(k * 0.8125 + 0.03, y + 0.12, 2.96) for k in range(5)], 0.008)
        w.boxes('steel', [(0, y - 0.03, z) for z in (0.52, 1.22, 2.9)], [(BAY, y + 0.12, z + 0.055) for z in (0.52, 1.22, 2.9)], 0.008)
        # 日よけの板と、それを持つ腕
        w.box('zinc', (0, 0.12, 2.99), (BAY, y + 0.05, 3.02), 0.004)
        w.box('zinc', (0, 0.10, 2.94), (BAY, 0.13, 3.05), 0.006)
        for k in range(4):
            w.prism('steel', [(y, 2.98), (0.18, 2.98), (y, 2.72)], 0.40 + k * 0.8125, 0.42 + k * 0.8125)
        if s == 1:
            louvre(w, 1.68, 2.38, 1.34, 2.84, y - 0.02, 0.10)
        if s == 3:
            w.box('ochre', (0.86, y + 0.02, 0.60), (1.58, y + 0.09, 2.88), 0.01)
            w.text('print', '07', 1.22, 2.2, y + 0.01, 0.6, 0.004)
    w.boxes('steel', [(0, 0.40, 0), (BAY - 0.05, 0.40, 0)], [(0.05, 0.75, TOP - 0.4), (BAY, 0.75, TOP - 0.4)], 0.01)
    belt(w, 'steel', 0.22, True)


def risers(w: Heap):
    """設備の通り道：角ダクト・太さの違う管・弁・線の棚・はしご"""
    panels(w, 'concrete', (0, 1.62, BAY), [k * STOREY / 2 for k in range(9)])
    w.box('zinc', (0.16, 0.26, 0), (0.86, 0.78, TOP - 0.3), 0.02)
    zs = np.arange(0.5, TOP - 0.6, 1.08)
    w.boxes('zinc', [(0.12, 0.22, z) for z in zs], [(0.90, 0.82, z + 0.06) for z in zs], 0.008)
    w.boxes('steel', [(0.20 + 0.15 * k, 0.21, z + 0.02) for z in zs for k in range(5)], [(0.225 + 0.15 * k, 0.23, z + 0.045) for z in zs for k in range(5)], 0.004)
    w.box('zinc', (0.30, 0.10, 4.3), (0.72, 0.30, 5.0), 0.03)
    louvre(w, 0.35, 0.67, 4.4, 4.9, 0.10, 0.09)
    pipe(w, [(1.10, 0.60, 0), (1.10, 0.60, 6.2), (1.10, 0.60, TOP - 0.3)], 0.13, 'teal', 2.1, flange=0.045)
    pipe(w, [(1.40, 0.66, 0), (1.40, 0.66, 4.1), (1.72, 0.66, 4.1), (1.72, 0.66, 9.2), (1.40, 0.66, 9.2), (1.40, 0.66, TOP - 0.3)], 0.075, 'red', 1.3, flange=0.03)
    pipe(w, [(1.62, 0.70, 0), (1.62, 0.70, 3.3), (1.95, 0.70, 3.3), (1.95, 0.70, TOP - 0.3)], 0.045, 'pale', 1.1, flange=0.018)
    for z in (2.2, 7.4):
        w.tube('steel', [(1.10, 0.42, z), (1.10, 0.16, z)], 0.03, 8)
        w.tube('ochre', [(1.10 + 0.17 * math.cos(a), 0.16, z + 0.17 * math.sin(a)) for a in np.linspace(0, math.tau, 19)], 0.02, 8)
        w.boxes('ochre', [(0.94, 0.15, z - 0.012), (1.088, 0.15, z - 0.16)], [(1.26, 0.17, z + 0.012), (1.112, 0.17, z + 0.16)], 0.004)
        w.box('teal', (0.94, 0.44, z - 0.17), (1.26, 0.76, z + 0.17), 0.05)
    # 線の棚と、はしご
    for x in (2.16, 2.52):
        w.box('steel', (x - 0.012, 0.60, 0), (x + 0.012, 0.74, TOP - 0.3), 0.003)
    rungs = np.arange(0.2, TOP - 0.5, 0.42)
    w.boxes('steel', [(2.16, 0.70, z) for z in rungs], [(2.52, 0.73, z + 0.03) for z in rungs], 0.003)
    for k, x in enumerate(np.linspace(2.20, 2.48, 7)):
        cable(w, [(x + 0.012 * math.sin(z * 1.3 + k), 0.67, z) for z in np.linspace(0, TOP - 0.3, 40)], 0.017 + 0.007 * (k % 3), ('rubber', 'rubber', 'red', 'rubber', 'teal')[k % 5])
    for x in (2.76, 3.12):
        w.tube('ochre', [(x, 0.52, 0), (x, 0.52, TOP - 0.4)], 0.022, 8)
    steps = np.arange(0.15, TOP - 0.5, 0.30)
    w.boxes('ochre', [(2.76, 0.51, z) for z in steps], [(3.12, 0.535, z + 0.025) for z in steps], 0.004)
    for z in np.arange(2.6, TOP - 0.6, 1.0):
        w.tube('ochre', [(2.76, 0.52, z), (2.74, 0.22, z), (2.94, 0.10, z), (3.14, 0.22, z), (3.12, 0.52, z)], 0.014, 6, 0.16)
    for x in (2.80, 2.94, 3.08):
        w.box('ochre', (x - 0.012, 0.10 if x == 2.94 else 0.15, 2.6), (x + 0.012, 0.115 if x == 2.94 else 0.165, TOP - 0.6), 0.003)
    for s in storeys(w):
        x, z = (1.98, 1.35) if s % 2 else (1.86, 2.1)
        w.box('white' if s % 2 else 'ochre', (x, 0.44, z), (x + 0.42, WALL, z + 0.56), 0.015)
        w.box('steel', (x + 0.36, 0.42, z + 0.22), (x + 0.385, 0.45, z + 0.34), 0.004)
        w.box('lamp', (x + 0.06, 0.43, z + 0.46), (x + 0.12, 0.45, z + 0.49), 0.003)
    belt(w, 'concrete', 0.08)


def portholes(w: Heap):
    """流しこみの厚い壁：角の丸い深い窓・型枠の穴・縦に細い灯り"""
    holes = [(0.62, 2.28, 0.72 + STOREY * s, 2.42 + STOREY * s) for s in range(4)]
    panels(w, 'plaster-pale', (0, BAY), [STOREY * s for s in range(5)], holes, 0.62, 0.02, 0.03)
    for s in storeys(w):
        rect = (0.62, 2.28, 0.72, 2.42)
        w.loft('concrete', rect, 0.36, [(-0.16, 0.66), (-0.16, 0.42), (-0.10, 0.36), (0.02, 0.38), (0.13, 0.62), (0.16, 1.02)], cap=False, parts=8)
        w.loft('steel', rect, 0.36, [(0.15, 0.98), (0.15, 0.93), (0.21, 0.93), (0.21, 1.0)], cap=False, parts=8)
        w.loft('glass', rect, 0.36, [(0.19, 0.985), (0.2, 0.985)], parts=8)
        w.box('steel', (1.43, 0.94, 0.9), (1.47, 0.985, 2.24), 0.006)
        w.box('stone', (0.0, 0.52, -0.10), (BAY, 0.9, 0.08), 0.02)
        for x in (0.26, 2.62):
            for z in (0.62, 2.62):
                w.disc('black', x, z, 0.035, [(0, 0.617), (0.012, 0.617)])
        if s in (0, 3):
            w.box('steel', (2.86, 0.55, 0.5), (3.0, 0.63, 2.7), 0.012)
            w.box('lamp', (2.905, 0.535, 0.58), (2.955, 0.56, 2.62), 0.004)
        if s == 1:
            ac(w, 0.72, 0.02, 0.78, 0.52, 0.30, wall=0.62)
        if s == 2:
            louvre(w, 2.66, 3.06, 0.95, 1.85, 0.60, 0.10)
    pipe(w, [(3.14, 0.52, 0), (3.14, 0.52, TOP - 0.3)], 0.05, 'zinc', 1.4, wall=0.64, flange=0.016)
    belt(w, 'pale', 0.36)


def vents(w: Heap):
    """機械の階：換気扇・大きなよろい戸・曲がったダクト・黒と黄の縁"""
    panels(w, 'stone', (0, 1.08, 2.17, BAY), [k * STOREY / 2 for k in range(9)])
    ribs(w, 'steel', 0.30, 0.10)
    floors(w, 'steel', 0.34, 0.12)
    for s in storeys(w):
        if s == 0:
            fan(w, 0.90, 1.62, 0.58)
            fan(w, 2.32, 1.62, 0.58)
            for k in range(11):
                a = 0.14 + k * 0.27
                w.prism('ochre' if k % 2 else 'black', [(a, 0.16), (a + 0.27, 0.16), (a + 0.42, 0.42), (a + 0.15, 0.42)], WALL - 0.32, WALL, 'y')
        if s == 1:
            louvre(w, 0.30, 2.95, 0.45, 2.75, WALL - 0.06, 0.17, deep=0.18)
            w.boxes('steel', [(1.16, WALL - 0.14, 0.4), (2.05, WALL - 0.14, 0.4)], [(1.22, WALL, 2.8), (2.11, WALL, 2.8)], 0.01)
        if s == 2:
            louvre(w, 0.30, 1.30, 0.5, 1.9, WALL - 0.06, 0.12)
            w.loft('zinc', (1.62, 2.82, 0.35, 1.55), 0.10, [(0, WALL), (0, 0.24), (0.05, 0.18)])
            w.box('zinc', (1.92, 0.24, 1.5), (2.52, 0.74, 3.1), 0.02)
            for z in (1.7, 2.3, 2.9):
                w.box('zinc', (1.88, 0.20, z), (2.56, 0.78, z + 0.05), 0.008)
            bulkhead(w, 0.8, 2.45)
        if s == 3:
            fan(w, 1.05, 1.55, 0.78, out=0.30, mat='rust')
            w.box('ochre', (2.25, 0.46, 0.7), (2.95, WALL, 1.9), 0.02)
            w.boxes('lamp', [(2.33 + 0.12 * k, 0.445, 1.72) for k in range(4)], [(2.38 + 0.12 * k, 0.465, 1.77) for k in range(4)], 0.004)
            w.box('black', (2.35, 0.45, 1.25), (2.85, 0.465, 1.6), 0.004)
            for k in range(5):
                cable(w, [(2.36 + 0.1 * k, 0.62, 1.88), (2.36 + 0.1 * k, 0.64, 2.3), (2.0 - 0.06 * k, 0.72, 2.55 + 0.05 * k), (2.0 - 0.06 * k, 0.76, 2.95)], 0.02)
    pipe(w, [(0.14, 0.45, 0), (0.14, 0.45, 3.0), (0.14, 0.45, TOP - 0.3)], 0.06, 'red', 1.5, flange=0.02)
    belt(w, 'steel', 0.26)


def balconies(w: Heap):
    """張り出したベランダ：腰壁・引き戸・隣との仕切り・鉢植え・天井の灯り"""
    holes = [(0.22, 3.05, 0.12 + STOREY * s, 2.42 + STOREY * s) for s in range(4)]
    panels(w, 'plaster-green', (0, BAY), [STOREY * s for s in range(5)], holes)
    for s in storeys(w):
        window(w, 0.24, 2.02, 0.14, 2.38, 2, y=1.2, sill=None, mat='pale')
        window(w, 2.24, 3.02, 1.0, 2.2, 1, y=1.2, sill=None, mat='pale')
        w.box('plaster-green', (2.02, 1.12, 0.1), (3.05, 1.28, 1.0), 0.004)
        w.box('plaster-green', (2.02, 1.12, 2.2), (3.05, 1.28, 2.42), 0.004)
        w.box('plaster-green', (2.02, 1.12, 0.1), (2.24, 1.28, 2.42), 0.004)
        w.box('concrete', (0, 0.03, -0.14), (BAY, 1.0, 0.08), 0.016)
        w.box('stone', (0, 0.06, 0.0), (0.07, 1.1, STOREY - 0.14), 0.01)
        if s % 2:
            w.box('concrete', (0.0, 0.05, 0.06), (BAY, 0.15, 1.02), 0.014)
            w.box('steel', (0, 0.03, 1.10), (BAY, 0.075, 1.15), 0.01)
            w.boxes('steel', [(0.3 + 0.88 * k, 0.05, 1.0) for k in range(4)], [(0.33 + 0.88 * k, 0.07, 1.12) for k in range(4)], 0.004)
        else:
            rail(w, 0.07, BAY, 0.06, 0.06, 1.08, 0.115, 'steel')
            w.boxes('teal', [(0.12 + 1.06 * k, 0.085, 0.16) for k in range(3)], [(1.10 + 1.06 * k, 0.10, 0.92) for k in range(3)], 0.006) if s == 0 else None
        if s in (0, 3):
            ac(w, 2.2, 0.08, 0.82, 0.62, 0.34, wall=1.0)
        if s == 1:
            for x in (0.5, 0.95, 1.5):
                plant(w, x, 1.02, 0.12, 0.42)
            dish(w, 2.7, 1.55, 0.28, wall=0.5, out=0.3, turn=-0.4)
        if s == 2:
            cloth(w, 0.35, 1.0, 2.35, 0.40, 1.0, 'cloth-a', 'shirt')
            cloth(w, 1.12, 1.55, 2.35, 0.42, 0.7, 'cloth-c')
            cloth(w, 1.65, 2.45, 2.35, 0.40, 1.15, 'cloth-b')
            w.tube('steel', [(0.1, 0.41, 2.37), (BAY, 0.41, 2.37)], 0.014, 6)
        w.box('lamp', (1.45, 0.52, 3.07), (1.75, 0.66, 3.11), 0.006)
    pipe(w, [(BAY - 0.09, 0.93, 0), (BAY - 0.09, 0.93, TOP - 0.3)], 0.05, 'pale', 1.6)
    belt(w, 'concrete', 0.05)


def pods(w: Heap):
    """積み重ねた部屋の箱：丸い窓・段違いの出っ張り・すき間の配管"""
    w.box('black', (0, WALL + 0.25, 0), (BAY, WALL + 0.4, TOP), 0.001)
    pipe(w, [(0.10, 0.9, 0), (0.10, 0.9, TOP - 0.3)], 0.07, 'zinc', 1.2, wall=WALL + 0.25)
    pipe(w, [(3.14, 0.85, 0), (3.14, 0.85, TOP - 0.3)], 0.07, 'rust', 1.5, wall=WALL + 0.25)
    for s in storeys(w):
        y = (0.10, 0.30, 0.18, 0.06)[s]
        mat = ('white', 'pale', 'ochre', 'white')[s]
        w.loft('steel', (0.22, 3.02, 0.10, 3.06), 0.30, [(-0.012, y + 0.44), (-0.012, y + 0.40), (0.0, y + 0.40)], cap=False)
        cx, cz = 1.28 if s % 2 else 1.95, 1.66
        w.loft(mat, (0.22, 3.02, 0.10, 3.06), 0.30, [(0, 1.1), (0, y + 0.10), (0.03, y + 0.03), (0.09, y)], cap=False)
        w.pierced(mat, (0.31, 2.93, 0.19, 2.97), 0.21, (cx, cz, 0.80), y)
        w.disc('steel', cx, cz, 0.86, [(0, y + 0.02), (0, y - 0.045), (0.05, y - 0.06), (0.16, y - 0.05), (0.20, y + 0.10), (0.22, y + 0.34)], cap=False, smooth=True)
        w.disc('glass', cx, cz, 0.70, [(0, y + 0.22), (0.01, y + 0.22)])
        w.boxes('black', [(cx + 0.79 * math.cos(a) - 0.014, y - 0.062, cz + 0.79 * math.sin(a) - 0.014) for a in np.arange(12) * math.tau / 12], [(cx + 0.79 * math.cos(a) + 0.014, y - 0.05, cz + 0.79 * math.sin(a) + 0.014) for a in np.arange(12) * math.tau / 12], 0.004)
        side = 2.42 if s % 2 else 0.42
        louvre(w, side, side + 0.40, 0.5, 1.15, y - 0.005, 0.075, 'steel')
        w.text('ink' if mat == 'ochre' else 'print', f'0{s + 3}', side + 0.2, 2.45, y - 0.004, 0.42, 0.004)
        w.box('lamp', (side + 0.10, y - 0.02, 1.42), (side + 0.30, y + 0.01, 1.47), 0.004)
        w.boxes('steel', [(side + 0.06, y - 0.07, 1.65 + 0.16 * k) for k in range(3)], [(side + 0.34, y - 0.045, 1.675 + 0.16 * k) for k in range(3)], 0.004)
    belt(w, 'steel', 0.30)


def stairs(w: Heap):
    """外の非常階段：踊り場・折り返しの段・手すり・扉と灯り"""
    holes = [(0.35 if s % 2 else 2.0, 1.25 if s % 2 else 2.9, 0.08 + STOREY * s, 2.2 + STOREY * s) for s in range(4)]
    panels(w, 'board', (0, BAY), [STOREY * s for s in range(5)], holes)
    for s in storeys(w):
        flip = (lambda x: BAY - x) if s % 2 else (lambda x: x)
        door = sorted((flip(2.0), flip(2.9)))
        w.box('teal', (door[0], 0.98, 0.08), (door[1], 1.04, 2.2), 0.01)
        w.box('glass', (door[0] + 0.28, 0.965, 1.3), (door[1] - 0.28, 0.985, 1.9), 0.002)
        w.box('steel', (door[0] + 0.1, 0.94, 1.02), (door[0] + 0.24, 0.98, 1.06), 0.006)
        bulkhead(w, sum(door) / 2, 2.42)
        # 踊り場。足もとは、すき間のある網
        a, b = sorted((flip(1.95), flip(BAY)))
        w.box('steel', (a, 0.05, -0.13), (b, WALL, 0.0), 0.01)
        w.boxes('zinc', [(a + 0.02, 0.07 + 0.09 * k, 0.0) for k in range(9)], [(b - 0.02, 0.10 + 0.09 * k, 0.02) for k in range(9)], 0.003)
        rail(w, a, b, 0.0, 0.07, 1.02, 0.14, 'steel', True)
        # 上の階の踊り場へ上がる段
        low, high = np.array((flip(1.95), 0.0)), np.array((flip(0.30) if s < 3 else flip(0.62), STOREY if s < 3 else STOREY - 0.62))
        slope = (high - low)
        for y in (0.08, 0.62):
            w.prism('steel', [tuple(low + (0, -0.12)), tuple(high + (0, -0.12)), tuple(high + (0, 0.10)), tuple(low + (0, 0.10))], y, y + 0.03, 'y')
        n = 14
        at = [low + slope * (k + 0.5) / n for k in range(n)]
        w.boxes('zinc', [(x - 0.13, 0.10, z - 0.02) for x, z in at], [(x + 0.13, 0.64, z + 0.02) for x, z in at], 0.004)
        w.tube('steel', [(low[0], 0.09, low[1] + 1.0), (high[0], 0.09, high[1] + 1.0)], 0.022, 8)
        w.tube('steel', [(low[0], 0.09, low[1] + 0.55), (high[0], 0.09, high[1] + 0.55)], 0.012, 6)
        w.boxes('steel', [(x - 0.01, 0.085, z) for x, z in at[::2]], [(x + 0.01, 0.10, z + 1.0) for x, z in at[::2]], 0.003)
    belt(w, 'stone', 0.03)


def patchwork(w: Heap):
    """つぎはぎの壁：大きさの違う窓・あとから付けた室外機・波板・垂れた線"""
    holes = [(0.30, 1.15, 1.10, 2.05), (1.55, 2.05, 1.55, 2.05), (0.35, 1.75, 4.15, 5.35), (2.35, 2.95, 4.60, 5.20),
             (0.30, 0.90, 7.75, 8.70), (1.30, 2.70, 7.55, 8.55), (0.55, 1.15, 10.95, 11.55), (1.70, 2.85, 10.75, 11.75)]
    panels(w, 'tile-cream', (0, 1.3, BAY), (0, 2.6, STOREY * 2, 9.1, TOP), holes)
    for k, (a, b, c, d) in enumerate(holes):
        window(w, a, b, c, d, 2 if b - a > 1 else 1, sill='concrete' if k % 3 else None, mat='steel' if k % 2 else 'white')
    cage(w, 0.24, 1.82, 4.05, 5.45, 0.30)
    cage(w, 1.62, 2.92, 10.65, 11.85, 0.18, 0.12)
    for x, z, big in ((2.20, 1.05, 0.9), (2.24, 1.80, 0.86), (1.86, 3.60, 0.8), (0.95, 6.75, 0.9), (0.1, 9.35, 0.84), (1.05, 9.55, 0.78), (1.98, 9.30, 0.92)):
        ac(w, x, z, big, big * 0.7, 0.32 + 0.04 * (big > 0.85), 'white' if z < 9 or x > 1 else 'zinc', hose=0.7)
    corrugated(w, 2.05, 3.2, 5.9, 7.3, WALL - 0.05, 'rust')
    corrugated(w, 0.0, 1.2, 2.55, 3.35, WALL - 0.04, 'zinc')
    w.box('wood', (2.10, WALL - 0.04, 8.85), (3.05, WALL, 9.2), 0.005)
    for x0, x1, z in ((0.2, 1.3, 2.25), (1.2, 2.85, 8.78), (1.6, 2.95, 12.05)):
        w.prism('teal' if z < 5 else 'red', [(WALL, z + 0.22), (0.20, z - 0.04), (0.20, z - 0.07), (WALL, z + 0.18)], x0, x1)
    pipe(w, [(3.12, 0.76, 0), (3.12, 0.76, 6.0), (2.9, 0.76, 6.2), (2.9, 0.76, TOP - 0.3)], 0.06, 'zinc', 1.2, flange=0.02)
    pipe(w, [(1.38, 0.78, 2.4), (1.38, 0.78, 6.4), (0.12, 0.78, 6.4), (0.12, 0.78, TOP - 0.3)], 0.035, 'pale', 0.9)
    for z, sag in ((3.45, 0.35), (6.62, 0.5), (9.2, 0.4)):
        bundle(w, (0.0, 0.62, z), (BAY, 0.62, z), 6, sag, 0.07)
    dish(w, 0.5, 5.9, 0.28, turn=0.6)
    bulkhead(w, 2.55, 2.72)
    belt(w, 'stone', 0.24)


def mural(w: Heap):
    """窓のない大きな壁：はげた、うさぎの絵・線の棚・小さな換気口。上の階だけ、窓が 2 つ"""
    holes = [(0.45, 1.25, 10.9, 11.8), (2.0, 2.8, 10.9, 11.8)]
    panels(w, 'plaster', (0, 1.625, BAY), [k * STOREY / 2 for k in range(9)], holes, y=0.74)
    for a, b, c, d in holes:
        window(w, a, b, c, d, 1, wall=0.74)
    y = 0.735
    # 上から 2 階ぶんの、うさぎの顔。耳の片方は折れている
    w.disc('mural-red', 1.62, 5.2, 1.18, [(0, y), (0.004, y)])
    for low, high, wide in (((1.10, 6.1), (0.80, 8.7), 0.40), ((2.10, 6.1), (2.45, 7.7), 0.40)):
        d = np.array(high) - low
        side = np.array((-d[1], d[0])) / np.linalg.norm(d) * wide
        w.prism('mural-red', [tuple(np.array(low) + d * t + side * math.sin(math.pi * (0.16 + 0.80 * t)) * s) for s, ts in ((1, np.linspace(0, 1, 14)), (-1, np.linspace(1, 0, 14))) for t in ts], y, 0.75, 'y')
    w.prism('mural-red', [(2.12, 7.75), (2.75, 7.9), (3.10, 7.2), (2.95, 6.75), (2.7, 7.2)], y, 0.75, 'y')
    for x in (1.18, 2.06):
        w.prism('mural-ink', [(x - 0.20, 5.30), (x - 0.12, 5.22), (x + 0.20, 5.54), (x + 0.12, 5.62)], y - 0.004, y, 'y')
        w.prism('mural-ink', [(x - 0.20, 5.54), (x - 0.12, 5.62), (x + 0.20, 5.30), (x + 0.12, 5.22)], y - 0.004, y, 'y')
    w.prism('mural-ink', [(1.50, 4.86), (1.74, 4.86), (1.62, 4.72)], y - 0.004, y, 'y')
    w.text('mural-ink', 'SORA', 1.62, 3.55, y, 0.86, 0.004)
    w.boxes('steel', [(0, 0.46, 9.52), (0, 0.46, 9.86)], [(BAY, 0.70, 9.55), (BAY, 0.70, 9.89)], 0.004)
    w.boxes('steel', [(0.1 + 0.4 * k, 0.48, 9.52) for k in range(8)], [(0.13 + 0.4 * k, 0.74, 9.89) for k in range(8)], 0.004)
    for k, z in enumerate(np.linspace(9.58, 9.84, 6)):
        cable(w, [(x, 0.55 + 0.02 * (k % 2), z + 0.012 * math.sin(x * 2 + k)) for x in np.linspace(0, BAY, 12)], 0.018 + 0.006 * (k % 2), ('rubber', 'red', 'rubber')[k % 3])
    for x, z in ((0.45, 0.9), (1.45, 0.9), (2.45, 0.9), (0.45, 2.0), (2.45, 2.0)):
        louvre(w, x, x + 0.4, z, z + 0.4, 0.72, 0.09)
    pipe(w, [(3.05, 0.62, 0), (3.05, 0.62, TOP - 0.3)], 0.07, 'zinc', 1.4, wall=0.74, flange=0.022)
    ac(w, 1.25, 10.05, 0.9, 0.62, 0.34, wall=0.74)
    bulkhead(w, 0.95, 2.75, 0.74)
    belt(w, 'concrete', 0.28)


def strips(w: Heap):
    """金属の板張り：縦に長い窓 2 列・折れながら上がる光る管・斜めの継ぎ目"""
    w.box('black', (0, WALL + 0.2, 0), (BAY, WALL + 0.4, TOP), 0.001)
    for x0, x1 in ((0, 0.42), (1.22, 2.03), (2.83, BAY)):
        for k in range(8):
            z = k * STOREY / 2
            tilt = 0.22 * (x1 - x0) * (1 if k % 2 else -1)
            w.prism('teal' if (k + int(x0 * 3)) % 5 == 0 else 'steel', [(x0 + 0.007, z + 0.007), (x1 - 0.007, z + tilt + 0.007), (x1 - 0.007, z + STOREY / 2 - tilt - 0.007), (x0 + 0.007, z + STOREY / 2 - 0.007)], 0.50, WALL + 0.2, 'y')
    for x0, x1 in ((0.42, 1.22), (2.03, 2.83)):
        w.box('glass', (x0, 1.02, 0), (x1, 1.03, TOP - 0.3), 0.001)
        zs = [k * STOREY / 3 for k in range(12)]
        w.boxes('steel', [(x0, 0.92, z - 0.03) for z in zs], [(x1, 1.03, z + 0.03) for z in zs], 0.006)
        w.boxes('steel', [(x0, 0.72, STOREY * s - 0.22) for s in (1, 2, 3)], [(x1, 1.03, STOREY * s + 0.22) for s in (1, 2, 3)], 0.02)
        w.boxes('steel', [(x0 - 0.02, 0.45, 0), (x1 - 0.03, 0.45, 0)], [(x0 + 0.03, 1.0, TOP - 0.4), (x1 + 0.02, 1.0, TOP - 0.4)], 0.01)
    line = [(1.45, 0.42, 0.1), (1.45, 0.42, 3.6), (1.80, 0.42, 4.1), (1.80, 0.42, 8.3), (1.45, 0.42, 8.8), (1.45, 0.42, TOP - 0.45)]
    neon(w, line, 0.026)
    for z in np.arange(0.6, TOP - 0.6, 1.3):
        x = np.interp(z, [p[2] for p in line], [p[0] for p in line])
        w.box('steel', (x - 0.05, 0.40, z), (x + 0.05, 0.52, z + 0.05), 0.006)
    ac(w, 1.22, 6.9, 0.8, 0.56, 0.32, 'zinc', wall=0.50)
    louvre(w, 2.93, 3.17, 4.3, 5.9, 0.49, 0.10)
    belt(w, 'steel', 0.18, True)


UPPER = (homes, closets, office, risers, portholes, vents, balconies, pods, stairs, patchwork, mural, strips)
