/**
 * ペンで引いた線。どれも短い線分の集まりで、1 本ずつ、いつ書かれるかを持っている（描くのは arcane-ink.ts）。
 * 手で引いたように、わずかにゆれ、筆圧が変わる
 */
export type Point = [number, number];
/** 墨・金・章の色の墨（火・水・雷・風）・表紙の青緑 */
export const HUE = { ink: 0, gold: 1, fire: 2, water: 3, thunder: 4, wind: 5, teal: 6 } as const;
/** 線の動き方：紙のまま・標志のまわりをゆっくり回る（小さな印の下は通らない）・回らないが、小さな印の下は通らない・大きな輪と一緒に回る */
export const RING_OF = { still: 0, turning: 1, broken: 2, band: 3 } as const;

export interface Hand {
  /** 太さ */
  w: number;
  hue?: number;
  /** 書く順番の組。0 が真ん中の陣、1〜4 が火・水・雷・風の区画 */
  part?: number;
  ring?: number;
  /** 書き始めと書き終わり（0〜1） */
  from?: number;
  to?: number;
  /** 平たいペン先の向き（ラジアン）。書くと、向きによって太さが変わる */
  nib?: number;
  /** 入りと抜きを、長さのどれだけ（0〜1）かけて細くするか。風や稲妻のように、先のとがる線に使う */
  taper?: readonly [number, number];
}

const { sin, cos, PI, abs, floor, atan2, max, min, ceil } = Math;
export const chance = (n: number) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - floor(x); };
/** なめらかなむら（−1〜1） */
export const drift = (x: number) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return (chance(i) + (chance(i + 1) - chance(i)) * k) * 2 - 1; };

/** 1 本の線分が持つ数：両端・両端の太さと書かれる時・組と色と動き方 */
export const STRIDE = [4, 4, 3];
const LONG = 11;

export class Pen {
  private data: number[] = [];
  private seed = 0;
  /** hand に part を書かなかった線の、書く順番の組 */
  part = 0;
  get count() { return this.data.length / LONG; }
  get lines() { return new Float32Array(this.data); }

  /** 点から点へ、手で引いた線 */
  stroke(points: readonly Point[], { w, hue = HUE.ink, part = this.part, ring = 0, from = 0, to = 1, nib, taper }: Hand) {
    const n = this.seed += 7.3, last = points.length - 1;
    const width = (i: number) => {
      const a = points[max(0, i - 1)], b = points[min(last, i + 1)];
      const flat = nib === undefined ? 1 : 0.34 + 0.82 * abs(sin(atan2(b[1] - a[1], b[0] - a[0]) - nib));
      // 入りと抜きは細くする
      const t = i / last, ends = taper ? min(1, t / max(taper[0], 1e-3), (1 - t) / max(taper[1], 1e-3)) ** 0.8 * 0.94 + 0.06 : last > 3 ? min(1, 0.5 + min(i, last - i) * 0.3) : 1;
      return w * flat * ends * (1 + 0.32 * drift(i * 0.21 + n));
    };
    for (let i = 0; i < last; i++) {
      const at = (k: number) => from + (to - from) * k / last;
      this.data.push(...points[i], ...points[i + 1], width(i), width(i + 1), at(i), at(i + 1), part, hue, ring);
    }
  }

  /** 円の一部 */
  arc(r: number, a: number, b: number, hand: Hand, x = 0, y = 0) {
    const n = this.seed + 3.1, long = abs(b - a) * r, count = max(6, ceil(long / min(0.034, max(0.0022, r * 0.11)))), sway = min(0.0012, r * 0.005);
    this.stroke(Array.from({ length: count + 1 }, (_, i) => {
      const q = a + (b - a) * i / count, far = r + sway * drift(q * 3.1 + n) + sway * 0.35 * drift(q * 13 + n);
      return [x + cos(q) * far, y + sin(q) * far];
    }), hand);
  }

