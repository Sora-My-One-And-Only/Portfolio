import type { SifuWord } from '../../content/world-words/sifu';
import { touchable } from '../touch';

/** 広い版面の条件。world-sifu-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、その場で塗り替えられるか（world-sifu-wide.css の、留める所の条件と同じ） */
export const HOLDS = typeof window !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** 作品：見せたい番号・つかんで動かしている間の、ずれ（-1〜1）・指している銅銭（なければ -1） */
  work: 0, pull: 0, coin: -1,
  /** 分析：見せたい記事と、板をつかんで動かした分（px） */
  print: 0, drag: [0, 0] as [number, number],
  /** 連絡先：ボタンを指している。茶わんが、こちらへすべってくる */
  call: false,
};
export type Egg = 'coins' | 'dummy' | 'bottle' | 'shadow' | 'cup' | 'beard';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: SifuWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
