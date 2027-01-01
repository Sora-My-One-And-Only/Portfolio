import type { HifiWord } from '../../content/world-words/hifi';
import { touchable } from '../touch';

/** 広い版面の条件。world-hifi-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を、その場で入れ替えられるか */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** レコードの片面に入る曲（分析の記事）の数。溝の帯の数にもなる */
export const SIDE = 6;
/** 画面の部品と、格子の中の場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** プロフィール：指している項目（-1 はなし） */ topic: -1,
  /** 作品：見せている番号と、最後に替えた時刻（ms） */ work: 0, smash: -1e9,
  /** 分析：かけている曲と、最後に替えた時刻、盤を裏返した時刻（ms） */ tale: 0, scratch: -1e9, flip: -1e9,
  /** 連絡先：ボタンを指している */ call: false,
};
/** 場面に隠した彩蛋：磁石の先の小さな音楽プレーヤー・意見の多いコーヒー機・掃除のロボット・レコード盤・壁の社員証・客席のロボット */
export type Egg = 'player' | 'coffee' | 'sweep' | 'deck' | 'badge' | 'wave';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（画面の上の px） */
export interface Line { egg: Egg; word: HifiWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
