import type { KirbyWord } from '../../content/world-words/kirby';
import { touchable } from '../touch';

/** 広い版面の条件。world-kirby-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、通りを横へ歩いていけるか */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、通りの物とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** プロフィール：指している品（-1 はなし） */ topic: -1,
  /** 作品：見せている番号 */ work: 0,
  /** 分析：選んでいる扉と、指している扉（-1 はなし） */ tale: 0, near: -1,
  /** 連絡先：アドレスを指している */ call: false,
};
/** 通りに隠した彩蛋：車・自動販売機の口・テレビのアンテナ・カプセルの販売機・番号のない扉・受話器・街灯 */
export type Egg = 'drive' | 'drop' | 'tube' | 'gacha' | 'nap' | 'ring' | 'float';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（画面の上の px） */
export interface Line { egg: Egg; word: KirbyWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
