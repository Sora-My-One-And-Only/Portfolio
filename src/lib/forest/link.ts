import type { ForestWord } from '../../content/world-words/forest';
import { touchable } from '../touch';

/** 広い版面の条件。world-forest-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、島を回していけるか */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 画面の部品と、島の物とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** プロフィール：指しているスタンプ（-1 はなし）と、押した時刻（performance.now） */ topic: -1, stamped: -1e9,
  /** 作品：見せている番号と、指している葉っぱ（-1 はなし） */ work: 0, leaf: -1,
  /** 分析：選んでいる額と、指している額（-1 はなし） */ tale: 0, near: -1,
  /** 連絡先：アドレスを指している */ mail: false,
};
/** 島に隠した彩蛋：揺れる木・釣りざお・風船のプレゼント・石・砂浜のひび・広場の時計・クラッカー */
export type Egg = 'hive' | 'fish' | 'gift' | 'rock' | 'pit' | 'clock' | 'party';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（画面の上の px） */
/** 話す人の頭の上（px）。to があれば、頭の横で、そちらへ出す（1 が右） */
export interface Line { egg: Egg; word: ForestWord; x: number; y: number; to?: -1 | 1 }
export const say = (line: Line | null) => eggs.say(line);
