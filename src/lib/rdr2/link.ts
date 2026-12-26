import type { Rdr2Word } from '../../content/world-words/rdr2';
import { touchable } from '../touch';

/** 広い版面の条件。world-rdr2-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 版面を画面に留めて、うしろの場面だけを替えられるか（world-rdr2-sections.css の、留める所の条件と同じ） */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** 押せるものを指している。その間、時間がゆっくりになる */
  aim: false,
  /** 連絡先：メールのボタンを指している */
  call: false,
};
export type Egg = 'greet' | 'bottle' | 'rider' | 'star' | 'deer';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: Rdr2Word; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
