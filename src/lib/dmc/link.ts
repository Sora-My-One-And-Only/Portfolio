import type { DmcWord } from '../../content/world-words/dmc';
import { touchable } from '../touch';

/** 広い版面の条件。world-dmc-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、その場で切り替えられるか（world-dmc-wide.css の、留める所の条件と同じ） */
export const HOLDS = typeof window !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** 履歴：指している入口（なければ -1） */ topic: -1,
  /** 作品：見せている番号 */ work: 0,
  /** 分析：選んだ記事と、指している剣（なければ -1） */ tale: 0, aim: -1,
  /** 連絡先：ボタンを指している。電話が、鳴り出しそうにふるえる */ call: false,
};
/** 場面に隠した彩蛋：ぴざの箱・剣の握り・流しの機械・漂う羽根・電話・道の硬貨 */
export type Egg = 'pizza' | 'throttle' | 'jukebox' | 'feather' | 'phone' | 'coin';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: DmcWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
