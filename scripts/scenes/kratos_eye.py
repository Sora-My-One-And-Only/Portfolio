"""
板の向こうの、大蛇の目（God of War の世界の彩蛋）。目のまわりの鱗と、金色の虹彩。ひとみは、ページの中で、その場で開け閉めするので、ここでは描かない。
使い方: blender -b --factory-startup -P scripts/scenes/kratos_eye.py -- 書き出すフォルダ
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import kit
from kratos_axe import far, rough_, step
from kratos_film import dress, shoot, smoothed, stuff

# 目玉の半径と、写す広さの半分（u）
EYE, WIDE, TALL = 6.5, 11.0, 14.0
GAP = 0.055


def plates(at):
    """いちばん近い鱗の番号と、鱗の境目までの距離、鱗の中での場所"""
    rng, seeds = np.random.default_rng(7), []
    for ring, (r, n) in enumerate(((8.35, 11), (10.9, 17), (13.4, 24), (15.9, 31), (18.4, 38))):
        for k in range(n):
            a = 2 * np.pi * (k + 0.5 * (ring % 2) + rng.uniform(-0.10, 0.10)) / n
            seeds.append((np.cos(a) * r * 0.98, np.sin(a) * r * 1.03))
    seeds = np.array(seeds)
    d = np.linalg.norm(at[:, None] - seeds[None], axis=-1)
    order = np.argsort(d, 1)[:, :3]
    first, near = order[:, 0], np.full(len(at), 1e9)
    for k in (1, 2):
        other = seeds[order[:, k]]
        mid, way = (seeds[first] + other) / 2, other - seeds[first]
        near = np.minimum(near, ((mid - at) * way).sum(1) / np.linalg.norm(way, axis=1))
    return first, near, at - seeds[first]


def fibres(at):
    """虹彩：たてのひとみから、まわりへ広がる、細い網のような筋"""
    # まっすぐな線に見えないよう、場所をゆらしておく
    bent = at + 0.30 * np.c_[rough_(at, 1.3, 11, 3), rough_(at, 1.3, 12, 3)] + 0.07 * np.c_[rough_(at, 0.35, 13, 2), rough_(at, 0.35, 14, 2)]
    foot = np.c_[np.zeros(len(at)), np.clip(bent[:, 1] * 0.55, -EYE * 0.42, EYE * 0.42)]
    away = bent - foot
    r, a = np.linalg.norm(away, axis=1), np.arctan2(away[:, 1], np.abs(away[:, 0]))
    lane = foot[:, 1] * 1.2 + a * 3.0 + np.where(at[:, 0] < 0, 40.0, 0.0)
    thin = 1 - 2 * np.abs(rough_(np.c_[lane * 7.5, r * 0.55], 1.0, 21, 3))
    thick = rough_(np.c_[lane * 1.8, r * 0.45], 1.0, 22, 2)
    # 筋どうしをつなぐ網の目と、くぼんだ所
    web = 1 - 2 * np.abs(rough_(np.c_[lane * 3.2, r * 1.5], 1.0, 23, 2))
    pits = rough_(np.c_[lane * 2.2, r * 1.0], 1.0, 24, 2)
    return np.linalg.norm(at, axis=1), thin, thick, web, pits


def main(folder):
    kit.start()
    xs, zs = np.meshgrid(np.arange(-WIDE - 1, WIDE + 1 + GAP, GAP), np.arange(-TALL - 1, TALL + 1 + GAP, GAP))
    at = np.c_[xs.ravel(), zs.ravel()]
    far_ = np.linalg.norm(at, axis=1)
    one, near, local = plates(at)
    rng = np.random.default_rng(3)
    lift, hue, lean = rng.uniform(-0.18, 0.18, 200)[one], rng.uniform(-1, 1, 200)[one], rng.uniform(-0.05, 0.05, (200, 2))[one]
    # 鱗：ふくらんだ板。真ん中に、外へ向かう低い稜線が通る
    out = at / np.maximum(far_, 1e-3)[:, None]
    side = local[:, 0] * out[:, 1] - local[:, 1] * out[:, 0]
    keel = np.exp(-(side / 0.30) ** 2) * step(0.15, 0.8, near)
    lines = np.sin((local * out).sum(1) * 13 + 2.2 * np.abs(side)) * step(0.10, 0.5, near)
    skin = 0.95 * step(0.0, 1.15, near) ** 0.55 + lift + (local * lean).sum(1) + 0.13 * keel + 0.018 * lines
    skin += 0.030 * rough_(at, 0.32, 31, 3)
    skin += 0.9 * np.exp(-((far_ - EYE - 1.5) / 1.9) ** 2)
    # 目玉：つやのある、なめらかな丸み。縁は、まぶたのないふちに、少しもぐる
    dome = np.sqrt(np.maximum(0, 1 - (far_ / (EYE * 1.18)) ** 2)) * 3.3 - 1.15
    rim = step(EYE - 0.10, EYE + 0.22, far_)
    high = dome * (1 - rim) + (skin + 0.35) * rim
    high = high + 0.20 * np.exp(-((far_ - EYE - 0.30) / 0.22) ** 2) - 0.50 * np.exp(-((far_ - EYE + 0.02) / 0.14) ** 2)
    high -= high.min() - 0.05
    w, h = xs.shape[1], xs.shape[0]
    index = np.arange(w * h).reshape(h, w)
    faces = np.c_[index[:-1, :-1].ravel(), index[:-1, 1:].ravel(), index[1:, 1:].ravel(), index[1:, :-1].ravel()]
    face = smoothed(kit.mesh('eye', np.c_[at[:, 0], -high, at[:, 1]].tolist(), faces.tolist(), [stuff('skin', 0.4, 0.85, 1.0, (3, 3, 3), 0.22)]))
    # 色：鱗は、深い青緑。境目は暗く、稜線は明るい
    tone = np.array((0.045, 0.098, 0.105)) * (1 + 0.26 * hue + 0.9 * keel * 0.5 + 0.30 * rough_(at, 0.8, 41, 3))[:, None]
    tone += (np.array((0.10, 0.105, 0.060)) - tone) * (step(0.35, 1.2, near) * (0.30 + 0.25 * hue))[:, None]
    tone *= (0.25 + 0.75 * step(0.02, 0.30, near))[:, None]
    r, thin, thick, web, pits = fibres(at)
    spread = np.clip(r / EYE, 0, 1)
    iris = np.array((1.0, 0.60, 0.10)) * ((1 - spread) ** 0.5)[:, None] + np.array((0.50, 0.105, 0.010)) * spread[:, None]
    iris *= (0.42 + 0.50 * thin.clip(0) ** 1.6 + 0.42 * web.clip(0) ** 2.2 + 0.34 * thick).clip(0.10)[:, None]
    iris *= (1 - 0.75 * step(0.18, 0.55, pits) * step(0.12, 0.35, spread))[:, None]
    iris += np.array((1.0, 0.78, 0.26)) * (thin.clip(0) ** 5 * 0.30 * step(1.0, 0.3, spread))[:, None]
    iris *= (1 - 0.90 * step(EYE - 1.5, EYE - 0.15, far_))[:, None]
    tone = tone * rim[:, None] + iris.clip(0.004) * (1 - rim)[:, None]
    dress(face, face.data.materials[0], tone.clip(0, 1), 0.35 * rim)
    shoot(folder, 'eye', anchor=(0, 0), tall=4.2, unit=26, margin=-1.0)


if __name__ == '__main__':
    main(kit.arguments()[0])
