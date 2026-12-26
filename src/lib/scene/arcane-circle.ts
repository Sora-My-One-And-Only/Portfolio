import { EMBLEMS, RUNES, trace } from './arcane-glyphs';
import { SEAL } from './arcane-ink';
import { HUE, Pen, RING_OF, type Hand, type Point } from './arcane-pen';
import { RING } from './arcane-sheet';

/**
 * 紙に書く、1 つの大きな魔法陣。真ん中に標志を囲む輪、斜めの 4 か所に、火・水・雷・風の陣、いちばん外に、呪文を書く帯。
 * 章を読む所（上下左右の、幅 1 の帯）には、何も書かない：文章の下に線が来ないようにするため。陣は、章と章の間で紙を回すときに、画面の真ん中を通る
 */

const { PI, sin, cos } = Math;
const HALF = PI / 2, QUARTER = PI / 4, TAU = PI * 2;
/** 線の太さ：輪・ふつう・細い・いちばん細い */
const HEAVY = 0.0056, MAIN = 0.0036, FINE = 0.002, HAIR = 0.0013;
/** 斜めの陣の、真ん中からの遠さと、大きさ */
export const ROUND = { at: 1.262, r: 0.335 };
/** 表紙では、紙が 90 度回っている。そこで上を向くように書く */
const UP = -HALF;

/** 升（10×10 か 100×100）に書いた字を、線の列にする */
const rune = (i: number) => trace(RUNES[i % RUNES.length], 0.9) as Point[][];
const emblem = (i: number) => trace(EMBLEMS[i], 5) as Point[][];

/** 輪にそって、文字を並べる */
function runes(pen: Pen, r: number, count: number, size: number, hand: Hand, seed: number, x = 0, y = 0) {
  const { from = 0, to = 1 } = hand;
  for (let i = 0; i < count; i++) {
    const a = TAU * i / count + seed, t = from + (to - from) * i / count;
    pen.shape(rune(i * 7 + seed * 10 | 0), x + cos(a) * r, y + sin(a) * r, size / 10, a + HALF, { ...hand, from: t, to: t + (to - from) / count });
  }
}

/** 標志を囲む輪。上から右回りに、ひと息で書く */
function middle(pen: Pen) {
  const top = PI, all = top + TAU, round = (r: number, w: number, from: number, to: number, hue = 0) => pen.arc(r, top, all, { w, hue, ring: RING_OF.broken, from, to });
  round(0.452, FINE, 0, 0.3);
  round(0.462, HEAVY, 0.02, 0.36);
  round(0.545, HEAVY, 0.08, 0.44);
  round(0.556, FINE, 0.12, 0.5, HUE.gold);
  runes(pen, 0.5035, 30, 0.047, { w: MAIN, ring: RING_OF.turning, nib: -0.7, from: 0.3, to: 0.78 }, 0);
  pen.ticks(0.556, 0.566, top, all, 144, { w: HAIR, hue: HUE.gold, ring: RING_OF.broken, from: 0.4, to: 0.8 }, 6);
  // 4 つの印。色は、それぞれの章の墨
  for (let i = 0; i < 4; i++) {
    const a = i * HALF - QUARTER, x = cos(a) * 0.53, y = sin(a) * 0.53, hue = HUE.fire + i, from = 0.36 + i * 0.07, to = from + 0.22;
    pen.arc(SEAL.r, 0, TAU, { w: MAIN, hue, from, to }, x, y);
    pen.arc(SEAL.r * 0.88, 1, 1 + TAU, { w: HAIR, hue, from: from + 0.05, to }, x, y);
    pen.shape(emblem(i), x, y, SEAL.r * 1.12 / 100, UP, { w: MAIN * 0.86, hue, from: from + 0.1, to: to + 0.08 });
    // 陣へ伸びる、2 本の線と星
    const long = (r: number, side: number): Point => [cos(a) * r - sin(a) * side, sin(a) * r + cos(a) * side], end = ROUND.at - ROUND.r;
    for (const side of [-0.006, 0.006]) pen.line(...long(0.612, side), ...long(end, side), { w: HAIR, from: 0.6, to: 0.85 });
    pen.star(cos(a) * 0.765, sin(a) * 0.765, 0.05, 0.03, a, { hue: HUE.gold, from: 0.75, to: 0.95 });
  }
}

