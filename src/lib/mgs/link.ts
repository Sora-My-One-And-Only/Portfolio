import type { MgsWord } from '../../content/world-words/mgs';
import { touchable } from '../touch';

/** 広い版面の条件。world-mgs-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、その場で場所を替えられるか（world-mgs-wide.css の、留める所の条件と同じ） */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = { /** プロフィール：指している項目（なければ -1） */ topic: -1, /** 作品：見せている番号 */ work: 0, /** 記事：映している番号 */ tale: 0, /** 連絡先：ボタンを指している */ call: false };
/** 場面に隠した彩蛋：ただの箱・ふくらむおとり・荷物とまちがえられる箱・子犬・にんじんの葉巻・手紙を食べるやぎ・目じるしの煙 */
export type Egg = 'box' | 'decoy' | 'lift' | 'pup' | 'cigar' | 'goat' | 'drop';
export const EGGS: Egg[] = ['box', 'decoy', 'lift', 'pup', 'cigar', 'goat', 'drop'];
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: MgsWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