  /** 書いておいた字や印を、大きさ size で、x・y へ。turn は向き */
  shape(paths: readonly (readonly Point[])[], x: number, y: number, size: number, turn: number, hand: Hand) {
    const c = cos(turn) * size, s = sin(turn) * size, long = paths.reduce((sum, p) => sum + p.length, 0), { from = 0, to = 1 } = hand;
    let done = 0;
    for (const path of paths) {
      const start = from + (to - from) * done / long;
      done += path.length;
      this.stroke(path.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), { ...hand, from: start, to: from + (to - from) * done / long });
    }
  }

  /** まっすぐな線。長いほど、少したわむ */
  line(ax: number, ay: number, bx: number, by: number, hand: Hand) {
    const n = this.seed + 1.7, long = Math.hypot(bx - ax, by - ay), count = max(2, ceil(long / 0.03)), nx = -(by - ay) / (long || 1), ny = (bx - ax) / (long || 1);
    this.stroke(Array.from({ length: count + 1 }, (_, i) => {
      const t = i / count, off = 0.0014 * drift(t * long * 5 + n) * min(1, long * 3);
      return [ax + (bx - ax) * t + nx * off, ay + (by - ay) * t + ny * off];
    }), hand);
  }

  dot(x: number, y: number, size: number, hand: Omit<Hand, 'w'>) { this.stroke([[x - size * 0.02, y], [x + size * 0.02, y]], { ...hand, w: size }); }

  /** 根もとが太く、先がとがった針。太さは、少しくぼむように細くなる */
  needle(ax: number, ay: number, bx: number, by: number, root: number, { hue = HUE.ink, part = this.part, ring = 0, from = 0, to = 1 }: Omit<Hand, 'w'>) {
    const cuts = [0, 0.12, 0.3, 0.6, 1], wide = (t: number) => root * (1 - t) ** 1.55 + root * 0.03;
    for (let i = 0; i < 4; i++) {
      const [s, e] = [cuts[i], cuts[i + 1]], at = (t: number): Point => [ax + (bx - ax) * t, ay + (by - ay) * t];
      this.data.push(...at(s), ...at(e), wide(s), wide(e), from + (to - from) * s, from + (to - from) * e, part, hue, ring);
    }
  }
  /** 羅針盤の星。長い針と短い針が 2 本ずつ、斜めに小さな針が 4 本 */
  star(x: number, y: number, long: number, wide: number, turn: number, hand: Omit<Hand, 'w'>) {
    const { from = 0, to = 1 } = hand, root = min(long, wide) * 0.42;
    for (let i = 0; i < 8; i++) {
      const a = turn + i * PI / 4, r = i % 2 ? min(long, wide) * 0.42 : i % 4 ? wide : long, t = from + (to - from) * 0.5 * (i % 2 ? 1 : 0);
      this.needle(x, y, x + cos(a) * r, y + sin(a) * r, i % 2 ? root * 0.62 : root, { ...hand, from: t, to: t + (to - from) * 0.5 });
    }
  }

  /** 銅版画の影のような、斜めの細い線の並び。輪にそって並べる */
  hatch(r0: number, r1: number, a: number, b: number, gap: number, lean: number, hand: Hand, x = 0, y = 0) {
    const count = floor(abs(b - a) * r0 / gap), { from = 0, to = 1 } = hand;
    for (let i = 0; i < count; i++) {
      const q = a + (b - a) * (i + 0.35 * chance(i + r0)) / count, far = r1 - (r1 - r0) * 0.55 * chance(i * 3 + r1);
      this.stroke([[x + cos(q) * r0, y + sin(q) * r0], [x + cos(q + lean) * far, y + sin(q + lean) * far]], { ...hand, from: from + (to - from) * i / count, to: from + (to - from) * (i + 1) / count });
    }
  }

  /** 円の上に点を打つ */
  dots(r: number, a: number, b: number, count: number, size: number, hand: Omit<Hand, 'w'>, x = 0, y = 0) {
    const { from = 0, to = 1 } = hand;
    for (let i = 0; i < count; i++) {
      const q = a + (b - a) * i / count;
      this.dot(x + cos(q) * r, y + sin(q) * r, size * (1 + 0.25 * drift(i * 1.7)), { ...hand, from: from + (to - from) * i / count, to: from + (to - from) * (i + 1) / count });
    }
  }

  /** 円の上の目もり。every 本ごとに長くする */
  ticks(r0: number, r1: number, a: number, b: number, count: number, hand: Hand, every = 0, x = 0, y = 0) {
    const { from = 0, to = 1 } = hand;
    for (let i = 0; i <= count; i++) {
      const q = a + (b - a) * i / count, far = every && i % every === 0 ? r1 + (r1 - r0) * 0.8 : r1, t = from + (to - from) * i / (count + 1);
      this.stroke([[x + cos(q) * r0, y + sin(q) * r0], [x + cos(q) * far, y + sin(q) * far]], { ...hand, from: t, to: t + (to - from) / (count + 1) });
    }
  }
}
