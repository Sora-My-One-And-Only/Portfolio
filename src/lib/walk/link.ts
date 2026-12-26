import type { WalkWord } from '../../content/world-words/walk';
import { touchable } from '../touch';

/** 広い版面の条件。world-walk-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む。どれも、ページを開いている間だけのもの */
export const link = {
  /** プロフィール：指している札（-1 はなし） */
  card: -1,
  /** 作品：選んでいる番号と、次の板が来る向き（1 は右から） */
  work: 0, way: 1,
  /** 記事：選んでいる番号と、指している板（-1 はなし） */
  article: 0, arm: -1,
  /** 連絡先：メールのボタンを指している */
  call: false,
};
export type Egg = 'radio' | 'horn' | 'balloon' | 'flare';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
export const say = (line: { egg: Egg; word: WalkWord } | null) => eggs.say(line);
