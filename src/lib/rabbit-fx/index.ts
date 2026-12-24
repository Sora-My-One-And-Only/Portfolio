import type { Gaze } from '../rabbit-gaze';
import { CELLS, cells } from './cells';
import { CHROME, chrome } from './chrome';
import { inverse } from './inverse';
import { layers } from './layers';
import { ridges } from './ridges';
import { assemble } from './shade';
import { signal } from './signal';
import { sketch } from './sketch';

/** 画布に描く故障。1 枚の canvas に、マークの形（lib/mark-shape.ts）から描き直す */
export interface Look {
  ctx: CanvasRenderingContext2D;
  /** 画布の大きさ（CSS の px）と、1 px あたりの画素 */
  width: number;
  height: number;
  ratio: number;
  /** マークの 1 が、画布の何 px か。マークの左上の位置 */
  unit: number;
  left: number;
  top: number;
  ink: string;
  red: string;
  cyan: string;
  /** 描いている間に変わるもの：左目が S か・目の向き */
  letter: () => boolean;
  gaze: () => Gaze;
}
/** at は 0〜1 の進み具合、now は始まってからの秒 */
export type Draw = (at: number, now: number) => void;

export const DRAWINGS = { sketch, signal, ridges, chrome, cells, inverse, layers } satisfies Record<string, (look: Look) => Draw>;
/** シェーダーで描くものを、使う前に組み立てておく */
export function prepare() { for (const fragment of [CHROME, CELLS]) assemble(fragment); }
export type Drawing = keyof typeof DRAWINGS;
