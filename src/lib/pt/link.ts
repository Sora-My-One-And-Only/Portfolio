import type { PtWord } from '../../content/world-words/pt';
import { touchable } from '../touch';

/** 広い版面の条件。world-pt-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、廊下を歩いていけるか */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、廊下の物とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** プロフィール：指している鍵（-1 はなし）と、鳴らした時刻（performance.now） */ key: -1, rung: -1e9,
  /** 作品：見せている番号と、指している写真（-1 はなし） */ work: 0, thumb: -1,
  /** 分析：見せている額（動きを減らす設定では、これを見て場所を決める）と、指している額 */ tale: 0, near: -1,
  /** 連絡先：アドレスを指している */ mail: false,
};
/** 廊下に隠した彩蛋：吊り灯り・紙袋・時計・浴室の戸・家族写真・電話・暗がり・最後の戸 */
export type Egg = 'lamp' | 'bag' | 'clock' | 'gap' | 'photo' | 'phone' | 'dark' | 'door';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
export interface Line { egg: Egg; word: PtWord; x: number; y: number; to?: -1 | 1 }
export const say = (line: Line | null) => eggs.say(line);
