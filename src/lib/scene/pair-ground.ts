import { ramp, type Moment } from './runner';

/**
 * It Takes Two の布の丘の、形と流れ方。景色のシェーダー（pair-patchwork.ts）と、丘に立つ彩蛋が、同じものを使う。
 * 場所は、画面の点 p で書く：真ん中が 0、画面の高さの半分が 1、上向きが正
 */

/** 丘の稜線。i は手前から数えた番号（0〜4）、seed は、左右で違う形にするための値 */
export const CREST = 'float crest(float x, float i, float seed) { return -0.94 + 0.235 * i + (0.075 + 0.012 * i) * (sin(x * (1.5 - 0.16 * i) + seed + i * 2.1) * 0.62 + sin(x * 2.9 + seed * 3.0 + i * 1.7) * 0.30); }';
const crest = (x: number, i: number, seed: number) => -0.94 + 0.235 * i + (0.075 + 0.012 * i) * (Math.sin(x * (1.5 - 0.16 * i) + seed + i * 2.1) * 0.62 + Math.sin(x * 2.9 + seed * 3 + i * 1.7) * 0.3);

/** 左の布と、右の布 */
export type Side = -1 | 1;
export const SIDES: readonly Side[] = [-1, 1];

/** 章ごとの、左右の境目の [位置, 傾き] */
const SEAMS = [[0, 0.10], [-0.02, -0.13], [0, 0.08], [0.02, -0.10], [0, 0.14], [0, 0]];

/** いまの色と境目は、どの章（i）と次の章の、どれだけ間（t）か */
export function stepOf(chapter: number) {
  const trip = chapter > 4.45 ? 4 + ramp(chapter, 4.6, 5) : Math.max(0, chapter - 0.5), i = Math.min(SEAMS.length - 2, Math.floor(trip));
  return { i, t: ramp(trip - i, 0.08, 0.92) };
}
export function seamOf(chapter: number) {
  const { i, t } = stepOf(chapter), [cut, lean] = SEAMS[i].map((from, k) => from + (SEAMS[i + 1][k] - from) * t);
  return { cut, lean };
}
/** 境目の、高さ y での横の位置 */
export function seamAt(y: number, chapter: number) {
  const { cut, lean } = seamOf(chapter);
  return cut + lean * y + 0.012 * Math.sin(y * 4 + 1);
}

/** 布の流れた距離（分かれている間・そろったあと）と、左右がどれだけ 1 つになったか */
export function driftOf({ chapter, clock }: Pick<Moment, 'chapter' | 'clock'>) {
  const sway = 0.05 * Math.sin(clock * 0.12);
  return { pan: Math.max(0, chapter - 0.2) * 1.5 + sway, panOne: (chapter - 2.6) * 1.5 + sway, join: ramp(chapter, 4.5, 4.97) };
}
const slide = (i: number) => 0.62 - 0.11 * i;

/** 丘 i の、横の位置 x での稜線の高さ */
export function crestAt(x: number, i: number, side: Side, moment: Moment) {
  const { pan, panOne, join } = driftOf(moment), own = crest(x + pan * side * slide(i) + i * 3.1, i, side * 1.7);
  return join ? own + (crest(x + panOne * slide(i) + i * 3.1, i, 0) - own) * join : own;
}
/** 丘 i に立つ物が、章 from にいたときから、丘と一緒に横へ流れた分 */
export const carried = (i: number, side: Side, moment: Moment, from = 0) => (Math.max(0, from - 0.2) * 1.5 - driftOf(moment).pan) * side * slide(i);

/** 画面の点 p を、画面の割合（左下が 0、右上が 1）に直す */
export const onScreen = (x: number, y: number, aspect: number): [number, number] => [(x / aspect + 1) / 2, (y + 1) / 2];