/** 斜めの陣の、真ん中の印を囲む輪の大きさ（陣の半径に対する割合） */
const CORE = 0.36;
/** 線を、真ん中の印にかかる所で切って書く。近い所は、点を細かく取ってあること */
function clear(pen: Pen, points: Point[], x: number, y: number, core: number, hand: Hand) {
  let run: Point[] = [];
  const end = () => { if (run.length > 1) pen.stroke(run, hand); run = []; };
  for (const p of points) { if (Math.hypot(p[0] - x, p[1] - y) < core) end(); else run.push(p); }
  end();
}
const steps = (n: number, at: (t: number) => Point) => Array.from({ length: n + 1 }, (_, i) => at(i / n));

/** 斜めの陣の中身。どれも、7 つの節にちなんで、7 つに割る。火は星・水は花・雷は稲妻・風は渦。core より内側には、何も書かない */
const HEARTS: ((pen: Pen, x: number, y: number, r: number, core: number, hand: Hand) => void)[] = [
  (pen, x, y, r, core, hand) => {
    for (let i = 0; i < 7; i++) { const a = UP + TAU * i / 7, b = UP + TAU * (i + 3) / 7; clear(pen, steps(48, t => [x + (cos(a) * (1 - t) + cos(b) * t) * r, y + (sin(a) * (1 - t) + sin(b) * t) * r]), x, y, core, hand); }
  },
  (pen, x, y, r, core, hand) => {
    for (let i = 0; i < 7; i++) { const a = UP + TAU * i / 7; clear(pen, steps(72, t => { const q = a + PI + TAU * t; return [x + (cos(a) + cos(q)) * r * 0.5, y + (sin(a) + sin(q)) * r * 0.5]; }), x, y, core, hand); }
  },
  (pen, x, y, r, core, hand) => {
    for (let i = 0; i < 7; i++) {
      const a = UP + TAU * i / 7, at = (q: number, far: number): Point => [x + cos(a + q) * r * far, y + sin(a + q) * r * far], near = core / r * 1.04;
      pen.stroke([at(0, 1), at(0.16, 0.76), at(-0.07, 0.72), at(0.12, near)], hand);
      pen.stroke([at(0, 1), at(-0.12, 0.8), at(-0.25, 0.76), at(-0.1, near + 0.03)], { ...hand, w: hand.w * 0.7 });
      pen.line(...at(0, 1), ...at(TAU / 7, 1), { ...hand, w: hand.w * 0.7 });
    }
  },
  (pen, x, y, r, core, hand) => {
    const near = core / r;
    for (let i = 0; i < 7; i++) for (const lag of [0, 0.13]) {
      const a = UP + TAU * i / 7 - lag;
      pen.stroke(steps(22, t => { const q = a + 1.5 * (1 - t) ** 1.4, far = r * (near + (1 - near) * t ** 0.8); return [x + cos(q) * far, y + sin(q) * far]; }), { ...hand, w: hand.w * (lag ? 0.6 : 1) });
    }
  },
];

