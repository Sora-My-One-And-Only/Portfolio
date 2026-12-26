import { rgb, type Rgb } from './air';
import type { Piece, Placed } from './wood';

export type Spot = [number, number];
/** 章ごとの、森の 1 か所。colours：木肌・苔・上からの明るさ・下からの明るさ・光・光るもの */
export interface Area {
  /** 地図の上の場所（横は、画面いくつ分か） */
  map: Spot; sky: [Rgb, Rgb, Rgb]; /** 光の芯：端からの離れ方・高さ・狭さ・強さ */ sun: { side: number; x: number; y: number; tight: number; gain: number; tint: Rgb }; rays: number; stars: number; colours: Rgb[];
  /** 木を照らす光：端からの離れ方・高さ・弱まり方・強さ */ lamp: { side: number; x: number; y: number; fade: number; gain: number };
  /** うさぎの立つ所 */ stand: { side: number; x: number; y: number; face: number; size: number }; water?: number;
  /** 縦に長い画面で、帯の中に見せる所：真ん中の場所と、帯の高さに入れる広さ */ slim: { x: number; y: number; tall: number }; pieces: Piece[];
}
const far = (kind: Piece['kind'], side: Piece['side'], x: number, y: number, size: number, deep: number, mist: number, more: Partial<Piece> = {}): Piece => ({ kind, side, x, y, size, deep, mist, blur: 0.8, moss: 0.5, ...more });
const mid = (kind: Piece['kind'], side: Piece['side'], x: number, y: number, size: number, more: Partial<Piece> = {}): Piece => ({ kind, side, x, y, size, deep: 1.05, ...more });
/** 手前の影。ぼけて、ほとんど黒い */
const near = (kind: Piece['kind'], side: Piece['side'], x: number, y: number, size: number, more: Partial<Piece> = {}): Piece => ({ kind, side, x, y, size, deep: 0.62, blur: 2.6, dark: 0.82, moss: 0.3, ...more });
const fog = (side: Piece['side'], x: number, y: number, size: number, tall: number, deep: number, see: number): Piece => ({ kind: 'mist', side, x, y, size, tall, deep, see });
const ray = (side: Piece['side'], x: number, y: number, size: number, tall: number, turn: number, see: number, deep = 1.3): Piece => ({ kind: 'shaft', side, x, y, size, tall, turn, see, deep });

