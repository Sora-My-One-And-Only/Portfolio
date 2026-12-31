"""
It Takes Two の世界の、縫い付けるボタン。縁が厚く、内側がくぼみ、打ちぬいた 4 つの穴に、撚った糸が通っている。
景色（src/lib/scene/pair-patchwork.ts）につるしたボタンと、同じ一組に見せるため、縁の幅・穴の場所・糸の色をそろえる。
長さは、半径を 1 とする。表は -y（こちら）を向き、真ん中が原点。
"""
import math

import numpy as np

from kit import tube_shape
from paintwork import noise
from stuffed import TAU, cloth, curve, lin, material, sheet, unit

CREAM = '#fff1d8'
# 断面（真ん中からの距離、表の高さ）。縁は丸い土手で、内側へ 1 段下りてから、皿のようにくぼむ
PROFILE = ((0.0, 0.050), (0.20, 0.054), (0.40, 0.068), (0.58, 0.092), (0.690, 0.116), (0.722, 0.126), (0.740, 0.142), (0.752, 0.170), (0.766, 0.206), (0.790, 0.238), (0.830, 0.262), (0.875, 0.270), (0.920, 0.262),
           (0.958, 0.236), (0.984, 0.196), (0.997, 0.146), (1.0, 0.090), (1.0, -0.060), (0.994, -0.110), (0.974, -0.146), (0.940, -0.166), (0.880, -0.172))
# 穴の壁の深さ・口の丸み
DEEP, LIP = 0.34, 0.026

resin = lambda: material('resin', 0.30, coat=0.22, shine=0.26)
smooth = lambda x: x * x * (3 - 2 * x)


def yarn(points, thick, tint=CREAM, plies=3, pitch=6.2, fine=150):
    """撚った糸。細い糸 plies 本を、芯の線に巻きつける。pitch は、ひと巻きの長さ（太さの何倍か）、fine は、芯の線を刻む数"""
    line, far = curve(points, fine)
    way = unit(np.gradient(line, axis=0))
    side = unit(np.cross(way, np.array([0.0, -1.0, 0.0]) + 1e-6))
    up = np.cross(side, way)
    turn = np.linspace(0, far, len(line)) / (thick * pitch) * TAU
    made = []
    for k in range(plies):
        a = turn + k * TAU / plies
        core = line + (np.cos(a)[:, None] * side + np.sin(a)[:, None] * up) * thick * 0.50
        verts, _ = tube_shape([(tuple(p), thick * 0.56) for p in core], 10)
        made.append(sheet('yarn', np.array(verts).reshape(len(core), 10, 3), lin(tint), cloth(), closed=True))
    return made


def stitch(a, b, thick, strands=3, spread=0.046):
    """穴 a から穴 b へ渡した糸。何度も通したので、少しずつずれて並ぶ。a と b は（横、縦）"""
    a, b = np.array(a, float), np.array(b, float)
    way = unit(b - a)
    side, long_ = np.array([-way[1], way[0]]), np.linalg.norm(b - a)
    made = []
    for k in range(strands):
        off = k - (strands - 1) / 2
        # 途中で、となりの糸へ、わずかに寄る
        bend = (0.35 * math.sin(2.1 * k + 0.7), 0.25 * math.sin(3.3 * k + 1.9))
        rows = [(-0.10, -0.24, 0.55), (0.03, -0.02, 0.62), (0.13, 0.082, 0.84), (0.34, 0.100, 1.0 + bend[0] * 0.3), (0.66, 0.100, 1.0 + bend[1] * 0.3), (0.87, 0.082, 0.84), (0.97, -0.02, 0.62), (1.10, -0.24, 0.55)]
        crest = 0.012 if k == strands // 2 else 0.0
        made += yarn([_at(a + way * long_ * t + side * off * spread * wide, h + (crest if h > 0 else 0)) for t, h, wide in rows], thick)
    return made


def _at(flat, high):
    """表の上の場所（横、縦）と高さから、立体の場所へ"""
    return (flat[0], -high, flat[1])


def button(tint, holes=0.24, tall=0.42, bore=0.072, groove=True, cross=False, thick=0.0250):
    """tint は樹脂の色。holes と tall は、穴の横と縦の場所。groove は、糸が沈む溝。cross なら、糸を十字に渡す"""
    turns, rings = 1440, 900
    # 断面の角を、なめらかにつなぐ
    line, _ = curve([(x, y, 0) for x, y in PROFILE], 4000)
    along = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line[:, :2], axis=0).T))])
    r, high = (np.interp(np.linspace(0, along[-1], rings), along, line[:, i]) for i in (0, 1))
    r = np.maximum(r, 0)
    face = np.arange(rings) < np.argmax(r > 0.70)
    a = np.linspace(0, TAU, turns, endpoint=False)
    x, z = r[:, None] * np.cos(a), r[:, None] * np.sin(a)
    y = np.broadcast_to(high[:, None], x.shape).copy()
    near = np.full(x.shape, 9.0)
    for sx in (-1, 1):
        for sz in (-1, 1):
            near = np.minimum(near, np.hypot(x - sx * holes, z - sz * tall))
    near[~face] = 9.0
    if groove:
        for sz in (-1, 1):
            q = np.hypot(np.maximum(np.abs(x) - holes, 0), z - sz * tall)
            y -= np.where(face[:, None], 0.030 * smooth(np.clip((bore + 0.085 - q) / 0.055, 0, 1)), 0)
    lip = np.clip((bore + LIP - near) / LIP, 0, 1)
    y -= LIP * (1 - np.sqrt(np.clip(1 - lip ** 2, 0, 1))) + DEEP * smooth(np.clip((bore - near) / 0.012, 0, 1))
    at = np.stack([x, -y, z], -1)
    # 樹脂を流したときの、ゆるい渦のむら
    p = np.stack([x, z, np.zeros_like(x)], -1).reshape(-1, 3)
    warp = noise(p, 1.3, 3, 2.0)
    swirl = noise(np.stack([p[:, 0] * 1.2 + warp * 0.9, p[:, 1] * 3.0 + warp * 1.4, p[:, 2]], 1), 1.0, 3, 5.0).reshape(x.shape)
    colour = lin(tint) * (1 + 0.17 * swirl)[..., None]
    # よくさわる縁の上は、少し白くすれている
    colour = colour + (lin('#fff3e2') - colour) * (0.045 * smooth(np.clip((y - 0.236) / 0.034, 0, 1)))[..., None]
    # 穴の中は、光が届かない
    colour = colour * np.where(near < bore, 0.35, 1.0)[..., None]
    made = [sheet('button', at, colour, resin(), closed=True)]
    if cross:
        made += stitch((-holes, -tall), (holes, tall), thick, 2, 0.052) + [_lift(one, 0.045) for one in stitch((-holes, tall), (holes, -tall), thick, 2, 0.052)]
    else:
        for sz in (-1, 1):
            made += stitch((-holes, sz * tall), (holes, sz * tall), thick)
    return made


def _lift(one, by):
    """上に重なる糸を、下の糸の太さだけ、手前へ出す"""
    n = len(one.data.vertices)
    at = np.empty(n * 3, np.float32)
    one.data.vertices.foreach_get('co', at)
    at = at.reshape(n, 3)
    at[:, 1] -= by * np.clip((-at[:, 1] - 0.02) / 0.06, 0, 1)
    one.data.vertices.foreach_set('co', at.ravel())
    one.data.update()
    return one
