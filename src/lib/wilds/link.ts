import type { WildsWord } from '../../content/world-words/wilds';
import { touchable } from '../touch';

/** 広い版面の条件。world-wilds-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、うしろの景色だけを進められるか（world-wilds-sections.css の、留める所の条件と同じ） */
export const HOLDS = typeof window !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** 分析：骨の札を替えた回数。替えるたびに、遠くで雷が落ちる */
  strikes: 0,
  /** 連絡先：メールのボタンを指している。信号弾の煙が濃くなる */
  call: false,
};
export type Egg = 'sneeze' | 'roast' | 'post' | 'roar' | 'flare' | 'barrel';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: WildsWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
