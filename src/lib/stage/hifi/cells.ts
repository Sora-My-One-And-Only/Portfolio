import { BEAT, landing } from '../../hifi/beat';
import { clamp } from '../maths';
import type { Frame, Pt } from './page';

export const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = IDS.length - 1;
/** 格子が打ちこまれるのにかかる時間（ms）と、着いたあとの、小さな揺れの長さ */
const SLAM = 130, RING = 260;
/** ページにある格子 1 つ。quad は四隅の、幅と高さに対する割合 */
export interface Cell { el: HTMLElement; name: string; order: number; quad: Pt[]; lean: boolean; /** 着く時刻（ms）。まだ決まっていなければ 0 */ at: number }
interface Pop { el: HTMLElement; order: number; at: number }
/** 章 1 つ。scale と up は、画面の px から画布の画素への、倍率と、画布の上の端（毎コマ、world が書く） */
export interface Leaf { el: HTMLElement; stage: HTMLElement; cells: Cell[]; pops: Pop[]; places: Map<string, HTMLElement>; scale: number; up: number }

const corners = (text = '') => { const list = text.split(' ').map(one => one.split(',').map(Number) as Pt); return list.length === 4 ? list : ([[0, 0], [1, 0], [1, 1], [0, 1]] as Pt[]); };
/** 章の中の、格子（data-cell）・着く順の付いた文章（data-land）・場面が物を置く目印（data-place）を拾う */
export function leaves(root: HTMLElement): Leaf[] {
  return IDS.map(id => { const el = root.querySelector<HTMLElement>(`#${id}`)!, own = (name: string) => [...el.querySelectorAll<HTMLElement>(`[${name}]`)]; return { el, stage: el.querySelector<HTMLElement>('.hf-in')!, cells: own('data-cell').map(one => ({ el: one, name: one.dataset.cell!, order: Number(one.dataset.land ?? 0), quad: corners(one.dataset.quad), lean: 'lean' in one.dataset, at: 0 })), pops: own('data-land').map(one => ({ el: one, order: Number(one.dataset.land ?? 0), at: 0 })), places: new Map(own('data-place').map(one => [one.dataset.place!, one])), scale: 1, up: 0 }; });
}
/** ずっと前に着いた、という時刻。いまの時刻から引いて決めると、開いてすぐは負になって、着いていないことにされる */
const LONG_AGO = 1;
/** 16 分音符 1 つの長さ（ms） */
const STEP = BEAT * 1000 / 4;
/** 章に着いたら、格子と文章を、16 分音符で順に打ちこむ。now から least ms は、待つ（前のページが割れている間）。least を渡さなければ、はじめから着いている */
export function count(leaf: Leaf, now: number, least?: number) { const first = least === undefined ? 0 : landing(4, least, now); for (const one of [...leaf.cells, ...leaf.pops]) one.at = first ? first + one.order * STEP : LONG_AGO; }
/** 章が縦に流れる版面：窓に入ってきた格子と文章を、順に打ちこむ。もう上へ過ぎたものは、はじめから着いている */
export function meet(leaf: Leaf, now: number, high: number, calm: boolean) { let late = 0; for (const one of [...leaf.cells, ...leaf.pops]) { if (one.at) continue; const box = one.el.getBoundingClientRect(); if (box.width < 2 || box.top > high * (calm ? 1 : 0.95)) continue; one.at = calm || box.bottom < high * 0.12 ? LONG_AGO : landing(4, 30, now) + late++ * STEP; } }
/** 時刻を見て、着いた文章に data-in を付ける（出方は CSS） */
export function settle(leaf: Leaf, now: number) { for (const one of leaf.pops) { const on = one.at > 0 && now >= one.at; if (on !== 'in' in one.el.dataset) one.el.toggleAttribute('data-in', on); } }
/** 章を離れたら、次に来たときのために、まだ着いていないことにする */
export function clear(leaf: Leaf) { for (const one of leaf.cells) one.at = 0; for (const one of leaf.pops) { one.at = 0; one.el.removeAttribute('data-in'); } }

/** いまの、枠の四隅（画布の画素）。着く前は、外から大きいまま飛んできて、ぴたりと止まり、ひと揺れする。出ていなければ null */
export function shape(cell: Cell, now: number, scale: number, up: number, unit: number, calm: boolean): { p: Pt[]; f: Frame } | null {
  if (!cell.at) return null; const early = cell.at - now; if (early > SLAM) return null; const box = cell.el.getBoundingClientRect(); if (box.width < 2 || box.height < 2) return null;
  const [x, y, w, h] = [box.left * scale, (box.top - up) * scale, box.width * scale, box.height * scale], lean = cell.lean ? Math.min(unit * 3.2, w * 0.125) : 0; let p = cell.quad.map(([a, b]): Pt => [x + a * w, y + b * h]); if (lean) p = [[x + lean, y], [x + w + lean, y], [x + w - lean, y + h], [x - lean, y + h]];
  let [dx, dy, big, turn] = [0, 0, 1, 0]; if (!calm) { const k = clamp(early / SLAM), side = cell.order % 3; if (k > 0) { const e = k * k; dx = [1, -1, 0.3][side] * e * w * 0.55; dy = [-0.5, 0.4, -1][side] * e * h * 0.55; big = 1 + 0.55 * e; turn = [0.10, -0.08, 0.05][side] * e; } else { const s = -early / RING; if (s < 1) { const wave = Math.exp(-s * 5) * Math.cos(s * 19); big = 1 - 0.020 * wave; dy = -unit * 0.35 * wave; } } }
  if (dx || dy || big !== 1 || turn) { const [cx, cy, c, s] = [x + w / 2, y + h / 2, Math.cos(turn) * big, Math.sin(turn) * big]; p = p.map(([a, b]): Pt => [cx + (a - cx) * c - (b - cy) * s + dx, cy + (a - cx) * s + (b - cy) * c + dy]); return { p, f: { x: cx - w * big / 2 + dx, y: cy - h * big / 2 + dy, w: w * big, h: h * big, hit: 0 } }; }
  return { p, f: { x, y, w, h, hit: clamp(1 - (now - cell.at) / 400) } };
}
/** 目印の要素の、場所と大きさ（画布の画素）。見えていなければ null */
export function spotOf(el: HTMLElement | undefined, scale: number, up: number): Frame | null { const box = el?.getBoundingClientRect(); return box && box.width > 1 && box.height > 1 ? { x: box.left * scale, y: (box.top - up) * scale, w: box.width * scale, h: box.height * scale, hit: 0 } : null; }
