import { seenAt, type Framing } from './plates';

/**
 * ELDEN RING の場面（scripts/scenes/ring_land.py）の中の、物を置く所。
 * q は絵の割合（左下が 0）、metre は 1 m が絵の高さの何倍か、near は奥行きの絵と同じ数え方の近さ
 */
export interface Spot { q: readonly [number, number]; metre: number; near: number }

/** 縦長の画面では、表紙の場面だけ、標志のために上の空を広く取った絵にする（版面の切り替わりと同じ幅） */
export const TALL = matchMedia('(max-aspect-ratio: 11/10)').matches;

/** その場所が、画面のどこに見えるか（左下が 0）と、1 m が画面の高さの何倍か */
export function stand(framing: Framing, { q, metre, near }: Spot) {
  const { at, scale } = seenAt(framing, q, near);
  return { at, size: metre * scale };
}

/** a から b へ、t（0〜1）だけ進んだ所 */
export const between = (a: Spot, b: Spot, t: number): Spot => ({
  q: [a.q[0] + (b.q[0] - a.q[0]) * t, a.q[1] + (b.q[1] - a.q[1]) * t],
  metre: a.metre + (b.metre - a.metre) * t,
  near: a.near + (b.near - a.near) * t,
});

/** 何も動かしていないとき、画面の割合 x・y に見えるのは、絵のどこか。窓の形が変わっても、画面の端から同じだけ内側に置くのに使う */
export const across = (aspect: number, x: number) => 0.5 + (x - 0.5) * Math.min(1, aspect * 9 / 16) / 1.035;
export const upward = (aspect: number, y: number) => 0.5 + (y - 0.5) * Math.min(1, 16 / 9 / aspect) / 1.035;

/** 表紙の丘と、連絡先の石畳の、その高さに見える地面。遠いほど小さい。スマホでは、指で押せるように、少し大きく見せる */
export const onHill = (x: number, y: number): Spot => ({ q: [x, y], metre: TALL ? (0.1018 - 0.2875 * y) * 1.25 : 0.1197 - 0.2877 * y, near: 0.70 });
export const onFloor = (x: number, y: number): Spot => ({ q: [x, y], metre: 0.2325 - 0.152 * y, near: 0.757 });
/** 強敵の間の、入口の手前の石畳 */
export const onHall = (x: number, y: number): Spot => ({ q: [x, y], metre: 0.2771 - 0.3616 * y, near: 0.735 });

/** 章の中の、画面の部品の上と下の端（画面の下から）。文が折り返すと変わるので、ときどき測り直す */
const known = new Map<string, { top: number; foot: number; at: number }>();
function edgesOf(part: string) {
  const last = known.get(part);
  if (last && performance.now() - last.at < 700) return last;
  const box = document.querySelector<HTMLElement>(part);
  const now = {
    top: box ? 1 - (box.offsetTop + parseFloat(getComputedStyle(box).paddingTop)) / innerHeight : last?.top ?? 0,
    foot: box ? 1 - (box.offsetTop + box.offsetHeight) / innerHeight : last?.foot ?? 1,
    at: performance.now(),
  };
  known.set(part, now);
  return now;
}
/** 石畳で、記事の一覧に隠れない、いちばん手前。壁のすぐ下まで一覧が来ている窓では、置く所がないので null */
export function aboveList(aspect: number) {
  const y = Math.max(0.4167, upward(aspect, edgesOf('.rg-foes').top + 0.050));
  return y > 0.480 ? null : y;
}
/** 丘で、表紙の題名に隠れない、いちばん手前 */
export const aboveTitle = (aspect: number) => upward(aspect, edgesOf('.rg-cover .rg-place').top + 0.022);
/** 連絡先の、前置きの文のすぐ下（縦長の画面で、文が書き置きにかからないように） */
export const underLead = (row: number) => (TALL ? Math.min(row, edgesOf('.rg-contact > header').foot - 0.055) : row);

/** 壺がはまっている所。横に広い窓では絵の下が切れるので、丘の奥へずらす */
export const jarHome = (aspect: number) => (TALL ? onHill(0.575, 0.172) : onHill(Math.min(0.801, across(aspect, 1) - 0.066), Math.min(0.100, upward(aspect, 0.055))));
/** 出てきた壺が座る、旅人のとなり */
export const JAR_SEAT: Spot = TALL ? { q: [0.5025, 0.2001], metre: 0.0510, near: 0.68 } : { q: [0.7170, 0.0892], metre: 0.0941, near: 0.68 };

/** お礼の場面の、手前の岸。画面の右下に、いちばん近い物として置く（題名の帯と、スマホの下の章の一覧に、隠れない高さ）。x・y は岸の足もとからの m */
export function onBank({ span, push, lean }: Framing, aspect: number, x: number, y: number) {
  const metre = TALL ? 0.039 : 0.092, foot = [1 - (TALL ? 1.7 : 2.2) * metre / aspect, TALL ? Math.max(0.084, 82 / innerHeight) : 0.066];
  const near = foot.map((v, k) => 0.5 + (v - 0.5 - lean[k] * 0.78 / span[k]) * (1 + push * 1.65));
  const size = metre * (1 + push * 1.65);
  return { at: [near[0] + x * size / aspect, near[1] + y * size] as [number, number], size };
}
