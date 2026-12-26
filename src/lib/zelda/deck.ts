import { touchable } from '../touch';

/** 画面の部品と、うしろの大地とのやりとり。部品が書き、場面が毎コマ読む。どれも、ページを開いている間だけのもの */
export const deck = {
  /** 作品：いまの位置（整数がちょうど 1 枚。間は小数） */
  at: 0,
  /** 指されている札（-1 はなし） */
  board: -1,
  /** 塔の線を、青く灯す合図（指している間） */
  tower: false,
  /** 一度でも着いた章。塔と、夜の光に使う */
  seen: new Set<number>(),
};
export type Egg = 'pebble' | 'pot' | 'chest' | 'boulder' | 'dragon';
export const { touch, onTouch, say, said, watchLine } = touchable<Egg>();
