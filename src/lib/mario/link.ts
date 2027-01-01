import type { MarioWord } from '../../content/world-words/mario';
import { touchable } from '../touch';

/** 広い版面の条件。world-mario-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 大きな 1 枚の手引きの上を、章から章へ渡っていけるか */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');
/** 絵はがきの棚の、面の数と、1 つの面に挿す段の数 */
export const SIDES = 3, TIERS = 4;
/** 画面の部品と、紙の上の物とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** プロフィール：指している項目（-1 はなし） */ topic: -1,
  /** 作品：見せている番号と、替えた向き、最後に替えた時刻（ms） */ work: 0, way: 1, rolled: -1e9,
  /** 分析：選んでいる絵はがき */ tale: 0,
  /** 連絡先：ボタンを指している */ call: false,
};
/** 紙の上に隠した彩蛋：黄色い車・壁を走るドットのうさぎ・旅行かばん・踊る広告箱・絵はがきの棚・郵便箱・記念写真 */
export type Egg = 'cab' | 'wall' | 'case' | 'dance' | 'spin' | 'post' | 'photo';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（画面の上の px） */
export interface Line { egg: Egg; word: MarioWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
