import type { MisideWord } from '../../content/world-words/miside';
import { touchable } from '../touch';

/** 広い版面の条件。world-miside-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、部屋から部屋へ、横へすべれるか（world-miside-wide.css の、留める所の条件と同じ） */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 1 m が何 px か・窓のまわりの大きさ・見ている真ん中（m）。world-miside-wide.css の --m・--s・--mid と、必ずそろえる */
export function plan(w: number, h: number) { const cut = w < 1200 ? 0.24 : 0, size = w < 1200 ? 0.80 : w < 1400 || w / h < 1.5 ? 0.90 : 1; return { unit: Math.min(w / (5.86 - cut), h / 3.3), size, mid: cut / 2 }; }
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = { /** 履歴：指している写真（なければ -1） */ topic: -1, /** 作品：見せている番号 */ work: 0, /** 分析：見せている番号 */ tale: 0, /** 連絡先：ボタンを指している */ call: false };
/** 場面に隠した彩蛋：手招きする手・戸棚・カーテンの花・名前のないカセット・電話・電話の画面 */
export type Egg = 'glass' | 'closet' | 'curtain' | 'blank' | 'selfie' | 'tap';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: MisideWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
