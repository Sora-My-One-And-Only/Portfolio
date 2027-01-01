import type { SiegeWord } from '../../content/world-words/siege';
import { touchable } from '../touch';

/** 広い版面の条件。world-siege-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、うしろの場面だけを進められるか（world-siege-sections.css の、留める所の条件と同じ） */
export const HOLDS = typeof window !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** 作品：いま、何枚目の壁の前にいるか（移っている間は、その間の値） */
  work: 0,
  /** 分析：大きな画面に映す記事と、小さな画面のうち、指しているもの（なければ -1） */
  feed: 0, hover: -1,
  /** 連絡先：ボタンを指している。窓の中の明かりがつく */
  call: false,
};
export type Egg = 'plank' | 'drone' | 'plush' | 'camera' | 'rope' | 'knock';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: SiegeWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