export const AREAS: Area[] = [
  { // 表紙：光の垂れる大きな木の前
    map: [0, 0], sky: ['#120c3c', '#45309a', '#b0559e'].map(rgb) as Area['sky'], sun: { side: 1, x: -0.72, y: 0.02, tight: 2.4, gain: 0.62, tint: rgb('#ffab86') }, rays: 0.10, stars: 0.35, colours: ['#2a2064', '#4a46a4', '#7d88ec', '#7c2f7c', '#d6c4ff', '#9fbaff'].map(rgb), lamp: { side: 1, x: -0.72, y: 0.08, fade: 0.5, gain: 0.95 }, stand: { side: -1, x: 2.06, y: -0.53, face: 1, size: 0.42 }, slim: { x: 0.50, y: -0.16, tall: 1.35 },
    pieces: [far('crown', -1, 0.5, -0.30, 1.1, 6, 0.86), far('crown', 0, 0.2, -0.34, 1.0, 6, 0.86, { flip: true }), far('bole', 0, -0.42, 0.10, 0.85, 4.6, 0.80), far('bole', -1, 0.75, 0.10, 1.05, 3.8, 0.72, { flip: true }), far('trunk', 0, 0.35, 0.25, 0.72, 3.2, 0.66), fog(0, 0, -0.35, 4.4, 1.3, 2.9, 0.8),
      far('trunk', 1, -0.66, 0.20, 1.75, 1.9, 0.26, { moss: 0.35 }), far('arch', 1, -1.45, 0.72, 2.5, 1.75, 0.18, { flip: true, glow: 0.12 }), far('willow', 1, -1.85, 0.66, 0.85, 1.65, 0.06, { glow: 0.85, sway: -1 }), far('willow', 1, -1.12, 0.72, 0.80, 1.6, 0.05, { glow: 0.95, sway: -1, flip: true }), far('willow', 1, -0.06, 0.62, 0.95, 1.55, 0.05, { glow: 0.85, sway: -1 }), far('willow', 0, -0.30, 0.98, 0.70, 1.7, 0.10, { glow: 0.6, sway: -1 }), fog(1, -0.6, -0.62, 3.6, 1.1, 1.4, 0.75),
      mid('limb', -1, 1.42, -0.72, 3.1, { flip: true, moss: 0.55, floor: true, deep: 1.0001 }), mid('fern', -1, 0.72, -0.40, 0.62, { sway: 0.5, moss: 0 , deep: 1.08 }), mid('grass', -1, 1.5, -0.43, 0.7, { sway: 0.6, moss: 0, deep: 1.1 }), mid('bank', 1, -0.75, -0.92, 2.3, { deep: 1.25, mist: 0.12, moss: 0.6 }), mid('fern', 1, -0.35, -0.55, 0.75, { sway: 0.5, deep: 1.2, moss: 0 }),
      near('bank', 0, -0.4, -1.26, 4.6), near('arch', -1, 0.75, 1.02, 2.5, { deep: 0.5 }), near('bough', 1, -0.15, 1.02, 1.9, { deep: 0.55, sway: -0.3 }), near('fern', 1, -0.5, -0.98, 1.3, { sway: 0.6 }), near('grass', -1, 0.7, -0.98, 1.5, { sway: 0.6 })] },
  { // プロフィール：琥珀色の、苔むした森
    map: [1.02, -0.5], sky: ['#1a180a', '#7a6420', '#3b2f10'].map(rgb) as Area['sky'], sun: { side: 1, x: -0.55, y: 0.72, tight: 1.3, gain: 0.80, tint: rgb('#ffdc8c') }, rays: 0.55, stars: 0, colours: ['#38261a', '#5d7c1e', '#d8b85c', '#3c2c16', '#ffe3a0', '#ffcf6a'].map(rgb), lamp: { side: 1, x: -0.55, y: 0.75, fade: 0.35, gain: 1.0 }, stand: { side: 1, x: -1.60, y: -0.60, face: 1, size: 0.38 }, slim: { x: 0.24, y: -0.02, tall: 1.55 },
    pieces: [far('bole', 0, 0.55, 0.05, 1.0, 4.4, 0.78), far('bole', 1, -0.35, 0.10, 1.1, 3.8, 0.72, { flip: true }), far('trunk', 0, 0.05, 0.10, 0.85, 3.0, 0.60), far('trunk', 1, 0.15, 0.10, 1.1, 2.4, 0.46, { flip: true }), fog(1, -1.0, -0.35, 4.0, 1.4, 2.2, 0.75), ray(1, -0.95, 0.20, 0.55, 2.5, 0.42, 0.30), ray(1, -0.55, 0.15, 0.35, 2.6, 0.34, 0.26), ray(1, -1.55, 0.20, 0.45, 2.4, 0.52, 0.22),
      mid('trunk', -1, 0.72, 0.30, 2.5, { deep: 1.12, dark: 0.50, moss: 0.75 }), mid('arch', 0, 0.42, 0.52, 3.0, { deep: 1.06, moss: 0.95 }), mid('vine', 1, -0.12, 0.62, 0.62, { sway: -0.8, deep: 1.1, moss: 1 }), mid('bank', 1, -0.6, -0.86, 2.6, { deep: 1.3, mist: 0.10, moss: 1 }), mid('log', 1, -1.22, -0.80, 2.7, { moss: 1, floor: true, deep: 1.0001 }), mid('fern', 1, -0.42, -0.42, 0.7, { sway: 0.5, moss: 0.9, deep: 1.1 }), mid('grass', 1, -2.1, -0.50, 0.55, { sway: 0.6, moss: 0.9, deep: 1.03 }), mid('grass', 1, -1.05, -0.52, 0.6, { sway: 0.6, moss: 0.9, deep: 1.04 }),
      near('bank', 0, 0.3, -1.22, 4.4), near('fern', -1, 0.55, -0.86, 1.4, { sway: 0.6 }), near('bough', 1, -0.05, 1.0, 1.8, { sway: -0.3, deep: 0.55 }), near('grass', 1, -0.7, -1.0, 1.7, { sway: 0.6 })] },
  { // 作品：青緑の、高い枝のあいだ
    map: [1.10, 1.7], sky: ['#052830', '#1b7a78', '#0a434c'].map(rgb) as Area['sky'], sun: { side: -1, x: 1.75, y: 0.06, tight: 0.9, gain: 0.42, tint: rgb('#a8f2d8') }, rays: 0.30, stars: 0, colours: ['#0f2f36', '#1f7c5c', '#74dcc8', '#0a2c36', '#bcffe8', '#7df0d8'].map(rgb), lamp: { side: -1, x: 1.1, y: 0.45, fade: 0.4, gain: 0.95 }, stand: { side: -1, x: 0.40, y: -0.62, face: 1, size: 0.27 }, slim: { x: -0.30, y: -0.22, tall: 1.7 },
    pieces: [far('crown', -1, 0.3, 0.55, 1.5, 5, 0.82), far('crown', 0, 0.1, 0.65, 1.4, 5.4, 0.84, { flip: true }), far('bole', -1, 0.15, 0.0, 1.1, 3.6, 0.68), far('trunk', 0, 0.12, 0.0, 0.95, 2.6, 0.50, { flip: true }), fog(-1, 1.2, -0.55, 4.2, 1.3, 2.2, 0.7), ray(-1, 0.6, 0.3, 0.5, 2.6, -0.35, 0.18),
      mid('arch', -1, 1.05, 0.86, 2.9, { deep: 1.3, mist: 0.12, moss: 0.9 }), mid('trunk', 1, -0.34, 0.16, 3.0, { deep: 1.1, dark: 0.60, moss: 0.7 }), mid('bough', -1, 0.05, 0.70, 1.4, { deep: 1.16, flip: true, sway: -0.4, moss: 0.9, mist: 0.05 }), mid('limb', -1, 1.42, -0.86, 3.3, { moss: 0.9, deep: 1.0001, flip: true, floor: true }), mid('vine', -1, 0.12, -0.10, 0.5, { deep: 1.12, sway: -0.8, moss: 1 }), mid('willow', 0, -0.05, -0.90, 0.5, { deep: 1.2, sway: -1, glow: 0.35, mist: 0.1 }),
      near('bank', 0, -0.2, -1.34, 4.6), near('fern', -1, 0.35, -1.02, 1.2, { sway: 0.6 }), near('arch', 1, -0.7, 1.04, 2.4, { flip: true, deep: 0.55 }), near('bough', -1, 0.1, 1.06, 1.6, { flip: true, sway: -0.3, deep: 0.55 }), near('crown', -1, 0.95, 1.36, 2.6, { deep: 0.62, flip: true })] },
  { // ゲーム分析：夜の湖
    map: [2.12, 0.9], sky: ['#030d30', '#123f90', '#2b74c4'].map(rgb) as Area['sky'], sun: { side: 0, x: 0.35, y: 0.05, tight: 0.9, gain: 0.34, tint: rgb('#9ecbff') }, rays: 0.05, stars: 1, colours: ['#0a1a46', '#17505e', '#5e9eec', '#08205a', '#aed8ff', '#7fc0ff'].map(rgb), lamp: { side: 0, x: 0.4, y: 0.35, fade: 0.35, gain: 0.90 }, stand: { side: 0, x: 0.0, y: -0.60, face: 1, size: 0.235 }, water: -0.27, slim: { x: 0.40, y: 0, tall: 1.8 },
    pieces: [far('crown', -1, 0.7, -0.06, 0.9, 7, 0.76), far('crown', 0, 0.0, -0.10, 0.7, 8, 0.80, { flip: true }), far('crown', 1, -0.75, -0.02, 1.0, 6.5, 0.72), far('crown', 1, -0.05, 0.06, 1.2, 5, 0.60, { flip: true }), far('bank', 0, 0.3, -0.40, 3.0, 4.4, 0.62), far('bole', 1, -0.05, 0.25, 1.3, 2.6, 0.34), fog(0, 0.2, -0.26, 4.4, 0.7, 3.2, 0.7),
      mid('trunk', -1, 0.55, 0.28, 2.3, { deep: 1.14, dark: 0.58, moss: 0.6 }), mid('arch', 1, -0.95, 0.90, 2.4, { flip: true, deep: 1.3, mist: 0.08, moss: 0.5 }), mid('willow', 1, -0.15, 0.62, 0.66, { deep: 1.28, sway: -1, glow: 0.65 }), mid('willow', 1, -0.75, 0.86, 0.5, { deep: 1.32, sway: -1, glow: 0.5, flip: true }), mid('stones', 1, -0.10, -0.16, 1.0, { deep: 1.35, mist: 0.12 }),
      near('fern', -1, 0.25, -1.02, 1.3, { sway: 0.6 }), near('grass', 1, -0.35, -1.06, 1.6, { sway: 0.6 }), near('bough', -1, 0.25, 1.06, 1.7, { flip: true, sway: -0.3, deep: 0.55 })] },
  { // 連絡先：水の底の、石の門
    map: [2.20, -1.55], sky: ['#0b0720', '#352060', '#170e34'].map(rgb) as Area['sky'], sun: { side: 1, x: -1.02, y: 0.02, tight: 2.2, gain: 0.34, tint: rgb('#58d8f4') }, rays: 0.12, stars: 0, colours: ['#221846', '#235468', '#6c62c8', '#1c1244', '#7fe8ff', '#5fe0ff'].map(rgb), lamp: { side: 1, x: -1.02, y: 0.05, fade: 0.55, gain: 1.0 }, stand: { side: 1, x: -1.88, y: -0.66, face: 1, size: 0.38 }, slim: { x: 0.24, y: -0.10, tall: 1.65 },
    pieces: [far('trunk', 0, 0.35, 0.2, 0.9, 3.0, 0.66), far('bole', 1, -0.15, 0.1, 1.1, 2.8, 0.60), far('arch', 1, -0.8, 0.80, 2.6, 2.3, 0.44, { flip: true }), fog(1, -1.0, -0.40, 4.2, 1.4, 2.0, 0.75), ray(1, -1.25, 0.55, 0.6, 2.2, 0.10, 0.20, 1.8), ray(1, -0.70, 0.55, 0.4, 2.2, -0.08, 0.16, 1.8),
      mid('gate', 1, -1.02, 0.02, 2.55, { deep: 1.12, moss: 0.8 }), mid('trunk', -1, 0.50, 0.25, 2.4, { deep: 1.16, dark: 0.55, moss: 0.5 }), mid('bank', 1, -1.3, -0.98, 3.2, { moss: 0.9, floor: true, deep: 1.0001 }), mid('vine', 1, -0.05, 0.60, 0.6, { deep: 1.08, sway: -0.8, moss: 1 }), mid('fern', 1, -0.25, -0.62, 0.7, { sway: 0.5, moss: 0.8, deep: 1.06 }), mid('stones', 0, 0.02, -0.62, 1.0, { deep: 1.25, mist: 0.12 }),
      near('bank', 0, -0.3, -1.30, 4.4), near('arch', -1, 0.6, 1.02, 2.5, { deep: 0.55 }), near('fern', -1, 0.4, -0.98, 1.3, { sway: 0.6 }), near('grass', 1, -0.5, -1.04, 1.6, { sway: 0.6 })] },
  { // お礼：木のてっぺん、夜明け
    map: [2.30, 3.1], sky: ['#5674cc', '#f0b098', '#ffdcae'].map(rgb) as Area['sky'], sun: { side: 0, x: 0.30, y: -0.22, tight: 1.0, gain: 0.34, tint: rgb('#fff0c4') }, rays: 0.22, stars: 0.12, colours: ['#6a4668', '#b87c56', '#ffdcc8', '#7c5c8e', '#fff2d0', '#ffe2a8'].map(rgb), lamp: { side: 0, x: 0.30, y: -0.15, fade: 0.3, gain: 1.0 }, stand: { side: 1, x: -1.12, y: -0.45, face: -1, size: 0.38 }, slim: { x: 0.45, y: 0.06, tall: 1.55 },
    pieces: [far('crown', -1, 0.55, -0.52, 0.9, 7, 0.80), far('crown', 0, -0.25, -0.60, 0.75, 8, 0.84, { flip: true }), far('crown', 1, -0.9, -0.52, 1.0, 6, 0.74), far('crown', 1, 0.0, -0.55, 1.2, 4.6, 0.62, { flip: true }), fog(0, 0, -0.66, 5.0, 1.0, 5.4, 1.0), fog(-1, 1.0, -0.86, 4.0, 0.9, 3.0, 0.95), fog(1, -0.6, -0.82, 3.6, 0.9, 2.4, 0.9),
      mid('limb', 1, -0.95, -0.62, 2.9, { moss: 0.7, floor: true, deep: 1.0001 }), mid('bough', 1, 0.05, -0.30, 1.2, { deep: 1.08, sway: -0.4, moss: 0.8 }), mid('grass', 1, -0.55, -0.36, 0.5, { sway: 0.7, moss: 0.8, deep: 1.05 }), mid('bole', 1, -0.05, -0.72, 1.3, { deep: 1.2, moss: 0.7, mist: 0.06 }),
      near('bough', 1, 0.0, -1.0, 1.8, { dark: 0.35, sway: -0.3 }), near('fern', -1, 0.2, -1.08, 1.3, { dark: 0.30, sway: 0.6 })] },
];
/** 地図の上の場所を、森の座標へ。横は、画面の広さに合わせて離す */
export const stopOf = (i: number, asp: number): Spot => [AREAS[i].map[0] * asp * 2, AREAS[i].map[1]];
/** 端からの離れ方で書いた場所を、画面の位置へ */
export const sideX = (side: number, x: number, asp: number) => side * asp + x;
/** 章と章の間に、通りすぎるもの。from から次の章へ移る間だけ見える。y は、2 つの章の高さの間（0〜1） */
const between = (from: number, area: number, kind: Piece['kind'], x: number, y: number, size: number, more: Partial<Piece> = {}): [number, number, number, Piece] => [from, area, y, { kind, side: 0, x, y: 0, size, deep: 1.1, when: [from + 0.14, from + 0.86], ...more }];
const WAY = [
  between(0, 0, 'trunk', 0.2, 0.5, 1.9, { deep: 0.6, blur: 2.4, dark: 0.86 }), between(1, 1, 'bough', -0.8, 0.52, 1.9, { deep: 0.62, blur: 2.4, dark: 0.8 }), between(1, 2, 'limb', 0.5, 0.46, 2.6, { deep: 1.3, moss: 0.9, mist: 0.1 }), between(2, 2, 'trunk', 0.1, 0.5, 1.8, { deep: 0.6, blur: 2.4, dark: 0.86 }),
  between(3, 4, 'shaft', -0.3, 0.55, 0.7, { tall: 2.8, see: 0.22, turn: 0.1, deep: 1.5 }), between(3, 4, 'shaft', 0.7, 0.5, 0.5, { tall: 2.8, see: 0.18, turn: -0.06, deep: 1.7 }), between(3, 4, 'vine', -1.2, 0.5, 0.7, { sway: -1, moss: 1 }), between(3, 4, 'stones', 1.1, 0.62, 1.3, { deep: 1.4, mist: 0.2 }),
  // 空までの、長い昇り道：太い幹に沿って、枝をいくつも抜けていく
  between(4, 4, 'trunk', 1.0, 0.34, 1.7, { deep: 1.25, moss: 0.7 }), between(4, 5, 'trunk', 0.95, 0.60, 1.6, { deep: 1.25, moss: 0.8, flip: true }), between(4, 5, 'bole', 0.9, 0.80, 1.3, { deep: 1.25, moss: 0.8 }), between(4, 4, 'arch', -0.7, 0.36, 2.4, { deep: 1.4, moss: 0.8, mist: 0.1 }), between(4, 4, 'limb', -0.6, 0.53, 2.6, { deep: 1.15, moss: 0.9 }), between(4, 5, 'arch', 0.8, 0.62, 2.3, { deep: 1.5, moss: 0.9, flip: true, mist: 0.14 }), between(4, 5, 'bough', -1.0, 0.74, 1.7, { deep: 1.2, moss: 0.8 }), between(4, 4, 'vine', -1.4, 0.58, 0.7, { sway: -1, moss: 1 }),
  between(4, 4, 'bough', -0.9, 0.44, 1.8, { deep: 0.6, blur: 2.4, dark: 0.85 }), between(4, 4, 'trunk', -1.5, 0.62, 1.5, { deep: 0.58, blur: 2.6, dark: 0.88 }), between(4, 5, 'bough', 1.0, 0.70, 1.9, { deep: 0.6, blur: 2.4, dark: 0.6, flip: true }), between(4, 4, 'mist', 0, 0.4, 5, { tall: 1.6, see: 0.6, deep: 2 }), between(4, 5, 'mist', 0, 0.6, 5, { tall: 1.6, see: 0.6, deep: 2 }), between(4, 5, 'mist', 0, 0.8, 5, { tall: 1.4, see: 0.7, deep: 2 }),
];
export function laid(asp: number, apart: boolean): Placed[] {
  const own = AREAS.flatMap((area, i) => { const [ax, ay] = apart ? [0, 0] : stopOf(i, asp); return area.pieces.map((one): Placed => { const deep = one.deep ?? 1; return { ...one, area: i, at: [ax + sideX(one.side, one.x, asp) * deep, ay + one.y * deep] }; }); });
  if (apart) return own;
  return [...own, ...WAY.map(([from, area, k, one]): Placed => { const [a, b] = [stopOf(from, asp), stopOf(from + 1, asp)], deep = one.deep ?? 1, e = k * k * (3 - 2 * k); return { ...one, area, at: [a[0] + (b[0] - a[0]) * e + one.x * deep, a[1] + (b[1] - a[1]) * e] }; })];
}
/** 地面の高さ。x は森の座標。tops は、素材の上の縁（sheets の ridge） */
export function floorOf(i: number, asp: number, apart: boolean, tops: Map<string, Float32Array>) {
  const [ax, ay] = apart ? [0, 0] : stopOf(i, asp), lands = AREAS[i].pieces.filter(one => one.floor);
  return (x: number) => { let best = -9; for (const one of lands) { const line = tops.get(one.kind); if (!line) continue; let u = (x - ax - sideX(one.side, one.x, asp)) / one.size + 0.5; if (one.flip) u = 1 - u; if (u < 0 || u > 1) continue; const at = u * (line.length - 1), k = Math.floor(at), h = line[k] + (line[Math.min(line.length - 1, k + 1)] - line[k]) * (at - k); if (h > 0.02) best = Math.max(best, ay + one.y + (h - 0.5) * one.size / 2 - 0.012); } return best > -8 ? best : ay + AREAS[i].stand.y; };
}
