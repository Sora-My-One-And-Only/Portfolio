import { emsOf } from './haunts';

/**
 * うさぎが言いかけて止まったあと、続きが黒く塗られて出てくる。その黒塗りが一度だけ開き、
 * うさぎではないものの言葉が見えて、また閉じる（言葉は content/omote/fragments.ts の spills。見た目は、ほかの黒塗りと同じ）。
 */
export interface Spill {
  line: string;
  /** いま並んでいる黒塗りの数 */
  bars: number;
  /** 黒塗りが開いて、言葉が見えている間か */
  open: boolean;
}

/** 言いかけて止まってから、黒塗りが出始めるまで（ミリ秒） */
export const SPILL_AFTER = 900;
/** 黒塗りを 1 つ並べる間と、並べ終えてから開くまで */
export const BAR_MS = 90;
export const SEALED_MS = 950;
/** 開いてから閉じるまでと、閉じてから、うさぎが話し直すまで */
export const OPEN_MS = 2600;
export const CLOSED_MS = 450;

/** 言葉がちょうど隠れる、黒塗りの数 */
export const barsOf = (line: string) => Math.ceil(emsOf(line.trim()) + 0.3);
