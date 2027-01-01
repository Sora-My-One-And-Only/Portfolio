import { touchable } from '../touch';

/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む。どれも、ページを開いている間だけのもの */
export const deck = {
  /** 作品：いま手に取っているもの（間は小数） */
  at: 0,
  /** ゲーム分析：小さな車が向かう駅 */
  stop: 0,
  /** プロフィール：指している入口（-1 はなし） */
  row: -1,
};
export type Egg = 'hands' | 'duck' | 'eye' | 'flute';
export const { touch, onTouch, say, said, watchLine } = touchable<Egg>();

/** 4 本の色帯。左から、青・緑・黄・赤（いつもこの順） */
export const LANES = ['#74f3f2', '#27ef84', '#f9cf05', '#f9101a'];
/** 駅（記事）：乗っている線と、横の場所（画面の幅の %）。左の上が青、右の上が赤、左の下が緑、右の下が黄で、どの線にも、かならず駅がある */
export const STATIONS = [[0, 14], [0, 35], [3, 67.5], [3, 88.5], [1, 24.5], [2, 78]] as const;
export const lineOf = (n: number): number => STATIONS[n][0];
