import type { ControlWord } from '../../content/world-words/control';
import { touchable } from '../touch';

/** 広い版面の条件。world-control-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、その場で切り替えられるか（world-control-wide.css の、留める所の条件と同じ） */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、うしろの建物とのやりとり。部品が書き、建物が毎コマ読む */
export const link = {
  /** 履歴：指している引き出し（なければ -1） */ topic: -1,
  /** 作品：見せている番号と、替わる向き */ work: 0, way: 1,
  /** 分析：映している番号 */ tale: 0,
  /** 連絡先：ボタンを指している */ call: false,
};
/** 場面に隠した彩蛋：ゆるんだ石・冷蔵庫・ゴムのあひる・映写機・赤い電話・逆さの三角 */
export type Egg = 'loose' | 'fridge' | 'duck' | 'slide' | 'hotline' | 'board';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: Egg; word: ControlWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
