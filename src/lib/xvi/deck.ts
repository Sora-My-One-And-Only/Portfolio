import { touchable } from '../touch';

/** 画面の部品と、うしろの結晶とのやりとり。部品が書き、場面が毎コマ読む。どれも、ページを開いている間だけのもの */
export const deck = {
  /** 作品：いまの面（整数がちょうど正面。間は小数） */
  at: 0,
  /** プロフィール：指されている柱（-1 はなし） */
  spike: -1,
  /** ゲーム分析：割れたかけらに映す絵の URL */
  cover: '',
};
export type Egg = 'rabbit' | 'star' | 'owl' | 'dog';
export const { touch, onTouch, say, said, watchLine } = touchable<Egg>();

/** 作品ごとの、結晶の中の火の色：炎・風・雷・大地・氷。CSS の --xv-fire と、必ずそろえる */
export const FIRES = ['#ff7a2a', '#58e08a', '#a98bff', '#ffc24a', '#7fd4ff'];