/** 斜めの陣と、その章の呪文を書く帯。i は 0〜3（火・水・雷・風） */
function quarter(pen: Pen, i: number) {
  const part = i + 1, axis = i * HALF, a = axis - QUARTER, b = axis + QUARTER, hue = HUE.fire + i;
  const x = cos(a) * ROUND.at, y = sin(a) * ROUND.at, R = ROUND.r, up = a + HALF + 0.35;
  const round = (r: number, w: number, from: number, to: number, own = hue) => pen.arc(r, up, up + TAU, { w, hue: own, part, from, to }, x, y);
  round(R, HEAVY, 0, 0.18);
  round(R * 0.965, HAIR, 0.03, 0.2);
  round(R * 0.79, MAIN, 0.06, 0.24);
  round(R * 0.765, HAIR, 0.08, 0.26, HUE.gold);
  runes(pen, R * 0.878, 28, 0.036, { w: MAIN * 0.8, hue: HUE.ink, part, nib: -0.7, from: 0.14, to: 0.36 }, i * 0.4, x, y);
  HEARTS[i](pen, x, y, R * 0.765, R * CORE, { w: FINE * 1.1, hue, part, from: 0.2, to: 0.42 });
  round(R * CORE, MAIN, 0.28, 0.4);
  round(R * CORE * 0.93, HAIR, 0.3, 0.42, HUE.gold);
  // 印は、紙を回す途中で、画面の真ん中に来たときに、まっすぐ立つ
  pen.shape(emblem(i), x, y, R * 0.52 / 100, a, { w: MAIN * 1.1, hue, part, from: 0.34, to: 0.5 });
  // 7 つの節の、小さな玉
  for (let k = 0; k < 7; k++) { const q = UP + TAU * k / 7; pen.dot(x + cos(q) * R * 0.765, y + sin(q) * R * 0.765, 0.013, { hue: HUE.gold, part, from: 0.4 + k * 0.01, to: 0.44 + k * 0.01 }); }
  pen.hatch(R * 1.012, R * 1.07, up, up + TAU, 0.013, 0.05, { w: HAIR, hue, part, from: 0.2, to: 0.5 }, x, y);

  // 陣から帯へ伸びる線と、両側に広がる弧。弧は、文章の所に入る手前で終わる
  const long = (r: number, side: number): Point => [cos(a) * r - sin(a) * side, sin(a) * r + cos(a) * side];
  for (const side of [-0.007, 0.007]) pen.line(...long(ROUND.at + R, side), ...long(RING.inner, side), { w: FINE, part, from: 0.3, to: 0.45 });
  pen.star(cos(a) * 1.8, sin(a) * 1.8, 0.115, 0.06, a, { hue: HUE.gold, part, from: 0.38, to: 0.55 });
  for (const way of [-1, 1]) {
    pen.arc(1.8, a + way * 0.075, a + way * 0.44, { w: FINE, hue, part, from: 0.4, to: 0.55 });
    pen.arc(1.822, a + way * 0.07, a + way * 0.36, { w: HAIR, hue: HUE.gold, part, from: 0.44, to: 0.58 });
    pen.dot(cos(a + way * 0.455) * 1.8, sin(a + way * 0.455) * 1.8, 0.013, { hue, part, from: 0.54, to: 0.56 });
    pen.dots(1.875, a + way * 0.05, a + way * 0.32, 18, 0.0055, { hue: HUE.gold, part, from: 0.5, to: 0.62 });
  }

  // 呪文の帯
  const band = (r: number, w: number, from: number, to: number, own: number = HUE.ink) => pen.arc(r, a, b, { w, hue: own, part, from, to });
  band(RING.inner, HEAVY, 0.02, 0.5);
  band(RING.inner + 0.013, HAIR, 0.05, 0.54);
  band(RING.outer - 0.013, HAIR, 0.05, 0.54);
  band(RING.outer, HEAVY, 0.02, 0.5);
  pen.hatch(RING.inner - 0.004, RING.inner - 0.03, a, b, 0.0115, -0.004, { w: HAIR, part, from: 0.2, to: 0.75 });
  pen.ticks(RING.outer + 0.014, RING.outer + 0.03, a, b, 90, { w: HAIR, part, from: 0.25, to: 0.8 }, 5);
  band(RING.rim - 0.08, FINE, 0.3, 0.8, HUE.gold);
  band(RING.rim, MAIN, 0.3, 0.8, HUE.gold);
  pen.dots(RING.rim - 0.04, a, b, 60, 0.008, { hue: HUE.gold, part, from: 0.45, to: 0.95 });
  // 帯の継ぎ目：斜めの線の先に、小さな輪と星。呪文が放たれると、字と一緒に回る
  const jx = cos(a) * RING.verse, jy = sin(a) * RING.verse, ring = RING_OF.band;
  pen.arc(0.085, 0, TAU, { w: MAIN, hue, part, ring, from: 0.08, to: 0.2 }, jx, jy);
  pen.arc(0.074, 1, 1 + TAU, { w: HAIR, hue, part, ring, from: 0.1, to: 0.22 }, jx, jy);
  pen.star(jx, jy, 0.066, 0.05, a, { hue, part, ring, from: 0.14, to: 0.28 });
}

/** 魔法陣ぜんたいの線 */
export function circle() {
  const pen = new Pen();
  middle(pen);
  for (let i = 0; i < 4; i++) quarter(pen, i);
  return pen;
}
