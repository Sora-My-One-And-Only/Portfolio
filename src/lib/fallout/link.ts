import type { FalloutWord } from '../../content/world-words/fallout';
import { touchable } from '../touch';

/** 広い版面の条件。world-fallout-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、その場で貼り替えられるか（world-fallout-wide.css の、留める所の条件と同じ） */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = { /** 履歴：指している料理（なければ -1） */ topic: -1, /** 作品：見せている番号 */ work: 0, /** 連絡先：ボタンを指している */ call: false };
/** 場面に隠した彩蛋：道ばたの車・給仕の皿・テレビの上のぬいぐるみ・レジ・郵便受けの丸い戸・犬 */
export type Egg = 'car' | 'dinner' | 'plush' | 'till' | 'mail' | 'dog';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: FalloutWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
