import type { RyzaWord } from '../../content/world-words/ryza';
import { touchable } from '../touch';

/** 広い版面の条件。world-ryza-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む。どれも、ページを開いている間だけのもの */
export const link = {
  /** プロフィール：指している入口（-1 はなし） */
  item: -1,
  /** 作品：選んでいる番号と、指している材料（-1 はなし） */
  work: 0, orb: -1,
};
export type Egg = 'pot' | 'burr' | 'barrel' | 'jelly';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
export const say = (line: { egg: Egg; word: RyzaWord } | null) => eggs.say(line);
