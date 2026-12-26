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
/** 記事の番号から、乗っている線へ：右の上（赤）・右の下（黄）・左の上（青）・左の下（緑）に 3 駅ずつ */
export const lineOf = (n: number) => [3, 2, 0, 1][Math.floor(n / 3)];
